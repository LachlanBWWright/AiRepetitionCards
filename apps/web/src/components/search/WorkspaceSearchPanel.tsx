"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Effect, Either, Fiber, Schema } from "effect";
import {
  searchWorkspace,
  validateStudyQuery,
  isStructuredStudyQuery,
  CARD_SEARCH_HELP,
  type WorkspaceSearchKind,
  type WorkspaceSearchNotebook,
  type WorkspaceSearchResult,
} from "@recall/application";
import type { Workspace } from "@recall/domain";
import {
  Alert,
  AlertDescription,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@recall/ui-web";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@recall/ui-web/components/collapsible";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@recall/ui-web/components/command";
import { loadBrowserWorkspaceSearchNotebooks } from "@/features/search/load-search-notebooks";
import {
  localWritesBlocked,
  subscribeLocalWrites,
} from "@/features/workspace/local-write-coordinator";
import "@/lib/desktop-api";

const StatusReply = Schema.Struct({
  _tag: Schema.Literal("Success"),
  value: Schema.Struct({ activeClientId: Schema.NullOr(Schema.String) }),
});
const activeProfile = (): Effect.Effect<string | null, string> =>
  Effect.gen(function* () {
    const bridge = window.recallDesktop?.chatgpt;
    if (!bridge) return null;
    const raw = yield* Effect.tryPromise({
      try: bridge.status,
      catch: () => "ChatGPT account status is unavailable. Retry search.",
    });
    const decoded = Schema.decodeUnknownEither(StatusReply)(raw);
    if (Either.isLeft(decoded))
      return yield* Effect.fail("ChatGPT account status is unavailable. Retry search.");
    return decoded.right.value.activeClientId;
  });
const labels: Readonly<Record<WorkspaceSearchKind, string>> = {
  area: "Area",
  card: "Card",
  objective: "Objective",
  concept: "Concept",
  material: "Material",
  passage: "Source passage",
  claim: "Study topic",
  conversation: "Tutor discussion",
  suggestion: "Suggestion",
};
export type WorkspaceSearchPanelProps = {
  readonly workspace: Workspace;
  readonly ownershipKey: string;
  readonly onOpenResult: (result: WorkspaceSearchResult) => void;
  readonly initialQuery?: string;
  readonly demoNotebooks?: readonly WorkspaceSearchNotebook[];
};

export function WorkspaceSearchPanel({
  workspace,
  ownershipKey,
  onOpenResult,
  initialQuery = "",
  demoNotebooks,
}: WorkspaceSearchPanelProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searchNow] = useState(() => Date.now());
  const [filter, setFilter] = useState<WorkspaceSearchKind | "all">("all");
  const [records, setRecords] = useState<readonly WorkspaceSearchNotebook[]>(demoNotebooks ?? []);
  const [indexedOwner, setIndexedOwner] = useState(ownershipKey);
  const [loading, setLoading] = useState(demoNotebooks === undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [unreadable, setUnreadable] = useState(0);
  const epoch = useRef(0);
  const profile = useRef<string | null>(null);
  const owner = useRef(ownershipKey);
  const searchDisabled = demoNotebooks === undefined && (loading || indexedOwner !== ownershipKey);

  useEffect(() => {
    owner.current = ownershipKey;
    const token = ++epoch.current;
    if (demoNotebooks !== undefined) return;
    const fiber = Effect.runFork(
      Effect.gen(function* () {
        setRecords([]);
        setLoading(true);
        setMessage(null);
        setUnreadable(0);
        if (localWritesBlocked())
          return yield* Effect.fail("Reload the app to search the current library.");
        const clientId = yield* activeProfile();
        const namespaces = [
          "hosted",
          "hosted:card-refinements",
          ...(clientId ? [`chatgpt:${clientId}`, `chatgpt:${clientId}:card-refinements`] : []),
        ];
        const loaded = yield* loadBrowserWorkspaceSearchNotebooks(workspace, namespaces);
        if ((yield* activeProfile()) !== clientId)
          return yield* Effect.fail("The ChatGPT account changed. Retry search.");
        if (epoch.current !== token || localWritesBlocked()) return;
        profile.current = clientId;
        setIndexedOwner(ownershipKey);
        setRecords(loaded.notebooks);
        setUnreadable(loaded.unreadableCount);
      }).pipe(
        Effect.catchAll((error) =>
          Effect.sync(() => {
            if (epoch.current === token) setMessage(error);
          }),
        ),
        Effect.ensuring(
          Effect.sync(() => {
            if (epoch.current === token) setLoading(false);
          }),
        ),
      ),
    );
    const invalidate = () => {
      ++epoch.current;
      setRecords([]);
      setLoading(false);
      setMessage("The local library changed. Retry search.");
    };
    const cancel = () => {
      ++epoch.current;
    };
    const unsubscribe = subscribeLocalWrites(invalidate);
    const refresh = () => {
      setRevision((value) => value + 1);
    };
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancel();
      unsubscribe();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, [workspace, ownershipKey, demoNotebooks, revision]);
  const results = useMemo(
    () =>
      searchWorkspace(
        workspace,
        demoNotebooks ?? (indexedOwner === ownershipKey ? records : []),
        query,
        {
          limit: 200,
          now: searchNow,
          ...(filter === "all" ? {} : { kinds: [filter] }),
        },
      ),
    [workspace, records, demoNotebooks, indexedOwner, ownershipKey, query, filter, searchNow],
  );
  const queryValidation = isStructuredStudyQuery(query)
    ? Effect.runSync(Effect.either(validateStudyQuery(query)))
    : Either.right(null);
  const queryError = Either.isLeft(queryValidation) ? queryValidation.left.message : null;
  function open(result: WorkspaceSearchResult) {
    if (demoNotebooks !== undefined) {
      onOpenResult(result);
      return;
    }
    const token = epoch.current;
    const expectedOwner = ownershipKey;
    Effect.runFork(
      activeProfile().pipe(
        Effect.flatMap((clientId) =>
          Effect.sync(() => {
            if (epoch.current !== token || owner.current !== expectedOwner || localWritesBlocked())
              return;
            if (clientId !== profile.current) {
              setRecords([]);
              setMessage("The ChatGPT account changed. Retry search.");
              return;
            }
            onOpenResult(result);
          }),
        ),
        Effect.catchAll((error) =>
          Effect.sync(() => {
            if (epoch.current === token) setMessage(error);
          }),
        ),
      ),
    );
  }
  return (
    <section aria-label="Search library" className="flex min-w-0 flex-col gap-4">
      <Command
        shouldFilter={false}
        aria-label="Search library"
        className="overflow-hidden rounded-xl border bg-background shadow-sm"
      >
        <div className="flex min-w-0 items-center gap-2 border-b pr-2 [&_[data-slot=command-input-wrapper]]:min-w-0 [&_[data-slot=command-input-wrapper]]:flex-1 [&_[data-slot=command-input-wrapper]]:border-0">
          <CommandInput
            id="workspace-search"
            aria-label="Search library"
            autoFocus
            value={query}
            maxLength={500}
            placeholder="Cards, topics, source text…"
            onValueChange={setQuery}
          />
          <SearchKindSelect value={filter} onChange={setFilter} />
        </div>
        {queryError && (
          <Alert variant="destructive">
            <AlertDescription>{queryError}</AlertDescription>
          </Alert>
        )}
        {query.trim() && (
          <p role="status" className="border-b bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
            {results.length === 200 ? "200+" : results.length}{" "}
            {results.length === 1 ? "result" : "results"}
          </p>
        )}
        <CommandList
          aria-label="Search results"
          className="min-h-48 max-h-[min(55dvh,28rem)] overflow-x-hidden"
        >
          {query.trim() ? (
            <>
              <CommandEmpty className="px-6 py-12">
                No matching results. Try a different title or topic.
              </CommandEmpty>
              <WorkspaceSearchResults results={results} disabled={searchDisabled} onOpen={open} />
            </>
          ) : (
            <WorkspaceSearchEmptyState />
          )}
        </CommandList>
      </Command>
      <Collapsible>
        <CollapsibleTrigger>Search help</CollapsibleTrigger>
        <CollapsibleContent>
          <p className="max-w-prose text-sm leading-6 text-muted-foreground">{CARD_SEARCH_HELP}</p>
        </CollapsibleContent>
      </Collapsible>
      {loading && (
        <p role="status" className="text-xs text-muted-foreground">
          Loading saved materials and discussions…
        </p>
      )}
      {message && (
        <Alert variant="destructive">
          <AlertDescription>
            {message}{" "}
            <Button
              variant="default"
              size="sm"
              type="button"
              className="align-baseline"
              onClick={() => {
                setRevision((value) => value + 1);
              }}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {unreadable > 0 && (
        <Alert>
          <AlertDescription>
            {unreadable} saved notebooks could not be read. Their data has been preserved.
          </AlertDescription>
        </Alert>
      )}
    </section>
  );
}

function SearchKindSelect({
  value,
  onChange,
}: {
  readonly value: WorkspaceSearchKind | "all";
  readonly onChange: (value: WorkspaceSearchKind | "all") => void;
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next === "all" || Object.hasOwn(labels, next))
          onChange(next as WorkspaceSearchKind | "all");
      }}
    >
      <SelectTrigger
        aria-label="Filter results"
        onKeyDown={(event) => {
          if (event.key !== "Escape") event.stopPropagation();
        }}
        className="w-auto max-w-[45%] shrink-0 sm:max-w-52"
      >
        <SelectValue placeholder="Everything" />
      </SelectTrigger>
      <SelectContent
        onKeyDown={(event) => {
          event.stopPropagation();
        }}
      >
        <SelectItem value="all">Everything</SelectItem>
        {Object.entries(labels).map(([kind, label]) => (
          <SelectItem key={kind} value={kind}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function WorkspaceSearchEmptyState() {
  return (
    <CommandEmpty>
      <span className="mx-auto flex max-w-sm flex-col items-center gap-2 px-4 py-10 text-center">
        <span className="text-sm font-medium text-foreground">Find anything in your workspace</span>
        <span className="font-normal leading-relaxed">
          Search cards, study materials, source passages, and saved tutor discussions.
        </span>
      </span>
    </CommandEmpty>
  );
}

function WorkspaceSearchResultItem({
  result,
  disabled,
  onSelect,
}: {
  readonly result: WorkspaceSearchResult;
  readonly disabled: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <CommandItem
      value={result.id}
      disabled={disabled}
      onSelect={onSelect}
      className="min-w-0 flex-col items-stretch gap-2 whitespace-normal rounded-lg px-3 py-3"
    >
      <strong className="min-w-0 [overflow-wrap:anywhere]">{result.title}</strong>
      <span className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
        {result.areaTitle} · {labels[result.kind]}
      </span>
      <span className="line-clamp-3 min-w-0 font-normal [overflow-wrap:anywhere]">
        {result.snippet}
      </span>
    </CommandItem>
  );
}

function WorkspaceSearchResults({
  results,
  disabled,
  onOpen,
}: {
  readonly results: readonly WorkspaceSearchResult[];
  readonly disabled: boolean;
  readonly onOpen: (result: WorkspaceSearchResult) => void;
}) {
  return (
    <CommandGroup heading="Results">
      {results.map((result) => (
        <WorkspaceSearchResultItem
          key={result.id}
          result={result}
          disabled={disabled}
          onSelect={() => {
            onOpen(result);
          }}
        />
      ))}
    </CommandGroup>
  );
}
