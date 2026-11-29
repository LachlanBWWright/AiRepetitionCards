import type { ReactNode } from "react";
import { Text } from "react-native";
import type { NativeButtonVariant } from "./NativeButton";

/** Label and supporting text for composed shared buttons. */
export function NativeButtonText({
  children,
  variant = "default",
  detail = false,
  numberOfLines,
}: {
  readonly children: ReactNode;
  readonly variant?: NativeButtonVariant;
  readonly detail?: boolean;
  readonly numberOfLines?: number;
}) {
  const color = variant === "secondary" || variant === "ghost" ? "text-recall-ink" : "text-white";
  return (
    <Text
      numberOfLines={numberOfLines}
      className={`${color} ${detail ? "text-xs" : "text-sm font-semibold"}`}
    >
      {children}
    </Text>
  );
}
