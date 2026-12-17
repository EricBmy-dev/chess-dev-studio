// Partie : contre Stockfish, à deux, export PGN, historique et revue.

const { test, expect, ouvrir, jouer } = require("./aide");

test("Stockfish répond à un premier coup", async ({ page }) => {
    await ouvrir(page, "/jouer/partie");
    await jouer(page, "#partie-plateau", "e2", "e4");
    await expect(page.locator("#partie-ouverture strong")).toHaveText("Ouverture du pion roi");
    await expect.poll(() => page.evaluate(() => ChessJeu.partie.positions.length), { timeout: 40000 }).toBe(3);
    await expect(page.locator("#partie-coups li")).toContainText("1. e4");
});

test("indice : une flèche montre le meilleur coup", async ({ page }) => {
    await ouvrir(page, "/jouer/partie");
    await page.click("#partie-indice");
    await expect(page.locator("#partie-plateau .fleches g")).toHaveCount(1, { timeout: 40000 });
    await expect(page.locator("#partie-message")).toContainText("Indice");
});

test("partie à deux : mat du lion, PGN et statistiques", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await ouvrir(page, "/jouer/partie");
    await page.click('[data-mode="deux"]');
    await jouer(page, "#partie-plateau", "f2", "f3");
    await jouer(page, "#partie-plateau", "e7", "e5");
    await jouer(page, "#partie-plateau", "g2", "g4");
    await jouer(page, "#partie-plateau", "d8", "h4");
    await expect(page.locator("#partie-tour")).toHaveText(/les noirs gagnent/i);

    await page.click("#partie-pgn-copier");
    await expect(page.locator("#partie-pgn-copier")).toHaveText("PGN copié ✓");
    const pgn = await page.evaluate(() => navigator.clipboard.readText());
    expect(pgn).toContain('[Result "0-1"]');
    expect(pgn).toContain("1. f3 e5 2. g4 Qh4# 0-1");

    await page.evaluate(() => { location.hash = "#/jouer/stats"; });
    await expect(page.locator(".stats-recentes")).toContainText("Noirs gagnent");
});

test("revue d'une partie terminée", async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem("chessdev-partie", JSON.stringify({
            coups: ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6", "h5f7"],
            joueur: "w", couleur: "w", niveau: 3, fin: { type: "mat", gagnant: "w" },
            mode: "ordi", modeChoisi: "ordi", cadence: 0, horloge: null, enregistre: true
        }));
    });
    await ouvrir(page, "/jouer/partie");
    await page.click("#partie-revoir");
    await expect(page.locator("#partie-revue .revue-statut")).toBeHidden({ timeout: 60000 });
    await expect(page.locator(".revue-moments")).toContainText("Cf6");
    await page.click('[data-revue="debut"]');
    await expect(page.locator("#partie-tour")).toHaveText(/position de départ/i);
});
