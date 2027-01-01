#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$PATH"
command -v adb >/dev/null
package=com.manasvi0523.zenith
apk="$(find android/app/build/outputs/apk/release -maxdepth 1 -type f -name '*.apk' -print -quit)"
test -n "$apk"
# Use the ephemeral runner's debug key if the release variant is unsigned.
tools="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
if ! "$tools/apksigner" verify "$apk"; then
  key="$RUNNER_TEMP/zenith-smoke.jks"
  keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias smoke -dname CN=Zenith-CI -keyalg RSA -keysize 2048 -validity 1
  "$tools/zipalign" -f -P 16 4 "$apk" "$RUNNER_TEMP/zenith-aligned.apk"
  "$tools/apksigner" sign --ks "$key" --ks-pass pass:android --key-pass pass:android --out "$RUNNER_TEMP/zenith-smoke.apk" "$RUNNER_TEMP/zenith-aligned.apk"
  apk="$RUNNER_TEMP/zenith-smoke.apk"
fi
"$tools/apksigner" verify "$apk"
"$ANDROID_HOME/emulator/emulator" -avd zenith-ci -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >"$RUNNER_TEMP/emulator.log" 2>&1 &
emulator_pid=$!
trap 'adb emu kill >/dev/null 2>&1 || true; kill "$emulator_pid" 2>/dev/null || true' EXIT
timeout 180 "$ANDROID_HOME/platform-tools/adb" wait-for-device
for i in $(seq 1 90); do
  if [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; then break; fi
  sleep 2
done
test "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1
adb shell input keyevent 82
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb install -t "$apk"
component="$(adb shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$package" | tr -d '\r' | tail -1)"
case "$component" in "$package/"*) ;; *) echo "No launcher activity"; exit 1;; esac
assert_sign_in(){
  for i in $(seq 1 15); do
    if adb shell uiautomator dump /sdcard/zenith-smoke.xml >/dev/null 2>&1 &&
      xml="$(adb shell cat /sdcard/zenith-smoke.xml)" &&
      grep -Fq 'Welcome back' <<<"$xml"; then
      return 0
    fi
    sleep 2
  done
  echo "Sign-in screen not found"
  return 1
}
adb shell am start -W -n "$component"
assert_sign_in
adb shell input keyevent KEYCODE_HOME
adb shell am start -W -n "$component"
assert_sign_in
adb shell am force-stop "$package"
adb shell am start -W -n "$component"
assert_sign_in
echo "PASS: APK installed; unauthenticated sign-in screen visible on initial, warm and cold launches."
echo "No live credentials, account creation, private records, or provider calls were used."
