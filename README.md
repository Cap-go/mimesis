# Mimesis

The charades party game: one phone, friends, zero words. In English, French, Spanish, Portuguese, German, Italian, Japanese and Chinese. Live on the [App Store](https://apps.apple.com/app/id1559423136) and [Google Play](https://play.google.com/store/apps/details?id=ee.forgr.mimesis).

<p>
  <img src="store/screenshots/en-US/ios-6.9/01-playing.jpg" width="200" alt="Playing a card" />
  <img src="store/screenshots/en-US/ios-6.9/02-teams.jpg" width="200" alt="Teams" />
  <img src="store/screenshots/en-US/ios-6.9/03-themes.jpg" width="200" alt="Themes" />
  <img src="store/screenshots/en-US/ios-6.9/05-winner.jpg" width="200" alt="Winner" />
</p>

Mimesis is the reference app for the [Capgo](https://capgo.app) stack: a Vue web app shipped as a native iOS and Android app with Capacitor, updated over the air, built in the cloud and published to both stores from one push to `main`.

## Stack

| Layer                              | What                                                                                                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App                                | Vue 3, Pinia, Vue Router, Tailwind CSS 4, Vite                                                                                                                       |
| Native shell                       | [Capacitor 8](https://capacitorjs.com)                                                                                                                               |
| Native chrome                      | [`@capgo/capacitor-native-navigation`](https://github.com/Cap-go/capacitor-native-navigation): system tab bar (Liquid Glass on iOS 26+), navbar and safe-area insets |
| Page transitions                   | [`@capgo/capacitor-transitions`](https://github.com/Cap-go/capacitor-transitions): iOS/Android page stack with swipe back                                            |
| Live updates                       | [`@capgo/capacitor-updater`](https://github.com/Cap-go/capacitor-updater)                                                                                            |
| Native builds and store publishing | [Capgo Cloud Build](https://capgo.app/docs/cli/cloud-build/getting-started/)                                                                                         |
| Other plugins                      | `@capgo/native-audio`, `@capgo/capacitor-crisp`, `@capacitor/haptics`, keep-awake, in-app review                                                                     |
| Backend                            | Cloudflare Worker + D1 + R2 in [`backend/`](backend), served at `api.mimesis.fun`                                                                                    |
| Website                            | Static site in [`website/`](website), a Cloudflare Worker with static assets                                                                                         |

## Release pipeline

App changes pushed to `main` run [`release.yml`](.github/workflows/release.yml):

1. `capacitor-standard-version` bumps `package.json`, `android/app/build.gradle` and the Xcode project from the conventional commits, writes `CHANGELOG.md` and tags the release.
2. The web build is uploaded to the Capgo `production` channel with `--delta`. Every installed app with compatible native code gets it on next launch, no store review.
3. `capgo bundle compatibility` compares the native plugins with what is in the stores. When native code changed, Capgo Cloud Build compiles iOS and Android and sends Android to Google Play production review. On a manual run, turning `review` off creates a Play draft only if a native build runs. Enable `native` to force the build when the compatibility check finds no native changes. iOS always stops at TestFlight. Select the build and verify the notes below before submitting it in App Store Connect. `--auto-min-update-version` keeps the new bundle away from older store builds until they update.

App Review notes: [`store/app-review-notes.txt`](store/app-review-notes.txt) holds the live updates disclosure (App Review Guideline 2.5.19). Before every iOS submission, paste the text in App Store Connect > App Review Information > Notes and verify it on the target version. Capgo Cloud Build does not set review notes. Use `fastlane ios listing` only for a full listing refresh. It also uploads metadata and screenshots and sets the demo account requirement to false because Mimesis requires no sign-in. The app shows the matching text in Settings under "Live updates".

Other workflows: [`ci.yml`](.github/workflows/ci.yml) (lint, types, tests, build), [`deploy_api.yml`](.github/workflows/deploy_api.yml) (Worker + D1 migrations), [`deploy_translate.yml`](.github/workflows/deploy_translate.yml) (translation Worker) and [`deploy_website.yml`](.github/workflows/deploy_website.yml).

Required secrets: `CAPGO_TOKEN`, `CLOUDFLARE_API_TOKEN`, plus the Capgo build credentials (`BUILD_CERTIFICATE_BASE64`, `P12_PASSWORD`, `APPLE_KEY_ID`, `APPLE_ISSUER_ID`, `APPLE_KEY_CONTENT`, `APP_STORE_CONNECT_TEAM_ID`, `CAPGO_IOS_PROVISIONING_MAP`, `ANDROID_KEYSTORE_FILE`, `KEYSTORE_KEY_ALIAS`, `KEYSTORE_KEY_PASSWORD`, `KEYSTORE_STORE_PASSWORD`, `PLAY_CONFIG_JSON`).

## Develop

```bash
bun install
bun run dev          # web app on http://localhost:3332, talks to api.mimesis.fun
bun run api:dev      # local Worker with a local D1 (set VITE_API_URL=http://localhost:8787)
bun run test         # unit tests
bun run sync         # build and copy into the native projects
bunx cap open ios    # or android
```

## Languages

Only English is stored. The app speaks the phone's language, whatever it is: UI strings, random names and cards come from the translation worker (`translate/`, served on `i18n.mimesis.fun`), the same approach as the Capgo website.

| What                                              | Where                                                                                                                                                      |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App UI                                            | `locales/en.json`                                                                                                                                          |
| Random player and team names                      | `locales/names.json`                                                                                                                                       |
| Cards                                             | `backend/content/en.json`, loaded into D1 by a migration built with `bun scripts/build-content-migration.ts migrations/<n>_<name>.sql` (run in `backend/`) |
| Store listing, release notes, screenshot captions | `store/listing/<store-locale>.json`, mapped to App Store and Play locale codes in `store/locales.json`                                                     |
| Website                                           | English in `website/`. Other languages are `/{lang}/`, translated on demand from `locales/site.json`                                                       |

How translation works:

- The worker keeps one dictionary per language in R2 (`dict/<lang>.json`, English text to translation). Requests only read it; anything missing is returned in English with `complete: false` and queued.
- A queue consumer translates the missing strings with Workers AI (`gpt-oss-120b`), UI first, then cards theme by theme. Artworks get their official local title, idioms become a local idiom, rebuses are re-invented as puns that work in that language.
- The app shows its last saved copy instantly (offline too) and refetches every 20 s while a language is still being translated.
- Editing an English string only translates that string again; the rest stays cached.

`translate/scripts/seed.ts` loaded the hand-made translations the app used to ship (de, es, fr, it, ja, pt, zh) into those dictionaries.

## Store listings and screenshots

`store/screenshots/<store-locale>/` holds the framed App Store (6.9" iPhone, 13" iPad) and Google Play captures for every language. To refresh them, build once with `VITE_DEMO=teams`, install it on an iPhone 6.9" and an iPad 13" simulator and an Android emulator, then:

```bash
bun scripts/capture-screenshots.ts <raw> iphone=<udid> ipad=<udid> android=<adb serial>
bun scripts/compose-screenshots.ts <raw>   # also renders store/play/<store-locale>/feature-graphic.png
```

Push the listings (text, screenshots, Play graphics, and on iOS the App Review notes from `store/app-review-notes.txt`) for every language with fastlane:

```bash
fastlane ios listing version:<editable App Store version>
fastlane android listing
```

`VITE_DEMO` only stages screens for captures; it is stripped from production builds.

## Promo videos

`promo/` is a [Remotion](https://www.remotion.dev) project that turns a real game, recorded on the iOS simulator, into:

- `store/preview/<locale>/app-preview.mp4`: App Store app previews (886×1920, 30 fps, en-US and fr-FR). Apple rejects previews that show a device frame or non-app footage, so the recording fills the whole video and only the captions are overlaid.
- `website/video/mimesis-<lang>.mp4` + `poster-<lang>.webp`: the website video (1920×1080).

The game is the `reel` demo scene (`src/services/demo.ts`): it plays through the real buttons, from adding a player to the winning confetti. To refresh the videos:

```bash
VITE_DEMO=reel bun run build && bunx cap sync ios   # then build and install on an iPhone 6.9" simulator
xcrun simctl spawn <udid> defaults write ee.forgr.mimesis CapacitorStorage.demo "reel en"
xcrun simctl io <udid> recordVideo --codec=h264 reel-en.mp4   # launch the app, stop after the confetti
ffmpeg -ss 3.5 -to 22.9 -i reel-en.mp4 -vf fps=30,scale=1080:-2 -an promo/public/reel-en.mp4   # same for fr
cd promo && bun install && bun run render   # bun run studio to preview and tweak
```

Tap times and captions live in `promo/src/theme.ts`. The background music (`promo/public/music.mp3`) is the tail of an instrumental generated with ChatCut, lined up so the song ends with each video.

The same render also writes the iOS 27 App Store creative assets to `store/creative/<locale>/`: `header.mp4` / `header.png` (product page header, 21:9, 3840×1646), `search.mp4` (search results, 3:2, 2880×1920) and `universal.png` (16:9, 5244×2950, works for both). They autoplay muted and loop, so they carry no sound and little text.

iPhone Duo supports both the closed outer display and the open inner display. Native Navigation 8.14 uses adaptive placement: on iOS, the Teams screen's “Choose a theme” arrow lives in the native tab bar (the trailing rail on Duo), follows team validity, and disappears on other tabs. The web and Android builds retain the in-page button.

Capture the native app with a `VITE_DEMO=teams` build installed on a Duo simulator. Fold the Duo closed for the outer pass, then unfold it for the inner pass (Device Hub / `agent-device fold`, or the Simulator pose controls). Capture one panel at a time; the inactive panel is black. The capture script selects each display explicitly rather than using the simulator's default display:

```bash
LOCALES=en-US,fr-FR bun scripts/capture-screenshots.ts /tmp/mimesis-raw duo-outer=<udid>
# Unfold the Duo before the second pass.
LOCALES=en-US,fr-FR bun scripts/capture-screenshots.ts /tmp/mimesis-raw duo-inner=<udid>
bun scripts/compose-screenshots.ts /tmp/mimesis-raw
```

Omit `LOCALES` to capture every listing language. Capture waits for the demo build to finish loading fonts and images and hide its splash screen; a missing readiness signal fails the run instead of saving a splash screen. Results live in `store/screenshots/<locale>/iphone-duo-{outer,inner}/`; the compositor preserves the capture's portrait or landscape orientation. Fastlane uploads the existing iPhone 6.9-inch and iPad 13-inch sets. The App Store Connect CLI (`asc`) supports Duo directly as `APP_IPHONE_DUO`.

Apple shares one ten-image Duo set per locale between both displays. Curate five captures from each panel (playing, duo, teams, themes, winner) into one locale directory with unique, ordered filenames, then validate and upload to an existing editable version:

```bash
asc screenshots validate --path <curated-locale-dir> --device-type APP_IPHONE_DUO
asc screenshots upload --app 1559423136 --version 3.14.0 --locale en-US --path <curated-locale-dir> --device-type APP_IPHONE_DUO --skip-existing
```

Repeat for `fr-FR` with its curated directory. If replacing an existing Duo set, preview with `--replace --dry-run`, then apply with `--replace --confirm`; this only replaces that locale's Duo screenshots, not its other device sets. Uploading screenshots does not submit or release the app.

For layout-only browser previews without native bars or system safe areas, use the web capture fallback (outer 1398×2034, inner 2007×2853):

```bash
VITE_DEMO=teams bunx vite --port 3334
bun scripts/capture-duo-screenshots.ts store/raw && bun scripts/compose-screenshots.ts store/raw
```

## App icon and splash

Sources live in `assets/` (`icon.svg`, `icon-foreground.svg`, `icon-background.svg`, `splash.svg` and their PNG renders). Regenerate the native sets with:

```bash
bunx @capacitor/assets generate --ios --android --iconBackgroundColor '#f08442' --splashBackgroundColor '#f08442'
```

## Backend

`backend/` is a Hono Worker with:

- `GET /v1/catalog`: themes and every English card in one cached response, so the app plays offline after the first launch. `translate/` serves the same shape in any language.
- `POST /v1/games`: records finished games per device.
- `GET /images/*`: card covers from R2.

`backend/scripts/migrate-from-supabase.ts` is the one-shot migration that moved the original Supabase data into D1 and R2.

## License

[AGPL-3.0](LICENCE.md)
