# Releasing

## Before every release
1. In `app.config.ts`, raise `version` and add 1 to `versionCode`. Never change `package`.
2. Run `npm test` and `npm run typecheck`.
3. Run `npm run release`. The file appears in `release/`.
4. Install it **over** the previous version on a real phone, and check that the players and missions are still there.
5. Play one mission in airplane mode.

## The signing key
It is in the `.fillo-agent` folder in your home folder: `release.jks` and `keystore.properties` (its password). Both are outside this project, so they are never committed.

**Back up both files somewhere safe and private today.** If they are lost, no update can install over the old app and students lose their saved work.

## Check the internet permission
The offline release must not contain it:
```
%LOCALAPPDATA%\Android\Sdk\build-tools\36.1.0\aapt2 dump permissions release\fillo-agent-<version>.apk
```
`android.permission.INTERNET` must not be listed.

## Installing on a phone
Copy the APK to the phone and open it. Android asks for permission to install from that app and shows a warning, because it is not from the Play Store.

## Expo's cloud build instead
`eas.json` has an `offline-release` profile: `npx eas-cli build -p android --profile offline-release`. It needs an Expo account. You must give it the same signing key, or updates will not install.
