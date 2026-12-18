# Chess.dev Studio

Site éducatif et interactif sur les échecs, en français (avec une version anglaise).
On y joue, on s'entraîne et on apprend, sans compte ni installation.

**Site en ligne : <https://ericbmy-dev.github.io/chess-dev-studio/>**

## Ce que contient le site

Le site a trois espaces : l'accueil, **Jouer** et **Apprendre**.

### Jouer

| Outil | Description |
|---|---|
| **Partie** | Contre l'ordinateur (5 niveaux, moteur Stockfish) à deux sur le même écran ou à distance contre un ami (connexion directe entre navigateurs, pendule au choix, nulle et reprise de coup), niveau Auto qui s'adapte à vos résultats, avec pendule, indice, nom de l'ouverture en direct, export PGN et revue de la partie (courbe d'évaluation, erreurs et gaffes). Toutes les règles sont gérées : roque, prise en passant, promotion, nulle. |
| **Puzzles** | Plus de 1 000 puzzles (mats en 1 et en 2, tactiques, tous vérifiés par Stockfish), filtrables par difficulté et par motif (mat du couloir, fourchette, clouage…), avec un classement du joueur façon Elo. La catégorie **Mes erreurs** reprend les erreurs relevées par la revue de vos parties, à revoir à intervalles espacés. Plus le puzzle du jour avec sa série de jours consécutifs et un bouton de partage. |
| **Rush** | 3 minutes, 3 vies, le plus de puzzles possible. Le record est conservé. |
| **Analyse** | Chargement d'une partie (PGN ou FEN) et analyse par Stockfish : les trois meilleures lignes, avec leurs flèches. Lien de partage qui rouvre la position et les coups, export PGN standard, flèches et cercles au clic droit. |
| **Ouvertures** | Les grandes ouvertures, coup par coup, sur un échiquier, et un **répertoire à réviser** : douze lignes (blancs et noirs) à rejouer de mémoire, qui reviennent à intervalles croissants jusqu'à être maîtrisées. Vous pouvez y ajouter vos propres lignes (saisies ou envoyées depuis l'analyse). |
| **Quiz** | Un petit quiz pour vérifier ses bases. |
| **Pendule** | Horloge d'échecs pour jouer à deux sur un vrai échiquier, avec le temps de départ réglable. |
| **Finales** | Sept finales essentielles contre Stockfish à pleine force : mats avec la dame, la tour ou deux tours, l'opposition, la règle du carré, Lucena, et une défense à tenir. Jusqu'à trois étoiles par finale. |
| **Vision** | Trois exercices chronométrés pour entraîner le regard : retrouver une case par son nom, claire ou foncée, et sauts de cavalier en un minimum de coups. |
| **Mes stats** | Série du jour, classement puzzles avec sa courbe d'évolution, niveau estimé (Elo) contre l'ordinateur, record du Rush, meilleur score au quiz, résultats des parties par niveau, erreurs à revoir, badges, et export ou import de toute la progression dans un fichier. |

### Apprendre

Un **parcours débutant** de quinze leçons interactives (dont une série tactique : clouage, enfilade, découverte, sacrifice) (chacune se termine par un exercice), puis les bases (règles, pièces, notation), l'histoire, les ouvertures, les grands champions, l'IA aux échecs, les bienfaits du jeu et des ressources.

## Particularités

