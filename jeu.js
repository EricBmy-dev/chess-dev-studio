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
            "v8-bento-partie-title": "Game",
            "v8-bento-partie": "Against Stockfish, from beginner to master, or two players on one screen.",
            "v8-bento-rush": "As many mates as you can in 3 minutes. Three mistakes and you're out.",
            "v8-partie-title": "Play a game",
            "v8-partie-intro": "Take on Stockfish, from beginner to master level, or play two players on the same screen. Clock, hints and PGN export included; the game is saved on this device.",
            "v9-partie-adversaire": "Opponent",
            "v9-partie-ordi": "Computer",
            "v9-partie-deux": "Two players, one screen",
            "v9-partie-pendule": "Clock",
            "v9-partie-sans": "None",
            "v9-partie-blancs": "White",
            "v9-partie-noirs": "Black",
            "v9-partie-indice": "Hint",
            "v9-partie-pgn-copier": "Copy PGN",
            "v9-partie-pgn-telecharger": "Download PGN",
            "v9-partie-ouverture": "Opening",
            "v10-partie-revoir": "Review the game",
            "v10-tool-stats": "My stats",
            "v10-installer": "Install the app",
            "v10-installer-texte": "Install the app (works offline)",
            "v10-ch-parcours": "Path",
            "v10-parcours-title": "Beginner path",
            "v10-parcours-intro": "Fifteen two-minute lessons, from the board to tactics (fork, pin, skewer…). Each ends with an exercise on the board or a question. Your progress is saved on this device.",
            "v10-parcours-board": "Lesson board",
            "v10-puzzle-difficulte": "Difficulty",
            "v10-puzzle-tous": "All",
            "v10-puzzle-facile": "Easy",
            "v10-puzzle-moyen": "Medium",
            "v10-puzzle-difficile": "Hard",
            "v10-puzzle-classement": "Your rating",
            "v10-stats-title": "My stats",
            "v10-stats-intro": "Your streaks, puzzles, quizzes and games at a glance. Everything stays on this device: nothing is sent.",
            "v10-revue-titre": "Game review",
            "v10-revue-quitter": "Back to the game",
            "v10-revue-courbe": "Evaluation graph: up means White is better",
            "v10-revue-debut": "Start",
            "v10-revue-prec": "Previous move",
            "v10-revue-suiv": "Next move",
            "v10-revue-fin": "End",
            "v10-revue-legende-joue": "Move played",
            "v10-revue-legende-moteur": "Stockfish's best move",
            "v9-404-eyebrow": "Illegal move",
            "v9-404-texte": "This page doesn't exist, or no longer does. Don't worry: the game goes on elsewhere.",
            "v9-404-accueil": "Back to home",
            "v8-partie-niveau": "Level",
            "v8-partie-couleur": "You play",
            "v8-partie-blancs": "White",
            "v8-partie-noirs": "Black",
            "v8-partie-hasard": "Random",
            "v8-partie-nouvelle": "New game",
            "v8-partie-annuler": "Undo move",
            "v8-partie-abandon": "Resign",
            "v8-partie-analyser": "Analyze the game",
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

    const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.animations === "off";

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
        5: { skill: 20, movetime: 1200, hasard: 0, nom: ["Maître", "Master"] },
        indice: { skill: 20, depth: 12 },
        revue: { skill: 20, depth: 11 }
    };

    /* -------- Niveau adaptatif : estimation de votre Elo contre les 5 niveaux -------- */

    const CLE_ELO = "chessdev-elo";
    const ELO_NIVEAU = { 1: 600, 2: 900, 3: 1300, 4: 1800, 5: 2300 };

    const lireElo = () => {
        const e = lire(CLE_ELO, null);
        return e && typeof e.elo === "number" ? e : { elo: 1000, parties: 0 };
    };

    // Niveau le plus proche de votre estimation, un cran au-dessus pour progresser
    function niveauAuto(){
        const cible = lireElo().elo + 80;
        return Number(Object.keys(ELO_NIVEAU).sort((a, b) => Math.abs(ELO_NIVEAU[a] - cible) - Math.abs(ELO_NIVEAU[b] - cible))[0]);
    }

    function majElo(niveau, resultat){
        const e = lireElo();
        const attendu = 1 / (1 + Math.pow(10, (ELO_NIVEAU[niveau] - e.elo) / 400));
        const k = e.parties < 10 ? 48 : 24;
        const score = resultat === "g" ? 1 : resultat === "n" ? 0.5 : 0;
        ecrire(CLE_ELO, { elo: Math.max(300, Math.round(e.elo + k * (score - attendu))), parties: e.parties + 1 });
    }

    window.ChessElo = { lire: lireElo, niveauAuto, ELO_NIVEAU };

    const TXT = {
        fr: {
            aVous: "À vous de jouer",
            ordi: "L'ordinateur réfléchit…",
            chargement: "Chargement du moteur (la première fois seulement)…",
            echec: "Échec !",
            choix: "Faites glisser une de vos pièces, ou cliquez-la puis sa case d'arrivée.",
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
            secours: "Moteur indisponible : l'ordinateur joue en mode simplifié.",
            trait: c => c === "w" ? "Aux blancs" : "Aux noirs",
            choixDeux: "Faites glisser une pièce, ou cliquez-la puis sa case d'arrivée.",
            gagnent: c => c === "w" ? "Les blancs gagnent" : "Les noirs gagnent",
            matDeux: c => c === "w" ? "Échec et mat : les blancs gagnent." : "Échec et mat : les noirs gagnent.",
            abandonDeux: c => c === "w" ? "Les blancs abandonnent." : "Les noirs abandonnent.",
            temps: c => c === "w" ? "Temps écoulé pour les blancs." : "Temps écoulé pour les noirs.",
            tempsPerdu: "Temps écoulé : l'ordinateur gagne.",
            tempsGagne: "L'ordinateur n'a plus de temps : vous gagnez !",
            mode: "Le changement s'appliquera à la prochaine partie.",
            indiceCalcul: "Stockfish cherche un indice…",
            indice: san => `Indice : ${san} (flèche verte).`,
            indiceKo: "Indice indisponible pour le moment.",
            pgnCopie: "PGN copié dans le presse-papiers.",
            pgnCopieCourt: "PGN copié ✓",
            pgnKo: "Copie impossible : utilisez « Télécharger le PGN ».",
            vous: "Vous",
            stockfish: n => `Stockfish (niveau ${n})`,
            blancs: "Blancs",
            noirs: "Noirs"
        },
        en: {
            aVous: "Your move",
            ordi: "The computer is thinking…",
            chargement: "Loading the engine (first time only)…",
            echec: "Check!",
            choix: "Drag one of your pieces, or click it then its destination square.",
            niveau: (n, nom) => `Level ${n} · ${nom}`,
            prochaine: "The color will apply to the next game.",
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
            secours: "Engine unavailable: the computer plays in simple mode.",
            trait: c => c === "w" ? "White to move" : "Black to move",
            choixDeux: "Drag a piece, or click it then its destination square.",
            gagnent: c => c === "w" ? "White wins" : "Black wins",
            matDeux: c => c === "w" ? "Checkmate: White wins." : "Checkmate: Black wins.",
            abandonDeux: c => c === "w" ? "White resigns." : "Black resigns.",
            temps: c => c === "w" ? "White ran out of time." : "Black ran out of time.",
            tempsPerdu: "Out of time: the computer wins.",
            tempsGagne: "The computer ran out of time: you win!",
            mode: "The change will apply to the next game.",
            indiceCalcul: "Stockfish is looking for a hint…",
            indice: san => `Hint: ${san} (green arrow).`,
            indiceKo: "No hint available right now.",
            pgnCopie: "PGN copied to the clipboard.",
            pgnCopieCourt: "PGN copied ✓",
            pgnKo: "Couldn't copy: use “Download PGN”.",
            vous: "You",
            stockfish: n => `Stockfish (level ${n})`,
            blancs: "White",
            noirs: "Black"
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
        message: "",
        mode: "ordi",       // "ordi" ou "deux" (deux joueurs, même écran)
        modeChoisi: "ordi",
        cadence: 0,         // minutes par joueur, 0 = sans pendule
        horloge: null,      // { base, w, b, depuis } en millisecondes
        indices: 0,         // indices demandés pendant la partie
        fleche: null,       // { fen, from, to } : indice affiché
        enregistre: false,  // résultat déjà compté dans l'historique
        debut: 0            // horodatage du début de la partie
    };

    // Le camp au trait est-il joué par un humain ?
    const humain = couleur => partie.mode === "deux" || couleur === partie.joueur;

    /* -------- Pendule (à deux ou contre l'ordinateur) -------- */

    const restant = couleur => {
        const h = partie.horloge;
        if(!h) return 0;
        const enCours = h.depuis && !partie.fin && etatCourant().turn === couleur;
        return Math.max(0, h[couleur] - (enCours ? Date.now() - h.depuis : 0));
    };

    function figerHorloge(){
        const h = partie.horloge;
        if(!h || !h.depuis) return;
        const c = etatCourant().turn;
        h[c] = restant(c);
        h.depuis = null;
    }

    function formatTemps(ms){
        const s = Math.ceil(ms / 1000);
        if(s < 10 && ms > 0) return (ms / 1000).toFixed(1);
        return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function peindreHorloge(){

        const bloc = $("#partie-pendules");
        if(!bloc) return;

        bloc.hidden = !partie.horloge;
        if(!partie.horloge) return;

        const trait = etatCourant().turn;

        $$(".partie-pendule", bloc).forEach(el => {
            const c = el.dataset.couleur;
            const ms = restant(c);
            el.querySelector("strong").textContent = formatTemps(ms);
            el.classList.toggle("is-active", !partie.fin && !!partie.horloge.depuis && trait === c);
            el.classList.toggle("is-low", ms < 20000);
        });

    }

    let tic = null, dernierSave = 0;

    function battreHorloge(){

        clearInterval(tic);
        tic = null;

        if(!partie.horloge || partie.fin) return;

        tic = setInterval(() => {

            if(!partie.horloge || partie.fin){ clearInterval(tic); tic = null; return; }

            const c = etatCourant().turn;

            if(partie.horloge.depuis && restant(c) <= 0){
                partie.horloge[c] = 0;
                partie.horloge.depuis = null;
                partie.fin = { type: "temps", gagnant: c === "w" ? "b" : "w", perdant: c };
                // Contre l'ordinateur : sa recherche en cours ne doit plus jouer
                partie.gen++;
                moteurAnnuler();
                partie.reflexion = false;
                Sons.jouer(partie.mode === "ordi" && c === partie.joueur ? "erreur" : "fin");
                partie.sel = null;
                partie.coups = [];
                sauver();
                rendrePartie();
                return;
            }

            peindreHorloge();

            // Sauvegarde régulière : un rechargement garde le temps restant
            if(Date.now() - dernierSave > 2000) sauver();

        }, 200);

    }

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

                if(ligne.startsWith("info") && moteur.req && moteur.req.surInfo && !moteur.req.annule && ligne.includes(" score ")){
                    moteur.req.surInfo(ligne);
                    return;
                }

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

    function moteurCoup(fen, niveau, surInfo = null){

        return moteurDemarrer().then(() => new Promise(resolve => {

            const req = { fen, niveau, resolve, annule: false, surInfo };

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

        enregistrerResultat();

        ecrire(CLE_PARTIE, {
            coups: partie.positions.slice(1).map(p => versUCI(p.coup)),
            joueur: partie.joueur,
            couleur: partie.couleurChoisie,
            niveau: partie.niveau,
            auto: partie.auto,
            fin: partie.fin,
            mode: partie.mode,
            modeChoisi: partie.modeChoisi,
            cadence: partie.cadence,
            horloge: partie.horloge ? { base: partie.horloge.base, w: restant("w"), b: restant("b"), actif: !!partie.horloge.depuis } : null,
            indices: partie.indices,
            enregistre: partie.enregistre,
            debut: partie.debut
        });

        dernierSave = Date.now();

    }

    function restaurer(){

        const s = lire(CLE_PARTIE, null);

        partie.positions = [{ etat: parserFEN(DEPART), coup: null, san: null }];

        if(!s) return false;

        partie.joueur = s.joueur === "b" ? "b" : "w";
        partie.couleurChoisie = ["w", "b", "x"].includes(s.couleur) ? s.couleur : partie.joueur;
        partie.niveau = NIVEAUX[s.niveau] ? s.niveau : 3;
        partie.auto = s.auto === true;
        partie.fin = s.fin || null;
        partie.mode = s.mode === "deux" ? "deux" : "ordi";
        partie.modeChoisi = s.modeChoisi === "deux" ? "deux" : (s.modeChoisi === "ordi" ? "ordi" : partie.mode);
        partie.cadence = [0, 3, 5, 10].includes(s.cadence) ? s.cadence : 0;
        partie.indices = Number(s.indices) || 0;
        partie.enregistre = s.enregistre === undefined ? !!s.fin : !!s.enregistre;
        partie.debut = Number(s.debut) || Date.now();
        partie.horloge = s.horloge
            ? { base: s.horloge.base, w: s.horloge.w, b: s.horloge.b, depuis: s.horloge.actif && !partie.fin ? Date.now() : null }
            : null;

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

        if(revue.actif){ revue.actif = false; revue.gen++; revue.encours = false; revue.cle = ""; }

        partie.gen++;
        moteurAnnuler();

        partie.mode = partie.modeChoisi;
        if(partie.auto && partie.mode === "ordi") partie.niveau = niveauAuto();
        partie.joueur = partie.mode === "deux" ? "w"
            : partie.couleurChoisie === "x" ? (Math.random() < 0.5 ? "w" : "b") : partie.couleurChoisie;
        partie.horloge = partie.cadence
            ? { base: partie.cadence * 60000, w: partie.cadence * 60000, b: partie.cadence * 60000, depuis: null }
            : null;
        partie.positions = [{ etat: parserFEN(DEPART), coup: null, san: null }];
        partie.fin = null;
        partie.sel = null;
        partie.coups = [];
        partie.reflexion = false;
        partie.message = "";
        partie.indices = 0;
        partie.fleche = null;
        partie.enregistre = false;
        partie.debut = Date.now();

        sauver();
        rendrePartie();

        if(!humain(etatCourant().turn)) tourOrdi();

    }

    function jouerPartie(coup){

        const etat = etatCourant();

        // Un indice ne vaut que pour la position où il a été demandé
        if(partie.fleche){ partie.fleche = null; partie.message = ""; }

        // Pendule : le temps du joueur qui vient de jouer s'arrête, celui de l'autre démarre
        if(partie.horloge){
            if(partie.horloge.depuis) partie.horloge[etat.turn] = restant(etat.turn);
            partie.horloge.depuis = Date.now();
        }

        partie.positions.push({ etat: appliquerCoup(etat, coup), coup, san: null });
        partie.sel = null;
        partie.coups = [];
        partie.fin = detecterFin();

        if(partie.fin && partie.horloge) partie.horloge.depuis = null;

        if(partie.fin) Sons.jouer(partie.mode === "ordi" && partie.fin.gagnant && partie.fin.gagnant !== partie.joueur ? "erreur" : "fin");

        sauver();
        rendrePartie();

        if(!partie.fin && !humain(etatCourant().turn)) tourOrdi();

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

        if(partie.fin || partie.reflexion || revue.actif) return;

        const etat = etatCourant();

        if(!humain(etat.turn)) return;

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

        if(revue.actif){ revue.actif = false; revue.gen++; revue.encours = false; revue.cle = ""; }

        partie.gen++;
        moteurAnnuler();
        partie.reflexion = false;
        partie.fin = null;
        partie.sel = null;
        partie.coups = [];
        partie.message = "";

        partie.positions.pop();

        // Contre l'ordinateur : on revient jusqu'à son propre coup
        while(partie.mode === "ordi" && partie.positions.length > 1 && etatCourant().turn !== partie.joueur) partie.positions.pop();

        if(partie.horloge) partie.horloge.depuis = partie.positions.length > 1 ? Date.now() : null;

        sauver();
        rendrePartie();

        if(!humain(etatCourant().turn)) tourOrdi();

    }

    function abandonner(){

        if(partie.fin || partie.positions.length < 2) return;

        partie.gen++;
        moteurAnnuler();
        partie.reflexion = false;
        figerHorloge();

        // À deux : c'est le camp au trait qui abandonne
        const perdant = partie.mode === "deux" ? etatCourant().turn : partie.joueur;

        partie.fin = { type: "abandon", gagnant: perdant === "w" ? "b" : "w", perdant };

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

    /* -------- Nom de l'ouverture (reconnu par position : gère les transpositions) -------- */

    const OUVERTURES_NOMS = [
        ["e4", "Ouverture du pion roi", "King's Pawn Opening"],
        ["d4", "Ouverture du pion dame", "Queen's Pawn Opening"],
        ["c4", "Ouverture anglaise", "English Opening"],
        ["Nf3", "Ouverture Réti", "Réti Opening"],
        ["g3", "Ouverture hongroise", "Hungarian Opening"],
        ["b3", "Ouverture Larsen", "Nimzo-Larsen Attack"],
        ["f4", "Ouverture Bird", "Bird's Opening"],
        ["e4 e5", "Partie ouverte", "Open Game"],
        ["e4 e5 Nf3 Nc6 Bb5", "Partie espagnole", "Ruy Lopez"],
        ["e4 e5 Nf3 Nc6 Bb5 a6", "Partie espagnole, défense Morphy", "Ruy Lopez, Morphy Defense"],
        ["e4 e5 Nf3 Nc6 Bb5 Nf6", "Partie espagnole, défense berlinoise", "Ruy Lopez, Berlin Defense"],
        ["e4 e5 Nf3 Nc6 Bb5 a6 Bxc6", "Partie espagnole, variante d'échange", "Ruy Lopez, Exchange Variation"],
        ["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7", "Partie espagnole fermée", "Closed Ruy Lopez"],
        ["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4", "Partie espagnole ouverte", "Open Ruy Lopez"],
        ["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5", "Gambit Marshall", "Marshall Attack"],
        ["e4 e5 Nf3 Nc6 Bc4", "Partie italienne", "Italian Game"],
        ["e4 e5 Nf3 Nc6 Bc4 Bc5", "Giuoco piano", "Giuoco Piano"],
        ["e4 e5 Nf3 Nc6 Bc4 Bc5 b4", "Gambit Evans", "Evans Gambit"],
        ["e4 e5 Nf3 Nc6 Bc4 Nf6", "Défense des deux cavaliers", "Two Knights Defense"],
        ["e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5", "Deux cavaliers, attaque Cg5", "Two Knights, Knight Attack"],
        ["e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7", "Attaque Fegatello", "Fried Liver Attack"],
        ["e4 e5 Nf3 Nc6 d4", "Partie écossaise", "Scotch Game"],
        ["e4 e5 Nf3 Nc6 Nc3 Nf6", "Partie des quatre cavaliers", "Four Knights Game"],
        ["e4 e5 Nf3 Nc6 c3", "Partie Ponziani", "Ponziani Opening"],
        ["e4 e5 Nf3 Nf6", "Défense russe", "Petrov's Defense"],
        ["e4 e5 Nf3 d6", "Défense Philidor", "Philidor Defense"],
        ["e4 e5 f4", "Gambit du roi", "King's Gambit"],
        ["e4 e5 f4 exf4", "Gambit du roi accepté", "King's Gambit Accepted"],
        ["e4 e5 Nc3", "Partie viennoise", "Vienna Game"],
        ["e4 e5 Bc4", "Début du fou", "Bishop's Opening"],
        ["e4 e5 d4 exd4", "Partie du centre", "Center Game"],
        ["e4 c5", "Défense sicilienne", "Sicilian Defense"],
        ["e4 c5 Nf3 d6 d4 cxd4 Nxd4", "Sicilienne ouverte", "Open Sicilian"],
        ["e4 c5 Nf3 Nc6 d4 cxd4 Nxd4", "Sicilienne ouverte", "Open Sicilian"],
        ["e4 c5 Nf3 e6 d4 cxd4 Nxd4", "Sicilienne ouverte", "Open Sicilian"],
        ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "Sicilienne Najdorf", "Sicilian, Najdorf Variation"],
        ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", "Sicilienne dragon", "Sicilian, Dragon Variation"],
        ["e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5", "Sicilienne Svechnikov", "Sicilian, Sveshnikov Variation"],
        ["e4 c5 Nf3 Nc6 Bb5", "Sicilienne Rossolimo", "Sicilian, Rossolimo Variation"],
        ["e4 c5 c3", "Sicilienne Alapine", "Sicilian, Alapine Variation"],
        ["e4 c5 Nc3", "Sicilienne fermée", "Closed Sicilian"],
        ["e4 c5 d4 cxd4 c3", "Gambit Morra", "Smith-Morra Gambit"],
        ["e4 e6", "Défense française", "French Defense"],
        ["e4 e6 d4 d5 e5", "Française, variante d'avance", "French, Advance Variation"],
        ["e4 e6 d4 d5 exd5 exd5", "Française, variante d'échange", "French, Exchange Variation"],
        ["e4 e6 d4 d5 Nd2", "Française, variante Tarrasch", "French, Tarrasch Variation"],
        ["e4 e6 d4 d5 Nc3 Bb4", "Française, variante Winawer", "French, Winawer Variation"],
        ["e4 e6 d4 d5 Nc3 Nf6", "Française classique", "French, Classical Variation"],
        ["e4 c6", "Défense Caro-Kann", "Caro-Kann Defense"],
        ["e4 c6 d4 d5 e5", "Caro-Kann, variante d'avance", "Caro-Kann, Advance Variation"],
        ["e4 c6 d4 d5 Nc3 dxe4 Nxe4", "Caro-Kann classique", "Caro-Kann, Classical Variation"],
        ["e4 d5", "Défense scandinave", "Scandinavian Defense"],
        ["e4 Nf6", "Défense Alekhine", "Alekhine's Defense"],
        ["e4 d6", "Défense Pirc", "Pirc Defense"],
        ["e4 g6", "Défense moderne", "Modern Defense"],
        ["d4 d5 c4", "Gambit dame", "Queen's Gambit"],
        ["d4 d5 c4 dxc4", "Gambit dame accepté", "Queen's Gambit Accepted"],
        ["d4 d5 c4 e6", "Gambit dame refusé", "Queen's Gambit Declined"],
        ["d4 d5 c4 c6", "Défense slave", "Slav Defense"],
        ["d4 d5 c4 c6 Nf3 Nf6 Nc3 e6", "Défense semi-slave", "Semi-Slav Defense"],
        ["d4 d5 Bf4", "Système de Londres", "London System"],
        ["d4 Nf6 Bf4", "Système de Londres", "London System"],
        ["d4 d5 Nf3 Nf6 Bf4", "Système de Londres", "London System"],
        ["d4 Nf6", "Défense indienne", "Indian Defense"],
        ["d4 Nf6 Bg5", "Attaque Trompowsky", "Trompowsky Attack"],
        ["d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", "Défense est-indienne", "King's Indian Defense"],
        ["d4 Nf6 c4 g6 Nc3 d5", "Défense Grünfeld", "Grünfeld Defense"],
        ["d4 Nf6 c4 e6 Nc3 Bb4", "Défense nimzo-indienne", "Nimzo-Indian Defense"],
        ["d4 Nf6 c4 e6 Nf3 b6", "Défense ouest-indienne", "Queen's Indian Defense"],
        ["d4 Nf6 c4 e6 g3", "Ouverture catalane", "Catalan Opening"],
        ["d4 Nf6 c4 c5 d5 b5", "Gambit Benko", "Benko Gambit"],
        ["d4 Nf6 c4 c5 d5 e6", "Défense Benoni moderne", "Modern Benoni"],
        ["d4 f5", "Défense hollandaise", "Dutch Defense"],
        ["c4 e5", "Anglaise, sicilienne inversée", "English, Reversed Sicilian"],
        ["c4 c5", "Anglaise symétrique", "Symmetrical English"],
        ["Nf3 d5 c4", "Ouverture Réti", "Réti Opening"]
    ];

    let indexOuvertures = null;

    function construireIndexOuvertures(){

        indexOuvertures = new Map();

        for(const [ligne, fr, enNom] of OUVERTURES_NOMS){

            let etat = parserFEN(DEPART);
            let ok = true;

            for(const san of ligne.split(" ")){
                const coup = sanVersCoup(etat, san);
                if(!coup){ ok = false; break; }
                etat = appliquerCoup(etat, coup);
            }

            if(ok) indexOuvertures.set(cleRepetition(etat), [fr, enNom]);

        }

    }

    // La dernière position de la partie qui correspond à une ouverture connue
    function nomOuverture(positions = partie.positions){

        // Position de départ : rien à reconnaître, on évite de construire l'index au chargement
        if(positions.length < 2) return null;

        if(!indexOuvertures) construireIndexOuvertures();

        for(let i = positions.length - 1; i > 0; i--){
            const nom = indexOuvertures.get(cleRepetition(positions[i].etat));
            if(nom) return nom[en() ? 1 : 0];
        }

        return null;

    }

    /* -------- Indice : le meilleur coup de Stockfish, en flèche -------- */

    function demanderIndice(){

        const etat = etatCourant();

        if(partie.fin || partie.reflexion || !humain(etat.turn)) return;

        const fen = exporterFEN(etat);

        const montrer = coup => {
            if(!coup || partie.fin || exporterFEN(etatCourant()) !== fen) return;
            partie.fleche = { fen, from: coup.from, to: coup.to };
            partie.indices++;
            partie.message = T().indice(coupVersSAN(etat, coup, en()));
            sauver();
            rendrePartie();
        };

        partie.message = T().indiceCalcul;
        rendrePartie();

        moteurCoup(fen, "indice")
            .then(uci => {
                if(uci === null){
                    if(exporterFEN(etatCourant()) === fen && partie.message === T().indiceCalcul){ partie.message = ""; rendrePartie(); }
                    return;
                }
                montrer(coupUCIVersObjet(etat, uci) || coupSecours(etat));
            })
            .catch(() => { moteur.secours = true; montrer(coupSecours(etat)); });

    }

    /* -------- Export PGN -------- */

    function resultatPGN(){

        const f = partie.fin;
        if(!f) return "*";
        return f.gagnant === "w" ? "1-0" : f.gagnant === "b" ? "0-1" : "1/2-1/2";

    }

    function pgnPartie(){

        const t = T();
        const d = new Date(partie.debut || Date.now());
        const date = d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");

        let blancs, noirs;

        if(partie.mode === "deux"){ blancs = t.blancs; noirs = t.noirs; }
        else{
            const sf = t.stockfish(partie.niveau);
            blancs = partie.joueur === "w" ? t.vous : sf;
            noirs = partie.joueur === "b" ? t.vous : sf;
        }

        const echapper = v => String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
        const res = resultatPGN();

        const entetes = [
            ["Event", "Chess.dev Studio"],
            ["Site", location.origin + location.pathname],
            ["Date", date],
            ["White", blancs],
            ["Black", noirs],
            ["Result", res]
        ];

        const ouv = nomOuverture();
        if(ouv) entetes.push(["Opening", ouv]);
        if(partie.horloge) entetes.push(["TimeControl", String(partie.horloge.base / 1000)]);

        // Coups en notation anglaise (standard PGN), lignes de 80 caractères au plus
        let etat = parserFEN(DEPART);
        const jetons = [];

        partie.positions.slice(1).forEach((p, i) => {
            if(i % 2 === 0) jetons.push((i / 2 + 1) + ".");
            jetons.push(coupVersSAN(etat, p.coup, true));
            etat = p.etat;
        });

        jetons.push(res);

        const lignes = [];
        let ligne = "";

        for(const j of jetons){
            if(ligne && (ligne + " " + j).length > 80){ lignes.push(ligne); ligne = j; }
            else ligne = ligne ? ligne + " " + j : j;
        }

        if(ligne) lignes.push(ligne);

        return entetes.map(([k, v]) => `[${k} "${echapper(v)}"]`).join("\n") + "\n\n" + lignes.join("\n") + "\n";

    }

    function copierPGN(){

        if(partie.positions.length < 2) return;

        const texte = pgnPartie();

        // Confirmation sur le bouton : le message de la carte peut être masqué par la fin de partie
        const confirmer = texte => {
            const b = $("#partie-pgn-copier");
            if(!b) return;
            clearTimeout(b._minuterie);
            if(!b.dataset.texte) b.dataset.texte = b.textContent;
            b.textContent = texte;
            b._minuterie = setTimeout(() => { b.textContent = b.dataset.texte; delete b.dataset.texte; }, 2200);
        };

        const ok = () => { partie.message = T().pgnCopie; rendrePartie(); confirmer(T().pgnCopieCourt); };

        const secours = () => {
            const zone = document.createElement("textarea");
            zone.value = texte;
            zone.setAttribute("readonly", "");
            zone.style.position = "fixed";
            zone.style.opacity = "0";
            document.body.appendChild(zone);
            zone.select();
            let reussi = false;
            try{ reussi = document.execCommand("copy"); }catch(e){ /* refusé */ }
            zone.remove();
            partie.message = reussi ? T().pgnCopie : T().pgnKo;
            rendrePartie();
            if(reussi) confirmer(T().pgnCopieCourt);
        };

        if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, secours);
        else secours();

    }

    function telechargerPGN(){

        if(partie.positions.length < 2) return;

        const d = new Date(partie.debut || Date.now());
        const nom = "chessdev-partie-" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + ".pgn";
        const url = URL.createObjectURL(new Blob([pgnPartie()], { type: "application/x-chess-pgn" }));
        const a = document.createElement("a");

        a.href = url;
        a.download = nom;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }

    /* -------- Historique des parties (page « Mes stats ») -------- */

    const CLE_HISTORIQUE = "chessdev-historique";

    function enregistrerResultat(){

        if(!partie.fin || partie.enregistre) return;

        partie.enregistre = true;

        const f = partie.fin;
        const resultat = f.gagnant === null ? "n"
            : partie.mode === "deux" ? f.gagnant
            : (f.gagnant === partie.joueur ? "g" : "p");

        const h = lire(CLE_HISTORIQUE, []);
        const liste = Array.isArray(h) ? h : [];

        liste.push({
            date: Date.now(),
            mode: partie.mode,
            niveau: partie.mode === "ordi" ? partie.niveau : null,
            couleur: partie.mode === "ordi" ? partie.joueur : null,
            resultat,
            fin: f.type,
            coups: partie.positions.length - 1,
            indices: partie.indices,
            cadence: partie.horloge ? partie.horloge.base / 60000 : 0
        });

        ecrire(CLE_HISTORIQUE, liste.slice(-300));

        if(partie.mode === "ordi") majElo(partie.niveau, resultat);

        document.dispatchEvent(new CustomEvent("partie:terminee"));

    }

    /* -------- Revue de partie : évaluation de chaque position par Stockfish -------- */

    const revue = { actif: false, index: 0, evals: [], fini: false, gen: 0, cle: "" };

    const cleRevue = () => partie.positions.slice(1).map(p => versUCI(p.coup)).join(" ");

    // Probabilité de gain (0-100) pour les blancs, à partir d'une évaluation en centipions
    const probaGain = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);

    // Évaluation du point de vue des blancs, en centipions (un mat compte comme ±10 000)
    function cpBlancs(ev){
        if(!ev) return 0;
        if(ev.mate !== null && ev.mate !== undefined) return ev.mate > 0 ? 10000 - ev.mate * 10 : ev.mate < 0 ? -10000 - ev.mate * 10 : (ev.mateDe === "w" ? -10000 : 10000);
        return ev.cp;
    }

    function evaluerPosition(i, gen){

        const etat = partie.positions[i].etat;
        const signe = etat.turn === "w" ? 1 : -1;

        // Position finale : pas besoin du moteur
        if(genererCoupsLegaux(etat).length === 0){
            return Promise.resolve(estEnEchec(etat, etat.turn)
                ? { cp: 0, mate: 0, mateDe: etat.turn, best: null }
                : { cp: 0, mate: null, best: null });
        }

        let dernier = { cp: 0, mate: null };

        const surInfo = ligne => {
            if(/ (lower|upper)bound/.test(ligne)) return;
            const cp = ligne.match(/ score cp (-?\d+)/);
            const mat = ligne.match(/ score mate (-?\d+)/);
            if(cp) dernier = { cp: signe * Number(cp[1]), mate: null };
            else if(mat) dernier = { cp: 0, mate: signe * Number(mat[1]) };
        };

        return moteurCoup(exporterFEN(etat), "revue", surInfo).then(uci => {
            if(gen !== revue.gen) return null;
            if(uci === null) return null;
            const coup = uci && uci !== "(none)" ? coupUCIVersObjet(etat, uci) : null;
            return { cp: dernier.cp, mate: dernier.mate, best: coup ? { from: coup.from, to: coup.to, san: coupVersSAN(etat, coup, en()), coup } : null };
        });

    }

    // Qualité de chaque coup : perte de probabilité de gain pour le camp qui joue
    function classer(i){

        const avant = revue.evals[i - 1], apres = revue.evals[i];
        if(!avant || !apres) return null;

        const joueur = partie.positions[i - 1].etat.turn;
        const perteJ = joueur === "w"
            ? probaGain(cpBlancs(avant)) - probaGain(cpBlancs(apres))
            : probaGain(cpBlancs(apres)) - probaGain(cpBlancs(avant));
        const p = Math.max(0, perteJ);

        // Le coup joué est celui du moteur : jamais une faute
        const jouer = partie.positions[i].coup;
        const meilleur = avant.best && avant.best.from === jouer.from && avant.best.to === jouer.to;

        let type = null;
        if(!meilleur){
            if(p >= 30) type = "gaffe";
            else if(p >= 20) type = "erreur";
            else if(p >= 10) type = "imprecision";
        }

        const precision = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * (meilleur ? 0 : p)) - 3.1669));

        return { joueur, perte: p, type, precision };

    }

    function lancerRevue(){

        if(partie.positions.length < 2) return;

        const cle = cleRevue();

        revue.actif = true;
        revue.index = partie.positions.length - 1;

        if(revue.cle === cle && (revue.fini || revue.encours)){ rendrePartie(); return; }

        revue.cle = cle;
        revue.evals = [];
        revue.fini = false;
        revue.encours = true;
        revue.ajoutees = 0;

        const gen = ++revue.gen;

        rendrePartie();

        const suivante = i => {

            if(gen !== revue.gen) return;

            if(i >= partie.positions.length){
                revue.fini = true;
                revue.encours = false;
                garderErreurs();
                rendrePartie();
                return;
            }

            evaluerPosition(i, gen).then(ev => {
                if(gen !== revue.gen) return;
                if(ev === null){ revue.encours = false; revue.cle = ""; rendrePartie(); return; }
                revue.evals[i] = ev;
                rendreRevue();
                suivante(i + 1);
            }).catch(() => {
                if(gen !== revue.gen) return;
                revue.encours = false;
                revue.cle = "";
                revue.erreur = true;
                rendrePartie();
            });

        };

        revue.erreur = false;
        suivante(0);

    }

    // Les erreurs et gaffes du joueur deviennent des puzzles « Mes erreurs »
    function garderErreurs(){

        if(!window.ChessProgres || !ChessProgres.ajouterErreurs) return;

        const liste = [];

        for(let i = 1; i < partie.positions.length; i++){
            const q = classer(i);
            const avant = revue.evals[i - 1];
            if(!q || (q.type !== "gaffe" && q.type !== "erreur") || !avant || !avant.best) continue;
            if(!humain(q.joueur)) continue;
            const etat = partie.positions[i - 1].etat;
            liste.push({
                fen: exporterFEN(etat),
                best: versUCI(avant.best.coup),
                joue: versUCI(partie.positions[i].coup),
                type: q.type,
                perte: Math.round(q.perte),
                cp: cpBlancs(avant)
            });
        }

        revue.ajoutees = liste.length ? ChessProgres.ajouterErreurs(liste) : 0;

    }

    function quitterRevue(){

        if(!revue.actif) return;

        revue.actif = false;

        if(revue.encours){ revue.gen++; revue.encours = false; revue.cle = ""; moteurAnnuler(); }

        rendrePartie();

    }

    function allerRevue(i){

        if(!revue.actif) return;

        revue.index = Math.max(0, Math.min(partie.positions.length - 1, i));
        rendrePartie();

    }

    const RV = () => en() ? {
        titre: "Game review",
        calcul: (n, t) => `Stockfish is analyzing… ${n} / ${t}`,
        ko: "The engine couldn't load: review unavailable.",
        debut: "Starting position",
        types: { imprecision: "Inaccuracy", erreur: "Mistake", gaffe: "Blunder" },
        bon: "Good move",
        meilleur: san => `Best was ${san}.`,
        moteur: "Engine's choice.",
        precision: "Accuracy",
        imprecisions: "Inaccuracies",
        erreurs: "Mistakes",
        gaffes: "Blunders",
        moments: "Key moments",
        aucun: "No major mistakes: a clean game!",
        ajoutees: n => `${n} ${n > 1 ? "mistakes" : "mistake"} added to your puzzles.`,
        retravailler: "Practise my mistakes",
        eval: "Evaluation"
    } : {
        titre: "Revue de la partie",
        calcul: (n, t) => `Stockfish analyse… ${n} / ${t}`,
        ko: "Le moteur n'a pas pu se charger : revue indisponible.",
        debut: "Position de départ",
        types: { imprecision: "Imprécision", erreur: "Erreur", gaffe: "Gaffe" },
        bon: "Bon coup",
        meilleur: san => `Le meilleur était ${san}.`,
        moteur: "Le choix du moteur.",
        precision: "Précision",
        imprecisions: "Imprécisions",
        erreurs: "Erreurs",
        gaffes: "Gaffes",
        moments: "Moments clés",
        aucun: "Aucune grosse erreur : partie propre !",
        ajoutees: n => `${n} ${n > 1 ? "erreurs ajoutées" : "erreur ajoutée"} à vos puzzles.`,
        retravailler: "Retravailler mes erreurs",
        eval: "Évaluation"
    };

    const SYMBOLES = { imprecision: "?!", erreur: "?", gaffe: "??" };

    function texteEval(ev){
        if(!ev) return "";
        if(ev.mate !== null && ev.mate !== undefined){
            if(ev.mate === 0) return "#";
            return (ev.mate > 0 ? "+" : "−") + "M" + Math.abs(ev.mate);
        }
        const v = ev.cp / 100;
        return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
    }

    function rendreRevue(){

        const bloc = $("#partie-revue");

        if(!bloc) return;

        bloc.hidden = !revue.actif;

        if(!revue.actif) return;

        const r = RV(), t = T();
        const n = partie.positions.length;
        const faits = revue.evals.filter(Boolean).length;

        // Statut
        const statut = $(".revue-statut", bloc);
        statut.hidden = revue.fini;
        statut.textContent = revue.erreur ? r.ko : r.calcul(faits, n);

        // Courbe d'évaluation (blancs en haut)
        const svg = $(".revue-courbe", bloc);
        const xs = i => n > 1 ? (i / (n - 1)) * 100 : 0;
        const ys = i => 40 - (probaGain(cpBlancs(revue.evals[i])) / 100) * 40;

        let chemin = "", points = "";

        for(let i = 0; i < n; i++){
            if(!revue.evals[i]) break;
            chemin += (i ? " L" : "M") + xs(i).toFixed(2) + " " + ys(i).toFixed(2);
            if(i > 0 && revue.fini){
                const c = classer(i);
                if(c && c.type && c.type !== "imprecision") points += `<circle class="revue-point revue-point--${c.type}" cx="${xs(i).toFixed(2)}" cy="${ys(i).toFixed(2)}" r="1.4"/>`;
            }
        }

        const dernierX = revue.evals.filter(Boolean).length ? xs(revue.evals.filter(Boolean).length - 1).toFixed(2) : 0;
        const aire = chemin ? `${chemin} L${dernierX} 40 L0 40 Z` : "";

        svg.innerHTML =
            `<rect class="revue-fond" x="0" y="0" width="100" height="40"/>` +
            (aire ? `<path class="revue-aire" d="${aire}"/>` : "") +
            `<line class="revue-milieu" x1="0" y1="20" x2="100" y2="20"/>` +
            (chemin ? `<path class="revue-ligne" d="${chemin}"/>` : "") +
            points +
            `<line class="revue-curseur" x1="${xs(revue.index).toFixed(2)}" y1="0" x2="${xs(revue.index).toFixed(2)}" y2="40"/>`;

        // Bilan par camp
        const bilan = $(".revue-bilan", bloc);
        const noms = partie.mode === "deux" ? { w: t.blancs, b: t.noirs }
            : { w: partie.joueur === "w" ? t.vous : "Stockfish", b: partie.joueur === "b" ? t.vous : "Stockfish" };

        if(revue.fini){

            const stats = { w: { p: [], imprecision: 0, erreur: 0, gaffe: 0 }, b: { p: [], imprecision: 0, erreur: 0, gaffe: 0 } };
            const moments = [];

            for(let i = 1; i < n; i++){
                const c = classer(i);
                if(!c) continue;
                stats[c.joueur].p.push(c.precision);
                if(c.type){
                    stats[c.joueur][c.type]++;
                    if(c.type !== "imprecision") moments.push(i);
                }
            }

            const moy = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : "–";

            bilan.innerHTML =
                `<table><thead><tr><th></th><th scope="col">${noms.w}</th><th scope="col">${noms.b}</th></tr></thead><tbody>` +
                `<tr><th scope="row">${r.precision}</th><td><strong>${moy(stats.w.p)}${stats.w.p.length ? " %" : ""}</strong></td><td><strong>${moy(stats.b.p)}${stats.b.p.length ? " %" : ""}</strong></td></tr>` +
                `<tr><th scope="row"><span class="revue-sym revue-sym--imprecision">?!</span> ${r.imprecisions}</th><td>${stats.w.imprecision}</td><td>${stats.b.imprecision}</td></tr>` +
                `<tr><th scope="row"><span class="revue-sym revue-sym--erreur">?</span> ${r.erreurs}</th><td>${stats.w.erreur}</td><td>${stats.b.erreur}</td></tr>` +
                `<tr><th scope="row"><span class="revue-sym revue-sym--gaffe">??</span> ${r.gaffes}</th><td>${stats.w.gaffe}</td><td>${stats.b.gaffe}</td></tr>` +
                `</tbody></table>`;

            const liste = $(".revue-moments", bloc);
            let e = parserFEN(DEPART);
            const sans = partie.positions.slice(1).map(p => { const s = coupVersSAN(e, p.coup, en()); e = p.etat; return s; });

            liste.innerHTML = `<p class="field-label">${r.moments}</p>` + (moments.length
                ? "<ul>" + moments.map(i => {
                    const c = classer(i);
                    const num = Math.ceil(i / 2) + (i % 2 ? ". " : "… ");
                    return `<li><button type="button" class="revue-moment${revue.index === i ? " is-current" : ""}" data-ply="${i}"><span class="revue-sym revue-sym--${c.type}">${SYMBOLES[c.type]}</span> ${num}${sans[i - 1]} <small>${noms[c.joueur]}</small></button></li>`;
                }).join("") + "</ul>"
                : `<p class="revue-aucun">${r.aucun}</p>`) +
                (revue.ajoutees ? `<p class="revue-ajoutees">${r.ajoutees(revue.ajoutees)} <a class="text-link" href="#/jouer/puzzles" data-puzzles-erreurs>${r.retravailler} <span aria-hidden="true">↗</span></a></p>` : "");

        }else{

            bilan.innerHTML = "";
            $(".revue-moments", bloc).innerHTML = "";

        }

        // Navigation
        $("[data-revue=debut]", bloc).disabled = revue.index === 0;
        $("[data-revue=prec]", bloc).disabled = revue.index === 0;
        $("[data-revue=suiv]", bloc).disabled = revue.index >= n - 1;
        $("[data-revue=fin]", bloc).disabled = revue.index >= n - 1;

    }

    function texteRevue(){

        const r = RV();
        const i = revue.index;
        const ev = revue.evals[i];
        const evTxt = ev && ev.mate !== 0 ? ` (${texteEval(ev)})` : "";

        if(i === 0) return { titre: r.debut, msg: ev ? `${r.eval} : ${texteEval(ev)}` : "" };

        const avant = partie.positions[i - 1].etat;
        const san = coupVersSAN(avant, partie.positions[i].coup, en());
        const num = Math.ceil(i / 2) + (i % 2 ? ". " : "… ");
        const titre = num + san + evTxt;

        if(!revue.fini) return { titre, msg: "" };

        const c = classer(i);
        const meilleur = revue.evals[i - 1] && revue.evals[i - 1].best;

        if(c && c.type) return { titre, msg: `${r.types[c.type]} (${SYMBOLES[c.type]}). ` + (meilleur ? r.meilleur(meilleur.san) : "") };

        const estMoteur = meilleur && meilleur.from === partie.positions[i].coup.from && meilleur.to === partie.positions[i].coup.to;

        return { titre, msg: estMoteur ? r.moteur : r.bon };

    }

    function initRevue(){

        const bloc = $("#partie-revue");

        if(!bloc) return;

        bloc.addEventListener("click", e => {

            const nav = e.target.closest("[data-revue]");
            if(nav){
                const a = nav.dataset.revue;
                if(a === "debut") allerRevue(0);
                if(a === "prec") allerRevue(revue.index - 1);
                if(a === "suiv") allerRevue(revue.index + 1);
                if(a === "fin") allerRevue(partie.positions.length - 1);
                if(a === "quitter") quitterRevue();
                return;
            }

            const m = e.target.closest("[data-ply]");
            if(m) allerRevue(Number(m.dataset.ply));

        });

        // Clic sur la courbe : aller au coup le plus proche
        $(".revue-courbe", bloc).addEventListener("click", e => {
            const box = e.currentTarget.getBoundingClientRect();
            const n = partie.positions.length;
            allerRevue(Math.round(((e.clientX - box.left) / box.width) * (n - 1)));
        });

        bloc.addEventListener("keydown", e => {
            if(e.target.closest(".echiquier-plateau")) return;
            if(e.key === "ArrowLeft"){ e.preventDefault(); allerRevue(revue.index - 1); }
            if(e.key === "ArrowRight"){ e.preventDefault(); allerRevue(revue.index + 1); }
        });

        // Coups de la liste cliquables pendant la revue
        const liste = $("#partie-coups");
        if(liste) liste.addEventListener("click", e => {
            const s = e.target.closest("[data-ply]");
            if(s && revue.actif) allerRevue(Number(s.dataset.ply));
        });

    }

    /* -------- Affichage -------- */

    function peindrePartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        if(revue.actif){

            // Revue : position choisie, meilleur coup (vert) et coup joué ensuite (orange)
            const pos = partie.positions[revue.index];
            peindre(plateau, pos.etat, { dernier: pos.coup });

            let calqueR = plateau.querySelector(".fleches");
            if(!calqueR){
                calqueR = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                calqueR.setAttribute("class", "fleches");
                calqueR.setAttribute("viewBox", "0 0 100 100");
                calqueR.setAttribute("aria-hidden", "true");
                plateau.appendChild(calqueR);
            }

            const suivant = partie.positions[revue.index + 1];
            const ev = revue.evals[revue.index];
            let html = "";
            if(suivant) html += svgFleche(suivant.coup.from, suivant.coup.to, "fleche fleche--partie");
            if(ev && ev.best && !(suivant && suivant.coup.from === ev.best.from && suivant.coup.to === ev.best.to)) html += svgFleche(ev.best.from, ev.best.to, "fleche fleche--moteur");
            calqueR.innerHTML = html;
            return;

        }

        const dernier = partie.positions[partie.positions.length - 1].coup;

        peindre(plateau, etatCourant(), { sel: partie.sel, coups: partie.coups, dernier });

        // Flèche de l'indice, seulement dans la position où il a été demandé
        let calque = plateau.querySelector(".fleches");

        if(!calque){
            calque = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            calque.setAttribute("class", "fleches");
            calque.setAttribute("viewBox", "0 0 100 100");
            calque.setAttribute("aria-hidden", "true");
            plateau.appendChild(calque);
        }

        const f = partie.fleche;
        const visible = f && !partie.fin && f.fen === exporterFEN(etatCourant()) && typeof svgFleche === "function";

        calque.innerHTML = visible ? svgFleche(f.from, f.to, "fleche fleche--moteur") : "";

    }

    function texteFin(){

        const f = partie.fin, t = T();

        if(partie.mode === "deux"){
            if(f.type === "mat") return t.matDeux(f.gagnant);
            if(f.type === "abandon") return t.abandonDeux(f.perdant || (f.gagnant === "w" ? "b" : "w"));
            if(f.type === "temps") return t.temps(f.perdant || (f.gagnant === "w" ? "b" : "w"));
        }

        if(f.type === "mat") return t.mat(f.gagnant === partie.joueur);

        if(f.type === "temps") return (f.perdant ? f.perdant === partie.joueur : f.gagnant !== partie.joueur) ? t.tempsPerdu : t.tempsGagne;

        return t[f.type] || t.fini;

    }

    function rendrePartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        const t = T();
        const etat = etatCourant();

        plateau.classList.toggle("retourne", partie.mode === "ordi" && partie.joueur === "b");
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

        if(revue.actif){

            const tr = texteRevue();
            titre.textContent = tr.titre;
            msg.textContent = tr.msg;

        }else if(partie.fin){

            const g = partie.fin.gagnant;
            titre.textContent = g === null ? t.nulle
                : partie.mode === "deux" ? t.gagnent(g)
                : (g === partie.joueur ? t.gagne : t.perdu);
            msg.textContent = texteFin();

        }else if(partie.reflexion){

            titre.textContent = t.ordi;
            msg.textContent = partie.message;

        }else{

            titre.textContent = partie.mode === "deux" ? t.trait(etat.turn) : t.aVous;
            msg.textContent = estEnEchec(etat, etat.turn) ? t.echec
                : (partie.message || (partie.mode === "deux" ? t.choixDeux : t.choix));

        }

        const carte = titre.closest(".turn-card");
        if(carte){
            const deux = partie.mode === "deux";
            carte.classList.toggle("is-review", revue.actif);
            carte.classList.toggle("is-win", !revue.actif && !!partie.fin && !!partie.fin.gagnant && (deux || partie.fin.gagnant === partie.joueur));
            carte.classList.toggle("is-loss", !revue.actif && !deux && !!partie.fin && !!partie.fin.gagnant && partie.fin.gagnant !== partie.joueur);
        }

        // Réglages
        $$(".partie-niveaux [data-niveau]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.niveau === "auto" ? !!partie.auto : (!partie.auto && Number(b.dataset.niveau) === partie.niveau))));
        $$(".partie-couleurs [data-couleur]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.couleur === partie.couleurChoisie)));
        $$(".partie-modes [data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === partie.modeChoisi)));
        $$(".partie-cadences [data-cadence]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.cadence) === partie.cadence)));
        $$(".partie-reglage--ordi").forEach(f => { f.hidden = partie.modeChoisi !== "ordi"; });

        peindreHorloge();
        battreHorloge();

        const nom = $("#partie-niveau-nom");
        if(nom) nom.textContent = (partie.auto ? (en() ? "Auto · " : "Auto · ") : "") + t.niveau(partie.niveau, NIVEAUX[partie.niveau].nom[en() ? 1 : 0]) + (partie.auto ? ` · Elo ≈ ${lireElo().elo}` : "");

        // Liste des coups
        const liste = $("#partie-coups");

        if(liste){

            let e = parserFEN(DEPART);
            let html = "";

            partie.positions.slice(1).forEach((p, i) => {

                const san = coupVersSAN(e, p.coup, en());
                const courant = revue.actif ? i + 1 === revue.index : i === partie.positions.length - 2;
                const c = revue.actif && revue.fini ? classer(i + 1) : null;
                const sym = c && c.type ? `<sup class="revue-sym revue-sym--${c.type}">${SYMBOLES[c.type]}</sup>` : "";

                if(i % 2 === 0) html += `<li><span class="partie-num">${i / 2 + 1}.</span>`;
                html += ` <span data-ply="${i + 1}"${courant ? ' class="is-last"' : ""}>${san}${sym}</span>`;
                if(i % 2 === 1) html += "</li>";

                e = p.etat;

            });

            if(partie.positions.length % 2 === 0) html += "</li>";

            liste.innerHTML = html;
            liste.hidden = partie.positions.length < 2;
            liste.classList.toggle("is-review", revue.actif);

            const actuel = liste.querySelector(".is-last");
            if(revue.actif && actuel) liste.scrollTop = actuel.offsetTop - liste.clientHeight / 2;
            else liste.scrollTop = liste.scrollHeight;

        }

        const set = (id, off) => { const b = $(id); if(b) b.disabled = off; };

        set("#partie-annuler", partie.positions.length < 2);
        set("#partie-abandon", !!partie.fin || partie.positions.length < 2);
        set("#partie-analyser", partie.positions.length < 2);
        set("#partie-indice", !!partie.fin || partie.reflexion || revue.actif || !humain(etat.turn));
        set("#partie-revoir", !partie.fin || partie.positions.length < 2);
        set("#partie-annuler", partie.positions.length < 2 || revue.actif);

        const revoir = $("#partie-revoir");
        if(revoir) revoir.setAttribute("aria-pressed", String(revue.actif));

        rendreRevue();
        set("#partie-pgn-copier", partie.positions.length < 2);
        set("#partie-pgn-telecharger", partie.positions.length < 2);

        // Ouverture reconnue
        const ouv = $("#partie-ouverture");
        if(ouv){
            const nom = nomOuverture();
            ouv.hidden = !nom;
            if(nom) ouv.querySelector("strong").textContent = nom;
        }

    }

    function initPartie(){

        const plateau = $("#partie-plateau");

        if(!plateau) return;

        construire(plateau, clicPartie);

        restaurer();

        partie.fin = partie.fin || (partie.positions.length > 1 ? detecterFin() : null);

        $$(".partie-niveaux [data-niveau]").forEach(b => b.addEventListener("click", () => {
            partie.auto = b.dataset.niveau === "auto";
            partie.niveau = partie.auto ? niveauAuto() : Number(b.dataset.niveau);
            sauver();
            rendrePartie();
        }));

        // Adversaire et pendule : immédiat si la partie n'a pas commencé, sinon à la suivante
        const reglage = appliquer => {
            appliquer();
            if(partie.positions.length < 2 || partie.fin){ nouvellePartie(); return; }
            partie.message = T().mode;
            sauver();
            rendrePartie();
        };

        $$(".partie-modes [data-mode]").forEach(b => b.addEventListener("click", () => {
            if(b.dataset.mode === partie.modeChoisi) return;
            reglage(() => { partie.modeChoisi = b.dataset.mode; });
        }));

        $$(".partie-cadences [data-cadence]").forEach(b => b.addEventListener("click", () => {
            if(Number(b.dataset.cadence) === partie.cadence) return;
            reglage(() => { partie.cadence = Number(b.dataset.cadence); });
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
        on("#partie-indice", demanderIndice);
        on("#partie-revoir", () => { if(revue.actif) quitterRevue(); else lancerRevue(); });

        initRevue();
        on("#partie-pgn-copier", copierPGN);
        on("#partie-pgn-telecharger", telechargerPGN);

        rendrePartie();

        // Partie restaurée où c'est à l'ordinateur de jouer
        if(!partie.fin && !humain(etatCourant().turn)) tourOrdi();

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

        ecrire("chessdev-rush-parties", (Number(lire("chessdev-rush-parties", 0)) || 0) + 1);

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

            if(ok){ rush.score++; rush.message = "bien"; Sons.jouer("succes"); }
            else{ rush.erreurs++; rush.message = "rate"; Sons.jouer("erreur"); }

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

        // Voix de synthèse, si activée dans les réglages (utile sans lecteur d'écran)
        if(document.documentElement.dataset.voix === "on" && window.speechSynthesis){
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(texte);
            u.lang = en() ? "en-US" : "fr-FR";
            speechSynthesis.speak(u);
        }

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
        let nPieces = plateau.querySelectorAll("svg.piece").length;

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

                const n = plateau.querySelectorAll("svg.piece").length;
                Sons.jouer(echec ? "echec" : n < nPieces ? "prise" : "coup");

            }

            derniere = sig;
            nPieces = plateau.querySelectorAll("svg.piece").length;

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

    /* =====================================================
       SONS : synthétisés (Web Audio), aucun fichier à charger.
       Coupés par défaut, réglage gardé sur l'appareil.
    ===================================================== */

    const CLE_SONS = "chessdev-sons";

    const Sons = {

        actif: lire(CLE_SONS, false) === true,
        ctx: null,
        volume: 0.7, // 0 à 1, réglé depuis le panneau Réglages

        contexte(){
            if(!this.ctx){
                const AC = window.AudioContext || window.webkitAudioContext;
                if(!AC) return null;
                this.ctx = new AC();
            }
            if(this.ctx.state === "suspended") this.ctx.resume();
            return this.ctx;
        },

        // Petit bruit filtré : le « toc » d'une pièce de bois posée
        toc(t, { freq = 1700, duree = 0.07, gain = 0.5, q = 1.4 } = {}){
            const ctx = this.ctx;
            const n = Math.floor(ctx.sampleRate * duree);
            const buf = ctx.createBuffer(1, n, ctx.sampleRate);
            const d = buf.getChannelData(0);
            for(let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
            const src = ctx.createBufferSource();
            const filtre = ctx.createBiquadFilter();
            const g = ctx.createGain();
            src.buffer = buf;
            filtre.type = "bandpass";
            filtre.frequency.value = freq;
            filtre.Q.value = q;
            g.gain.value = gain * this.volume;
            src.connect(filtre).connect(g).connect(ctx.destination);
            src.start(t);
        },

        note(t, freq, { duree = 0.16, gain = 0.12, type = "sine" } = {}){
            const ctx = this.ctx;
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = type;
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * this.volume), t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
            o.connect(g).connect(ctx.destination);
            o.start(t);
            o.stop(t + duree + 0.02);
        },

        jouer(type){

            if(!this.actif || this.volume <= 0) return;

            const ctx = this.contexte();

            if(!ctx) return;

            const t = ctx.currentTime + 0.01;

            switch(type){
                case "coup":
                    this.toc(t);
                    break;
                case "prise":
                    this.toc(t, { freq: 1200, gain: 0.7, duree: 0.09 });
                    this.toc(t + 0.045, { freq: 2200, gain: 0.35, duree: 0.05 });
                    break;
                case "echec":
                    this.toc(t);
                    this.note(t + 0.05, 740, { gain: 0.09, duree: 0.12, type: "triangle" });
                    this.note(t + 0.15, 988, { gain: 0.09, duree: 0.16, type: "triangle" });
                    break;
                case "succes":
                    [523, 659, 784, 1047].forEach((f, i) => this.note(t + 0.12 + i * 0.08, f, { gain: 0.1, duree: 0.22 }));
                    break;
                case "erreur":
                    this.note(t + 0.05, 330, { gain: 0.08, duree: 0.14, type: "square" });
                    this.note(t + 0.17, 233, { gain: 0.08, duree: 0.22, type: "square" });
                    break;
                case "fin":
                    [392, 523, 659].forEach((f, i) => this.note(t + 0.15 + i * 0.12, f, { gain: 0.1, duree: 0.35, type: "triangle" }));
                    break;
            }

        },

        basculer(){
            this.actif = !this.actif;
            ecrire(CLE_SONS, this.actif);
            if(this.actif) this.jouer("coup");
            peindreBoutonSons();
        }

    };

    window.ChessSons = Sons;

    function peindreBoutonSons(){

        const b = $("#son-toggle");

        if(!b) return;

        b.setAttribute("aria-pressed", String(Sons.actif));
        b.setAttribute("aria-label", Sons.actif
            ? (en() ? "Mute sounds" : "Couper les sons")
            : (en() ? "Turn sounds on" : "Activer les sons"));
        b.title = b.getAttribute("aria-label");

    }

    function initSons(){

        const b = $("#son-toggle");

        if(b) b.addEventListener("click", () => Sons.basculer());

        peindreBoutonSons();

    }

    /* =====================================================
       GLISSER-DÉPOSER : sur tous les échiquiers jouables
       Le geste rejoue les clics (case de départ, puis case
       d'arrivée) : chaque échiquier garde ses propres règles.
    ===================================================== */

    function rendreGlissable(plateau){

        if(plateau.dataset.glisser) return;

        plateau.dataset.glisser = "1";

        const SEUIL = 6;            // px avant de considérer un glisser
        let geste = null;

        const caseSous = (x, y) => {
            const el = document.elementFromPoint(x, y);
            const c = el && el.closest(".echiquier-case");
            return c && plateau.contains(c) ? c : null;
        };

        const placer = (x, y) => {
            if(!geste || !geste.fantome) return;
            geste.fantome.style.transform = `translate(${x - geste.taille / 2}px, ${y - geste.taille / 2}px) scale(1.12)`;
        };

        const survol = c => {
            if(geste.survol === c) return;
            if(geste.survol) geste.survol.classList.remove("case-survol");
            geste.survol = c;
            if(c && c !== geste.depart) c.classList.add("case-survol");
        };

        const nettoyer = () => {
            if(!geste) return;
            if(geste.fantome) geste.fantome.remove();
            if(geste.survol) geste.survol.classList.remove("case-survol");
            $$(".drag-origine", plateau).forEach(c => c.classList.remove("drag-origine"));
            plateau.classList.remove("en-glisser");
            document.documentElement.classList.remove("drag-piece");
            geste = null;
        };

        const commencer = e => {

            const depart = geste.depart;
            const piece = depart.querySelector("svg.piece");

            if(!piece) { geste = null; return; }

            // Sélectionne la pièce comme un clic (sauf si elle l'est déjà)
            if(!depart.classList.contains("case-selectionnee")) depart.click();

            // Pas sélectionnée : ce n'est pas une pièce jouable maintenant
            if(!depart.classList.contains("case-selectionnee")){ geste = null; return; }

            const taille = depart.getBoundingClientRect().width;
            const fantome = piece.cloneNode(true);

            fantome.removeAttribute("role");
            fantome.removeAttribute("aria-label");
            fantome.setAttribute("aria-hidden", "true");
            fantome.classList.add("piece-fantome");
            fantome.style.width = fantome.style.height = taille + "px";
            document.body.appendChild(fantome);

            geste.fantome = fantome;
            geste.taille = taille;
            geste.actif = true;

            depart.classList.add("drag-origine");
            plateau.classList.add("en-glisser");
            document.documentElement.classList.add("drag-piece");

            try{ plateau.setPointerCapture(e.pointerId); }catch(_){ /* déjà relâché */ }

            placer(e.clientX, e.clientY);

        };

        plateau.addEventListener("pointerdown", e => {

            if(e.button !== 0 || geste) return;

            const depart = e.target.closest(".echiquier-case");

            if(!depart || !depart.querySelector("svg.piece")) return;

            // Souris : évite la sélection de texte pendant le geste
            if(e.pointerType === "mouse") e.preventDefault();

            geste = { depart, x: e.clientX, y: e.clientY, id: e.pointerId, actif: false };

        });

        plateau.addEventListener("pointermove", e => {

            if(!geste || e.pointerId !== geste.id) return;

            if(!geste.actif){
                if(Math.hypot(e.clientX - geste.x, e.clientY - geste.y) < SEUIL) return;
                commencer(e);
                if(!geste) return;
            }

            e.preventDefault();
            placer(e.clientX, e.clientY);
            survol(caseSous(e.clientX, e.clientY));

        });

        const finir = e => {

            if(!geste || e.pointerId !== geste.id) return;

            if(!geste.actif){ geste = null; return; }   // simple clic : géré par "click"

            const depart = geste.depart;
            const cible = e.type === "pointerup" ? caseSous(e.clientX, e.clientY) : null;

            nettoyer();

            // Le "click" natif qui suit le geste ne doit pas rejouer un clic
            plateau.dataset.ignorerClic = "1";
            setTimeout(() => { delete plateau.dataset.ignorerClic; }, 0);

            if(cible && cible !== depart) cible.click();

        };

        plateau.addEventListener("pointerup", finir);
        plateau.addEventListener("pointercancel", finir);

        // Bloque le clic natif émis juste après un glisser (phase de capture)
        plateau.addEventListener("click", e => {
            if(plateau.dataset.ignorerClic && e.isTrusted){ e.stopPropagation(); e.preventDefault(); }
        }, true);

    }

    function initGlisser(){

        $$(".echiquier-plateau.jouable").forEach(plateau => { rendreGlissable(plateau); rendreAnnotable(plateau); });

    }

    /* =====================================================
       ANNOTATIONS : clic droit pour tracer flèches et cercles
       (Maj : vert, Alt : bleu, Ctrl : jaune). Un clic gauche efface.
    ===================================================== */

    const annotations = new WeakMap();

    function dessinerAnnotations(plateau){

        const liste = annotations.get(plateau) || [];
        let calque = plateau.querySelector(":scope > .annotations");

        if(!calque){
            calque = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            calque.setAttribute("class", "annotations");
            calque.setAttribute("viewBox", "0 0 100 100");
            calque.setAttribute("aria-hidden", "true");
            plateau.appendChild(calque);
        }

        calque.innerHTML = liste.map(a => {
            if(a.from === a.to){
                const c = centreCase(a.from);
                return `<circle class="annot-cercle annot--${a.couleur}" cx="${c.x}" cy="${c.y}" r="5.6"/>`;
            }
            return svgFleche(a.from, a.to, "annot-fleche annot--" + a.couleur);
        }).join("");

    }

    function effacerAnnotations(plateau){

        if(!plateau || !(annotations.get(plateau) || []).length) return;
        annotations.set(plateau, []);
        dessinerAnnotations(plateau);

    }

    function rendreAnnotable(plateau){

        if(plateau.dataset.annotations || typeof svgFleche !== "function") return;

        plateau.dataset.annotations = "1";
        annotations.set(plateau, []);

        let depart = null, couleur = "rouge";

        const caseSous = (x, y) => {
            const el = document.elementFromPoint(x, y);
            const c = el && el.closest(".echiquier-case");
            return c && plateau.contains(c) ? c.dataset.square : null;
        };

        plateau.addEventListener("contextmenu", e => e.preventDefault());

        plateau.addEventListener("pointerdown", e => {
            if(e.button === 2){
                depart = caseSous(e.clientX, e.clientY);
                couleur = e.shiftKey ? "vert" : e.altKey ? "bleu" : (e.ctrlKey || e.metaKey) ? "jaune" : "rouge";
            }else if(e.button === 0){
                effacerAnnotations(plateau);
            }
        });

        window.addEventListener("pointerup", e => {

            if(e.button !== 2 || !depart) return;

            const arrivee = caseSous(e.clientX, e.clientY) || depart;
            const liste = annotations.get(plateau);
            const i = liste.findIndex(a => a.from === depart && a.to === arrivee);

            // Même tracé une seconde fois : il disparaît ; autre couleur : il change
            if(i !== -1 && liste[i].couleur === couleur) liste.splice(i, 1);
            else if(i !== -1) liste[i].couleur = couleur;
            else liste.push({ from: depart, to: arrivee, couleur });

            depart = null;
            dessinerAnnotations(plateau);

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
        initGlisser();
        initSons();
        traduireAria();

        document.addEventListener("langue:change", () => {
            traduireAria();
            peindreBoutonSons();
            rendrePartie();
            rendreRush();
        });

    });

    // Accès pour les tests et le débogage
    window.ChessJeu = { partie, rush, miroirFEN, effacerAnnotations };

})();
