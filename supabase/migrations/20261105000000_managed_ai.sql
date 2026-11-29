-- Operator-controlled grants/catalog. No client may mint access or settle its own usage.
create table public.managed_ai_policy (
  id boolean primary key default true check (id), enabled boolean not null default false,
  daily_budget_microusd bigint not null check (daily_budget_microusd > 0)
);
insert into public.managed_ai_policy values (true, false, 1000000);
create table public.managed_ai_deployments (
  id text primary key check (id ~ '^[a-z][a-z0-9-]{0,63}$'),
  provider_id text not null check (provider_id in ('openai','anthropic')),
  model text not null check (model ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}$'),
  enabled boolean not null default false,
  max_input_bytes integer not null default 96000 check (max_input_bytes between 1 and 96000),
  max_output_tokens integer not null default 2600 check (max_output_tokens between 1 and 2600),
  pricing_version text not null check (length(pricing_version) between 1 and 100),
  input_microusd_per_million bigint not null check (input_microusd_per_million between 1 and 1000000000),
  output_microusd_per_million bigint not null check (output_microusd_per_million between 1 and 1000000000)
);
create table public.managed_ai_routes (
  operation text primary key check (operation in ('question','evaluate','propose-card','targeted-quiz','study-card','refine-card','inspect-card','plan-study')),
  deployment_id text not null references public.managed_ai_deployments(id)
);
create table public.managed_ai_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expires_at timestamptz not null, enabled boolean not null default false,
  deployment_ids text[] not null check (cardinality(deployment_ids) between 1 and 100),
  daily_budget_microusd bigint not null check (daily_budget_microusd > 0),
  daily_request_limit integer not null check (daily_request_limit between 1 and 10000),
  concurrent_limit integer not null default 1 check (concurrent_limit between 1 and 10)
);
create table public.managed_ai_daily (
  scope text not null, day date not null, charged_microusd bigint not null default 0,
  calls integer not null default 0, primary key (scope, day)
);
create table public.managed_ai_calls (
  id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
  admitted_day date not null, operation text not null, deployment_id text not null,
  provider_id text not null, model text not null, pricing_version text not null,
  input_rate bigint not null, output_rate bigint not null,
  hold_microusd bigint not null, charged_microusd bigint not null,
  input_tokens integer, output_tokens integer, returned_model text,
  state text not null default 'pending' check (state in ('pending','settled','unknown')),
  created_at timestamptz not null default now(), lease_expires_at timestamptz not null default (now() + interval '2 minutes')
);
create index managed_ai_calls_active on public.managed_ai_calls(user_id, lease_expires_at) where state = 'pending';

alter table public.managed_ai_policy enable row level security;
alter table public.managed_ai_deployments enable row level security;
alter table public.managed_ai_routes enable row level security;
alter table public.managed_ai_grants enable row level security;
alter table public.managed_ai_daily enable row level security;
alter table public.managed_ai_calls enable row level security;
revoke all on public.managed_ai_policy, public.managed_ai_deployments, public.managed_ai_routes,
  public.managed_ai_grants, public.managed_ai_daily, public.managed_ai_calls from anon, authenticated;
grant all on public.managed_ai_policy, public.managed_ai_deployments, public.managed_ai_routes,
  public.managed_ai_grants, public.managed_ai_daily, public.managed_ai_calls to service_role;

