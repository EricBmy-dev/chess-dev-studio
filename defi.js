/* =====================================================
   CHESS.DEV STUDIO — DÉFI ENTRE AMIS
   Chacun résout le même puzzle du jour, puis envoie un lien
   contenant son résultat. Ouvrir le lien d'un ami l'ajoute au
   classement du jour, gardé sur cet appareil (aucun serveur).
   Clé : « chessdev-amis ».
===================================================== */

"use strict";

(function(){

    const CLE = "chessdev-amis";
    const CLE_SERIE = "chessdev-daily";
    const GARDER_JOURS = 30;

    const en = () => (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const $ = (s, r = document) => r.querySelector(s);

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v14-defi-titre": "Friends' ranking",
            "v14-defi-intro": "Everyone solves the same daily puzzle. Send your link: when a friend opens it, your score joins their ranking (kept on their device, no server).",
            "v14-defi-nom": "Your name",
            "v14-defi-copier": "Copy my challenge link"
        });
    }

    const TX = () => en() ? {
        classement: d => `Ranking for ${d}`,
        moi: "You",
        resultat: (e, s) => s ? "with the solution" : e === 0 ? "first try" : `${e + 1} tries`,
        vide: "Solve today's puzzle, then share your link.",
        copie: "Link copied: send it to a friend.",
        pasResolu: "Solve today's puzzle first.",
        pasNom: "Enter your name first.",
        recu: (n, d) => `${n}'s score for ${d} was added.`,
        invalide: "That challenge link is not valid."
    } : {
        classement: d => `Classement du ${d}`,
        moi: "Vous",
        resultat: (e, s) => s ? "avec la solution" : e === 0 ? "du premier coup" : `en ${e + 1} essais`,
        vide: "Résolvez le puzzle du jour, puis partagez votre lien.",
        copie: "Lien copié : envoyez-le à un ami.",
        pasResolu: "Résolvez d'abord le puzzle du jour.",
        pasNom: "Saisissez d'abord votre nom.",
        recu: (n, d) => `Le score de ${n} du ${d} a été ajouté.`,
        invalide: "Ce lien de défi n'est pas valide."
    };

    const cleJour = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const dateLisible = cle => new Date(cle + "T12:00:00").toLocaleDateString(en() ? "en-GB" : "fr-FR", { day: "numeric", month: "long" });

    const lire = () => { try{ const v = JSON.parse(localStorage.getItem(CLE)); if(v && v.jours) return v; }catch(e){} return { nom: "", jours: {} }; };
    const ecrire = v => { try{ localStorage.setItem(CLE, JSON.stringify(v)); }catch(e){} };

    const versB64 = t => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const depuisB64 = t => decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))));

    const nettoyerNom = n => String(n || "").replace(/[<>&"]/g, "").trim().slice(0, 20);

    function monResultat(cle){
        try{
            const j = (JSON.parse(localStorage.getItem(CLE_SERIE)) || { jours: {} }).jours[cle];
            return j && j.ok ? { e: Math.max(0, j.essais | 0), s: !!j.solution } : null;
        }catch(err){ return null; }
    }

    // Moins d'essais d'abord ; avec la solution en dernier
    const score = r => (r.s ? 1000 : 0) + r.e;

    const etat = { dateAffichee: cleJour(new Date()) };

    function message(t, ok){
        const m = $("#defi-message");
        if(!m) return;
        m.textContent = t;
        m.className = "puzzle-message" + (ok === true ? " succes" : ok === false ? " erreur" : "");
    }

    function rendre(){
        const liste = $("#defi-classement");
        if(!liste) return;
        const t = TX();
        const cle = etat.dateAffichee;
        const donnees = lire();
        const lignes = Object.entries(donnees.jours[cle] || {}).map(([nom, r]) => ({ nom, r, moi: false }));
        const mien = monResultat(cle);
        if(mien){
            const nom = nettoyerNom(donnees.nom) || t.moi;
            const i = lignes.findIndex(l => l.nom === nom);
            if(i >= 0) lignes.splice(i, 1);
            lignes.push({ nom, r: mien, moi: true });
        }
        lignes.sort((a, b) => score(a.r) - score(b.r) || a.nom.localeCompare(b.nom));
        const titre = $("#defi-classement-titre");
        if(titre) titre.textContent = t.classement(dateLisible(cle));
        liste.innerHTML = "";
        if(!lignes.length){ const li = document.createElement("li"); li.textContent = t.vide; li.className = "defi-vide"; liste.appendChild(li); return; }
        lignes.forEach((l, i) => {
            const li = document.createElement("li");
            if(l.moi) li.className = "is-moi";
            const nom = document.createElement("strong");
            nom.textContent = l.nom;
            li.append(nom, " · " + t.resultat(l.r.e, l.r.s));
            liste.appendChild(li);
        });
    }

    function lien(){
        const donnees = lire();
        const cle = cleJour(new Date());
        const mien = monResultat(cle);
        if(!mien) return null;
        const nom = nettoyerNom(donnees.nom);
        if(!nom) return false;
        const code = versB64(JSON.stringify({ v: 1, d: cle, n: nom, e: mien.e, s: mien.s ? 1 : 0 }));
        return location.origin + location.pathname + "?defi=" + code;
    }

    function recevoir(code){
        try{
            const o = JSON.parse(depuisB64(code));
            const nom = nettoyerNom(o.n);
            if(o.v !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(o.d) || !nom || !Number.isFinite(o.e)) throw new Error("format");
            const donnees = lire();
            (donnees.jours[o.d] = donnees.jours[o.d] || {})[nom] = { e: Math.max(0, Math.min(99, o.e | 0)), s: !!o.s };
            // On ne garde que les derniers jours
            Object.keys(donnees.jours).sort().slice(0, -GARDER_JOURS).forEach(k => delete donnees.jours[k]);
            ecrire(donnees);
            etat.dateAffichee = o.d;
            rendre();
            const d = $("#defi");
            if(d) d.open = true;
            message(TX().recu(nom, dateLisible(o.d)), true);
        }catch(err){
            message(TX().invalide, false);
        }
    }

    function copier(){
        const l = lien();
        if(l === null){ message(TX().pasResolu, false); return; }
        if(l === false){ message(TX().pasNom, false); const c = $("#defi-nom"); if(c) c.focus(); return; }
        const ok = () => message(TX().copie, true);
        if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(l).then(ok, () => { window.prompt("", l); });
        else window.prompt("", l);
    }

    function init(){
        if(!$("#defi")) return;
        const champ = $("#defi-nom");
        champ.value = lire().nom || "";
        champ.addEventListener("change", () => { const d = lire(); d.nom = nettoyerNom(champ.value); ecrire(d); rendre(); });
        $("#defi-copier").addEventListener("click", () => { const d = lire(); d.nom = nettoyerNom(champ.value); ecrire(d); copier(); });
        document.addEventListener("langue:change", rendre);
        // Le puzzle du jour résolu change le classement : on se met à jour à l'ouverture
        $("#defi").addEventListener("toggle", rendre);
        rendre();

        const q = new URLSearchParams(location.search).get("defi");
        if(q){
            recevoir(q);
            // Adresse propre : on retire le code une fois lu
            history.replaceState(null, "", location.pathname + location.hash);
        }
    }

    window.ChessDefi = { recevoir, lien, rendre };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();
