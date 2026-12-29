#!/bin/bash
# Builds the TV apps people download from /instalar. Only needed after changing apps/.
# Needs the Android SDK and LG's ares-package.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd apps/android && ./gradlew -q assembleRelease)
cp apps/android/app/build/outputs/apk/release/app-release.apk public/truco.apk
rm -f public/truco.wgt public/truco.ipk
# Left unsigned: a Samsung app is signed for one TV, which the installer does.
(cd apps/hosted && zip -qrX ../../public/truco.wgt config.xml index.html icon.png)
ares-package apps/hosted -o public >/dev/null
mv public/dev.braggio.truco_*.ipk public/truco.ipk
