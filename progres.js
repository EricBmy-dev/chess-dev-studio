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

    const JOUR = 24 * 3600 * 1000;

    const INTERVALLES = [1, 3, 7, 14, 30];

    const JAMAIS = 8.64e15;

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

        // Erreurs relevées par la revue de partie : elles deviennent des puzzles,
        // revus à intervalles croissants (1, 3, 7, 14 puis 30 jours) tant qu'ils ne sont pas maîtrisés.
        ajouterErreurs(liste){
            return changer(p => {
                p.erreurs = Array.isArray(p.erreurs) ? p.erreurs : [];
                let n = 0;
                liste.forEach(e => {
                    const cle = e.fen.split(" ").slice(0, 2).join(" ");
                    if(p.erreurs.some(x => x.fen.split(" ").slice(0, 2).join(" ") === cle)) return;
                    p.erreurs.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: Date.now(), boite: 0, prochaine: 0 }, e));
                    n++;
                });
                // Au-delà de 150, on oublie d'abord les plus anciennes déjà maîtrisées
                while(p.erreurs.length > 150){
                    const i = p.erreurs.findIndex(x => x.boite >= INTERVALLES.length);
                    p.erreurs.splice(i === -1 ? 0 : i, 1);
                }
                return n;
            });
        },

        noterErreur(id, reussi, dejaRate){
            return changer(p => {
                const e = (p.erreurs || []).find(x => x.id === id);
                if(!e) return null;
                if(reussi && !dejaRate){
                    e.boite = Math.min(INTERVALLES.length, (e.boite || 0) + 1);
                    e.prochaine = e.boite >= INTERVALLES.length ? JAMAIS : Date.now() + INTERVALLES[e.boite - 1] * JOUR;
                }else if(!reussi){
                    e.boite = 0;
                    e.prochaine = 0;
                }
                if(reussi) p.erreursResolues = (p.erreursResolues || 0) + 1;
                return e;
            });
        },

        // Les erreurs, celles à revoir d'abord
        erreurs(){
            const l = (lireProgres().erreurs || []).slice();
            const maintenant = Date.now();
            const due = e => (e.prochaine || 0) <= maintenant && e.boite < INTERVALLES.length;
            return l.sort((a, b) => (due(b) - due(a)) || ((a.prochaine || 0) - (b.prochaine || 0)) || (b.date - a.date))
                .map(e => Object.assign({}, e, { due: due(e), maitrisee: e.boite >= INTERVALLES.length }));
        },

        supprimerErreur(id){
            changer(p => { p.erreurs = (p.erreurs || []).filter(x => x.id !== id); });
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
            sansDonnee: "–",
            erreurs: "Mes erreurs",
            aRevoir: "à revoir",
            erreursSous: (n, m) => n ? `${n} ${n > 1 ? "positions enregistrées" : "position enregistrée"} · ${m} ${m > 1 ? "maîtrisées" : "maîtrisée"}` : "Revoyez une partie : vos erreurs deviendront des puzzles.",
            retravailler: "Retravailler",
            badges: "Badges",
            badgesSous: (n, t) => `${n} sur ${t} débloqués`,
            verrouille: "à débloquer",
            sauvegarde: "Sauvegarde",
            sauvegardeTexte: "Votre progression vit dans ce navigateur. Exportez-la dans un fichier pour la garder ou la transférer sur un autre appareil.",
            exporter: "Exporter ma progression",
            importer: "Importer une sauvegarde",
            importOk: "Sauvegarde importée. Rechargement…",
            importKo: "Ce fichier n'est pas une sauvegarde Chess-dev Studio valide.",
            confirmerImport: n => `Remplacer votre progression actuelle par cette sauvegarde (${n}) ?`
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
            sansDonnee: "–",
            erreurs: "My mistakes",
            aRevoir: "to review",
            erreursSous: (n, m) => n ? `${n} ${n > 1 ? "positions saved" : "position saved"} · ${m} mastered` : "Review a game: your mistakes will become puzzles.",
            retravailler: "Practise",
            badges: "Badges",
            badgesSous: (n, t) => `${n} of ${t} unlocked`,
            verrouille: "locked",
            sauvegarde: "Backup",
            sauvegardeTexte: "Your progress lives in this browser. Export it to a file to keep it safe or move it to another device.",
            exporter: "Export my progress",
            importer: "Import a backup",
            importOk: "Backup imported. Reloading…",
            importKo: "This file is not a valid Chess-dev Studio backup.",
            confirmerImport: n => `Replace your current progress with this backup (${n})?`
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

    /* -------- Badges : calculés à partir des données, rien de plus à stocker -------- */

    const BADGES = [
        { id: "premier-puzzle", icone: "p", fr: ["Premier pas", "Résoudre un puzzle"], en: ["First step", "Solve a puzzle"], test: c => c.resolus >= 1 },
        { id: "puzzles-25", icone: "n", fr: ["Chasseur de mats", "Résoudre 25 puzzles"], en: ["Mate hunter", "Solve 25 puzzles"], test: c => c.resolus >= 25 },
        { id: "puzzles-100", icone: "q", fr: ["Tacticien", "Résoudre 100 puzzles"], en: ["Tactician", "Solve 100 puzzles"], test: c => c.resolus >= 100 },
        { id: "classement-1200", icone: "b", fr: ["En progrès", "Atteindre 1200 au classement"], en: ["On the rise", "Reach a 1200 rating"], test: c => c.classement >= 1200 },
        { id: "classement-1500", icone: "r", fr: ["Fort joueur", "Atteindre 1500 au classement"], en: ["Strong player", "Reach a 1500 rating"], test: c => c.classement >= 1500 },
        { id: "serie-3", icone: "p", fr: ["Régulier", "3 jours de suite au puzzle du jour"], en: ["Regular", "3-day daily puzzle streak"], test: c => c.serie >= 3 },
        { id: "serie-7", icone: "k", fr: ["Semaine parfaite", "7 jours de suite au puzzle du jour"], en: ["Perfect week", "7-day daily puzzle streak"], test: c => c.serie >= 7 },
        { id: "victoire", icone: "k", fr: ["Première victoire", "Battre l'ordinateur"], en: ["First win", "Beat the computer"], test: c => c.victoireMax >= 1 },
        { id: "victoire-3", icone: "r", fr: ["Solide", "Battre le niveau 3"], en: ["Solid", "Beat level 3"], test: c => c.victoireMax >= 3 },
        { id: "victoire-5", icone: "q", fr: ["Maître", "Battre le niveau 5"], en: ["Master", "Beat level 5"], test: c => c.victoireMax >= 5 },
        { id: "rush-10", icone: "n", fr: ["Rapide", "10 points au Puzzle Rush"], en: ["Quick", "Score 10 in Puzzle Rush"], test: c => c.rush >= 10 },
        { id: "rush-20", icone: "b", fr: ["Éclair", "20 points au Puzzle Rush"], en: ["Lightning", "Score 20 in Puzzle Rush"], test: c => c.rush >= 20 },
        { id: "quiz-parfait", icone: "q", fr: ["Incollable", "Sans faute au quiz"], en: ["Know-it-all", "Perfect quiz score"], test: c => c.quizParfait },
        { id: "parcours", icone: "p", fr: ["Diplômé", "Terminer le parcours débutant"], en: ["Graduate", "Finish the beginner path"], test: c => c.parcours >= 10 },
        { id: "erreurs-5", icone: "r", fr: ["Autocritique", "Maîtriser 5 de vos erreurs"], en: ["Self-critic", "Master 5 of your mistakes"], test: c => c.erreursMaitrisees >= 5 }
    ];

    // Les autres modules (finales, répertoire) ajoutent leurs propres badges
    const ajoutsContexte = [];

    function contexteBadges(){

        const p = lireProgres();
        const histo = (h => Array.isArray(h) ? h : [])(lire("chessdev-historique", []));
        const victoires = histo.filter(h => h.mode === "ordi" && h.resultat === "g").map(h => Number(h.niveau) || 0);

        const c = {
            resolus: Object.keys(p.puzzles.resolus).length,
            classement: p.puzzles.classement,
            serie: serie().record,
            victoireMax: victoires.length ? Math.max(...victoires) : 0,
            rush: Number(lire("chessdev-rush-record", 0)) || 0,
            quizParfait: p.quiz.parties > 0 && p.quiz.meilleur >= p.quiz.total && p.quiz.total > 0,
            parcours: Object.keys(p.parcours || {}).length,
            erreursMaitrisees: (p.erreurs || []).filter(e => e.boite >= INTERVALLES.length).length
        };

        ajoutsContexte.forEach(fn => { try{ Object.assign(c, fn(p)); }catch(e){} });

        return c;

    }

    function badgesObtenus(){
        const c = contexteBadges();
        return BADGES.map(b => Object.assign({}, b, { ok: !!b.test(c) }));
    }

    ChessProgres.badges = badgesObtenus;
    ChessProgres.ajouterBadges = (liste, contexte) => { BADGES.push(...liste); if(contexte) ajoutsContexte.push(contexte); rendre(); };

    /* -------- Sauvegarde : export et import de toutes les données du site -------- */

    const PREFIXE = "chessdev-";

    function exporter(){

        const donnees = {};

        for(let i = 0; i < localStorage.length; i++){
            const k = localStorage.key(i);
            if(k && k.startsWith(PREFIXE)) donnees[k] = localStorage.getItem(k);
        }

        const fichier = { app: "chess-dev-studio", version: 1, date: new Date().toISOString(), donnees };
        const blob = new Blob([JSON.stringify(fichier, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const d = new Date();
        a.href = url;
        a.download = `chessdev-sauvegarde-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }

    // Renvoie le nombre de clés écrites, ou lève une erreur si le fichier n'est pas valide
    function importer(texte, confirmer = true){

        let f;
        try{ f = JSON.parse(texte); }catch(e){ throw new Error("json"); }

        if(!f || f.app !== "chess-dev-studio" || typeof f.donnees !== "object" || !f.donnees) throw new Error("format");

        const cles = Object.keys(f.donnees).filter(k => k.startsWith(PREFIXE) && typeof f.donnees[k] === "string");
        if(!cles.length) throw new Error("vide");

        const quand = f.date ? new Date(f.date).toLocaleDateString(en() ? "en-US" : "fr-FR") : "?";
        if(confirmer && !window.confirm(T().confirmerImport(quand))) return 0;

        // On remplace tout : les anciennes clés du site sont retirées
        const anciennes = [];
        for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith(PREFIXE)) anciennes.push(k); }
        anciennes.forEach(k => localStorage.removeItem(k));
        cles.forEach(k => localStorage.setItem(k, f.donnees[k]));

        return cles.length;

    }

    ChessProgres.exporter = exporter;
    ChessProgres.importer = importer;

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

        const erreurs = p.erreurs || [];
        const erreursDues = ChessProgres.erreurs().filter(e => e.due).length;
        const erreursMait = erreurs.filter(e => e.boite >= INTERVALLES.length).length;
        const badges = badgesObtenus();
        const nbBadges = badges.filter(b => b.ok).length;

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
                <article class="stats-carte stats-carte--erreurs">
                    <h2 class="stats-titre">${t.erreurs}</h2>
                    <p class="stats-grand"><strong>${erreursDues}</strong> <span>${t.aRevoir}</span></p>
                    <p class="stats-sous">${t.erreursSous(erreurs.length, erreursMait)}</p>
                    ${erreurs.length ? `<a class="text-link" href="#/jouer/puzzles" data-puzzles-erreurs>${t.retravailler} <span aria-hidden="true">↗</span></a>` : ""}
                </article>
                <article class="stats-carte stats-carte--badges">
                    <h2 class="stats-titre">${t.badges}</h2>
                    <p class="stats-sous">${t.badgesSous(nbBadges, badges.length)}</p>
                    <ul class="stats-badges">
                        ${badges.map(b => {
                            const [nom, desc] = b[en() ? "en" : "fr"];
                            return `<li class="stats-badge${b.ok ? " is-ok" : ""}"><svg class="stats-badge-icone" viewBox="0 0 45 45" aria-hidden="true"><use href="#pc-${b.icone}"/></svg><span><strong>${nom}</strong><small>${desc}${b.ok ? "" : ` · ${t.verrouille}`}</small></span></li>`;
                        }).join("")}
                    </ul>
                </article>
                <article class="stats-carte stats-carte--sauvegarde">
                    <h2 class="stats-titre">${t.sauvegarde}</h2>
                    <p class="stats-sous">${t.sauvegardeTexte}</p>
                    <div class="stats-sauvegarde-actions">
                        <button type="button" class="btn btn-primary btn-sm" id="stats-exporter">${t.exporter}</button>
                        <label class="echiquier-btn stats-importer">${t.importer}<input type="file" id="stats-importer" accept=".json,application/json" class="sr-only"></label>
                    </div>
                    <p class="stats-sous stats-import-message" id="stats-import-message" aria-live="polite" hidden></p>
                </article>
            </div>
            ${rien ? "" : `<p class="stats-actions"><button type="button" class="echiquier-btn" id="stats-effacer">${t.effacer}</button></p>`}
        `;

        $("#stats-exporter", racine).addEventListener("click", exporter);

        $("#stats-importer", racine).addEventListener("change", e => {
            const f = e.target.files && e.target.files[0];
            if(!f) return;
            const msg = $("#stats-import-message", racine);
            f.text().then(texte => {
                let n;
                try{ n = importer(texte); }
                catch(err){ msg.hidden = false; msg.textContent = T().importKo; msg.className = "stats-sous stats-import-message is-ko"; return; }
                if(!n) return;
                msg.hidden = false;
                msg.textContent = T().importOk;
                msg.className = "stats-sous stats-import-message is-ok";
                setTimeout(() => location.reload(), 700);
            });
        });

        const effacer = $("#stats-effacer", racine);

        if(effacer) effacer.addEventListener("click", () => {
            if(!window.confirm(T().confirmer)) return;
            // Le parcours d'apprentissage est gardé : ce n'est pas une statistique
            const parcours = lireProgres().parcours;
            ["chessdev-progres", "chessdev-historique", "chessdev-rush-record", "chessdev-rush-parties", "chessdev-daily"]
                .forEach(k => { try{ localStorage.removeItem(k); }catch(e){} });
            if(parcours) ecrire(CLE, { parcours });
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

/* =====================================================
   PARCOURS D'APPRENTISSAGE (espace Apprendre)
   Dix leçons courtes, chacune terminée par un exercice
===================================================== */

(function(){

    if(typeof parserFEN !== "function") return;

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const DEPART = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    // type "quiz" : bonne réponse = indice dans choix ; type "coup" : coups UCI acceptés ; type "mat" : tout mat en 1
    const LECONS = [
        {
            id: "echiquier", type: "quiz", fen: DEPART, bonne: 1,
            fr: { titre: "L'échiquier", texte: ["L'échiquier est un carré de 8 colonnes (a à h) et 8 rangées (1 à 8). Chaque case a un nom : la colonne puis la rangée, comme e4.", "On le pose toujours avec une case blanche dans le coin en bas à droite. Les blancs commencent la partie."], question: "Combien de cases compte un échiquier ?", choix: ["32", "64", "100"], bravo: "Exact : 8 × 8 = 64 cases, 32 claires et 32 foncées." },
            en: { titre: "The board", texte: ["The board is a square of 8 files (a to h) and 8 ranks (1 to 8). Each square has a name: the file then the rank, like e4.", "It is always set with a light square in the bottom-right corner. White moves first."], question: "How many squares are on a chessboard?", choix: ["32", "64", "100"], bravo: "Right: 8 × 8 = 64 squares, 32 light and 32 dark." }
        },
        {
            id: "pieces", type: "coup", fen: "4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1", attendus: ["c3d5"],
            fr: { titre: "Comment bougent les pièces", texte: ["La tour va en ligne droite, le fou en diagonale, la dame fait les deux. Le roi avance d'une seule case dans toutes les directions.", "Le cavalier est à part : il saute en « L » (deux cases puis une sur le côté), par-dessus les autres pièces."], question: "Avec le cavalier, capturez la dame noire.", bravo: "Bien vu : le cavalier saute de c3 à d5 et prend la dame." },
            en: { titre: "How the pieces move", texte: ["The rook moves in straight lines, the bishop diagonally, the queen both. The king steps one square in any direction.", "The knight is different: it jumps in an \u201cL\u201d (two squares, then one to the side), over other pieces."], question: "With the knight, capture the black queen.", bravo: "Nice: the knight jumps from c3 to d5 and takes the queen." }
        },
        {
            id: "valeur", type: "quiz", fen: "4k3/8/8/8/8/8/8/R2BK1N1 w - - 0 1", bonne: 0,
            fr: { titre: "La valeur des pièces", texte: ["Pour savoir si un échange est bon, on compte en points : pion 1, cavalier 3, fou 3, tour 5, dame 9. Le roi n'a pas de prix : le perdre, c'est perdre la partie.", "Ce n'est qu'un repère : une pièce active vaut souvent plus qu'une pièce passive."], question: "Qu'est-ce qui vaut le plus de points ?", choix: ["Une tour", "Un fou et un pion", "Un cavalier"], bravo: "Oui : la tour vaut 5, contre 4 pour fou + pion et 3 pour le cavalier." },
            en: { titre: "Piece values", texte: ["To judge a trade, count points: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king is priceless: losing it means losing the game.", "It's only a guide: an active piece is often worth more than a passive one."], question: "Which is worth the most points?", choix: ["A rook", "A bishop and a pawn", "A knight"], bravo: "Yes: the rook is worth 5, against 4 for bishop + pawn and 3 for the knight." }
        },
        {
            id: "promotion", type: "coup", fen: "8/4P1k1/8/8/8/8/8/4K3 w - - 0 1", attendus: ["e7e8q"],
            fr: { titre: "La promotion", texte: ["Le pion avance d'une case (deux depuis sa case de départ) et prend en diagonale. Il ne recule jamais.", "Quand il atteint la dernière rangée, il se transforme : presque toujours en dame, la pièce la plus forte."], question: "Poussez le pion jusqu'à la 8e rangée pour en faire une dame.", bravo: "Promotion ! Le pion devient une dame (ici, elle est choisie automatiquement)." },
            en: { titre: "Promotion", texte: ["The pawn moves one square forward (two from its starting square) and captures diagonally. It never moves back.", "When it reaches the last rank it is promoted: almost always to a queen, the strongest piece."], question: "Push the pawn to the 8th rank to make a queen.", bravo: "Promotion! The pawn becomes a queen (chosen automatically here)." }
        },
        {
            id: "mat-pat", type: "quiz", fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", bonne: 2,
            fr: { titre: "Échec, mat et pat", texte: ["Le roi est en échec quand il est attaqué : il faut aussitôt parer. S'il n'y a aucune parade, c'est échec et mat et la partie est finie.", "Attention au pat : le camp au trait n'est pas en échec mais n'a aucun coup légal. La partie est alors nulle."], question: "Sur l'échiquier, c'est aux noirs de jouer. Qu'est-ce que c'est ?", choix: ["Échec", "Échec et mat", "Pat"], bravo: "Pat : le roi noir n'est pas attaqué mais ne peut aller nulle part. Nulle !" },
            en: { titre: "Check, mate and stalemate", texte: ["The king is in check when it is attacked: you must deal with it at once. If there is no way out, it's checkmate and the game is over.", "Beware of stalemate: the side to move is not in check but has no legal move. The game is then a draw."], question: "On the board, it's Black to move. What is it?", choix: ["Check", "Checkmate", "Stalemate"], bravo: "Stalemate: the black king isn't attacked but has nowhere to go. A draw!" }
        },
        {
            id: "roque", type: "coup", fen: "r3k2r/pppq1ppp/2np1n2/2b1p3/2B1P1b1/2NP1N2/PPPBQPPP/R3K2R w KQkq - 0 1", attendus: ["e1g1"],
            fr: { titre: "Le roque", texte: ["Le roque met le roi à l'abri et active une tour, en un seul coup : le roi glisse de deux cases vers la tour, qui passe de l'autre côté.", "Conditions : ni le roi ni la tour n'ont bougé, rien entre eux, et le roi n'est pas en échec ni ne traverse une case attaquée."], question: "Roquez côté roi : déplacez le roi de deux cases vers la droite.", bravo: "Petit roque : roi en g1, tour en f1. Le roi est à l'abri." },
            en: { titre: "Castling", texte: ["Castling tucks the king away and activates a rook in one move: the king slides two squares toward the rook, which jumps to the other side.", "Conditions: neither king nor rook has moved, nothing between them, and the king is not in check and doesn't cross an attacked square."], question: "Castle kingside: move the king two squares to the right.", bravo: "Kingside castling: king on g1, rook on f1. The king is safe." }
        },
        {
            id: "en-passant", type: "coup", fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", attendus: ["e5d6"],
            fr: { titre: "La prise en passant", texte: ["Quand un pion avance de deux cases et se retrouve à côté d'un pion adverse, celui-ci peut le prendre comme s'il n'avait avancé que d'une case.", "C'est permis seulement au coup suivant, jamais plus tard."], question: "Les noirs viennent de jouer d7-d5. Prenez ce pion en passant avec le pion e5.", bravo: "En passant ! Le pion e5 va en d6 et le pion d5 disparaît." },
            en: { titre: "En passant", texte: ["When a pawn moves two squares and lands next to an enemy pawn, that pawn may capture it as if it had moved only one square.", "It's allowed on the very next move only, never later."], question: "Black just played d7-d5. Capture that pawn en passant with the e5 pawn.", bravo: "En passant! The e5 pawn goes to d6 and the d5 pawn disappears." }
        },
        {
            id: "couloir", type: "mat", fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
            fr: { titre: "Le mat du couloir", texte: ["Un roi qui a roqué est souvent enfermé derrière ses propres pions. Si la dernière rangée n'est pas protégée, une tour ou une dame peut y donner mat.", "C'est l'un des mats les plus fréquents chez les débutants… et même chez les forts joueurs."], question: "Donnez mat en un coup.", bravo: "Ta8# : le roi noir est bloqué par ses pions f7, g7 et h7." },
            en: { titre: "Back-rank mate", texte: ["A castled king is often boxed in by its own pawns. If the back rank is unguarded, a rook or queen can mate there.", "It's one of the most common mates for beginners… and even for strong players."], question: "Deliver mate in one.", bravo: "Ra8#: the black king is trapped by its own f7, g7 and h7 pawns." }
        },
        {
            id: "fourchette", type: "coup", fen: "r3k3/pp6/8/1N6/8/8/PP6/4K3 w - - 0 1", attendus: ["b5c7"],
            fr: { titre: "La fourchette", texte: ["Une fourchette, c'est une pièce qui attaque deux cibles à la fois. L'adversaire ne peut en sauver qu'une.", "Le cavalier est le roi des fourchettes : ses sauts sont difficiles à anticiper."], question: "Trouvez la fourchette de cavalier qui attaque le roi et la tour.", bravo: "Cc7+ ! Le roi doit bouger, puis le cavalier prend la tour a8." },
            en: { titre: "The fork", texte: ["A fork is one piece attacking two targets at once. Your opponent can only save one.", "The knight is the king of forks: its jumps are hard to see coming."], question: "Find the knight fork that attacks the king and the rook.", bravo: "Nc7+! The king must move, then the knight takes the a8 rook." }
        },
        {
            id: "centre", type: "quiz", fen: DEPART, bonne: 0,
            fr: { titre: "Bien commencer une partie", texte: ["Trois principes pour l'ouverture : occuper le centre avec un pion, sortir ses cavaliers et ses fous, puis roquer.", "Évitez de sortir la dame trop tôt et de jouer plusieurs fois la même pièce."], question: "Quel premier coup suit le mieux ces principes ?", choix: ["e2-e4", "a2-a4", "h2-h4"], bravo: "e4 occupe le centre et libère la dame et le fou f1. C'est le coup le plus joué de l'histoire." },
            en: { titre: "Starting a game well", texte: ["Three opening principles: take the center with a pawn, develop your knights and bishops, then castle.", "Don't bring the queen out too early, and don't move the same piece twice."], question: "Which first move follows these principles best?", choix: ["e2-e4", "a2-a4", "h2-h4"], bravo: "e4 takes the center and frees the queen and the f1 bishop. It's the most played move in history." }
        }
    ];

    const UI = {
        fr: { lecon: (n, t) => `Leçon ${n} / ${t}`, exercice: "À vous", rate: "Pas tout à fait. Réessayez !", suivante: "Leçon suivante", recommencer: "Recommencer", fini: "Parcours terminé, bravo ! Entraînez-vous maintenant avec les puzzles.", puzzles: "Aller aux puzzles", progression: (n, t) => `${n} / ${t} leçons terminées`, faite: "terminée" },
        en: { lecon: (n, t) => `Lesson ${n} / ${t}`, exercice: "Your turn", rate: "Not quite. Try again!", suivante: "Next lesson", recommencer: "Try again", fini: "Path complete, well done! Now practice with the puzzles.", puzzles: "Go to puzzles", progression: (n, t) => `${n} / ${t} lessons done`, faite: "done" }
    };

    const U = () => UI[en() ? "en" : "fr"];

    const etat = { index: 0, position: null, sel: null, coups: [], reussi: false, bloque: false };

    const faites = () => (window.ChessProgres && ChessProgres.lire().parcours) || {};

    function marquerFaite(id){
        if(window.ChessProgres) ChessProgres.changer(p => { p.parcours = p.parcours || {}; p.parcours[id] = true; });
    }

    function construirePlateau(plateau){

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
                c.addEventListener("click", () => clic(sq));
                c.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); clic(sq); } });
                plateau.appendChild(c);
            }
        }

    }

    function peindre(dernier){

        const plateau = $("#parcours-plateau");
        if(!plateau) return;

        $$(".echiquier-case", plateau).forEach(c => {
            const sq = c.dataset.square;
            const p = etat.position.board[sq];
            c.classList.remove("case-selectionnee", "coup-possible", "coup-capture", "derniere-de", "derniere-a", "case-echec");
            c.innerHTML = p ? htmlPiece(p) : "";
            if(etat.sel === sq) c.classList.add("case-selectionnee");
            const coup = etat.coups.find(m => m.to === sq);
            if(coup){ c.classList.add("coup-possible"); if(coup.capture) c.classList.add("coup-capture"); }
            if(dernier && dernier.from === sq) c.classList.add("derniere-de");
            if(dernier && dernier.to === sq) c.classList.add("derniere-a");
            if(p && p[1] === "K" && p[0] === etat.position.turn && estEnEchec(etat.position, etat.position.turn)) c.classList.add("case-echec");
        });

        plateau.classList.toggle("is-static", LECONS[etat.index].type === "quiz");

    }

    function clic(sq){

        const lecon = LECONS[etat.index];

        if(lecon.type === "quiz" || etat.reussi || etat.bloque) return;

        const pos = etat.position;
        const candidats = etat.coups.filter(m => m.to === sq);

        if(etat.sel && candidats.length){
            jouer(candidats.find(c => c.promotion === "Q") || candidats[0]);
            return;
        }

        const p = pos.board[sq];

        if(p && p[0] === pos.turn && etat.sel !== sq){
            etat.sel = sq;
            etat.coups = genererCoupsLegaux(pos).filter(m => m.from === sq);
        }else{
            etat.sel = null;
            etat.coups = [];
        }

        peindre();

    }

    function jouer(coup){

        const lecon = LECONS[etat.index];
        const avant = etat.position;
        const apres = appliquerCoup(avant, coup);
        const uci = coup.from + coup.to + (coup.promotion ? coup.promotion.toLowerCase() : "");

        etat.position = apres;
        etat.sel = null;
        etat.coups = [];
        peindre(coup);

        const ok = lecon.type === "mat"
            ? estEnEchec(apres, apres.turn) && genererCoupsLegaux(apres).length === 0
            : lecon.attendus.includes(uci);

        if(ok) reussir();
        else{
            etat.bloque = true;
            retour(U().rate, false);
            if(window.ChessSons) ChessSons.jouer("erreur");
            setTimeout(() => {
                if(LECONS[etat.index] !== lecon) return;
                etat.position = parserFEN(lecon.fen);
                etat.bloque = false;
                peindre();
            }, 900);
        }

    }

    function retour(texte, ok){

        const el = $("#parcours-retour");
        if(!el) return;
        el.textContent = texte;
        el.className = "parcours-retour " + (ok ? "is-ok" : "is-ko");
        el.hidden = false;

    }

    function reussir(){

        const lecon = LECONS[etat.index];
        etat.reussi = true;
        marquerFaite(lecon.id);
        retour(lecon[en() ? "en" : "fr"].bravo, true);
        if(window.ChessSons) ChessSons.jouer("succes");
        rendre(false);

    }

    function ouvrir(i){

        etat.index = Math.max(0, Math.min(LECONS.length - 1, i));
        etat.position = parserFEN(LECONS[etat.index].fen);
        etat.sel = null;
        etat.coups = [];
        etat.reussi = false;
        etat.bloque = false;

        const el = $("#parcours-retour");
        if(el){ el.hidden = true; el.textContent = ""; }

        rendre(true);

    }

    function rendre(nouvelle){

        const racine = $("#parcours");
        if(!racine || !etat.position) return;

        const lecon = LECONS[etat.index];
        const t = lecon[en() ? "en" : "fr"];
        const u = U();
        const f = faites();
        const nbFaites = LECONS.filter(l => f[l.id]).length;

        // Étapes
        $("#parcours-etapes").innerHTML = LECONS.map((l, i) => {
            const tt = l[en() ? "en" : "fr"];
            const cls = (i === etat.index ? " is-current" : "") + (f[l.id] ? " is-done" : "");
            return `<li><button type="button" class="parcours-etape${cls}" data-lecon="${i}"${i === etat.index ? ' aria-current="step"' : ""}>` +
                `<span class="parcours-etape-num">${f[l.id] ? "✓" : i + 1}</span><span class="parcours-etape-titre">${tt.titre}</span>` +
                (f[l.id] ? `<span class="sr-only"> (${u.faite})</span>` : "") + `</button></li>`;
        }).join("");

        $("#parcours-progression").textContent = u.progression(nbFaites, LECONS.length);
        $("#parcours-barre").style.width = (nbFaites / LECONS.length * 100) + "%";

        $("#parcours-num").textContent = u.lecon(etat.index + 1, LECONS.length);
        $("#parcours-titre").textContent = t.titre;
        $("#parcours-texte").innerHTML = t.texte.map(p => `<p>${p}</p>`).join("");
        $("#parcours-question").textContent = t.question;
        $("#parcours-exercice-label").textContent = u.exercice;

        const choix = $("#parcours-choix");

        if(lecon.type === "quiz"){
            choix.hidden = false;
            if(nouvelle || !choix.children.length || choix.dataset.idLecon !== lecon.id || choix.dataset.langue !== (en() ? "en" : "fr")){
                choix.dataset.idLecon = lecon.id;
                choix.dataset.langue = en() ? "en" : "fr";
                choix.innerHTML = t.choix.map((c, i) => `<button type="button" class="parcours-choix-btn" data-choix="${i}">${c}</button>`).join("");
            }
            if(etat.reussi) $$("[data-choix]", choix).forEach(b => { b.disabled = true; b.classList.toggle("is-ok", Number(b.dataset.choix) === lecon.bonne); });
        }else{
            choix.hidden = true;
            choix.innerHTML = "";
        }

        const suiv = $("#parcours-suivante");
        const derniere = etat.index === LECONS.length - 1;
        suiv.hidden = !etat.reussi && !f[lecon.id];
        suiv.textContent = derniere ? u.puzzles : u.suivante;
        suiv.dataset.fin = derniere ? "1" : "";

        $("#parcours-recommencer").textContent = u.recommencer;
        $("#parcours-recommencer").hidden = lecon.type === "quiz";

        const fin = $("#parcours-fin");
        fin.hidden = nbFaites < LECONS.length;
        fin.textContent = u.fini;

        if(etat.reussi && el()) el().hidden = false;

        peindre();

    }

    const el = () => $("#parcours-retour");

    function init(){

        const racine = $("#parcours");
        const plateau = $("#parcours-plateau");
        if(!racine || !plateau) return;

        construirePlateau(plateau);

        racine.addEventListener("click", e => {

            const etape = e.target.closest("button[data-lecon]");
            if(etape){ ouvrir(Number(etape.dataset.lecon)); return; }

            const c = e.target.closest("[data-choix]");
            if(c && !etat.reussi){
                const lecon = LECONS[etat.index];
                if(Number(c.dataset.choix) === lecon.bonne){ c.classList.add("is-ok"); reussir(); }
                else{
                    c.classList.add("is-ko");
                    c.disabled = true;
                    retour(U().rate, false);
                    if(window.ChessSons) ChessSons.jouer("erreur");
                }
            }

        });

        $("#parcours-suivante").addEventListener("click", e => {
            if(e.currentTarget.dataset.fin){ location.hash = "#/jouer/puzzles"; return; }
            ouvrir(etat.index + 1);
            const tete = $("#parcours-lecon");
            if(tete && tete.getBoundingClientRect().top < 0) tete.scrollIntoView({ block: "start" });
        });

        $("#parcours-recommencer").addEventListener("click", () => ouvrir(etat.index));

        // Reprendre à la première leçon non terminée
        const f = faites();
        const premiere = LECONS.findIndex(l => !f[l.id]);
        ouvrir(premiere === -1 ? 0 : premiere);

        document.addEventListener("langue:change", () => {
            rendre(false);
            if(etat.reussi) retour(LECONS[etat.index][en() ? "en" : "fr"].bravo, true);
        });

    }

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

    window.ChessParcours = { LECONS, ouvrir, etat };

})();
