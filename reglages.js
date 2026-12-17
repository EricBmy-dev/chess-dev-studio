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
        volume: 70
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
            "v12-ok": "Done"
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

        });

        const volume = document.getElementById("reglage-volume");

        if(volume){
            volume.addEventListener("input", () => modifier("volume", Number(volume.value)));
            // Petit son d'essai quand on relâche le curseur
            volume.addEventListener("change", () => {
                if(window.ChessSons && window.ChessSons.actif) window.ChessSons.jouer("coup");
            });
        }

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
