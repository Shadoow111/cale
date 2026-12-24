#!/usr/bin/env bash
# Assemble l'appli et fabrique apk/permis-clio.apk signé. Usage : android/construire.sh <numéro de version entier>
# La clé de signature reste sur le serveur, dans ~/.secrets (la même est nécessaire pour les mises à jour).
set -euo pipefail
V=${1:?numéro de version}; cd "$(dirname "$0")"
(cd .. && node outils/construire.mjs)
SDK=~/.local/share/android-sdk; BT=$SDK/build-tools/35.0.0; JAR=$SDK/platforms/android-35/android.jar
KS=~/.secrets/permis-release.jks; PW=~/.secrets/permis-keystore.pw
W=$(mktemp -d -p ..  .construction.XXXX); W=$(realpath "$W"); trap 'rm -rf "$W"' EXIT; mkdir -p "$W/classes" "$W/a"
cp -r ../dist "$W/a/www"
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 --version-code "$V" --version-name "1.$V" -A "$W/a" -o "$W/base.apk" --java "$W" "$W/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -nowarn -encoding UTF-8 -source 11 -target 11 -cp "$JAR" -d "$W/classes" $(find src "$W/fr" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$W" $(find "$W/classes" -name '*.class')
python3 -c "import sys,zipfile;zipfile.ZipFile(sys.argv[1]+'/base.apk','a',zipfile.ZIP_DEFLATED).write(sys.argv[1]+'/classes.dex','classes.dex')" "$W"
"$BT/zipalign" -f -p 4 "$W/base.apk" "$W/aligned.apk"
"$BT/apksigner" sign --ks "$KS" --ks-key-alias permis --ks-pass "file:$PW" --out ../apk/permis-clio.apk "$W/aligned.apk"
rm -f ../apk/permis-clio.apk.idsig
"$BT/apksigner" verify --verbose ../apk/permis-clio.apk | head -4
ls -l ../apk
