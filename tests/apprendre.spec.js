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
    await expect(page.locator("#parcours-progression")).toHaveText("2 / 15 leçons terminées");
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

test("Vision : coordonnées, couleur de case et cavalier", async ({ page }) => {
    await ouvrir(page, "/jouer/vision");
    // Coordonnées : cliquer la case demandée marque un point
    await page.click("#vision-demarrer");
    const nom = (await page.locator("#vision-question").textContent()).replace("Trouvez ", "").trim();
    await page.click(`#vision-plateau [data-square="${nom}"]`);
    await expect(page.locator("#vision-score")).toHaveText("Score : 1");
    // Couleur de case : la bonne réponse est reconnue
    await page.click('[data-vision-mode="couleur"]');
    await page.click("#vision-demarrer");
    const q = (await page.locator("#vision-question").textContent()).split(" :")[0].trim();
    const claire = await page.evaluate(sq => ChessVision.claire(sq), q);
    await page.click(claire ? "#vision-claire" : "#vision-foncee");
    await expect(page.locator("#vision-score")).toHaveText("Score : 1");
    // Cavalier : la distance en sauts est exacte (a1 → b3 = 1, a1 → h8 = 6)
    expect(await page.evaluate(() => [ChessVision.distanceCavalier("a1", "b3"), ChessVision.distanceCavalier("a1", "h8")])).toEqual([1, 6]);
});

test("répertoire : on ajoute sa propre ligne, elle s'entraîne et se supprime", async ({ page }) => {
    await ouvrir(page, "/jouer/ouvertures");
    await page.click('[data-ouv-mode="entrainer"]');
    await page.locator("#rep-ajout summary").click();
    await page.fill("#rep-ajout-nom", "Ma Vienne");
    await page.fill("#rep-ajout-coups", "1. e4 e5 2. Nc3 Nf6 3. f4");
    await page.click("#rep-ajout-valider");
    await expect(page.locator("#rep-ajout-message")).toContainText("Ligne ajoutée");
    await expect(page.locator(".rep-perso .rep-nom")).toHaveText("Ma Vienne");
    // Un coup illégal est refusé
    await page.fill("#rep-ajout-coups", "e4 e5 Ke3 Nf6");
    await page.click("#rep-ajout-valider");
    await expect(page.locator("#rep-ajout-message")).toContainText("illégal");
    // Elle survit au rechargement puis se supprime
    await page.reload();
    await page.click('[data-ouv-mode="entrainer"]');
    await expect(page.locator(".rep-perso")).toHaveCount(1);
    await page.locator(".rep-perso").hover();
    await page.click(".rep-suppr");
    await expect(page.locator(".rep-perso")).toHaveCount(0);
});

test("le test de placement donne un niveau et un parcours conseillé", async ({ page }) => {
    await ouvrir(page, "/apprendre/parcours");
    await page.click("#placement-commencer");
    for(let i = 0; i < 5; i++){
        await expect(page.locator("#placement-question")).toContainText(new RegExp(`Position ${i + 1} sur`));
        const coup = await page.evaluate(() => {
            const etat = parserFEN(ChessPlacement.courante());
            return genererCoupsLegaux(etat).map(c => {
                const a = appliquerCoup(etat, c);
                return estEnEchec(a, a.turn) && genererCoupsLegaux(a).length === 0 ? c : null;
            }).find(Boolean);
        });
        await page.click(`#placement-plateau [data-square="${coup.from}"]`);
        await page.click(`#placement-plateau [data-square="${coup.to}"]`);
        const promo = page.locator('#placement-promotion [data-piece="Q"]');
        if(await promo.isVisible()) await promo.click();
        await expect(page.locator("#placement-retour")).toContainText(/mat/i);
    }
    await expect(page.locator("#placement-resultat")).toContainText("Avancé", { timeout: 8000 });
    await expect(page.locator("#placement-resultat")).toContainText("5 / 5");
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("chessdev-niveau")).niveau)).toBe("avance");
});

test("l'accueil rappelle les positions à réviser aujourd'hui", async ({ page }) => {
    await page.addInitScript(() => {
        if(sessionStorage.getItem("seed")) return;
        sessionStorage.setItem("seed", "1");
        localStorage.setItem("chessdev-progres", JSON.stringify({ erreurs: [
            { id: "a", fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", best: "a1a8", joue: "", type: "puzzle", date: Date.now(), boite: 0, prochaine: 0 }
        ] }));
    });
    await ouvrir(page, "/");
    await expect(page.locator("#revision-rappel")).toBeVisible();
    await expect(page.locator("#revision-rappel")).toContainText("1 position à réviser");
});

test("répertoire : le plan s'affiche, puis l'idée de chaque coup", async ({ page }) => {
    await ouvrir(page, "/jouer/ouvertures");
    await page.click('[data-ouv-mode="entrainer"]');
    await page.click('[data-ligne="italienne"]');
    await expect(page.locator("#repertoire-explication")).toContainText("Plan");
    await jouer(page, "#repertoire-plateau", "e2", "e4");
    await expect(page.locator("#repertoire-explication")).toContainText(/e4 · .*centre/);
});

test("défi entre amis : le lien d'un ami s'ajoute au classement du jour", async ({ page, browser }) => {
    const jour = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });
    await page.addInitScript(j => {
        if(sessionStorage.getItem("seed-defi")) return;
        sessionStorage.setItem("seed-defi", "1");
        localStorage.setItem("chessdev-daily", JSON.stringify({ record: 1, jours: { [j]: { ok: true, essais: 0, solution: false } } }));
    }, jour);
    await ouvrir(page, "/");
    await page.locator("#defi summary").click();
    await page.fill("#defi-nom", "Alice");
    await page.dispatchEvent("#defi-nom", "change");
    const lien = await page.evaluate(() => ChessDefi.lien());
    expect(lien).toContain("?defi=");

    // Un ami (autre navigateur) ouvre le lien : Alice apparaît dans son classement
    const contexte = await browser.newContext();
    const ami = await contexte.newPage();
    await ami.addInitScript(j => {
        if(sessionStorage.getItem("seed-defi")) return;
        sessionStorage.setItem("seed-defi", "1");
        localStorage.setItem("chessdev-daily", JSON.stringify({ record: 1, jours: { [j]: { ok: true, essais: 2, solution: false } } }));
    }, jour);
    await ami.goto(lien.replace(/^https?:\/\/[^/]+/, ""));
    await ami.waitForFunction(() => window.ChessDefi);
    await expect(ami.locator("#defi-message")).toContainText("Alice");
    const lignes = ami.locator("#defi-classement li");
    await expect(lignes).toHaveCount(2);
    await expect(lignes.first()).toContainText("Alice");
    await expect(lignes.first()).toContainText("premier coup");
    await expect(lignes.nth(1)).toContainText("3 essais");
    expect(await ami.evaluate(() => location.search)).toBe("");
    await contexte.close();
});
