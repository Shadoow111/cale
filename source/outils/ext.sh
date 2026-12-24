outils/bl.sh modele/essai_ext.py 2>&1 | grep -v INFO | tail -12
node outils/voir.mjs essais/e.glb essais/e.jpg "$@" 2>&1 | grep -v 404
