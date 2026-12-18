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
            "v13-duel-code-inv": "Invitation code",
            "v14-duel-cadence": "Time control",
            "v14-duel-libre": "No clock",
            "v14-duel-diag": "Connection diagnostic",
            "v14-duel-accepter": "Accept",
            "v14-duel-refuser": "Decline",
            "v14-duel-nulle": "Offer a draw",
            "v14-duel-reprise": "Ask for a takeback"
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
        quitte: "Your friend left the game.",
        tempsVous: "You ran out of time.",
        tempsEux: "Your friend ran out of time: you win!",
        nulleDemande: "Your friend offers a draw.",
        nulleEnvoyee: "Draw offer sent.",
        nulleRefus: "Your friend declined the draw.",
        nulleOk: "Draw agreed.",
        repriseDemande: "Your friend asks to take back a move.",
        repriseEnvoyee: "Takeback request sent.",
        repriseRefus: "Your friend declined the takeback.",
        repriseOk: "Move taken back.",
        diag: {
            internet: o => `Internet option: ${o ? "ticked" : "not ticked"}`,
            cand: (h, s, m) => `Addresses found: ${h} local, ${s} public${m ? " (hidden by the browser)" : ""}`,
            etatIce: e => `Network state: ${e}`,
            etatConn: e => `Connection state: ${e}`,
            conseilInternet: "Tip: tick “Play across the Internet” on BOTH sides before inviting, if you are not on the same Wi-Fi.",
            conseilStun: "No public address found: a firewall, VPN or school/work network is probably blocking the STUN server. Try another network or a phone hotspot.",
            conseilMdns: "Your browser hides local addresses: that is fine on the same network only if both devices can see each other (no guest Wi-Fi isolation).",
            conseilOk: "Everything looks normal: if it still fails, regenerate the invitation and use the newest codes."
        }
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
        quitte: "Votre ami a quitté la partie.",
        tempsVous: "Vous avez dépassé le temps.",
        tempsEux: "Votre ami a dépassé le temps : vous gagnez !",
        nulleDemande: "Votre ami propose la nulle.",
        nulleEnvoyee: "Proposition de nulle envoyée.",
        nulleRefus: "Votre ami refuse la nulle.",
        nulleOk: "Nulle acceptée.",
        repriseDemande: "Votre ami demande à reprendre son coup.",
        repriseEnvoyee: "Demande de reprise envoyée.",
        repriseRefus: "Votre ami refuse la reprise.",
        repriseOk: "Coup repris.",
        diag: {
            internet: o => `Option Internet : ${o ? "cochée" : "non cochée"}`,
            cand: (h, s, m) => `Adresses trouvées : ${h} locale(s), ${s} publique(s)${m ? " (masquées par le navigateur)" : ""}`,
            etatIce: e => `État du réseau : ${e}`,
            etatConn: e => `État de la connexion : ${e}`,
            conseilInternet: "Conseil : cochez « Jouer à travers Internet » des DEUX côtés avant d'inviter si vous n'êtes pas sur le même Wi-Fi.",
            conseilStun: "Aucune adresse publique trouvée : un pare-feu, un VPN ou un réseau d'école/entreprise bloque sans doute le serveur STUN. Essayez un autre réseau ou le partage de connexion d'un téléphone.",
            conseilMdns: "Votre navigateur masque les adresses locales : sur un même réseau, cela ne marche que si les deux appareils se voient (pas d'isolation du Wi-Fi invité).",
            conseilOk: "Tout semble normal : si cela échoue encore, régénérez l'invitation et utilisez les codes les plus récents."
        }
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

    const d = { pc: null, canal: null, couleur: "w", etat: null, sel: null, coups: [], dernier: null, vus: [], fini: false, ouvert: false, pile: [], tps: null, cadence: "0", demande: null, grace: null };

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
        d.pc.oniceconnectionstatechange = majDiag;
        d.pc.onicegatheringstatechange = majDiag;
        d.pc.onconnectionstatechange = () => {
            majDiag();
            const s = d.pc && d.pc.connectionState;
            if(s === "failed"){ message(TX().echec, "ko"); }
            else if((s === "disconnected" || s === "closed") && d.ouvert && !d.fini){ finir(TX().coupe, true); }
        };
        return d.pc;
    }

    function majDiag(){
        const ul = $("#duel-diag-liste");
        if(!ul || !d.pc) return;
        const sdp = (d.pc.localDescription && d.pc.localDescription.sdp) || "";
        const lignes = sdp.split("\n").filter(l => l.startsWith("a=candidate"));
        const hotes = lignes.filter(l => / typ host/.test(l));
        const pubs = lignes.filter(l => / typ (srflx|relay)/.test(l)).length;
        const mdns = hotes.some(l => /\.local /.test(l));
        const internet = !!($("#duel-internet") && $("#duel-internet").checked);
        const t = TX().diag;
        const items = [t.internet(internet), t.cand(hotes.length, pubs, mdns), t.etatIce(d.pc.iceConnectionState), t.etatConn(d.pc.connectionState)];
        const echec = d.pc.connectionState === "failed" || d.pc.iceConnectionState === "failed";
        if(echec || d.pc.connectionState === "connecting"){
            if(!internet && !pubs) items.push(t.conseilInternet);
            else if(internet && !pubs) items.push(t.conseilStun);
            else if(mdns) items.push(t.conseilMdns);
            else if(echec) items.push(t.conseilOk);
        }
        ul.innerHTML = items.map(x => "<li></li>").join("");
        [...ul.children].forEach((li, i) => { li.textContent = items[i]; });
        if(echec){ const det = $("#duel-diag"); if(det) det.open = true; }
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
            d.cadence = $("#duel-cadence") ? $("#duel-cadence").value : "0";
            const code = await encoder({ t: "offre", s: pc.localDescription.sdp, c: d.cadence });
            majDiag();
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
            d.cadence = o.c || "0";
            pc.ondatachannel = e => brancherCanal(e.channel);
            await pc.setRemoteDescription({ type: "offer", sdp: o.s });
            await pc.setLocalDescription(await pc.createAnswer());
            await attendreCandidats(pc);
            $("#duel-code").value = await encoder({ t: "reponse", s: pc.localDescription.sdp });
            majDiag();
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
            else if(m.t === "temps" && !d.fini) finir(TX().tempsEux, false, true);
            else if(m.t === "nulle" && !d.fini) demander("nulle", TX().nulleDemande);
            else if(m.t === "reprise" && !d.fini) demander("reprise", TX().repriseDemande);
            else if(m.t === "nulle-oui" && !d.fini) finir(TX().nulleOk, false, false);
            else if(m.t === "reprise-oui" && !d.fini){ reculer(d.etat.turn === d.couleur ? 2 : 1); message(TX().repriseOk, "ok"); }
            else if(m.t === "nulle-non"){ message(TX().nulleRefus, "ko"); }
            else if(m.t === "reprise-non"){ message(TX().repriseRefus, "ko"); }
        };
        canal.onclose = () => { if(d.ouvert && !d.fini) finir(TX().coupe, true); };
    }

    const envoyer = o => { if(d.canal && d.canal.readyState === "open") d.canal.send(JSON.stringify(o)); };

    function demarrer(){
        d.etat = parserFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
        d.sel = null; d.coups = []; d.dernier = null; d.fini = false; d.ouvert = true;
        d.vus = [cleRep(d.etat)];
        d.pile = []; d.demande = null;
        initPendule();
        $("#duel-demande").hidden = true;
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
        d.pile.push({ etat: d.etat, vus: d.vus.slice(), dernier: d.dernier });
        const mover = d.etat.turn;
        if(d.tps){ tick(); d.tps[mover] += d.tps.inc; d.tps.dep = Date.now(); }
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
        arreterPendule();
        const zd = $("#duel-demande"); if(zd) zd.hidden = true;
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
        $("#duel-nulle").disabled = d.fini;
        $("#duel-reprise").disabled = d.fini || d.pile.length < (d.etat.turn === d.couleur ? 2 : 1);
        afficherPendule();
    }

    function quitter(){
        if(d.canal && d.canal.readyState === "open" && !d.fini) envoyer({ t: "quitte" });
        d.ouvert = false; d.fini = true;
        arreterPendule();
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

    /* -------- Pendule (chaque navigateur décompte localement) -------- */

    const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

    function initPendule(){
        arreterPendule();
        const [base, inc] = String(d.cadence || "0").split("+").map(Number);
        const zone = $("#duel-horloges");
        if(!base){ d.tps = null; if(zone) zone.hidden = true; return; }
        d.tps = { w: base, b: base, inc: inc || 0, dep: Date.now(), id: setInterval(surTick, 250) };
        if(zone) zone.hidden = false;
    }

    function arreterPendule(){
        if(d.tps && d.tps.id) clearInterval(d.tps.id);
        if(d.tps) d.tps.id = null;
        if(d.grace){ clearTimeout(d.grace); d.grace = null; }
    }

    // Retire le temps écoulé au camp qui a le trait
    function tick(){
        if(!d.tps || !d.etat) return;
        const maintenant = Date.now();
        d.tps[d.etat.turn] -= (maintenant - d.tps.dep) / 1000;
        d.tps.dep = maintenant;
    }

    function surTick(){
        if(d.fini || !d.etat || !d.tps) return;
        tick();
        afficherPendule();
        const cote = d.etat.turn;
        if(d.tps[cote] > 0) return;
        if(cote === d.couleur){
            envoyer({ t: "temps" });
            finir(TX().tempsVous, false, false);
        }else if(!d.grace){
            // l'ami annoncera lui-même son dépassement ; sinon on le constate après 3 s
            d.grace = setTimeout(() => { if(!d.fini) finir(TX().tempsEux, false, true); }, 3000);
        }
    }

    function afficherPendule(){
        if(!d.tps) return;
        const moi = $("#duel-h-moi"), eux = $("#duel-h-eux"), autre = d.couleur === "w" ? "b" : "w";
        if(moi){ moi.textContent = fmt(d.tps[d.couleur]); moi.classList.toggle("actif", !d.fini && d.etat.turn === d.couleur); moi.classList.toggle("bas", d.tps[d.couleur] < 20); }
        if(eux){ eux.textContent = fmt(d.tps[autre]); eux.classList.toggle("actif", !d.fini && d.etat.turn === autre); eux.classList.toggle("bas", d.tps[autre] < 20); }
    }

    /* -------- Nulle et reprise -------- */

    function demander(type, texte){
        d.demande = type;
        $("#duel-demande-texte").textContent = texte;
        $("#duel-demande").hidden = false;
    }

    function repondre(oui){
        const type = d.demande;
        d.demande = null;
        $("#duel-demande").hidden = true;
        if(!type) return;
        envoyer({ t: type + (oui ? "-oui" : "-non") });
        if(!oui) return;
        if(type === "nulle") finir(TX().nulleOk, false, false);
        else{ reculer(d.etat.turn === d.couleur ? 1 : 2); message(TX().repriseOk, "ok"); }
    }

    // Annule n demi-coups
    function reculer(n){
        if(d.pile.length < n) return;
        let p;
        for(let i = 0; i < n; i++) p = d.pile.pop();
        d.etat = p.etat; d.vus = p.vus; d.dernier = p.dernier;
        d.sel = null; d.coups = [];
        if(d.tps) d.tps.dep = Date.now();
        rendre();
    }

    function proposer(type){
        if(d.fini || !d.etat) return;
        if(type === "reprise" && $("#duel-reprise").disabled) return;
        envoyer({ t: type });
        message(type === "nulle" ? TX().nulleEnvoyee : TX().repriseEnvoyee);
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
        $("#duel-nulle").addEventListener("click", () => proposer("nulle"));
        $("#duel-reprise").addEventListener("click", () => proposer("reprise"));
        $("#duel-demande-oui").addEventListener("click", () => repondre(true));
        $("#duel-demande-non").addEventListener("click", () => repondre(false));
        const ci = $("#duel-internet"); if(ci) ci.addEventListener("change", majDiag);
        $("#duel-quitter").addEventListener("click", quitter);
        $$("[data-duel-copier]").forEach(b => b.addEventListener("click", () => copier(b.dataset.duelCopier)));
        document.addEventListener("langue:change", () => { if(d.etat) rendre(); });
        if(window.duelEnAttente){ const c = window.duelEnAttente; window.duelEnAttente = null; rejoindre(c); }
    }

    window.ChessDuel = { rejoindre, encoder, decoder, fmt };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();