- **Hors ligne** : le site est une application web installable (PWA). Les polices et le moteur Stockfish sont conservés en cache, donc le site, y compris la partie contre l'ordinateur, fonctionne sans connexion.
- **Installation** : un bouton « Installer l'application » apparaît quand le navigateur le permet.
- **Fiches indexables** : une page de contenu par ouverture du répertoire (12) et par champion (3) sous `apprendre/ouvertures/…` et `apprendre/champions/…`, avec plan du site (`sitemap.xml`) et `robots.txt`, toutes générées par `node outils/pages-partage.mjs` (python-chess est utilisé pour le lien vers l'analyse).
- **Défi entre amis** : chacun résout le puzzle du jour et envoie un lien ; l'ouvrir ajoute le score au classement du jour, gardé sur l'appareil, sans serveur.
- **Aperçus de partage par page** : les liens comme `/jouer/puzzles/` ou `/apprendre/parcours/` ont leur propre titre, description et image (générés par `node outils/pages-partage.mjs`), puis renvoient vers la bonne page du site.
- **Aucune requête externe** : polices, bibliothèques et moteur sont fournis avec le site.
- **Clavier et lecteurs d'écran** : chaque échiquier se parcourt aux flèches, et les coups sont annoncés.
- **Raccourcis clavier** : `?` affiche l'aide, `T` thème, `L` langue, `S` sons, `R` réglages. Annonces vocales des coups en option.
- **Thème clair et sombre**, **français et anglais**.
- **Réglages** (bouton en haut à droite) : couleurs de l'échiquier (bleu, bois, vert, gris), pièces contrastées, coordonnées, mode daltonien (bleu et orange au lieu de vert et rouge), volume des sons et animations réduites.
- **Animations** avec GSAP. Elles sont réduites quand le système demande moins de mouvement, ou depuis les réglages.
- **Pièces « stickers »** de l'accueil et de l'espace Jouer : on peut les décoller, les lancer, et elles retombent.
- **Données locales** : partie en cours, statistiques, classement et progression restent dans le navigateur (`localStorage`). Rien n'est envoyé. « Mes stats » permet d'exporter le tout dans un fichier JSON et de le réimporter sur un autre appareil.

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
jeu.js         Partie (ordinateur ou à deux), revue, Rush, accessibilité clavier
duel.js        Partie à distance entre deux navigateurs (WebRTC, sans serveur)
placement.js   Test de placement : cinq mats en 1, niveau et parcours conseillé
vision.js      Exercices de vision de l'échiquier
defi.js        Classement du puzzle du jour entre amis (liens de score)
puzzles-plus.js  Puzzles supplémentaires générés et vérifiés par Stockfish
progres.js     Statistiques, badges, sauvegarde, erreurs à revoir, parcours d'apprentissage
entrainement.js  Finales contre Stockfish, répertoire d'ouvertures
reglages.js    Réglages d'affichage, de confort et de son
app.js         Routeur, animations, puzzle du jour, série, stickers
sw.js          Service worker (cache hors ligne)
404.html       Renvoie les adresses inconnues vers la page 404 du site
outils/        Version du cache, hook de commit, pages de partage
jouer/, apprendre/  Pages de partage générées (aperçus Open Graph)
tests/         Tests de bout en bout (Playwright)
manifest.json  Manifeste de l'application installable
stockfish/     Moteur Stockfish 18 (JavaScript et WebAssembly)
vendor/        GSAP et ScrollTrigger
fonts/         Polices Archivo et Fraunces
images/        Portraits des champions
```

## Tests

Les tests de bout en bout utilisent [Playwright](https://playwright.dev/) : règles du jeu (perft), validité de chaque puzzle, navigation, partie contre Stockfish, revue, quiz et parcours.

```bash
npm install
npx playwright install chromium
npm test
```

Un petit serveur local est lancé automatiquement. Sur GitHub, le workflow `Tests` les exécute à chaque push sur `main` et à chaque pull request, et vérifie aussi que la version du cache hors ligne est à jour.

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

## Tester la partie à distance entre deux appareils

1. Ouvrez le site sur les deux appareils, dans **Jouer → Partie → Jouer à distance**.
2. Sur le même Wi-Fi : laissez la case « Internet » décochée. Sur des réseaux différents : cochez-la **des deux côtés** avant d'inviter.
3. L'hôte choisit la cadence, clique « Inviter un ami » et envoie le lien ; l'invité ouvre le lien et renvoie le code de réponse affiché.
4. En cas d'échec, ouvrez « Diagnostic de connexion » : il indique les adresses trouvées, l'état du réseau et le conseil adapté (case Internet, pare-feu ou VPN, Wi-Fi invité isolé).
