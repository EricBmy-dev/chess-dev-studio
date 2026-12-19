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

for(const [w, h] of [[1280, 720], [1366, 768], [1536, 864]]){
    test(`Apprendre à ${w}×${h} : le texte du hero ne passe pas sous l'échiquier et la leçon reste large`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        // État final, sans les animations d'entrée
        await page.emulateMedia({ reducedMotion: "reduce" });
        await ouvrir(page, "/apprendre");
        const hero = await page.evaluate(() => {
            const a = document.querySelector(".learn-hero-lead").getBoundingClientRect();
            const b = document.querySelector(".learn-hero-board").getBoundingClientRect();
            return a.top >= b.bottom || a.right <= b.left || a.left >= b.right;
        });
        expect(hero, "le texte d'introduction chevauche l'échiquier").toBe(true);

        await ouvrir(page, "/apprendre/parcours");
        const lecon = await page.evaluate(() => {
            const l = document.querySelector("#parcours-lecon").getBoundingClientRect();
            const s = document.querySelector(".parcours-suivi").getBoundingClientRect();
            return { large: l.width / document.querySelector("#parcours").getBoundingClientRect().width, aDroite: l.left > s.left };
        });
        expect(lecon.large, "la carte de leçon est trop étroite").toBeGreaterThan(0.6);
        expect(lecon.aDroite, "la leçon doit être à droite du suivi").toBe(true);
    });
}
