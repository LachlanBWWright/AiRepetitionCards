import { subjectTutorStarters, type AgentDialogue } from "@recall/application";
import { useMemo } from "react";
import { useSubjectTutor } from "@recall/react";
import { createBrowserTutorConversationStore } from "@/lib/tutor-conversation-store";
import type { KnowledgeArea } from "@recall/domain";
import { Button } from "@recall/ui-web";
import { Alert } from "@recall/ui-web/components/alert";
import type { ChatModelSelection } from "@/components/tutor/chat/ChatModelPicker";
import { ChatRoom } from "@/components/tutor/chat/ChatRoom";
import type { ReactNode } from "react";
import type { tutorApi } from "@/lib/tutor-api";
export function RecallSubjectTutor({
  area,
  modelSelection,
  api,
  disabled,
  unavailableReason,
  connectionPrompt,
  setupAction,
  conversationScope,
  renderHandover,
}: {
  readonly renderHandover?: ((history: AgentDialogue) => ReactNode) | undefined;
  readonly area: KnowledgeArea;
  readonly conversationScope: string;
  readonly modelSelection?: ChatModelSelection | undefined;
  readonly api: typeof tutorApi;
  readonly disabled: boolean;
  readonly unavailableReason?: string | null;
  readonly connectionPrompt?: ReactNode;
  readonly setupAction?: ReactNode;
}) {
  const store = useMemo(
    () => createBrowserTutorConversationStore(conversationScope, area.id),
    [conversationScope, area.id],
  );
  const chat = useSubjectTutor({ api, area, disabled, store });
  const { history, question, setQuestion, busy, message, ask } = chat;
  return (
    <ChatRoom
      tools={renderHandover?.(history)}
      label="Tutor"
      modelSelection={modelSelection}
      inputId={`subject-question-${area.id}`}
      greeting="What would you like to understand?"
      placeholder={`Message your ${area.title} tutor…`}
      messages={history.map((entry, index) => ({ ...entry, id: String(index) }))}
      value={question}
      onChange={setQuestion}
      onSend={ask}
      busy={busy}
      disabled={disabled || chat.loading}
      maxLength={2000}
      pendingMessage={chat.submittedTurn ?? undefined}
      failedTurn={chat.failedTurn}
      onRetry={chat.retry}
      setupAction={setupAction}
      starterActions={
        !disabled &&
        !chat.loading &&
        !question.trim() && (
          <div className="flex flex-wrap justify-center gap-2">
            {subjectTutorStarters.map(({ label, prompt }) => (
              <Button
                key={label}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setQuestion(prompt)}
              >
                {label}
              </Button>
            ))}
          </div>
        )
      }
      afterMessages={
        <>
          {unavailableReason && (
            <p className="text-sm text-muted-foreground" role="status">
              {unavailableReason}
            </p>
          )}
          {connectionPrompt}
          {message && <Alert variant="destructive">{message}</Alert>}
        </>
      }
    />
  );
}
