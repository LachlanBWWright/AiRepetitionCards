import { NativeButton, NativeCollapsible, NativeSelect } from "@recall/ui-native";
import { NativeButtonPrimitive, NativeButtonText } from "@recall/ui-native";

import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Effect, Either, Fiber } from "effect";
import { NativeTextField } from "../ui/NativeTextField";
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
import { loadNativeWorkspaceSearchNotebooks } from "../../storage/workspace/native-workspace-search";

const labels: Record<WorkspaceSearchKind, string> = {
  area: "Area",
  card: "Card",
  objective: "Objective",
  concept: "Concept",
  material: "Material",
  passage: "Passage",
  claim: "Topic",
  conversation: "Tutor discussion",
  suggestion: "Suggestion",
};

const searchKinds = [
  { label: "Everything", value: "all" },
  ...Object.entries(labels).map(([value, label]) => ({ label, value })),
];
export type NativeWorkspaceSearchPanelProps = {
  readonly notebookScope?: string | undefined;
  readonly workspace: Workspace | null;
  readonly onNavigate: (result: WorkspaceSearchResult) => void;
  readonly disabled?: boolean;
  readonly initialQuery?: string;
  readonly initialNotebooks?: readonly WorkspaceSearchNotebook[];
};
export function NativeWorkspaceSearchPanel({
  workspace,
  notebookScope,
  onNavigate,
  disabled = false,
  initialQuery = "",
  initialNotebooks,
}: NativeWorkspaceSearchPanelProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searchNow] = useState(() => Date.now());
  const [helpOpen, setHelpOpen] = useState(false);
  const [kind, setKind] = useState<WorkspaceSearchKind | null>(null);
  const [index, setIndex] = useState<{
    readonly workspace: Workspace | null;
    readonly notebooks: readonly WorkspaceSearchNotebook[];
    readonly unreadableCount: number;
    readonly refresh: number;
  }>({
    workspace: initialNotebooks ? workspace : null,
    notebooks: initialNotebooks ?? [],
    unreadableCount: 0,
    refresh: 0,
  });
  const [refresh, setRefresh] = useState(0);
  const loading = Boolean(
    workspace && !initialNotebooks && (index.workspace !== workspace || index.refresh !== refresh),
  );
  useEffect(() => {
    if (!workspace || initialNotebooks) return;
    let active = true;
    const fiber = Effect.runFork(
      loadNativeWorkspaceSearchNotebooks(workspace, notebookScope).pipe(
        Effect.tap((loaded) =>
          Effect.sync(() => {
            if (active) setIndex({ workspace, ...loaded, refresh });
          }),
        ),
      ),
    );
    return () => {
      active = false;
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, [workspace, initialNotebooks, refresh, notebookScope]);
  const notebooks = initialNotebooks ?? (index.workspace === workspace ? index.notebooks : []);
  const results = workspace
    ? searchWorkspace(workspace, notebooks, query, {
        now: searchNow,
        limit: 100,
        ...(kind ? { kinds: [kind] } : {}),
      })
    : [];
  const queryValidation = isStructuredStudyQuery(query)
    ? Effect.runSync(Effect.either(validateStudyQuery(query)))
    : Either.right(null);
  const queryError = Either.isLeft(queryValidation) ? queryValidation.left.message : null;
  return (
    <View className={"gap-[12px]"} testID="native-workspace-search">
      <Text className={"text-[20px] font-semibold text-recall-ink"}>Search</Text>
      <NativeTextField
        label="Search"
        placeholder="Search cards, materials and discussions"
        value={query}
        maxLength={500}
        onChangeText={setQuery}
      />
      <NativeSelect
        label="Filter results"
        value={kind ?? "all"}
        options={searchKinds}
        onValueChange={(value) => {
          setKind(Object.hasOwn(labels, value) ? (value as WorkspaceSearchKind) : null);
        }}
      />
      {queryError && (
        <Text accessibilityRole="alert" className="text-sm text-recall-muted">
          {queryError}
        </Text>
      )}
      {loading && (
        <Text
          accessibilityLiveRegion="polite"
          className={"text-[12px] leading-[18px] text-recall-muted"}
        >
          Reading study materials…
        </Text>
      )}
      {index.workspace === workspace && index.unreadableCount > 0 && (
        <Text accessibilityRole="alert" className={"text-[12px] leading-[18px] text-recall-muted"}>
          Some saved notebooks could not be read. Card search is still available.
        </Text>
      )}
      <NativeButton
        label="Refresh search"
        variant="secondary"
        disabled={loading || !workspace}
        onPress={() => {
          setRefresh(refresh + 1);
        }}
      />
      {query.trim() && !loading && (
        <Text
          accessibilityLiveRegion="polite"
          className={"text-[12px] leading-[18px] text-recall-muted"}
        >
          {results.length === 100 ? "First 100 matches" : `${String(results.length)} matches`}
        </Text>
      )}
      {results.map((result) => (
        <NativeButtonPrimitive
          variant="secondary"
          key={result.id}
          accessibilityRole="button"
          disabled={disabled}
          accessibilityState={{ disabled }}
          onPress={() => {
            onNavigate(result);
          }}
          className="flex-col items-stretch gap-1"
        >
          <View className="w-full gap-1">
            <NativeButtonText variant="secondary">{result.title}</NativeButtonText>
            <NativeButtonText variant="secondary" detail>
              {result.areaTitle} · {labels[result.kind]}
            </NativeButtonText>
            <NativeButtonText variant="secondary" detail numberOfLines={3}>
              {result.snippet}
            </NativeButtonText>
          </View>
        </NativeButtonPrimitive>
      ))}
      {!query.trim() && (
        <Text className={"text-[12px] leading-[18px] text-recall-muted"}>
          Enter a word or phrase to search your library.
        </Text>
      )}
      {query.trim() && !loading && results.length === 0 && !queryError && (
        <Text className="text-sm text-recall-muted">
          No matching results. Try a different title or topic.
        </Text>
      )}
      <NativeCollapsible
        title="Search help"
        open={helpOpen}
        onToggle={() => {
          setHelpOpen(!helpOpen);
        }}
      >
        <Text className="text-sm text-recall-muted">{CARD_SEARCH_HELP}</Text>
      </NativeCollapsible>
    </View>
  );
}
