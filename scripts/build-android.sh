#!/usr/bin/env bash
# Builds the installable offline release on this laptop. No Expo account or cloud build is needed.
# Usage: bash scripts/build-android.sh
# Needs Android Studio (SDK and its Java 21) and the signing key in ~/.fillo-agent. Never commit or lose that key.
set -euo pipefail
cd "$(dirname "$0")/.."
KEYS="${FILLO_KEYS:-$HOME/.fillo-agent}"
# FILLO_PROFILE=live makes the optional build with the AI crew. It needs EXPO_PUBLIC_LIVE_URL. Everything else is offline.
export RELEASE_PROFILE="${FILLO_PROFILE:-offline}" NODE_ENV=production
SUFFIX=""
case "$RELEASE_PROFILE" in
  offline) unset EXPO_PUBLIC_LIVE_URL ;;
  live) : "${EXPO_PUBLIC_LIVE_URL:?Set EXPO_PUBLIC_LIVE_URL to the https address of the live crew server}"; SUFFIX="-live" ;;
  *) echo "FILLO_PROFILE must be offline or live"; exit 1 ;;
esac
export ANDROID_HOME="${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}"
export JAVA_HOME="${FILLO_JAVA:-/c/Program Files/Android/Android Studio/jbr}"
read_key() { grep "^$1=" "$KEYS/keystore.properties" | cut -d= -f2-; }

npx expo prebuild --platform android --no-install --clean
# Gradle reads the signing details from the environment, so they never appear in a command or a file here.
STORE="$KEYS/release.jks"
command -v cygpath >/dev/null && STORE="$(cygpath -m "$STORE")"
CXX_DIR="$HOME/.fa"
command -v cygpath >/dev/null && CXX_DIR="$(cygpath -m "$CXX_DIR")"
export FILLO_CXX="$CXX_DIR"
cd android
cat >> app/build.gradle <<GRADLE

// Added by scripts/build-android.sh
android.signingConfigs {
    fillo {
        storeFile file(System.getenv("FILLO_STORE"))
        storePassword System.getenv("FILLO_STORE_PASSWORD")
        keyAlias System.getenv("FILLO_ALIAS")
        keyPassword System.getenv("FILLO_KEY_PASSWORD")
    }
}
android.buildTypes.release.signingConfig android.signingConfigs.fillo
// Windows allows 260 characters in a path. Native code is built in a short folder, with long names shortened.
android.externalNativeBuild.cmake.buildStagingDirectory file(System.getenv("FILLO_CXX"))
android.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=200"
GRADLE
export FILLO_STORE="$STORE" FILLO_STORE_PASSWORD="$(read_key storePassword)" FILLO_ALIAS="$(read_key keyAlias)" FILLO_KEY_PASSWORD="$(read_key keyPassword)"
./gradlew --no-daemon assembleRelease -PreactNativeArchitectures="${FILLO_ABIS:-armeabi-v7a,arm64-v8a,x86_64}" --console=plain
cd ..
mkdir -p release
VERSION="$(node -p "require('./android/app/build/outputs/apk/release/output-metadata.json').elements[0].versionName + '-' + require('./android/app/build/outputs/apk/release/output-metadata.json').elements[0].versionCode")"
cp android/app/build/outputs/apk/release/app-release.apk "release/fillo-agent-$VERSION$SUFFIX.apk"
echo "Built release/fillo-agent-$VERSION$SUFFIX.apk"
