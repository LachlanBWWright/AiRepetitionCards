import { Effect } from "effect";
import { selectTutorContextHistory, type TutorContext } from "@recall/ai-core";
import type { KnowledgeArea } from "@recall/domain";
import type { createTutorApi } from "../transport/tutor-api";
export const subjectTutorStarters = [
  { label: "Explain a card", prompt: "Help me understand this card: " },
  { label: "Quiz me", prompt: "Quiz me on this subject, one question at a time." },
] as const;

export type SubjectDialogue = TutorContext["history"];
export function askSubjectTutor(
  api: ReturnType<typeof createTutorApi>,
  area: KnowledgeArea,
  history: SubjectDialogue,
  question: string,
) {
  const nextHistory: SubjectDialogue = [...history, { role: "learner", content: question.trim() }];
  const request = {
    action: "question" as const,
    context: {
      knowledgeArea: area,
      history: selectTutorContextHistory(nextHistory, true),
      ephemeralSession: true,
    },
  };
  return api.request(request).pipe(
    Effect.flatMap((response) => {
      if (response.action !== "question")
        return Effect.fail({ _tag: "TutorApiFailure", reason: "invalid-response" } as const);
      const reply = [response.result.explanation, response.result.question]
        .filter(Boolean)
        .join("\n\n");
      const history: SubjectDialogue = reply
        ? [...nextHistory, { role: "assistant", content: reply }]
        : nextHistory;
      return Effect.succeed({ sessionId: response.sessionId, history });
    }),
  );
}
