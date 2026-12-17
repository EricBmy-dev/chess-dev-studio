// Navigation, langue, page introuvable et affichage mobile.

const { test, expect, ouvrir } = require("./aide");

const OUTILS = {
    partie: "Partie", puzzles: "Puzzles", rush: "Rush", analyse: "Analyse",
    ouvertures: "Ouvertures", quiz: "Quiz", pendule: "Pendule", stats: "Mes stats"
};

test("chaque outil de l'espace Jouer s'affiche", async ({ page }) => {
    await ouvrir(page, "/jouer");
    for(const outil of Object.keys(OUTILS)){
        await page.evaluate(o => { location.hash = "#/jouer/" + o; }, outil);
        await expect(page.locator(`.tool-panel[data-tool="${outil}"]`)).toBeVisible();
        await expect(page.locator(`.subnav-link[data-tool-link="${outil}"]`)).toHaveAttribute("aria-current", "page");
    }
});

test("une route inconnue affiche la page introuvable", async ({ page }) => {
    await ouvrir(page, "/nimporte/quoi");
    await expect(page.locator("#view-404")).toBeVisible();
    await expect(page).toHaveTitle(/introuvable/i);
});

test("le bouton de langue passe le site en anglais", async ({ page }) => {
    await ouvrir(page, "/jouer/partie");
    await page.click("#lang-toggle");
    await expect(page.locator("#partie-nouvelle")).toHaveText("New game");
    await expect(page.locator('[data-tool-link="stats"]')).toHaveText("My stats");
    await page.reload();
    await expect(page.locator("#partie-nouvelle")).toHaveText("New game");
});

test("le parcours d'apprentissage est accessible depuis Apprendre", async ({ page }) => {
    await ouvrir(page, "/apprendre/parcours");
    await expect(page.locator("#parcours-titre")).toHaveText("L'échiquier");
    await expect(page.locator("#parcours-etapes li")).toHaveCount(10);
});

test("@mobile l'accueil et Apprendre ne débordent pas en largeur", async ({ page }) => {
    for(const route of ["/", "/jouer/partie", "/apprendre/parcours", "/jouer/stats"]){
        await ouvrir(page, route);
        const deborde = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        expect(deborde, route).toBe(false);
    }
});

test("les pages de partage ont leur aperçu et renvoient vers la bonne route", async ({ page, request }) => {
    const reponse = await request.get("/jouer/puzzles/");
    const html = await reponse.text();
    expect(html).toContain('property="og:title" content="Puzzles d\'échecs | Chess.dev Studio"');
    expect(html).toContain("images/og/puzzles.png");
    const image = await request.get("/images/og/puzzles.png");
    expect(image.ok()).toBe(true);

    await page.goto("/apprendre/parcours/");
    await expect(page).toHaveURL(/#\/apprendre\/parcours$/);
    await expect(page.locator("#parcours-titre")).toHaveText("L'échiquier");
});

test("le bouton Installer n'apparaît que si le navigateur le propose", async ({ page }) => {
    await ouvrir(page, "/");
    await expect(page.locator("#installer-app")).toBeHidden();
    await page.evaluate(() => {
        const e = new Event("beforeinstallprompt", { cancelable: true });
        e.prompt = () => { window.__invite = true; return Promise.resolve(); };
        e.userChoice = Promise.resolve({ outcome: "accepted" });
        window.dispatchEvent(e);
    });
    await expect(page.locator("#installer-app")).toBeVisible();
    await page.click("#installer-app");
    expect(await page.evaluate(() => window.__invite)).toBe(true);
    await expect(page.locator("#installer-app")).toBeHidden();
});
