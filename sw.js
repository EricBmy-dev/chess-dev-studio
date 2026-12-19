/* =====================================================
   SERVICE WORKER — Chess.dev Studio
   Stratégie : réseau en priorité, cache en secours (hors-ligne)
===================================================== */

const NOM_CACHE = "chessdev-19129163bd";

// Le moteur (≈ 7 Mo) a son propre cache, conservé d'une version à l'autre :
// il est enregistré à sa première utilisation, puis servi hors ligne.
const NOM_CACHE_MOTEUR = "chessdev-moteur-v1";

const RESSOURCES_ESSENTIELLES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./puzzles-plus.js",
    "./app.js",
    "./jeu.js",
    "./progres.js",
    "./entrainement.js",
    "./reglages.js",
    "./vision.js",
    "./placement.js",
    "./defi.js",
    "./duel.js",
    "./fonts/fonts.css",
    "./fonts/archivo-normal-latin.woff2",
    "./fonts/fraunces-italic-latin.woff2",
    "./vendor/gsap.min.js",
    "./vendor/ScrollTrigger.min.js",
    "./manifest.json",
    "./favicon.svg",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", (evenement) => {

    evenement.waitUntil(
        caches.open(NOM_CACHE).then((cache) => cache.addAll(RESSOURCES_ESSENTIELLES))
    );

    self.skipWaiting();

});

self.addEventListener("activate", (evenement) => {

    evenement.waitUntil(
        caches.keys().then((noms) =>
            Promise.all(
                noms
                    .filter((nom) => nom !== NOM_CACHE && nom !== NOM_CACHE_MOTEUR)
                    .map((nom) => caches.delete(nom))
            )
        )
    );

    self.clients.claim();

});

self.addEventListener("fetch", (evenement) => {

    const requete = evenement.request;

    if (requete.method !== "GET") return;

    // Moteur Stockfish : cache d'abord (fichiers lourds et stables), réseau sinon
    if (requete.url.includes("/stockfish/")) {

        evenement.respondWith(
            caches.open(NOM_CACHE_MOTEUR).then((cache) =>
                cache.match(requete).then((enCache) =>
                    enCache || fetch(requete).then((reponse) => {
                        if (reponse.ok) cache.put(requete, reponse.clone());
                        return reponse;
                    })
                )
            )
        );

        return;

    }

    evenement.respondWith(
        fetch(requete)
            .then((reponse) => {

                const copie = reponse.clone();

                caches.open(NOM_CACHE).then((cache) => cache.put(requete, copie));

                return reponse;

            })
            .catch(() =>
                caches.match(requete).then((reponseCache) =>
                    reponseCache || caches.match("./index.html")
                )
            )
    );

});
