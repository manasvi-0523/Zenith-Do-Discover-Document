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
# Start the ADB server before the emulator and bind every command to a known serial.
ADB="$ANDROID_HOME/platform-tools/adb"
EMU="$ANDROID_HOME/emulator/emulator"
export ANDROID_SERIAL=emulator-5554
"$ADB" version
"$EMU" -version
"$EMU" -list-avds
df -h "$RUNNER_TEMP" "$ANDROID_HOME"
free -m
"$ADB" start-server
emulator_pid=''
emulator_log=''
cleanup(){
  local rc=$?
  trap - EXIT
  if (( rc != 0 )); then
    echo "::group::Android failure diagnostics"
    "$ADB" devices -l || true
    if [[ -n "$emulator_log" && -f "$emulator_log" ]]; then tail -n 160 "$emulator_log" || true; fi
    timeout 15 "$ADB" logcat -b crash -d -t 100 || true
    echo "::endgroup::"
  fi
  timeout 10 "$ADB" emu kill >/dev/null 2>&1 || true
  if [[ -n "$emulator_pid" ]]; then kill "$emulator_pid" 2>/dev/null || true; wait "$emulator_pid" 2>/dev/null || true; fi
  exit "$rc"
}
trap cleanup EXIT
boot_emulator(){
  local gpu="$1" i state
  emulator_log="$RUNNER_TEMP/emulator-$gpu.log"
  echo "Starting zenith-ci with GPU mode $gpu"
  "$EMU" -avd zenith-ci -port 5554 -no-window -no-audio -no-boot-anim -no-snapshot -gpu "$gpu" -feature -Vulkan -cores 2 -memory 2048 -camera-back none -camera-front none -verbose >"$emulator_log" 2>&1 &
  emulator_pid=$!
  for i in $(seq 1 100); do
    if ! kill -0 "$emulator_pid" 2>/dev/null; then
      echo "Emulator process exited before boot"
      tail -n 100 "$emulator_log" || true
      return 1
    fi
    state="$(timeout 5 "$ADB" get-state 2>/dev/null || true)"
    if [[ "$state" == device ]]; then
      if [[ "$(timeout 10 "$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" == 1 ]] && timeout 10 "$ADB" shell pm path android >/dev/null 2>&1; then
        echo "Android boot complete; package manager responding"
        return 0
      fi
    fi
    if (( i % 10 == 0 )); then
      echo "Boot probe $i; adb state: ${state:-not connected}"
      tail -n 5 "$emulator_log" || true
    fi
    sleep 3
  done
  echo "Emulator boot deadline exceeded"
  tail -n 100 "$emulator_log" || true
  return 1
}
if ! boot_emulator swiftshader; then
  echo "First boot failed; retrying once with automatic software renderer"
  timeout 10 "$ADB" emu kill >/dev/null 2>&1 || true
  kill "$emulator_pid" 2>/dev/null || true
  wait "$emulator_pid" 2>/dev/null || true
  emulator_pid=''
  "$ADB" kill-server || true
  "$ADB" start-server
  boot_emulator software
fi
"$ADB" devices -l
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
