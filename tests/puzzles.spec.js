// Puzzles : chaque position est légale et a bien une solution ; résolution dans l'interface.

const { test, expect, ouvrir, jouer } = require("./aide");

test("toutes les positions de puzzle sont légales et ont une solution", async ({ page }) => {
    test.setTimeout(180000);
    await ouvrir(page, "/jouer/puzzles");
    const r = await page.evaluate(() => {
        const mat = e => estEnEchec(e, e.turn) && !genererCoupsLegaux(e).length;
        const fautes = [];
        for(const [cat, liste] of Object.entries(ENSEMBLES_PUZZLES)){
            liste.forEach((p, i) => {
                const e = parserFEN(p.fen);
                const adverse = e.turn === "w" ? "b" : "w";
                if(estEnEchec(e, adverse)) fautes.push(`${cat}#${i} : le camp qui ne joue pas est en échec`);
                if(!p.theme || !p.theme_en) fautes.push(`${cat}#${i} : thème manquant`);
                if(!p.cote) fautes.push(`${cat}#${i} : cote manquante`);
                const coups = genererCoupsLegaux(e);
                if(cat === "mat1" && !coups.some(c => mat(appliquerCoup(e, c)))) fautes.push(`${cat}#${i} : pas de mat en 1`);
                if(cat === "mat2" && !coups.some(c => coupMeneAuMatForce(e, c, 2))) fautes.push(`${cat}#${i} : pas de mat en 2`);
                if(cat === "tactique" && !coups.length) fautes.push(`${cat}#${i} : aucun coup`);
            });
        }
        return { fautes, total: Object.values(ENSEMBLES_PUZZLES).reduce((s, l) => s + l.length, 0) };
    });
    expect(r.fautes).toEqual([]);
    expect(r.total).toBeGreaterThanOrEqual(160);
});

test("résoudre un mat en 1 fait monter le classement", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    await expect(page.locator("#puzzle-classement strong")).toHaveText("1000");
    const [de, a] = await page.evaluate(() => {
        const e = puzzleEtatActuel;
        const m = genererCoupsLegaux(e).find(c => { const x = appliquerCoup(e, c); return estEnEchec(x, x.turn) && !genererCoupsLegaux(x).length; });
        return [m.from, m.to];
    });
    await jouer(page, "#puzzle-plateau", de, a);
    await expect(page.locator("#puzzle-message")).toContainText("Bien joué");
    await expect(page.locator("#puzzle-classement .puzzle-delta")).toHaveText(/^\+\d+$/);
    await expect(page.locator("#puzzle-niveau")).toContainText("résolu");
});

test("un mauvais coup fait baisser le classement, puis la position revient", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    const [de, a] = await page.evaluate(() => {
        const e = puzzleEtatActuel;
        const m = genererCoupsLegaux(e).find(c => { const x = appliquerCoup(e, c); return !(estEnEchec(x, x.turn) && !genererCoupsLegaux(x).length) && !c.promotion; });
        return [m.from, m.to];
    });
    await jouer(page, "#puzzle-plateau", de, a);
    await expect(page.locator("#puzzle-message")).toContainText(/réessayez/i);
    await expect(page.locator("#puzzle-classement .puzzle-delta")).toHaveText(/^−\d+$/);
});

test("le filtre de difficulté réduit la liste", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    const total = await page.locator("#puzzle-compteur").innerText();
    await page.click('[data-difficulte="difficile"]');
    await expect(page.locator('[data-difficulte="difficile"]')).toHaveAttribute("aria-pressed", "true");
    const filtre = await page.locator("#puzzle-compteur").innerText();
    expect(Number(filtre.split("/")[1])).toBeLessThan(Number(total.split("/")[1]));
    await expect(page.locator("#puzzle-niveau")).toContainText("Difficile");
});

test("filtre par motif : seuls les puzzles du motif choisi restent", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    const options = await page.locator("#puzzle-motif option").allInnerTexts();
    expect(options[0]).toMatch(/^Tous les motifs \(\d+\)$/);
    const total = Number(options[0].match(/\((\d+)\)/)[1]);
    expect(total).toBeGreaterThan(300);
    expect(options.some(o => o.startsWith("Mat du couloir"))).toBe(true);
    await page.selectOption("#puzzle-motif", "cavalier");
    await expect(page.locator("#puzzle-compteur")).toHaveText(/^1 \/ (\d+)$/);
    const tous = await page.evaluate(() => puzzlesAffiches().every(p => motifsPuzzle(p).includes("cavalier")));
    expect(tous).toBe(true);
    // Chaque puzzle a au moins un motif
    const sansMotif = await page.evaluate(() => Object.values(ENSEMBLES_PUZZLES).flat().filter(p => !motifsPuzzle(p).length).length);
    expect(sansMotif).toBe(0);
});
