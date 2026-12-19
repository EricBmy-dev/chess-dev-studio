/* =====================================================
   CHESS.DEV STUDIO — VISION
   Trois exercices chronométrés pour mieux « voir » l'échiquier :
   1. Coordonnées : cliquer la case dont on donne le nom
   2. Couleur de case : claire ou foncée ?
   3. Cavalier : rejoindre une case en un minimum de sauts

   Records gardés dans localStorage (« chessdev-vision »).
===================================================== */

"use strict";

(function(){

    const CLE = "chessdev-vision";
    const DUREE = { coords: 30, couleur: 30, cavalier: 60 };

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v13-tool-vision": "Vision",
            "v13-bento-vision": "Coordinates, square colours and knight jumps: train your board sight against the clock.",
            "v13-vision-title": "Board vision",
            "v13-vision-intro": "Three short drills to see the board without thinking: find a square from its name, tell light from dark, and hop a knight across the board.",
            "v13-vision-board": "Training board",
            "v13-vision-coords": "Coordinates",
            "v13-vision-couleur": "Square colour",
            "v13-vision-cavalier": "Knight jumps",
            "v13-vision-aide-coords": "A square name appears: click it on the board before time runs out.",
            "v13-vision-aide-couleur": "A square name appears: is it light or dark?",
            "v13-vision-aide-cavalier": "Move the knight to the target square in as few jumps as possible. Perfect path: 2 points, longer: 1.",
            "v13-vision-blancs": "White view",
            "v13-vision-noirs": "Black view",
            "v13-vision-demarrer": "Start",
            "v13-vision-claire": "Light",
            "v13-vision-foncee": "Dark",
            "v13-vision-record": "Best",
            "v13-play-lead": "Ten tools, nothing to install. Pick a card and get going.",
            "v11-play-lead": "Ten tools, nothing to install. Pick a card and get going."
        });
    }

    const TXT = () => en() ? {
        pret: "Press Start to begin.",
        temps: s => `${s} s`,
        score: n => `Score: ${n}`,
        fin: (n, rec, nouveau) => nouveau ? `Time! ${n} points: new record!` : `Time! ${n} points (best: ${rec}).`,
        trouve: sq => `Find ${sq}`,
        case: sq => `Is ${sq} light or dark?`,
        cavalier: (a, b, n) => `Knight on ${a}: reach ${b} (best: ${n} ${n > 1 ? "jumps" : "jump"})`,
        sauts: n => `${n} ${n > 1 ? "jumps" : "jump"} so far`,
        case1: "Square",
        record: n => `Best: ${n}`
    } : {
        pret: "Appuyez sur Démarrer pour commencer.",
        temps: s => `${s} s`,
        score: n => `Score : ${n}`,
        fin: (n, rec, nouveau) => nouveau ? `Temps écoulé ! ${n} points : nouveau record !` : `Temps écoulé ! ${n} points (record : ${rec}).`,
        trouve: sq => `Trouvez ${sq}`,
        case: sq => `${sq} : case claire ou foncée ?`,
        cavalier: (a, b, n) => `Cavalier en ${a} : rejoignez ${b} (minimum : ${n} ${n > 1 ? "sauts" : "saut"})`,
        sauts: n => `${n} ${n > 1 ? "sauts" : "saut"} déjà`,
        case1: "Case",
        record: n => `Record : ${n}`
    };

    function lire(){
        try{ return JSON.parse(localStorage.getItem(CLE)) || {}; }catch(e){ return {}; }
    }
    function ecrire(o){
        try{ localStorage.setItem(CLE, JSON.stringify(o)); }catch(e){}
    }

    const etat = {
        mode: "coords", actif: false, fin: 0, tick: null,
        score: 0, cible: null, depart: null, sauts: 0, optimal: 0, courante: null
    };

    const nomCase = (f, r) => "abcdefgh"[f] + r;
    const claire = sq => ("abcdefgh".indexOf(sq[0]) + Number(sq[1])) % 2 === 0;
    const hasard = n => Math.floor(Math.random() * n);
    const caseAuHasard = () => nomCase(hasard(8), 1 + hasard(8));

    function construire(plateau){
        plateau.innerHTML = "";
        for(let r = 8; r >= 1; r--){
            for(let f = 0; f < 8; f++){
                const sq = nomCase(f, r);
                const c = document.createElement("div");
                c.className = "echiquier-case " + (claire(sq) ? "claire" : "sombre");
                c.dataset.square = sq;
                c.tabIndex = 0;
                c.setAttribute("role", "button");
                c.setAttribute("aria-label", TXT().case1);
                c.addEventListener("click", () => cliquer(sq));
                c.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); cliquer(sq); } });
                plateau.appendChild(c);
            }
        }
    }

    // Distance en sauts de cavalier (parcours en largeur)
    function distanceCavalier(a, b){
        const dep = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
        const vu = new Set([a]); let front = [a]; let d = 0;
        while(front.length){
            if(front.includes(b)) return d;
            const suiv = [];
            for(const sq of front){
                const f = "abcdefgh".indexOf(sq[0]), r = Number(sq[1]);
                for(const [df, dr] of dep){
                    const nf = f + df, nr = r + dr;
                    if(nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const n = nomCase(nf, nr);
                    if(!vu.has(n)){ vu.add(n); suiv.push(n); }
                }
            }
            front = suiv; d++;
        }
        return 0;
    }
    const estSaut = (a, b) => {
        const df = Math.abs("abcdefgh".indexOf(a[0]) - "abcdefgh".indexOf(b[0]));
        const dr = Math.abs(Number(a[1]) - Number(b[1]));
        return (df === 1 && dr === 2) || (df === 2 && dr === 1);
    };

    const plateau = () => $("#vision-plateau");
    const caseEl = sq => plateau().querySelector(`[data-square="${sq}"]`);
    const effacer = () => $$(".echiquier-case", plateau()).forEach(c => { c.innerHTML = ""; c.classList.remove("vision-bon", "vision-mauvais", "vision-cible", "vision-chemin"); });

    function flash(sq, classe){
        const c = caseEl(sq); if(!c) return;
        c.classList.add(classe);
        setTimeout(() => c.classList.remove(classe), 380);
    }

    function majStatut(){
        const t = TXT();
        const restant = Math.max(0, Math.ceil((etat.fin - Date.now()) / 1000));
        $("#vision-temps").textContent = etat.actif ? t.temps(restant) : t.temps(DUREE[etat.mode]);
        $("#vision-score").textContent = t.score(etat.score);
        const rec = (lire()[etat.mode] || 0);
        $("#vision-record").textContent = t.record(rec);
    }

    function nouvelleQuestion(){
        const t = TXT();
        const q = $("#vision-question");
        effacer();
        if(etat.mode === "coords"){
            let sq; do{ sq = caseAuHasard(); }while(sq === etat.cible);
            etat.cible = sq; q.textContent = t.trouve(sq);
        }else if(etat.mode === "couleur"){
            let sq; do{ sq = caseAuHasard(); }while(sq === etat.cible);
            etat.cible = sq; q.textContent = t.case(sq);
        }else{
            let a, b, d;
            do{ a = caseAuHasard(); b = caseAuHasard(); d = distanceCavalier(a, b); }while(d < 2 || d > 4);
            etat.depart = a; etat.cible = b; etat.courante = a; etat.sauts = 0; etat.optimal = d;
            caseEl(a).innerHTML = htmlPiece("wN");
            caseEl(b).classList.add("vision-cible");
            q.textContent = t.cavalier(a, b, d);
        }
    }

    // Question suivante après un court délai, annulée si l'exercice change entre-temps
    function plusTard(ms){
        const gen = etat.gen = (etat.gen || 0) + 1;
        setTimeout(() => { if(gen === etat.gen && etat.actif) nouvelleQuestion(); }, ms);
    }

    function repondreCouleur(claireReponse){
        if(!etat.actif || etat.mode !== "couleur") return;
        const bon = claire(etat.cible) === claireReponse;
        if(bon) etat.score++;
        else if(window.ChessSons) ChessSons.jouer("erreur");
        $("#vision-score").textContent = TXT().score(etat.score);
        $("#vision-retour").textContent = bon ? "✓" : "✗";
        $("#vision-retour").className = "vision-retour " + (bon ? "is-ok" : "is-ko");
        nouvelleQuestion();
    }

    function cliquer(sq){
        if(!etat.actif) return;
        if(etat.mode === "coords"){
            if(sq === etat.cible){
                etat.score++; flash(sq, "vision-bon");
                if(window.ChessSons) ChessSons.jouer("coup");
                $("#vision-retour").textContent = "✓"; $("#vision-retour").className = "vision-retour is-ok";
                $("#vision-score").textContent = TXT().score(etat.score);
                plusTard(120);
            }else{
                flash(sq, "vision-mauvais");
                if(window.ChessSons) ChessSons.jouer("erreur");
                $("#vision-retour").textContent = "✗"; $("#vision-retour").className = "vision-retour is-ko";
            }
        }else if(etat.mode === "cavalier"){
            if(!estSaut(etat.courante, sq)){ flash(sq, "vision-mauvais"); return; }
            caseEl(etat.courante).innerHTML = "";
            caseEl(etat.courante).classList.add("vision-chemin");
            etat.courante = sq; etat.sauts++;
            caseEl(sq).innerHTML = htmlPiece("wN");
            if(window.ChessSons) ChessSons.jouer("coup");
            if(sq === etat.cible){
                etat.score += etat.sauts === etat.optimal ? 2 : 1;
                $("#vision-score").textContent = TXT().score(etat.score);
                $("#vision-retour").textContent = etat.sauts === etat.optimal ? "✓✓" : "✓";
                $("#vision-retour").className = "vision-retour is-ok";
                plusTard(350);
            }else{
                $("#vision-retour").textContent = TXT().sauts(etat.sauts);
                $("#vision-retour").className = "vision-retour";
            }
        }
    }

    function terminer(){
        etat.actif = false;
        clearInterval(etat.tick);
        const donnees = lire();
        const rec = donnees[etat.mode] || 0;
        const nouveau = etat.score > rec;
        if(nouveau){ donnees[etat.mode] = etat.score; ecrire(donnees); }
        $("#vision-question").textContent = TXT().fin(etat.score, Math.max(rec, etat.score), nouveau);
        $("#vision-demarrer").hidden = false;
        $$(".vision-rep").forEach(b => { b.hidden = true; });
        effacer();
        majStatut();
        if(window.ChessProgres && ChessProgres.rafraichirBadges) ChessProgres.rafraichirBadges();
        if(window.ChessSons) ChessSons.jouer("fin");
    }

    function demarrer(){
        etat.gen = (etat.gen || 0) + 1;
        etat.actif = true; etat.score = 0; etat.cible = null;
        etat.fin = Date.now() + DUREE[etat.mode] * 1000;
        $("#vision-demarrer").hidden = true;
        $$(".vision-rep").forEach(b => { b.hidden = etat.mode !== "couleur"; });
        $("#vision-retour").textContent = "";
        nouvelleQuestion(); majStatut();
        clearInterval(etat.tick);
        etat.tick = setInterval(() => {
            if(Date.now() >= etat.fin) terminer(); else majStatut();
        }, 200);
    }

    function changerMode(mode){
        etat.gen = (etat.gen || 0) + 1;
        if(etat.actif){ etat.actif = false; clearInterval(etat.tick); }
        etat.mode = mode;
        $$("[data-vision-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.visionMode === mode)));
        $$(".vision-aide").forEach(p => { p.hidden = p.dataset.visionAide !== mode; });
        $("#vision-plateau").classList.toggle("vision-sans-plateau", mode === "couleur");
        $("#vision-demarrer").hidden = false;
        $$(".vision-rep").forEach(b => { b.hidden = true; });
        $("#vision-question").textContent = TXT().pret;
        $("#vision-retour").textContent = "";
        effacer(); etat.score = 0; majStatut();
    }

    function init(){
        const p = plateau();
        if(!p) return;
        construire(p);
        $$("[data-vision-mode]").forEach(b => b.addEventListener("click", () => changerMode(b.dataset.visionMode)));
        $("#vision-demarrer").addEventListener("click", demarrer);
        $("#vision-claire").addEventListener("click", () => repondreCouleur(true));
        $("#vision-foncee").addEventListener("click", () => repondreCouleur(false));
        $$("[data-vision-vue]").forEach(b => b.addEventListener("click", () => {
            const noir = b.dataset.visionVue === "b";
            p.classList.toggle("retourne", noir);
            $$("[data-vision-vue]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        }));
        document.addEventListener("keydown", e => {
            if(!etat.actif || etat.mode !== "couleur" || e.ctrlKey || e.metaKey || e.altKey) return;
            if(e.key === "ArrowLeft") repondreCouleur(true);
            else if(e.key === "ArrowRight") repondreCouleur(false);
        });
        document.addEventListener("langue:change", () => {
            $$(".echiquier-case", p).forEach(c => c.setAttribute("aria-label", TXT().case1));
            if(etat.actif) nouvelleQuestion(); else changerMode(etat.mode);
        });
        changerMode("coords");
        brancherBadges();
    }

    function brancherBadges(){
        if(!window.ChessProgres || !ChessProgres.ajouterBadges) return;
        ChessProgres.ajouterBadges([
            { id: "vision-coords", icone: "b", fr: ["Œil de lynx", "30 coordonnées en 30 secondes"], en: ["Eagle eye", "30 coordinates in 30 seconds"], test: c => c.visionCoords >= 30 },
            { id: "vision-cavalier", icone: "n", fr: ["Cavalier agile", "10 points au saut du cavalier"], en: ["Nimble knight", "10 points in the knight drill"], test: c => c.visionCavalier >= 10 }
        ], () => { const v = lire(); return { visionCoords: v.coords || 0, visionCavalier: v.cavalier || 0 }; });
    }

    window.ChessVision = { distanceCavalier, claire };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();
