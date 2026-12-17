/* =====================================================
   CHESS.DEV STUDIO V7 — INTERFACE
   Routeur par hash, navigation, transitions et animations
   (GSAP + ScrollTrigger, chargés localement dans /vendor)

   Routes :
     #/                         Accueil
     #/jouer[/outil]            Espace Jouer  (partie, puzzles, rush, analyse, ouvertures, quiz, pendule, finales, vision, stats)
     #/apprendre[/chapitre]     Espace Apprendre (bases, histoire, ouvertures, champions, ia, bienfaits, ressources)
===================================================== */

"use strict";

/* =====================================================
   TRADUCTIONS DES TEXTES AJOUTÉS EN V7
   (fusionnées dans le dictionnaire de script.js)
===================================================== */

if(typeof traductionsEN !== "undefined"){

    Object.assign(traductionsEN, {
        "v7-skip": "Skip to main content",
        "v8-daily-share": "Share my result",
        "v7-nav-jouer": "Play",
        "v7-nav-apprendre": "Learn",
        "v7-cta-puzzle": "Solve a puzzle",
        "v7-hero-eyebrow": "Play · Train · Learn",
        "v7-hero-sr": "Chess.dev Studio, the world of chess",
        "v7-hero-word": "CHESS",
        "v7-hero-lead": "The chess studio that fits in a browser tab: solve puzzles, analyze your games with Stockfish, explore openings and fifteen centuries of history. No account, nothing to install.",
        "v7-scroll": "Scroll",
        "v7-daily-eyebrow": "Puzzle of the day",
        "v7-daily-title": "Mate in 1",
        "v7-daily-hint": "White to play and mate in one move. Drag a white piece, or click it then its destination square.",
        "v7-daily-more": "More puzzles",
        "v7-daily-solution": "Show solution",
        "v7-daily-sticker": "1 move",
        "v7-portal-play-count": "7 tools",
        "v7-portal-learn-count": "7 chapters",
        "v7-hero-cta1": "Start playing",
        "v7-hero-cta2": "Puzzle of the day",
        "v7-quote-label": "Quote of the day",
        "v7-manifesto": "Here you dissect {N} openings, solve {Q} puzzles, put {R} Stockfish to work and revisit {K} fifteen centuries of history. No account. Nothing to install.",
        "v7-portal-play-eyebrow": "Interactive tools",
        "v7-portal-play-title": "Play",
        "v7-portal-play-list": "Game · Puzzles · Rush · Analysis · Quiz",
        "v7-portal-learn-eyebrow": "The guide",
        "v7-portal-learn-title": "Learn",
        "v7-portal-learn-list": "Rules · History · Openings · Champions · AI",
        "v7-stats-eyebrow": "By the numbers",
        "v7-tools-all": "All tools",
        "v7-tool-pendule": "Clock",
        "v7-play-eyebrow": "Training space",
        "v7-play-title1": "Play",
        "v7-play-title2": "Train",
        "v7-play-lead": "Seven tools, nothing to install. Pick a card and dive in.",
        "v7-turn-white": "White to play",
        "v11-puzzle-erreurs": "My mistakes",
        "v11-analyse-lien": "Copy the link",
        "v11-analyse-annot": "Tip: right-click the board to draw an arrow (drag) or circle a square. Shift for green, Alt for blue; a left click clears everything.",
        "v11-puzzle-motif": "Theme",
        "v11-puzzle-aucun": "No puzzle matches this level and theme. Change one of the two filters.",
        "v11-erreurs-vide": "No mistakes saved yet. Play a game against the computer, then click “Review the game”: your mistakes and blunders will land here, to practise at spaced intervals.",
        "v11-erreurs-jouer": "Play a game",
        "v7-turn-hint": "Drag a piece, or click it then its destination square. Dots show the legal moves.",
        "v7-bento-puzzles": "Mate in 1, mate in 2, and tactics verified by Stockfish.",
        "v7-bento-analyse": "Paste a FEN or PGN, step through it and ask the engine.",
        "v7-bento-ouvertures": "Six major openings, move by move on the board.",
        "v7-bento-quiz": "12 questions on the rules and history, each one explained.",
        "v7-bento-pendule": "For over-the-board games with a friend.",
        "v7-analyse-charger": "Load a position",
        "v7-ouv-outil-titre": "Opening explorer",
        "v7-ouv-lire": "Read the openings guide",
        "v7-ouv-voir": "See it on the board",
        "v7-ouv-cta": "Open the explorer",
        "v7-ch-bases": "The basics",
        "v7-ch-ia": "AI",
        "v7-learn-eyebrow": "The guide · 7 chapters + a learning path",
        "v7-learn-title1": "Fifteen centuries",
        "v7-learn-title2": "of strategy",
        "v7-learn-cases": "squares",
        "v7-learn-card": "32 pieces · 10<sup>120</sup> possible games · one golden rule: checkmate.",
        "v7-champ-titre": "world title",
        "v7-ia-cta": "Analyze a game with Stockfish",
        "v7-footer-eyebrow": "Next move?",
        "v7-footer-big": "Your move."
    });

}

/* =====================================================
   OUTILS
===================================================== */

