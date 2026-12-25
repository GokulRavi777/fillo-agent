# Setup for developers

## You need
- Node.js 22.13 or later in version 22, or 24.3 or later
- For Android builds: Android Studio, with its SDK, and Git Bash on Windows
- Only for the live crew: an Anthropic Console account

## Run and test
```
npm install
npm test
npm run typecheck
npm start
```
`npm start` shows a code to scan with Expo Go on the same Wi-Fi. Opening the app in Expo Go has not been tried yet.

For the server: `cd server`, `npm install`, `npm test`. It uses Vitest and TypeScript from the main folder, so install there first.

## Build the Android app
The build needs a signing key in the `.fillo-agent` folder in your home folder: `release.jks`, and `keystore.properties` with `storePassword`, `keyAlias` and `keyPassword`. Never commit them.

| Command (in Git Bash) | Result |
|---|---|
| `npm run release` | Offline app for all supported phones and the emulator |
| `FILLO_ABIS=arm64-v8a npm run release` | Faster and smaller, for most recent phones |
| `FILLO_PROFILE=live EXPO_PUBLIC_LIVE_URL=https://… npm run release` | Optional version with the live crew. Not built yet |

The first build downloads more than 1 GB and can take about an hour on a slow connection. Later arm64 builds took about 5 minutes.

## If something fails
| Message | Fix |
|---|---|
| `ninja: error: mkdir(...)` on Windows | The path is too long. Use the build script, which builds native code in a short folder (`.fa` in your home folder) |
| `Cannot find native binding` from Vitest | npm skipped a platform file. Install the `@rolldown/binding-…` package for your system, with the same version as `rolldown` |
| Gradle picks the wrong Java | Use Android Studio's Java 21. The build script does this |

## Automatic checks
`.github/workflows/checks.yml` runs the types, all tests, an app bundle and the permission check on every push to `main` and every pull request.

## Before you change anything
Read the rules in [CLAUDE.md](../CLAUDE.md). The most important: code decides facts, the Guard checks every message, the crew never gives the answer, and under-14s never reach an AI service.
