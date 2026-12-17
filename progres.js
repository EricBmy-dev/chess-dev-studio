/* =====================================================
   CHESS.DEV STUDIO — PROGRÈS
   1. Suivi des puzzles et du quiz (localStorage)
   2. Page « Mes stats »

   Tout reste sur l'appareil : rien n'est envoyé.
===================================================== */

"use strict";

(function(){

    const CLE = "chessdev-progres";

    const CLASSEMENT_DEPART = 1000;

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const $ = (sel, root = document) => root.querySelector(sel);

    function lire(cle, defaut){
        try{ const v = JSON.parse(localStorage.getItem(cle)); return v === null || v === undefined ? defaut : v; }
        catch(e){ return defaut; }
    }

    function ecrire(cle, valeur){
        try{ localStorage.setItem(cle, JSON.stringify(valeur)); }catch(e){ /* stockage plein ou bloqué */ }
    }

    function lireProgres(){

        const p = lire(CLE, {});
        const base = typeof p === "object" && p ? p : {};

        base.puzzles = Object.assign({ resolus: {}, reussites: 0, echecs: 0, premiers: 0, classement: CLASSEMENT_DEPART, comptes: 0 }, base.puzzles || {});
        base.quiz = Object.assign({ meilleur: 0, total: 0, parties: 0, dernier: null }, base.quiz || {});

        return base;

    }

    const ecouteurs = [];

    function changer(maj){

        const p = lireProgres();
        const retour = maj(p);
        ecrire(CLE, p);
        ecouteurs.forEach(fn => fn(p));
        rendre();
        return retour;

    }

    /* -------- 1. API utilisée par les puzzles et le quiz -------- */

    const ChessProgres = {

        lire: lireProgres,

        changer,

        surChangement(fn){ ecouteurs.push(fn); },

        // reussi : puzzle trouvé ; dejaRate : une erreur avant sur ce même puzzle.
        // Classement façon Elo : seule la première tentative d'un puzzle jamais résolu compte.
        noterPuzzle(categorie, cle, reussi, dejaRate, cote){
            return changer(p => {
                let delta = 0;
                const compte = !p.puzzles.resolus[cle] && !(reussi && dejaRate) && typeof cote === "number";
                if(compte){
                    const attendu = 1 / (1 + Math.pow(10, (cote - p.puzzles.classement) / 400));
                    const k = p.puzzles.comptes < 30 ? 32 : 20;
                    delta = Math.round(k * ((reussi ? 1 : 0) - attendu));
                    p.puzzles.classement = Math.max(100, p.puzzles.classement + delta);
                    p.puzzles.comptes++;
                }
                if(reussi){
                    p.puzzles.reussites++;
                    if(!dejaRate) p.puzzles.premiers++;
                    p.puzzles.resolus[cle] = true;
                }else{
                    p.puzzles.echecs++;
                }
                p.dernierPuzzle = { cle, reussi: !!reussi, dejaRate: !!dejaRate, delta, date: Date.now() };
                return p.dernierPuzzle;
            });
        },

        noterQuiz(score, total){
            changer(p => {
                p.quiz.parties++;
                p.quiz.total = total;
                p.quiz.meilleur = Math.max(p.quiz.meilleur, score);
                p.quiz.dernier = score;
            });
        }

    };

    window.ChessProgres = ChessProgres;

    /* -------- 2. Page « Mes stats » -------- */

    const TXT = {
        fr: {
            serie: "Série du jour",
            jours: n => n > 1 ? "jours" : "jour",
            record: n => `Record : ${n} ${n > 1 ? "jours" : "jour"}`,
            serieVide: "Résolvez le puzzle du jour pour lancer une série.",
            puzzles: "Puzzles",
            resolus: n => n > 1 ? "résolus" : "résolu",
            sur: t => `sur ${t} puzzles`,
            premier: p => `${p} % trouvés du premier coup`,
            classement: "Classement",
            rush: "Puzzle Rush",
            rushRecord: "Record",
            rushParties: n => `${n} ${n > 1 ? "séries jouées" : "série jouée"}`,
            quiz: "Quiz",
            quizMeilleur: (s, t) => `${s} / ${t}`,
            quizParties: n => `${n} ${n > 1 ? "quiz terminés" : "quiz terminé"}`,
            parties: "Parties contre l'ordinateur",
            jouees: n => `${n} ${n > 1 ? "parties" : "partie"}`,
            victoires: "Victoires",
            nulles: "Nulles",
            defaites: "Défaites",
            parNiveau: "Par niveau",
            niveau: n => `Niveau ${n}`,
            indices: n => `${n} ${n > 1 ? "indices utilisés" : "indice utilisé"}`,
            deux: n => `${n} ${n > 1 ? "parties" : "partie"} à deux`,
            recentes: "Dernières parties",
            aucune: "Pas encore de partie terminée.",
            vsOrdi: n => `Stockfish niv. ${n}`,
            aDeux: "À deux",
            res: { g: "Victoire", p: "Défaite", n: "Nulle", w: "Blancs gagnent", b: "Noirs gagnent" },
            coups: n => `${Math.ceil(n / 2)} coups`,
            vide: "Rien encore : jouez une partie, un puzzle ou le quiz, vos chiffres apparaîtront ici.",
            effacer: "Effacer mes stats",
            confirmer: "Effacer toutes vos statistiques sur cet appareil ? Votre partie en cours est conservée.",
            jouer: "Jouer",
            sansDonnee: "–"
        },
        en: {
            serie: "Daily streak",
            jours: n => n > 1 ? "days" : "day",
            record: n => `Best: ${n} ${n > 1 ? "days" : "day"}`,
            serieVide: "Solve the daily puzzle to start a streak.",
            puzzles: "Puzzles",
            resolus: () => "solved",
            sur: t => `out of ${t} puzzles`,
            premier: p => `${p}% solved on the first try`,
            classement: "Rating",
            rush: "Puzzle Rush",
            rushRecord: "Best",
            rushParties: n => `${n} ${n > 1 ? "runs" : "run"} played`,
            quiz: "Quiz",
            quizMeilleur: (s, t) => `${s} / ${t}`,
            quizParties: n => `${n} ${n > 1 ? "quizzes" : "quiz"} completed`,
            parties: "Games against the computer",
            jouees: n => `${n} ${n > 1 ? "games" : "game"}`,
            victoires: "Wins",
            nulles: "Draws",
            defaites: "Losses",
            parNiveau: "By level",
            niveau: n => `Level ${n}`,
            indices: n => `${n} ${n > 1 ? "hints" : "hint"} used`,
            deux: n => `${n} two-player ${n > 1 ? "games" : "game"}`,
            recentes: "Recent games",
            aucune: "No finished games yet.",
            vsOrdi: n => `Stockfish lvl ${n}`,
            aDeux: "Two players",
            res: { g: "Win", p: "Loss", n: "Draw", w: "White wins", b: "Black wins" },
            coups: n => `${Math.ceil(n / 2)} moves`,
            vide: "Nothing yet: play a game, a puzzle or the quiz and your numbers will show up here.",
            effacer: "Reset my stats",
            confirmer: "Erase all your stats on this device? Your current game is kept.",
            jouer: "Play",
            sansDonnee: "–"
        }
    };

    const T = () => TXT[en() ? "en" : "fr"];

    function cleJour(d){
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function serie(){
        const s = lire("chessdev-daily", null);
        if(!s || !s.jours) return { n: 0, record: 0 };
        const d = new Date();
        if(!(s.jours[cleJour(d)] || {}).ok) d.setDate(d.getDate() - 1);
        let n = 0;
        while((s.jours[cleJour(d)] || {}).ok){ n++; d.setDate(d.getDate() - 1); }
        return { n, record: Math.max(s.record || 0, n) };
    }

    function totalPuzzles(){
        try{ return Object.values(ENSEMBLES_PUZZLES).reduce((t, l) => t + l.length, 0); }
        catch(e){ return 0; }
    }

    const echapper = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    function rendre(){

        const racine = $("#stats-contenu");

        if(!racine) return;

        const t = T();
        const p = lireProgres();
        const sr = serie();
        const rushRecord = Number(lire("chessdev-rush-record", 0)) || 0;
        const rushParties = Number(lire("chessdev-rush-parties", 0)) || 0;
        const histo = (h => Array.isArray(h) ? h : [])(lire("chessdev-historique", []));

        const ordi = histo.filter(h => h.mode === "ordi");
        const deux = histo.filter(h => h.mode === "deux");
        const compte = r => ordi.filter(h => h.resultat === r).length;
        const g = compte("g"), n = compte("n"), d = compte("p");
        const indices = histo.reduce((s, h) => s + (Number(h.indices) || 0), 0);

        const nbResolus = Object.keys(p.puzzles.resolus).length;
        const essaisUniques = p.puzzles.premiers + p.puzzles.echecs;
        const tauxPremier = essaisUniques ? Math.round(p.puzzles.premiers / essaisUniques * 100) : null;

        const rien = !histo.length && !p.puzzles.reussites && !p.puzzles.echecs && !p.quiz.parties && !rushParties && !rushRecord && !sr.record;

        const pct = v => ordi.length ? (v / ordi.length * 100).toFixed(1) : 0;

        // Par niveau
        let niveaux = "";
        for(let i = 1; i <= 5; i++){
            const l = ordi.filter(h => h.niveau === i);
            if(!l.length) continue;
            const v = l.filter(h => h.resultat === "g").length;
            niveaux += `<li><span>${t.niveau(i)}</span><span class="stats-niv-barre" aria-hidden="true"><i style="width:${(v / l.length * 100).toFixed(1)}%"></i></span><strong>${v} / ${l.length}</strong></li>`;
        }

        const dateCourte = ms => new Date(ms).toLocaleDateString(en() ? "en-US" : "fr-FR", { day: "numeric", month: "short" });

        const recentes = histo.slice(-8).reverse().map(h => {
            const adv = h.mode === "deux" ? t.aDeux : t.vsOrdi(h.niveau);
            const cls = h.resultat === "g" ? "is-win" : h.resultat === "p" ? "is-loss" : h.resultat === "n" ? "is-draw" : "";
            return `<li class="${cls}"><span class="stats-res">${t.res[h.resultat] || ""}</span><span>${echapper(adv)}</span><span>${t.coups(h.coups || 0)}</span><time datetime="${new Date(h.date).toISOString()}">${dateCourte(h.date)}</time></li>`;
        }).join("");

        racine.innerHTML = `
            ${rien ? `<p class="stats-vide">${t.vide} <a class="btn btn-primary" href="#/jouer">${t.jouer} <span aria-hidden="true">↗</span></a></p>` : ""}
            <div class="stats-grille">
                <article class="stats-carte stats-carte--serie">
                    <h2 class="stats-titre">${t.serie}</h2>
                    <p class="stats-grand"><strong>${sr.n}</strong> <span>${t.jours(sr.n)}</span></p>
                    <p class="stats-sous">${sr.record ? t.record(sr.record) : t.serieVide}</p>
                </article>
                <article class="stats-carte stats-carte--puzzles">
                    <h2 class="stats-titre">${t.puzzles}</h2>
                    <p class="stats-grand"><strong>${Math.round(p.puzzles.classement)}</strong> <span>${t.classement}</span></p>
                    <p class="stats-sous">${nbResolus} ${t.resolus(nbResolus)} ${t.sur(totalPuzzles())}${tauxPremier !== null ? " · " + t.premier(tauxPremier) : ""}</p>
                </article>
                <article class="stats-carte stats-carte--rush">
                    <h2 class="stats-titre">${t.rush}</h2>
                    <p class="stats-grand"><strong>${rushRecord}</strong> <span>${t.rushRecord}</span></p>
                    <p class="stats-sous">${t.rushParties(rushParties)}</p>
                </article>
                <article class="stats-carte stats-carte--quiz">
                    <h2 class="stats-titre">${t.quiz}</h2>
                    <p class="stats-grand"><strong>${p.quiz.parties ? t.quizMeilleur(p.quiz.meilleur, p.quiz.total) : t.sansDonnee}</strong></p>
                    <p class="stats-sous">${t.quizParties(p.quiz.parties)}</p>
                </article>
                <article class="stats-carte stats-carte--parties">
                    <h2 class="stats-titre">${t.parties}</h2>
                    <p class="stats-grand"><strong>${ordi.length}</strong> <span>${t.jouees(ordi.length).replace(/^\d+\s/, "")}</span></p>
                    <div class="stats-vnd" role="img" aria-label="${t.victoires} ${g}, ${t.nulles} ${n}, ${t.defaites} ${d}">
                        <i class="v" style="flex-basis:${pct(g)}%"></i><i class="n" style="flex-basis:${pct(n)}%"></i><i class="d" style="flex-basis:${pct(d)}%"></i>
                    </div>
                    <ul class="stats-legende">
                        <li><i class="v"></i>${t.victoires} <strong>${g}</strong></li>
                        <li><i class="n"></i>${t.nulles} <strong>${n}</strong></li>
                        <li><i class="d"></i>${t.defaites} <strong>${d}</strong></li>
                    </ul>
                    ${niveaux ? `<h3 class="stats-titre stats-titre--petit">${t.parNiveau}</h3><ul class="stats-niveaux">${niveaux}</ul>` : ""}
                    <p class="stats-sous">${t.indices(indices)}${deux.length ? " · " + t.deux(deux.length) : ""}</p>
                </article>
                <article class="stats-carte stats-carte--recentes">
                    <h2 class="stats-titre">${t.recentes}</h2>
                    ${recentes ? `<ul class="stats-recentes">${recentes}</ul>` : `<p class="stats-sous">${t.aucune}</p>`}
                </article>
            </div>
            ${rien ? "" : `<p class="stats-actions"><button type="button" class="echiquier-btn" id="stats-effacer">${t.effacer}</button></p>`}
        `;

        const effacer = $("#stats-effacer", racine);

        if(effacer) effacer.addEventListener("click", () => {
            if(!window.confirm(T().confirmer)) return;
            ["chessdev-progres", "chessdev-historique", "chessdev-rush-record", "chessdev-rush-parties", "chessdev-daily"]
                .forEach(k => { try{ localStorage.removeItem(k); }catch(e){} });
            rendre();
        });

    }

    document.addEventListener("outil:affiche", e => { if(e.detail === "stats") rendre(); });
    document.addEventListener("langue:change", rendre);
    document.addEventListener("partie:terminee", rendre);
    window.addEventListener("storage", rendre);

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", rendre);
    else rendre();

    window.ChessStats = { rendre };

})();
