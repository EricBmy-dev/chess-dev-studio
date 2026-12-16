/* =====================================================
   CHESS.DEV STUDIO — JEU
   1. Partie contre l'ordinateur (Stockfish, 5 niveaux)
   2. Puzzle Rush (mats en 1 contre la montre)
   3. Échiquiers au clavier (flèches, annonces des coups)

   Dépend du moteur de règles de script.js :
   parserFEN, exporterFEN, genererCoupsLegaux, appliquerCoup,
   estEnEchec, coupVersSAN, coupUCIVersObjet, htmlPiece,
   ouvrirSelecteurPromotion, chargerPGNDansAnalyse, PUZZLES_MAT1.
===================================================== */

"use strict";

(function(){

    if(typeof parserFEN !== "function") return;

    /* -------- Traductions des textes statiques -------- */

    if(typeof traductionsEN !== "undefined"){

        Object.assign(traductionsEN, {
            "v8-tool-partie": "Game",
            "v8-bento-partie-title": "Vs computer",
            "v8-bento-partie": "A real game against Stockfish, from beginner to master level.",
            "v8-bento-rush": "As many mates as you can in 3 minutes. Three mistakes and you're out.",
            "v8-partie-title": "Play the computer",
            "v8-partie-intro": "Pick a level and a colour, then play a full game against Stockfish. The game is saved on this device.",
            "v8-partie-niveau": "Level",
            "v8-partie-couleur": "You play",
            "v8-partie-blancs": "White",
            "v8-partie-noirs": "Black",
            "v8-partie-hasard": "Random",
            "v8-partie-nouvelle": "New game",
            "v8-partie-annuler": "Undo move",
            "v8-partie-abandon": "Resign",
            "v8-partie-analyser": "Analyse the game",
            "v8-partie-board": "Game board",
            "v8-partie-coups": "Moves played",
            "v8-rush-intro": "Three minutes to find as many mates in one as you can. Three mistakes and the run is over.",
            "v8-rush-board": "Rush board",
            "v8-rush-temps": "Time",
            "v8-rush-score": "Score",
            "v8-rush-record": "Best",
            "v8-rush-demarrer": "Start the Rush",
            "v8-rush-arreter": "Stop"
        });

    }

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const $ = (sel, root = document) => root.querySelector(sel);

    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const estMat = etat => estEnEchec(etat, etat.turn) && genererCoupsLegaux(etat).length === 0;

    const versUCI = c => c.from + c.to + (c.promotion ? c.promotion.toLowerCase() : "");

    function lire(cle, defaut){

        try{ const v = JSON.parse(localStorage.getItem(cle)); return v === null ? defaut : v; }
        catch(e){ return defaut; }

    }

    function ecrire(cle, valeur){

        try{ localStorage.setItem(cle, JSON.stringify(valeur)); }catch(e){ /* stockage plein ou bloqué */ }

    }

    /* =====================================================
       ÉCHIQUIER GÉNÉRIQUE
    ===================================================== */

    function construire(plateau, surClic){

        plateau.innerHTML = "";

        const fichiers = "abcdefgh";

        for(let r = 8; r >= 1; r--){

            for(let f = 0; f < 8; f++){

                const sq = fichiers[f] + r;
                const c = document.createElement("div");

                c.className = "echiquier-case " + ((f + r) % 2 === 0 ? "claire" : "sombre");
                c.dataset.square = sq;
                c.tabIndex = 0;
                c.setAttribute("role", "button");
                c.setAttribute("aria-label", sq);

                c.addEventListener("click", () => surClic(sq));
                c.addEventListener("keydown", e => {
                    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); surClic(sq); }
                });

                plateau.appendChild(c);

            }

        }

    }

    function peindre(plateau, etat, { sel = null, coups = [], dernier = null } = {}){

        $$(".echiquier-case", plateau).forEach(c => {

            const sq = c.dataset.square;
            const p = etat.board[sq];

            c.classList.remove("case-selectionnee", "coup-possible", "coup-capture", "derniere-de", "derniere-a", "case-echec");
            c.innerHTML = p ? htmlPiece(p) : "";

            if(sel === sq) c.classList.add("case-selectionnee");

            if(dernier){
                if(dernier.from === sq) c.classList.add("derniere-de");
                if(dernier.to === sq) c.classList.add("derniere-a");
            }

            const coup = coups.find(m => m.to === sq);

            if(coup){
                c.classList.add("coup-possible");
                if(coup.capture) c.classList.add("coup-capture");
            }

            if(p && p[1] === "K" && p[0] === etat.turn && estEnEchec(etat, etat.turn)) c.classList.add("case-echec");

        });

    }

    /* =====================================================
       1. PARTIE CONTRE L'ORDINATEUR
    ===================================================== */

    const NIVEAUX = {
        1: { skill: 0,  depth: 1,  hasard: 0.45, nom: ["Débutant", "Beginner"] },
        2: { skill: 2,  depth: 2,  hasard: 0.15, nom: ["Facile", "Easy"] },
        3: { skill: 6,  depth: 5,  hasard: 0,    nom: ["Intermédiaire", "Intermediate"] },
        4: { skill: 12, depth: 9,  hasard: 0,    nom: ["Fort", "Strong"] },
        5: { skill: 20, movetime: 1200, hasard: 0, nom: ["Maître", "Master"] }
    };

    const TXT = {
        fr: {
            aVous: "À vous de jouer",
            ordi: "L'ordinateur réfléchit…",
            chargement: "Chargement du moteur (la première fois seulement)…",
            echec: "Échec !",
            choix: "Cliquez une de vos pièces, puis sa case d'arrivée.",
            niveau: (n, nom) => `Niveau ${n} · ${nom}`,
            prochaine: "La couleur s'appliquera à la prochaine partie.",
            mat: g => g ? "Échec et mat : vous avez gagné !" : "Échec et mat : l'ordinateur gagne.",
            pat: "Pat : partie nulle.",
            regle50: "Nulle : 50 coups sans prise ni coup de pion.",
            repetition: "Nulle par triple répétition.",
            materiel: "Nulle : matériel insuffisant pour mater.",
            abandon: "Vous avez abandonné.",
            fini: "Partie terminée",
            gagne: "Victoire",
            perdu: "Défaite",
            nulle: "Partie nulle",
            secours: "Moteur indisponible : l'ordinateur joue en mode simplifié."
        },
        en: {
            aVous: "Your move",
            ordi: "The computer is thinking…",
            chargement: "Loading the engine (first time only)…",
            echec: "Check!",
            choix: "Click one of your pieces, then its destination square.",
            niveau: (n, nom) => `Level ${n} · ${nom}`,
            prochaine: "The colour will apply to the next game.",
            mat: g => g ? "Checkmate: you win!" : "Checkmate: the computer wins.",
            pat: "Stalemate: it's a draw.",
            regle50: "Draw: 50 moves without a capture or pawn move.",
            repetition: "Draw by threefold repetition.",
            materiel: "Draw: not enough material to mate.",
            abandon: "You resigned.",
            fini: "Game over",
            gagne: "You won",
            perdu: "You lost",
            nulle: "Draw",
            secours: "Engine unavailable: the computer plays in simple mode."
        }
    };

    const T = () => TXT[en() ? "en" : "fr"];

    const CLE_PARTIE = "chessdev-partie";

    const DEPART = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    const partie = {
        positions: [],      // [{ etat, coup, san }]
        joueur: "w",
        couleurChoisie: "w",
        niveau: 3,
        fin: null,          // { type, gagnant }
        sel: null,
        coups: [],
        reflexion: false,
        gen: 0,             // invalide les réponses du moteur devenues obsolètes
        message: ""
    };

    /* -------- Moteur Stockfish (worker dédié à la partie) -------- */

    const moteur = { w: null, pret: null, req: null, file: null, secours: false };

    function moteurDemarrer(){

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

                if(!fini && ligne.includes("readyok")){ fini = true; resolve(moteur.w); return; }

                if(ligne.startsWith("bestmove")){

                    const req = moteur.req;
                    moteur.req = null;

                    if(req) req.resolve(req.annule ? null : ligne.split(/\s+/)[1]);

                    if(moteur.file){ const f = moteur.file; moteur.file = null; lancer(f); }

                }

            });

            moteur.w.postMessage("uci");

            // Premier chargement : le fichier WebAssembly pèse plusieurs Mo
            setTimeout(() => echouer(new Error("timeout")), 25000);

        });

        return moteur.pret;

    }

    function lancer(req){

        moteur.req = req;

        const n = NIVEAUX[req.niveau];

        moteur.w.postMessage("setoption name Skill Level value " + n.skill);
        moteur.w.postMessage("position fen " + req.fen);
        moteur.w.postMessage(n.movetime ? "go movetime " + n.movetime : "go depth " + n.depth);

    }

    function moteurCoup(fen, niveau){

        return moteurDemarrer().then(() => new Promise(resolve => {

            const req = { fen, niveau, resolve, annule: false };

            if(moteur.req){

                // Une recherche tourne encore : on l'arrête et on passe après elle
                moteur.req.annule = true;
                if(moteur.file) moteur.file.resolve(null);
                moteur.file = req;
                moteur.w.postMessage("stop");

            }else{

                lancer(req);

            }

        }));

    }

    function moteurAnnuler(){

        if(moteur.file){ moteur.file.resolve(null); moteur.file = null; }

        if(moteur.req && moteur.w){ moteur.req.annule = true; moteur.w.postMessage("stop"); }

    }

    /* -------- Moteur de secours (si Stockfish ne se charge pas) -------- */

    const VALEURS = { P: 1, N: 3, B: 3.2, R: 5, Q: 9, K: 0 };

    function materiel(etat, couleur){

        let s = 0;

        for(const sq in etat.board){
            const p = etat.board[sq];
            s += (p[0] === couleur ? 1 : -1) * VALEURS[p[1]];
        }

        return s;

    }

    function coupSecours(etat){

        const coups = genererCoupsLegaux(etat);
        const moi = etat.turn;
        let meilleur = coups[0], score = -Infinity;

        for(const c of coups){

            const apres = appliquerCoup(etat, c);
            const reponses = genererCoupsLegaux(apres);
            let pire;

            if(!reponses.length) pire = estEnEchec(apres, apres.turn) ? 1000 : 0;
            else pire = Math.min(...reponses.map(r => materiel(appliquerCoup(apres, r), moi)));

            const s = pire + Math.random() * 0.3;

            if(s > score){ score = s; meilleur = c; }

        }

        return meilleur;

    }

    /* -------- Fin de partie -------- */

    function cleRepetition(etat){ return exporterFEN(etat).split(" ").slice(0, 4).join(" "); }

    function materielInsuffisant(etat){

        const pieces = Object.entries(etat.board).filter(([, p]) => p[1] !== "K");

        if(pieces.length === 0) return true;

        if(pieces.length === 1 && "NB".includes(pieces[0][1][1])) return true;

        // Uniquement des fous, tous sur des cases de même couleur
        if(pieces.every(([, p]) => p[1] === "B")){
            const teintes = new Set(pieces.map(([sq]) => ("abcdefgh".indexOf(sq[0]) + Number(sq[1])) % 2));
            return teintes.size === 1;
        }

        return false;

    }

    function detecterFin(){

        const etat = partie.positions[partie.positions.length - 1].etat;

        if(genererCoupsLegaux(etat).length === 0){

            return estEnEchec(etat, etat.turn)
                ? { type: "mat", gagnant: etat.turn === "w" ? "b" : "w" }
                : { type: "pat", gagnant: null };

        }

        if(etat.halfmove >= 100) return { type: "regle50", gagnant: null };

        const cle = cleRepetition(etat);

        if(partie.positions.filter(p => cleRepetition(p.etat) === cle).length >= 3) return { type: "repetition", gagnant: null };

        if(materielInsuffisant(etat)) return { type: "materiel", gagnant: null };

        return null;

    }

    /* -------- Sauvegarde -------- */

    function sauver(){

        ecrire(CLE_PARTIE, {
            coups: partie.positions.slice(1).map(p => versUCI(p.coup)),
            joueur: partie.joueur,
            couleur: partie.couleurChoisie,
            niveau: partie.niveau,
            fin: partie.fin
        });

    }

    function restaurer(){

        const s = lire(CLE_PARTIE, null);

        partie.positions = [{ etat: parserFEN(DEPART), coup: null, san: null }];

        if(!s) return false;

        partie.joueur = s.joueur === "b" ? "b" : "w";
        partie.couleurChoisie = ["w", "b", "x"].includes(s.couleur) ? s.couleur : partie.joueur;
        partie.niveau = NIVEAUX[s.niveau] ? s.niveau : 3;
        partie.fin = s.fin || null;

        for(const uci of (s.coups || [])){

            const etat = partie.positions[partie.positions.length - 1].etat;
            const coup = coupUCIVersObjet(etat, uci);

            if(!coup) break;

            partie.positions.push({ etat: appliquerCoup(etat, coup), coup, san: null });

        }

        return true;

    }

    /* -------- Déroulement -------- */

    const etatCourant = () => partie.positions[partie.positions.length - 1].etat;

    function nouvellePartie(){

        partie.gen++;
        moteurAnnuler();

        partie.joueur = partie.couleurChoisie === "x" ? (Math.random() < 0.5 ? "w" : "b") : partie.couleurChoisie;
        partie.positions = [{ etat: parserFEN(DEPART), coup: null, san: null }];
        partie.fin = null;
        partie.sel = null;
        partie.coups = [];
        partie.reflexion = false;
        partie.message = "";

        sauver();
        rendrePartie();

        if(etatCourant().turn !== partie.joueur) tourOrdi();

    }

    function jouerPartie(coup){

        const etat = etatCourant();

        partie.positions.push({ etat: appliquerCoup(etat, coup), coup, san: null });
        partie.sel = null;
        partie.coups = [];
        partie.fin = detecterFin();

        sauver();
        rendrePartie();

        if(!partie.fin && etatCourant().turn !== partie.joueur) tourOrdi();

    }

    function tourOrdi(){

        const gen = ++partie.gen;
        const etat = etatCourant();
        const niveau = partie.niveau;
        const debut = Date.now();

        partie.reflexion = true;
        partie.message = "";
        rendrePartie();

        // Si le moteur n'est pas encore chargé, on le signale
        const indice = setTimeout(() => {
            if(gen === partie.gen && partie.reflexion){ partie.message = T().chargement; rendrePartie(); }
        }, 900);

        const coupsLegaux = genererCoupsLegaux(etat);

        let promesse;

        if(Math.random() < NIVEAUX[niveau].hasard){

            promesse = Promise.resolve(coupsLegaux[Math.floor(Math.random() * coupsLegaux.length)]);

        }else{

            promesse = moteurCoup(exporterFEN(etat), niveau)
                .then(uci => uci === null ? null : (coupUCIVersObjet(etat, uci) || coupSecours(etat)))
                .catch(() => { moteur.secours = true; return coupSecours(etat); });

        }

        promesse.then(coup => {

            clearTimeout(indice);

            if(gen !== partie.gen || !coup) return;

            // Un petit temps de « réflexion » minimum, plus naturel
            const attente = Math.max(0, 450 - (Date.now() - debut));

            setTimeout(() => {

                if(gen !== partie.gen) return;

                partie.reflexion = false;
                partie.message = moteur.secours ? T().secours : "";
                jouerPartie(coup);

            }, attente);

        });

    }

    function clicPartie(sq){

        if(partie.fin || partie.reflexion) return;

        const etat = etatCourant();

        if(etat.turn !== partie.joueur) return;

        const p = etat.board[sq];
        const candidats = partie.coups.filter(m => m.to === sq);

        if(partie.sel && candidats.length){

            if(candidats.length > 1 && candidats.some(c => c.promotion)){

                ouvrirSelecteurPromotion("partie", lettre => {
                    const choix = candidats.find(c => c.promotion === lettre) || candidats[0];
                    jouerPartie(choix);
                });

                return;

            }

            jouerPartie(candidats[0]);
            return;

        }

        if(p && p[0] === etat.turn){

            if(partie.sel === sq){ partie.sel = null; partie.coups = []; }
            else{
                partie.sel = sq;
                partie.coups = genererCoupsLegaux(etat).filter(m => m.from === sq);
            }

        }else{

            partie.sel = null;
            partie.coups = [];

        }

        peindrePartie();

    }

    function annulerCoup(){

        if(partie.positions.length < 2) return;

        partie.gen++;
        moteurAnnuler();
        partie.reflexion = false;
        partie.fin = null;
        partie.sel = null;
        partie.coups = [];
        partie.message = "";

        partie.positions.pop();

        while(partie.positions.length > 1 && etatCourant().turn !== partie.joueur) partie.positions.pop();

        sauver();
        rendrePartie();

        if(etatCourant().turn !== partie.joueur) tourOrdi();

    }

    function abandonner(){

        if(partie.fin || partie.positions.length < 2) return;

        partie.gen++;
        moteurAnnuler();
        partie.reflexion = false;
        partie.fin = { type: "abandon", gagnant: partie.joueur === "w" ? "b" : "w" };

        sauver();
        rendrePartie();

    }

    function analyserPartie(){

        // PGN en notation anglaise, celle que lit le module d'analyse
        let etat = parserFEN(DEPART);
        const morceaux = [];

        partie.positions.slice(1).forEach((p, i) => {
            if(i % 2 === 0) morceaux.push((i / 2 + 1) + ".");
            morceaux.push(coupVersSAN(etat, p.coup, true));
            etat = p.etat;
        });

        location.hash = "#/jouer/analyse";

        if(morceaux.length && typeof chargerPGNDansAnalyse === "function"){
            setTimeout(() => chargerPGNDansAnalyse(morceaux.join(" ")), 0);
        }

    }

    /* -------- Affichage -------- */

    function peindrePartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        const dernier = partie.positions[partie.positions.length - 1].coup;

        peindre(plateau, etatCourant(), { sel: partie.sel, coups: partie.coups, dernier });

    }

    function texteFin(){

        const f = partie.fin, t = T();

        if(f.type === "mat") return t.mat(f.gagnant === partie.joueur);

        return t[f.type] || t.fini;

    }

    function rendrePartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        const t = T();
        const etat = etatCourant();

        plateau.classList.toggle("retourne", partie.joueur === "b");
        plateau.classList.toggle("is-thinking", partie.reflexion);

        peindrePartie();

        // Carte « tour »
        const titre = $("#partie-tour");
        const msg = $("#partie-message");
        const piece = $("#partie-tour-piece");

        if(piece){
            piece.classList.toggle("piece-blanche", etat.turn === "w");
            piece.classList.toggle("piece-noire", etat.turn === "b");
        }

        if(partie.fin){

            const g = partie.fin.gagnant;
            titre.textContent = g === null ? t.nulle : (g === partie.joueur ? t.gagne : t.perdu);
            msg.textContent = texteFin();

        }else if(partie.reflexion){

            titre.textContent = t.ordi;
            msg.textContent = partie.message;

        }else{

            titre.textContent = t.aVous;
            msg.textContent = estEnEchec(etat, etat.turn) ? t.echec : (partie.message || t.choix);

        }

        const carte = titre.closest(".turn-card");
        if(carte){
            carte.classList.toggle("is-win", !!partie.fin && partie.fin.gagnant === partie.joueur);
            carte.classList.toggle("is-loss", !!partie.fin && partie.fin.gagnant && partie.fin.gagnant !== partie.joueur);
        }

        // Réglages
        $$(".partie-niveaux [data-niveau]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.niveau) === partie.niveau)));
        $$(".partie-couleurs [data-couleur]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.couleur === partie.couleurChoisie)));

        const nom = $("#partie-niveau-nom");
        if(nom) nom.textContent = t.niveau(partie.niveau, NIVEAUX[partie.niveau].nom[en() ? 1 : 0]);

        // Liste des coups
        const liste = $("#partie-coups");

        if(liste){

            let e = parserFEN(DEPART);
            let html = "";

            partie.positions.slice(1).forEach((p, i) => {

                const san = coupVersSAN(e, p.coup, en());
                const dernier = i === partie.positions.length - 2 ? ' class="is-last"' : "";

                if(i % 2 === 0) html += `<li><span class="partie-num">${i / 2 + 1}.</span>`;
                html += ` <span${dernier}>${san}</span>`;
                if(i % 2 === 1) html += "</li>";

                e = p.etat;

            });

            if(partie.positions.length % 2 === 0) html += "</li>";

            liste.innerHTML = html;
            liste.hidden = partie.positions.length < 2;
            liste.scrollTop = liste.scrollHeight;

        }

        const set = (id, off) => { const b = $(id); if(b) b.disabled = off; };

        set("#partie-annuler", partie.positions.length < 2);
        set("#partie-abandon", !!partie.fin || partie.positions.length < 2);
        set("#partie-analyser", partie.positions.length < 2);

    }

    function initPartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        construire(plateau, clicPartie);

        restaurer();

        partie.fin = partie.fin || (partie.positions.length > 1 ? detecterFin() : null);

        $$(".partie-niveaux [data-niveau]").forEach(b => b.addEventListener("click", () => {
            partie.niveau = Number(b.dataset.niveau);
            sauver();
            rendrePartie();
        }));

        $$(".partie-couleurs [data-couleur]").forEach(b => b.addEventListener("click", () => {
            partie.couleurChoisie = b.dataset.couleur;
            // Partie pas commencée : on change tout de suite
            if(partie.positions.length < 2 || partie.fin){ nouvellePartie(); return; }
            partie.message = T().prochaine;
            sauver();
            rendrePartie();
        }));

        const on = (id, fn) => { const b = $(id); if(b) b.addEventListener("click", fn); };

        on("#partie-nouvelle", nouvellePartie);
        on("#partie-annuler", annulerCoup);
        on("#partie-abandon", abandonner);
        on("#partie-analyser", analyserPartie);

        rendrePartie();

        // Partie restaurée où c'est à l'ordinateur de jouer
        if(!partie.fin && etatCourant().turn !== partie.joueur) tourOrdi();

    }

    /* =====================================================
       2. PUZZLE RUSH
    ===================================================== */

    const RUSH_DUREE = 180000;

    const RUSH_VIES = 3;

    const CLE_RECORD = "chessdev-rush-record";

    const RUSH_TXT = {
        fr: {
            pret: "Les blancs (ou les noirs) jouent et matent en un coup. Prêt ?",
            go: "Trouvez le mat !",
            bien: "Mat ! +1",
            rate: "Raté… Puzzle suivant.",
            finTemps: s => `Temps écoulé ! Score : ${s}.`,
            finErreurs: s => `Trois erreurs : la série s'arrête. Score : ${s}.`,
            finStop: s => `Rush arrêté. Score : ${s}.`,
            record: " Nouveau record !",
            rejouer: "Rejouer",
            lancer: "Lancer le Rush",
            vies: n => `Erreurs restantes : ${n}`,
            trait: c => c === "w" ? "Les blancs jouent" : "Les noirs jouent"
        },
        en: {
            pret: "White (or Black) to play and mate in one. Ready?",
            go: "Find the mate!",
            bien: "Mate! +1",
            rate: "Missed… Next puzzle.",
            finTemps: s => `Time's up! Score: ${s}.`,
            finErreurs: s => `Three mistakes: the run is over. Score: ${s}.`,
            finStop: s => `Rush stopped. Score: ${s}.`,
            record: " New best!",
            rejouer: "Play again",
            lancer: "Start the Rush",
            vies: n => `Mistakes left: ${n}`,
            trait: c => c === "w" ? "White to play" : "Black to play"
        }
    };

    const RT = () => RUSH_TXT[en() ? "en" : "fr"];

    const rush = {
        actif: false, fin: 0, score: 0, erreurs: 0, liste: [], i: 0,
        etat: null, sel: null, coups: [], dernier: null, bloque: false,
        tick: null, message: "pret", arg: null, record: 0
    };

    // Symétrie couleur : les noirs matent dans la position miroir
    function miroirFEN(fen){

        const [placement, trait, roques, ep, d, c] = fen.trim().split(/\s+/);
        const inverse = s => s.replace(/[a-z]/gi, ch => ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase());

        const pl = inverse(placement.split("/").reverse().join("/"));
        const r = !roques || roques === "-" ? "-" : inverse(roques).split("").sort().join("");
        const e = !ep || ep === "-" ? "-" : ep[0] + (9 - Number(ep[1]));

        return [pl, trait === "w" ? "b" : "w", r, e, d || "0", c || "1"].join(" ");

    }

    function melanger(t){

        for(let i = t.length - 1; i > 0; i--){
            const j = Math.floor(Math.random() * (i + 1));
            [t[i], t[j]] = [t[j], t[i]];
        }

        return t;

    }

    function rushDemarrer(){

        const base = (typeof PUZZLES_MAT1 !== "undefined" ? PUZZLES_MAT1 : []).map(p => p.fen);

        rush.liste = melanger(base.concat(base.map(miroirFEN)));
        rush.i = 0;
        rush.score = 0;
        rush.erreurs = 0;
        rush.actif = true;
        rush.bloque = false;
        rush.fin = Date.now() + RUSH_DUREE;
        rush.message = "go";
        rush.arg = null;

        clearInterval(rush.tick);
        rush.tick = setInterval(rushTick, 200);

        rushSuivant();
        rushTick();

        const plateau = $("#rush-plateau");
        const premiere = plateau && plateau.querySelector('.echiquier-case[tabindex="0"]');
        if(premiere && document.activeElement && document.activeElement.id === "rush-demarrer") premiere.focus();

    }

    function rushSuivant(){

        if(!rush.liste.length) return;

        // On reboucle (avec un nouveau mélange) si toute la liste a été vue
        if(rush.i >= rush.liste.length){ melanger(rush.liste); rush.i = 0; }

        rush.etat = parserFEN(rush.liste[rush.i++]);
        rush.sel = null;
        rush.coups = [];
        rush.dernier = null;
        rush.bloque = false;

        rendreRush();

    }

    function rushTick(){

        if(!rush.actif) return;

        const reste = rush.fin - Date.now();

        if(reste <= 0){ rushTerminer("finTemps"); return; }

        afficherTemps(reste);

    }

    function afficherTemps(ms){

        const el = $("#rush-temps");

        if(!el) return;

        const s = Math.ceil(ms / 1000);

        el.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
        el.closest(".rush-stat").classList.toggle("is-urgent", rush.actif && s <= 10);

    }

    function rushTerminer(raison){

        if(!rush.actif) return;

        rush.actif = false;
        clearInterval(rush.tick);

        const nouveau = rush.score > rush.record;

        if(nouveau){ rush.record = rush.score; ecrire(CLE_RECORD, rush.record); }

        rush.message = raison;
        rush.arg = { score: rush.score, record: nouveau && rush.score > 0 };

        afficherTemps(raison === "finTemps" ? 0 : Math.max(0, rush.fin - Date.now()));
        rendreRush();

        const btn = $("#rush-demarrer");
        if(btn && raison !== "finStop") btn.focus({ preventScroll: true });

    }

    function clicRush(sq){

        if(!rush.actif || rush.bloque) return;

        const etat = rush.etat;
        const p = etat.board[sq];
        const candidats = rush.coups.filter(m => m.to === sq);

        if(rush.sel && candidats.length){

            const coup = candidats.find(m => !m.promotion || m.promotion === "Q") || candidats[0];
            const apres = appliquerCoup(etat, coup);
            const ok = estMat(apres);

            rush.etat = apres;
            rush.dernier = coup;
            rush.sel = null;
            rush.coups = [];
            rush.bloque = true;

            const plateau = $("#rush-plateau");

            if(ok){ rush.score++; rush.message = "bien"; }
            else{ rush.erreurs++; rush.message = "rate"; }

            rendreRush();

            if(plateau){
                plateau.classList.remove("flash-ok", "flash-ko");
                void plateau.offsetWidth;
                plateau.classList.add(ok ? "flash-ok" : "flash-ko");
            }

            if(rush.erreurs >= RUSH_VIES){ setTimeout(() => rushTerminer("finErreurs"), 500); return; }

            setTimeout(() => { if(rush.actif){ rush.message = "go"; rushSuivant(); } }, ok ? 450 : 800);

            return;

        }

        if(p && p[0] === etat.turn){

            if(rush.sel === sq){ rush.sel = null; rush.coups = []; }
            else{
                rush.sel = sq;
                rush.coups = genererCoupsLegaux(etat).filter(m => m.from === sq);
            }

        }else{

            rush.sel = null;
            rush.coups = [];

        }

        peindre($("#rush-plateau"), rush.etat, { sel: rush.sel, coups: rush.coups, dernier: rush.dernier });

    }

    function rendreRush(){

        const plateau = $("#rush-plateau");

        if(!plateau) return;

        const t = RT();
        const etat = rush.etat || parserFEN(DEPART);

        plateau.classList.toggle("retourne", rush.actif && etat.turn === "b");
        plateau.classList.toggle("is-idle", !rush.actif);

        peindre(plateau, etat, { sel: rush.sel, coups: rush.coups, dernier: rush.dernier });

        const set = (id, v) => { const el = $(id); if(el) el.textContent = v; };

        set("#rush-score", rush.score);
        set("#rush-record", rush.record);

        const msg = $("#rush-message");

        if(msg){

            const m = t[rush.message];
            let texte;

            if(typeof m === "function"){
                texte = m(rush.arg ? rush.arg.score : rush.score) + (rush.arg && rush.arg.record ? t.record : "");
            }else{
                texte = m || "";
            }

            if(rush.actif && rush.message === "go") texte = t.trait(etat.turn) + " · " + texte;

            msg.textContent = texte;
            msg.className = "puzzle-message" + (rush.message === "bien" ? " succes" : rush.message === "rate" ? " erreur" : "");

        }

        const vies = $("#rush-vies");

        if(vies){
            const restantes = RUSH_VIES - rush.erreurs;
            $$("i", vies).forEach((v, k) => v.classList.toggle("is-lost", k >= restantes));
            vies.setAttribute("aria-label", t.vies(restantes));
        }

        const demarrer = $("#rush-demarrer");
        const arreter = $("#rush-arreter");

        if(demarrer){
            demarrer.hidden = rush.actif;
            demarrer.textContent = rush.message === "pret" ? t.lancer : t.rejouer;
        }

        if(arreter) arreter.hidden = !rush.actif;

    }

    function initRush(){

        const plateau = $("#rush-plateau");

        if(!plateau) return;

        construire(plateau, clicRush);

        rush.record = Number(lire(CLE_RECORD, 0)) || 0;

        const demarrer = $("#rush-demarrer");
        const arreter = $("#rush-arreter");

        if(demarrer) demarrer.addEventListener("click", rushDemarrer);
        if(arreter) arreter.addEventListener("click", () => rushTerminer("finStop"));

        // Quitter l'outil arrête la série (le chrono ne tourne pas en arrière-plan)
        window.addEventListener("hashchange", () => {
            if(rush.actif && !location.hash.startsWith("#/jouer/rush")) rushTerminer("finStop");
        });

        afficherTemps(RUSH_DUREE);
        rendreRush();

    }

    /* =====================================================
       3. ÉCHIQUIERS AU CLAVIER
       Une seule case dans l'ordre de tabulation ; les flèches
       déplacent le focus ; chaque case annonce son contenu ;
       les coups joués sont lus par les lecteurs d'écran.
    ===================================================== */

    const ETATS_CASE = {
        fr: { vide: "vide", sel: "sélectionnée", possible: "coup possible", prise: "prise possible", dernier: "dernier coup", vers: "vers", echec: "échec" },
        en: { vide: "empty", sel: "selected", possible: "legal move", prise: "capture", dernier: "last move", vers: "to", echec: "check" }
    };

    let annonceur = null;

    function annoncer(texte){

        if(!annonceur){

            annonceur = document.createElement("div");
            annonceur.className = "sr-only";
            annonceur.setAttribute("aria-live", "polite");
            annonceur.setAttribute("aria-atomic", "true");
            document.body.appendChild(annonceur);

        }

        annonceur.textContent = "";
        setTimeout(() => { annonceur.textContent = texte; }, 30);

    }

    function libellePiece(c){

        const svg = c.querySelector("svg.piece");

        return svg ? svg.getAttribute("aria-label") : "";

    }

    function etiqueter(plateau){

        const L = ETATS_CASE[en() ? "en" : "fr"];

        $$(".echiquier-case", plateau).forEach(c => {

            const morceaux = [c.dataset.square, libellePiece(c) || L.vide];

            if(c.classList.contains("case-selectionnee")) morceaux.push(L.sel);
            if(c.classList.contains("coup-capture")) morceaux.push(L.prise);
            else if(c.classList.contains("coup-possible")) morceaux.push(L.possible);
            if(c.classList.contains("case-echec")) morceaux.push(L.echec);

            c.setAttribute("aria-label", morceaux.join(", "));

        });

    }

    function signatureCoup(plateau){

        const de = plateau.querySelector(".derniere-de");
        const a = plateau.querySelector(".derniere-a");

        if(!de || !a) return "";

        return de.dataset.square + "-" + a.dataset.square + "-" + libellePiece(a);

    }

    function rendreAccessible(plateau){

        if(plateau.dataset.clavier) return;

        plateau.dataset.clavier = "1";

        let derniere = signatureCoup(plateau);

        const rovingInit = () => {

            const cases = $$(".echiquier-case", plateau);

            if(cases.length !== 64) return;

            if(cases.some(c => c.dataset.roving)) return;

            cases.forEach(c => { c.tabIndex = -1; c.dataset.roving = "1"; });

            // Case de départ : e2 (le centre côté joueur)
            const depart = plateau.querySelector('[data-square="e2"]') || cases[0];
            depart.tabIndex = 0;

        };

        const maj = () => {

            rovingInit();
            etiqueter(plateau);

            const sig = signatureCoup(plateau);

            if(sig && sig !== derniere && plateau.offsetParent !== null){

                const L = ETATS_CASE[en() ? "en" : "fr"];
                const [de, a] = sig.split("-");
                const piece = libellePiece(plateau.querySelector(".derniere-a"));
                const echec = plateau.querySelector(".case-echec") ? ", " + L.echec : "";

                annoncer(`${piece} ${de} ${L.vers} ${a}${echec}`);

            }

            derniere = sig;

        };

        let prevu = false;

        const observer = new MutationObserver(() => {
            if(prevu) return;
            prevu = true;
            requestAnimationFrame(() => { prevu = false; maj(); });
        });

        observer.observe(plateau, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

        plateau.addEventListener("focusin", e => {

            const c = e.target.closest(".echiquier-case");

            if(!c || !c.dataset.roving) return;

            $$(".echiquier-case", plateau).forEach(x => { x.tabIndex = x === c ? 0 : -1; });

        });

        plateau.addEventListener("keydown", e => {

            const c = e.target.closest(".echiquier-case");

            if(!c) return;

            const sens = plateau.classList.contains("retourne") ? -1 : 1;
            let df = 0, dr = 0;

            switch(e.key){
                case "ArrowLeft":  df = -sens; break;
                case "ArrowRight": df = sens;  break;
                case "ArrowUp":    dr = sens;  break;
                case "ArrowDown":  dr = -sens; break;
                case "Home":       df = -8 * sens; break;
                case "End":        df = 8 * sens;  break;
                default: return;
            }

            e.preventDefault();

            const f = Math.min(7, Math.max(0, "abcdefgh".indexOf(c.dataset.square[0]) + df));
            const r = Math.min(8, Math.max(1, Number(c.dataset.square[1]) + dr));
            const cible = plateau.querySelector(`[data-square="${"abcdefgh"[f]}${r}"]`);

            if(cible) cible.focus();

        });

        maj();

    }

    function initClavier(){

        const brancher = () => $$(".echiquier-plateau.jouable").forEach(rendreAccessible);

        brancher();

        // Les libellés suivent la langue
        document.addEventListener("langue:change", () => {
            $$(".echiquier-plateau.jouable").forEach(etiqueter);
        });

    }

    /* -------- Libellés ARIA traduits (data-i18n-aria) -------- */

    function traduireAria(){

        $$("[data-i18n-aria]").forEach(el => {

            if(!el.dataset.ariaFr) el.dataset.ariaFr = el.getAttribute("aria-label") || "";

            const cle = el.dataset.i18nAria;
            const texte = en() && typeof traductionsEN !== "undefined" && traductionsEN[cle] ? traductionsEN[cle] : el.dataset.ariaFr;

            el.setAttribute("aria-label", texte);

        });

    }

    /* =====================================================
       INITIALISATION
    ===================================================== */

    document.addEventListener("DOMContentLoaded", () => {

        initPartie();
        initRush();
        initClavier();
        traduireAria();

        document.addEventListener("langue:change", () => {
            traduireAria();
            rendrePartie();
            rendreRush();
        });

    });

    // Accès pour les tests et le débogage
    window.ChessJeu = { partie, rush, miroirFEN };

})();
