#!/usr/bin/env node
/* =====================================================
   Version du cache hors ligne, calculée automatiquement
   -----------------------------------------------------
   Le nom du cache de sw.js (NOM_CACHE) contient une empreinte
   des fichiers du site. Quand un fichier change, l'empreinte
   change : les visiteurs reçoivent la nouvelle version.

   node outils/maj-cache.mjs              met sw.js à jour
   node outils/maj-cache.mjs --verifier   échoue si sw.js n'est pas à jour
===================================================== */

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const cheminSW = join(racine, "sw.js");
const sw = readFileSync(cheminSW, "utf8");

// Fichiers pris en compte : ceux que le service worker met en cache,
// plus les pages et scripts chargés par le site.
const liste = sw.match(/RESSOURCES_ESSENTIELLES\s*=\s*\[([\s\S]*?)\]/);

if(!liste){
    console.error("RESSOURCES_ESSENTIELLES introuvable dans sw.js");
    process.exit(2);
}

const fichiers = new Set(
    [...liste[1].matchAll(/"([^"]+)"/g)]
        .map(m => m[1].replace(/^\.\//, ""))
        .map(f => f === "" ? "index.html" : f)
);

["404.html"].forEach(f => fichiers.add(f));

const empreinte = createHash("sha256");

for(const f of [...fichiers].sort()){
    const chemin = join(racine, f);
    if(!existsSync(chemin)){
        console.error("Fichier manquant : " + f);
        process.exit(2);
    }
    empreinte.update(f + "\0");
    empreinte.update(readFileSync(chemin));
}

const attendu = "chessdev-" + empreinte.digest("hex").slice(0, 10);
const actuel = (sw.match(/const NOM_CACHE = "([^"]+)"/) || [])[1];

if(process.argv.includes("--verifier")){
    if(actuel !== attendu){
        console.error(`Cache pas à jour : ${actuel} au lieu de ${attendu}.`);
        console.error("Lancez : node outils/maj-cache.mjs");
        process.exit(1);
    }
    console.log("Cache à jour : " + actuel);
    process.exit(0);
}

if(actuel === attendu){
    console.log("Cache déjà à jour : " + actuel);
}else{
    writeFileSync(cheminSW, sw.replace(/const NOM_CACHE = "[^"]+"/, `const NOM_CACHE = "${attendu}"`));
    console.log(`Cache mis à jour : ${actuel} -> ${attendu}`);
}
