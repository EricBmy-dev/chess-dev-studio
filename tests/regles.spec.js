// Moteur de règles (script.js) : génération des coups, cas particuliers, notation.

const { test, expect, ouvrir } = require("./aide");

test.beforeEach(async ({ page }) => { await ouvrir(page, "/"); });

test("perft depuis la position de départ (profondeur 3 = 8 902)", async ({ page }) => {
    const n = await page.evaluate(() => {
        const perft = (e, d) => d === 0 ? 1 : genererCoupsLegaux(e).reduce((s, c) => s + perft(appliquerCoup(e, c), d - 1), 0);
        return [1, 2, 3].map(d => perft(parserFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"), d));
    });
    expect(n).toEqual([20, 400, 8902]);
});

test("perft « Kiwipete » (roques, prises en passant, promotions)", async ({ page }) => {
    const n = await page.evaluate(() => {
        const perft = (e, d) => d === 0 ? 1 : genererCoupsLegaux(e).reduce((s, c) => s + perft(appliquerCoup(e, c), d - 1), 0);
        const e = parserFEN("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1");
        return [perft(e, 1), perft(e, 2)];
    });
    expect(n).toEqual([48, 2039]);
});

test("FEN : lecture puis écriture à l'identique", async ({ page }) => {
    const fens = [
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "r3k2r/pppq1ppp/2np1n2/2b1p3/2B1P1b1/2NP1N2/PPPBQPPP/R3K2R w KQkq - 4 8",
        "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2"
    ];
    const sorties = await page.evaluate(f => f.map(x => exporterFEN(parserFEN(x))), fens);
    expect(sorties).toEqual(fens);
});

test("roque, prise en passant et promotion", async ({ page }) => {
    const r = await page.evaluate(() => {
        const roque = genererCoupsLegaux(parserFEN("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")).filter(c => c.roque).map(c => c.roque).sort();
        const ep = parserFEN("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2");
        const coupEp = genererCoupsLegaux(ep).find(c => c.from === "e5" && c.to === "d6");
        const apresEp = coupEp ? appliquerCoup(ep, coupEp) : null;
        const promos = genererCoupsLegaux(parserFEN("8/4P1k1/8/8/8/8/8/4K3 w - - 0 1")).filter(c => c.promotion).map(c => c.promotion).sort();
        return { roque, ep: !!coupEp, pionPris: apresEp ? !apresEp.board.d5 : null, promos };
    });
    expect(r.roque).toEqual(["K", "Q"]);
    expect(r.ep).toBe(true);
    expect(r.pionPris).toBe(true);
    expect(r.promos).toEqual(["B", "N", "Q", "R"]);
});

test("mat et pat sont reconnus", async ({ page }) => {
    const r = await page.evaluate(() => {
        const fin = fen => { const e = parserFEN(fen); return { echec: estEnEchec(e, e.turn), coups: genererCoupsLegaux(e).length }; };
        return { mat: fin("R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1"), pat: fin("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1") };
    });
    expect(r.mat).toEqual({ echec: true, coups: 0 });
    expect(r.pat).toEqual({ echec: false, coups: 0 });
});

test("notation algébrique en français et en anglais", async ({ page }) => {
    const r = await page.evaluate(() => {
        const e = parserFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
        const cf3 = genererCoupsLegaux(e).find(c => c.from === "g1" && c.to === "f3");
        const mat = parserFEN("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1");
        const ta8 = genererCoupsLegaux(mat).find(c => c.from === "a1" && c.to === "a8");
        const relu = sanVersCoup(e, "Nf3");
        return [coupVersSAN(e, cf3, false), coupVersSAN(e, cf3, true), coupVersSAN(mat, ta8, false), relu && relu.to];
    });
    expect(r).toEqual(["Cf3", "Nf3", "Ta8#", "f3"]);
});
