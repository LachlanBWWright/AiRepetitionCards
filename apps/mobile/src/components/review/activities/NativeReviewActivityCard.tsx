import { useState } from "react";
import { View } from "react-native";
import {
  NativeTodayScreenReviewCard,
  type NativeTodayScreenReviewCardProps,
} from "../NativeTodayScreenReviewCard";
import { NativeReviewLearningActivities } from "./NativeReviewLearningActivities";
import type { LearningActivitiesProps } from "../../../hooks/use-learning-activities";

export function useReviewActivityInteraction(cardId: string | undefined) {
  const [state, setState] = useState<{
    readonly cardId: string | undefined;
    readonly open: boolean;
    readonly accepted: boolean;
  } | null>(null);
  const current = state?.cardId === cardId ? state : null;
  return {
    open: current?.open ?? false,
    accepted: current?.accepted ?? false,
    onOpenChange: (open: boolean) =>
      setState((previous) => ({
        cardId,
        open,
        accepted: previous?.cardId === cardId && Boolean(previous?.accepted),
      })),
    onAccepted: () =>
      setState((previous) => ({
        cardId,
        open: previous?.cardId === cardId && Boolean(previous?.open),
        accepted: true,
      })),
  };
}

export function NativeReviewActivityCard({
  activities,
  interaction,
  ...props
}: NativeTodayScreenReviewCardProps & {
  readonly activities?: LearningActivitiesProps;
  readonly interaction: ReturnType<typeof useReviewActivityInteraction>;
}) {
  return (
    <View>
      <NativeTodayScreenReviewCard
        {...props}
        automationPaused={Boolean(
          props.automationPaused || interaction.open || interaction.accepted,
        )}
        interactionPaused={Boolean(props.interactionPaused || interaction.open)}
      />
      {activities && (
        <NativeReviewLearningActivities
          key={props.card.id}
          {...activities}
          disabled={Boolean(activities.disabled || props.interactionPaused)}
          card={props.card}
          onOpenChange={interaction.onOpenChange}
          onAccepted={interaction.onAccepted}
          onReturn={props.onShowAnswer}
        />
      )}
    </View>
  );
}
