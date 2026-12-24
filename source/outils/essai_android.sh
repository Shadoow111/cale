#!/usr/bin/env bash
# Attend un essai Android et affiche son résultat : outils/essai_android.sh <numéro d'exécution>
cd "$(dirname "$0")/.."; gh run watch "$1" --interval 20 > /dev/null 2>&1; rm -rf essais/em; gh run download "$1" -D essais/em
gh run view "$1" --log | grep -vE 'echo|version (info|2)' | grep -oE "(pages|conduite|maj)\).*((ok   |RATÉ).*|étape.*|version .*|ANR.*)" | sed -E 's/\).*(ok   |RATÉ|étape|version |ANR)/ \1/' | cut -c1-150
