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

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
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

/* =====================================================
   Pages de contenu indexables : une par ouverture du
   répertoire et une par champion. Contrairement aux pages
   de partage ci-dessus, elles portent du vrai texte et ne
   redirigent pas : les moteurs de recherche peuvent les lire.
   Les ouvertures sont lues dans entrainement.js (une seule
   source de vérité).
===================================================== */

const source = readFileSync(join(racine, "entrainement.js"), "utf8");

const OUVERTURES = [...source.matchAll(/\{ id: "([^"]+)", camp: "([wb])", coups: "([^"]+)", fr: "([^"]+)", en: "([^"]+)" \}/g)]
    .map(m => ({ id: m[1], camp: m[2], coups: m[3], fr: m[4], en: m[5] }));

const blocPlans = (source.match(/const PLANS = \{([\s\S]*?)\n    \};/) || [])[1] || "";
const PLANS = {};
for(const m of blocPlans.matchAll(/"?([\w-]+)"?: \["([^"]+)", "([^"]+)"\]/g)) PLANS[m[1]] = m[2];

// Coups UCI de chaque ligne (pour le lien vers l'analyse), calculés avec python-chess si disponible
function versUCI(coups){
    try{
        const code = "import sys,chess\nb=chess.Board()\nout=[]\nfor s in sys.argv[1].split():\n    m=b.parse_san(s); out.append(m.uci()); b.push(m)\nprint(','.join(out))";
        return execFileSync("python3", ["-I", "-c", code, coups], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    }catch(e){ return ""; }
}

const numeroter = coups => coups.split(" ").map((c, i) => (i % 2 === 0 ? (i / 2 + 1) + ". " : "") + c).join(" ");

const CHAMPIONS = [
    { id: "carlsen", nom: "Magnus Carlsen", pays: "Norvège", image: "carlsen.jpg",
      resume: "Champion du monde de 2013 à 2023 et détenteur du record Elo de l'histoire avec 2882 points.",
      texte: ["Né en 1990 en Norvège, Magnus Carlsen devient grand maître à 13 ans. En 2013, il bat Viswanathan Anand et devient champion du monde, titre qu'il conserve jusqu'en 2023.", "Son jeu est réputé pour sa polyvalence : il joue presque toutes les ouvertures, transforme de minuscules avantages en finales gagnées et résiste très bien en défense.", "Son classement Elo de 2882, atteint en 2014, reste le plus élevé de l'histoire."] },
    { id: "kasparov", nom: "Garry Kasparov", pays: "Russie", image: "kasparov.jpg",
      resume: "Considéré comme l'un des plus grands joueurs de tous les temps grâce à son style offensif et sa préparation.",
      texte: ["Né en 1963 à Bakou, Garry Kasparov devient champion du monde en 1985 en battant Anatoli Karpov, à 22 ans : c'était alors le plus jeune champion de l'histoire.", "Il domine le classement mondial pendant vingt ans grâce à un style très offensif et à une préparation d'ouvertures hors du commun.", "Ses matchs contre l'ordinateur Deep Blue, en 1996 et 1997, ont marqué l'histoire de l'intelligence artificielle."] },
    { id: "fischer", nom: "Bobby Fischer", pays: "États-Unis", image: "fischer.jpg",
      resume: "Vainqueur du mythique championnat du monde de 1972, il popularise les échecs dans le monde occidental.",
      texte: ["Né en 1943 à Chicago, Bobby Fischer devient grand maître à 15 ans.", "En 1972, à Reykjavik, il bat le champion du monde soviétique Boris Spassky : ce match, en pleine guerre froide, est suivi dans le monde entier et fait connaître les échecs à un public immense.", "Il se retire ensuite de la compétition officielle et reste l'une des figures les plus fascinantes du jeu."] }
];

const CSS = `body{margin:0;background:#2135ff;color:#0f0f0f;font:18px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:46rem;margin:0 auto;padding:2rem 1.2rem 4rem}
article{background:#fff;border:2px solid #0f0f0f;border-radius:24px;box-shadow:8px 8px 0 #0f0f0f;padding:1.6rem 1.8rem}
h1{font-size:clamp(1.8rem,5vw,2.6rem);line-height:1.1;margin:.2rem 0 1rem}
.cadre{display:inline-block;background:#ffd60a;border:2px solid #0f0f0f;border-radius:999px;padding:.15rem .8rem;font-weight:700;font-size:.85rem}
.coups{font-family:ui-monospace,Menlo,monospace;background:#f3f3f3;border-radius:12px;padding:.8rem 1rem}
.btn{display:inline-block;margin:.4rem .6rem .4rem 0;padding:.6rem 1.2rem;border:2px solid #0f0f0f;border-radius:999px;background:#ffd60a;color:#0f0f0f;font-weight:700;text-decoration:none}
.btn--sec{background:#fff}
a.retour{color:#fff;display:inline-block;margin-bottom:1rem;font-weight:700}
img{max-width:100%;height:auto;border-radius:16px;border:2px solid #0f0f0f}`;

function ecrirePage(chemin, { titre, description, image, corps, jsonld }){
    const url = SITE + chemin + "/";
    const versRacine = "../".repeat(chemin.split("/").length);
    const t = `${titre} | Chess.dev Studio`;
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <!-- Page générée par outils/pages-partage.mjs : ne pas modifier à la main -->
    <title>${echapper(t)}</title>
    <meta name="description" content="${echapper(description)}">
    <link rel="canonical" href="${url}">
    <link rel="icon" type="image/svg+xml" href="${versRacine}favicon.svg">
    <meta property="og:site_name" content="Chess.dev Studio">
    <meta property="og:title" content="${echapper(t)}">
    <meta property="og:description" content="${echapper(description)}">
    <meta property="og:type" content="article">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${echapper(t)}">
    <meta name="twitter:description" content="${echapper(description)}">
    <meta name="twitter:image" content="${image}">
    <script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
    <style>${CSS}</style>
</head>
<body>
<main>
    <a class="retour" href="${versRacine}">← Chess.dev Studio</a>
    <article>
${corps(versRacine)}
    </article>
</main>
</body>
</html>
`;
    const fichier = join(racine, chemin, "index.html");
    mkdirSync(dirname(fichier), { recursive: true });
    writeFileSync(fichier, html);
    console.log("✓", chemin + "/index.html");
}

const urlsContenu = [];

for(const o of OUVERTURES){
    const chemin = "apprendre/ouvertures/" + o.id;
    const plan = PLANS[o.id] || "";
    const camp = o.camp === "w" ? "les Blancs" : "les Noirs";
    const uci = versUCI(o.coups);
    const titre = `${o.fr} : coups, plan et idées`;
    const description = `${o.fr}, ouverture jouée avec ${camp} : les coups principaux (${o.coups.split(" ").slice(0, 6).join(" ")}…), le plan et comment l'apprendre.`;
    urlsContenu.push(chemin);
    ecrirePage(chemin, {
        titre, description, image: SITE + "images/og/apprendre.png",
        jsonld: { "@context": "https://schema.org", "@type": "Article", headline: titre, description, inLanguage: "fr", url: SITE + chemin + "/", publisher: { "@type": "Organization", name: "Chess.dev Studio" } },
        corps: versRacine => `        <span class="cadre">Ouverture · ${camp}</span>
        <h1>${echapper(o.fr)}</h1>
        ${plan ? `<p><strong>Le plan :</strong> ${echapper(plan)}</p>` : ""}
        <p>Ligne principale du répertoire de Chess.dev Studio, à jouer avec ${camp} :</p>
        <p class="coups">${echapper(numeroter(o.coups))}</p>
        <p>Pour la retenir, entraînez-vous : le site vous fait jouer les coups de ${camp}, joue ceux de l'adversaire, explique l'idée de chaque coup et vous la repose à intervalles croissants (1, 3, 7, 14 puis 30 jours).</p>
        <p><a class="btn" href="${versRacine}#/jouer/ouvertures">S'entraîner sur cette ligne</a>${uci ? `<a class="btn btn--sec" href="${versRacine}#/jouer/analyse?coups=${uci}">Voir sur l'échiquier</a>` : ""}</p>`
    });
}

for(const c of CHAMPIONS){
    const chemin = "apprendre/champions/" + c.id;
    const titre = `${c.nom} : biographie et style de jeu`;
    urlsContenu.push(chemin);
    ecrirePage(chemin, {
        titre, description: c.resume, image: SITE + "images/og/apprendre.png",
        jsonld: { "@context": "https://schema.org", "@type": "Person", name: c.nom, description: c.resume, nationality: c.pays, url: SITE + chemin + "/", image: SITE + "images/" + c.image },
        corps: versRacine => `        <span class="cadre">Champion · ${echapper(c.pays)}</span>
        <h1>${echapper(c.nom)}</h1>
        <p><img src="${versRacine}images/${c.image}" alt="Portrait de ${echapper(c.nom)}" loading="lazy"></p>
        <p><strong>${echapper(c.resume)}</strong></p>
${c.texte.map(t => `        <p>${echapper(t)}</p>`).join("\n")}
        <p><a class="btn" href="${versRacine}#/apprendre/champions">Tous les champions</a><a class="btn btn--sec" href="${versRacine}#/jouer/partie">Jouer une partie</a></p>`
    });
}

// Plan du site et robots.txt : l'accueil et les pages de contenu (les pages de partage restent en noindex)
const plan = [""].concat(urlsContenu).map(c => `  <url><loc>${SITE}${c ? c + "/" : ""}</loc></url>`).join("\n");
writeFileSync(join(racine, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${plan}\n</urlset>\n`);
writeFileSync(join(racine, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log("✓ sitemap.xml, robots.txt");
