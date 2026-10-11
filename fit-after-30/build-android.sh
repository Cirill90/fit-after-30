#!/usr/bin/env bash
# Baut die App mit Gradle: APK zum direkten Installieren und AAB für den Upload in Google Play.
# Voraussetzungen: JDK 17 und Android SDK (Pfad in android/local.properties oder ANDROID_HOME).
# Signatur: ohne weitere Angaben der Prototyp-Schlüssel aus .build/; für Play den Upload-Schlüssel über
# FA30_KEYSTORE, FA30_KEYSTORE_PASSWORD, FA30_KEY_ALIAS und FA30_KEY_PASSWORD setzen.
set -euo pipefail
cd "$(dirname "$0")"
[ -f android/local.properties ] || echo "sdk.dir=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}" > android/local.properties
(cd android && ./gradlew assembleRelease bundleRelease --console=plain -q)
mkdir -p ../outputs/android
cp android/app/build/outputs/apk/release/app-release.apk ../outputs/android/Fit-After-30-Prototyp.apk
cp android/app/build/outputs/bundle/release/app-release.aab ../outputs/android/Fit-After-30.aab
"${ANDROID_HOME:-$HOME/Android/Sdk}/build-tools/36.0.0/apksigner" verify ../outputs/android/Fit-After-30-Prototyp.apk && echo "APK und AAB unter ../outputs/android/"
