// Mise en page : aucune carte écrasée, pas de débordement, clavier sur l'échiquier.

const { test, expect, ouvrir } = require("./aide");

const ROUTES = ["/", "/jouer", "/jouer/partie", "/jouer/puzzles", "/jouer/ouvertures", "/jouer/vision", "/jouer/stats", "/apprendre", "/apprendre/parcours"];

for(const largeur of [360, 390]){
    test(`@mobile aucune carte écrasée ni débordement à ${largeur} px`, async ({ page }) => {
        await page.setViewportSize({ width: largeur, height: 800 });
        for(const route of ROUTES){
            await ouvrir(page, route);
            const probleme = await page.evaluate(() => {
                const w = innerWidth, mal = [];
                if(document.documentElement.scrollWidth > w) mal.push("débordement horizontal");
                // Les cartes en grille doivent occuper au moins 70 % de la largeur visible
                document.querySelectorAll(".bento-card").forEach(c => {
                    const r = c.getBoundingClientRect();
                    if(r.width > 0 && r.width < w * 0.7) mal.push((c.className.split(" ")[1] || c.className) + " = " + Math.round(r.width) + "px");
                });
                return mal;
            });
            expect(probleme, route).toEqual([]);
        }
    });
}

test("les flèches déplacent le focus sur l'échiquier et la pièce est annoncée", async ({ page }) => {
    await ouvrir(page, "/jouer/analyse");
    const e2 = page.locator('#analyse-plateau [data-square="e2"]');
    await e2.focus();
    await expect(e2).toHaveAttribute("aria-label", /^e2, .+/);
    await page.keyboard.press("ArrowUp");
    await expect(page.locator('#analyse-plateau [data-square="e3"]')).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('#analyse-plateau [data-square="f3"]')).toBeFocused();
});
