#!/usr/bin/env bash
# Met en ligne l'APK et sa page dans le dépôt public Shadoow111/permis-clio. Usage : outils/publier.sh <numéro de version>
set -euo pipefail
V=${1:?numéro de version}; cd "$(dirname "$0")/.."; D=.publication
# un numéro annoncé différent de celui du fichier bloquerait la mise à jour dans l'appli
R=$(~/.local/share/android-sdk/build-tools/35.0.0/aapt2 dump badging apk/permis-clio.apk | grep -o "versionCode='[0-9]*'" | tr -dc 0-9); [ "$R" = "$V" ] || { echo "l'APK est en version $R, pas $V"; exit 1; }
[ -d $D/.git ] || git clone -q git@github.com:Shadoow111/permis-clio.git $D
git -C $D config user.name Shadoow111; git -C $D config user.email 120816537+Shadoow111@users.noreply.github.com
cp -r publication/. $D/; cp apk/permis-clio.apk LICENSE.md $D/; touch $D/.nojekyll
sed -i "s/VERSION/$V/;s/TAILLE/$(python3 -c "import os;print(f'{os.path.getsize(\"apk/permis-clio.apk\")/1e6:.1f}'.replace('.',','))")/" $D/index.html
python3 - "$V" > $D/version.json <<'P'
import hashlib, json, sys
b = open('apk/permis-clio.apk', 'rb').read()
print(json.dumps({'version': int(sys.argv[1]), 'octets': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'nouveautes': [l.strip() for l in open('publication/nouveautes.txt', encoding='utf-8') if l.strip()]}, ensure_ascii=False, indent=1))
P
rm -f $D/nouveautes.txt
# code source de cette version, sans l'historique privé, le PDF officiel ni l'APK
[ -z "$(git status --porcelain)" ] || { echo "enregistre d'abord les modifications (git commit)"; exit 1; }
rm -rf $D/source; mkdir $D/source; git archive HEAD -- . ':!docs' ':!apk' ':!publication/captures' | tar -x -C $D/source
if grep -rIlE 'BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30}|[A-Za-z0-9._]+@(gmail|outlook|hotmail|yahoo)\.' $D/source; then echo "donnée privée trouvée, rien n'est publié"; exit 1; fi
git -C $D add -A; git -C $D diff --cached --quiet && { echo "déjà en ligne"; exit; }
git -C $D commit -qm "Calé, version $V

${SIGNATURE:-}"; git -C $D push -q origin HEAD:main; echo "publié : https://shadoow111.github.io/permis-clio/"
