// Réglages : thème d'échiquier, pièces, coordonnées, mode daltonien, volume.

const { test, expect, ouvrir } = require("./aide");

test("les réglages s'appliquent tout de suite et survivent au rechargement", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    await page.click("#reglages-ouvrir");
    await expect(page.locator("#reglages")).toBeVisible();
    await page.click('label.reglages-theme:has(input[value="bois"])');
    await page.selectOption("#reglage-pieces", "contraste");
    await page.uncheck("#reglage-coords");
    await page.check("#reglage-daltonien");
    await page.fill("#reglage-volume", "30");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-plateau", "bois");
    await expect(html).toHaveAttribute("data-pieces", "contraste");
    await expect(html).toHaveAttribute("data-coords", "off");
    await expect(html).toHaveAttribute("data-daltonien", "on");
    const fond = await page.locator("#puzzle-plateau .echiquier-case.sombre").first()
        .evaluate(e => getComputedStyle(e).backgroundColor);
    expect(fond).toBe("rgb(181, 136, 99)");
    expect(await page.evaluate(() => ChessSons.volume)).toBeCloseTo(0.3);
    await page.keyboard.press("Escape");
    await expect(page.locator("#reglages")).toBeHidden();
    await expect(page.locator("#reglages-ouvrir")).toBeFocused();

    await page.reload();
    await expect(html).toHaveAttribute("data-plateau", "bois");
    await expect(html).toHaveAttribute("data-daltonien", "on");

    await page.click("#reglages-ouvrir");
    await page.click("#reglages-defaut");
    await expect(html).not.toHaveAttribute("data-plateau", /.*/);
    await expect(html).not.toHaveAttribute("data-daltonien", /.*/);
});

test("la touche ? ouvre l'aide des raccourcis, T change le thème", async ({ page }) => {
    await ouvrir(page, "/jouer/puzzles");
    await page.keyboard.press("?");
    await expect(page.locator("#raccourcis")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#raccourcis")).toBeHidden();
    const avant = await page.evaluate(() => document.body.classList.contains("dark-mode"));
    await page.keyboard.press("t");
    expect(await page.evaluate(() => document.body.classList.contains("dark-mode"))).toBe(!avant);
    // La voix est un simple réglage : l'attribut suit la case
    await page.click("#reglages-ouvrir");
    await page.check("#reglage-voix");
    await expect(page.locator("html")).toHaveAttribute("data-voix", "on");
});
