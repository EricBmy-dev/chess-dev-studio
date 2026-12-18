// Mes erreurs (revue → puzzles), badges, sauvegarde de la progression.

const { test, expect, ouvrir, jouer } = require("./aide");

test("une gaffe relevée par la revue devient un puzzle « Mes erreurs »", async ({ page }) => {
    await ouvrir(page, "/jouer/partie");
    await page.click('[data-mode="deux"]');
    await jouer(page, "#partie-plateau", "f2", "f3");
    await jouer(page, "#partie-plateau", "e7", "e5");
    await jouer(page, "#partie-plateau", "g2", "g4");
    await jouer(page, "#partie-plateau", "d8", "h4");
    await page.click("#partie-revoir");
    await expect(page.locator(".revue-ajoutees")).toContainText("1 erreur ajoutée", { timeout: 60000 });
    await page.click(".revue-ajoutees [data-puzzles-erreurs]");
    await expect(page.locator("#puzzle-compteur")).toHaveText("1 / 1");
    await expect(page.locator("#puzzle-niveau")).toContainText("Vous aviez joué g4");
    // Le meilleur coup enregistré est accepté sans attendre le moteur
    const best = await page.evaluate(() => ChessProgres.lire().erreurs[0].best);
    await jouer(page, "#puzzle-plateau", best.slice(0, 2), best.slice(2, 4));
    await expect(page.locator("#puzzle-message")).toContainText("Bien joué");
    const boite = await page.evaluate(() => ChessProgres.lire().erreurs[0].boite);
    expect(boite).toBe(1);
});

test("sans erreur enregistrée, la catégorie explique comment en obtenir", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    await page.click('[data-categorie="erreurs"]');
    await expect(page.locator("#puzzle-erreurs-vide")).toBeVisible();
    await expect(page.locator("#puzzle-compteur")).toHaveText("0 / 0");
});

test("badges et sauvegarde : export puis import de la progression", async ({ page }) => {
    await ouvrir(page, "/jouer/stats");
    await page.evaluate(() => ChessProgres.noterPuzzle("mat1", "mat1:test", true, false, 900));
    await expect(page.locator(".stats-badge.is-ok")).toHaveCount(1);
    await expect(page.locator(".stats-badge.is-ok")).toContainText("Premier pas");

    const sauvegarde = await page.evaluate(() => {
        const donnees = {};
        for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith("chessdev-")) donnees[k] = localStorage.getItem(k); }
        return JSON.stringify({ app: "chess-dev-studio", version: 1, date: new Date().toISOString(), donnees });
    });

    const [telechargement] = await Promise.all([page.waitForEvent("download"), page.click("#stats-exporter")]);
    expect(telechargement.suggestedFilename()).toMatch(/^chessdev-sauvegarde-\d{8}\.json$/);

    await page.evaluate(() => localStorage.removeItem("chessdev-progres"));
    const n = await page.evaluate(t => ChessProgres.importer(t, false), sauvegarde);
    expect(n).toBeGreaterThan(0);
    const resolus = await page.evaluate(() => Object.keys(ChessProgres.lire().puzzles.resolus));
    expect(resolus).toEqual(["mat1:test"]);

    await expect(page.evaluate(() => ChessProgres.importer('{"app":"autre"}', false))).rejects.toThrow();
});

test("niveau Auto : l'Elo estimé suit les résultats et choisit le niveau", async ({ page }) => {
    await ouvrir(page, "/jouer/partie");
    expect(await page.evaluate(() => ChessElo.niveauAuto())).toBe(2); // 1000 Elo de départ → niveau 2 (900) ou 3
    await page.evaluate(() => localStorage.setItem("chessdev-elo", JSON.stringify({ elo: 1700, parties: 12 })));
    expect(await page.evaluate(() => ChessElo.niveauAuto())).toBe(4);
    await page.click('[data-niveau="auto"]');
    await expect(page.locator("#partie-niveau-nom")).toContainText("Auto");
    await expect(page.locator("#partie-niveau-nom")).toContainText("1700");
    await expect(page.locator('[data-niveau="auto"]')).toHaveAttribute("aria-pressed", "true");
});

test("analyse : la courbe de toute la partie signale la gaffe et un clic rejoint le coup", async ({ page }) => {
    test.setTimeout(120000);
    await ouvrir(page, "/jouer/analyse");
    await page.evaluate(() => { document.querySelectorAll("#analyse details").forEach(d => { d.open = true; }); });
    await page.fill("#analyse-pgn-input", "1. f3 e5 2. g4 Qh4#");
    await page.click("#analyse-pgn-charger");
    await page.click("#analyse-partie-bouton");
    await expect(page.locator("#analyse-partie-statut")).toContainText("terminée", { timeout: 90000 });
    await expect(page.locator("#analyse-courbe")).toBeVisible();
    const gaffe = page.locator(".analyse-moment--gaffe, .analyse-moment--erreur").first();
    await expect(gaffe).toBeVisible();
    await gaffe.click();
    await expect(page.locator("#analyse-compteur")).not.toHaveText(/^0 /);
});
