/* =====================================================
   CHESS.DEV STUDIO — ENTRAÎNEMENT
   1. Finales essentielles contre Stockfish
   2. Répertoire d'ouvertures à répétition espacée

   Dépend du moteur de règles de script.js (parserFEN, exporterFEN,
   genererCoupsLegaux, appliquerCoup, estEnEchec, estAttaquee,
   coupVersSAN, sanVersCoup, coupUCIVersObjet, htmlPiece, svgFleche,
   ouvrirSelecteurPromotion) et de progres.js (badges).
===================================================== */

"use strict";

(function(){

    if(typeof parserFEN !== "function") return;

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const JOUR = 24 * 3600 * 1000;

    const versUCI = c => c.from + c.to + (c.promotion ? c.promotion.toLowerCase() : "");

    const sons = nom => { if(window.ChessSons) ChessSons.jouer(nom); };

    function lire(cle, defaut){
        try{ const v = JSON.parse(localStorage.getItem(cle)); return v === null || typeof v !== "object" ? defaut : v; }
        catch(e){ return defaut; }
    }

    function ecrire(cle, valeur){
        try{ localStorage.setItem(cle, JSON.stringify(valeur)); }catch(e){ /* stockage plein ou bloqué */ }
    }

    /* -------- Textes statiques traduits -------- */

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v11-tool-finales": "Endgames",
            "v11-finales-title": "Essential endgames",
            "v11-finales-intro": "Seven endgames every player should know, played against Stockfish at full strength. Mate, promote or hold the draw: the computer defends as well as it can.",
            "v11-bento-finales": "Mate with a queen or a rook, the opposition, Lucena: seven key endgames against the engine.",
            "v11-finales-board": "Endgame board",
            "v11-finales-liste": "Endgames",
            "v11-finales-indice": "Hint",
            "v11-finales-recommencer": "Restart",
            "v11-finales-suivante": "Next endgame",
            "v11-ouv-mode": "Mode",
            "v11-ouv-explorer": "Explore",
            "v11-ouv-entrainer": "Train my repertoire",
            "v13-niveau-auto": "Auto",
            "v13-rep-ajout": "Add my own line",
            "v13-rep-nom": "Name",
            "v13-rep-nom-ph": "My line",
            "v13-rep-camp": "Your side",
            "v13-rep-blancs": "White",
            "v13-rep-noirs": "Black",
            "v13-rep-coups": "Moves (English notation, e.g. e4 e5 Nf3 Nc6)",
            "v13-rep-ajouter": "Add to repertoire",
            "v13-analyse-rep": "Add to repertoire",
            "v11-rep-intro": "Twelve main lines, White and Black. Play your side's moves from memory: the computer plays the other side. Each line comes back at growing intervals (1, 3, 7, 14 then 30 days) until it is mastered.",
            "v11-rep-reviser": "Review due lines",
            "v11-rep-board": "Repertoire board",
            "v11-rep-indice": "Show the move",
            "v11-rep-quitter": "Back to the list",
            "v11-bento-stats": "Streak, rating, badges and your saved progress.",
            "v11-play-lead": "Ten tools, nothing to install. Pick a card and get going."
        });
    }

    /* =====================================================
       ÉCHIQUIER
    ===================================================== */

    function construire(plateau, surClic){

        plateau.innerHTML = "";

        for(let r = 8; r >= 1; r--){
            for(let f = 0; f < 8; f++){
                const sq = "abcdefgh"[f] + r;
                const c = document.createElement("div");
                c.className = "echiquier-case " + ((f + r) % 2 === 0 ? "claire" : "sombre");
                c.dataset.square = sq;
                c.tabIndex = 0;
                c.setAttribute("role", "button");
                c.setAttribute("aria-label", sq);
                c.addEventListener("click", () => surClic(sq));
                c.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); surClic(sq); } });
                plateau.appendChild(c);
            }
        }

        const calque = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        calque.setAttribute("class", "fleches");
        calque.setAttribute("viewBox", "0 0 100 100");
        calque.setAttribute("aria-hidden", "true");
        plateau.appendChild(calque);

    }

    function peindre(plateau, etat, { sel = null, coups = [], dernier = null, fleche = null, statique = false } = {}){

        $$(".echiquier-case", plateau).forEach(c => {
            const sq = c.dataset.square;
            const p = etat.board[sq];
            c.classList.remove("case-selectionnee", "coup-possible", "coup-capture", "derniere-de", "derniere-a", "case-echec");
            c.innerHTML = p ? htmlPiece(p) : "";
            if(sel === sq) c.classList.add("case-selectionnee");
            const coup = coups.find(m => m.to === sq);
            if(coup){ c.classList.add("coup-possible"); if(coup.capture) c.classList.add("coup-capture"); }
            if(dernier && dernier.from === sq) c.classList.add("derniere-de");
            if(dernier && dernier.to === sq) c.classList.add("derniere-a");
            if(p && p[1] === "K" && p[0] === etat.turn && estEnEchec(etat, etat.turn)) c.classList.add("case-echec");
        });

        const calque = $(".fleches", plateau);
        if(calque) calque.innerHTML = fleche && typeof svgFleche === "function" ? svgFleche(fleche.from, fleche.to, "fleche fleche--moteur") : "";

        plateau.classList.toggle("is-static", statique);

    }

    // Sélection d'une pièce, puis coup (avec choix de la promotion)
    function gererClic(st, sq, prefixe, jouer){

        const pos = st.etat;
        const candidats = st.coups.filter(m => m.to === sq);

        if(st.sel && candidats.length){
            st.sel = null;
            st.coups = [];
            if(candidats.length > 1) ouvrirSelecteurPromotion(prefixe, lettre => jouer(candidats.find(c => c.promotion === lettre) || candidats[0]));
            else jouer(candidats[0]);
            return true;
        }

        const p = pos.board[sq];

        if(p && p[0] === pos.turn && st.sel !== sq){
            st.sel = sq;
            st.coups = genererCoupsLegaux(pos).filter(m => m.from === sq);
        }else{
            st.sel = null;
            st.coups = [];
        }

        return false;

    }

    /* =====================================================
       MOTEUR : worker dédié, chargé seulement à la première demande
    ===================================================== */

    const moteur = { w: null, pret: null, file: [], courant: null };

    function moteurPret(){

        if(moteur.pret) return moteur.pret;

        moteur.pret = new Promise((resolve, reject) => {

            let fini = false;

            const echouer = err => {
                if(fini) return;
                fini = true;
                moteur.pret = null;
                if(moteur.w){ try{ moteur.w.terminate(); }catch(e){} }
                moteur.w = null;
                reject(err);
            };

            try{ moteur.w = new Worker("stockfish/stockfish.js"); }
            catch(e){ echouer(e); return; }

            moteur.w.addEventListener("error", () => echouer(new Error("worker")));

            moteur.w.addEventListener("message", e => {

                const ligne = typeof e.data === "string" ? e.data : "";

                if(!fini && ligne.includes("uciok")){ moteur.w.postMessage("isready"); return; }
                if(!fini && ligne.includes("readyok")){ fini = true; resolve(); return; }

                const req = moteur.courant;
                if(!req) return;

                if(ligne.startsWith("info") && ligne.includes(" score ") && !/ (lower|upper)bound/.test(ligne)){
                    const cp = ligne.match(/ score cp (-?\d+)/);
                    const mat = ligne.match(/ score mate (-?\d+)/);
                    if(cp) req.score = { cp: Number(cp[1]), mate: null };
                    else if(mat) req.score = { cp: 0, mate: Number(mat[1]) };
                    return;
                }

                if(ligne.startsWith("bestmove")){
                    moteur.courant = null;
                    req.resolve(req.annule ? null : { uci: ligne.split(/\s+/)[1], score: req.score });
                    suivante();
                }

            });

            moteur.w.postMessage("uci");
            setTimeout(() => echouer(new Error("timeout")), 25000);

        });

        return moteur.pret;

    }

    function suivante(){

        if(moteur.courant || !moteur.file.length) return;

        const req = moteur.file.shift();
        moteur.courant = req;
        moteur.w.postMessage("setoption name Skill Level value 20");
        moteur.w.postMessage("position fen " + req.fen);
        moteur.w.postMessage(req.movetime ? "go movetime " + req.movetime : "go depth " + req.depth);

    }

    // Une seule recherche utile à la fois : une nouvelle demande annule les précédentes
    function chercher(fen, { depth = 14, movetime = 0 } = {}){

        return moteurPret().then(() => new Promise(resolve => {
            moteur.file.forEach(r => r.resolve(null));
            moteur.file = [{ fen, depth, movetime, resolve, annule: false, score: null }];
            if(moteur.courant){ moteur.courant.annule = true; moteur.w.postMessage("stop"); }
            else suivante();
        }));

    }

    function annulerRecherche(){
        moteur.file.forEach(r => r.resolve(null));
        moteur.file = [];
        if(moteur.courant && moteur.w){ moteur.courant.annule = true; moteur.w.postMessage("stop"); }
    }

    /* =====================================================
       1. FINALES
    ===================================================== */

    const FINALES = [
        {
            id: "dame", fen: "8/8/8/4k3/8/8/8/4K2Q w - - 0 1", but: "mat", par: 12,
            fr: { titre: "Roi et dame contre roi", objectif: "Matez le roi noir.", conseil: "Placez la dame à un saut de cavalier du roi adverse : elle le repousse vers le bord sans jamais l'attaquer. Attention au pat ! Quand il est sur le bord, amenez votre roi, puis matez." },
            en: { titre: "King and queen vs king", objectif: "Checkmate the black king.", conseil: "Put the queen a knight's jump away from the enemy king: it pushes it to the edge without ever checking it. Beware of stalemate! Once it is on the edge, bring your king over, then mate." }
        },
        {
            id: "tour", fen: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", but: "mat", par: 20,
            fr: { titre: "Roi et tour contre roi", objectif: "Matez le roi noir.", conseil: "La tour coupe le roi adverse sur une rangée ou une colonne. Votre roi vient lui faire face (l'opposition), puis un échec de la tour le fait reculer d'une ligne. Répétez jusqu'au bord." },
            en: { titre: "King and rook vs king", objectif: "Checkmate the black king.", conseil: "The rook cuts the enemy king off along a rank or file. Your king comes to face it (the opposition), then a rook check pushes it back one line. Repeat until it reaches the edge." }
        },
        {
            id: "escalier", fen: "8/8/8/3k4/8/8/8/R3K2R w - - 0 1", but: "mat", par: 9,
            fr: { titre: "Deux tours : le mat de l'escalier", objectif: "Matez le roi noir avec vos deux tours.", conseil: "Les tours avancent à tour de rôle : l'une coupe une rangée, l'autre donne échec sur la suivante. Si le roi s'approche d'une tour, éloignez-la à l'autre bout de sa rangée." },
            en: { titre: "Two rooks: the staircase mate", objectif: "Checkmate the black king with your two rooks.", conseil: "The rooks take turns: one cuts off a rank, the other checks on the next one. If the king comes close to a rook, move it to the far end of its rank." }
        },
        {
            id: "opposition", fen: "8/8/8/4k3/8/8/3KP3/8 w - - 0 1", but: "promotion",
            fr: { titre: "Roi et pion : l'opposition", objectif: "Allez à dame avec votre pion.", conseil: "Votre roi passe devant le pion. Quand les deux rois se font face avec une case entre eux, celui qui n'a pas le trait a « l'opposition » : prenez-la, puis contournez le roi adverse." },
            en: { titre: "King and pawn: the opposition", objectif: "Promote your pawn.", conseil: "Your king goes in front of the pawn. When the kings face each other with one square in between, the side NOT to move has “the opposition”: take it, then outflank the enemy king." }
        },
        {
            id: "carre", fen: "8/8/8/8/k7/8/6P1/6K1 w - - 0 1", but: "promotion",
            fr: { titre: "Le pion passé et la règle du carré", objectif: "Allez à dame avant que le roi noir n'attrape le pion.", conseil: "Imaginez un carré entre le pion et sa case de promotion. Si le roi adverse ne peut pas y entrer, foncez avec le pion. Sinon, escortez-le avec votre roi." },
            en: { titre: "The passed pawn and the rule of the square", objectif: "Promote before the black king catches the pawn.", conseil: "Picture a square between the pawn and its promotion square. If the enemy king cannot step into it, just push. Otherwise, escort the pawn with your king." }
        },
        {
            id: "lucena", fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1", but: "promotion",
            fr: { titre: "La position de Lucena", objectif: "Allez à dame malgré la tour noire.", conseil: "Construisez un « pont » : montez la tour en 4e rangée, sortez le roi de devant le pion, puis interposez la tour pour arrêter les échecs. La finale tour et pion la plus utile." },
            en: { titre: "The Lucena position", objectif: "Promote despite the black rook.", conseil: "Build a “bridge”: lift the rook to the 4th rank, step the king out from in front of the pawn, then block the checks with the rook. The most useful rook-and-pawn endgame." }
        },
        {
            id: "defense", fen: "4k3/8/8/8/8/4P3/4K3/8 b - - 0 1", but: "nulle", camp: "b", tenir: 20,
            fr: { titre: "Défendre contre roi et pion", objectif: "Avec les noirs, tenez la nulle pendant 20 coups.", conseil: "Gardez votre roi devant le pion et prenez l'opposition quand le roi blanc approche. Si le pion arrive en 7e rangée pendant que votre roi tient la case de promotion, c'est pat ou le pion tombe." },
            en: { titre: "Defending against king and pawn", objectif: "Playing Black, hold the draw for 20 moves.", conseil: "Keep your king in front of the pawn and take the opposition when the white king comes close. If the pawn reaches the 7th rank while your king holds the promotion square, it's stalemate or the pawn falls." }
        }
    ];

    const TF = () => en() ? {
        aVous: "Your move",
        ordi: "Stockfish is thinking…",
        chargement: "Loading the engine…",
        moteurKo: "The engine could not load. Check your connection, then restart.",
        objectif: "Goal",
        par: n => `Par: mate in ${n} moves or fewer`,
        coups: n => `${n} ${n > 1 ? "moves" : "move"} played`,
        tenir: (n, t) => `${n} / ${t} moves held`,
        gagne: (n, par) => par ? `Mate in ${n} moves (par ${par}).` : `Done in ${n} moves.`,
        promu: n => `Pawn promoted in ${n} moves!`,
        tenu: "Draw held: well defended!",
        pat: "Stalemate: the game is drawn.",
        insuffisant: "Not enough material left to win: draw.",
        repetition: "Threefold repetition: draw.",
        cinquante: "50-move rule: draw.",
        perdu: "The opponent promoted: the draw is lost.",
        matContre: "You were checkmated.",
        rate: "Try again: the goal is not reached.",
        etoiles: n => `${n} out of 3 stars`,
        meilleur: n => `Best: ${n} ${n > 1 ? "stars" : "star"}`,
        nouveau: "Not attempted yet",
        indiceCalc: "Looking for the best move…",
        indice: san => `Hint: ${san}`,
        reussies: (n, t) => `${n} / ${t} endgames succeeded`
    } : {
        aVous: "À vous de jouer",
        ordi: "Stockfish réfléchit…",
        chargement: "Chargement du moteur…",
        moteurKo: "Le moteur n'a pas pu se charger. Vérifiez la connexion, puis recommencez.",
        objectif: "Objectif",
        par: n => `Par : mat en ${n} coups ou moins`,
        coups: n => `${n} ${n > 1 ? "coups joués" : "coup joué"}`,
        tenir: (n, t) => `${n} / ${t} coups tenus`,
        gagne: (n, par) => par ? `Mat en ${n} coups (par ${par}).` : `Réussi en ${n} coups.`,
        promu: n => `Pion promu en ${n} coups !`,
        tenu: "Nulle tenue : bien défendu !",
        pat: "Pat : la partie est nulle.",
        insuffisant: "Plus assez de matériel pour gagner : nulle.",
        repetition: "Triple répétition : nulle.",
        cinquante: "Règle des 50 coups : nulle.",
        perdu: "L'adversaire a fait dame : la nulle est perdue.",
        matContre: "Vous êtes mat.",
        rate: "Réessayez : l'objectif n'est pas atteint.",
        etoiles: n => `${n} étoile${n > 1 ? "s" : ""} sur 3`,
        meilleur: n => `Record : ${n} étoile${n > 1 ? "s" : ""}`,
        nouveau: "Pas encore tentée",
        indiceCalc: "Recherche du meilleur coup…",
        indice: san => `Indice : ${san}`,
        reussies: (n, t) => `${n} / ${t} finales réussies`
    };

    const CLE_FINALES = "chessdev-finales";

    const fin = { index: 0, etat: null, depart: null, sel: null, coups: [], dernier: null, vus: [], coupsJoueur: 0, indices: 0,
        resultat: null, reflexion: false, gen: 0, fleche: null, message: "" };

    const scoresFinales = () => lire(CLE_FINALES, {});

    function cleRep(etat){ return exporterFEN(etat).split(" ").slice(0, 4).join(" "); }

    function materielInsuffisant(etat){
        const pieces = Object.values(etat.board).filter(Boolean).filter(p => p[1] !== "K");
        if(!pieces.length) return true;
        return pieces.length === 1 && (pieces[0][1] === "B" || pieces[0][1] === "N");
    }

    function ouvrirFinale(i){

        fin.gen++;
        annulerRecherche();

        const F = FINALES[i];
        fin.index = i;
        fin.etat = parserFEN(F.fen);
        fin.sel = null;
        fin.coups = [];
        fin.dernier = null;
        fin.vus = [cleRep(fin.etat)];
        fin.coupsJoueur = 0;
        fin.indices = 0;
        fin.resultat = null;
        fin.reflexion = false;
        fin.fleche = null;
        fin.message = "";

        const plateau = $("#finale-plateau");
        if(plateau) plateau.classList.toggle("retourne", (F.camp || "w") === "b");

        const promo = $("#finale-promotion");
        if(promo) promo.hidden = true;

        rendreFinale();

        if(fin.etat.turn !== (F.camp || "w")) tourOrdiFinale();

    }

    // Fin de partie ? Renvoie { ok, texte } ou null
    function bilanFinale(coup){

        const F = FINALES[fin.index];
        const t = TF();
        const camp = F.camp || "w";
        const etat = fin.etat;
        const legaux = genererCoupsLegaux(etat);

        if(!legaux.length){
            if(estEnEchec(etat, etat.turn)){
                return etat.turn === camp ? { ok: false, texte: t.matContre } : { ok: F.but === "mat" || F.but === "promotion", texte: t.gagne(fin.coupsJoueur, F.par) };
            }
            return { ok: F.but === "nulle", texte: t.pat };
        }

        // Promotion
        if(coup && coup.promotion){
            if(coup.piece[0] === camp && F.but === "promotion"){
                // La nouvelle pièce ne doit pas tomber tout de suite
                const adv = camp === "w" ? "b" : "w";
                const sauve = !estAttaquee(etat, coup.to, adv) || estAttaquee(etat, coup.to, camp);
                if(sauve) return { ok: true, texte: t.promu(fin.coupsJoueur) };
            }
            if(coup.piece[0] !== camp && F.but === "nulle") return { ok: false, texte: t.perdu };
        }

        if(materielInsuffisant(etat)) return { ok: F.but === "nulle", texte: t.insuffisant };

        if(fin.vus.filter(k => k === fin.vus[fin.vus.length - 1]).length >= 3) return { ok: F.but === "nulle", texte: t.repetition };

        if(etat.halfmove >= 100) return { ok: F.but === "nulle", texte: t.cinquante };

        if(F.but === "nulle" && fin.coupsJoueur >= F.tenir && etat.turn === camp) return { ok: true, texte: t.tenu };

        return null;

    }

    function etoilesFinale(){
        const F = FINALES[fin.index];
        let n = 3;
        if(F.par && fin.coupsJoueur > F.par) n = fin.coupsJoueur <= Math.ceil(F.par * 1.5) ? 2 : 1;
        if(fin.indices > 0) n = Math.min(n, 2);
        if(fin.indices > 2) n = 1;
        return n;
    }

    function terminerFinale(b){

        fin.resultat = b;
        fin.fleche = null;

        if(b.ok){
            b.etoiles = etoilesFinale();
            const s = scoresFinales();
            const F = FINALES[fin.index];
            const ancien = s[F.id] || {};
            s[F.id] = { etoiles: Math.max(ancien.etoiles || 0, b.etoiles), reussites: (ancien.reussites || 0) + 1, date: Date.now() };
            ecrire(CLE_FINALES, s);
            sons("succes");
            if(window.ChessStats) ChessStats.rendre();
        }else{
            sons("erreur");
        }

    }

    function jouerFinale(coup){

        if(fin.resultat || fin.reflexion) return;

        fin.etat = appliquerCoup(fin.etat, coup);
        fin.dernier = coup;
        fin.vus.push(cleRep(fin.etat));
        fin.coupsJoueur++;
        fin.fleche = null;
        fin.message = "";

        sons(coup.capture ? "prise" : "coup");

        const b = bilanFinale(coup);
        if(b){ terminerFinale(b); rendreFinale(); return; }

        rendreFinale();
        tourOrdiFinale();

    }

    function tourOrdiFinale(){

        const gen = fin.gen;
        fin.reflexion = true;
        fin.message = moteur.pret ? TF().ordi : TF().chargement;
        rendreFinale();

        const fen = exporterFEN(fin.etat);

        chercher(fen, { depth: 16 }).then(r => {
            if(gen !== fin.gen || !r) return;
            const coup = r.uci && r.uci !== "(none)" ? coupUCIVersObjet(fin.etat, r.uci) : null;
            fin.reflexion = false;
            fin.message = "";
            if(!coup){ rendreFinale(); return; }
            setTimeout(() => {
                if(gen !== fin.gen) return;
                fin.etat = appliquerCoup(fin.etat, coup);
                fin.dernier = coup;
                fin.vus.push(cleRep(fin.etat));
                sons(coup.capture ? "prise" : "coup");
                const b = bilanFinale(coup);
                if(b) terminerFinale(b);
                rendreFinale();
            }, 250);
        }).catch(() => {
            if(gen !== fin.gen) return;
            fin.reflexion = false;
            fin.message = TF().moteurKo;
            rendreFinale();
        });

    }

    function indiceFinale(){

        if(fin.resultat || fin.reflexion) return;

        const gen = fin.gen;
        const etat = fin.etat;
        fin.message = TF().indiceCalc;
        rendreFinale();

        chercher(exporterFEN(etat), { depth: 18 }).then(r => {
            if(gen !== fin.gen || fin.etat !== etat || !r) return;
            const coup = r.uci ? coupUCIVersObjet(etat, r.uci) : null;
            if(!coup){ fin.message = ""; rendreFinale(); return; }
            fin.indices++;
            fin.fleche = { from: coup.from, to: coup.to };
            fin.message = TF().indice(coupVersSAN(etat, coup, en()));
            rendreFinale();
        }).catch(() => {
            if(gen !== fin.gen) return;
            fin.message = TF().moteurKo;
            rendreFinale();
        });

    }

    function clicFinale(sq){

        if(fin.resultat || fin.reflexion || !fin.etat) return;
        const F = FINALES[fin.index];
        if(fin.etat.turn !== (F.camp || "w")) return;

        if(!gererClic(fin, sq, "finale", jouerFinale)) rendreFinale();

    }

    function rendreFinale(){

        const racine = $("#finales");
        if(!racine || !fin.etat) return;

        const F = FINALES[fin.index];
        const tx = F[en() ? "en" : "fr"];
        const t = TF();
        const s = scoresFinales();
        const camp = F.camp || "w";

        $("#finales-liste").innerHTML = FINALES.map((f, i) => {
            const e = (s[f.id] || {}).etoiles || 0;
            const nom = f[en() ? "en" : "fr"].titre;
            return `<li><button type="button" class="finale-item${i === fin.index ? " is-current" : ""}${e ? " is-done" : ""}" data-finale="${i}"${i === fin.index ? ' aria-current="true"' : ""}>` +
                `<span class="finale-num">${String(i + 1).padStart(2, "0")}</span><span class="finale-nom">${nom}</span>` +
                `<span class="finale-etoiles" aria-label="${e ? t.meilleur(e) : t.nouveau}">${"★".repeat(e)}<span class="is-off">${"★".repeat(3 - e)}</span></span></button></li>`;
        }).join("");

        const reussies = FINALES.filter(f => (s[f.id] || {}).etoiles).length;
        $("#finales-progression").textContent = t.reussies(reussies, FINALES.length);

        $("#finale-titre").textContent = tx.titre;
        $("#finale-objectif").innerHTML = `<strong>${t.objectif} :</strong> ${tx.objectif}` + (F.par ? ` <span class="finale-par">${t.par(F.par)}</span>` : "");
        $("#finale-conseil").textContent = tx.conseil;

        const etatTxt = $("#finale-etat");
        const compteur = F.but === "nulle" ? t.tenir(Math.min(fin.coupsJoueur, F.tenir), F.tenir) : t.coups(fin.coupsJoueur);
        const tour = fin.reflexion ? t.ordi : (fin.etat.turn === camp ? t.aVous : t.ordi);

        etatTxt.textContent = fin.resultat ? compteur : `${tour} · ${compteur}`;

        const msg = $("#finale-message");
        if(fin.resultat){
            msg.className = "puzzle-message " + (fin.resultat.ok ? "succes" : "erreur");
            msg.textContent = fin.resultat.ok
                ? `✅ ${fin.resultat.texte} ${"★".repeat(fin.resultat.etoiles)} (${t.etoiles(fin.resultat.etoiles)})`
                : `${fin.resultat.texte} ${t.rate}`;
        }else{
            msg.className = "puzzle-message";
            msg.textContent = fin.message;
        }

        $("#finale-indice").disabled = !!fin.resultat || fin.reflexion;
        $("#finale-suivante").hidden = !(fin.resultat && fin.resultat.ok);

        peindre($("#finale-plateau"), fin.etat, {
            sel: fin.sel, coups: fin.coups, dernier: fin.dernier, fleche: fin.fleche,
            statique: !!fin.resultat
        });

    }

    function initFinales(){

        const racine = $("#finales");
        const plateau = $("#finale-plateau");
        if(!racine || !plateau) return;

        construire(plateau, clicFinale);

        racine.addEventListener("click", e => {
            const b = e.target.closest("[data-finale]");
            if(b) ouvrirFinale(Number(b.dataset.finale));
        });

        $("#finale-recommencer").addEventListener("click", () => ouvrirFinale(fin.index));
        $("#finale-indice").addEventListener("click", indiceFinale);
        $("#finale-suivante").addEventListener("click", () => {
            const s = scoresFinales();
            const prochaine = FINALES.findIndex((f, i) => i > fin.index && !(s[f.id] || {}).etoiles);
            ouvrirFinale(prochaine === -1 ? (fin.index + 1) % FINALES.length : prochaine);
        });

        // Première finale pas encore réussie
        const s = scoresFinales();
        const premiere = FINALES.findIndex(f => !(s[f.id] || {}).etoiles);
        ouvrirFinale(premiere === -1 ? 0 : premiere);

        document.addEventListener("langue:change", rendreFinale);

    }

    /* =====================================================
       2. RÉPERTOIRE D'OUVERTURES (répétition espacée)
    ===================================================== */

    const LIGNES = [
        { id: "italienne", camp: "w", coups: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O", fr: "Italienne (Giuoco Piano)", en: "Italian (Giuoco Piano)" },
        { id: "espagnole", camp: "w", coups: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6", fr: "Espagnole (Ruy López)", en: "Spanish (Ruy López)" },
        { id: "gambit-dame", camp: "w", coups: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6", fr: "Gambit dame refusé", en: "Queen's Gambit Declined" },
        { id: "londres", camp: "w", coups: "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6", fr: "Système de Londres", en: "London System" },
        { id: "anglaise", camp: "w", coups: "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6", fr: "Anglaise (Sicilienne inversée)", en: "English (Reversed Sicilian)" },
        { id: "sicilienne", camp: "b", coups: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", fr: "Sicilienne Najdorf", en: "Sicilian Najdorf" },
        { id: "francaise", camp: "b", coups: "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7", fr: "Française classique", en: "Classical French" },
        { id: "caro-kann", camp: "b", coups: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6", fr: "Caro-Kann classique", en: "Classical Caro-Kann" },
        { id: "scandinave", camp: "b", coups: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6", fr: "Scandinave", en: "Scandinavian" },
        { id: "slave", camp: "b", coups: "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5", fr: "Défense slave", en: "Slav Defence" },
        { id: "nimzo", camp: "b", coups: "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5", fr: "Nimzo-indienne", en: "Nimzo-Indian" },
        { id: "est-indienne", camp: "b", coups: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5", fr: "Est-indienne", en: "King's Indian" }
    ];

    const INTERVALLES = [1, 3, 7, 14, 30];

    /* -------- Leçon : le plan de l'ouverture, puis l'idée de chaque coup -------- */

    const PLANS = {
        italienne: ["Développer vite, viser f7 avec le fou, préparer d4 pour ouvrir le centre.", "Develop quickly, aim the bishop at f7 and prepare d4 to open the centre."],
        espagnole: ["Mettre la pression sur le cavalier c6 qui défend e5, puis soutenir le centre avec Re1 et c3-d4.", "Pressure the c6 knight that guards e5, then support the centre with Re1 and c3-d4."],
        "gambit-dame": ["Offrir un pion pour dominer le centre ; si les noirs le prennent, on le reprend ou on gagne du temps.", "Offer a pawn to dominate the centre; if Black takes it, it can be won back with time to spare."],
        londres: ["Un système solide : fou en f4, pions en d4-e3-c3, développement tranquille sans théorie lourde.", "A solid system: bishop on f4, pawns on d4-e3-c3, quiet development with little theory."],
        anglaise: ["Contrôler d5 depuis le flanc, en jouant une Sicilienne avec un tempo de plus.", "Control d5 from the flank, like a Sicilian with an extra tempo."],
        sicilienne: ["Échanger le pion c contre le pion d des blancs pour créer un déséquilibre et jouer b5-Fb7 ou e5.", "Trade the c-pawn for White's d-pawn to unbalance the game, then play for ...b5 or ...e5."],
        francaise: ["Une structure solide : ripostez en d5, puis attaquez la chaîne de pions blancs avec c5 ou f6.", "A solid structure: hit back with ...d5, then attack White's pawn chain with ...c5 or ...f6."],
        "caro-kann": ["Préparer d5 sans enfermer le fou des cases blanches, qui sort avant e6.", "Prepare ...d5 without locking in the light-squared bishop, which comes out before ...e6."],
        scandinave: ["Défier le pion e4 tout de suite, quitte à sortir la dame tôt et à la déplacer ensuite.", "Challenge e4 right away, accepting an early queen that will have to move again."],
        slave: ["Soutenir d5 avec c6 pour garder la structure et sortir le fou avant de fermer e6.", "Support d5 with ...c6 to keep the structure and develop the bishop before closing with ...e6."],
        nimzo: ["Clouer le cavalier c3 pour empêcher e4, puis jouer d5 ou c5 selon la réponse.", "Pin the c3 knight to stop e4, then play ...d5 or ...c5 depending on White's setup."],
        "est-indienne": ["Laisser le centre aux blancs, fianchetto du fou en g7, puis le contre-attaquer avec e5 ou c5.", "Let White take the centre, fianchetto the bishop on g7, then strike back with ...e5 or ...c5."]
    };

    // Idée générale d'un coup, déduite de sa nature (pas de commentaire écrit à la main par coup)
    function expliquerCoup(avant, coup){

        const A = en();
        const type = coup.piece[1];
        const blanc = coup.piece[0] === "w";
        const rangDepart = blanc ? "1" : "8";
        const surRangDepart = coup.from[1] === rangDepart;
        const centre = ["d4", "e4", "d5", "e5"].includes(coup.to);
        const soutien = ["c3", "c4", "c5", "c6", "d3", "d6", "e3", "e6", "f4", "f5"].includes(coup.to);

        if(coup.roque) return A ? "Castling: the king gets safe and the rook enters the game." : "Roque : le roi se met à l'abri et la tour entre dans la partie.";
        if(coup.capture && type === "P") return A ? "A pawn capture that changes the structure, often to open a file or win the centre." : "Une prise de pion qui change la structure, souvent pour ouvrir une colonne ou gagner le centre.";
        if(coup.capture) return A ? "An exchange: removing an enemy piece to simplify or open the position." : "Un échange : on retire une pièce adverse pour simplifier ou ouvrir la position.";
        if(type === "P"){
            if(centre) return A ? "The pawn takes the centre: it controls key squares and frees the pieces." : "Le pion s'installe au centre : il contrôle des cases clés et libère les pièces.";
            if(soutien) return A ? "A supporting pawn move: it protects the centre and prepares development." : "Un pion de soutien : il protège le centre et prépare le développement.";
            return A ? "A pawn move on the wing: it gains space or prepares a piece." : "Un coup de pion sur l'aile : il gagne de l'espace ou prépare une pièce.";
        }
        if(type === "N") return surRangDepart
            ? (A ? "Developing the knight towards the centre, where it controls more squares." : "Développement du cavalier vers le centre, où il contrôle plus de cases.")
            : (A ? "The knight relocates to a better square." : "Le cavalier se replace sur une meilleure case.");
        if(type === "B") return surRangDepart
            ? (A ? "Developing the bishop onto an open diagonal." : "Développement du fou sur une diagonale ouverte.")
            : (A ? "The bishop changes diagonal to target something new." : "Le fou change de diagonale pour viser une nouvelle cible.");
        if(type === "R") return A ? "The rook joins a central or half-open file." : "La tour rejoint une colonne centrale ou semi-ouverte.";
        if(type === "Q") return A ? "The queen steps out to a useful square." : "La dame se place sur une case utile.";
        return A ? "The king steps aside to stay safe." : "Le roi se déplace pour rester à l'abri.";

    }

    const expliquerPli = pli => `${coupVersSAN(pli.etat, pli.coup, en())} · ${expliquerCoup(pli.etat, pli.coup)}`;

    /* -------- Lignes personnelles (ajoutées par le joueur) -------- */

    const CLE_PERSO = "chessdev-repertoire-perso";

    function lirePerso(){
        try{
            const l = JSON.parse(localStorage.getItem(CLE_PERSO));
            return Array.isArray(l) ? l.filter(x => x && x.id && x.coups && (x.camp === "w" || x.camp === "b")) : [];
        }catch(e){ return []; }
    }

    function ecrirePerso(){
        try{ localStorage.setItem(CLE_PERSO, JSON.stringify(LIGNES.filter(l => l.perso).map(({ id, camp, coups, fr, en, perso }) => ({ id, camp, coups, fr, en, perso })))); }catch(e){}
    }

    // Lit « 1. e4 e5 2. Nf3 » ou « e4 e5 Nf3 » et vérifie chaque coup sur l'échiquier
    function lireCoupsTexte(texte){
        const jetons = String(texte || "")
            .replace(/\{[^}]*\}|\([^)]*\)|\$\d+/g, " ")
            .replace(/\d+\s*\.(\.\.)?/g, " ")
            .replace(/[…]/g, " ")
            .split(/\s+/).filter(x => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
        let etat = positionInitiale();
        const sans = [];
        for(const j of jetons){
            const coup = sanVersCoup(etat, j);
            if(!coup) return { erreur: j };
            sans.push(coupVersSAN(etat, coup, true));
            etat = appliquerCoup(etat, coup);
        }
        return { sans };
    }

    function ajouterLignePerso(nom, camp, texte){
        const r = lireCoupsTexte(texte);
        const t = en() ? {
            illisible: s => `Unreadable or illegal move: ${s}`,
            court: "A line needs at least 4 moves (plies).",
            long: "A line can have at most 40 moves (plies).",
            ok: "Line added."
        } : {
            illisible: s => `Coup illisible ou illégal : ${s}`,
            court: "Une ligne doit contenir au moins 4 demi-coups.",
            long: "Une ligne ne peut pas dépasser 40 demi-coups.",
            ok: "Ligne ajoutée."
        };
        if(r.erreur) return { ok: false, message: t.illisible(r.erreur) };
        if(r.sans.length < 4) return { ok: false, message: t.court };
        if(r.sans.length > 40) return { ok: false, message: t.long };
        const titre = (nom || "").trim().slice(0, 60) || (en() ? "My line" : "Ma ligne");
        const l = { id: "perso-" + Date.now().toString(36), camp, coups: r.sans.join(" "), fr: titre, en: titre, perso: true };
        LIGNES.push(l);
        ecrirePerso();
        return { ok: true, message: t.ok, ligne: l };
    }

    const CLE_REP = "chessdev-repertoire";

    // Coups de chaque ligne, calculés une fois : [{ etat (avant), coup }]
    function preparerLigne(l){
        if(l._plis) return l._plis;
        let etat = positionInitiale();
        l._plis = l.coups.split(" ").map(san => {
            const coup = sanVersCoup(etat, san);
            if(!coup) throw new Error("Coup illisible dans " + l.id + " : " + san);
            const pli = { etat, coup };
            etat = appliquerCoup(etat, coup);
            return pli;
        });
        l._fin = etat;
        return l._plis;
    }

    const TR = () => en() ? {
        blancs: "White", noirs: "Black",
        nouvelle: "New",
        aRevoir: "Due",
        dans: j => `In ${j} day${j > 1 ? "s" : ""}`,
        maitrisee: "Mastered",
        plis: n => `${Math.ceil(n / 2)} moves`,
        dues: (r, n) => r || n ? [r ? `${r} ${r > 1 ? "lines" : "line"} to review` : "", n ? `${n} new` : ""].filter(Boolean).join(" · ") : `Nothing due today: come back tomorrow, or replay a line.`,
        aVous: "Your move: play the repertoire move.",
        mauvais: san => `Not the repertoire move. The move here is ${san}: play it.`,
        bon: "Correct!",
        montre: san => `The repertoire move is ${san}.`,
        finiOk: j => `Line played without a mistake. Next review in ${j} day${j > 1 ? "s" : ""}.`,
        finiMaitrise: "Line mastered: it won't come back unless you replay it.",
        finiErreurs: n => `Line done with ${n} ${n > 1 ? "mistakes" : "mistake"}: it will come back today.`,
        suivante: "Next due line",
        rejouer: "Replay this line",
        aucuneDue: "No line due: all reviewed!"
    } : {
        blancs: "Blancs", noirs: "Noirs",
        nouvelle: "Nouvelle",
        aRevoir: "À revoir",
        dans: j => `Dans ${j} jour${j > 1 ? "s" : ""}`,
        maitrisee: "Maîtrisée",
        plis: n => `${Math.ceil(n / 2)} coups`,
        dues: (r, n) => r || n ? [r ? `${r} ${r > 1 ? "lignes" : "ligne"} à revoir` : "", n ? `${n} ${n > 1 ? "nouvelles" : "nouvelle"}` : ""].filter(Boolean).join(" · ") : `Rien à revoir aujourd'hui : revenez demain, ou rejouez une ligne.`,
        aVous: "À vous : jouez le coup du répertoire.",
        mauvais: san => `Ce n'est pas le coup du répertoire. Ici, on joue ${san} : jouez-le.`,
        bon: "Juste !",
        montre: san => `Le coup du répertoire est ${san}.`,
        finiOk: j => `Ligne jouée sans faute. Prochaine révision dans ${j} jour${j > 1 ? "s" : ""}.`,
        finiMaitrise: "Ligne maîtrisée : elle ne reviendra que si vous la rejouez.",
        finiErreurs: n => `Ligne terminée avec ${n} erreur${n > 1 ? "s" : ""} : elle reviendra aujourd'hui.`,
        suivante: "Ligne suivante à revoir",
        rejouer: "Rejouer cette ligne",
        aucuneDue: "Aucune ligne à revoir : tout est à jour !"
    };

    const rep = { ligne: null, i: 0, etat: null, sel: null, coups: [], dernier: null, erreurs: 0, fleche: null, message: "", expl: "", ok: null, fini: false, gen: 0 };

    const etatsLignes = () => lire(CLE_REP, {});

    function statutLigne(l, s = etatsLignes()){
        const e = s[l.id];
        if(!e || !e.vues) return { type: "nouvelle", due: true };
        if((e.boite || 0) >= INTERVALLES.length) return { type: "maitrisee", due: false };
        if((e.prochaine || 0) <= Date.now()) return { type: "aRevoir", due: true };
        return { type: "dans", due: false, jours: Math.max(1, Math.ceil((e.prochaine - Date.now()) / JOUR)) };
    }

    function lignesDues(){
        const s = etatsLignes();
        // Celles déjà vues d'abord (les plus en retard), puis les nouvelles
        return LIGNES.filter(l => statutLigne(l, s).due)
            .sort((a, b) => ((s[a.id] || {}).vues ? 0 : 1) - ((s[b.id] || {}).vues ? 0 : 1) || ((s[a.id] || {}).prochaine || 0) - ((s[b.id] || {}).prochaine || 0));
    }

    function ouvrirLigne(l){

        rep.gen++;
        preparerLigne(l);

        rep.ligne = l;
        rep.i = 0;
        rep.etat = positionInitiale();
        rep.sel = null;
        rep.coups = [];
        rep.dernier = null;
        rep.erreurs = 0;
        rep.fleche = null;
        rep.message = TR().aVous;
        rep.expl = PLANS[l.id] ? (en() ? "Plan: " : "Plan : ") + PLANS[l.id][en() ? 1 : 0] : "";
        rep.ok = null;
        rep.fini = false;

        $("#repertoire-plateau").classList.toggle("retourne", l.camp === "b");
        $("#repertoire-liste-bloc").hidden = true;
        $("#repertoire-seance").hidden = false;

        rendreRepertoire();
        avancerAdversaire();

    }

    // L'ordinateur joue les coups de l'autre camp
    function avancerAdversaire(){

        const l = rep.ligne;
        const plis = l._plis;
        const gen = rep.gen;

        if(rep.i >= plis.length){ terminerLigne(); return; }
        if(rep.etat.turn === l.camp) return;

        setTimeout(() => {
            if(gen !== rep.gen) return;
            const { coup } = plis[rep.i];
            rep.expl = expliquerPli(plis[rep.i]);
            rep.etat = appliquerCoup(rep.etat, coup);
            rep.dernier = coup;
            rep.i++;
            sons(coup.capture ? "prise" : "coup");
            if(rep.i >= plis.length) terminerLigne();
            rendreRepertoire();
        }, 450);

    }

    function jouerRepertoire(coup){

        const l = rep.ligne;
        const attendu = l._plis[rep.i];
        const san = coupVersSAN(attendu.etat, attendu.coup, en());

        if(versUCI(coup) !== versUCI(attendu.coup)){
            rep.erreurs++;
            rep.ok = false;
            rep.message = TR().mauvais(san);
            rep.fleche = { from: attendu.coup.from, to: attendu.coup.to };
            sons("erreur");
            rendreRepertoire();
            return;
        }

        rep.expl = expliquerPli(attendu);
        rep.etat = appliquerCoup(rep.etat, coup);
        rep.dernier = coup;
        rep.i++;
        rep.fleche = null;
        rep.ok = true;
        rep.message = TR().bon;
        sons(coup.capture ? "prise" : "coup");

        if(rep.i >= l._plis.length) terminerLigne();

        rendreRepertoire();
        if(!rep.fini) avancerAdversaire();

    }

    function terminerLigne(){

        if(rep.fini) return;
        rep.fini = true;

        const l = rep.ligne;
        const s = etatsLignes();
        const e = s[l.id] || { boite: 0, vues: 0, reussites: 0 };

        e.vues = (e.vues || 0) + 1;

        const t = TR();

        if(rep.erreurs === 0){
            e.reussites = (e.reussites || 0) + 1;
            e.boite = Math.min(INTERVALLES.length, (e.boite || 0) + 1);
            if(e.boite >= INTERVALLES.length){
                e.prochaine = 8.64e15;
                rep.message = t.finiMaitrise;
            }else{
                const jours = INTERVALLES[e.boite - 1];
                e.prochaine = Date.now() + jours * JOUR;
                rep.message = t.finiOk(jours);
            }
            rep.ok = true;
            sons("succes");
        }else{
            e.boite = 0;
            e.prochaine = Date.now();
            rep.message = t.finiErreurs(rep.erreurs);
            rep.ok = false;
        }

        s[l.id] = e;
        ecrire(CLE_REP, s);
        if(window.ChessStats) ChessStats.rendre();

    }

    function clicRepertoire(sq){

        if(!rep.ligne || rep.fini || rep.etat.turn !== rep.ligne.camp) return;
        if(!gererClic(rep, sq, "repertoire", jouerRepertoire)) rendreRepertoire();

    }

    function quitterLigne(){
        rep.gen++;
        rep.ligne = null;
        $("#repertoire-liste-bloc").hidden = false;
        $("#repertoire-seance").hidden = true;
        rendreRepertoire();
    }

    function rendreRepertoire(){

        const racine = $("#repertoire");
        if(!racine || racine.hidden) return;

        const t = TR();
        const s = etatsLignes();
        const dues = lignesDues();

        const nouvelles = dues.filter(l => !(s[l.id] || {}).vues).length;
        $("#repertoire-resume").textContent = t.dues(dues.length - nouvelles, nouvelles);
        $("#repertoire-reviser").disabled = !dues.length;

        $("#repertoire-liste").innerHTML = LIGNES.map(l => {
            const st = statutLigne(l, s);
            const libelle = st.type === "dans" ? t.dans(st.jours) : t[st.type];
            const sl = s[l.id] || {};
            const taux = sl.vues ? `<span class="rep-taux" title="${en() ? "Lines played without a mistake / attempts" : "Lignes sans faute / essais"}">${sl.reussites || 0}/${sl.vues}</span>` : "";
            const suppr = l.perso ? `<button type="button" class="rep-suppr" data-suppr="${l.id}" aria-label="${en() ? "Delete this line" : "Supprimer cette ligne"}">✕</button>` : "";
            return `<li class="${l.perso ? "rep-perso" : ""}"><button type="button" class="rep-ligne" data-ligne="${l.id}">` +
                `<span class="rep-camp rep-camp--${l.camp}">${l.camp === "w" ? t.blancs : t.noirs}</span>` +
                `<span class="rep-nom">${echapperHtml(l[en() ? "en" : "fr"])}</span>${taux}` +
                `<span class="rep-statut rep-statut--${st.type}">${libelle}</span></button>${suppr}</li>`;
        }).join("");

        if(!rep.ligne) return;

        const l = rep.ligne;

        // Coups déjà joués, en notation de la langue
        let e = positionInitiale();
        const faits = l._plis.slice(0, rep.i).map(({ coup }, k) => {
            const san = coupVersSAN(e, coup, en());
            e = appliquerCoup(e, coup);
            return (k % 2 === 0 ? `${k / 2 + 1}. ` : "") + san;
        });

        $("#repertoire-titre").textContent = l[en() ? "en" : "fr"];
        $("#repertoire-camp").textContent = l.camp === "w" ? t.blancs : t.noirs;
        $("#repertoire-camp").className = "rep-camp rep-camp--" + l.camp;
        $("#repertoire-coups").textContent = faits.join(" ") || "…";
        $("#repertoire-progres").style.width = (rep.i / l._plis.length * 100) + "%";

        const msg = $("#repertoire-message");
        msg.textContent = rep.message;
        msg.className = "puzzle-message" + (rep.ok === true ? " succes" : rep.ok === false ? " erreur" : "");
        const expl = $("#repertoire-explication");
        if(expl){ expl.textContent = rep.expl; expl.hidden = !rep.expl; }

        $("#repertoire-montrer").hidden = rep.fini;
        $("#repertoire-fin").hidden = !rep.fini;

        if(rep.fini){
            const prochaine = lignesDues().find(x => x !== l);
            const suiv = $("#repertoire-suivante");
            suiv.hidden = !prochaine;
            suiv.textContent = t.suivante;
            suiv.dataset.ligne = prochaine ? prochaine.id : "";
            $("#repertoire-rejouer").textContent = t.rejouer;
        }

        peindre($("#repertoire-plateau"), rep.etat, {
            sel: rep.sel, coups: rep.coups, dernier: rep.dernier, fleche: rep.fleche,
            statique: rep.fini
        });

    }

    function montrerCoup(){
        if(!rep.ligne || rep.fini) return;
        const attendu = rep.ligne._plis[rep.i];
        if(!attendu || rep.etat.turn !== rep.ligne.camp) return;
        rep.erreurs++;
        rep.ok = null;
        rep.fleche = { from: attendu.coup.from, to: attendu.coup.to };
        rep.message = TR().montre(coupVersSAN(attendu.etat, attendu.coup, en()));
        rep.expl = expliquerCoup(attendu.etat, attendu.coup);
        rendreRepertoire();
    }

    const echapperHtml = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    // Depuis l'analyse : préremplit le formulaire avec les coups de la partie
    function proposerLigne(texte){
        location.hash = "#/jouer/ouvertures";
        changerModeOuvertures("entrainer");
        const d = $("#rep-ajout");
        if(d) d.open = true;
        $("#rep-ajout-coups").value = texte;
        const nom = $("#rep-ajout-nom");
        if(nom && !nom.value) nom.focus();
    }

    function changerModeOuvertures(mode){
        $$("[data-ouv-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ouvMode === mode)));
        const explorer = $("#ouv-explorer");
        const entrainer = $("#repertoire");
        if(explorer) explorer.hidden = mode !== "explorer";
        if(entrainer) entrainer.hidden = mode !== "entrainer";
        if(mode === "entrainer") rendreRepertoire();
    }

    function initRepertoire(){

        const racine = $("#repertoire");
        const plateau = $("#repertoire-plateau");
        if(!racine || !plateau) return;

        construire(plateau, clicRepertoire);

        $$("[data-ouv-mode]").forEach(b => b.addEventListener("click", () => changerModeOuvertures(b.dataset.ouvMode)));

        LIGNES.push(...lirePerso().map(l => Object.assign(l, { perso: true })));

        racine.addEventListener("click", e => {
            const x = e.target.closest("[data-suppr]");
            if(x){
                const i = LIGNES.findIndex(l => l.id === x.dataset.suppr);
                if(i >= 0){ LIGNES.splice(i, 1); ecrirePerso(); rendreRepertoire(); }
                return;
            }
            const b = e.target.closest("[data-ligne]");
            if(!b || !b.dataset.ligne) return;
            const l = LIGNES.find(x => x.id === b.dataset.ligne);
            if(l) ouvrirLigne(l);
        });

        $("#rep-ajout-valider").addEventListener("click", () => {
            const r = ajouterLignePerso($("#rep-ajout-nom").value, $("#rep-ajout-camp").value, $("#rep-ajout-coups").value);
            const m = $("#rep-ajout-message");
            m.textContent = r.message;
            m.className = "puzzle-message " + (r.ok ? "succes" : "erreur");
            if(r.ok){ $("#rep-ajout-nom").value = ""; $("#rep-ajout-coups").value = ""; rendreRepertoire(); }
        });

        $("#repertoire-reviser").addEventListener("click", () => { const d = lignesDues(); if(d.length) ouvrirLigne(d[0]); });
        $("#repertoire-montrer").addEventListener("click", montrerCoup);
        $("#repertoire-quitter").addEventListener("click", quitterLigne);
        $("#repertoire-rejouer").addEventListener("click", () => ouvrirLigne(rep.ligne));

        rep.etat = positionInitiale();
        // Le répertoire n'est dessiné qu'à son ouverture (changerModeOuvertures)

        document.addEventListener("langue:change", rendreRepertoire);

    }

    /* =====================================================
       BADGES (affichés dans « Mes stats »)
    ===================================================== */

    function brancherBadges(){

        if(!window.ChessProgres || !ChessProgres.ajouterBadges) return;

        ChessProgres.ajouterBadges([
            { id: "finale-1", icone: "r", fr: ["Technicien", "Réussir une finale"], en: ["Technician", "Succeed in an endgame"], test: c => c.finales >= 1 },
            { id: "finales-toutes", icone: "k", fr: ["Finaliste", "Réussir les sept finales"], en: ["Endgame expert", "Succeed in all seven endgames"], test: c => c.finales >= FINALES.length },
            { id: "finales-parfait", icone: "q", fr: ["Précision", "Trois étoiles sur toutes les finales"], en: ["Precision", "Three stars on every endgame"], test: c => c.finalesParfaites >= FINALES.length },
            { id: "repertoire-1", icone: "b", fr: ["Théoricien", "Jouer une ligne sans faute"], en: ["Theorist", "Play a line without a mistake"], test: c => c.lignesReussies >= 1 },
            { id: "repertoire-3", icone: "n", fr: ["Répertoire solide", "Maîtriser 3 lignes d'ouverture"], en: ["Solid repertoire", "Master 3 opening lines"], test: c => c.lignesMaitrisees >= 3 }
        ], () => {
            const f = scoresFinales();
            const r = etatsLignes();
            return {
                finales: FINALES.filter(x => (f[x.id] || {}).etoiles).length,
                finalesParfaites: FINALES.filter(x => (f[x.id] || {}).etoiles === 3).length,
                lignesReussies: LIGNES.filter(x => (r[x.id] || {}).reussites).length,
                lignesMaitrisees: LIGNES.filter(x => ((r[x.id] || {}).boite || 0) >= INTERVALLES.length).length
            };
        });

    }

    function init(){
        initFinales();
        initRepertoire();
        brancherBadges();
    }

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

    window.ChessEntrainement = { construire, peindre, gererClic, materielInsuffisant, proposerLigne, ajouterLignePerso, expliquerCoup, PLANS, lireCoupsTexte, FINALES, LIGNES, fin, rep, ouvrirFinale, ouvrirLigne, preparerLigne, chercher };

})();
