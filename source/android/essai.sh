#!/usr/bin/env bash
# Lancé par GitHub Actions (voir .github/workflows/essai-appli.yml).
set -euo pipefail
PARCOURS=${1:-pages}   # pages, conduite ou maj (mise à jour intégrée)
if [ $PARCOURS = maj ] && [ ! -f apk/ancienne.apk ]; then echo "sans objet : pas d'apk/ancienne.apk"; exit 0; fi
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"
IMG="system-images;android-34;google_apis;x86_64"; mkdir -p captures
sudo chmod 666 /dev/kvm
(yes || true) | sdkmanager "$IMG" emulator platform-tools > /dev/null
echo no | avdmanager create avd -n essai -k "$IMG" -d pixel_6 --force > /dev/null
emulator -avd essai -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 > captures/emulateur.txt 2>&1 &
timeout 90 adb wait-for-device
timeout 240 bash -c 'until [ "$(adb shell getprop sys.boot_completed | tr -d "\r")" = 1 ]; do sleep 3; done'
adb shell settings put global window_animation_scale 0
sleep 60   # les services Google finissent de démarrer : s'ils tombent, Android ferme aussi l'appli
adb shell settings put secure immersive_mode_confirmations confirmed
cap() { adb exec-out screencap -p > "captures/$1.png"; }
# Touche un élément de la page d'après son texte
toucher() { local XY=; for _ in 1 2 3 4 5; do adb shell uiautomator dump /sdcard/u.xml > /dev/null; adb exec-out cat /sdcard/u.xml > captures/u.xml; XY=$(python3 -c '
import re, sys
for n in re.findall(r"<node [^>]*>", open("captures/u.xml", encoding="utf-8").read()):
    if re.search(sys.argv[1], " ".join(re.findall(r" (?:text|content-desc)=\"([^\"]*)", n))):
        a, b, c, d = map(int, re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", n).groups())
        if c > a and d > b: print((a + c) // 2, (b + d) // 2); break
' "$1"); [ -n "$XY" ] && break; sleep 3; done; [ -n "$XY" ] || { echo "RATÉ élément introuvable : $1"; cap echec; exit 1; }; adb shell input tap $XY; echo "ok   touché : $1"; }
vivante() { adb shell pidof fr.permisclio > /dev/null && echo "ok   $1" || { echo "RATÉ $1"; exit 1; }; }
trap 'adb logcat -d > captures/journal.txt || true' EXIT
adb shell settings put global hide_error_dialogs 1
# Mise à jour intégrée : l'ancienne version doit trouver, télécharger et installer celle de GitHub (seulement si apk/ancienne.apk est fourni)
if [ $PARCOURS = maj ]; then KO=0
  code() { adb shell dumpsys package fr.permisclio | grep -m1 -o 'versionCode=[0-9]*' | cut -d= -f2; }
  adb install apk/ancienne.apk; A=$(code); echo "version installée : $A"
  adb shell appops set fr.permisclio REQUEST_INSTALL_PACKAGES allow
  adb shell am start -W -n fr.permisclio/.Principale > /dev/null; sleep 150; cap m1-accueil
  toucher '^(Télécharger|Installer)'; sleep 25; cap m2; if ! adb shell dumpsys window | grep -i mCurrentFocus | grep -qi installer; then (toucher '^Installer') || true; sleep 20; fi; cap m3-accord
  toucher '^(Update|Mettre|Install)'; sleep 45; cap m4-apres; N=$(code); echo "version après : $N"; [ "$N" -gt "$A" ] && echo "ok   mise à jour depuis l'appli" || { echo "RATÉ mise à jour"; KO=1; }
  [ $KO = 0 ]; exit
fi
adb install apk/permis-clio.apk
adb shell svc wifi disable; adb shell svc data disable; sleep 3   # tout doit marcher sans réseau
adb shell dumpsys package com.google.android.webview | grep -m1 versionName || true
adb shell am start -W -n fr.permisclio/.Principale; sleep 30; adb shell pidof fr.permisclio > /dev/null || { echo "fermée au démarrage du système, relancée"; adb logcat -d | grep 'Killing.*fr.permisclio' || true; adb shell am start -W -n fr.permisclio/.Principale; }
# Sans carte graphique, l'émulateur est très lent : on attend la première image de la 3D (repère écrit par l'appli)
timeout 330 bash -c 'until adb logcat -d | grep -q "première image\|premi.*re image"; do sleep 5; done' || echo "RATÉ pas de première image"
adb logcat -d | grep -o "étape.*" || true; sleep 20; vivante "ouverture sans réseau"; cap 1-voiture
# Touches par position (Pixel 6, 1080 x 2400) : la 3D animée empêche uiautomator de lire l'écran
t() { adb shell input tap "$1" "$2"; sleep "$3"; }
# Chaque écran doit vraiment différer du précédent (barre d'état exclue), sinon la touche n'a rien fait
# Sans carte graphique une image peut prendre plus d'une minute : on reprend la capture jusqu'à 150 s
diff() { local i; for i in $(seq 11); do if [ $i = 11 ]; then compare "$@" || KO=1; elif compare "$@" > captures/ecart.txt; then cat captures/ecart.txt; break; else sleep 15; cap "$2"; fi; done; }
compare() { python3 - "captures/$1.png" "captures/$2.png" "$3" <<'P'
import sys
from PIL import Image, ImageChops, ImageStat
a, b = (Image.open(f).convert("L").crop((0, 130, 1080, 2300)) for f in sys.argv[1:3])
d = ImageStat.Stat(ImageChops.difference(a, b)).mean[0]
print("ok  " if d > 3 else "RATÉ", sys.argv[3], "écart", round(d, 1)); sys.exit(d <= 3)
P
}
KO=0; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null || true; sleep 5; cap 1-voiture
if [ $PARCOURS = conduite ]; then
  t 324 2260 60; cap 2-conducteur; diff 1-voiture 2-conducteur "onglet Voiture"
  t 800 2055 120; cap c1; diff 2-conducteur c1 "mode Conduire"; vivante "piste affichée"
  t 393 1800 25; cap c2   # ceinture
  adb shell input swipe 130 2200 130 2210 9000 & sleep 3; adb shell input tap 160 1800; wait %2 2>/dev/null || true; sleep 30; cap c3; vivante "commandes de conduite"
  sleep 60; adb shell input keyevent BACK; sleep 40; cap c4; diff c3 c4 "retour quitte la conduite"; vivante "toujours ouverte"
  adb logcat -d | grep -E "chromium.*CONSOLE" | grep -iE "error|uncaught" | head -10 || true; [ $KO = 0 ]; exit
fi
t 540 2260 15; cap 4-verifs; diff 1-voiture 4-verifs "onglet Vérifs"
t 756 2260 10; cap 5-code; diff 4-verifs 5-code "onglet Code"
t 283 729 10; cap 6-question; diff 5-code 6-question "série de questions"
adb shell input keyevent BACK; sleep 6; cap 6b-retour; diff 6-question 6b-retour "retour ferme la question"
t 972 2260 10; cap 7-fiches; t 540 414 10; cap 7b-panneaux; diff 7-fiches 7b-panneaux "fiche Panneaux"
adb shell input keyevent BACK; sleep 6; cap 8-retour; diff 7b-panneaux 8-retour "retour ferme la fiche"
t 324 2260 45; cap 2-conducteur; diff 8-retour 2-conducteur "onglet Voiture"
t 621 239 60; cap 2-exterieur; diff 2-conducteur 2-exterieur "vue extérieure"
t 787 239 60; cap 3-moteur; diff 2-exterieur 3-moteur "vue moteur"
t 280 2055 60; cap 3b-visite; diff 3-moteur 3b-visite "visite guidée"
vivante "toujours ouverte"
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 30; cap 9-paysage; vivante "paysage"
adb logcat -d | grep -A2 "FATAL EXCEPTION" | grep "fr.permisclio" && exit 1 || echo "ok   aucun plantage de l'appli"
adb logcat -d | grep -E "chromium.*CONSOLE" | grep -iE "error|uncaught" | head -10 || true
[ $KO = 0 ]
