/* =====================================================
   Pages de partage (aperçus Open Graph par page)

   Le site est une page unique (routes #/…), or les réseaux
   sociaux ignorent la partie « # » d'une adresse : tous les
   liens partagés afficheraient l'aperçu de l'accueil.

   Ce script crée de petites pages statiques, par exemple
   jouer/puzzles/index.html, qui portent leur propre titre,
   description et image, puis renvoient vers la bonne route.

   node outils/pages-partage.mjs
===================================================== */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");

const SITE = "https://ericbmy-dev.github.io/chess-dev-studio/";

const PAGES = [
    { chemin: "jouer", route: "/jouer", image: "jouer", titre: "Jouer", description: "Affrontez Stockfish, résolvez des puzzles, lancez un Puzzle Rush ou analysez vos parties, directement dans le navigateur." },
    { chemin: "jouer/partie", route: "/jouer/partie", image: "partie", titre: "Jouer une partie", description: "Contre Stockfish (5 niveaux) ou à deux sur le même écran : pendule, indices, export PGN et revue de la partie." },
    { chemin: "jouer/puzzles", route: "/jouer/puzzles", image: "puzzles", titre: "Puzzles d'échecs", description: "Plus de 1 000 puzzles (mats en 1, en 2 et tactiques) classés par difficulté et par motif, avec votre classement et vos propres erreurs à retravailler." },
    { chemin: "jouer/rush", route: "/jouer/rush", image: "rush", titre: "Puzzle Rush", description: "Trois minutes, trois vies : trouvez le plus de mats possible et battez votre record." },
    { chemin: "jouer/analyse", route: "/jouer/analyse", image: "analyse", titre: "Analyse Stockfish", description: "Collez un PGN ou une FEN, rejouez la partie et demandez son avis au moteur Stockfish." },
    { chemin: "jouer/finales", route: "/jouer/finales", image: "jouer", titre: "Finales essentielles", description: "Mater avec la dame ou la tour, l'opposition, la position de Lucena : sept finales à jouer contre Stockfish." },
    { chemin: "jouer/vision", route: "/jouer/vision", image: "jouer", titre: "Vision de l'échiquier", description: "Coordonnées, couleur des cases et sauts de cavalier : trois exercices chronométrés pour entraîner votre regard." },
    { chemin: "jouer/quiz", route: "/jouer/quiz", image: "quiz", titre: "Quiz d'échecs", description: "Douze questions sur les règles, l'histoire et les champions, chacune avec son explication." },
    { chemin: "apprendre", route: "/apprendre", image: "apprendre", titre: "Apprendre les échecs", description: "Règles, histoire, ouvertures, grands champions, IA : le guide des échecs, avec un parcours débutant." },
    { chemin: "apprendre/parcours", route: "/apprendre/parcours", image: "parcours", titre: "Parcours débutant", description: "Quinze leçons de deux minutes, de l'échiquier aux tactiques, chacune avec un exercice." }
];

const echapper = t => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for(const p of PAGES){

    const profondeur = p.chemin.split("/").length;
    const versRacine = "../".repeat(profondeur);
    const url = SITE + p.chemin + "/";
    const image = SITE + "images/og/" + p.image + ".png";
    const titre = `${p.titre} | Chess.dev Studio`;

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <!-- Page générée par outils/pages-partage.mjs : ne pas modifier à la main -->
    <title>${echapper(titre)}</title>
    <meta name="description" content="${echapper(p.description)}">
    <meta name="robots" content="noindex, follow">
    <link rel="icon" type="image/svg+xml" href="${versRacine}favicon.svg">

    <meta property="og:site_name" content="Chess.dev Studio">
    <meta property="og:title" content="${echapper(titre)}">
    <meta property="og:description" content="${echapper(p.description)}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${echapper(p.titre)} : Chess.dev Studio">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${echapper(titre)}">
    <meta name="twitter:description" content="${echapper(p.description)}">
    <meta name="twitter:image" content="${image}">

    <script>
        // Les visiteurs sont renvoyés vers la bonne page du site ;
        // les robots des réseaux sociaux, eux, lisent les balises ci-dessus.
        location.replace(new URL("${versRacine}#${p.route}", location.href).href);
    </script>
</head>
<body>
    <p><a href="${versRacine}#${p.route}">${echapper(p.titre)} : ouvrir Chess.dev Studio</a></p>
</body>
</html>
`;

    const fichier = join(racine, p.chemin, "index.html");
    mkdirSync(dirname(fichier), { recursive: true });
    writeFileSync(fichier, html);
    console.log("✓", p.chemin + "/index.html");

}
