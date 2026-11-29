import type { ReactNode } from "react";
import type { AgentDialogue } from "@recall/application";
import { improvementMessages, improvementOpening } from "@recall/application";
import { Button } from "@recall/ui-web";
import { Alert } from "@recall/ui-web/components/alert";
import { Tabs } from "@recall/ui-web/components/tabs";
import type { ChatModelSelection } from "./ChatModelPicker";
import { ChatRoom } from "./ChatRoom";
import { KnowledgeNotebookSuggestions } from "../notebook/proposals/KnowledgeNotebookSuggestions";
import type { KnowledgeNotebookModel } from "../notebook/useKnowledgeNotebookModel";
export function ImprovementChat({
  model,
  modelSelection,
  unavailableReason,
  renderHandover,
}: {
  readonly renderHandover?: ((history: AgentDialogue) => ReactNode) | undefined;
  readonly model: KnowledgeNotebookModel;
  readonly modelSelection?: ChatModelSelection | undefined;
  readonly unavailableReason?: string | null | undefined;
}) {
  const history = improvementMessages(model.notebook);
  const messages = history.length
    ? history
    : [
        {
          id: "opening",
          role: "assistant" as const,
          content: improvementOpening(model.knowledgeArea),
        },
      ];
  const pending = model.pendingProposals.length > 0;
  function retrySave() {
    if (model.notebook) model.run(model.save(model.notebook));
  }
  return (
    <ChatRoom
      tools={renderHandover?.(history)}
      label="Improve"
      modelSelection={modelSelection}
      inputId={`improve-message-${model.knowledgeArea.id}`}
      greeting="What would you like to improve?"
      placeholder="Describe a gap or a card to improve…"
      messages={messages}
      value={model.answer}
      onChange={model.setAnswer}
      onSend={() => {
        model.sendChatMessage(model.answer);
      }}
      busy={model.busy}
      disabled={model.networkDisabled || Boolean(unavailableReason)}
      maxLength={model.notebook ? 8000 : 2000}
      afterMessages={
        <>
          {unavailableReason && (
            <p className="text-sm text-muted-foreground" role="status">
              {unavailableReason}
            </p>
          )}
          {pending && (
            <Tabs value="suggestions" aria-label="Proposed cards">
              <KnowledgeNotebookSuggestions model={model} chat />
            </Tabs>
          )}
          {model.accepted.length > 0 && (
            <p role="status" className="text-xs text-muted-foreground">
              {model.accepted.length === 1
                ? "Card added to your deck."
                : `${String(model.accepted.length)} cards added to your deck.`}
            </p>
          )}
          {model.message && <Alert variant="destructive">{model.message}</Alert>}
          {model.unsaved && (
            <Alert>
              Your conversation has unsaved changes.
              <Button variant="default" disabled={model.busy} onClick={retrySave}>
                Retry save
              </Button>
            </Alert>
          )}
          {!model.loaded && !model.demo && (
            <Button variant="default" disabled={model.busy} onClick={model.reloadNotebook}>
              Retry loading conversation
            </Button>
          )}
        </>
      }
    />
  );
}
