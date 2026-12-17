# Chess.dev Studio

Site éducatif et interactif sur les échecs, en français (avec une version anglaise).
On y joue, on s'entraîne et on apprend, sans compte ni installation.

**Site en ligne : <https://ericbmy-dev.github.io/chess-dev-studio/>**

## Ce que contient le site

Le site a trois espaces : l'accueil, **Jouer** et **Apprendre**.

### Jouer

| Outil | Description |
|---|---|
| **Partie** | Jouer contre l'ordinateur (5 niveaux, moteur Stockfish), avec annulation de coup, abandon et reprise après rechargement. Toutes les règles sont gérées : roque, prise en passant, promotion, nulle. |
| **Puzzles** | Mats en 1 et en 2, plus le puzzle du jour avec sa série de jours consécutifs et un bouton de partage. |
| **Rush** | 3 minutes, 3 vies, le plus de puzzles possible. Le record est conservé. |
| **Analyse** | Chargement d'une partie (PGN) et analyse par Stockfish. |
| **Ouvertures** | Les grandes ouvertures, coup par coup, sur un échiquier. |
| **Quiz** | Un petit quiz pour vérifier ses bases. |
| **Pendule** | Horloge d'échecs pour jouer à deux sur un vrai échiquier, avec le temps de départ réglable. |

### Apprendre

Les bases (règles, pièces, notation), l'histoire, les ouvertures, les grands champions, l'IA aux échecs, les bienfaits du jeu et des ressources.

## Particularités

- **Hors ligne** : le site est une application web installable (PWA). Les polices et le moteur Stockfish sont conservés en cache, donc le site, y compris la partie contre l'ordinateur, fonctionne sans connexion.
- **Aucune requête externe** : polices, bibliothèques et moteur sont fournis avec le site.
- **Clavier et lecteurs d'écran** : chaque échiquier se parcourt aux flèches, et les coups sont annoncés.
- **Thème clair et sombre**, **français et anglais**.
- **Animations** avec GSAP. Elles sont réduites quand le système demande moins de mouvement.
- **Pièces « stickers »** de l'accueil et de l'espace Jouer : on peut les décoller, les lancer, et elles retombent.
- **Données locales** : partie en cours, série du jour et records restent dans le navigateur (`localStorage`). Rien n'est envoyé.

## Lancer le site en local

Le site est entièrement statique : il n'y a ni dépendance à installer ni étape de compilation.

```bash
git clone https://github.com/EricBmy-dev/chess-dev-studio.git
cd chess-dev-studio
python3 -m http.server 8000
```

Ouvrir ensuite <http://localhost:8000/>. Il faut passer par un serveur : ouvrir `index.html` directement ne permet pas de charger le moteur Stockfish ni le service worker.

## Structure du projet

```
index.html     Page unique : accueil, Jouer, Apprendre (routes par #/…)
style.css      Styles (thèmes clair et sombre, responsive)
script.js      Moteur d'échecs (règles, FEN, SAN), plateaux, puzzles, quiz, textes anglais
jeu.js         Partie contre l'ordinateur, Rush, accessibilité clavier
app.js         Routeur, animations, puzzle du jour, série, stickers
sw.js          Service worker (cache hors ligne)
404.html       Renvoie les adresses inconnues vers la page 404 du site
outils/        Script de version du cache et hook de commit
manifest.json  Manifeste de l'application installable
stockfish/     Moteur Stockfish 18 (JavaScript et WebAssembly)
vendor/        GSAP et ScrollTrigger
fonts/         Polices Archivo et Fraunces
images/        Portraits des champions
```

## Déploiement

Le site est publié sur GitHub Pages depuis la branche `main`.

La version du cache hors ligne (`NOM_CACHE` dans `sw.js`) est une empreinte des fichiers du site : quand un fichier change, elle change aussi, et les visiteurs reçoivent la nouvelle version. Pour la mettre à jour :

```bash
node outils/maj-cache.mjs
```

Pour que ce soit fait automatiquement à chaque commit, activer une fois le hook fourni :

```bash
git config core.hooksPath outils/hooks
```

## Licences

- Le code du site est sous licence [MIT](LICENSE).
- [Stockfish.js](https://github.com/nmrugg/stockfish.js) (dossier `stockfish/`) est sous licence GPLv3 et reste soumis à ses propres conditions.
- [GSAP](https://gsap.com/) (dossier `vendor/`) est soumis à sa propre licence.
- Les polices Archivo et Fraunces sont sous licence SIL Open Font License.
