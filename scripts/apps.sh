#!/bin/bash
# Builds the TV apps people download from /instalar. Only needed after changing apps/.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd apps/android && ./gradlew -q assembleRelease)
cp apps/android/app/build/outputs/apk/release/app-release.apk public/truco.apk
rm -f public/truco-lg-samsung.zip
(cd apps && zip -qrX ../public/truco-lg-samsung.zip hosted -x '*.wgt' '*.ipk' '*/.*')
