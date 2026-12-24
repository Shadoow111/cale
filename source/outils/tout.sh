#!/usr/bin/env bash
# Reconstruit le modèle 3D (~20 s) puis l'appli
cd "$(dirname "$0")/.."; outils/bl.sh modele/construire.py 2>&1 | grep -E "groupes|Error|error|line"; cp essais/clio.glb app/clio.glb; node outils/construire.mjs
