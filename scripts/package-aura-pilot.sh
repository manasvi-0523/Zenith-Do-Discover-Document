#!/usr/bin/env bash
set -euo pipefail
apk="$(find android/app/build/outputs/apk/release -maxdepth 1 -type f -name '*.apk' -print -quit)"
test -n "$apk"
tools="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
mkdir -p pilot-dist
out="pilot-dist/zenith-aura-pilot-v1-arm64.apk"
# A fresh disposable signing key is for this closed candidate only, never a store release.
# Always sign with the candidate key; this also avoids reliance on a generated debug signature.
key="$RUNNER_TEMP/aura-candidate.jks"
keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias pilot -dname CN=Zenith-Pilot-Candidate -keyalg RSA -keysize 2048 -validity 365
"$tools/zipalign" -f -P 16 4 "$apk" "$RUNNER_TEMP/aura-aligned.apk"
"$tools/apksigner" sign --ks "$key" --ks-pass pass:android --key-pass pass:android --out "$out" "$RUNNER_TEMP/aura-aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$out" > pilot-dist/signature.txt
"$tools/aapt" dump badging "$out" > pilot-dist/apk-metadata.txt
grep -F "package: name='com.manasvi0523.zenith'" pilot-dist/apk-metadata.txt
grep -F 'arm64-v8a' pilot-dist/apk-metadata.txt
python3 - "$out" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    abis={p.split('/')[1] for p in z.namelist() if p.startswith('lib/') and p.endswith('.so')}
    assert abis == {'arm64-v8a'}, abis
    print('Verified native ABI: arm64-v8a')
PY
printf 'Candidate only; do not distribute before native acceptance and hosted auth verification.\nSource PR #15: fc4116aa7dfea354b1f7fa0be4a6dea6d0271260\nBuild commit: %s\nEngine: aura-v1-focus6\nSigning: disposable CI key; updates from another build may require reinstall.\n' "$GITHUB_SHA" > pilot-dist/BUILD.txt
cp docs/testing/AURA_PILOT_INSTALL.md pilot-dist/INSTALL.md
(cd pilot-dist && sha256sum zenith-aura-pilot-v1-arm64.apk > SHA256SUMS.txt)
echo 'PASS: signed ARM64 candidate and checksum prepared'
