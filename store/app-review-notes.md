# App Review notes

The release pipeline does not set App Review notes (Capgo Cloud Build submits the binary and fastlane only pushes the listing), so this file is the source of truth. Paste the block below in **App Store Connect > App Review Information > Notes** on every submission, after any other notes for that version.

```
Live updates disclosure (Capgo):
Mimesis is built with Capacitor and uses Capgo (capgo.app), a live update service, so we can ship bug fixes quickly between App Store releases. Live updates only replace the app's web layer (HTML, CSS and JavaScript run by WKWebView). They never download or run native code, never change the app's primary purpose, and never add features or permissions that were not reviewed. Any change to native code, permissions or the app's purpose ships as a new build through App Review. The app states this to users in Settings, at the bottom of the screen under "Live updates". This follows section 3.3.1(B) of the Apple Developer Program License Agreement and App Review Guidelines 2.5.2 and 2.5.19.
```

The in-app text lives in `locales/en.json` (`liveUpdatesTitle`, `liveUpdates`) and is shown in the Settings footer (`src/views/SettingsPage.vue`). Keep both in sync.
