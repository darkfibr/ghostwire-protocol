#!/usr/bin/env bash
# Zero-Gradle reproducible Android APK builder for GHOSTWIRE // PROTOCOL
# Requirements: Android SDK build-tools (36.0.0+), platform android-36, JDK 17+, Python 3
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WEB="$ROOT_DIR/web"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}"
BUILD_TOOLS_VER="${ANDROID_BUILD_TOOLS:-36.0.0}"
API_LEVEL="${ANDROID_API_LEVEL:-36}"
BT="$SDK/build-tools/$BUILD_TOOLS_VER"
ANDROID_JAR="$SDK/platforms/android-$API_LEVEL/android.jar"

KEYSTORE="${KEYSTORE_PATH:-$SCRIPT_DIR/local-debug.jks}"
KEY_ALIAS="${KEY_ALIAS:-ghostwire}"
KEY_PASS="${KEYSTORE_PASS:-android_dev_only}"
OUT_APK="${OUT_APK:-$SCRIPT_DIR/GhostwireProtocol-v4.2.apk}"

if [ ! -x "$BT/aapt2" ] || [ ! -f "$ANDROID_JAR" ]; then
  echo "ERROR: Android SDK build-tools ($BT) or platform ($ANDROID_JAR) not found." >&2
  echo "Set ANDROID_SDK_ROOT to your Android SDK path and retry." >&2
  exit 1
fi

# 1. Bundle web app + vectors + splash + OST into APK assets/www/
rm -rf "$SCRIPT_DIR/assets/www"
mkdir -p "$SCRIPT_DIR/assets/www/ost"
cp "$WEB"/{index.html,style.css,vectors.js,audio.js,missions.js,engine.js,splash.jpg} "$SCRIPT_DIR/assets/www/"
cp "$WEB"/ost/*.mp3 "$SCRIPT_DIR/assets/www/ost/"

# 2. Generate local dev keystore if none provided via KEYSTORE_PATH
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "$KEY_PASS" \
    -keypass "$KEY_PASS" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Ghostwire Local Dev, O=Open Source, C=US"
  chmod 600 "$KEYSTORE"
fi

BUILD="$SCRIPT_DIR/build"
rm -rf "$BUILD"
mkdir -p "$BUILD"/{res_compiled,gen,obj,dex}

"$BT/aapt2" compile --dir "$SCRIPT_DIR/res" -o "$BUILD/res_compiled/resources.zip"

"$BT/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$SCRIPT_DIR/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  -A "$SCRIPT_DIR/assets" \
  -0 .mp3 -0 .jpg -0 .png \
  "$BUILD/res_compiled/resources.zip"

javac --release 17 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD/obj" \
  "$BUILD/gen/com/blackfish/ghostwire/R.java" \
  "$SCRIPT_DIR/src/com/blackfish/ghostwire/MainActivity.java"

"$BT/d8" --release --min-api 28 \
  --lib "$ANDROID_JAR" \
  --output "$BUILD/dex" \
  $(find "$BUILD/obj" -name '*.class')

python3 -c '
import zipfile, sys
with zipfile.ZipFile(sys.argv[1], "a", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.write(sys.argv[2], "classes.dex")
' "$BUILD/unsigned.apk" "$BUILD/dex/classes.dex"

"$BT/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"

"$BT/apksigner" sign \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --out "$OUT_APK" \
  "$BUILD/aligned.apk"

"$BT/apksigner" verify --verbose "$OUT_APK" | head -n 10
ls -lh "$OUT_APK"