create function public.managed_ai_plan(p_user_id uuid, p_operation text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare d managed_ai_deployments; g managed_ai_grants;
begin
  if not exists (select 1 from managed_ai_policy where id and enabled) then
    return jsonb_build_object('allowed',false,'reason','managed-disabled'); end if;
  select * into g from managed_ai_grants where user_id=p_user_id and enabled and expires_at>clock_timestamp();
  if not found then return jsonb_build_object('allowed',false,'reason','managed-not-entitled'); end if;
  select x.* into d from managed_ai_deployments x join managed_ai_routes r on r.deployment_id=x.id
    where r.operation=p_operation and x.enabled and x.id=any(g.deployment_ids);
  if not found then return jsonb_build_object('allowed',false,'reason','route-unavailable'); end if;
  return jsonb_build_object('allowed',true,'deploymentId',d.id,'providerId',d.provider_id,'model',d.model,
    'pricingVersion',d.pricing_version,'maxInputBytes',d.max_input_bytes,'maxOutputTokens',d.max_output_tokens);
end $$;

create function public.managed_ai_reserve(p_user_id uuid, p_call_id uuid, p_operation text,
  p_deployment_id text, p_pricing_version text, p_model text, p_input_bytes integer, p_output_tokens integer) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare plan jsonb; d managed_ai_deployments; g managed_ai_grants; policy managed_ai_policy;
  today date; hold bigint; account_spent bigint; platform_spent bigint; calls integer;
begin
  -- Global lock orders admission and settlement consistently across accounts.
  select * into policy from managed_ai_policy where id for update;
  plan := managed_ai_plan(p_user_id,p_operation);
  if plan->>'allowed' <> 'true' then return plan; end if;
  select * into g from managed_ai_grants where user_id=p_user_id for update;
  if not found or not g.enabled or g.expires_at<=clock_timestamp() then
    return jsonb_build_object('allowed',false,'reason','managed-not-entitled'); end if;
  select * into d from managed_ai_deployments where id=plan->>'deploymentId' and enabled and id=any(g.deployment_ids) for share;
  if not found then return jsonb_build_object('allowed',false,'reason','route-changed'); end if;
  today := (clock_timestamp() at time zone 'UTC')::date;
  if d.id<>p_deployment_id or d.model<>p_model or d.pricing_version<>p_pricing_version then
    return jsonb_build_object('allowed',false,'reason','route-changed'); end if;
  if p_input_bytes is null or p_input_bytes<0 or p_input_bytes>d.max_input_bytes or
    p_output_tokens is null or p_output_tokens<1 or p_output_tokens>d.max_output_tokens then
    return jsonb_build_object('allowed',false,'reason','request-too-large'); end if;
  if exists(select 1 from managed_ai_calls where id=p_call_id) then
    return jsonb_build_object('allowed',false,'reason','duplicate-request'); end if;
  if (select count(*) from managed_ai_calls where user_id=p_user_id and state='pending' and lease_expires_at>clock_timestamp())>=g.concurrent_limit then
    return jsonb_build_object('allowed',false,'reason','managed-concurrency-limit'); end if;
  -- Serialized bytes bound input tokens conservatively; reserve protocol overhead too.
  hold := ceil(((p_input_bytes::numeric+1024)*d.input_microusd_per_million + p_output_tokens::numeric*d.output_microusd_per_million)/1000000)::bigint;
  insert into managed_ai_daily(scope,day) values ('platform',today),(p_user_id::text,today) on conflict do nothing;
  select charged_microusd into platform_spent from managed_ai_daily where scope='platform' and day=today;
  select charged_microusd, managed_ai_daily.calls into account_spent,calls from managed_ai_daily where scope=p_user_id::text and day=today;
  if platform_spent+hold>policy.daily_budget_microusd or account_spent+hold>g.daily_budget_microusd or calls>=g.daily_request_limit then
    return jsonb_build_object('allowed',false,'reason','managed-budget-exceeded'); end if;
  insert into managed_ai_calls(id,user_id,admitted_day,operation,deployment_id,provider_id,model,pricing_version,input_rate,output_rate,hold_microusd,charged_microusd,created_at,lease_expires_at)
    values(p_call_id,p_user_id,today,p_operation,d.id,d.provider_id,d.model,d.pricing_version,d.input_microusd_per_million,d.output_microusd_per_million,hold,hold,clock_timestamp(),clock_timestamp()+interval '2 minutes');
  update managed_ai_daily set charged_microusd=charged_microusd+hold,calls=managed_ai_daily.calls+1
    where day=today and scope in ('platform',p_user_id::text);
  return jsonb_build_object('allowed',true);
end $$;

create function public.managed_ai_settle(p_user_id uuid,p_call_id uuid,p_input_tokens integer,p_output_tokens integer,p_returned_model text default null) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare c managed_ai_calls; actual bigint;
begin
  perform 1 from managed_ai_policy where id for update;
  select * into c from managed_ai_calls where id=p_call_id and user_id=p_user_id for update;
  if not found then return false; end if;
  if c.state='settled' then return c.input_tokens is not distinct from p_input_tokens and c.output_tokens is not distinct from p_output_tokens and c.returned_model is not distinct from p_returned_model; end if;
  if p_input_tokens is null or p_output_tokens is null or p_input_tokens<0 or p_output_tokens<0 then
    update managed_ai_calls set state='unknown' where id=c.id;
    return true; end if;
  if p_returned_model is not null and p_returned_model !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,199}$' then return false; end if;
  actual := ceil((p_input_tokens::numeric*c.input_rate+p_output_tokens::numeric*c.output_rate)/1000000)::bigint;
  update managed_ai_daily set charged_microusd=charged_microusd+actual-c.charged_microusd
    where day=c.admitted_day and scope in ('platform',p_user_id::text);
  update managed_ai_calls set state='settled',input_tokens=p_input_tokens,output_tokens=p_output_tokens,returned_model=p_returned_model,charged_microusd=actual where id=c.id;
  -- Tariff/usage anomalies stop further managed spending for operator reconciliation.
  if actual>c.hold_microusd then update managed_ai_policy set enabled=false where id; return false; end if;
  return true;
end $$;

create function public.managed_ai_status(p_user_id uuid) returns jsonb
language sql security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('schemaVersion',1,'accountId',p_user_id,'available',
    coalesce(p.enabled and g.enabled and g.expires_at>clock_timestamp() and exists(
      select 1 from managed_ai_routes r join managed_ai_deployments d on d.id=r.deployment_id where d.enabled and d.id=any(g.deployment_ids)),false),
    'dailyLimitMicrousd',coalesce(g.daily_budget_microusd,0),
    'usedMicrousd',coalesce(a.charged_microusd,0),'requestLimit',coalesce(g.daily_request_limit,0),
    'requestsUsed',coalesce(a.calls,0),'expiresAt',g.expires_at)
  from managed_ai_policy p left join managed_ai_grants g on g.user_id=p_user_id
  left join managed_ai_daily a on a.scope=p_user_id::text and a.day=(clock_timestamp() at time zone 'UTC')::date where p.id;
$$;

revoke all on function public.managed_ai_plan(uuid,text),public.managed_ai_reserve(uuid,uuid,text,text,text,text,integer,integer),
  public.managed_ai_settle(uuid,uuid,integer,integer,text),public.managed_ai_status(uuid) from public,anon,authenticated;
grant execute on function public.managed_ai_plan(uuid,text),public.managed_ai_reserve(uuid,uuid,text,text,text,text,integer,integer),
  public.managed_ai_settle(uuid,uuid,integer,integer,text),public.managed_ai_status(uuid) to service_role;
