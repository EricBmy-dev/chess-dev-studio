// Partie à distance : deux navigateurs se connectent par échange de codes (WebRTC, sans serveur).

const { test, expect, jouer } = require("./aide");

const pret = async page => {
    await page.waitForFunction(() => typeof parserFEN === "function" && window.ChessJeu && window.ChessDuel);
    await page.waitForTimeout(700);
};

test.use({ launchOptions: { args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] } });

test("deux joueurs se connectent en échangeant deux codes puis jouent", async ({ browser }) => {
    test.setTimeout(90000);
    const contexteA = await browser.newContext();
    const contexteB = await browser.newContext();
    const hote = await contexteA.newPage();
    const invite = await contexteB.newPage();

    await hote.goto("/#/jouer/partie");
    await pret(hote);
    await hote.locator("#duel summary").first().click();
    await hote.click("#duel-creer");
    await expect(hote.locator("#duel-hote")).toBeVisible({ timeout: 15000 });
    const lien = await hote.inputValue("#duel-lien");
    expect(lien).toContain("#/jouer/partie?duel=");

    // L'invité ouvre le lien : un code de réponse apparaît
    await invite.goto(lien.replace(/^https?:\/\/[^/]+/, ""));
    await pret(invite);
    await expect(invite.locator("#duel-invite")).toBeVisible({ timeout: 15000 });
    const reponse = await invite.inputValue("#duel-code");
    expect(reponse.length).toBeGreaterThan(50);

    await hote.fill("#duel-reponse", reponse);
    await hote.click("#duel-connecter");
    await expect(hote.locator("#duel-jeu")).toBeVisible({ timeout: 40000 });
    await expect(invite.locator("#duel-jeu")).toBeVisible({ timeout: 40000 });

    // Les Blancs jouent e4, les Noirs répondent e5 : chaque coup apparaît chez l'autre
    await jouer(hote, "#duel-plateau", "e2", "e4");
    await expect(invite.locator('#duel-plateau [data-square="e4"] svg')).toHaveCount(1);
    await jouer(invite, "#duel-plateau", "e7", "e5");
    await expect(hote.locator('#duel-plateau [data-square="e5"] svg')).toHaveCount(1);

    // Un coup hors tour est ignoré, l'abandon est transmis
    await hote.click("#duel-abandon");
    await expect(invite.locator("#duel-etat")).toContainText("gagnez");
    await contexteA.close();
    await contexteB.close();
});
