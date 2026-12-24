#!/usr/bin/env bash
# Contrôle complet de l'appli en une minute environ : cibles des séries, commandes, examen, exercices
cd "$(dirname "$0")/.."; for i in 0 1 2; do node outils/touche.mjs $i 3 & done; bash outils/commandes.sh & wait
