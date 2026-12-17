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
