/* =====================================================
   CHESS.DEV STUDIO — RÉGLAGES
   Thème d'échiquier, style des pièces, coordonnées,
   mode daltonien, animations et volume des sons.

   Les réglages sont rangés dans localStorage
   (« chessdev-reglages ») et appliqués sous forme
   d'attributs sur <html> (data-plateau, data-pieces,
   data-coords, data-daltonien, data-animations).
   Un petit script dans <head> les applique dès le
   chargement pour éviter un flash de l'ancien thème.
===================================================== */

"use strict";

(function(){

    const CLE = "chessdev-reglages";

    const DEFAUT = {
        plateau: "bleu",
        pieces: "classique",
        coords: true,
        daltonien: false,
        animations: true,
        volume: 70,
        voix: false
    };

    if(typeof traductionsEN !== "undefined"){
        Object.assign(traductionsEN, {
            "v12-reglages": "Settings",
            "v12-fermer": "Close",
            "v12-legende-plateau": "Board",
            "v12-theme-bleu": "Blue",
            "v12-theme-bois": "Wood",
            "v12-theme-vert": "Green",
            "v12-theme-gris": "Grey",
            "v12-pieces": "Pieces",
            "v12-pieces-classique": "Classic",
            "v12-pieces-contraste": "High contrast",
            "v12-coords": "Show coordinates",
            "v12-legende-confort": "Comfort",
            "v12-daltonien": "Colour-blind mode",
            "v12-daltonien-aide": "Blue and orange instead of green and red",
            "v12-animations": "Reduce animations",
            "v12-animations-aide": "Fully applied on the next page load",
            "v12-volume": "Sound volume",
            "v12-defaut": "Reset to defaults",
            "v12-ok": "Done",
            "v13-voix": "Spoken move announcements",
            "v13-voix-aide": "Reads moves and explored squares aloud",
            "v13-raccourcis": "Keyboard shortcuts",
            "v13-k-aide": "Show this help",
            "v13-k-theme": "Light or dark theme",
            "v13-k-langue": "French or English",
            "v13-k-sons": "Turn sounds on or off",
            "v13-k-reglages": "Open the settings",
            "v13-k-fleches": "Move between the squares of a board",
            "v13-k-entree": "Pick up a piece, then choose its destination",
            "v13-k-debut": "Jump to the edge of the rank",
            "v13-k-echap": "Close a window"
        });
    }

    function lire(){
        try{
            return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || "{}") };
        }catch(e){
            return { ...DEFAUT };
        }
    }

    let reglages = lire();

    function enregistrer(){
        try{ localStorage.setItem(CLE, JSON.stringify(reglages)); }catch(e){}
    }

    function attribut(nom, valeur){
        const h = document.documentElement;
        if(valeur === null) delete h.dataset[nom];
        else h.dataset[nom] = valeur;
    }

    function appliquer(){

        attribut("plateau", reglages.plateau !== "bleu" ? reglages.plateau : null);
        attribut("pieces", reglages.pieces === "contraste" ? "contraste" : null);
        attribut("coords", reglages.coords ? null : "off");
        attribut("daltonien", reglages.daltonien ? "on" : null);
        attribut("animations", reglages.animations ? null : "off");
        attribut("voix", reglages.voix ? "on" : null);

        if(window.ChessSons) window.ChessSons.volume = Math.max(0, Math.min(100, Number(reglages.volume) || 0)) / 100;

    }

    function remplirFormulaire(){

        const radio = document.querySelector(`input[name="reglage-plateau"][value="${reglages.plateau}"]`);
        if(radio) radio.checked = true;

        const champ = id => document.getElementById(id);
        if(champ("reglage-pieces")) champ("reglage-pieces").value = reglages.pieces;
        if(champ("reglage-coords")) champ("reglage-coords").checked = reglages.coords;
        if(champ("reglage-daltonien")) champ("reglage-daltonien").checked = reglages.daltonien;
        if(champ("reglage-animations")) champ("reglage-animations").checked = !reglages.animations;
        if(champ("reglage-volume")) champ("reglage-volume").value = reglages.volume;
        if(champ("reglage-voix")) champ("reglage-voix").checked = reglages.voix;

    }

    function modifier(cle, valeur){
        reglages[cle] = valeur;
        enregistrer();
        appliquer();
    }

    function init(){

        appliquer();

        const dialogue = document.getElementById("reglages");
        const bouton = document.getElementById("reglages-ouvrir");

        if(!dialogue || !bouton) return;

        remplirFormulaire();

        bouton.addEventListener("click", () => {
            remplirFormulaire();
            if(typeof dialogue.showModal === "function") dialogue.showModal();
            else dialogue.setAttribute("open", "");
        });

        // Clic sur le fond : ferme la boîte
        dialogue.addEventListener("click", e => {
            if(e.target === dialogue) dialogue.close();
        });

        dialogue.addEventListener("close", () => bouton.focus());

        dialogue.addEventListener("change", e => {

            const t = e.target;

            if(t.name === "reglage-plateau") modifier("plateau", t.value);
            else if(t.id === "reglage-pieces") modifier("pieces", t.value);
            else if(t.id === "reglage-coords") modifier("coords", t.checked);
            else if(t.id === "reglage-daltonien") modifier("daltonien", t.checked);
            else if(t.id === "reglage-animations") modifier("animations", !t.checked);
            else if(t.id === "reglage-voix") modifier("voix", t.checked);

        });

        const volume = document.getElementById("reglage-volume");

        if(volume){
            volume.addEventListener("input", () => modifier("volume", Number(volume.value)));
            // Petit son d'essai quand on relâche le curseur
            volume.addEventListener("change", () => {
                if(window.ChessSons && window.ChessSons.actif) window.ChessSons.jouer("coup");
            });
        }

        // Raccourcis clavier
        const aide = document.getElementById("raccourcis");
        const ouvrir = d => { if(d && !d.open) typeof d.showModal === "function" ? d.showModal() : d.setAttribute("open", ""); };

        const lienAide = document.getElementById("raccourcis-ouvrir");
        if(lienAide) lienAide.addEventListener("click", () => { dialogue.close(); ouvrir(aide); });

        document.addEventListener("keydown", e => {
            if(e.ctrlKey || e.metaKey || e.altKey) return;
            const cible = e.target;
            if(cible.closest && cible.closest("input, textarea, select, [contenteditable]")) return;
            if(document.querySelector("dialog[open]")) return;
            const touche = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            if(touche === "?"){ e.preventDefault(); ouvrir(aide); }
            else if(touche === "t"){ const b = document.querySelector('#theme-toggle [aria-pressed="false"]'); if(b) b.click(); }
            else if(touche === "l"){ const b = document.getElementById("lang-toggle"); if(b) b.click(); }
            else if(touche === "s"){ const b = document.getElementById("son-toggle"); if(b) b.click(); }
            else if(touche === "r"){ bouton.click(); }
        });

        if(aide) aide.addEventListener("click", e => { if(e.target === aide) aide.close(); });

        const defaut = document.getElementById("reglages-defaut");

        if(defaut){
            defaut.addEventListener("click", () => {
                reglages = { ...DEFAUT };
                enregistrer();
                appliquer();
                remplirFormulaire();
            });
        }

    }

    window.ChessReglages = {
        lire: () => ({ ...reglages }),
        modifier,
        DEFAUT
    };

    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();

})();

