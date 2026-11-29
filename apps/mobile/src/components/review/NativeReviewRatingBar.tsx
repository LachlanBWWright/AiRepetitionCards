import { NativeButtonPrimitive, NativeButtonText } from "@recall/ui-native";
import type { ReviewRating } from "@recall/scheduler";
import { Text, View } from "react-native";

const ratings = [
  ["again", "Again", "I forgot the answer"],
  ["hard", "Hard", "I recalled it with difficulty"],
  ["good", "Good", "I recalled it"],
  ["easy", "Easy", "Recall was effortless"],
] as const satisfies readonly (readonly [ReviewRating, string, string])[];

type Props = {
  readonly reviewDelays: Readonly<Partial<Record<ReviewRating, string>>>;
  readonly disabled: boolean;
  readonly saving: boolean;
  readonly onReview: (rating: ReviewRating) => void;
};

export function NativeReviewRatingBar({ reviewDelays, disabled, saving, onReview }: Props) {
  return (
    <View className="gap-2" accessibilityLabel="Recall ratings">
      {saving && (
        <Text accessibilityLiveRegion="polite" className="text-sm text-recall-muted">
          Saving review…
        </Text>
      )}
      <View className="flex-row gap-2">
        {ratings.map(([rating, label, meaning]) => (
          <NativeButtonPrimitive
            variant="secondary"
            size="rating"
            className="flex-1"
            key={rating}
            accessibilityRole="button"
            accessibilityHint={meaning}
            disabled={disabled}
            accessibilityState={{ disabled, busy: saving }}
            onPress={() => {
              onReview(rating);
            }}
          >
            <NativeButtonText variant="secondary">{label}</NativeButtonText>
            {reviewDelays[rating] && (
              <NativeButtonText variant="secondary" detail>
                {reviewDelays[rating]}
              </NativeButtonText>
            )}
          </NativeButtonPrimitive>
        ))}
      </View>
    </View>
  );
}
