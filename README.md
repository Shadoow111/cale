# Calé

Appli Android pour réviser le permis de conduire : une Clio en 3D aux commandes qui marchent, une piste pour s'exercer à conduire, les 100 séries de vérifications de l'examen pratique et plus de 300 questions de code. Fonctionne sans internet et sans compte.

**Installer :** [permis-clio.apk](https://shadoow111.github.io/permis-clio/permis-clio.apk) (Android 8 ou plus), ou par la [page de téléchargement](https://shadoow111.github.io/permis-clio/).

Télécharge le fichier depuis ton téléphone, ouvre-le, et autorise l'installation si Android le demande. Ensuite, l'appli trouve elle-même les nouvelles versions ici et propose de les installer. Tes résultats sont gardés.

## Gratuit et à partager

Pas de publicité, pas de compte, pas de statistiques. Pour la donner à quelqu'un : Réglages, Partager Calé, ou envoie le lien de la page.

- Les résultats restent sur le téléphone. L'appli ne contacte que cette page GitHub, pour chercher une nouvelle version.
- Permissions : internet et état du réseau (mise à jour), installation d'applis (poser la mise à jour, toujours avec ton accord).
- Chaque version est signée, et l'appli vérifie l'empreinte du fichier avant de proposer l'installation. Empreinte du certificat (SHA-256) : `8030038171c0220d1e28629a4e15678c3a99dabdc72150e4ec9abf4bee0d290a`

Une question te semble fausse ou une commande ne marche pas ? [Signale-le ici](https://github.com/Shadoow111/permis-clio/issues).

## Code source

Il est dans le dossier [source](source) : l'appli (`app`), la voiture en 3D dessinée par programme (`modele`), la partie Android (`android`) et les essais automatiques (`outils`). Les panneaux viennent de Wikimedia Commons, auteurs et licences dans `source/app/data/credits.json`.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE.md) : tu peux utiliser Calé pour toi, le partager et le modifier gratuitement, à deux conditions.

- **Aucun usage commercial** : ni vente, ni publicité, ni intégration dans un produit ou un service payant.
- **Toujours me créditer** : garde le fichier de licence et la mention « Calé, créé par Shadoow111 » avec un lien vers https://github.com/Shadoow111/permis-clio, même dans une version modifiée.

Les composants d'autres auteurs gardent leur propre licence, indiquée dans le même fichier. Pour un autre usage, demande-moi d'abord.

Projet personnel, sans lien avec Renault ni avec l'administration.