const ChessApp = (() => {

    const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const mqDesktop = window.matchMedia("(min-width: 900px)");

    const motionOn = () => hasGsap && !reduceMotion.matches && document.documentElement.dataset.animations !== "off";

    const estAnglais = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(hasGsap){

        gsap.registerPlugin(ScrollTrigger);

        gsap.defaults({ ease: "power3.out", duration: 0.9 });

    }

    const VIEWS = { home: "view-home", play: "view-play", learn: "view-learn", notfound: "view-404" };

    const TOOLS = ["hub","partie","puzzles","rush","analyse","ouvertures","quiz","pendule","finales","vision","stats"];

    const CHAPTERS = ["parcours","bases","histoire","ouvertures","champions","ia","bienfaits","ressources"];

    /* Ancres de la V6 (liens internes, favoris) -> nouvelles routes */
    const LEGACY = {
        top:"/", accueil:"/", statistiques:"/", contenu:null,
        introduction:"/apprendre/bases", regles:"/apprendre/bases",
        histoire:"/apprendre/histoire", origines:"/apprendre/histoire",
        ouvertures:"/apprendre/ouvertures", champions:"/apprendre/champions",
        ia:"/apprendre/ia", bienfaits:"/apprendre/bienfaits",
        bibliographie:"/apprendre/ressources", conclusion:"/apprendre/ressources",
        quiz:"/jouer/quiz", analyse:"/jouer/analyse",
        puzzles:"/jouer/puzzles", horloge:"/jouer/pendule"
    };

    const TITLES = {
        home:   ["Chess.dev Studio | L'univers des échecs", "Chess.dev Studio | The world of chess"],
        play:   ["Jouer | Chess.dev Studio", "Play | Chess.dev Studio"],
        learn:  ["Apprendre | Chess.dev Studio", "Learn | Chess.dev Studio"],
        notfound: ["Page introuvable | Chess.dev Studio", "Page not found | Chess.dev Studio"]
    };

    const THEME_COLORS = {
        home:  ["#f3efe6", "#0f0f0f"],
        play:  ["#2135ff", "#0a0f3c"],
        learn: ["#efe5d6", "#17110d"],
        notfound: ["#f3efe6", "#0f0f0f"]
    };

    const state = {
        view: null,
        tool: null,
        chapter: null,
        ctx: null,           // gsap.context de la vue active
        toolCtx: null,       // gsap.context de l'outil actif
        pendingOpening: null,
        firstRender: true
    };

    const $ = (sel, root = document) => root.querySelector(sel);

    /* Écouteurs posés par les animations d'une vue / d'un outil : retirés au changement */
    const cleanups = { view: [], tool: [] };

    function listen(el, type, fn, bucket = "view"){

        el.addEventListener(type, fn);

        cleanups[bucket].push(() => el.removeEventListener(type, fn));

    }

    /* Entrée « propre » : coupe les transitions CSS pendant l'animation
       (sinon GSAP et la transition se disputent transform) puis nettoie. */
    function enter(tl, targets, vars, position){

        const els = gsap.utils.toArray(targets).filter(Boolean);

        if(!els.length) return tl;

        els.forEach(el => el.classList.add("no-tr"));

        const v = { ...vars, clearProps: "transform,translate,rotate,scale,opacity",
            onComplete(){ els.forEach(el => el.classList.remove("no-tr")); } };

        return tl ? tl.from(els, v, position) : gsap.from(els, v);

    }

    function runCleanups(bucket){

        cleanups[bucket].splice(0).forEach(fn => fn());

    }

    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    /* =====================================================
       ROUTAGE
    ===================================================== */

    function parse(hash){

        const complet = (hash || "").replace(/^#/, "");

        // Paramètres éventuels après « ? » (lien d'analyse partagé)
        const [brut, requete] = complet.split("?");

        if(!brut.startsWith("/")){

            if(brut && Object.prototype.hasOwnProperty.call(LEGACY, brut)){

                return { legacy: LEGACY[brut] };

            }

            return { view: "home" };

        }

        const parts = brut.split("/").filter(Boolean);

        // Route inconnue (ou plus longue que prévu) : page introuvable
        const introuvable = { view: "notfound" };

        if(parts.length === 0) return { view: "home" };

        if(parts[0] === "jouer"){

            if(parts.length > 2 || (parts[1] && !TOOLS.includes(parts[1]))) return introuvable;

            return { view: "play", tool: parts[1] || "hub", params: requete ? new URLSearchParams(requete) : null };

        }

        if(parts[0] === "apprendre"){

            if(parts.length > 2 || (parts[1] && !CHAPTERS.includes(parts[1]))) return introuvable;

            return { view: "learn", chapter: parts[1] || null };

        }

        return introuvable;

    }

    function onHashChange(){

        const route = parse(location.hash);

        if(route.legacy !== undefined){

            if(route.legacy === null) return;

            history.replaceState(null, "", "#" + route.legacy);

            render(parse("#" + route.legacy));

            return;

        }

        render(route);

        // Lien d'analyse : on charge la partie, puis on retire les paramètres de l'adresse
        if(route.tool === "analyse" && route.params && (route.params.has("fen") || route.params.has("coups"))){
            const params = route.params;
            history.replaceState(null, "", "#/jouer/analyse");
            if(typeof chargerLienAnalyse === "function" && document.getElementById("analyse-plateau") && typeof AnalyseEtat !== "undefined" && AnalyseEtat.positions.length) chargerLienAnalyse(params);
            else window.lienAnalyseEnAttente = params;
        }

        // Lien d'invitation à une partie à distance : le module duel.js prend le relais
        if(route.tool === "partie" && route.params && route.params.has("duel")){
            const code = route.params.get("duel");
            history.replaceState(null, "", "#/jouer/partie");
            if(window.ChessDuel) window.ChessDuel.rejoindre(code);
            else window.duelEnAttente = code;
        }

    }

    /* =====================================================
       RENDU D'UNE ROUTE
    ===================================================== */

    function render(route){

        const changingView = route.view !== state.view;

        if(changingView){

            const swap = () => {

                switchView(route.view);

                applySubRoute(route, true);

            };

            if(state.firstRender || !motionOn()){

                swap();

            }else{

                curtain(route.view, swap);

            }

        }else{

            applySubRoute(route, false);

        }

        state.firstRender = false;

    }

    function switchView(view){

        if(state.ctx){ state.ctx.revert(); state.ctx = null; }

        if(state.toolCtx){ state.toolCtx.revert(); state.toolCtx = null; }

        runCleanups("view");

        runCleanups("tool");

        state.tool = null;

        state.chapter = null;

        Object.entries(VIEWS).forEach(([nom, id]) => {

            const el = document.getElementById(id);

            if(el) el.hidden = nom !== view;

        });

        state.view = view;

        document.body.dataset.universe = view;

        window.scrollTo(0, 0);

        updateUniverseLinks();

        updateMeta();

        if(hasGsap){

            state.ctx = gsap.context(() => VIEW_MOTION[view]?.(), document.getElementById(VIEWS[view]));

            ScrollTrigger.refresh();

        }

    }

    function applySubRoute(route, fromViewChange){

        document.body.dataset.route = location.hash.replace(/^#/, "") || "/";

        if(route.view === "play") showTool(route.tool || "hub", fromViewChange);

        if(route.view === "learn") goToChapter(route.chapter, fromViewChange);

        if(route.view === "home" && !fromViewChange) window.scrollTo({ top: 0, behavior: motionOn() ? "smooth" : "auto" });

        if(!state.firstRender) focusMain();

    }

    function focusMain(){

        const view = document.getElementById(VIEWS[state.view]);

        if(!view) return;

        let cible = null;

        if(state.view === "play"){

            const panel = $(`.tool-panel[data-tool="${state.tool}"]`, view);

            cible = panel && $("h1", panel);

        }else if(state.view === "learn" && state.chapter){

            cible = $(`.chapter[data-chapter="${state.chapter}"] h2`, view);

        }else{

            cible = $("h1", view);

        }

        if(cible){

            cible.setAttribute("tabindex", "-1");

            cible.focus({ preventScroll: true });

        }

    }

    /* -------- Outils (espace Jouer) -------- */

    function showTool(tool, fromViewChange){

        const view = document.getElementById("view-play");

        if(state.tool === tool && !fromViewChange) return;

        if(state.toolCtx){ state.toolCtx.revert(); state.toolCtx = null; }

        runCleanups("tool");

        $$(".tool-panel", view).forEach(panel => { panel.hidden = panel.dataset.tool !== tool; });

        $$(".subnav-link[data-tool-link]", view).forEach(lien => {

            const actif = lien.dataset.toolLink === tool;

            lien.classList.toggle("is-active", actif);

            if(actif) lien.setAttribute("aria-current", "page"); else lien.removeAttribute("aria-current");

            if(actif) scrollIntoViewX(lien);

        });

        state.tool = tool;

        if(!fromViewChange) window.scrollTo(0, 0);

        const panel = $(`.tool-panel[data-tool="${tool}"]`, view);

        if(hasGsap && panel){

            state.toolCtx = gsap.context(() => (tool === "hub" ? MOTION.playHub() : MOTION.tool(panel)), panel);

            ScrollTrigger.refresh();

        }

        if(tool === "ouvertures" && state.pendingOpening){

            const bouton = $(`.echiquier-onglet[data-ouverture="${state.pendingOpening}"]`);

            if(bouton) bouton.click();

            state.pendingOpening = null;

        }

        updateMeta();

        document.dispatchEvent(new CustomEvent("outil:affiche", { detail: tool }));

    }

    /* -------- Chapitres (espace Apprendre) -------- */

    function goToChapter(chapter, fromViewChange){

        state.chapter = chapter;

        if(!chapter){

            if(!fromViewChange) window.scrollTo({ top: 0, behavior: motionOn() ? "smooth" : "auto" });

            return;

        }

        const cible = $(`.chapter[data-chapter="${chapter}"]`);

        if(!cible) return;

        const go = () => cible.scrollIntoView({ behavior: (motionOn() && !fromViewChange) ? "smooth" : "auto", block: "start" });

        // Laisser ScrollTrigger poser ses pins avant de mesurer
        if(fromViewChange) requestAnimationFrame(() => requestAnimationFrame(go)); else go();

    }

    function setActiveChapter(chapter){

        $$(".subnav--learn .subnav-link").forEach(lien => {

            const actif = lien.dataset.chapterLink === chapter;

            lien.classList.toggle("is-active", actif);

            if(actif){

                lien.setAttribute("aria-current", "location");

                scrollIntoViewX(lien);

            }else{

                lien.removeAttribute("aria-current");

            }

        });

    }

    function scrollIntoViewX(lien){

        const piste = lien.closest(".subnav-track");

        if(!piste) return;

        const gauche = lien.offsetLeft - (piste.clientWidth - lien.offsetWidth) / 2;

        piste.scrollTo({ left: Math.max(0, gauche), behavior: motionOn() ? "smooth" : "auto" });

    }

    /* -------- Navigation, titre, couleur de barre -------- */

    function updateUniverseLinks(){

        $$("[data-universe-link]").forEach(lien => {

            const actif = lien.dataset.universeLink === state.view;

            lien.classList.toggle("is-active", actif);

            if(actif) lien.setAttribute("aria-current", "page"); else lien.removeAttribute("aria-current");

        });

        moveIndicator();

    }

    function moveIndicator(){

        const switcher = $(".universe-switch");

        const indicateur = $(".universe-indicator");

        if(!switcher || !indicateur) return;

        const actif = $(".universe-link.is-active", switcher);

        if(!actif){

            switcher.classList.remove("has-active");

            return;

        }

        switcher.classList.add("has-active");

        const props = { x: actif.offsetLeft, width: actif.offsetWidth };

        if(motionOn()){

            gsap.to(indicateur, { ...props, duration: 0.55, ease: "expo.out" });

        }else{

            indicateur.style.transform = `translateX(${props.x}px)`;

            indicateur.style.width = props.width + "px";

        }

    }

    function updateMeta(){

        const en = estAnglais() ? 1 : 0;

        let titre = TITLES[state.view][en];

        if(state.view === "play" && state.tool && state.tool !== "hub"){

            const lien = $(`.subnav-link[data-tool-link="${state.tool}"]`);

            if(lien) titre = `${lien.textContent.trim()} | Chess.dev Studio`;

        }

        document.title = titre;

        const sombre = document.body.classList.contains("dark-mode") ? 1 : 0;

        $$('meta[name="theme-color"]').forEach(m => m.setAttribute("content", THEME_COLORS[state.view][sombre]));

    }

    /* =====================================================
       RIDEAU DE TRANSITION ENTRE ESPACES
    ===================================================== */

    function curtain(toView, swap){

        const rideau = $(".curtain");

        const panneau = $(".curtain-panel");

        rideau.dataset.to = toView;

        gsap.timeline({ defaults: { ease: "expo.inOut" } })
            .set(rideau, { visibility: "visible" })
            .fromTo(panneau, { yPercent: 100 }, { yPercent: 0, duration: 0.55 })
            .add(() => swap())
            .to(panneau, { yPercent: -100, duration: 0.6, delay: 0.05 })
            .set(rideau, { visibility: "hidden" });

    }

    /* =====================================================
       DÉCOUPAGE DU TEXTE (mots / lettres)
    ===================================================== */

    const PIECE_TOKENS = { K:"k", Q:"q", R:"r", B:"b", N:"n", P:"p" };

    function splitWords(el){

        if(!el) return [];

        let n = 0;

        el.innerHTML = el.innerHTML.replace(/\{([KQRBNP])\}/g, (_, t) =>
            `<span class="inline-piece inline-piece--${++n}" aria-hidden="true"><svg viewBox="0 0 45 45"><use href="#pc-${PIECE_TOKENS[t]}"/></svg></span>`);

        const mots = [];

        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);

        const noeuds = [];

        while(walker.nextNode()) noeuds.push(walker.currentNode);

        noeuds.forEach(noeud => {

            const morceaux = noeud.textContent.split(/(\s+)/);

            const frag = document.createDocumentFragment();

            morceaux.forEach(m => {

                if(!m) return;

                if(/^\s+$/.test(m)){ frag.appendChild(document.createTextNode(m)); return; }

                const span = document.createElement("span");

                span.className = "w";

                span.textContent = m;

                frag.appendChild(span);

                mots.push(span);

            });

            noeud.parentNode.replaceChild(frag, noeud);

        });

        $$(".inline-piece", el).forEach(p => mots.push(p));

        return mots;

    }

    function splitChars(el){

        if(!el) return [];

        const texte = el.textContent.trim();

        el.innerHTML = "";

        // Texte lisible par les lecteurs d'écran, lettres animées masquées
        const lu = document.createElement("span");

        lu.className = "sr-only";

        lu.textContent = texte;

        el.appendChild(lu);

        const visuel = document.createElement("span");

        visuel.className = "chars";

        visuel.setAttribute("aria-hidden", "true");

        el.appendChild(visuel);

        return Array.from(texte).map(c => {

            const span = document.createElement("span");

            span.className = "ch";

            span.textContent = c === " " ? " " : c;

            visuel.appendChild(span);

            return span;

        });

    }

    /* Prépare (ou re-prépare après changement de langue) les textes découpés */
    function prepareSplits(){

        $$(".reveal-words").forEach(el => {

            const original = el.dataset.i18nFr !== undefined && !estAnglais()
                ? el.dataset.i18nFr
                : (estAnglais() && traductionsEN[el.dataset.i18n]) || el.dataset.i18nFr || el.innerHTML;

            el.innerHTML = original;

            splitWords(el);

        });

        $$(".home-title-word, .play-title .line, .learn-title .line").forEach(el => {

            splitChars(el);

        });

    }

    /* =====================================================
       ANIMATIONS PAR VUE
    ===================================================== */

    const MOTION = {

        /* ---------- ACCUEIL ---------- */
        home(){

            if(!motionOn()) return;

            const chars = $$(".home-title-word .ch");

            const intro = gsap.timeline({ delay: state.firstRender ? 0.15 : 0.35 });

            if(!state.quiet) intro
                .from(chars, { yPercent: 110, rotate: 6, duration: 1.1, stagger: 0.06, ease: "expo.out" })
                .from(".home-hero-king", { yPercent: -60, rotate: -14, opacity: 0, duration: 1.2, ease: "back.out(1.6)" }, "-=0.8")
                .from(".home-floaters .floater", { scale: 0, rotate: -40, duration: 0.8, stagger: 0.12, ease: "back.out(2)" }, "-=0.7")
                .from(".home-hero-eyebrow, .home-hero-intro > *, .home-quote", { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.6");

            // Parallaxe au scroll : le mot glisse moins vite que le roi
            gsap.to(".home-title-word", {
                yPercent: 18, ease: "none",
                scrollTrigger: { trigger: ".home-hero", start: "top top", end: "bottom top", scrub: true }
            });

            gsap.to(".home-hero-king:not([data-fige])", {
                yPercent: -22, rotate: 6, ease: "none",
                scrollTrigger: { trigger: ".home-hero", start: "top top", end: "bottom top", scrub: true }
            });

            $$(".home-floaters .floater").forEach((f, i) => {

                if(f.dataset.fige) return;

                gsap.to(f, { yPercent: (i % 2 ? -1 : 1) * 12, rotate: (i % 2 ? -1 : 1) * 8, duration: 2.6 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut" });

            });

            mouseParallax(".home-hero", ".home-floaters .floater", 22);

            // Manifeste : mots révélés au scroll
            const mots = $$(".home-manifesto .w, .home-manifesto .inline-piece");

            gsap.fromTo(mots, { opacity: 0.12 }, {
                opacity: 1, stagger: 0.05, ease: "none",
                scrollTrigger: { trigger: ".home-manifesto", start: "top 75%", end: "bottom 55%", scrub: true }
            });

            gsap.from(".home-manifesto .inline-piece svg", {
                scale: 0, rotate: -30, stagger: 0.15, ease: "back.out(2.4)", duration: 0.8,
                scrollTrigger: { trigger: ".home-manifesto", start: "top 70%" }
            });

            // Portails
            enter(null, ".portal", {
                y: 90, opacity: 0, rotate: (i) => (i ? 3 : -3), stagger: 0.12, duration: 1.1,
                scrollTrigger: { trigger: ".home-portals", start: "top 85%" }
            });

            gsap.from(".portal-piece", {
                y: 60, rotate: -25, scale: 0.6, stagger: 0.12, duration: 1.2, ease: "back.out(1.8)",
                scrollTrigger: { trigger: ".home-portals", start: "top 75%" }
            });

            // Puzzle du jour
            enter(null, ".daily-board-wrap", {
                y: 80, rotate: 4, opacity: 0, duration: 1.1, ease: "back.out(1.4)",
                scrollTrigger: { trigger: ".home-daily", start: "top 80%" }
            });

            gsap.from(".daily-text > *", {
                y: 30, opacity: 0, stagger: 0.08, duration: 0.7,
                scrollTrigger: { trigger: ".home-daily", start: "top 75%" }
            });

            gsap.from(".daily-sticker", {
                scale: 0, rotate: -60, duration: 0.9, ease: "back.out(2.2)",
                scrollTrigger: { trigger: ".home-daily", start: "top 60%" }
            });

            gsap.to(".scroll-cue-line", { scaleY: 0.25, transformOrigin: "top", duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });

            // Chiffres
            gsap.from(".stat", {
                y: 60, opacity: 0, stagger: 0.1,
                scrollTrigger: { trigger: ".stats-list", start: "top 85%" }
            });

        },

        /* ---------- JOUER : hub ---------- */
        playHub(){

            if(!motionOn()) return;

            const tl = gsap.timeline({ delay: 0.1 });

            if(!state.quiet) tl
                .from(".play-title .ch", { yPercent: 115, duration: 1, stagger: 0.035, ease: "expo.out" })
                .from(".play-hero .eyebrow, .play-hero .lead", { y: 20, opacity: 0, stagger: 0.08, duration: 0.6 }, "-=0.7")
                .from(".play-floaters .floater", { scale: 0, rotate: 60, stagger: 0.1, duration: 0.9, ease: "back.out(2)" }, "-=0.8")
                ;

            if(!state.quiet) enter(tl, ".bento-card", { y: 80, opacity: 0, rotate: (i) => [-3, 2, -2, 3, -1][i] || 0, stagger: 0.07, duration: 0.9, ease: "back.out(1.3)" }, "-=0.6");

            $$(".play-floaters .floater").forEach((f, i) => {

                if(f.dataset.fige) return;

                gsap.to(f, { yPercent: (i % 2 ? 1 : -1) * 14, rotate: (i % 2 ? 10 : -10), duration: 2.2 + i * 0.5, repeat: -1, yoyo: true, ease: "sine.inOut" });

            });

            mouseParallax(".play-hero", ".play-floaters .floater", 26, "tool");

            // Survol des cartes : légère inclinaison qui suit la souris
            $$(".bento-card").forEach(carte => {

                const qx = gsap.quickTo(carte, "rotationY", { duration: 0.5, ease: "power3" });

                const qy = gsap.quickTo(carte, "rotationX", { duration: 0.5, ease: "power3" });

                const lift = gsap.quickTo(carte, "y", { duration: 0.4, ease: "power3" });

                listen(carte, "pointerenter", () => lift(-5), "tool");

                listen(carte, "pointermove", e => {

                    if(e.pointerType !== "mouse") return;

                    const r = carte.getBoundingClientRect();

                    qx(((e.clientX - r.left) / r.width - 0.5) * 8);

                    qy(-((e.clientY - r.top) / r.height - 0.5) * 8);

                }, "tool");

                listen(carte, "pointerleave", () => { qx(0); qy(0); lift(0); }, "tool");

            });

        },

        /* ---------- JOUER : un outil ---------- */
        tool(panel){

            if(!motionOn() || state.quiet) return;

            const tl = gsap.timeline();

            tl
                .from($(".tool-num", panel), { scale: 0, rotate: -90, duration: 0.6, ease: "back.out(2)" })
                .from($(".tool-title", panel), { yPercent: 60, opacity: 0, duration: 0.8, ease: "expo.out" }, "-=0.4")
                .from($(".tool-lead", panel), { y: 16, opacity: 0, duration: 0.6 }, "-=0.5")
                .from($(".tool-window", panel), { y: 70, opacity: 0, rotate: 1.5, duration: 0.9, ease: "expo.out" }, "-=0.55")
                .add("contenu", "-=0.6");

            // Cases de l'échiquier : apparition en vague depuis le centre (grille 8×8)
            $$(".echiquier-plateau", panel).forEach(plateau => {

                const cases = $$(".echiquier-case", plateau);

                if(cases.length === 64) tl.from(cases, { scale: 0.6, opacity: 0, duration: 0.4, stagger: { each: 0.006, from: "center", grid: [8, 8] }, ease: "back.out(2)", clearProps: "transform,scale,opacity" }, "contenu");

            });

            enter(tl, $$(".quiz-question, .quiz-reponse-btn, .horloge-pendule", panel), { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: "back.out(1.6)" }, "contenu");

        },

        /* ---------- APPRENDRE ---------- */
        learn(){

            const view = document.getElementById("view-learn");

            // Barre de lecture et chapitre actif (toujours actifs, même sans animation)
            ScrollTrigger.create({
                trigger: view, start: "top top", end: "bottom bottom",
                onUpdate: self => { const barre = $(".read-progress-bar"); if(barre) barre.style.transform = `scaleX(${self.progress})`; }
            });

            $$(".chapter", view).forEach(ch => {

                ScrollTrigger.create({
                    trigger: ch, start: "top 45%", end: "bottom 45%",
                    refreshPriority: -1, // après les sections épinglées (frise, éventail)
                    onToggle: self => { if(self.isActive) setActiveChapter(ch.dataset.chapter); },
                    onLeaveBack: () => { if(ch === $(".chapter", view)) setActiveChapter(null); }
                });

            });

            if(!motionOn()) return;

            // Hero
            if(!state.quiet) gsap.timeline({ delay: 0.1 })
                .from(".learn-hero-grid", { scaleY: 0, transformOrigin: "top", duration: 1.4, ease: "expo.inOut" })
                .from(".learn-title .ch", { yPercent: 115, duration: 1, stagger: 0.025, ease: "expo.out" }, "-=1")
                .from(".learn-hero-eyebrow, .learn-hero-lead", { y: 20, opacity: 0, stagger: 0.1, duration: 0.7 }, "-=0.6")
                .from(".learn-hero-card", { x: -60, opacity: 0, duration: 0.9 }, "-=0.6")
                .from(".learn-hero-board", { y: 80, rotate: -12, opacity: 0, duration: 1.2, ease: "back.out(1.5)" }, "-=0.9")
                .from(".board-drawing path, .board-drawing circle", { opacity: 0, scale: 0.6, transformOrigin: "50% 50%", stagger: 0.08, duration: 0.5 }, "-=0.6");

            // Titres de chapitre : montée masquée
            $$(".chapter-head", view).forEach(tete => {

                const tl = gsap.timeline({ scrollTrigger: { trigger: tete, start: "top 82%" } })
                    .from($(".chapter-num", tete), { scale: 0, rotate: -120, duration: 0.7, ease: "back.out(2)" })
                    .from($(".chapter-title", tete), { yPercent: 40, opacity: 0, duration: 1, ease: "expo.out" }, "-=0.45");

                const lead = $(".chapter-lead", tete);

                if(lead) tl.from(lead, { y: 20, opacity: 0, duration: 0.7 }, "-=0.6");

            });

            // Cartes de pièces
            enter(null, ".piece-card", {
                y: 60, opacity: 0, rotate: (i) => (i % 2 ? 3 : -3), stagger: 0.07, duration: 0.8, ease: "back.out(1.4)",
                scrollTrigger: { trigger: ".pieces-grid", start: "top 85%" }
            });

            // Frise horizontale épinglée (desktop) — défilement natif sur mobile
            const mm = gsap.matchMedia();

            mm.add("(min-width: 900px)", () => {

                const zone = $("[data-hscroll]", view);

                const piste = zone && $(".hscroll-track", zone);

                if(!piste) return;

                const distance = () => Math.max(0, piste.scrollWidth - zone.clientWidth);

                gsap.to(piste, {
                    x: () => -distance(), ease: "none",
                    scrollTrigger: {
                        trigger: zone, start: "center center", end: () => "+=" + distance(),
                        pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1
                    }
                });

                // Éventail d'ouvertures : les cartes partent d'une pile et se déploient
                const fan = $("[data-fan]", view);

                if(fan){

                    const cartes = $$(".fan-card", fan);

                    gsap.from(cartes, {
                        x: (i, el) => fan.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2),
                        y: (i, el) => fan.clientHeight / 2 - (el.offsetTop + el.offsetHeight / 2),
                        rotate: (i) => (i - cartes.length / 2) * 7,
                        scale: 0.8,
                        ease: "none",
                        stagger: 0.02,
                        scrollTrigger: { trigger: fan, start: "top 85%", end: "top 20%", scrub: 0.8, invalidateOnRefresh: true }
                    });

                }

            });

            mm.add("(max-width: 899px)", () => {

                gsap.from(".fan-card", {
                    y: 60, opacity: 0, stagger: 0.08,
                    scrollTrigger: { trigger: "[data-fan]", start: "top 85%" }
                });

            });

            // Champions : nom géant en parallaxe horizontale, photo dévoilée
            $$(".champion", view).forEach((c, i) => {

                gsap.fromTo($(".champion-giant", c), { xPercent: i % 2 ? 6 : -6 }, {
                    xPercent: i % 2 ? -6 : 6, ease: "none",
                    scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true }
                });

                gsap.timeline({ scrollTrigger: { trigger: c, start: "top 75%" } })
                    .from($(".champion-photo", c), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" })
                    .from($(".champion-photo img", c), { scale: 1.35, duration: 1.6, ease: "expo.out" }, "<")
                    .from($$(".champion-info > *", c), { y: 30, opacity: 0, stagger: 0.08, duration: 0.7 }, "-=1");

            });

            // IA, bienfaits, ressources
            gsap.from(".ai-step", { y: 80, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".ai-steps", start: "top 80%" } });

            gsap.from(".ai-date", { yPercent: 100, opacity: 0, stagger: 0.12, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".ai-steps", start: "top 80%" } });

            gsap.from(".benefit", { y: 50, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: ".benefits", start: "top 85%" } });

            gsap.from(".resource-col", { y: 50, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: ".resources", start: "top 85%" } });

            gsap.from(".big-quote p", { y: 40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: ".conclusion", start: "top 80%" } });

            gsap.from(".legend-list li", { x: -30, opacity: 0, stagger: 0.05, scrollTrigger: { trigger: ".legend-list", start: "top 85%" } });

        }

    };

    const VIEW_MOTION = {
        home: MOTION.home,
        play: () => {},        // l'outil actif gère ses propres animations
        learn: MOTION.learn
    };

    /* -------- Parallaxe à la souris (desktop) -------- */

    function mouseParallax(zoneSel, itemsSel, force, bucket = "view"){

        if(!motionOn() || !window.matchMedia("(pointer: fine)").matches) return;

        const zone = $(zoneSel);

        if(!zone) return;

        const items = $$(itemsSel).map((el, i) => ({
            x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
            y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
            k: (i + 1) / 2
        }));

        const surMouvement = e => {

            const r = zone.getBoundingClientRect();

            const nx = (e.clientX - r.left) / r.width - 0.5;

            const ny = (e.clientY - r.top) / r.height - 0.5;

            items.forEach(it => { it.x(nx * force * it.k); it.y(ny * force * it.k); });

        };

        listen(zone, "pointermove", surMouvement, bucket);

    }

    /* =====================================================
       MARQUEE (défilement infini, accélère avec le scroll)
    ===================================================== */

    function initMarquees(){

        $$(".marquee").forEach(m => {

            const piste = $(".marquee-track", m);

            if(!piste || piste.dataset.cloned) return;

            // Duplique le contenu pour une boucle sans couture
            const clone = piste.cloneNode(true);

            clone.setAttribute("aria-hidden", "true");

            $$("a", clone).forEach(a => a.setAttribute("tabindex", "-1"));

            m.appendChild(clone);

            piste.dataset.cloned = "1";

            if(!motionOn()){ m.classList.add("is-static"); return; }

            const pistes = $$(".marquee-track", m);

            const sens = m.classList.contains("marquee--reverse") ? 1 : -1;

            const vitesse = Number(m.dataset.speed) || 40;

            const largeur = () => piste.offsetWidth;

            const tween = gsap.fromTo(pistes, { xPercent: sens > 0 ? -100 : 0 }, {
                xPercent: sens > 0 ? 0 : -100, ease: "none", repeat: -1,
                duration: () => largeur() / vitesse
            });

            let reset;

            ScrollTrigger.create({
                trigger: m, start: "top bottom", end: "bottom top",
                onUpdate: self => {
                    const v = Math.min(4, 1 + Math.abs(self.getVelocity()) / 600);
                    gsap.to(tween, { timeScale: v, duration: 0.2, overwrite: true });
                    clearTimeout(reset);
                    reset = setTimeout(() => gsap.to(tween, { timeScale: 1, duration: 0.8, overwrite: true }), 120);
                }
            });

            m.addEventListener("pointerenter", () => gsap.to(tween, { timeScale: 0.25, duration: 0.5, overwrite: true }));

            m.addEventListener("pointerleave", () => gsap.to(tween, { timeScale: 1, duration: 0.5, overwrite: true }));

        });

    }

    /* =====================================================
       PIED DE PAGE : mot géant
    ===================================================== */

    function initFooter(){

        if(!motionOn()) return;

        gsap.from(".footer-giant", {
            yPercent: 60, ease: "none",
            scrollTrigger: { trigger: ".site-footer", start: "top bottom", end: "bottom bottom", scrub: true }
        });

    }

    /* =====================================================
       BARRE SUPÉRIEURE : fond au scroll, masquée en descendant
    ===================================================== */

    function initTopbar(){

        const barre = $("#topbar");

        let dernierY = window.scrollY;

        let ticking = false;

        const maj = () => {

            const y = window.scrollY;

            barre.classList.toggle("is-scrolled", y > 24);

            // En bas de page, on réaffiche les barres (fin de lecture, pied de page)
            const enBas = y + window.innerHeight >= document.documentElement.scrollHeight - 120;

            const descend = y > dernierY && y > 240 && !enBas;

            document.body.classList.toggle("topbar-hidden", descend);

            dernierY = y;

            ticking = false;

        };

        window.addEventListener("scroll", () => {

            if(!ticking){ requestAnimationFrame(maj); ticking = true; }

        }, { passive: true });

        window.addEventListener("resize", () => moveIndicator());

    }

    /* =====================================================
       LIENS VERS UNE OUVERTURE PRÉCISE
    ===================================================== */

    function initOpeningLinks(){

        // Un clic sur le lien de la route actuelle ne déclenche pas hashchange : on rejoue la route
        document.addEventListener("click", e => {

            const a = e.target.closest('a[href^="#/"]');

            if(!a || a.hasAttribute("data-ouverture-link")) return;

            if(a.getAttribute("href") === location.hash){

                e.preventDefault();

                const route = parse(location.hash);

                if(route.view === "learn") goToChapter(route.chapter, false);

                else window.scrollTo({ top: 0, behavior: motionOn() ? "smooth" : "auto" });

            }

        });

        document.addEventListener("click", e => {

            const lien = e.target.closest("[data-ouverture-link]");

            if(!lien) return;

            state.pendingOpening = lien.dataset.ouvertureLink;

            if(state.view === "play" && state.tool === "ouvertures"){

                e.preventDefault();

                showTool("ouvertures", false);

            }

        });

    }

    /* =====================================================
       CHANGEMENTS DE LANGUE ET DE THÈME
    ===================================================== */

    function onLanguageChange(){

        prepareSplits();

        majTexteDaily();

        updateMeta();

        moveIndicator();

        // Rejoue la vue active avec les textes re-découpés
        if(hasGsap){

            if(state.ctx){ state.ctx.revert(); }

            if(state.toolCtx){ state.toolCtx.revert(); state.toolCtx = null; }

            runCleanups("view");

            runCleanups("tool");

            const view = state.view;

            // Rejoue sans les animations d'entrée (on ne fait que re-découper les textes)
            state.quiet = true;

            state.ctx = gsap.context(() => VIEW_MOTION[view]?.(), document.getElementById(VIEWS[view]));

            if(view === "play"){

                const tool = state.tool;

                state.tool = null;

                showTool(tool, true);

            }

            state.quiet = false;

            ScrollTrigger.refresh();

        }

    }

    function observeTheme(){

        new MutationObserver(() => updateMeta()).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    }

    /* =====================================================
       PUZZLE DU JOUR (accueil) : mini-instance autonome
       Réutilise le moteur de script.js sans toucher au
       module Puzzles (IDs et état global distincts).
       Jours pairs : mat en 1 ; jours impairs : mat en 2.
    ===================================================== */

    const daily = { etat: null, depart: null, sel: null, coups: [], fini: false, bloque: false, puzzle: null, n: 1, etape: 1, timers: [], echecs: 0 };

    const DAILY_TXT = {
        fr: {
            title: n => `Mat en ${n}`,
            sticker: n => n === 1 ? "1 coup" : "2 coups",
            hint: n => n === 1
                ? "Les blancs jouent et matent en un coup. Faites glisser une pièce blanche, ou cliquez-la puis sa case d'arrivée."
                : "Les blancs jouent et matent en deux coups. Les noirs répondent après votre premier coup.",
            ok: "Échec et mat ! Revenez demain pour un nouveau puzzle.",
            ko: "Pas le bon coup… La position revient, réessayez.",
            pick: "Choisissez une pièce blanche.",
            reply: "Bien vu. Les noirs répondent…",
            finish: "À vous : donnez le mat !",
            solution: line => `Solution : ${line}`,
            deja: "Déjà résolu aujourd'hui. Rejouez-le ou partagez votre résultat.",
            copie: "Résultat copié : collez-le où vous voulez.",
            serie: n => n > 1 ? `<strong>${n}</strong> jours d'affilée` : n === 1 ? `<strong>1</strong> jour de série` : "Pas encore de série",
            record: n => `Record : ${n} jour${n > 1 ? "s" : ""}`,
            semaine: (n) => `7 derniers jours : ${n} résolu${n > 1 ? "s" : ""}`,
            jours: ["D", "L", "M", "M", "J", "V", "S"],
            partage: (date, n, res, serie) => `Chess.dev Studio · Puzzle du ${date}\nMat en ${n} : ${res}${serie > 1 ? `\nSérie : ${serie} jours d'affilée` : ""}`,
            res: (essais, sol) => sol ? "👀 avec la solution" : essais === 0 ? "✅ trouvé du premier coup" : `✅ trouvé en ${essais + 1} essais`
        },
        en: {
            title: n => `Mate in ${n}`,
            sticker: n => n === 1 ? "1 move" : "2 moves",
            hint: n => n === 1
                ? "White to play and mate in one move. Drag a white piece, or click it then its destination square."
                : "White to play and mate in two moves. Black replies after your first move.",
            ok: "Checkmate! Come back tomorrow for a new puzzle.",
            ko: "Not the right move… The position resets, try again.",
            pick: "Pick a white piece.",
            reply: "Nice. Black replies…",
            finish: "Your turn: deliver mate!",
            solution: line => `Solution: ${line}`,
            deja: "Already solved today. Play it again or share your result.",
            copie: "Result copied: paste it anywhere.",
            serie: n => n > 1 ? `<strong>${n}</strong> days in a row` : n === 1 ? `<strong>1</strong> day streak` : "No streak yet",
            record: n => `Best: ${n} day${n > 1 ? "s" : ""}`,
            semaine: (n) => `Last 7 days: ${n} solved`,
            jours: ["S", "M", "T", "W", "T", "F", "S"],
            partage: (date, n, res, serie) => `Chess.dev Studio · Puzzle of ${date}\nMate in ${n}: ${res}${serie > 1 ? `\nStreak: ${serie} days in a row` : ""}`,
            res: (essais, sol) => sol ? "👀 with the solution" : essais === 0 ? "✅ solved on the first try" : `✅ solved in ${essais + 1} tries`
        }
    };

    /* -------- Série : jours résolus, gardés sur l'appareil -------- */

    const CLE_SERIE = "chessdev-daily";

    const URL_SITE = "https://ericbmy-dev.github.io/chess-dev-studio/";

    function cleJour(d){
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function lireSerie(){
        try{ const v = JSON.parse(localStorage.getItem(CLE_SERIE)); if(v && v.jours) return v; }catch(e){}
        return { jours: {}, record: 0 };
    }

    function ecrireSerie(s){
        try{ localStorage.setItem(CLE_SERIE, JSON.stringify(s)); }catch(e){}
    }

    function jourDuJour(s){
        const k = cleJour(new Date());
        if(!s.jours[k]) s.jours[k] = { ok: false, essais: 0, solution: false };
        return s.jours[k];
    }

    // Jours consécutifs résolus, jusqu'à aujourd'hui (ou hier si pas encore joué)
    function serieActuelle(s){
        const d = new Date();
        if(!(s.jours[cleJour(d)] || {}).ok) d.setDate(d.getDate() - 1);
        let n = 0;
        while((s.jours[cleJour(d)] || {}).ok){ n++; d.setDate(d.getDate() - 1); }
        return n;
    }

    function noterSerie(maj){
        const s = lireSerie();
        maj(jourDuJour(s));
        s.record = Math.max(s.record || 0, serieActuelle(s));
        ecrireSerie(s);
        rendreSerie();
    }

    function rendreSerie(){

        const s = lireSerie();
        const T = DAILY_TXT[langDaily()];
        const n = serieActuelle(s);
        const auj = s.jours[cleJour(new Date())] || {};

        const compte = $("#daily-streak-count");
        if(compte) compte.innerHTML = T.serie(n);

        const best = $("#daily-streak-best");
        if(best){ best.textContent = T.record(Math.max(s.record || 0, n)); best.hidden = !(s.record > 0); }

        const semaine = $("#daily-week");

        if(semaine){

            let html = "", resolus = 0;
            const d = new Date();
            d.setDate(d.getDate() - 6);

            for(let i = 0; i < 7; i++){
                const ok = (s.jours[cleJour(d)] || {}).ok;
                if(ok) resolus++;
                html += `<li class="${ok ? "is-done" : ""}${i === 6 ? " is-today" : ""}">${T.jours[d.getDay()]}</li>`;
                d.setDate(d.getDate() + 1);
            }

            semaine.innerHTML = html;
            semaine.setAttribute("aria-label", T.semaine(resolus));

        }

        const partager = $("#daily-share");
        if(partager) partager.hidden = !auj.ok;

    }

    function partagerDaily(){

        const s = lireSerie();
        const auj = s.jours[cleJour(new Date())];

        if(!auj || !auj.ok) return;

        const T = DAILY_TXT[langDaily()];
        const date = new Date().toLocaleDateString(langDaily() === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long" });
        const texte = T.partage(date, daily.n, T.res(auj.essais, auj.solution), serieActuelle(s));

        const copier = () => {
            const fini = () => statusDaily("copie");
            if(navigator.clipboard && window.isSecureContext){
                navigator.clipboard.writeText(texte + "\n" + URL_SITE).then(fini, secours);
            }else{
                secours();
            }
            function secours(){
                const zone = document.createElement("textarea");
                zone.value = texte + "\n" + URL_SITE;
                zone.setAttribute("readonly", "");
                zone.style.position = "fixed";
                zone.style.opacity = "0";
                document.body.appendChild(zone);
                zone.select();
                try{ document.execCommand("copy"); }catch(e){}
                zone.remove();
                fini();
            }
        };

        // Partage natif sur mobile, copie ailleurs
        if(navigator.share && matchMedia("(pointer: coarse)").matches){
            navigator.share({ text: texte, url: URL_SITE }).catch(err => { if(err && err.name !== "AbortError") copier(); });
        }else{
            copier();
        }

    }

    function langDaily(){ return (typeof langueActuelle !== "undefined" && langueActuelle === "en") ? "en" : "fr"; }

    function plusTard(fn, ms){ daily.timers.push(setTimeout(fn, ms)); }

    function annulerTimers(){ daily.timers.forEach(clearTimeout); daily.timers = []; }

    function estMat(etat){ return estEnEchec(etat, etat.turn) && genererCoupsLegaux(etat).length === 0; }

    function initDaily(){

        const board = $("#daily-board");

        if(!board || typeof PUZZLES_MAT1 === "undefined" || typeof parserFEN !== "function") return;

        // Un puzzle par jour : index stable sur la date locale
        const now = new Date();
        const jour = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);

        const mat2 = (typeof PUZZLES_MAT2 !== "undefined") && PUZZLES_MAT2.length && jour % 2 === 1;
        const liste = mat2 ? PUZZLES_MAT2 : PUZZLES_MAT1;

        daily.n = mat2 ? 2 : 1;
        daily.puzzle = liste[Math.floor(jour / 2) % liste.length];
        daily.depart = daily.puzzle.fen;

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

                c.addEventListener("click", () => clicDaily(sq));
                c.addEventListener("keydown", e => {
                    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); clicDaily(sq); }
                });

                board.appendChild(c);

            }

        }

        const reset = $("#daily-reset");

        if(reset) reset.addEventListener("click", () => chargerDaily());

        const sol = $("#daily-solution");

        if(sol) sol.addEventListener("click", montrerSolution);

        const share = $("#daily-share");

        if(share) share.addEventListener("click", partagerDaily);

        chargerDaily();

        majTexteDaily();

        rendreSerie();

        if((lireSerie().jours[cleJour(new Date())] || {}).ok) statusDaily("deja");

    }

    function chargerDaily(){

        annulerTimers();

        daily.etat = parserFEN(daily.depart);
        daily.sel = null;
        daily.coups = [];
        daily.fini = false;
        daily.bloque = false;
        daily.etape = 1;
        daily.dernier = null;

        const board = $("#daily-board");

        if(board) board.classList.remove("is-solved");

        statusDaily("");

        rendreDaily();

    }

    function rendreDaily(){

        if(!daily.etat) return;

        $$("#daily-board .echiquier-case").forEach(c => {

            const sq = c.dataset.square;
            const p = daily.etat.board[sq];

            c.classList.remove("case-selectionnee", "coup-possible", "coup-capture", "derniere-de", "derniere-a");
            c.innerHTML = p ? htmlPiece(p) : "";

            if(daily.sel === sq) c.classList.add("case-selectionnee");

            if(daily.dernier){
                if(daily.dernier.from === sq) c.classList.add("derniere-de");
                if(daily.dernier.to === sq) c.classList.add("derniere-a");
            }

            const coup = daily.coups.find(m => m.to === sq);

            if(coup){
                c.classList.add("coup-possible");
                if(coup.capture) c.classList.add("coup-capture");
            }

        });

    }

    function statusDaily(cle, arg){

        const el = $("#daily-status");

        if(!el) return;

        el.dataset.key = cle;
        el.dataset.arg = arg || "";

        const t = DAILY_TXT[langDaily()][cle];

        el.textContent = !cle ? "" : (typeof t === "function" ? t(arg) : t);
        el.className = "daily-status" + (cle === "ok" ? " is-ok" : cle === "ko" ? " is-ko" : "");

    }

    function jouerDaily(coup){

        daily.etat = appliquerCoup(daily.etat, coup);
        daily.dernier = coup;
        daily.sel = null;
        daily.coups = [];

        rendreDaily();

    }

    function celebrer(coup){

        if(window.ChessSons) ChessSons.jouer("succes");

        daily.fini = true;
        statusDaily("ok");
        $("#daily-board").classList.add("is-solved");

        // Le premier résultat du jour est celui qui compte
        noterSerie(j => { if(!j.ok){ j.ok = true; } });

        if(motionOn()){
            const cible = $(`#daily-board [data-square="${coup.to}"] svg`);
            if(cible) gsap.from(cible, { scale: 1.6, rotate: -20, duration: 0.7, ease: "back.out(2.5)" });
            gsap.fromTo(".daily-sticker", { scale: 0.6, rotate: -30 }, { scale: 1, rotate: -8, duration: 0.8, ease: "back.out(2.2)" });
        }

    }

    function echec(){

        if(window.ChessSons) ChessSons.jouer("erreur");

        daily.fini = true;
        daily.echecs++;

        noterSerie(j => { if(!j.ok) j.essais++; });

        statusDaily("ko");

        // Après un premier échec, on propose la solution
        const sol = $("#daily-solution");
        if(sol) sol.hidden = false;

        if(motionOn()) gsap.fromTo("#daily-board", { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1.2, 0.3)" });

        plusTard(() => { chargerDaily(); statusDaily("ko"); }, 1100);

    }

    // Réplique noire : la défense qui laisse le moins de mats en un
    function repliqueNoire(etat){

        const repliques = genererCoupsLegaux(etat);

        let meilleure = repliques[0];
        let min = Infinity;

        for(const r of repliques){

            const apres = appliquerCoup(etat, r);
            const mats = genererCoupsLegaux(apres).filter(m => estMat(appliquerCoup(apres, m))).length;

            if(mats < min){ min = mats; meilleure = r; }

        }

        return meilleure;

    }

    function clicDaily(sq){

        if(daily.fini || daily.bloque) return;

        const etat = daily.etat;
        const p = etat.board[sq];

        const candidats = daily.coups.filter(m => m.to === sq);

        if(daily.sel && candidats.length){

            // Promotion : la dame par défaut
            const coup = candidats.find(m => !m.promotion || /Q$/.test(m.promotion)) || candidats[0];

            const restant = daily.n - daily.etape + 1;
            const bon = restant === 1
                ? estMat(appliquerCoup(etat, coup))
                : coupMeneAuMatForce(etat, coup, restant);

            jouerDaily(coup);

            if(!bon){ echec(); return; }

            if(estMat(daily.etat)){ celebrer(coup); return; }

            // Mat en 2 : les noirs répondent, puis le joueur doit mater
            daily.bloque = true;
            statusDaily("reply");

            plusTard(() => {

                jouerDaily(repliqueNoire(daily.etat));
                daily.etape++;
                daily.bloque = false;
                statusDaily("finish");

            }, 700);

            return;

        }

        // Sélection d'une pièce du camp au trait
        if(p && p[0] === etat.turn){

            if(daily.sel === sq){ daily.sel = null; daily.coups = []; }
            else{
                daily.sel = sq;
                daily.coups = genererCoupsLegaux(etat).filter(m => m.from === sq);
            }

            rendreDaily();
            return;

        }

        daily.sel = null;
        daily.coups = [];
        rendreDaily();
        statusDaily("pick");

    }

    // Joue toute la ligne gagnante depuis la position de départ
    function montrerSolution(){

        chargerDaily();

        noterSerie(j => { if(!j.ok) j.solution = true; });

        const en = langDaily() === "en";
        const ligne = [];
        let etat = daily.etat;

        for(let k = daily.n; k >= 1; k--){

            const coups = genererCoupsLegaux(etat);
            const gagnant = coups.find(m => k === 1 ? estMat(appliquerCoup(etat, m)) : coupMeneAuMatForce(etat, m, k));

            if(!gagnant) break;

            ligne.push({ coup: gagnant, san: coupVersSAN(etat, gagnant, en) });
            etat = appliquerCoup(etat, gagnant);

            if(k > 1 && !estMat(etat)){
                const r = repliqueNoire(etat);
                ligne.push({ coup: r, san: coupVersSAN(etat, r, en) });
                etat = appliquerCoup(etat, r);
            }

        }

        if(!ligne.length) return;

        daily.bloque = true;

        // Notation : « 1. Ta8# » ou « 1. Dc7 Ka8 2. Db8# »
        const texte = ligne.map((l, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : "") + l.san).join(" ");

        ligne.forEach((l, i) => plusTard(() => {

            jouerDaily(l.coup);

            if(i === ligne.length - 1){
                daily.fini = true;
                daily.bloque = false;
                $("#daily-board").classList.add("is-solved");
                statusDaily("solution", texte);
            }

        }, 500 + i * 800));

    }

    function majTexteDaily(){

        if(!daily.puzzle) return;

        const lang = langDaily();
        const en = lang === "en";
        const T = DAILY_TXT[lang];

        const set = (sel, txt) => { const el = $(sel); if(el) el.textContent = txt; };

        set("#daily-title", T.title(daily.n));
        set(".daily-sticker > span", T.sticker(daily.n));
        set(".daily-hint", T.hint(daily.n));

        const theme = $("#daily-theme");

        if(theme){
            const t = en ? daily.puzzle.theme_en : daily.puzzle.theme;
            theme.textContent = t.split("—").pop().trim();
        }

        const date = $("#daily-date");

        if(date){
            const d = new Date();
            date.dateTime = d.toISOString().slice(0, 10);
            date.textContent = d.toLocaleDateString(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long" });
        }

        const st = $("#daily-status");

        if(st && st.dataset.key) statusDaily(st.dataset.key, st.dataset.arg);

        rendreSerie();

        rendreDaily();

    }

    /* =====================================================
       STICKERS DU HERO : on les décolle, on les déplace,
       on les recolle (double-clic : retour à leur place)
    ===================================================== */

    /* Position des stickers gardée sur l'appareil */
    const CLE_STICKERS = "chessdev-stickers";

    const lireStickers = () => {
        try{ return JSON.parse(localStorage.getItem(CLE_STICKERS)) || {}; }
        catch(e){ return {}; }
    };

    const ecrireStickers = memo => {
        try{ localStorage.setItem(CLE_STICKERS, JSON.stringify(memo)); }
        catch(e){ /* stockage indisponible : tant pis */ }
    };

    function initStickers(){

        const compteurs = {};

        $$(".home-hero .sticker, .play-hero .sticker").forEach(st => {

            // Clé stable : espace + rang du sticker dans cet espace
            const espace = st.closest(".play-hero") ? "jouer" : "accueil";
            compteurs[espace] = (compteurs[espace] || 0) + 1;
            const cle = espace + "-" + compteurs[espace];

            let depart = null;

            const centre = () => {
                const r = st.getBoundingClientRect();
                return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            };

            const lire = nom => parseFloat(st.style.getPropertyValue(nom)) || 0;

            // Écart à l'écran -> repère du conteneur (qui peut être tourné)
            const versLocal = (x, y) => {
                const m = new DOMMatrixReadOnly(getComputedStyle(st.parentElement).transform);
                const a = Math.atan2(m.b, m.a);
                const cos = Math.cos(-a), sin = Math.sin(-a);
                return { x: x * cos - y * sin, y: x * sin + y * cos };
            };

            let fige = false;

            // Une fois décollé, le sticker ne flotte plus : il reste où on le pose
            const figer = () => {
                if(fige || !hasGsap) return;
                fige = true;
                const parent = st.parentElement;
                parent.dataset.fige = "1";      // les animations de la vue ne le refont plus flotter
                gsap.killTweensOf(parent, "rotation,yPercent");
                gsap.to(parent, { rotation: 0, yPercent: 0, duration: 0.25, ease: "power2.out" });
            };

            const memoriser = () => {
                const memo = lireStickers();
                memo[cle] = { dx: lire("--dx"), dy: lire("--dy"), r: parseFloat(st.style.getPropertyValue("--st-r")) || null };
                ecrireStickers(memo);
            };

            const oublier = () => {
                const memo = lireStickers();
                delete memo[cle];
                ecrireStickers(memo);
            };

            // Restaure la dernière position (le sticker ne flotte plus)
            const garde = lireStickers()[cle];

            if(garde && (garde.dx || garde.dy)){

                st.style.setProperty("--dx", garde.dx + "px");
                st.style.setProperty("--dy", garde.dy + "px");
                if(garde.r !== null && garde.r !== undefined) st.style.setProperty("--st-r", garde.r + "deg");

                fige = true;
                st.parentElement.dataset.fige = "1";

                if(hasGsap){
                    gsap.killTweensOf(st.parentElement, "rotation,yPercent");
                    gsap.set(st.parentElement, { rotation: 0, yPercent: 0 });
                }

                // Écran plus petit depuis : s'il dépasse de son espace, il revient à sa place
                requestAnimationFrame(() => {
                    const zone = (st.closest(".home-stage, .home-hero, .play-hero") || st).getBoundingClientRect();
                    if(!zone.height) return;
                    const r = st.getBoundingClientRect();
                    if(r.left < zone.left - 4 || r.right > zone.right + 4 || r.bottom > zone.bottom + 4 || r.top < zone.top - 4){
                        st.style.removeProperty("--dx");
                        st.style.removeProperty("--dy");
                        st.style.removeProperty("--st-r");
                        oublier();
                    }
                });

            }

            st.addEventListener("pointerdown", e => {

                if(e.button !== 0) return;

                e.preventDefault();
                st.setPointerCapture(e.pointerId);

                const c = centre();

                arreterChute();

                // Point de prise sur le sticker : il reste sous le doigt
                depart = { gx: e.clientX - c.x, gy: e.clientY - c.y, vx: e.clientX, pts: [] };

                st.classList.remove("is-dropped");
                st.classList.add("is-dragging");
                st.style.setProperty("--drag-r", "0deg");

                figer();

            });

            st.addEventListener("pointermove", e => {

                if(!depart) return;

                // Recalage sur le curseur : compense aussi le flottement du conteneur
                const c = centre();
                const d = versLocal(e.clientX - depart.gx - c.x, e.clientY - depart.gy - c.y);
                st.style.setProperty("--dx", (lire("--dx") + d.x).toFixed(1) + "px");
                st.style.setProperty("--dy", (lire("--dy") + d.y).toFixed(1) + "px");

                // Inclinaison selon la vitesse horizontale, comme un papier qu'on tire
                const v = Math.max(-16, Math.min(16, (e.clientX - depart.vx) * 0.6));
                depart.vx = e.clientX;
                st.style.setProperty("--drag-r", v.toFixed(1) + "deg");

                // Derniers points du geste : donnent l'élan au lâcher
                const t = performance.now();
                depart.pts.push({ x: e.clientX, y: e.clientY, t });
                while(depart.pts.length > 2 && t - depart.pts[0].t > 90) depart.pts.shift();

            });

            /* -------- Chute : gravité, rebonds, rotation -------- */

            let chute = null;

            const arreterChute = () => {
                if(chute){ cancelAnimationFrame(chute.raf); chute = null; }
                st.classList.remove("is-falling");
            };

            const tomber = (vx, vy) => {

                const stage = st.closest(".home-stage, .home-hero, .play-hero");

                if(!stage) return;

                let rot = parseFloat(st.style.getPropertyValue("--drag-r")) || 0;
                let w = vx * 0.12;          // vitesse de rotation (deg/s)
                let prec = performance.now();
                let calme = 0;

                st.style.setProperty("--spin", rot + "deg");
                st.classList.add("is-falling");

                const G = 2600;             // gravité (px/s²)

                const pas = maintenant => {

                    const dt = Math.min(0.032, (maintenant - prec) / 1000);
                    prec = maintenant;

                    const zone = stage.getBoundingClientRect();

                    // Accueil masqué (autre page) : on arrête
                    if(!zone.height){ arreterChute(); return; }

                    vy += G * dt;
                    rot += w * dt;

                    let mx = vx * dt, my = vy * dt;

                    st.style.setProperty("--spin", rot.toFixed(1) + "deg");

                    const avant = st.getBoundingClientRect();
                    const sol = zone.bottom;
                    const gauche = zone.left, droite = zone.right;

                    // Collisions prévues sur la boîte du sticker
                    if(avant.bottom + my > sol){
                        my = sol - avant.bottom;
                        if(Math.abs(vy) > 260){
                            vy = -vy * 0.42;            // rebond amorti
                            w = w * 0.6 + vx * 0.08;
                        }else{
                            vy = 0;
                        }
                        vx *= 0.82;                     // frottement au sol
                        w *= 0.85;
                    }

                    if(avant.left + mx < gauche){ mx = gauche - avant.left; vx = Math.abs(vx) * 0.5; w = -w * 0.6; }
                    if(avant.right + mx > droite){ mx = droite - avant.right; vx = -Math.abs(vx) * 0.5; w = -w * 0.6; }

                    const d = versLocal(mx, my);
                    st.style.setProperty("--dx", (lire("--dx") + d.x).toFixed(1) + "px");
                    st.style.setProperty("--dy", (lire("--dy") + d.y).toFixed(1) + "px");

                    const auSol = sol - (avant.bottom + my) < 1.5;

                    calme = auSol && Math.abs(vx) < 25 && vy === 0 ? calme + 1 : 0;

                    if(calme > 6){

                        // Posé : il garde l'angle de sa chute
                        const angle = ((rot % 360) + 540) % 360 - 180;
                        chute = null;
                        st.classList.remove("is-falling");
                        st.style.setProperty("--st-r", angle.toFixed(1) + "deg");
                        st.classList.add("is-dropped");
                        memoriser();
                        return;

                    }

                    chute.raf = requestAnimationFrame(pas);

                };

                chute = { raf: requestAnimationFrame(pas) };

            };

            const lacher = () => {

                if(!depart) return;

                const pts = depart.pts;

                depart = null;
                st.classList.remove("is-dragging");

                // Sans animations : il reste là où on le lâche
                if(!motionOn()){
                    st.style.setProperty("--st-r", (Math.random() * 16 - 8).toFixed(1) + "deg");
                    memoriser();
                    return;
                }

                // Élan du geste (px/s)
                let vx = 0, vy = 0;

                if(pts.length >= 2){
                    const a = pts[0], b = pts[pts.length - 1];
                    const dt = Math.max(16, b.t - a.t) / 1000;
                    if(performance.now() - b.t < 120){
                        vx = Math.max(-2200, Math.min(2200, (b.x - a.x) / dt));
                        vy = Math.max(-2200, Math.min(2200, (b.y - a.y) / dt));
                    }
                }

                tomber(vx, vy);

            };

            st.addEventListener("pointerup", lacher);
            st.addEventListener("pointercancel", lacher);
            st.addEventListener("animationend", () => st.classList.remove("is-dropped"));

            st.addEventListener("dblclick", () => {
                arreterChute();
                st.style.removeProperty("--dx");
                st.style.removeProperty("--dy");
                st.style.removeProperty("--st-r");
                oublier();
            });

        });

    }

    /* Barre de progression des puzzles : suit le compteur « n / total » */
    function initPuzzleProgress(){

        const compteur = $("#puzzle-compteur");
        const barre = $(".puzzle-progress span");

        if(!compteur || !barre) return;

        const maj = () => {
            const m = compteur.textContent.match(/(\d+)\s*\/\s*(\d+)/);
            barre.style.width = m ? (Number(m[1]) / Number(m[2]) * 100) + "%" : "0";
        };

        new MutationObserver(maj).observe(compteur, { childList: true, characterData: true, subtree: true });

        maj();

    }

    /* Liens « défiler vers » internes à l'accueil (sans changer le hash) */
    function initScrollLinks(){

        document.addEventListener("click", e => {

            const a = e.target.closest("[data-scroll-to]");

            if(!a) return;

            const cible = $("." + a.dataset.scrollTo);

            if(!cible) return;

            e.preventDefault();

            cible.scrollIntoView({ behavior: motionOn() ? "smooth" : "auto", block: "start" });

        });

    }

    /* =====================================================
       MINI-ÉCHIQUIERS (Apprendre) : positions dessinées dans
       la palette du site, à partir des données de l'explorateur
    ===================================================== */

    const FEN_DEPART = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    // Joue une suite de coups {de, a} et renvoie l'état + le dernier coup
    function positionApres(coups){

        let etat = parserFEN(FEN_DEPART);
        let dernier = null;

        for(const c of coups || []){

            const coup = genererCoupsLegaux(etat).find(m => m.from === c.de && m.to === c.a);

            if(!coup) break;

            etat = appliquerCoup(etat, coup);
            dernier = coup;

        }

        return { etat, dernier };

    }

    function htmlMiniBoard(etat, dernier, label){

        const fichiers = "abcdefgh";
        let cases = "";

        for(let r = 8; r >= 1; r--){

            for(let f = 0; f < 8; f++){

                const sq = fichiers[f] + r;
                const p = etat.board[sq];
                const cls = ["mb-sq", (f + r) % 2 === 0 ? "mb-dark" : "mb-light"];

                if(dernier && (dernier.from === sq || dernier.to === sq)) cls.push("mb-last");

                cases += `<span class="${cls.join(" ")}">${p ? htmlPiece(p) : ""}</span>`;

            }

        }

        return `<div class="mini-board" role="img" aria-label="${label}">${cases}</div>`;

    }

    function initMiniBoards(){

        if(typeof parserFEN !== "function" || typeof htmlPiece !== "function") return;

        const data = (typeof OUVERTURES_ECHIQUIER !== "undefined") ? OUVERTURES_ECHIQUIER : {};

        // Cartes des ouvertures : dessine la position finale de chaque ouverture
        $$(".fan-card").forEach(carte => {

            const lien = $("[data-ouverture-link]", carte);
            const cadre = $(".fan-board", carte);
            const ouv = lien && data[lien.dataset.ouvertureLink];

            if(!cadre || !ouv) return;

            const label = cadre.dataset.label || ouv.nom;
            const { etat, dernier } = positionApres(ouv.coups);
            const final = htmlMiniBoard(etat, dernier, label);

            cadre.innerHTML = final;

            // Survol / focus : rejoue l'ouverture coup par coup depuis le départ
            if(!motionOn()) return;

            let timers = [];
            const stop = () => { timers.forEach(clearTimeout); timers = []; };

            const rejouer = () => {

                stop();

                cadre.innerHTML = htmlMiniBoard(parserFEN(FEN_DEPART), null, label);

                ouv.coups.forEach((c, i) => timers.push(setTimeout(() => {
                    const pos = positionApres(ouv.coups.slice(0, i + 1));
                    cadre.innerHTML = htmlMiniBoard(pos.etat, pos.dernier, label);
                }, 350 + i * 520)));

            };

            const finir = () => { stop(); cadre.innerHTML = final; };

            carte.addEventListener("pointerenter", rejouer);
            carte.addEventListener("pointerleave", finir);
            carte.addEventListener("focusin", rejouer);
            carte.addEventListener("focusout", e => { if(!carte.contains(e.relatedTarget)) finir(); });

        });

        // Hero : la position de départ, en grand
        const hero = $(".learn-hero-board");

        if(hero){
            hero.innerHTML = htmlMiniBoard(parserFEN(FEN_DEPART), null, hero.dataset.label || "");
        }

    }

    /* =====================================================
       INITIALISATION
    ===================================================== */

    function init(){

        document.documentElement.classList.add(motionOn() ? "motion" : "no-motion");

        prepareSplits();

        initMarquees();

        initTopbar();

        initOpeningLinks();

        initFooter();

        initDaily();

        initStickers();

        initMiniBoards();

        initPuzzleProgress();

        initScrollLinks();

        observeTheme();

        document.addEventListener("langue:change", onLanguageChange);

        window.addEventListener("hashchange", onHashChange);

        // Lien d'évitement : ne pas casser le routeur
        const skip = $(".skip-link");

        if(skip) skip.addEventListener("click", e => { e.preventDefault(); $("#contenu").focus(); });

        onHashChange();

        // Les polices changent les mesures : recalcul une fois chargées
        if(document.fonts && hasGsap){

            document.fonts.ready.then(() => { moveIndicator(); ScrollTrigger.refresh(); });

        }

        if(hasGsap) window.addEventListener("load", () => ScrollTrigger.refresh());

    }

    return { init };

})();

window.ChessApp = ChessApp;
