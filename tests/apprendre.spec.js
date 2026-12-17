// Quiz et parcours d'apprentissage : réponses, progression enregistrée.

const { test, expect, ouvrir, jouer } = require("./aide");

test("quiz complet : score affiché et enregistré", async ({ page }) => {
    await ouvrir(page, "/jouer/quiz");
    for(let i = 0; i < 12; i++){
        await page.locator(".quiz-reponse-btn").first().click();
        await expect(page.locator(".quiz-explication")).toBeVisible();
        await page.click(".quiz-suivant");
    }
    await expect(page.locator(".quiz-resultat h3")).toContainText("/ 12");
    const quiz = await page.evaluate(() => ChessProgres.lire().quiz);
    expect(quiz.parties).toBe(1);
});

test("parcours : une question puis un coup sur l'échiquier", async ({ page }) => {
    await ouvrir(page, "/apprendre/parcours");
    await page.click('[data-choix="0"]');
    await expect(page.locator("#parcours-retour")).toContainText("Réessayez");
    await page.click('[data-choix="1"]');
    await expect(page.locator("#parcours-retour")).toContainText("64 cases");
    await page.click("#parcours-suivante");
    await expect(page.locator("#parcours-titre")).toHaveText("Comment bougent les pièces");
    await jouer(page, "#parcours-plateau", "c3", "d5");
    await expect(page.locator("#parcours-retour")).toContainText("prend la dame");
    await expect(page.locator("#parcours-progression")).toHaveText("2 / 10 leçons terminées");
});

test("répertoire : une ligne jouée sans faute revient dans un jour", async ({ page }) => {
    await ouvrir(page, "/jouer/ouvertures");
    await page.click('[data-ouv-mode="entrainer"]');
    await expect(page.locator(".rep-ligne")).toHaveCount(12);
    // Toutes les lignes se lisent avec le moteur de règles
    const plis = await page.evaluate(() => ChessEntrainement.LIGNES.map(l => ChessEntrainement.preparerLigne(l).length));
    expect(plis.every(n => n >= 10)).toBe(true);
    await page.click('[data-ligne="italienne"]');
    const coups = [["e2", "e4"], ["g1", "f3"], ["f1", "c4"], ["c2", "c3"], ["d2", "d3"], ["e1", "g1"]];
    for(const [de, a] of coups){
        await expect.poll(() => page.evaluate(() => ChessEntrainement.rep.etat.turn)).toBe("w");
        await jouer(page, "#repertoire-plateau", de, a);
    }
    await expect(page.locator("#repertoire-message")).toContainText("sans faute");
    await page.click("#repertoire-quitter");
    await expect(page.locator('[data-ligne="italienne"] .rep-statut')).toHaveText("Dans 1 jour");
});

test("répertoire : un mauvais coup est refusé et montré", async ({ page }) => {
    await ouvrir(page, "/jouer/ouvertures");
    await page.click('[data-ouv-mode="entrainer"]');
    await page.click('[data-ligne="londres"]');
    await jouer(page, "#repertoire-plateau", "e2", "e4");
    await expect(page.locator("#repertoire-message")).toContainText("Ici, on joue d4");
    await expect(page.locator("#repertoire-plateau .fleches g")).toHaveCount(1);
});

test("finales : sept finales, la défense se joue avec les noirs", async ({ page }) => {
    await ouvrir(page, "/jouer/finales");
    await expect(page.locator(".finale-item")).toHaveCount(7);
    await expect(page.locator("#finale-titre")).toHaveText("Roi et dame contre roi");
    await page.click('[data-finale="6"]');
    await expect(page.locator("#finale-plateau")).toHaveClass(/retourne/);
    await expect(page.locator("#finale-etat")).toContainText("0 / 20 coups tenus");
});
