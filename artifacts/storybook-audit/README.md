# Storybook visual audit

343 stories; 686 desktop/phone captures; six expanded-state captures. All captures were visually screened using contact sheets; findings were inspected at full size.

Open review.html for the prioritized screenshot gallery. manifest.json contains capture diagnostics; findings.json contains recommendations.

## Coverage failures

- knowledge-native-study-tools--default at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- knowledge-native-study-tools--default at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--offline-study at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--offline-study at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--answer-revealed at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--answer-revealed at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--study-card-with-media at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--study-card-with-media at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--review-saving at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--review-saving at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--deleted-card-waiting-for-sync at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--deleted-card-waiting-for-sync at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--older-deleted-review-recovery at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--deleted-area-waiting-for-sync at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--deleted-area-waiting-for-sync at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-mobile-client--older-deleted-review-recovery at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-native-app-shell--today at 390px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-native-app-shell--today at 1440px: expected ExpoFontLoader.isLoaded to be a function, was undefined

The component failed to render properly, likely due to a configu
- screens-native-app-shell--tutor at 1440px: Couldn't find a screen named 'Tutor' to use as 'initialRouteName'.

The component failed to render properly, likely due to a confi
- screens-native-app-shell--tutor at 390px: Couldn't find a screen named 'Tutor' to use as 'initialRouteName'.

The component failed to render properly, likely due to a confi
- screens-native-app-shell--sharing at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-app-shell--sharing at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-app-shell--local-tutor at 1440px: Couldn't find a screen named 'Tutor' to use as 'initialRouteName'.

The component failed to render properly, likely due to a confi
- screens-native-app-shell--local-tutor at 390px: Couldn't find a screen named 'Tutor' to use as 'initialRouteName'.

The component failed to render properly, likely due to a confi
- screens-native-app-shell--local-sharing at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-app-shell--local-sharing at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--share-and-receive at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--share-and-receive at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--compare-upstream-update at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--compare-upstream-update at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-update-available at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-update-available at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--no-public-upstream-update at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--no-public-upstream-update at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-source-unavailable at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-source-unavailable at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-check-failed at 1440px: {"_tag":"ReleaseDraftFailure","reason":"storage"}
- screens-native-publishing--upstream-check-failed at 390px: {"_tag":"ReleaseDraftFailure","reason":"storage"}

## Remaining coverage gaps

Native styling/mocks, incorrect dashboard study-state fixtures, all interactive states, tablet, light theme, text zoom, Electron runtime and real native devices remain unverified. Error captures do not represent successful state coverage.
