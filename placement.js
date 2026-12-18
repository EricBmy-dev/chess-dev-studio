/* =====================================================
   CHESS.DEV STUDIO — TEST DE PLACEMENT
   Cinq mats en un coup de difficulté croissante, puis un
   niveau (débutant, intermédiaire, avancé) et un parcours
   conseillé. Résultat gardé dans « chessdev-niveau ».
===================================================== */

"use strict";

(function(){

    const CLE = "chessdev-niveau";
    const FRACTIONS = [0.08, 0.3, 0.5, 0.72, 0.92];

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const $ = (s, r = document) => r.querySelector(s);

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v14-place-titre": "Placement test",
            "v14-place-intro": "Five mates in one, from easy to hard, to find where to start. Two minutes, no pressure.",
            "v14-place-commencer": "Start the test",
            "v14-place-refaire": "Take it again",
            "v14-place-board": "Placement test board"
        });
    }

    const TX = () => en() ? {
        question: (n, c) => `Position ${n} of ${c}: find the checkmate in one move.`,
        bon: "Checkmate!", rate: "Not the mate.",
        niveaux: { debutant: "Beginner", intermediaire: "Intermediate", avance: "Advanced" },
        score: (s, c) => `Score: ${s} / ${c}`,
        conseil: {
            debutant: "Start with the 15-lesson path, then practise easy mates in one and basic endgames.",
            intermediaire: "Revisit the tactics lessons, then work on mate in 2, endgames and your opening repertoire.",
            avance: "Go for Stockfish tactics, play at the top levels and review your games to turn mistakes into puzzles."
        },
        liens: {
            debutant: [["#/apprendre/parcours", "Beginner path"], ["#/jouer/finales", "Endgames"], ["#/jouer/puzzles", "Puzzles"]],
            intermediaire: [["#/apprendre/parcours", "Tactics lessons"], ["#/jouer/puzzles", "Mate in 2"], ["#/jouer/ouvertures", "Openings"]],
            avance: [["#/jouer/puzzles", "Tactics"], ["#/jouer/partie", "Play Stockfish"], ["#/jouer/analyse", "Analyse a game"]]
        },
        precedent: d => `Last result: ${d}`
    } : {
        question: (n, c) => `Position ${n} sur ${c} : trouvez le mat en un coup.`,
        bon: "Échec et mat !", rate: "Ce n'est pas le mat.",
        niveaux: { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" },
        score: (s, c) => `Score : ${s} / ${c}`,
        conseil: {
            debutant: "Commencez par le parcours de 15 leçons, puis entraînez-vous aux mats en 1 faciles et aux finales de base.",
            intermediaire: "Revoyez les leçons de tactique, puis travaillez les mats en 2, les finales et votre répertoire d'ouvertures.",
            avance: "Attaquez les tactiques Stockfish, jouez aux niveaux les plus forts et analysez vos parties pour transformer vos erreurs en puzzles."
        },
        liens: {
            debutant: [["#/apprendre/parcours", "Parcours débutant"], ["#/jouer/finales", "Finales"], ["#/jouer/puzzles", "Puzzles"]],
            intermediaire: [["#/apprendre/parcours", "Leçons de tactique"], ["#/jouer/puzzles", "Mats en 2"], ["#/jouer/ouvertures", "Ouvertures"]],
            avance: [["#/jouer/puzzles", "Tactiques"], ["#/jouer/partie", "Jouer contre Stockfish"], ["#/jouer/analyse", "Analyser une partie"]]
        },
        precedent: d => `Dernier résultat : ${d}`
    };

    const lire = () => { try{ return JSON.parse(localStorage.getItem(CLE)) || null; }catch(e){ return null; } };
    const ecrire = v => { try{ localStorage.setItem(CLE, JSON.stringify(v)); }catch(e){ /* stockage indisponible */ } };

    const niveauDepuisScore = s => s <= 1 ? "debutant" : s <= 3 ? "intermediaire" : "avance";

    const e = { positions: [], i: 0, score: 0, etat: null, sel: null, coups: [], verrou: false };

    function choisir(){
        const liste = puzzlesTries("mat1").liste;
        return FRACTIONS.map(f => liste[Math.min(liste.length - 1, Math.floor(f * liste.length))]);
    }

    const estMat = (etat, coup) => {
        const apres = appliquerCoup(etat, coup);
        return estEnEchec(apres, apres.turn) && genererCoupsLegaux(apres).length === 0;
    };

    function afficher(){
        const plateau = $("#placement-plateau");
        ChessEntrainement.peindre(plateau, e.etat, { sel: e.sel, coups: e.coups });
        plateau.classList.toggle("retourne", e.etat.turn === "b");
    }

    function charger(){
        const p = e.positions[e.i];
        e.etat = parserFEN(p.fen);
        e.sel = null; e.coups = []; e.verrou = false;
        $("#placement-question").textContent = TX().question(e.i + 1, e.positions.length);
        $("#placement-retour").textContent = "";
        afficher();
    }

    function repondre(coup){
        if(e.verrou) return;
        e.verrou = true;
        const bon = estMat(e.etat, coup);
        if(bon) e.score++;
        $("#placement-retour").textContent = bon ? TX().bon : TX().rate;
        if(window.ChessSons) ChessSons.jouer(bon ? "succes" : "erreur");
        setTimeout(() => { e.i++; if(e.i >= e.positions.length) conclure(); else charger(); }, 900);
    }

    function clic(sq){
        if(e.verrou) return;
        const st = { etat: e.etat, sel: e.sel, coups: e.coups };
        ChessEntrainement.gererClic(st, sq, "placement", repondre);
        e.sel = st.sel; e.coups = st.coups;
        afficher();
    }

    function resume(r){
        const t = TX();
        const niveau = t.niveaux[r.niveau];
        return `<p class="placement-niveau"><strong>${niveau}</strong> · ${t.score(r.score, r.total)}</p>
            <p>${t.conseil[r.niveau]}</p>
            <p class="placement-liens">${t.liens[r.niveau].map(([h, l]) => `<a class="text-link" href="${h}">${l} <span aria-hidden="true">↗</span></a>`).join(" ")}</p>`;
    }

    function conclure(){
        const r = { niveau: niveauDepuisScore(e.score), score: e.score, total: e.positions.length, date: Date.now() };
        ecrire(r);
        $("#placement-jeu").hidden = true;
        montrerResultat(r);
    }

    function montrerResultat(r){
        const zone = $("#placement-resultat");
        zone.innerHTML = resume(r);
        zone.hidden = false;
        $("#placement-commencer").textContent = en() ? "Take it again" : "Refaire le test";
        $("#placement-commencer").hidden = false;
    }

    function demarrer(){
        e.positions = choisir();
        e.i = 0; e.score = 0;
        $("#placement-resultat").hidden = true;
        $("#placement-commencer").hidden = true;
        $("#placement-jeu").hidden = false;
        ChessEntrainement.construire($("#placement-plateau"), clic);
        charger();
    }

    function init(){
        if(!$("#placement")) return;
        $("#placement-commencer").addEventListener("click", demarrer);
        const r = lire();
        if(r) montrerResultat(r);
        document.addEventListener("langue:change", () => {
            const r2 = lire();
            if(r2 && !$("#placement-resultat").hidden) montrerResultat(r2);
            if(!$("#placement-jeu").hidden) $("#placement-question").textContent = TX().question(e.i + 1, e.positions.length);
        });
    }

    window.ChessPlacement = { niveauDepuisScore, lire, courante: () => (e.positions[e.i] || {}).fen };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();
