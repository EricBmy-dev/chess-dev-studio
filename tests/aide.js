// Outils communs aux tests : page « propre » (stockage vidé) et
// échec automatique si une erreur JavaScript survient pendant le test.

const base = require("@playwright/test");

const test = base.test.extend({
    page: async ({ page }, use) => {
        const erreurs = [];
        page.on("pageerror", e => erreurs.push(e.message));
        page.on("console", m => { if(m.type() === "error") erreurs.push(m.text()); });
        // Chaque test démarre sans données sauvegardées (une seule fois par onglet)
        await page.addInitScript(() => {
            if(!sessionStorage.getItem("test-init")){
                localStorage.clear();
                sessionStorage.setItem("test-init", "1");
            }
        });
        await use(page);
        base.expect(erreurs, "erreurs JavaScript dans la page").toEqual([]);
    }
});

// Ouvre une route du site et attend la fin de l'animation de changement de vue
async function ouvrir(page, route = "/"){
    await page.goto("/#" + route);
    await page.waitForFunction(() => typeof parserFEN === "function" && window.ChessJeu && window.ChessProgres);
    await page.waitForTimeout(600);
}

// Clique une case puis une autre sur un échiquier
async function jouer(page, plateau, de, a){
    await page.click(`${plateau} [data-square="${de}"]`);
    await page.click(`${plateau} [data-square="${a}"]`);
}

module.exports = { test, expect: base.expect, ouvrir, jouer };