/* ---------- Échiquiers : flèches du clavier et pièce annoncée sur chaque case ---------- */
(function(){
    "use strict";

    // Les plateaux qui gèrent déjà les flèches (Partie, Rush) appellent preventDefault : on ne double pas.
    document.addEventListener("keydown", e => {
        if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        const c = e.target.closest && e.target.closest(".echiquier-case");
        const plateau = c && c.closest(".echiquier-plateau");
        if(!plateau) return;
        const sens = plateau.classList.contains("retourne") ? -1 : 1;
        let df = 0, dr = 0;
        switch(e.key){
            case "ArrowLeft":  df = -sens; break;
            case "ArrowRight": df = sens;  break;
            case "ArrowUp":    dr = sens;  break;
            case "ArrowDown":  dr = -sens; break;
            default: return;
        }
        const f = "abcdefgh".indexOf(c.dataset.square[0]) + df;
        const r = Number(c.dataset.square[1]) + dr;
        if(f < 0 || f > 7 || r < 1 || r > 8) return;
        const cible = plateau.querySelector('[data-square="' + "abcdefgh"[f] + r + '"]');
        if(cible){ e.preventDefault(); cible.focus(); }
    });

    // Le nom de la case contient la pièce qui s'y trouve : « e4, pion blanc »
    document.addEventListener("focusin", e => {
        const c = e.target.closest && e.target.closest(".echiquier-case");
        if(!c || !c.dataset.square) return;
        const p = c.querySelector("svg.piece[aria-label]");
        c.setAttribute("aria-label", c.dataset.square + (p ? ", " + p.getAttribute("aria-label") : ""));
    });

})();
