/* =====================================================
   CHESS.DEV STUDIO — PARTIE À DISTANCE
   Deux navigateurs se parlent directement (WebRTC), sans serveur
   de jeu : on s'échange une invitation puis une réponse (deux
   codes courts), et les coups passent par un canal de données.

   Par défaut seules les adresses locales sont utilisées (même
   réseau). L'option « Internet » ajoute un serveur STUN public
   pour trouver son adresse : c'est la seule requête externe du
   site, et elle n'a lieu que si on coche la case.
===================================================== */

"use strict";

(function(){

    if(typeof parserFEN !== "function") return;

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v13-duel-titre": "Play a friend remotely",
            "v13-duel-intro": "A direct browser-to-browser link, no server: you swap two codes, then the game starts. You play White, your friend plays Black.",
            "v13-duel-internet": "Play across the Internet (contacts a public Google STUN server to find your address)",
            "v13-duel-creer": "Invite a friend",
            "v13-duel-hote-1": "1. Send this link to your friend",
            "v13-duel-hote-2": "2. Paste here the code they send back",
            "v13-duel-connecter": "Connect",
            "v13-duel-invite-1": "Send this code back to your friend",
            "v13-duel-copier": "Copy",
            "v13-duel-manuel": "I received an invitation code",
            "v13-duel-rejoindre": "Join",
            "v13-duel-quitter": "Leave",
            "v13-duel-board": "Remote game board",
            "v13-duel-lien": "Invitation link",
            "v13-duel-reponse": "Reply code",
            "v13-duel-code-inv": "Invitation code"
        });
    }

    const TX = () => en() ? {
        prepare: "Preparing the invitation…",
        attente: "Waiting for your friend's reply code…",
        copie: "Copied!",
        reponseGen: "Reply ready: send the code below to your friend, the game starts when they connect.",
        connexion: "Connecting…",
        invalide: "That code is not valid.",
        echec: "Connection failed. Try again, or tick the Internet option if you are not on the same network.",
        coupe: "The connection was lost.",
        vous: "Your move.",
        eux: "Your friend is thinking…",
        tu: c => `You play ${c === "w" ? "White" : "Black"}.`,
        matVous: "Checkmate: you win!",
        matEux: "Checkmate: your friend wins.",
        pat: "Stalemate: draw.",
        nulle: "Draw.",
        abandonVous: "You resigned.",
        abandonEux: "Your friend resigned: you win!",
        quitte: "Your friend left the game."
    } : {
        prepare: "Préparation de l'invitation…",
        attente: "En attente du code de réponse de votre ami…",
        copie: "Copié !",
        reponseGen: "Réponse prête : envoyez le code ci-dessous à votre ami, la partie démarre dès qu'il se connecte.",
        connexion: "Connexion…",
        invalide: "Ce code n'est pas valide.",
        echec: "La connexion a échoué. Réessayez, ou cochez l'option Internet si vous n'êtes pas sur le même réseau.",
        coupe: "La connexion a été perdue.",
        vous: "À vous de jouer.",
        eux: "Votre ami réfléchit…",
        tu: c => `Vous jouez les ${c === "w" ? "Blancs" : "Noirs"}.`,
        matVous: "Échec et mat : vous gagnez !",
        matEux: "Échec et mat : votre ami gagne.",
        pat: "Pat : partie nulle.",
        nulle: "Partie nulle.",
        abandonVous: "Vous avez abandonné.",
        abandonEux: "Votre ami abandonne : vous gagnez !",
        quitte: "Votre ami a quitté la partie."
    };

    /* -------- Codes d'invitation : JSON compressé puis base64 « URL » -------- */

    const versB64 = octets => btoa(String.fromCharCode(...octets)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const depuisB64 = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

    async function fluxVersOctets(flux){
        return new Uint8Array(await new Response(flux).arrayBuffer());
    }

    async function encoder(objet){
        const brut = new TextEncoder().encode(JSON.stringify(objet));
        if(typeof CompressionStream === "undefined") return "r" + versB64(brut);
        const flux = new Blob([brut]).stream().pipeThrough(new CompressionStream("deflate-raw"));
        return "z" + versB64(await fluxVersOctets(flux));
    }

    async function decoder(code){
        const c = String(code || "").trim().replace(/\s+/g, "");
        const octets = depuisB64(c.slice(1));
        if(c[0] === "r") return JSON.parse(new TextDecoder().decode(octets));
        const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return JSON.parse(new TextDecoder().decode(await fluxVersOctets(flux)));
    }

    /* -------- État de la partie -------- */

    const d = { pc: null, canal: null, couleur: "w", etat: null, sel: null, coups: [], dernier: null, vus: [], fini: false, ouvert: false };

    const message = (texte, type) => {
        const m = $("#duel-message");
        if(!m) return;
        m.textContent = texte;
        m.className = "puzzle-message" + (type === "ok" ? " succes" : type === "ko" ? " erreur" : "");
    };

    const cleRep = etat => exporterFEN(etat).split(" ").slice(0, 4).join(" ");

    function fermerConnexion(){
        try{ if(d.canal) d.canal.close(); }catch(e){}
        try{ if(d.pc) d.pc.close(); }catch(e){}
        d.canal = null; d.pc = null;
    }

    function nouveauPair(){
        const ice = $("#duel-internet") && $("#duel-internet").checked ? [{ urls: "stun:stun.l.google.com:19302" }] : [];
        fermerConnexion();
        d.pc = new RTCPeerConnection({ iceServers: ice });
        d.pc.onconnectionstatechange = () => {
            const s = d.pc && d.pc.connectionState;
            if(s === "failed"){ message(TX().echec, "ko"); }
            else if((s === "disconnected" || s === "closed") && d.ouvert && !d.fini){ finir(TX().coupe, true); }
        };
        return d.pc;
    }

    function attendreCandidats(pc){
        return new Promise(resolve => {
            if(pc.iceGatheringState === "complete") return resolve();
            const fin = () => { pc.removeEventListener("icegatheringstatechange", surEtat); resolve(); };
            const surEtat = () => { if(pc.iceGatheringState === "complete") fin(); };
            pc.addEventListener("icegatheringstatechange", surEtat);
            setTimeout(fin, 5000); // sans Internet, certains navigateurs n'annoncent jamais « complete »
        });
    }

    /* -------- Hôte : invitation → réponse -------- */

    async function inviter(){
        message(TX().prepare);
        $("#duel-invite").hidden = true;
        try{
            const pc = nouveauPair();
            brancherCanal(pc.createDataChannel("echecs"));
            await pc.setLocalDescription(await pc.createOffer());
            await attendreCandidats(pc);
            const code = await encoder({ t: "offre", s: pc.localDescription.sdp });
            const lien = location.origin + location.pathname + "#/jouer/partie?duel=" + code;
            $("#duel-lien").value = lien;
            $("#duel-hote").hidden = false;
            $("#duel-reponse").value = "";
            message(TX().attente);
        }catch(e){
            message(TX().echec, "ko");
        }
    }

    async function connecter(){
        if(!d.pc) return;
        try{
            const r = await decoder($("#duel-reponse").value);
            if(r.t !== "reponse") throw new Error("type");
            await d.pc.setRemoteDescription({ type: "answer", sdp: r.s });
            message(TX().connexion);
        }catch(e){
            message(TX().invalide, "ko");
        }
    }

    /* -------- Invité : invitation → réponse à renvoyer -------- */

    async function rejoindre(code){
        const section = $("#duel");
        if(section) section.open = true;
        message(TX().prepare);
        try{
            const o = await decoder(code);
            if(o.t !== "offre") throw new Error("type");
            const pc = nouveauPair();
            d.couleur = "b";
            pc.ondatachannel = e => brancherCanal(e.channel);
            await pc.setRemoteDescription({ type: "offer", sdp: o.s });
            await pc.setLocalDescription(await pc.createAnswer());
            await attendreCandidats(pc);
            $("#duel-code").value = await encoder({ t: "reponse", s: pc.localDescription.sdp });
            $("#duel-invite").hidden = false;
            $("#duel-hote").hidden = true;
            message(TX().reponseGen, "ok");
            const bloc = $("#duel-invite");
            if(bloc && bloc.scrollIntoView) bloc.scrollIntoView({ block: "center", behavior: "auto" });
        }catch(e){
            message(TX().invalide, "ko");
        }
    }

    /* -------- Canal de données et coups -------- */

    function brancherCanal(canal){
        d.canal = canal;
        canal.onopen = () => {
            d.couleur = d.pc && d.pc.localDescription && d.pc.localDescription.type === "offer" ? "w" : "b";
            demarrer();
        };
        canal.onmessage = e => {
            let m;
            try{ m = JSON.parse(e.data); }catch(x){ return; }
            if(m.t === "coup") coupRecu(m.uci);
            else if(m.t === "abandon") finir(TX().abandonEux, false, true);
            else if(m.t === "quitte" && !d.fini) finir(TX().quitte, true);
        };
        canal.onclose = () => { if(d.ouvert && !d.fini) finir(TX().coupe, true); };
    }

    const envoyer = o => { if(d.canal && d.canal.readyState === "open") d.canal.send(JSON.stringify(o)); };

    function demarrer(){
        d.etat = parserFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
        d.sel = null; d.coups = []; d.dernier = null; d.fini = false; d.ouvert = true;
        d.vus = [cleRep(d.etat)];
        $("#duel-etapes").hidden = true;
        $("#duel-jeu").hidden = false;
        const plateau = $("#duel-plateau");
        ChessEntrainement.construire(plateau, clic);
        plateau.classList.toggle("retourne", d.couleur === "b");
        message(TX().tu(d.couleur), "ok");
        rendre();
    }

    function bilan(){
        const etat = d.etat;
        if(!genererCoupsLegaux(etat).length){
            if(estEnEchec(etat, etat.turn)) return { fin: true, gagnant: etat.turn === "w" ? "b" : "w" };
            return { fin: true, gagnant: null, texte: TX().pat };
        }
        if(ChessEntrainement.materielInsuffisant(etat)) return { fin: true, gagnant: null, texte: TX().nulle };
        if(etat.halfmove >= 100) return { fin: true, gagnant: null, texte: TX().nulle };
        if(d.vus.filter(k => k === d.vus[d.vus.length - 1]).length >= 3) return { fin: true, gagnant: null, texte: TX().nulle };
        return { fin: false };
    }

    function appliquer(coup){
        d.etat = appliquerCoup(d.etat, coup);
        d.vus.push(cleRep(d.etat));
        d.dernier = { from: coup.from, to: coup.to };
        d.sel = null; d.coups = [];
        if(window.ChessSons) ChessSons.jouer(estEnEchec(d.etat, d.etat.turn) ? "echec" : "coup");
        const b = bilan();
        if(b.fin){
            const texte = b.gagnant === null ? b.texte : (b.gagnant === d.couleur ? TX().matVous : TX().matEux);
            finir(texte, false, b.gagnant === d.couleur, true);
        }
        rendre();
    }

    function coupRecu(uci){
        if(d.fini || !d.etat || d.etat.turn === d.couleur) return;
        const coup = coupUCIVersObjet(d.etat, uci);
        if(!coup || !genererCoupsLegaux(d.etat).some(m => m.from === coup.from && m.to === coup.to && (m.promotion || "") === (coup.promotion || ""))) return;
        appliquer(coup);
    }

    function jouerLocal(coup){
        envoyer({ t: "coup", uci: coup.from + coup.to + (coup.promotion ? coup.promotion.toLowerCase() : "") });
        appliquer(coup);
    }

    function clic(sq){
        if(d.fini || !d.etat || d.etat.turn !== d.couleur) return;
        const st = { etat: d.etat, sel: d.sel, coups: d.coups };
        ChessEntrainement.gererClic(st, sq, "duel", jouerLocal);
        d.sel = st.sel; d.coups = st.coups;
        rendre();
    }

    function finir(texte, silencieux, victoire, deja){
        if(d.fini && !deja) return;
        d.fini = true;
        message(texte, victoire ? "ok" : "ko");
        const etat = $("#duel-etat");
        if(etat) etat.textContent = texte;
        if(!silencieux && window.ChessSons) ChessSons.jouer(victoire ? "succes" : "fin");
        rendre();
    }

    function rendre(){
        if(!d.etat) return;
        ChessEntrainement.peindre($("#duel-plateau"), d.etat, { sel: d.sel, coups: d.coups, dernier: d.dernier, statique: d.fini });
        if(!d.fini) $("#duel-etat").textContent = d.etat.turn === d.couleur ? TX().vous : TX().eux;
        $("#duel-abandon").disabled = d.fini;
    }

    function quitter(){
        if(d.canal && d.canal.readyState === "open" && !d.fini) envoyer({ t: "quitte" });
        d.ouvert = false; d.fini = true;
        fermerConnexion();
        d.etat = null; d.couleur = "w";
        $("#duel-jeu").hidden = true;
        $("#duel-etapes").hidden = false;
        $("#duel-hote").hidden = true;
        $("#duel-invite").hidden = true;
        message("");
    }

    function abandonner(){
        if(d.fini) return;
        envoyer({ t: "abandon" });
        finir(TX().abandonVous);
    }

    function copier(id){
        const champ = $("#" + id);
        if(!champ) return;
        const ok = () => message(TX().copie, "ok");
        if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(champ.value).then(ok, () => { champ.select(); document.execCommand("copy"); ok(); });
        else{ champ.select(); document.execCommand("copy"); ok(); }
    }

    function init(){
        if(!$("#duel") || typeof RTCPeerConnection === "undefined"){
            const section = $("#duel");
            if(section) section.hidden = true;
            return;
        }
        $("#duel-creer").addEventListener("click", inviter);
        $("#duel-connecter").addEventListener("click", connecter);
        $("#duel-rejoindre").addEventListener("click", () => rejoindre($("#duel-code-invitation").value));
        $("#duel-abandon").addEventListener("click", abandonner);
        $("#duel-quitter").addEventListener("click", quitter);
        $$("[data-duel-copier]").forEach(b => b.addEventListener("click", () => copier(b.dataset.duelCopier)));
        document.addEventListener("langue:change", () => { if(d.etat) rendre(); });
        if(window.duelEnAttente){ const c = window.duelEnAttente; window.duelEnAttente = null; rejoindre(c); }
    }

    window.ChessDuel = { rejoindre, encoder, decoder };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();
