import { NativeButton } from "@recall/ui-native";

import { NativeCollapsibleTrigger, NativeCollapsibleContent } from "@recall/ui-native";

import { useState } from "react";
import { Linking, Platform, Text, View } from "react-native";
import { Effect, Either } from "effect";
import { NativeTimePicker } from "@recall/ui-native";
import type { useNativeDailyReminders } from "./useNativeDailyReminders";

export function NativeDailyReminderSettingsPanel({
  controller,
}: {
  readonly controller: ReturnType<typeof useNativeDailyReminders>;
}) {
  const { settings, ready, busy, notice, permissionBlocked, save } = controller;
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [draftTime, setDraftTime] = useState<Date | null>(null);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const selectedTime = draftTime ?? new Date(2000, 0, 1, settings.hour, settings.minute);
  const [inputNotice, setInputNotice] = useState<string | null>(null);
  const apply = async (enabled: boolean) => {
    setInputNotice(null);
    await save(
      enabled,
      enabled ? selectedTime.getHours() : settings.hour,
      enabled ? selectedTime.getMinutes() : settings.minute,
    );
    setTimePickerVisible(false);
  };
  const openSettings = async () => {
    const result = await Effect.runPromise(
      Effect.either(
        Effect.tryPromise({
          try: () => Linking.openSettings(),
          catch: () => ({ _tag: "OpenSettingsFailure" }) as const,
        }),
      ),
    );
    if (Either.isLeft(result))
      setInputNotice(
        "Could not open device settings. Open them manually to allow notifications for Recall.",
      );
  };
  return (
    <View className={"gap-4 p-4"}>
      <Text className={"text-[22px] font-bold text-recall-ink"}>Daily reminder</Text>
      <Text className={"text-recall-ink text-[14px] leading-[21px]"}>
        Remind me to study each day, even when the app is closed.
      </Text>
      <Text className={"text-recall-ink text-[14px] leading-[21px]"}>
        Status:{" "}
        {!ready
          ? "Loading…"
          : permissionBlocked
            ? "Notifications blocked"
            : settings.enabled
              ? "Enabled"
              : "Disabled"}
      </Text>
      <NativeButton
        label={`Reminder time · ${selectedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
        variant="secondary"
        disabled={!ready || busy}
        onPress={() => {
          setTimePickerVisible(true);
        }}
      />
      {timePickerVisible ? (
        <NativeTimePicker
          value={selectedTime}
          onValueChange={(time) => {
            setDraftTime(time);
            if (Platform.OS === "android") setTimePickerVisible(false);
          }}
          onDismiss={() => {
            setTimePickerVisible(false);
          }}
        />
      ) : null}
      {permissionBlocked ? (
        <View className="gap-2 rounded-xl border border-recall-line p-3">
          <Text accessibilityLiveRegion="polite" className="text-recall-ink">
            Allow Recall notifications in device settings, then return to save your reminder time.
          </Text>
          <NativeButton
            label="Open device settings"
            disabled={busy}
            onPress={() => void openSettings()}
          />
        </View>
      ) : (
        <NativeButton
          label={
            busy ? "Saving…" : settings.enabled ? "Save reminder time" : "Enable daily reminder"
          }
          disabled={!ready || busy}
          onPress={() => void apply(true)}
        />
      )}
      {settings.enabled ? (
        <NativeButton
          label="Disable reminder"
          variant="default"
          disabled={!ready || busy}
          onPress={() => void apply(false)}
        />
      ) : null}
      <NativeCollapsibleTrigger
        open={detailsVisible}
        title="Notification permissions"
        onToggle={() => {
          setDetailsVisible(!detailsVisible);
        }}
      />
      <NativeCollapsibleContent open={detailsVisible}>
        <View className={"gap-4"}>
          {!permissionBlocked && (
            <NativeButton
              label="Open notification permissions"
              variant="default"
              onPress={() => {
                void openSettings();
              }}
            />
          )}
          <Text className={"text-recall-ink text-[14px] leading-[21px]"}>
            Uses your device’s current timezone. Focus modes, battery restrictions and Android alarm
            settings can delay delivery.
          </Text>
        </View>
      </NativeCollapsibleContent>
      {(inputNotice ?? notice) && (
        <Text
          accessibilityLiveRegion="polite"
          className={"text-recall-ink text-[14px] leading-[21px]"}
        >
          {inputNotice ?? notice}
        </Text>
      )}
    </View>
  );
}
