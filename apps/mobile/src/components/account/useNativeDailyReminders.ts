import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { Effect, Either } from "effect";
import {
  defaultNativeDailyReminderSettings,
  installNativeDailyReminderResponses,
  nativeReminderPermissionBlocked,
  readNativeDailyReminderSettings,
  restoreNativeDailyReminder,
  saveNativeDailyReminder,
  type NativeDailyReminderFailure,
} from "../../storage/workspace/native-daily-reminders";

function errorMessage(error: NativeDailyReminderFailure): string {
  switch (error.reason) {
    case "permission-denied":
      return "Notifications are blocked. Allow them in device settings, then enable the reminder again.";
    case "invalid-settings":
      return "Reminder settings are invalid. Choose a valid time and save them again.";
    case "storage":
      return "Could not save reminder settings on this device. Please retry.";
    case "unavailable":
      return "Could not update device notifications. Scheduling is not confirmed; please retry.";
  }
}
export function useNativeDailyReminders(onOpenToday: () => void) {
  const [settings, setSettings] = useState(defaultNativeDailyReminderSettings);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    const isMounted = () => mounted;
    const refresh = async () => {
      const result = await Effect.runPromise(Effect.either(restoreNativeDailyReminder));
      if (!isMounted()) return;
      if (Either.isRight(result)) {
        setSettings(result.right);
        const permission = await Effect.runPromise(Effect.either(nativeReminderPermissionBlocked));
        if (isMounted() && Either.isRight(permission)) setPermissionBlocked(permission.right);
      } else {
        if (result.left.reason === "permission-denied") setPermissionBlocked(true);
        if (result.left.reason !== "permission-denied") setNotice(errorMessage(result.left));
        const stored = await Effect.runPromise(Effect.either(readNativeDailyReminderSettings));
        if (isMounted() && Either.isRight(stored)) setSettings(stored.right);
      }
      if (isMounted()) {
        if (Either.isLeft(responses)) setNotice(errorMessage(responses.left));
        setReady(true);
      }
    };
    const responses = Effect.runSync(
      Effect.either(installNativeDailyReminderResponses(onOpenToday)),
    );
    void refresh();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      mounted = false;
      appState.remove();
      if (Either.isRight(responses)) responses.right();
    };
  }, [onOpenToday]);
  const save = useCallback(async (enabled: boolean, hour: number, minute: number) => {
    setBusy(true);
    const result = await Effect.runPromise(
      Effect.either(saveNativeDailyReminder({ enabled, hour, minute })),
    );
    if (Either.isRight(result)) {
      setSettings(result.right);
      if (enabled) setPermissionBlocked(false);
      setNotice(enabled ? "Reminder saved." : "Daily reminder disabled.");
    } else {
      setPermissionBlocked(result.left.reason === "permission-denied");
      setNotice(result.left.reason === "permission-denied" ? null : errorMessage(result.left));
      const stored = await Effect.runPromise(Effect.either(readNativeDailyReminderSettings));
      if (Either.isRight(stored)) setSettings(stored.right);
    }
    setBusy(false);
  }, []);
  const markCleared = useCallback(() => {
    setSettings(defaultNativeDailyReminderSettings);
    setNotice("Reminder disabled.");
  }, []);
  return { settings, ready, busy, notice, permissionBlocked, save, markCleared };
}
