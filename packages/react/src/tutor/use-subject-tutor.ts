"use client";
import { useEffect, useRef, useState } from "react";
import { Effect, Fiber } from "effect";
import {
  askSubjectTutor,
  tutorApiFailureMessage,
  type SubjectDialogue,
  type TutorConversationStore,
} from "@recall/application";
import type { KnowledgeArea } from "@recall/domain";

export function useSubjectTutor({
  api,
  area,
  disabled,
  store,
}: {
  readonly api: Parameters<typeof askSubjectTutor>[0] | null;
  readonly area: KnowledgeArea;
  readonly disabled: boolean;
  readonly store: TutorConversationStore;
}) {
  const [history, setHistory] = useState<SubjectDialogue>([]);
  const [question, setQuestion] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failedTurn, setFailedTurn] = useState<{
    readonly text: string;
    readonly error: string;
  } | null>(null);
  const [submittedTurn, setSubmittedTurn] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [observedStore, setObservedStore] = useState(store);
  const pending = useRef(false);
  const currentStore = useRef(store);
  if (observedStore !== store) {
    setObservedStore(store);
    setBusy(false);
    setLoading(true);
    setHistory([]);
    setQuestion("");
    setFailedTurn(null);
    setSubmittedTurn(null);
    setLoadFailed(false);
    setMessage(null);
  }
  const alive = useRef(false);
  useEffect(() => {
    currentStore.current = store;
    pending.current = false;
    alive.current = true;
    const fiber = Effect.runFork(
      store.read.pipe(
        Effect.match({
          onFailure: (error) => {
            if (alive.current && currentStore.current === store) {
              setMessage(error.message);
              setLoadFailed(true);
              setLoading(false);
            }
          },
          onSuccess: (value) => {
            if (!alive.current || currentStore.current !== store) return;
            setHistory(value?.history ?? []);
            setQuestion(value?.draft ?? "");
            setLoading(false);
          },
        }),
      ),
    );
    return () => {
      alive.current = false;
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, [store]);
  useEffect(() => {
    if (loading || loadFailed) return;
    const fiber = Effect.runFork(
      Effect.sleep("300 millis").pipe(
        Effect.flatMap(() => store.write(history, question)),
        Effect.catchAll((error) =>
          Effect.sync(() => {
            if (alive.current && currentStore.current === store) setMessage(error.message);
          }),
        ),
      ),
    );
    return () => {
      Effect.runFork(Fiber.interrupt(fiber));
    };
  }, [store, history, question, loadFailed, loading]);
  const submit = (text: string) => {
    const submitted = text.trim();
    if (!api || disabled || loading || pending.current || !submitted) return;
    pending.current = true;
    setBusy(true);
    setMessage(null);
    setFailedTurn(null);
    setSubmittedTurn(submitted);
    Effect.runFork(
      askSubjectTutor(api, area, history, submitted).pipe(
        Effect.match({
          onFailure: (error) => {
            if (alive.current && currentStore.current === store)
              setFailedTurn({ text: submitted, error: tutorApiFailureMessage(error) });
          },
          onSuccess: (result) => {
            if (alive.current && currentStore.current === store) {
              setHistory(result.history);
              setQuestion((current) => (current.trim() === submitted ? "" : current));
            }
          },
        }),
        Effect.ensuring(
          Effect.sync(() => {
            if (currentStore.current !== store) return;
            pending.current = false;
            if (alive.current) {
              setSubmittedTurn(null);
              setBusy(false);
            }
          }),
        ),
      ),
    );
  };
  return {
    history,
    question,
    setQuestion,
    busy,
    loading,
    message,
    submittedTurn,
    failedTurn,
    ask: () => {
      submit(question);
    },
    retry: () => {
      if (failedTurn) submit(failedTurn.text);
    },
  };
}
