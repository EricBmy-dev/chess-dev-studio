/* =====================================================
   CHESS.DEV STUDIO V7
   MODULE 0
   CONFIGURATION GLOBALE
===================================================== */

"use strict";

/* =====================================================
   CONFIGURATION
===================================================== */

const CONFIG = {

    version: "7.0",

    siteName: "Chess.dev Studio",

    debug: false,

    lectureMotsMinute: 200

};

/* =====================================================
   RACCOURCIS DOM
===================================================== */

const $ = (id) => document.getElementById(id);

const $$ = (selector) => document.querySelector(selector);

const $$$ = (selector) => document.querySelectorAll(selector);

/* =====================================================
   UTILITAIRES
===================================================== */

/* -------- Nombre -------- */

function formatNombre(nombre){

    return Number(nombre).toLocaleString("fr-FR");

}

/* -------- Aléatoire -------- */

function random(min,max){

    return Math.floor(

        Math.random()*(max-min+1)

    )+min;

}

/* -------- Debounce -------- */

function debounce(callback,delay){

    let timer;

    return function(){

        clearTimeout(timer);

        timer = setTimeout(

            () => callback.apply(this,arguments),

            delay

        );

    };

}

/* -------- Throttle -------- */

function throttle(callback,delay){

    let waiting=false;

    return function(){

        if(waiting) return;

        waiting=true;

        callback.apply(this,arguments);

        setTimeout(

            ()=> waiting=false,

            delay

        );

    };

}

/* =====================================================
   VARIABLES GLOBALES
===================================================== */

const App={

    body:document.body,

    html:document.documentElement,

    themeButton:$("theme-toggle")

};

/* =====================================================
   DEBUG
===================================================== */

function log(message){

    if(CONFIG.debug){

        console.log(message);

    }

}

log("✅ Module 0 chargé");
/* =====================================================
   MODULE 1
   CITATION DU JOUR
===================================================== */

const citations = [

    {
        texte : "Les échecs sont la gymnastique de l'esprit.",
        texte_en : "Chess is gymnastics for the mind.",
        auteur : "Blaise Pascal"
    },

    {
        texte : "Aux échecs, comme dans la vie, le meilleur coup est toujours celui que l'on trouve soi-même.",
        texte_en : "In chess, as in life, the best move is always the one you find yourself.",
        auteur : "Savielly Tartakower"
    },

    {
        texte : "Les pions sont l'âme des échecs.",
        texte_en : "Pawns are the soul of chess.",
        auteur : "François-André Philidor"
    },

    {
        texte : "Les échecs exigent une concentration absolue.",
        texte_en : "Chess demands total concentration.",
        auteur : "Magnus Carlsen"
    },

    {
        texte : "Le roi est une pièce forte... uniquement en finale.",
        texte_en : "The king is a strong piece... only in the endgame.",
        auteur : "José Raúl Capablanca"
    },

    {
        texte : "Le tacticien sait quoi faire lorsqu'il y a quelque chose à faire. Le stratège sait quoi faire lorsqu'il n'y a rien à faire.",
        texte_en : "The tactician knows what to do when there is something to do. The strategist knows what to do when there is nothing to do.",
        auteur : "Savielly Tartakower"
    },

    {
        texte : "Les combinaisons naissent d'une position supérieure.",
        texte_en : "Combinations are born from a superior position.",
        auteur : "Garry Kasparov"
    },

    {
        texte : "Chaque partie d'échecs est une aventure.",
        texte_en : "Every game of chess is an adventure.",
        auteur : "David Bronstein"
    },

    {
        texte : "Même le plus long voyage commence par un premier coup.",
        texte_en : "Even the longest journey begins with a first move.",
        auteur : "Proverbe adapté aux échecs"
    },

    {
        texte : "Aux échecs, les erreurs sont toujours là, attendant d'être découvertes.",
        texte_en : "In chess, mistakes are always there, waiting to be discovered.",
        auteur : "Garry Kasparov"
    }

];

/* =====================================================
   AFFICHAGE
===================================================== */

let indexCitationActuelle = null;

function afficherCitation(){

    const citation = $("quote");
    const auteur   = $("author");

    if(!citation || !auteur) return;

    if(indexCitationActuelle === null){

        indexCitationActuelle = random(0, citations.length - 1);

    }

    const c = citations[indexCitationActuelle];

    const texte = (typeof langueActuelle !== "undefined" && langueActuelle === "en")
        ? c.texte_en
        : c.texte;

    citation.textContent = `"${texte}"`;

    auteur.textContent = "— " + c.auteur;

}

log("✅ Module 1 chargé");
/* =====================================================
   MODULE 2
   MODE SOMBRE
===================================================== */

const THEME_KEY = "chessdev-theme";

/* -------- Libellé accessible du bouton de thème (icône seule en V7) -------- */

function majBoutonTheme(){

    if(!App.themeButton) return;

    const sombre = App.body.classList.contains("dark-mode");

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    App.themeButton.setAttribute("aria-label", estAnglais ? "Theme" : "Thème");

    App.themeButton.querySelectorAll("[data-theme-choix]").forEach(bouton => {

        const choixSombre = bouton.dataset.themeChoix === "dark";

        const libelle = choixSombre
            ? (estAnglais ? "Dark mode" : "Mode sombre")
            : (estAnglais ? "Light mode" : "Mode clair");

        bouton.setAttribute("aria-label", libelle);
        bouton.setAttribute("title", libelle);
        bouton.setAttribute("aria-pressed", String(choixSombre === sombre));

    });

}

/* =====================================================
   CHARGEMENT DU THÈME
===================================================== */

function chargerTheme(){

    const theme = localStorage.getItem(THEME_KEY);

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const preferenceSysteme = window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const doitEtreSombre = theme === "dark" || (theme === null && preferenceSysteme);

    if(doitEtreSombre){

        App.body.classList.add("dark-mode");

        if(App.themeButton){

            majBoutonTheme();

        }

    }else{

        App.body.classList.remove("dark-mode");

        if(App.themeButton){

            majBoutonTheme();

        }

    }

}

/* =====================================================
   CHANGEMENT DE THÈME
===================================================== */

function changerTheme(){

    App.body.classList.toggle("dark-mode");

    const sombre = App.body.classList.contains("dark-mode");

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    localStorage.setItem(

        THEME_KEY,

        sombre ? "dark" : "light"

    );

    if(App.themeButton){

        majBoutonTheme();

    }

}

/* =====================================================
   INITIALISATION
===================================================== */

function initialiserTheme(){

    chargerTheme();

    if(App.themeButton){

        App.themeButton.addEventListener("click", e => {

            const bouton = e.target.closest("[data-theme-choix]");

            // Rien à faire si le thème choisi est déjà celui affiché
            if(bouton && bouton.getAttribute("aria-pressed") !== "true") changerTheme();

        });

    }

}

log("✅ Module 2 chargé");
/* =====================================================
   MODULE 6
   COMPTEURS ANIMÉS
===================================================== */

/* =====================================================
   ANIMATION D'UN COMPTEUR
===================================================== */

function animerCompteur(compteur){

    const objectif = Number(

        compteur.dataset.counter

    );

    if(!objectif) return;

    let valeur = 0;

    const duree = 1800;

    const pas = Math.max(

        1,

        Math.ceil(

            objectif / (duree / 16)

        )

    );

    function animation(){

        valeur += pas;

        if(valeur >= objectif){

            compteur.textContent =

                formatNombre(objectif);

            return;

        }

        compteur.textContent =

            formatNombre(valeur);

        requestAnimationFrame(animation);

    }

    animation();

}

/* =====================================================
   OBSERVER
===================================================== */

const observerCompteurs = new IntersectionObserver(

    (entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                animerCompteur(entry.target);

                observerCompteurs.unobserve(

                    entry.target

                );

            }

        });

    },

    {

        threshold:0.4

    }

);

/* =====================================================
   INITIALISATION
===================================================== */

function initialiserCompteurs(){

    $$$(".counter").forEach(compteur=>{

        observerCompteurs.observe(compteur);

    });

}

log("✅ Module 6 chargé");
/* =====================================================
   MODULE 12
   QUIZ TACTIQUE
===================================================== */

const questionsQuiz = [
    {
        question: "Combien de cases peut parcourir un fou en une seule fois, sur une diagonale libre ?",
        question_en: "How many squares can a bishop move at once, along a clear diagonal?",
        reponses: ["1 case", "3 cases maximum", "Autant que la diagonale le permet", "2 cases"],
        reponses_en: ["1 square", "3 squares maximum", "As many as the diagonal allows", "2 squares"],
        correcte: 2,
        explication: "Le fou glisse en diagonale d'autant de cases qu'il veut, tant que rien ne lui barre la route. Il reste donc toujours sur la même couleur de case.",
        explication_en: "The bishop slides diagonally as far as it likes, as long as nothing blocks it. That is why it always stays on the same color of square."
    },
    {
        question: "Quel est le seul coup permettant de déplacer deux pièces en même temps ?",
        question_en: "What is the only move that allows two pieces to move at the same time?",
        reponses: ["La promotion", "Le roque", "La prise en passant", "L'échec et mat"],
        reponses_en: ["Promotion", "Castling", "En passant", "Checkmate"],
        correcte: 1,
        explication: "Au roque, le roi avance de deux cases vers une tour, puis la tour passe de l'autre côté du roi. Il met le roi à l'abri et active la tour en un seul coup.",
        explication_en: "When castling, the king moves two squares towards a rook, then the rook jumps to the king's other side. It tucks the king away and activates the rook in one move."
    },
    {
        question: "Combien de points vaut approximativement une Dame, en valeur matérielle standard ?",
        question_en: "Roughly how many points is a Queen worth, in standard material value?",
        reponses: ["3 points", "5 points", "9 points", "12 points"],
        reponses_en: ["3 points", "5 points", "9 points", "12 points"],
        correcte: 2,
        explication: "La dame vaut environ 9 points : elle cumule les déplacements de la tour (5) et du fou (3). Ce barème est un repère, la position compte aussi.",
        explication_en: "The queen is worth about 9 points: she combines the moves of the rook (5) and the bishop (3). The scale is a guide; the position matters too."
    },
    {
        question: "Quelle pièce ne peut jamais reculer ?",
        question_en: "Which piece can never move backward?",
        reponses: ["Le Cavalier", "Le Pion", "La Tour", "Le Fou"],
        reponses_en: ["The Knight", "The Pawn", "The Rook", "The Bishop"],
        correcte: 1,
        explication: "Le pion n'avance que vers l'avant et prend en diagonale. Arrivé sur la dernière rangée, il se transforme en une autre pièce : c'est la promotion.",
        explication_en: "The pawn only moves forward and captures diagonally. When it reaches the last rank it turns into another piece: that is promotion."
    },
    {
        question: "Quelle ouverture commence par 1.e4 e5 2.Cf3 Cc6 3.Fb5 ?",
        question_en: "Which opening starts with 1.e4 e5 2.Nf3 Nc6 3.Bb5?",
        reponses: ["L'Italienne", "La Sicilienne", "L'Espagnole (Ruy Lopez)", "La Française"],
        reponses_en: ["The Italian", "The Sicilian", "The Spanish (Ruy Lopez)", "The French"],
        correcte: 2,
        explication: "3.Fb5 met la pression sur le cavalier qui défend e5 : c'est la partie espagnole, nommée d'après Ruy López, un prêtre espagnol du XVIᵉ siècle. L'Italienne joue 3.Fc4.",
        explication_en: "3.Bb5 pressures the knight that defends e5: this is the Spanish, named after Ruy López, a 16th-century Spanish priest. The Italian plays 3.Bc4."
    },
    {
        question: "Combien de points vaut environ un cavalier ?",
        question_en: "Roughly how many points is a knight worth?",
        reponses: ["1 point", "3 points", "5 points", "9 points"],
        reponses_en: ["1 point", "3 points", "5 points", "9 points"],
        correcte: 1,
        explication: "Le cavalier vaut environ 3 points, comme le fou. Le pion vaut 1, la tour 5 et la dame 9.",
        explication_en: "A knight is worth about 3 points, like a bishop. A pawn is worth 1, a rook 5 and a queen 9."
    },
    {
        question: "Qu'est-ce que le pat ?",
        question_en: "What is stalemate?",
        reponses: ["Le roi est en échec et ne peut pas s'en sortir", "Le joueur au trait n'a aucun coup légal, sans être en échec", "La même position revient trois fois", "Un joueur dépasse son temps"],
        reponses_en: ["The king is in check and cannot escape", "The player to move has no legal move and is not in check", "The same position occurs three times", "A player runs out of time"],
        correcte: 1,
        explication: "Pat : aucun coup légal, mais pas d'échec. La partie est nulle, même avec beaucoup de matériel en plus. C'est une ressource classique pour sauver une finale perdue.",
        explication_en: "Stalemate: no legal move, but no check. The game is a draw, even with a big material advantage. It is a classic way to save a lost endgame."
    },
    {
        question: "Sur quelle case se place la dame blanche au début de la partie ?",
        question_en: "Which square does the white queen start on?",
        reponses: ["e1", "d1", "d8", "c1"],
        reponses_en: ["e1", "d1", "d8", "c1"],
        correcte: 1,
        explication: "« La dame sur sa couleur » : la dame blanche part de la case blanche d1, la dame noire de la case noire d8, face à face.",
        explication_en: "\"Queen on her color\": the white queen starts on the light square d1, the black queen on the dark square d8, facing each other."
    },
    {
        question: "Quand la prise en passant est-elle possible ?",
        question_en: "When is en passant possible?",
        reponses: ["Dès qu'un pion adverse est à côté du vôtre", "Juste après qu'un pion adverse a avancé de deux cases pour se placer à côté du vôtre", "Seulement sur la dernière rangée", "Quand le roi est en échec"],
        reponses_en: ["Whenever an enemy pawn is next to yours", "Right after an enemy pawn has advanced two squares to land next to yours", "Only on the last rank", "When the king is in check"],
        correcte: 1,
        explication: "Votre pion prend comme si le pion adverse n'avait avancé que d'une case. Attention : c'est possible uniquement au coup qui suit, ensuite le droit est perdu.",
        explication_en: "Your pawn captures as if the enemy pawn had moved only one square. Careful: it is only allowed on the very next move, after that the right is lost."
    },
    {
        question: "Peut-on roquer pour sortir d'un échec ?",
        question_en: "Can you castle to get out of check?",
        reponses: ["Oui, toujours", "Non, jamais", "Seulement le petit roque", "Seulement si la tour n'a pas bougé"],
        reponses_en: ["Yes, always", "No, never", "Only kingside", "Only if the rook has not moved"],
        correcte: 1,
        explication: "On ne roque ni en échec, ni en traversant ou en atteignant une case attaquée. Le roi et la tour concernée ne doivent pas avoir bougé, et les cases entre eux doivent être vides.",
        explication_en: "You cannot castle while in check, nor through or onto an attacked square. The king and that rook must not have moved, and the squares between them must be empty."
    },
    {
        question: "Qui fut le premier champion du monde officiel ?",
        question_en: "Who was the first official world champion?",
        reponses: ["Paul Morphy", "Wilhelm Steinitz", "Emanuel Lasker", "José Raúl Capablanca"],
        reponses_en: ["Paul Morphy", "Wilhelm Steinitz", "Emanuel Lasker", "José Raúl Capablanca"],
        correcte: 1,
        explication: "Wilhelm Steinitz a remporté le premier championnat du monde officiel en 1886, face à Johannes Zukertort. Il a aussi posé les bases du jeu positionnel.",
        explication_en: "Wilhelm Steinitz won the first official world championship in 1886, against Johannes Zukertort. He also laid the foundations of positional play."
    },
    {
        question: "En quelle année Deep Blue a-t-il battu Garry Kasparov en match ?",
        question_en: "In which year did Deep Blue beat Garry Kasparov in a match?",
        reponses: ["1985", "1997", "2005", "2016"],
        reponses_en: ["1985", "1997", "2005", "2016"],
        correcte: 1,
        explication: "En mai 1997 à New York, Deep Blue (IBM) a gagné le match revanche 3,5 à 2,5 : la première victoire d'un ordinateur sur un champion du monde en match.",
        explication_en: "In May 1997 in New York, IBM's Deep Blue won the rematch 3.5 to 2.5: the first time a computer beat a reigning world champion in a match."
    }
];

let indexQuestionActuelle = 0;

let scoreQuiz = 0;

function afficherQuestionQuiz(){

    const conteneur = document.getElementById("quiz-conteneur");

    if(!conteneur) return;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(indexQuestionActuelle >= questionsQuiz.length){

        const titreResultat = estAnglais
            ? `Result: ${scoreQuiz} / ${questionsQuiz.length}`
            : `Résultat : ${scoreQuiz} / ${questionsQuiz.length}`;

        const messageResultat = scoreQuiz === questionsQuiz.length
            ? (estAnglais ? "Perfect score, well done!" : "Score parfait, bravo !")
            : (estAnglais ? "Keep practicing to improve." : "Continuez à vous entraîner pour progresser.");

        const texteBouton = estAnglais ? "Restart the quiz" : "Recommencer le quiz";

        conteneur.innerHTML = `
            <div class="quiz-resultat">
                <h3>${titreResultat}</h3>
                <p>${messageResultat}</p>
                <button id="quiz-recommencer" class="quiz-bouton-recommencer">
                    ${texteBouton}
                </button>
            </div>
        `;

        const boutonRecommencer = document.getElementById(
            "quiz-recommencer"
        );

        boutonRecommencer.addEventListener("click",()=>{

            indexQuestionActuelle = 0;

            scoreQuiz = 0;

            afficherQuestionQuiz();

        });

        return;

    }

    const q = questionsQuiz[indexQuestionActuelle];

    const texteQuestion = estAnglais ? q.question_en : q.question;

    const reponsesAffichees = estAnglais ? q.reponses_en : q.reponses;

    conteneur.innerHTML = `
        <p class="quiz-progression">
            Question ${indexQuestionActuelle + 1} / ${questionsQuiz.length}
        </p>
        <h3 class="quiz-question">${texteQuestion}</h3>
        <div class="quiz-reponses">
            ${reponsesAffichees.map((reponse,i)=>`
                <button class="quiz-reponse-btn" data-index="${i}">
                    ${reponse}
                </button>
            `).join("")}
        </div>
        <div class="quiz-explication" aria-live="polite" hidden></div>
    `;

    const boutonsReponses = conteneur.querySelectorAll(
        ".quiz-reponse-btn"
    );

    const zoneExplication = conteneur.querySelector(".quiz-explication");

    boutonsReponses.forEach(bouton=>{

        bouton.addEventListener("click",()=>{

            const choisi = Number(bouton.dataset.index);

            const juste = choisi === q.correcte;

            boutonsReponses.forEach(b=>{

                b.disabled = true;

                if(Number(b.dataset.index) === q.correcte){

                    b.classList.add("quiz-correcte");

                }

            });

            if(juste){

                scoreQuiz++;

            }
            else{

                bouton.classList.add("quiz-incorrecte");

            }

            // Explication, puis passage à la question suivante au choix du joueur
            const derniere = indexQuestionActuelle === questionsQuiz.length - 1;

            const verdict = juste
                ? (estAnglais ? "Correct!" : "Bonne réponse !")
                : (estAnglais ? "Not quite." : "Pas tout à fait.");

            const texteSuivant = derniere
                ? (estAnglais ? "See my score" : "Voir mon score")
                : (estAnglais ? "Next question" : "Question suivante");

            zoneExplication.className = "quiz-explication " + (juste ? "is-juste" : "is-faux");

            zoneExplication.innerHTML = `
                <p class="quiz-verdict">${verdict}</p>
                <p>${estAnglais ? q.explication_en : q.explication}</p>
                <button type="button" class="quiz-suivant">${texteSuivant} <span aria-hidden="true">→</span></button>
            `;

            zoneExplication.hidden = false;

            const suivant = zoneExplication.querySelector(".quiz-suivant");

            suivant.addEventListener("click",()=>{

                if(derniere && window.ChessProgres) ChessProgres.noterQuiz(scoreQuiz, questionsQuiz.length);

                indexQuestionActuelle++;

                afficherQuestionQuiz();

                const premier = conteneur.querySelector(".quiz-reponse-btn, #quiz-recommencer");

                if(premier) premier.focus({ preventScroll: true });

            });

            suivant.focus({ preventScroll: true });

        });

    });

}

function initialiserQuiz(){

    const conteneur = document.getElementById("quiz-conteneur");

    if(!conteneur) return;

    afficherQuestionQuiz();

}

log("✅ Module 9 quinquies chargé");
/* =====================================================
   MODULE 13
   ÉCHIQUIER INTERACTIF
===================================================== */

/* -------- Rendu d'une pièce en SVG (sprite #pc-*) -------- */

const NOMS_PIECES = {
    P:["pion","pawn"], N:["cavalier","knight"], B:["fou","bishop"],
    R:["tour","rook"], Q:["dame","queen"], K:["roi","king"]
};

function htmlPiece(piece){

    const blanche = piece[0] === "w";

    const type = piece[1];

    const en = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const nom = NOMS_PIECES[type][en ? 1 : 0];

    const couleur = blanche ? (en ? "white" : "blanc") : (en ? "black" : "noir");

    const libelle = en ? `${couleur} ${nom}` : `${nom} ${couleur}`;

    return `<svg class="piece ${blanche ? "piece-blanche" : "piece-noire"}" viewBox="0 0 45 45" role="img" aria-label="${libelle}"><use href="#pc-${type.toLowerCase()}"/></svg>`;

}

const PIECES_UNICODE = {
    wP:"♙", wN:"♘", wB:"♗", wR:"♖", wQ:"♕", wK:"♔",
    bP:"♟", bN:"♞", bB:"♝", bR:"♜", bQ:"♛", bK:"♚"
};

const positionInitialeEchecs = {
    a1:"wR", b1:"wN", c1:"wB", d1:"wQ", e1:"wK", f1:"wB", g1:"wN", h1:"wR",
    a2:"wP", b2:"wP", c2:"wP", d2:"wP", e2:"wP", f2:"wP", g2:"wP", h2:"wP",
    a7:"bP", b7:"bP", c7:"bP", d7:"bP", e7:"bP", f7:"bP", g7:"bP", h7:"bP",
    a8:"bR", b8:"bN", c8:"bB", d8:"bQ", e8:"bK", f8:"bB", g8:"bN", h8:"bR"
};

const OUVERTURES_ECHIQUIER = {

    "italienne":{
        nom:"Ouverture Italienne",
        nom_en:"Italian Opening",
        coups:[
            {de:"e2",a:"e4",san:"1. e4",san_en:"1. e4"},
            {de:"e7",a:"e5",san:"1... e5",san_en:"1... e5"},
            {de:"g1",a:"f3",san:"2. Cf3",san_en:"2. Nf3"},
            {de:"b8",a:"c6",san:"2... Cc6",san_en:"2... Nc6"},
            {de:"f1",a:"c4",san:"3. Fc4",san_en:"3. Bc4"}
        ]
    },

    "sicilienne":{
        nom:"Défense Sicilienne",
        nom_en:"Sicilian Defense",
        coups:[
            {de:"e2",a:"e4",san:"1. e4",san_en:"1. e4"},
            {de:"c7",a:"c5",san:"1... c5",san_en:"1... c5"}
        ]
    },

    "francaise":{
        nom:"Défense Française",
        nom_en:"French Defense",
        coups:[
            {de:"e2",a:"e4",san:"1. e4",san_en:"1. e4"},
            {de:"e7",a:"e6",san:"1... e6",san_en:"1... e6"}
        ]
    },

    "caro-kann":{
        nom:"Défense Caro-Kann",
        nom_en:"Caro-Kann Defense",
        coups:[
            {de:"e2",a:"e4",san:"1. e4",san_en:"1. e4"},
            {de:"c7",a:"c6",san:"1... c6",san_en:"1... c6"}
        ]
    },

    "anglaise":{
        nom:"Ouverture Anglaise",
        nom_en:"English Opening",
        coups:[
            {de:"c2",a:"c4",san:"1. c4",san_en:"1. c4"}
        ]
    },

    "espagnole":{
        nom:"Ouverture Espagnole (Ruy López)",
        nom_en:"Spanish Opening (Ruy López)",
        coups:[
            {de:"e2",a:"e4",san:"1. e4",san_en:"1. e4"},
            {de:"e7",a:"e5",san:"1... e5",san_en:"1... e5"},
            {de:"g1",a:"f3",san:"2. Cf3",san_en:"2. Nf3"},
            {de:"b8",a:"c6",san:"2... Cc6",san_en:"2... Nc6"},
            {de:"f1",a:"b5",san:"3. Fb5",san_en:"3. Bb5"}
        ]
    }

};

const EchiquierEtat = {
    ouvertureActuelle:"italienne",
    indexCoup:0
};

function calculerPositionEchiquier(cle, jusquA){

    const position = Object.assign({}, positionInitialeEchecs);

    const coups = OUVERTURES_ECHIQUIER[cle].coups;

    for(let i=0;i<jusquA;i++){

        const coup = coups[i];

        position[coup.a] = position[coup.de];

        delete position[coup.de];

    }

    return position;

}

function construirePlateauDOM(){

    const plateau = document.getElementById("echiquier-plateau");

    if(!plateau) return;

    plateau.innerHTML = "";

    const fichiers = ["a","b","c","d","e","f","g","h"];

    for(let rangee=8; rangee>=1; rangee--){

        for(let f=0; f<8; f++){

            const caseDiv = document.createElement("div");

            const carre = fichiers[f] + rangee;

            const claire = (f + rangee) % 2 === 0;

            caseDiv.className = "echiquier-case " + (claire ? "claire" : "sombre");

            caseDiv.dataset.square = carre;

            plateau.appendChild(caseDiv);

        }

    }

}

function afficherPositionEchiquier(position, dernierCoup){

    const cases = document.querySelectorAll("#echiquier-plateau .echiquier-case");

    cases.forEach(caseDiv=>{

        const carre = caseDiv.dataset.square;

        caseDiv.classList.remove("derniere-de","derniere-a");

        const piece = position[carre];

        caseDiv.innerHTML = piece
            ? htmlPiece(piece)
            : "";

        if(dernierCoup){

            if(carre === dernierCoup.de) caseDiv.classList.add("derniere-de");

            if(carre === dernierCoup.a) caseDiv.classList.add("derniere-a");

        }

    });

}

function mettreAJourEchiquier(){

    const cle = EchiquierEtat.ouvertureActuelle;

    const coups = OUVERTURES_ECHIQUIER[cle].coups;

    const position = calculerPositionEchiquier(cle, EchiquierEtat.indexCoup);

    const dernierCoup = EchiquierEtat.indexCoup > 0
        ? coups[EchiquierEtat.indexCoup - 1]
        : null;

    afficherPositionEchiquier(position, dernierCoup);

    const titre = document.getElementById("echiquier-titre");

    const compteur = document.getElementById("echiquier-compteur");

    const notation = document.getElementById("echiquier-notation");

    const boutonPrecedent = document.getElementById("echiquier-precedent");

    const boutonSuivant = document.getElementById("echiquier-suivant");

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(titre) titre.textContent = estAnglais
        ? OUVERTURES_ECHIQUIER[cle].nom_en
        : OUVERTURES_ECHIQUIER[cle].nom;

    if(compteur) compteur.textContent = EchiquierEtat.indexCoup + " / " + coups.length;

    if(notation){

        const texteVide = estAnglais ? "Starting position" : "Position de départ";

        notation.textContent = coups
            .slice(0, EchiquierEtat.indexCoup)
            .map(c=> estAnglais ? c.san_en : c.san)
            .join("  ") || texteVide;

    }

    if(boutonPrecedent) boutonPrecedent.disabled = EchiquierEtat.indexCoup === 0;

    if(boutonSuivant) boutonSuivant.disabled = EchiquierEtat.indexCoup === coups.length;

}

function initialiserEchiquier(){

    const plateau = document.getElementById("echiquier-plateau");

    if(!plateau) return;

    construirePlateauDOM();

    mettreAJourEchiquier();

    const boutonSuivant = document.getElementById("echiquier-suivant");

    const boutonPrecedent = document.getElementById("echiquier-precedent");

    const boutonReset = document.getElementById("echiquier-reset");

    const onglets = document.querySelectorAll(".echiquier-onglet[data-ouverture]");

    if(boutonSuivant){

        boutonSuivant.addEventListener("click",()=>{

            const coups = OUVERTURES_ECHIQUIER[EchiquierEtat.ouvertureActuelle].coups;

            if(EchiquierEtat.indexCoup < coups.length){

                EchiquierEtat.indexCoup++;

                mettreAJourEchiquier();

            }

        });

    }

    if(boutonPrecedent){

        boutonPrecedent.addEventListener("click",()=>{

            if(EchiquierEtat.indexCoup > 0){

                EchiquierEtat.indexCoup--;

                mettreAJourEchiquier();

            }

        });

    }

    if(boutonReset){

        boutonReset.addEventListener("click",()=>{

            EchiquierEtat.indexCoup = 0;

            mettreAJourEchiquier();

        });

    }

    onglets.forEach(onglet=>{

        onglet.addEventListener("click",()=>{

            onglets.forEach(o=>o.classList.remove("active"));

            onglet.classList.add("active");

            EchiquierEtat.ouvertureActuelle = onglet.dataset.ouverture;

            EchiquierEtat.indexCoup = 0;

            mettreAJourEchiquier();

        });

    });

}

log("✅ Module 9 sexies chargé");
/* =====================================================
   MODULE 14
   INTERNATIONALISATION (FR/EN)
===================================================== */

let langueActuelle = localStorage.getItem("langue") || "fr";

const traductionsEN = {
    "nav-histoire": "History",
    "nav-regles": "Rules",
    "nav-ouvertures": "Openings",
    "nav-champions": "Champions",
    "nav-ressources": "Resources",
    "search-placeholder": "Search the site...",
    "panel-temps": "Reading time",
    "panel-progression": "Progress",
    "panel-mots": "Words",
    "panel-temps-passe": "Time on page",
    "hero-desc": "Discover the world of chess through its history, its champions, its openings, its strategies, its records and new technologies.",
    "stats-title": "Chess in numbers",
    "stats-intro": "Behind a simple chessboard lies one of the most widely played games in the world, with an ever-growing international community.",
    "stats-joueurs": "Million players",
    "v9-stats-classes": "FIDE-rated players (standard Elo)",
    "stats-gm": "Grandmasters",
    "stats-federations": "Federations affiliated with FIDE",
    "stats-positions": "Possible theoretical positions",
    "sommaire-title": "Table of contents",
    "som-histoire": "History",
    "som-origines": "Origins",
    "som-regles": "Rules",
    "som-ouvertures": "Openings",
    "som-champions": "Champions",
    "som-bienfaits": "Benefits",
    "som-ia": "Artificial intelligence",
    "som-biblio": "Bibliography",
    "welcome-title": "Welcome to the world of chess",
    "welcome-p1": "Chess is one of the oldest strategy games still played today. For over fifteen centuries, it has fascinated beginners and world champions alike thanks to its tactical and strategic depth.",
    "welcome-p2": "A game pits two players against each other, each with <strong>16 pieces</strong> on a board of <strong>64 squares</strong>. The goal is to place the <strong>opponent's king in checkmate</strong>, meaning a position from which no legal defense is possible.",
    "welcome-p3": "Far more than a simple game, chess develops reasoning, memory, analysis, creativity and decision-making. It is now taught in many schools, present in the biggest international competitions, and accessible to everyone through online platforms.",
    "hist-title": "The great history of chess",
    "hist-intro": "From ancient India to modern world championships, chess has crossed civilizations, followed cultural shifts and inspired generations of players. This timeline traces the main stages of its history.",
    "hist-t1-date": "6th century",
    "hist-t1-titre": "The Chaturanga",
    "hist-t1-texte": "Chaturanga appears in India, considered the direct ancestor of modern chess.",
    "hist-t2-date": "7th century",
    "hist-t2-titre": "The Chatrang",
    "hist-t2-texte": "The game reaches Persia, where the rules gradually begin to evolve.",
    "hist-t3-date": "9th century",
    "hist-t3-titre": "The Shatranj",
    "hist-t3-texte": "Scholars of the Arab world develop chess theory and spread the game widely.",
    "hist-t4-date": "1475",
    "hist-t4-titre": "Modern rules",
    "hist-t4-texte": "The Queen gains her current power, giving rise to modern chess.",
    "hist-t5-date": "1886",
    "hist-t5-titre": "First World Championship",
    "hist-t5-texte": "Wilhelm Steinitz becomes the first official World Champion.",
    "hist-t6-date": "1972",
    "hist-t6-titre": "Fischer vs Spassky",
    "hist-t6-texte": "The “Match of the Century” goes beyond sport and becomes a symbol of the Cold War.",
    "hist-t7-date": "1997",
    "hist-t7-titre": "Deep Blue",
    "hist-t7-texte": "IBM's computer beats Garry Kasparov, marking a major milestone in the history of artificial intelligence.",
    "hist-t8-date": "2013",
    "hist-t8-titre": "Magnus Carlsen",
    "hist-t8-texte": "At age 22, Magnus Carlsen becomes World Champion and dominates chess for over a decade.",
    "hist-t9-date": "2024",
    "hist-t9-titre": "Gukesh Dommaraju",
    "hist-t9-texte": "At just 18 years old, Gukesh becomes the youngest World Champion in chess history.",
    "orig-title": "The origins of chess",
    "orig-p1": "The history of chess begins in India around the 6th century with <strong>Chaturanga</strong>, a game inspired by the organization of the Indian army. Each type of piece represented a military unit: infantry, cavalry, elephants and chariots.",
    "orig-p2": "The game then spread to Persia, where it took the name <strong>Chatrang</strong>, before being adopted by the Arab world under the name <strong>Shatranj</strong>. During this period, the first strategic analyses appeared and the rules continued to evolve.",
    "orig-p3": "From the Middle Ages onward, chess gradually gained ground across Europe. The pieces changed names, movements became more dynamic and, toward the end of the 15th century, the Queen gained her current power, giving rise to the modern rules.",
    "orig-p4": "Today, chess is played on every continent. It brings together millions of players, prestigious international competitions and a huge online community.",
    "orig-sources": "General sources: Fédération Internationale des Échecs (<a href=\"https://www.fide.com\" target=\"_blank\" rel=\"noopener noreferrer\">FIDE</a>), <a href=\"https://www.britannica.com/topic/chess\" target=\"_blank\" rel=\"noopener noreferrer\">Encyclopædia Britannica — Chess</a>.",
    "regles-title": "The rules of the game",
    "regles-intro": "A game of chess pits two players against each other, taking turns, with White always moving first. Each player has <strong>16 pieces</strong>, and the shared goal is to place the <strong>opponent's king in checkmate</strong>.",
    "regles-h3-pieces": "Pieces and their movements",
    "regles-th-piece": "Piece",
    "regles-th-valeur": "Value",
    "regles-th-deplacement": "Movement",
    "regles-roi-nom": "King",
    "regles-roi-dep": "One square in any direction.",
    "regles-dame-nom": "Queen",
    "regles-dame-dep": "Horizontally, vertically and diagonally.",
    "regles-tour-nom": "Rook",
    "regles-tour-dep": "Horizontally and vertically.",
    "regles-fou-nom": "Bishop",
    "regles-fou-dep": "Diagonally.",
    "regles-cavalier-nom": "Knight",
    "regles-cavalier-dep": "In an “L” shape, jumping over other pieces.",
    "regles-pion-nom": "Pawn",
    "regles-pion-dep": "Advances one square and captures diagonally.",
    "regles-h3-particulieres": "Special rules",
    "regles-roque": "<strong>Castling:</strong> a simultaneous move of the king and a rook to bring the king to safety.",
    "regles-passant": "<strong>En passant:</strong> an exceptional capture between two pawns in a specific situation.",
    "regles-promotion": "<strong>Promotion:</strong> when a pawn reaches the last rank, it can become a queen, rook, bishop or knight.",
    "regles-h3-fin": "End of a game",
    "regles-fin1": "Checkmate.",
    "regles-fin2": "Resignation by a player.",
    "regles-fin3": "Draw.",
    "regles-fin4": "Stalemate.",
    "regles-fin5": "Insufficient material to checkmate.",
    "regles-h3-competitions": "Official competitions",
    "regles-competitions": "Competitions are organized by <strong>FIDE</strong> (the International Chess Federation). The best players earn the prestigious title of <strong>International Grandmaster</strong> and are ranked using the <strong>Elo</strong> system, which measures their level.",
    "ouv-title": "The main openings",
    "ouv-intro": "The opening covers the first moves of a game. It often shapes piece development, control of the center and the strategic plans that follow. Each system has its own philosophy, whether aggressive, positional or defensive.",
    "ouv-italienne-titre": "Italian Opening",
    "ouv-italienne-texte": "Rapid piece development and an attack on the f7 pawn. An ideal opening for learning fundamental principles.",
    "ouv-sicilienne-titre": "Sicilian Defense",
    "ouv-sicilienne-texte": "A dynamic reply to 1.e4 offering complex positions and strong counterattacking potential.",
    "ouv-francaise-titre": "French Defense",
    "ouv-francaise-texte": "A solid defense that favors pawn structure and positional maneuvering.",
    "ouv-caro-kann-titre": "Caro-Kann Defense",
    "ouv-caro-kann-texte": "Highly regarded for its solidity, it generally leads to balanced positions.",
    "ouv-anglaise-titre": "English Opening",
    "ouv-anglaise-texte": "A flexible opening starting with 1.c4, delaying the central clash to control it from a distance instead.",
    "ouv-espagnole-titre": "Spanish Opening",
    "ouv-espagnole-texte": "Also known as the Ruy López, it remains one of the most studied openings in history.",
    "ouv-echiquier-titre": "Interactive chessboard",
    "ouv-echiquier-desc": "Choose an opening and step through the moves to see how the position builds up on the board.",
    "tab-italienne": "Italian",
    "tab-sicilienne": "Sicilian",
    "tab-francaise": "French",
    "tab-caro-kann": "Caro-Kann",
    "tab-anglaise": "English",
    "tab-espagnole": "Spanish",
    "echiquier-precedent": "Previous",
    "echiquier-suivant": "Next",
    "echiquier-reset": "Reset",
    "ouv-choisir-titre": "How to choose your opening?",
    "ouv-choisir-texte": "There is no universal best opening. The choice mainly depends on the style of play you're after. Aggressive players will generally prefer the Italian or the Sicilian, while those who favor solidity will lean toward the Caro-Kann, the French Defense or the English Opening.",
    "ouv-internal-links": "See also: discover how <a href=\"#champions\">Garry Kasparov</a> and <a href=\"#champions\">Magnus Carlsen</a> used these openings at the highest level, or explore the role of <a href=\"#ia\">artificial intelligence</a> in modern opening analysis.",
    "champ-title": "The greatest world champions",
    "champ-intro": "Since 1886, several generations of champions have shaped the history of chess. Their creativity, preparation and strategic innovations continue to inspire players around the world.",
    "champ-norvege": "Norway",
    "champ-russie": "Russia",
    "champ-etatsunis": "United States",
    "champ-carlsen-p": "World Champion from 2013 to 2023 and holder of the all-time Elo record with 2882 points.",
    "champ-kasparov-p": "Considered one of the greatest players of all time thanks to his aggressive style and preparation.",
    "champ-fischer-p": "Winner of the legendary 1972 World Championship, he popularized chess in the Western world.",
    "champ-legendes-titre": "Other chess legends",
    "champ-l1": "<strong>Wilhelm Steinitz</strong> — first official World Champion.",
    "champ-l2": "<strong>Emanuel Lasker</strong> — champion for twenty-seven years.",
    "champ-l3": "<strong>José Raúl Capablanca</strong> — undisputed master of the endgame.",
    "champ-l4": "<strong>Alexander Alekhine</strong> — famous for his tactical imagination.",
    "champ-l5": "<strong>Mikhail Botvinnik</strong> — founder of the modern Soviet school.",
    "champ-l6": "<strong>Anatoly Karpov</strong> — virtuoso of positional play.",
    "champ-l7": "<strong>Viswanathan Anand</strong> — first Indian World Champion.",
    "champ-l8": "<strong>Vladimir Kramnik</strong> — defeated Kasparov in 2000.",
    "champ-l9": "<strong>Magnus Carlsen</strong> — dominant champion of the 21st century.",
    "champ-l10": "<strong>Gukesh Dommaraju</strong> — youngest World Champion in history.",
    "champ-conclusion": "Each generation brings new ideas, constantly enriching the theory and understanding of the game. The history of chess continues today with the rise of ever younger talents.",
    "bienf-title": "The benefits of chess",
    "bienf-intro": "Far more than a strategy game, chess is an excellent mental workout. Regular practice builds many skills useful in everyday life as well as in school or work.",
    "bienf-c1-titre": "Concentration",
    "bienf-c1-texte": "Every move requires sustained attention and precise analysis of the position.",
    "bienf-c2-titre": "Logic",
    "bienf-c2-texte": "Chess teaches problem-solving by weighing several solutions before making a decision.",
    "bienf-c3-titre": "Memory",
    "bienf-c3-texte": "Studying openings, endgames and tactical patterns strengthens long-term memory.",
    "bienf-c4-titre": "Decision-making",
    "bienf-c4-texte": "Every game builds the ability to choose quickly under time pressure.",
    "bienf-outil-titre": "An educational tool",
    "bienf-outil-texte": "Many schools now use chess as a teaching tool. It fosters patience, perseverance, self-confidence and respect for rules, while stimulating creativity and critical thinking.",
    "ia-title": "Chess and artificial intelligence",
    "ia-intro": "Chess has played a major role in the development of artificial intelligence. From the earliest computer programs to modern neural networks, it serves as a testing ground for new approaches to decision-making.",
    "ia-t1-date": "1997",
    "ia-t1-titre": "Deep Blue",
    "ia-t1-texte": "IBM's supercomputer beats Garry Kasparov in an official match, demonstrating the power of computing.",
    "ia-t2-date": "2017",
    "ia-t2-titre": "AlphaZero",
    "ia-t2-texte": "By learning only the rules of the game, AlphaZero develops an original style capable of surpassing the best traditional engines.",
    "ia-t3-date": "Today",
    "ia-t3-titre": "Stockfish & modern AI",
    "ia-t3-texte": "Analysis engines now assist players, coaches and arbiters. They make it possible to study games with unmatched precision.",
    "ia-revolution-titre": "A revolution for players",
    "ia-p1": "Artificial intelligence has profoundly transformed how chess is learned. It can analyze a game, detect mistakes, suggest the best moves and explore variations that were previously impossible to calculate by hand.",
    "ia-p2": "Despite these advances, creativity, intuition and the enjoyment of playing remain at the heart of chess. Engines have become training partners rather than replacements for players.",
    "quiz-title": "Test your knowledge",
    "quiz-intro": "A short quiz to check your chess fundamentals.",
    "biblio-title": "Going further",
    "biblio-intro": "Chess has an exceptional body of literature. From historical works to strategy manuals, these references let you dig deeper into every aspect of the game, whatever your level.",
    "biblio-livres-titre": "Essential books",
    "biblio-plateformes-titre": "Reference platforms",
    "biblio-progresser-titre": "How to improve",
    "biblio-progresser-texte": "Progress is built above all on regular practice. Playing, analyzing your games, solving tactical exercises and studying endgames remain the most effective ways to steadily raise your level.",
    "concl-p1": "For more than fifteen centuries, chess has crossed civilizations without losing its power to fascinate. Its strategic richness, cultural dimension and universality make it far more than just a game.",
    "concl-p2": "From the first Chaturanga players to today's world champions, from historic clashes to artificial intelligence engines, chess has never stopped evolving while keeping its essence: learning, thinking and creating.",
    "concl-p3": "Whether you're a beginner, a club player or a competitor, every game is a new chance to improve. Every position is a puzzle, every mistake a lesson, every win a reward.",
    "concl-citation": "“Chess is the gymnasium of the mind.”",
    "concl-citation-note": "— Quote traditionally attributed to Blaise Pascal, though its exact origin is not confirmed by historical sources.",
    "footer-p": "© 2026 • Made with passion to share the history, strategy and culture of chess.",
    "footer-updated": "Last updated:",
    "v9-footer-github": "Source code on GitHub",

    "nav-analyse": "Analysis",
    "analyse-title": "Game analysis",
    "analyse-intro": "Load a position (FEN) or a full game (PGN) to display it on the board and get an evaluation from the Stockfish engine, running directly in your browser.",
    "analyse-fen-label": "FEN position",
    "analyse-fen-placeholder": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    "analyse-fen-bouton": "Load",
    "analyse-pgn-label": "PGN game",
    "analyse-pgn-placeholder": "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 ...",
    "analyse-pgn-bouton": "Load game",
    "analyse-position-depart": "Starting position",
    "analyse-stockfish-bouton": "Analyze with Stockfish",
    "v14-analyse-partie": "Analyse the whole game",
    "v14-analyse-courbe": "Evaluation curve: up means White is better",
    "v14-analyse-moments": "Key moments",

    "analyse-astuce": "You can also play directly on the board: drag a piece, or click it then its destination square. The orange arrow shows the next move played in the game; after an analysis, the green one shows the engine's choice.",
    "promotion-label": "Promote to:",
    "nav-puzzles": "Puzzles",
    "puzzle-title": "Tactical puzzles",
    "puzzle-intro": "Over 1,000 puzzles, from easiest to hardest. Pick a category, a level and a theme (fork, back-rank mate…), then play the move by dragging the piece or clicking. Your rating changes with every first attempt, and your own mistakes come back to be practised.",
    "puzzle-cat-mat1": "Mate in 1",
    "v14-revision-cta": "Review now ↗",
    "puzzle-cat-mat2": "Mate in 2",
    "puzzle-cat-tactique": "Tactic (Stockfish)",

    "tab-accueil": "Home",
    "tab-ouvertures": "Openings",
    "tab-analyse": "Analysis",
    "tab-puzzles": "Puzzles",
    "tab-menu": "Menu",

    "analyse-retourner": "Flip",
    "analyse-export-fen": "Copy FEN",
    "analyse-export-pgn": "Export PGN",

    "nav-horloge": "Clock",
    "horloge-title": "Chess clock",
    "horloge-intro": "To play face-to-face on a real board: set the starting time, then tap your own clock after each move to start your opponent's time.",
    "horloge-minutes-label": "Minutes per player",
    "horloge-increment-label": "Increment (seconds)",
    "horloge-appliquer": "Apply",
    "horloge-joueur1": "Player 1",
    "horloge-joueur2": "Player 2",
    "horloge-demarrer": "Start",
    "horloge-pause": "Pause",
    "horloge-reset": "Reset",

    "revoir-tutoriel": "Replay the tutorial",

    "historique-title": "My saved games",
    "historique-nom-placeholder": "Game name (optional)",
    "historique-sauvegarder": "Save this game",
    "historique-vide": "No saved games yet.",
    "puzzle-reset": "Restart",
    "puzzle-suivant": "Next"
};

function appliquerLangue(langue){

    langueActuelle = langue;

    document.documentElement.lang = langue;

    localStorage.setItem("langue", langue);

    const elements = document.querySelectorAll("[data-i18n]");

    elements.forEach(el=>{

        if(el.dataset.i18nFr === undefined){

            el.dataset.i18nFr = el.innerHTML;

        }

        const cle = el.dataset.i18n;

        if(langue === "en" && traductionsEN[cle] !== undefined){

            el.innerHTML = traductionsEN[cle];

        }
        else{

            el.innerHTML = el.dataset.i18nFr;

        }

    });

    const elementsPlaceholder = document.querySelectorAll(
        "[data-i18n-placeholder]"
    );

    elementsPlaceholder.forEach(el=>{

        if(el.dataset.i18nPlaceholderFr === undefined){

            el.dataset.i18nPlaceholderFr = el.getAttribute("placeholder");

        }

        const cle = el.dataset.i18nPlaceholder;

        el.setAttribute(
            "placeholder",
            langue === "en" && traductionsEN[cle] !== undefined
                ? traductionsEN[cle]
                : el.dataset.i18nPlaceholderFr
        );

    });

    const boutonLangue = document.getElementById("lang-toggle");

    if(boutonLangue){

        boutonLangue.textContent = langue === "fr" ? "EN" : "FR";

        boutonLangue.setAttribute(
            "aria-label",
            langue === "fr" ? "EN, switch to English" : "FR, passer en français"
        );

    }

    if(App.themeButton){

        const sombre = App.body.classList.contains("dark-mode");

        majBoutonTheme();

    }

    if(document.getElementById("quiz-conteneur")){

        afficherQuestionQuiz();

    }

    if(document.getElementById("echiquier-plateau")){

        mettreAJourEchiquier();

    }

    if($("quote")){

        afficherCitation();

    }

    if(document.getElementById("analyse-plateau") && AnalyseEtat.positions.length){

        mettreAJourAnalyse();

    }

    if(document.getElementById("historique-liste")){

        rafraichirListeHistorique();

    }

    const themeEl = document.getElementById("puzzle-theme");

    if(themeEl && typeof ENSEMBLES_PUZZLES !== "undefined" && typeof puzzleIndex !== "undefined"){

        const puzzle = puzzlesAffiches()[puzzleIndex];

        if(puzzle) themeEl.textContent = langue === "en" ? puzzle.theme_en : puzzle.theme;

        afficherInfosPuzzle();

        if(puzzleEtatActuel) afficherTraitPuzzle();

        remplirMotifsPuzzle();

    }

}

function notifierChangementLangue(langue){

    document.dispatchEvent(new CustomEvent("langue:change",{ detail:{ langue } }));

}

function initialiserI18n(){

    const boutonLangue = document.getElementById("lang-toggle");

    appliquerLangue(langueActuelle);

    if(boutonLangue){

        boutonLangue.addEventListener("click",()=>{

            appliquerLangue(langueActuelle === "fr" ? "en" : "fr");

            notifierChangementLangue(langueActuelle);

        });

    }

}

log("✅ Module 9 septies chargé");
/* =====================================================
   MODULE 15
   MOTEUR D'ÉCHECS (règles complètes)
===================================================== */

/* =====================================================
   MOTEUR D'ÉCHECS (génération de coups légaux)
   Représentation : objet {a1:"wR", ...}, cases vides absentes
===================================================== */

function frVersCase(f, r){
    if(f < 0 || f > 7 || r < 0 || r > 7) return null;
    return "abcdefgh"[f] + (r + 1);
}

function caseVersFR(sq){
    return [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
}

function copierEtat(etat){
    return {
        board: Object.assign({}, etat.board),
        turn: etat.turn,
        castling: Object.assign({}, etat.castling),
        epSquare: etat.epSquare,
        halfmove: etat.halfmove,
        fullmove: etat.fullmove
    };
}

const DIRECTIONS_FOU = [[1,1],[1,-1],[-1,1],[-1,-1]];
const DIRECTIONS_TOUR = [[1,0],[-1,0],[0,1],[0,-1]];
const DIRECTIONS_DAME = DIRECTIONS_FOU.concat(DIRECTIONS_TOUR);
const SAUTS_CAVALIER = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];

function estAttaquee(etat, sq, parCouleur){

    const [f, r] = caseVersFR(sq);

    // Pions
    const dr = parCouleur === "w" ? -1 : 1;
    for(const df of [-1, 1]){
        const origine = frVersCase(f + df, r + dr);
        if(origine && etat.board[origine] === parCouleur + "P") return true;
    }

    // Cavaliers
    for(const [df, dr2] of SAUTS_CAVALIER){
        const origine = frVersCase(f + df, r + dr2);
        if(origine && etat.board[origine] === parCouleur + "N") return true;
    }

    // Roi
    for(const [df, dr2] of DIRECTIONS_DAME){
        const origine = frVersCase(f + df, r + dr2);
        if(origine && etat.board[origine] === parCouleur + "K") return true;
    }

    // Glissantes : Fou/Dame (diagonales), Tour/Dame (lignes)
    for(const [df, dr2] of DIRECTIONS_FOU){
        let cf = f + df, cr = r + dr2;
        while(true){
            const c = frVersCase(cf, cr);
            if(!c) break;
            const piece = etat.board[c];
            if(piece){
                if(piece[0] === parCouleur && (piece[1] === "B" || piece[1] === "Q")) return true;
                break;
            }
            cf += df; cr += dr2;
        }
    }

    for(const [df, dr2] of DIRECTIONS_TOUR){
        let cf = f + df, cr = r + dr2;
        while(true){
            const c = frVersCase(cf, cr);
            if(!c) break;
            const piece = etat.board[c];
            if(piece){
                if(piece[0] === parCouleur && (piece[1] === "R" || piece[1] === "Q")) return true;
                break;
            }
            cf += df; cr += dr2;
        }
    }

    return false;

}

function trouverRoi(etat, couleur){
    for(const sq in etat.board){
        if(etat.board[sq] === couleur + "K") return sq;
    }
    return null;
}

function estEnEchec(etat, couleur){
    const roi = trouverRoi(etat, couleur);
    if(!roi) return false;
    return estAttaquee(etat, roi, couleur === "w" ? "b" : "w");
}

function genererPseudoCoups(etat){

    const coups = [];
    const couleur = etat.turn;
    const adverse = couleur === "w" ? "b" : "w";

    for(const sq in etat.board){

        const piece = etat.board[sq];
        if(piece[0] !== couleur) continue;

        const type = piece[1];
        const [f, r] = caseVersFR(sq);

        if(type === "P"){

            const dr = couleur === "w" ? 1 : -1;
            const rangDepart = couleur === "w" ? 1 : 6;
            const rangPromotion = couleur === "w" ? 7 : 0;

            const avance1 = frVersCase(f, r + dr);
            if(avance1 && !etat.board[avance1]){

                if(r + dr === rangPromotion){
                    for(const promo of ["Q","R","B","N"]){
                        coups.push({from:sq, to:avance1, piece, promotion:promo});
                    }
                }
                else{
                    coups.push({from:sq, to:avance1, piece});

                    if(r === rangDepart){
                        const avance2 = frVersCase(f, r + 2*dr);
                        if(avance2 && !etat.board[avance2]){
                            coups.push({from:sq, to:avance2, piece, doublePas:true});
                        }
                    }
                }

            }

            for(const df of [-1, 1]){
                const cible = frVersCase(f + df, r + dr);
                if(!cible) continue;
                const cibleEstEp = cible === etat.epSquare;
                if(etat.board[cible] && etat.board[cible][0] === adverse){
                    if(r + dr === rangPromotion){
                        for(const promo of ["Q","R","B","N"]){
                            coups.push({from:sq, to:cible, piece, capture:true, promotion:promo});
                        }
                    }
                    else{
                        coups.push({from:sq, to:cible, piece, capture:true});
                    }
                }
                else if(cibleEstEp){
                    coups.push({from:sq, to:cible, piece, capture:true, enPassant:true});
                }
            }

        }
        else if(type === "N"){

            for(const [df, dr2] of SAUTS_CAVALIER){
                const cible = frVersCase(f + df, r + dr2);
                if(!cible) continue;
                const occ = etat.board[cible];
                if(!occ || occ[0] === adverse){
                    coups.push({from:sq, to:cible, piece, capture: !!occ});
                }
            }

        }
        else if(type === "K"){

            for(const [df, dr2] of DIRECTIONS_DAME){
                const cible = frVersCase(f + df, r + dr2);
                if(!cible) continue;
                const occ = etat.board[cible];
                if(!occ || occ[0] === adverse){
                    coups.push({from:sq, to:cible, piece, capture: !!occ});
                }
            }

            // Roque
            const rangRoque = couleur === "w" ? 0 : 7;
            if(r === rangRoque && f === 4 && !estEnEchec(etat, couleur)){

                if(etat.castling[couleur + "K"]){
                    const b1 = frVersCase(5, rangRoque), b2 = frVersCase(6, rangRoque);
                    if(!etat.board[b1] && !etat.board[b2] &&
                       !estAttaquee(etat, b1, adverse) && !estAttaquee(etat, b2, adverse)){
                        coups.push({from:sq, to:b2, piece, roque:"K"});
                    }
                }

                if(etat.castling[couleur + "Q"]){
                    const b1 = frVersCase(3, rangRoque), b2 = frVersCase(2, rangRoque), b3 = frVersCase(1, rangRoque);
                    if(!etat.board[b1] && !etat.board[b2] && !etat.board[b3] &&
                       !estAttaquee(etat, b1, adverse) && !estAttaquee(etat, b2, adverse)){
                        coups.push({from:sq, to:b2, piece, roque:"Q"});
                    }
                }

            }

        }
        else{

            const directions = type === "B" ? DIRECTIONS_FOU
                : type === "R" ? DIRECTIONS_TOUR
                : DIRECTIONS_DAME;

            for(const [df, dr2] of directions){
                let cf = f + df, cr = r + dr2;
                while(true){
                    const cible = frVersCase(cf, cr);
                    if(!cible) break;
                    const occ = etat.board[cible];
                    if(!occ){
                        coups.push({from:sq, to:cible, piece});
                    }
                    else{
                        if(occ[0] === adverse){
                            coups.push({from:sq, to:cible, piece, capture:true});
                        }
                        break;
                    }
                    cf += df; cr += dr2;
                }
            }

        }

    }

    return coups;

}

function appliquerCoup(etat, coup){

    const nouvel = copierEtat(etat);
    const couleur = coup.piece[0];

    delete nouvel.board[coup.from];

    if(coup.enPassant){
        const rangCapture = couleur === "w" ? Number(coup.to[1]) - 1 : Number(coup.to[1]) + 1;
        delete nouvel.board[coup.to[0] + rangCapture];
    }

    nouvel.board[coup.to] = coup.promotion ? (couleur + coup.promotion) : coup.piece;

    if(coup.roque){
        const rang = coup.to[1];
        if(coup.roque === "K"){
            delete nouvel.board["h" + rang];
            nouvel.board["f" + rang] = couleur + "R";
        }
        else{
            delete nouvel.board["a" + rang];
            nouvel.board["d" + rang] = couleur + "R";
        }
    }

    // Mise à jour des droits de roque
    if(coup.piece[1] === "K"){
        nouvel.castling[couleur + "K"] = false;
        nouvel.castling[couleur + "Q"] = false;
    }
    if(coup.from === "a1" || coup.to === "a1") nouvel.castling.wQ = false;
    if(coup.from === "h1" || coup.to === "h1") nouvel.castling.wK = false;
    if(coup.from === "a8" || coup.to === "a8") nouvel.castling.bQ = false;
    if(coup.from === "h8" || coup.to === "h8") nouvel.castling.bK = false;

    nouvel.epSquare = coup.doublePas
        ? coup.from[0] + (couleur === "w" ? Number(coup.from[1]) + 1 : Number(coup.from[1]) - 1)
        : null;

    nouvel.halfmove = (coup.capture || coup.piece[1] === "P") ? 0 : etat.halfmove + 1;
    if(couleur === "b") nouvel.fullmove++;
    nouvel.turn = couleur === "w" ? "b" : "w";

    return nouvel;

}

function genererCoupsLegaux(etat){

    const pseudo = genererPseudoCoups(etat);
    const legaux = [];

    for(const coup of pseudo){
        const apres = appliquerCoup(etat, coup);
        if(!estEnEchec(apres, etat.turn)){
            legaux.push(coup);
        }
    }

    return legaux;

}

log("✅ Module 9 octies chargé");
/* =====================================================
   MODULE 16
   NOTATION FEN / PGN
===================================================== */

/* =====================================================
   FEN
===================================================== */

function positionInitiale(){
    return parserFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
}

function parserFEN(fen){

    const parties = fen.trim().split(/\s+/);
    const [placement, trait, roques, ep, demiCoups, coupsPleins] = parties;

    const board = {};
    const rangees = placement.split("/");

    for(let i = 0; i < 8; i++){
        const rang = 8 - i; // rangée 8 en haut du FEN
        let file = 0;
        for(const car of rangees[i]){
            if(/\d/.test(car)){
                file += Number(car);
            }
            else{
                const couleur = car === car.toUpperCase() ? "w" : "b";
                const lettresVersType = {
                    p:"P", n:"N", b:"B", r:"R", q:"Q", k:"K"
                };
                const type = lettresVersType[car.toLowerCase()];
                const sq = frVersCase(file, rang - 1);
                board[sq] = couleur + type;
                file++;
            }
        }
    }

    return {
        board,
        turn: trait === "b" ? "b" : "w",
        castling: {
            wK: roques && roques.includes("K"),
            wQ: roques && roques.includes("Q"),
            bK: roques && roques.includes("k"),
            bQ: roques && roques.includes("q")
        },
        epSquare: (ep && ep !== "-") ? ep : null,
        halfmove: demiCoups ? Number(demiCoups) : 0,
        fullmove: coupsPleins ? Number(coupsPleins) : 1
    };

}

function exporterFEN(etat){

    const typesVersLettre = {P:"p", N:"n", B:"b", R:"r", Q:"q", K:"k"};
    let placement = [];

    for(let i = 0; i < 8; i++){
        const rang = 8 - i;
        let ligne = "";
        let vides = 0;
        for(let f = 0; f < 8; f++){
            const sq = frVersCase(f, rang - 1);
            const piece = etat.board[sq];
            if(!piece){
                vides++;
            }
            else{
                if(vides > 0){ ligne += vides; vides = 0; }
                const lettre = typesVersLettre[piece[1]];
                ligne += piece[0] === "w" ? lettre.toUpperCase() : lettre;
            }
        }
        if(vides > 0) ligne += vides;
        placement.push(ligne);
    }

    const roques =
        (etat.castling.wK ? "K" : "") +
        (etat.castling.wQ ? "Q" : "") +
        (etat.castling.bK ? "k" : "") +
        (etat.castling.bQ ? "q" : "") || "-";

    return [
        placement.join("/"),
        etat.turn,
        roques,
        etat.epSquare || "-",
        etat.halfmove,
        etat.fullmove
    ].join(" ");

}

/* =====================================================
   PGN -> SAN tokens
===================================================== */

function extraireCoupsSAN(pgn){

    let texte = pgn;

    texte = texte.replace(/\{[^}]*\}/g, " ");       // commentaires
    texte = texte.replace(/;[^\n]*/g, " ");          // commentaires ; jusqu'à fin de ligne
    texte = texte.replace(/\$\d+/g, " ");            // NAG
    texte = texte.replace(/\[[^\]]*\]/g, " ");       // en-têtes PGN [Event "..."]

    // Variantes entre parenthèses (on les retire, on garde la ligne principale)
    let precedent;
    do{
        precedent = texte;
        texte = texte.replace(/\([^()]*\)/g, " ");
    } while(texte !== precedent);

    texte = texte.replace(/\d+\.(\.\.)?/g, " ");     // numéros de coup "12." ou "12..."
    texte = texte.replace(/1-0|0-1|1\/2-1\/2|\*/g, " "); // résultat

    return texte.trim().split(/\s+/).filter(Boolean);

}

/* =====================================================
   SAN -> coup
===================================================== */

function sanVersCoup(etat, san){

    const propre = san.replace(/[+#!?]+$/g, "");

    if(propre === "O-O" || propre === "0-0"){
        return genererCoupsLegaux(etat).find(c => c.roque === "K");
    }
    if(propre === "O-O-O" || propre === "0-0-0"){
        return genererCoupsLegaux(etat).find(c => c.roque === "Q");
    }

    const match = propre.match(
        /^([NBRQK])?([a-h])?([1-8])?(x)?([a-h][1-8])(=([NBRQ]))?$/
    );

    if(!match) return null;

    const [, piece, ficheDisamb, rangDisamb, capture, destination, , promotion] = match;
    const typePiece = piece || "P";

    const candidats = genererCoupsLegaux(etat).filter(c=>{
        if(c.piece[1] !== typePiece) return false;
        if(c.to !== destination) return false;
        if(promotion && c.promotion !== promotion) return false;
        if(!promotion && c.promotion) return false;
        if(ficheDisamb && c.from[0] !== ficheDisamb) return false;
        if(rangDisamb && c.from[1] !== rangDisamb) return false;
        return true;
    });

    if(candidats.length === 1) return candidats[0];

    // Ambiguïté résiduelle (rare) : on retourne le premier candidat valide
    return candidats[0] || null;

}

/* =====================================================
   COUP -> SAN (pour afficher lisiblement les coups Stockfish)
===================================================== */

const LETTRES_PIECE_FR = {N:"C", B:"F", R:"T", Q:"D", K:"R"};
const LETTRES_PIECE_EN = {N:"N", B:"B", R:"R", Q:"Q", K:"K"};

function coupVersSAN(etat, coup, enAnglais){

    if(coup.roque === "K") return "O-O";
    if(coup.roque === "Q") return "O-O-O";

    const type = coup.piece[1];
    const lettres = enAnglais ? LETTRES_PIECE_EN : LETTRES_PIECE_FR;
    const lettrePiece = type === "P" ? "" : lettres[type];

    let disambiguation = "";

    if(type !== "P"){

        const legaux = genererCoupsLegaux(etat);

        const memeArrivee = legaux.filter(c=>
            c.piece[1] === type && c.to === coup.to && c.from !== coup.from
        );

        if(memeArrivee.length > 0){

            const memeColonne = memeArrivee.some(c => c.from[0] === coup.from[0]);
            const memeLigne = memeArrivee.some(c => c.from[1] === coup.from[1]);

            if(!memeColonne){
                disambiguation = coup.from[0];
            }
            else if(!memeLigne){
                disambiguation = coup.from[1];
            }
            else{
                disambiguation = coup.from;
            }

        }

    }

    const captureTxt = coup.capture ? "x" : "";

    const prefixePion = (type === "P" && coup.capture) ? coup.from[0] : "";

    const promotionTxt = coup.promotion ? "=" + lettres[coup.promotion] : "";

    let san = lettrePiece + prefixePion + disambiguation + captureTxt + coup.to + promotionTxt;

    const apres = appliquerCoup(etat, coup);
    const adversaire = coup.piece[0] === "w" ? "b" : "w";

    if(estEnEchec(apres, adversaire)){

        san += genererCoupsLegaux(apres).length === 0 ? "#" : "+";

    }

    return san;

}

function coupUCIVersObjet(etat, coupUCI){

    const from = coupUCI.slice(0, 2);
    const to = coupUCI.slice(2, 4);
    const promotionLettre = coupUCI.length > 4 ? coupUCI[4].toUpperCase() : null;

    return genererCoupsLegaux(etat).find(c=>
        c.from === from && c.to === to &&
        (promotionLettre ? c.promotion === promotionLettre : !c.promotion)
    ) || null;

}

/* =====================================================
   RECHERCHE DE MAT FORCÉ (pour les puzzles "mat en N")
===================================================== */

function existeMatForceDansN(etat, n){

    if(n < 1) return false;

    const couleur = etat.turn;
    const adversaire = couleur === "w" ? "b" : "w";
    const legaux = genererCoupsLegaux(etat);

    for(const coup of legaux){

        const apres = appliquerCoup(etat, coup);
        const coupsAdversaire = genererCoupsLegaux(apres);

        if(coupsAdversaire.length === 0){

            if(estEnEchec(apres, adversaire)) return true;

            continue;

        }

        if(n === 1) continue;

        let toutesMenentAuMat = true;

        for(const repliqueAdverse of coupsAdversaire){

            const apresReplique = appliquerCoup(apres, repliqueAdverse);

            if(!existeMatForceDansN(apresReplique, n - 1)){

                toutesMenentAuMat = false;

                break;

            }

        }

        if(toutesMenentAuMat) return true;

    }

    return false;

}

function coupMeneAuMatForce(etat, coup, n){

    const apres = appliquerCoup(etat, coup);
    const adversaire = coup.piece[0] === "w" ? "b" : "w";
    const coupsAdversaire = genererCoupsLegaux(apres);

    if(coupsAdversaire.length === 0) return estEnEchec(apres, adversaire);

    if(n === 1) return false;

    return coupsAdversaire.every(
        repliqueAdverse => existeMatForceDansN(appliquerCoup(apres, repliqueAdverse), n - 1)
    );

}

log("✅ Module 9 nonies chargé");
/* =====================================================
   MODULE 17
   INTERFACE D'ANALYSE (FEN / PGN / Stockfish)
===================================================== */

const AnalyseEtat = {
    positions: [],   // liste des {fen, san, coup} pour chaque étape (0 = position de départ)
    index: 0
};

function ouvrirSelecteurPromotion(prefixe, callback){

    const conteneur = document.getElementById(prefixe + "-promotion");

    if(!conteneur){

        callback("Q");

        return;

    }

    conteneur.hidden = false;

    conteneur.querySelectorAll("button").forEach(bouton=>{

        bouton.onclick = ()=>{

            conteneur.hidden = true;

            callback(bouton.dataset.piece);

        };

    });

}

let analyseSelection = null;

let analyseCoupsPossibles = [];

function construirePlateauAnalyseDOM(){

    const plateau = document.getElementById("analyse-plateau");

    if(!plateau) return;

    plateau.innerHTML = "";

    const fichiers = ["a","b","c","d","e","f","g","h"];

    for(let rangee=8; rangee>=1; rangee--){

        for(let f=0; f<8; f++){

            const caseDiv = document.createElement("div");

            const carre = fichiers[f] + rangee;

            const claire = (f + rangee) % 2 === 0;

            caseDiv.className = "echiquier-case " + (claire ? "claire" : "sombre");

            caseDiv.dataset.square = carre;

            caseDiv.tabIndex = 0;

            caseDiv.setAttribute("role", "button");

            caseDiv.setAttribute("aria-label", carre);

            caseDiv.addEventListener("click", ()=> gererClicAnalyse(carre));

            caseDiv.addEventListener("keydown", (e)=>{

                if(e.key === "Enter" || e.key === " "){

                    e.preventDefault();

                    gererClicAnalyse(carre);

                }

            });

            plateau.appendChild(caseDiv);

        }

    }

}

function gererClicAnalyse(carre){

    const etatActuel = AnalyseEtat.positions[AnalyseEtat.index].etat;

    if(analyseSelection){

        const candidats = analyseCoupsPossibles.filter(c => c.to === carre);

        if(candidats.length > 0){

            if(candidats.length > 1){

                ouvrirSelecteurPromotion("analyse", (typeChoisi)=>{

                    const coupFinal = candidats.find(c => c.promotion === typeChoisi) || candidats[0];

                    jouerCoupAnalyse(coupFinal);

                });

            }
            else{

                jouerCoupAnalyse(candidats[0]);

            }

            return;

        }

    }

    const piece = etatActuel.board[carre];

    if(piece && piece[0] === etatActuel.turn){

        analyseSelection = carre;

        analyseCoupsPossibles = genererCoupsLegaux(etatActuel).filter(c => c.from === carre);

    }
    else{

        analyseSelection = null;

        analyseCoupsPossibles = [];

    }

    rafraichirSurbrillanceAnalyse();

}

function jouerCoupAnalyse(coup){

    const etatActuel = AnalyseEtat.positions[AnalyseEtat.index].etat;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const san = coupVersSAN(etatActuel, coup, estAnglais);

    const nouvelEtat = appliquerCoup(etatActuel, coup);

    AnalyseEtat.positions = AnalyseEtat.positions.slice(0, AnalyseEtat.index + 1);

    AnalyseEtat.positions.push({fen: exporterFEN(nouvelEtat), san, coup, etat: nouvelEtat});

    AnalyseEtat.index = AnalyseEtat.positions.length - 1;

    analyseSelection = null;

    analyseCoupsPossibles = [];

    mettreAJourAnalyse();

}

function rafraichirSurbrillanceAnalyse(){

    const cases = document.querySelectorAll("#analyse-plateau .echiquier-case");

    cases.forEach(caseDiv=>{

        const carre = caseDiv.dataset.square;

        caseDiv.classList.remove("case-selectionnee", "coup-possible", "coup-capture");

        if(analyseSelection === carre){

            caseDiv.classList.add("case-selectionnee");

        }

        const coup = analyseCoupsPossibles.find(c => c.to === carre);

        if(coup){

            caseDiv.classList.add("coup-possible");

            if(coup.capture) caseDiv.classList.add("coup-capture");

        }

    });

}

function afficherPositionAnalyse(etat, dernierCoup){

    const cases = document.querySelectorAll("#analyse-plateau .echiquier-case");

    cases.forEach(caseDiv=>{

        const carre = caseDiv.dataset.square;

        caseDiv.classList.remove("derniere-de","derniere-a","case-echec");

        const piece = etat.board[carre];

        caseDiv.innerHTML = piece
            ? htmlPiece(piece)
            : "";

        if(piece && piece[1] === "K" && piece[0] === etat.turn && estEnEchec(etat, etat.turn)) caseDiv.classList.add("case-echec");

        if(dernierCoup){

            if(carre === dernierCoup.from) caseDiv.classList.add("derniere-de");

            if(carre === dernierCoup.to) caseDiv.classList.add("derniere-a");

        }

    });

}

/* -------- Flèches : meilleur coup du moteur / coup joué dans la partie -------- */

let flecheMoteur = null;          // { fen, from, to }

function centreCase(carre){

    const f = "abcdefgh".indexOf(carre[0]);
    const r = Number(carre[1]);

    // Repère du plateau non retourné : le SVG tourne avec lui
    return { x: (f + 0.5) * 12.5, y: (8 - r + 0.5) * 12.5 };

}

function svgFleche(from, to, classe){

    const a = centreCase(from), b = centreCase(to);
    const dx = b.x - a.x, dy = b.y - a.y;
    const long = Math.hypot(dx, dy) || 1;
    const ux = dx / long, uy = dy / long;

    // Départ un peu décalé du centre, pointe au centre de la case d'arrivée
    const x1 = a.x + ux * 3, y1 = a.y + uy * 3;
    const x2 = b.x - ux * 4.2, y2 = b.y - uy * 4.2;

    return `<g class="${classe}"><line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>` +
        `<polygon points="${(b.x - ux * 0.6).toFixed(2)},${(b.y - uy * 0.6).toFixed(2)} ${(x2 - uy * 3.4).toFixed(2)},${(y2 + ux * 3.4).toFixed(2)} ${(x2 + uy * 3.4).toFixed(2)},${(y2 - ux * 3.4).toFixed(2)}"/></g>`;

}

function dessinerFlechesAnalyse(){

    const plateau = document.getElementById("analyse-plateau");

    if(!plateau) return;

    let calque = plateau.querySelector(".fleches");

    if(!calque){
        calque = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        calque.setAttribute("class", "fleches");
        calque.setAttribute("viewBox", "0 0 100 100");
        calque.setAttribute("aria-hidden", "true");
        plateau.appendChild(calque);
    }

    const positions = AnalyseEtat.positions;
    const actuelle = positions[AnalyseEtat.index];
    const suivante = positions[AnalyseEtat.index + 1];

    let html = "";

    // Coup joué ensuite dans la partie (bleu)
    if(suivante && suivante.coup) html += svgFleche(suivante.coup.from, suivante.coup.to, "fleche fleche--partie");

    // Autres lignes du moteur (vert clair)
    if(flechesSecondaires && actuelle && flechesSecondaires.fen === actuelle.fen){
        flechesSecondaires.coups.forEach(c => { html += svgFleche(c.from, c.to, "fleche fleche--secondaire"); });
    }

    // Meilleur coup de Stockfish (vert), seulement pour cette position
    if(flecheMoteur && actuelle && flecheMoteur.fen === actuelle.fen){
        html += svgFleche(flecheMoteur.from, flecheMoteur.to, "fleche fleche--moteur");
    }

    calque.innerHTML = html;

}

function reinitialiserAnalyse(etatDepart){

    AnalyseEtat.positions = [{fen: exporterFEN(etatDepart), san: null, coup: null, etat: etatDepart}];

    AnalyseEtat.index = 0;

    mettreAJourAnalyse();

}

function chargerPGNDansAnalyse(texte){

    const erreurEl = document.getElementById("analyse-erreur");

    const sanListe = extraireCoupsSAN(texte);

    if(sanListe.length === 0){

        afficherErreurAnalyse("Aucun coup détecté dans ce PGN.");

        return;

    }

    let etat = positionInitiale();

    const positions = [{fen: exporterFEN(etat), san: null, coup: null, etat}];

    for(let i = 0; i < sanListe.length; i++){

        const san = sanListe[i];

        const coup = sanVersCoup(etat, san);

        if(!coup){

            afficherErreurAnalyse(
                `Coup illisible ou illégal : "${san}" (coup n°${i + 1}). ` +
                `Lecture arrêtée à ce stade, ${i} coup(s) chargé(s).`
            );

            break;

        }

        etat = appliquerCoup(etat, coup);

        positions.push({fen: exporterFEN(etat), san, coup, etat});

    }

    if(positions.length > 1 && erreurEl) erreurEl.hidden = true;

    AnalyseEtat.positions = positions;

    AnalyseEtat.index = positions.length - 1;

    mettreAJourAnalyse();

}

function afficherErreurAnalyse(message){

    const erreurEl = document.getElementById("analyse-erreur");

    if(!erreurEl) return;

    erreurEl.textContent = "⚠️ " + message;

    erreurEl.hidden = false;

}

function mettreAJourAnalyse(){

    const positions = AnalyseEtat.positions;

    if(!positions.length) return;

    if(window.ChessJeu && ChessJeu.effacerAnnotations) ChessJeu.effacerAnnotations(document.getElementById("analyse-plateau"));

    const actuelle = positions[AnalyseEtat.index];

    afficherPositionAnalyse(actuelle.etat, actuelle.coup);

    dessinerFlechesAnalyse();

    const titre = document.getElementById("analyse-fen-affichee");

    const coupActuel = document.getElementById("analyse-coup-actuel");

    const compteur = document.getElementById("analyse-compteur");

    const boutonPrecedent = document.getElementById("analyse-precedent");

    const boutonSuivant = document.getElementById("analyse-suivant");

    if(titre) titre.textContent = actuelle.fen;

    if(coupActuel){

        coupActuel.textContent = positions
            .slice(1, AnalyseEtat.index + 1)
            .map((p,i)=> (i % 2 === 0 ? Math.floor(i/2) + 1 + ". " : "") + p.san)
            .join("  ") || ((typeof langueActuelle !== "undefined" && langueActuelle === "en") ? "Starting position" : "Position de départ");

    }

    if(compteur) compteur.textContent = AnalyseEtat.index + " / " + (positions.length - 1);

    if(boutonPrecedent) boutonPrecedent.disabled = AnalyseEtat.index === 0;

    if(boutonSuivant) boutonSuivant.disabled = AnalyseEtat.index === positions.length - 1;

    const resultatStockfish = document.getElementById("analyse-stockfish-resultat");

    if(resultatStockfish) resultatStockfish.textContent = "";

    analyseSelection = null;

    analyseCoupsPossibles = [];

    rafraichirSurbrillanceAnalyse();

}

/* =====================================================
   STOCKFISH (Web Worker, protocole UCI)
===================================================== */

let stockfishWorker = null;

let stockfishPret = false;

function initialiserStockfishWorker(){

    return new Promise((resolve, reject)=>{

        if(stockfishWorker && stockfishPret){

            resolve(stockfishWorker);

            return;

        }

        try{

            stockfishWorker = new Worker("stockfish/stockfish.js");

        }
        catch(erreur){

            reject(erreur);

            return;

        }

        const surErreur = (erreur)=>{

            stockfishWorker = null;

            reject(erreur);

        };

        stockfishWorker.addEventListener("error", surErreur, {once:true});

        const surMessage = (evenement)=>{

            const ligne = evenement.data;

            if(typeof ligne === "string" && ligne.includes("uciok")){

                stockfishWorker.removeEventListener("error", surErreur);

                stockfishPret = true;

                resolve(stockfishWorker);

            }

        };

        stockfishWorker.addEventListener("message", surMessage);

        stockfishWorker.postMessage("uci");

        setTimeout(()=>{

            if(!stockfishPret){

                surErreur(new Error("Le moteur Stockfish n'a pas répondu à temps."));

            }

        }, 4000);

    });

}

// Une suite de coups UCI en notation lisible, numérotée à partir de la position donnée
function pvVersSAN(etat, ucis, max, enAnglais){

    let e = etat;
    const morceaux = [];

    for(const uci of ucis.slice(0, max)){
        const c = coupUCIVersObjet(e, uci);
        if(!c) break;
        const san = coupVersSAN(e, c, enAnglais);
        if(e.turn === "w") morceaux.push(e.fullmove + ". " + san);
        else morceaux.push((morceaux.length ? "" : e.fullmove + "… ") + san);
        e = appliquerCoup(e, c);
    }

    return morceaux.join(" ");

}

// Évaluation lisible, du point de vue des blancs
function texteEvalBlancs(score, trait){

    if(!score) return "–";

    const signe = trait === "w" ? 1 : -1;

    if(score.mate !== null){
        const m = score.mate * signe;
        return (m > 0 ? "#" : "#−") + Math.abs(m);
    }

    const v = score.cp * signe / 100;
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2);

}

let flechesSecondaires = null;    // { fen, coups: [{from, to}] }

// Le marqueur de la courbe suit la position affichée
{
    const originale = mettreAJourAnalyse;
    mettreAJourAnalyse = function(){
        originale();
        if(typeof dessinerCourbeAnalyse === "function" && typeof CourbeAnalyse !== "undefined") dessinerCourbeAnalyse();
    };
}

function analyserPositionActuelle(){

    const resultatEl = document.getElementById("analyse-stockfish-resultat");

    const bouton = document.getElementById("analyse-stockfish-bouton");

    if(!resultatEl) return;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const positions = AnalyseEtat.positions;

    if(!positions.length) return;

    const fen = positions[AnalyseEtat.index].fen;

    const etat = positions[AnalyseEtat.index].etat;

    const texteAnalyse = estAnglais ? "⏳ Analyzing…" : "⏳ Analyse en cours…";

    if(genererCoupsLegaux(etat).length === 0){
        resultatEl.textContent = estEnEchec(etat, etat.turn)
            ? (estAnglais ? "Checkmate: the game is over." : "Échec et mat : la partie est terminée.")
            : (estAnglais ? "Stalemate: the game is drawn." : "Pat : la partie est nulle.");
        return;
    }

    // Premier lancement : le moteur (plusieurs Mo) doit d'abord se charger
    resultatEl.textContent = stockfishPret
        ? texteAnalyse
        : (estAnglais ? "⏳ Loading the engine (first time only, a few seconds)…" : "⏳ Chargement du moteur (la première fois seulement, quelques secondes)…");

    resultatEl.setAttribute("aria-busy", "true");

    if(bouton) bouton.disabled = true;

    initialiserStockfishWorker()
        .then(worker=>{

            resultatEl.textContent = texteAnalyse;

            // Les trois meilleures lignes, mises à jour à chaque profondeur
            const lignes = [];

            const surMessage = (evenement)=>{

                const ligne = evenement.data;

                if(typeof ligne !== "string") return;

                if(ligne.startsWith("info") && / pv /.test(ligne) && !/ (lower|upper)bound/.test(ligne)){

                    const n = Number((ligne.match(/ multipv (\d+)/) || [0, 1])[1]) - 1;
                    const cp = ligne.match(/ score cp (-?\d+)/);
                    const mat = ligne.match(/ score mate (-?\d+)/);
                    const pv = ligne.split(" pv ")[1].trim().split(/\s+/);

                    lignes[n] = { score: cp ? { cp: Number(cp[1]), mate: null } : mat ? { cp: 0, mate: Number(mat[1]) } : null, pv };

                    if(positions[AnalyseEtat.index].fen === fen){
                        if(lignes[0]) flecheMoteur = { fen, from: lignes[0].pv[0].slice(0, 2), to: lignes[0].pv[0].slice(2, 4) };
                        flechesSecondaires = { fen, coups: lignes.slice(1).filter(Boolean).map(l => ({ from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4) })) };
                        dessinerFlechesAnalyse();
                    }

                    return;

                }

                if(ligne.startsWith("bestmove")){

                    worker.removeEventListener("message", surMessage);

                    // Le moteur est partagé (puzzles) : on revient à une seule ligne
                    worker.postMessage("setoption name MultiPV value 1");

                    if(bouton) bouton.disabled = false;
                    resultatEl.removeAttribute("aria-busy");

                    // L'utilisateur a changé de position entre-temps
                    if(positions[AnalyseEtat.index].fen !== fen){ resultatEl.textContent = ""; return; }

                    const aSuivant = !!positions[AnalyseEtat.index + 1];

                    const liste = lignes.filter(Boolean).map((l, i) => {
                        const ev = texteEvalBlancs(l.score, etat.turn);
                        const signe = l.score ? (l.score.mate !== null ? l.score.mate : l.score.cp) * (etat.turn === "w" ? 1 : -1) : 0;
                        const classe = signe > 0 ? "eval-positive" : signe < 0 ? "eval-negative" : "";
                        return `<li class="analyse-ligne${i === 0 ? " is-meilleure" : ""}"><span class="analyse-eval ${classe}">${ev}</span> <span class="analyse-pv">${pvVersSAN(etat, l.pv, 8, estAnglais)}</span></li>`;
                    }).join("");

                    const legende = estAnglais
                        ? `<span class="fleches-legende"><span class="pastille pastille--moteur"></span>Green: best move · <span class="pastille pastille--secondaire"></span>Light: other lines${aSuivant ? ' · <span class="pastille pastille--partie"></span>Orange: move played' : ""}</span>`
                        : `<span class="fleches-legende"><span class="pastille pastille--moteur"></span>Vert : meilleur coup · <span class="pastille pastille--secondaire"></span>Clair : autres lignes${aSuivant ? ' · <span class="pastille pastille--partie"></span>Orange : coup joué' : ""}</span>`;

                    resultatEl.innerHTML = `<p class="analyse-lignes-titre">${estAnglais ? "Best lines (depth 15, White's point of view)" : "Meilleures lignes (profondeur 15, du point de vue des blancs)"}</p>` +
                        `<ol class="analyse-lignes">${liste}</ol>` + legende;

                }

            };

            worker.addEventListener("message", surMessage);

            worker.postMessage("setoption name MultiPV value 3");

            worker.postMessage("position fen " + fen);

            worker.postMessage("go depth 15");

        })
        .catch(()=>{

            if(bouton) bouton.disabled = false;
            resultatEl.removeAttribute("aria-busy");

            resultatEl.innerHTML = estAnglais
                ? "⚠️ The Stockfish engine could not be loaded. Check your connection and reload the page."
                : "⚠️ Le moteur Stockfish n'a pas pu se charger. Vérifiez la connexion et rechargez la page.";

        });

}

/* -------- Analyse de toute la partie : courbe d'évaluation et moments clés -------- */

const CourbeAnalyse = { cle: "", evals: [], gen: 0, encours: false };

const cleAnalyse = () => AnalyseEtat.positions.map(p => p.fen).join("|");
const probaGainAnalyse = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);

// Centipions du point de vue des blancs (un mat compte pour ±10 000)
function cpBlancsAnalyse(score, trait){
    if(!score) return 0;
    const signe = trait === "w" ? 1 : -1;
    if(score.mate !== null && score.mate !== undefined && score.mate !== 0) return signe * (score.mate > 0 ? 10000 - score.mate * 10 : -10000 - score.mate * 10);
    return signe * score.cp;
}

function qualiteAnalyse(i){
    const e = CourbeAnalyse.evals;
    if(i < 1 || e[i] === undefined || e[i - 1] === undefined) return null;
    const joueur = AnalyseEtat.positions[i - 1].etat.turn;
    const perte = joueur === "w"
        ? probaGainAnalyse(e[i - 1]) - probaGainAnalyse(e[i])
        : probaGainAnalyse(e[i]) - probaGainAnalyse(e[i - 1]);
    return perte >= 30 ? { type: "gaffe", perte } : perte >= 20 ? { type: "erreur", perte } : perte >= 10 ? { type: "imprecision", perte } : null;
}

function dessinerCourbeAnalyse(){

    const zone = document.getElementById("analyse-partie-resultat");
    const svg = document.getElementById("analyse-courbe");
    const liste = document.getElementById("analyse-moments");
    if(!zone || !svg || !liste) return;

    const n = AnalyseEtat.positions.length;
    const evals = CourbeAnalyse.evals;
    const valides = cleAnalyse() === CourbeAnalyse.cle && evals.length > 0;
    zone.hidden = !valides;
    if(!valides) return;

    const anglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const x = i => n > 1 ? (i / (n - 1)) * 100 : 50;
    const y = cp => 20 - Math.max(-1, Math.min(1, cp / 600)) * 18;
    const pts = [];
    for(let i = 0; i < n; i++) if(evals[i] !== undefined) pts.push([x(i), y(evals[i])]);

    let html = `<line x1="0" y1="20" x2="100" y2="20" class="courbe-zero"/>`;
    if(pts.length > 1){
        html += `<path class="courbe-aire" d="M${pts[0][0]},20 ${pts.map(p => "L" + p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ")} L${pts[pts.length - 1][0]},20 Z"/>`;
        html += `<polyline class="courbe-ligne" points="${pts.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ")}"/>`;
    }

    const moments = [];
    for(let i = 1; i < n; i++){
        const q = qualiteAnalyse(i);
        if(!q || evals[i] === undefined) continue;
        html += `<circle class="courbe-point courbe-point--${q.type}" cx="${x(i).toFixed(2)}" cy="${y(evals[i]).toFixed(2)}" r="1.6"/>`;
        if(q.type !== "imprecision") moments.push({ i, q });
    }
    html += `<line class="courbe-marqueur" x1="${x(AnalyseEtat.index).toFixed(2)}" y1="0" x2="${x(AnalyseEtat.index).toFixed(2)}" y2="40"/>`;
    svg.innerHTML = html;

    const noms = { gaffe: anglais ? "Blunder" : "Gaffe", erreur: anglais ? "Mistake" : "Erreur" };
    liste.innerHTML = moments.length
        ? moments.map(m => {
            const p = AnalyseEtat.positions[m.i];
            const num = Math.ceil(m.i / 2) + (m.i % 2 ? "." : "...");
            return `<li><button type="button" class="echiquier-btn analyse-moment analyse-moment--${m.q.type}" data-analyse-aller="${m.i}">${noms[m.q.type]} · ${num} ${p.san}</button></li>`;
        }).join("")
        : `<li class="analyse-moments-vide">${anglais ? "No mistake or blunder found." : "Aucune erreur ni gaffe relevée."}</li>`;

}

function lancerAnalysePartie(){

    const positions = AnalyseEtat.positions.slice();
    const statut = document.getElementById("analyse-partie-statut");
    const bouton = document.getElementById("analyse-partie-bouton");
    if(!statut || !bouton || positions.length < 2 || !window.ChessEntrainement || !ChessEntrainement.chercher) return;
    if(CourbeAnalyse.encours) return;

    const anglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const gen = ++CourbeAnalyse.gen;
    CourbeAnalyse.cle = cleAnalyse();
    CourbeAnalyse.evals = [];
    CourbeAnalyse.encours = true;
    bouton.disabled = true;

    const suivante = i => {
        if(gen !== CourbeAnalyse.gen || CourbeAnalyse.cle !== cleAnalyse()){ CourbeAnalyse.encours = false; bouton.disabled = false; statut.textContent = ""; return; }
        if(i >= positions.length){
            CourbeAnalyse.encours = false;
            bouton.disabled = false;
            statut.textContent = anglais ? "Analysis complete." : "Analyse terminée.";
            dessinerCourbeAnalyse();
            return;
        }
        statut.textContent = anglais ? `Analysing position ${i + 1} of ${positions.length}…` : `Analyse de la position ${i + 1} sur ${positions.length}…`;
        const etat = positions[i].etat;
        if(genererCoupsLegaux(etat).length === 0){
            CourbeAnalyse.evals[i] = estEnEchec(etat, etat.turn) ? (etat.turn === "w" ? -10000 : 10000) : 0;
            dessinerCourbeAnalyse();
            suivante(i + 1);
            return;
        }
        ChessEntrainement.chercher(positions[i].fen, { depth: 11 }).then(r => {
            if(!r){ CourbeAnalyse.encours = false; bouton.disabled = false; statut.textContent = ""; return; }
            CourbeAnalyse.evals[i] = cpBlancsAnalyse(r.score, etat.turn);
            dessinerCourbeAnalyse();
            suivante(i + 1);
        }).catch(() => {
            CourbeAnalyse.encours = false;
            bouton.disabled = false;
            statut.textContent = anglais ? "The engine could not be loaded." : "Le moteur n'a pas pu se charger.";
        });
    };

    suivante(0);

}

function initialiserCourbeAnalyse(){

    const bouton = document.getElementById("analyse-partie-bouton");
    const svg = document.getElementById("analyse-courbe");
    const liste = document.getElementById("analyse-moments");
    if(!bouton) return;

    bouton.addEventListener("click", lancerAnalysePartie);

    if(svg) svg.addEventListener("click", e => {
        const r = svg.getBoundingClientRect();
        const n = AnalyseEtat.positions.length;
        if(!r.width || n < 2) return;
        AnalyseEtat.index = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))));
        mettreAJourAnalyse();
    });

    if(liste) liste.addEventListener("click", e => {
        const b = e.target.closest("[data-analyse-aller]");
        if(!b) return;
        AnalyseEtat.index = Number(b.dataset.analyseAller);
        mettreAJourAnalyse();
    });

}

/* -------- Lien de partage : position de départ et coups dans l'adresse -------- */

const FEN_DEPART = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function lienAnalyse(){

    const positions = AnalyseEtat.positions;
    const params = new URLSearchParams();

    if(positions[0].fen !== FEN_DEPART) params.set("fen", positions[0].fen);

    const coups = positions.slice(1).map(p => p.coup.from + p.coup.to + (p.coup.promotion ? p.coup.promotion.toLowerCase() : ""));

    if(coups.length) params.set("coups", coups.join(","));
    if(AnalyseEtat.index !== positions.length - 1) params.set("i", String(AnalyseEtat.index));

    const requete = params.toString();

    return location.origin + location.pathname + "#/jouer/analyse" + (requete ? "?" + requete : "");

}

function copierLienAnalyse(){

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const confirmation = document.getElementById("analyse-copie-confirmation");
    const lien = lienAnalyse();

    const afficher = texte => {
        if(!confirmation) return;
        confirmation.textContent = texte;
        confirmation.hidden = false;
        setTimeout(() => { confirmation.hidden = true; }, 3000);
    };

    if(navigator.share && matchMedia("(pointer: coarse)").matches){
        navigator.share({ title: "Chess.dev Studio", url: lien }).catch(() => {});
        return;
    }

    if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(lien)
            .then(() => afficher(estAnglais ? "✅ Link copied: anyone who opens it sees this position and these moves." : "✅ Lien copié : il ouvre cette position et ces coups."))
            .catch(() => afficher(lien));
    }else{
        afficher(lien);
    }

}

// Ouvre une analyse reçue par lien (#/jouer/analyse?fen=…&coups=…&i=…)
function chargerLienAnalyse(params){

    if(!document.getElementById("analyse-plateau")) return false;

    let etat;

    try{
        etat = params.get("fen") ? parserFEN(params.get("fen")) : positionInitiale();
        if(!trouverRoi(etat, "w") || !trouverRoi(etat, "b")) throw new Error("roi");
    }catch(e){
        afficherErreurAnalyse("Lien invalide : position illisible.");
        return false;
    }

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const positions = [{ fen: exporterFEN(etat), san: null, coup: null, etat }];

    for(const uci of (params.get("coups") || "").split(",").filter(Boolean)){
        if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) break;
        const coup = coupUCIVersObjet(etat, uci);
        if(!coup) break;
        const san = coupVersSAN(etat, coup, estAnglais);
        etat = appliquerCoup(etat, coup);
        positions.push({ fen: exporterFEN(etat), san, coup, etat });
    }

    AnalyseEtat.positions = positions;

    const i = params.has("i") ? Number(params.get("i")) : -1;
    AnalyseEtat.index = Number.isInteger(i) && i >= 0 && i < positions.length ? i : positions.length - 1;

    mettreAJourAnalyse();

    return true;

}

function initialiserAnalyse(){

    const plateau = document.getElementById("analyse-plateau");

    if(!plateau) return;

    construirePlateauAnalyseDOM();

    reinitialiserAnalyse(positionInitiale());

    const boutonFen = document.getElementById("analyse-fen-charger");

    const champFen = document.getElementById("analyse-fen-input");

    const boutonPgn = document.getElementById("analyse-pgn-charger");

    const champPgn = document.getElementById("analyse-pgn-input");

    const champFichier = document.getElementById("analyse-pgn-fichier");

    const boutonPrecedent = document.getElementById("analyse-precedent");

    const boutonSuivant = document.getElementById("analyse-suivant");

    const boutonStockfish = document.getElementById("analyse-stockfish-bouton");

    initialiserCourbeAnalyse();

    if(boutonFen){

        boutonFen.addEventListener("click",()=>{

            const valeur = champFen.value.trim();

            if(!valeur){

                afficherErreurAnalyse("Veuillez saisir une position FEN.");

                return;

            }

            try{

                const etat = parserFEN(valeur);

                if(!trouverRoi(etat, "w") || !trouverRoi(etat, "b")){

                    throw new Error("FEN invalide : roi manquant.");

                }

                document.getElementById("analyse-erreur").hidden = true;

                reinitialiserAnalyse(etat);

            }
            catch(erreur){

                afficherErreurAnalyse("FEN invalide, vérifiez le format saisi.");

            }

        });

    }

    if(boutonPgn){

        boutonPgn.addEventListener("click",()=>{

            const texte = champPgn.value.trim();

            if(!texte){

                afficherErreurAnalyse("Veuillez coller un PGN ou choisir un fichier.");

                return;

            }

            chargerPGNDansAnalyse(texte);

        });

    }

    if(champFichier){

        champFichier.addEventListener("change",(e)=>{

            const fichier = e.target.files[0];

            if(!fichier) return;

            const lecteur = new FileReader();

            lecteur.onload = ()=>{

                champPgn.value = lecteur.result;

                chargerPGNDansAnalyse(lecteur.result);

            };

            lecteur.readAsText(fichier);

        });

    }

    if(boutonPrecedent){

        boutonPrecedent.addEventListener("click",()=>{

            if(AnalyseEtat.index > 0){

                AnalyseEtat.index--;

                mettreAJourAnalyse();

            }

        });

    }

    if(boutonSuivant){

        boutonSuivant.addEventListener("click",()=>{

            if(AnalyseEtat.index < AnalyseEtat.positions.length - 1){

                AnalyseEtat.index++;

                mettreAJourAnalyse();

            }

        });

    }

    if(boutonStockfish){

        boutonStockfish.addEventListener("click", analyserPositionActuelle);

    }

    const boutonRetourner = document.getElementById("analyse-retourner");

    const boutonExportFen = document.getElementById("analyse-export-fen");

    const boutonExportPgn = document.getElementById("analyse-export-pgn");

    if(boutonRetourner){

        boutonRetourner.addEventListener("click", basculerRetournementAnalyse);

    }

    if(boutonExportFen){

        boutonExportFen.addEventListener("click", copierFenAnalyse);

    }

    if(boutonExportPgn){

        boutonExportPgn.addEventListener("click", exporterPgnAnalyse);

    }

    const boutonLien = document.getElementById("analyse-lien");

    if(boutonLien) boutonLien.addEventListener("click", copierLienAnalyse);

    const boutonRep = document.getElementById("analyse-repertoire");

    if(boutonRep) boutonRep.addEventListener("click", ajouterAnalyseAuRepertoire);

    // Analyse reçue par lien avant que la page soit prête
    if(window.lienAnalyseEnAttente){
        chargerLienAnalyse(window.lienAnalyseEnAttente);
        window.lienAnalyseEnAttente = null;
    }

}

let analyseRetournee = false;

function basculerRetournementAnalyse(){

    analyseRetournee = !analyseRetournee;

    const plateau = document.getElementById("analyse-plateau");

    if(plateau) plateau.classList.toggle("retourne", analyseRetournee);

}

function copierFenAnalyse(){

    const positions = AnalyseEtat.positions;

    if(!positions.length) return;

    const fen = positions[AnalyseEtat.index].fen;

    const confirmation = document.getElementById("analyse-copie-confirmation");

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const afficherConfirmation = (texte)=>{

        if(!confirmation) return;

        confirmation.textContent = texte;

        confirmation.hidden = false;

        setTimeout(()=>{ confirmation.hidden = true; }, 2500);

    };

    if(navigator.clipboard && navigator.clipboard.writeText){

        navigator.clipboard.writeText(fen)
            .then(()=> afficherConfirmation(estAnglais ? "✅ FEN copied!" : "✅ FEN copiée !"))
            .catch(()=> afficherConfirmation(
                (estAnglais ? "⚠️ Could not copy automatically — " : "⚠️ Copie automatique impossible — ") + fen
            ));

    }
    else{

        afficherConfirmation(
            (estAnglais ? "⚠️ Clipboard unavailable — " : "⚠️ Presse-papiers indisponible — ") + fen
        );

    }

}

function ajouterAnalyseAuRepertoire(){

    const positions = AnalyseEtat.positions;

    if(positions.length <= 1 || !window.ChessEntrainement) return;

    const coups = pvVersSAN(positions[0].etat, positions.slice(1).map(p => p.coup.from + p.coup.to + (p.coup.promotion ? p.coup.promotion.toLowerCase() : "")), Infinity, true)
        .replace(/(\d+)… /, "$1... ");

    window.ChessEntrainement.proposerLigne(coups);

}

function exporterPgnAnalyse(){

    const positions = AnalyseEtat.positions;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const confirmation = document.getElementById("analyse-copie-confirmation");

    if(positions.length <= 1){

        if(confirmation){

            confirmation.textContent = estAnglais
                ? "⚠️ No moves to export yet."
                : "⚠️ Aucun coup à exporter pour le moment.";

            confirmation.hidden = false;

            setTimeout(()=>{ confirmation.hidden = true; }, 2500);

        }

        return;

    }

    // Le PGN se note toujours en anglais (Nf3, pas Cf3), quelle que soit la langue du site
    const coups = pvVersSAN(positions[0].etat, positions.slice(1).map(p => p.coup.from + p.coup.to + (p.coup.promotion ? p.coup.promotion.toLowerCase() : "")), Infinity, true)
        .replace(/(\d+)… /, "$1... ");

    const enTetes = ["[Event \"Chess.dev Studio\"]"];

    if(positions[0].fen !== FEN_DEPART) enTetes.push("[SetUp \"1\"]", `[FEN "${positions[0].fen}"]`);

    const pgn = enTetes.join("\n") + "\n\n" + coups + " *";

    const blob = new Blob([pgn], { type:"text/plain" });

    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");

    lien.href = url;

    lien.download = "partie.pgn";

    document.body.appendChild(lien);

    lien.click();

    document.body.removeChild(lien);

    URL.revokeObjectURL(url);

}

log("✅ Module 9 decies chargé");
/* =====================================================
   MODULE 18
   HISTORIQUE DE PARTIES (localStorage)
===================================================== */

const HISTORIQUE_CLE = "chessdev-parties-sauvegardees";

function obtenirPartiesSauvegardees(){

    try{

        const brut = localStorage.getItem(HISTORIQUE_CLE);

        const liste = brut ? JSON.parse(brut) : [];

        return Array.isArray(liste) ? liste : [];

    }
    catch(erreur){

        return [];

    }

}

function enregistrerPartiesSauvegardees(liste){

    try{

        localStorage.setItem(HISTORIQUE_CLE, JSON.stringify(liste));

        return true;

    }
    catch(erreur){

        return false;

    }

}

function formaterDateHistorique(dateIso){

    try{

        const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

        return new Date(dateIso).toLocaleString(estAnglais ? "en-US" : "fr-FR", {
            day:"2-digit", month:"2-digit", year:"numeric",
            hour:"2-digit", minute:"2-digit"
        });

    }
    catch(erreur){

        return dateIso;

    }

}

function sauvegarderPartieActuelle(){

    const positions = AnalyseEtat.positions;

    const messageEl = document.getElementById("analyse-copie-confirmation");

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(!positions || positions.length <= 1){

        if(messageEl){

            messageEl.textContent = estAnglais
                ? "⚠️ No moves to save yet."
                : "⚠️ Aucun coup à sauvegarder pour le moment.";

            messageEl.hidden = false;

            setTimeout(()=>{ messageEl.hidden = true; }, 2500);

        }

        return;

    }

    const champNom = document.getElementById("historique-nom-input");

    const nomSaisi = champNom ? champNom.value.trim() : "";

    const coupsSAN = positions.slice(1).map(p => p.san);

    const partie = {

        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),

        date: new Date().toISOString(),

        nom: nomSaisi || (estAnglais ? "Untitled game" : "Partie sans nom"),

        coups: coupsSAN,

        fenFinal: positions[positions.length - 1].fen

    };

    const liste = obtenirPartiesSauvegardees();

    liste.unshift(partie);

    enregistrerPartiesSauvegardees(liste);

    if(champNom) champNom.value = "";

    rafraichirListeHistorique();

}

function chargerPartieHistorique(id){

    const liste = obtenirPartiesSauvegardees();

    const partie = liste.find(p => p.id === id);

    if(!partie) return;

    const pgnReconstruit = partie.coups
        .map((san, i)=> (i % 2 === 0 ? Math.floor(i / 2) + 1 + ". " : "") + san)
        .join(" ");

    chargerPGNDansAnalyse(pgnReconstruit);

    const sectionAnalyse = document.getElementById("analyse");

    if(sectionAnalyse) sectionAnalyse.scrollIntoView({ behavior:"smooth", block:"start" });

}

function supprimerPartieHistorique(id){

    const liste = obtenirPartiesSauvegardees().filter(p => p.id !== id);

    enregistrerPartiesSauvegardees(liste);

    rafraichirListeHistorique();

}

function rafraichirListeHistorique(){

    const listeEl = document.getElementById("historique-liste");

    const videEl = document.getElementById("historique-vide");

    if(!listeEl) return;

    const liste = obtenirPartiesSauvegardees();

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    if(videEl) videEl.hidden = liste.length > 0;

    listeEl.innerHTML = liste.map(partie => `
        <li class="historique-item">
            <div class="historique-item-info">
                <span class="historique-item-nom">${echapperHTML(partie.nom)}</span>
                <span class="historique-item-details">${formaterDateHistorique(partie.date)} — ${partie.coups.length} ${estAnglais ? "moves" : "coups"}</span>
            </div>
            <div class="historique-item-actions">
                <button class="historique-charger" data-id="${partie.id}">${estAnglais ? "▶ Load" : "▶ Charger"}</button>
                <button class="historique-supprimer" data-id="${partie.id}">🗑 ${estAnglais ? "Delete" : "Supprimer"}</button>
            </div>
        </li>
    `).join("");

    listeEl.querySelectorAll(".historique-charger").forEach(bouton=>{

        bouton.addEventListener("click", ()=> chargerPartieHistorique(bouton.dataset.id));

    });

    listeEl.querySelectorAll(".historique-supprimer").forEach(bouton=>{

        bouton.addEventListener("click", ()=> supprimerPartieHistorique(bouton.dataset.id));

    });

}

function echapperHTML(texte){

    const div = document.createElement("div");

    div.textContent = texte;

    return div.innerHTML;

}

function initialiserHistorique(){

    const widget = document.querySelector(".historique-widget");

    if(!widget) return;

    const boutonSauvegarder = document.getElementById("historique-sauvegarder");

    if(boutonSauvegarder){

        boutonSauvegarder.addEventListener("click", sauvegarderPartieActuelle);

    }

    rafraichirListeHistorique();

}

log("✅ Module 9 decies bis chargé");
/* =====================================================
   MODULE 19
   PUZZLES TACTIQUES (mat en 1, mat en 2, tactique Stockfish)
===================================================== */

const PUZZLES_MAT1 = [

    { fen:"6k1/5ppp/8/8/8/8/8/4R2K w - - 0 1", cote:770, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/8/4K3/8/8/8/8/6R1 w - - 0 1", cote:780, theme:"Mat en 1 — Tour, roi acculé", theme_en:"Mate in 1 — Rook mate, cornered king" },
    { fen:"7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", cote:960, theme:"Mat en 1 — Dame collée", theme_en:"Mate in 1 — Queen mate, king pinned to edge" },
    { fen:"3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", cote:750, theme:"Mat en 1 — Couloir (tours)", theme_en:"Mate in 1 — Back-rank mate (rooks)" },
    { fen:"6k1/8/6K1/8/8/8/8/7Q w - - 0 1", cote:890, theme:"Mat en 1 — Dame, roi acculé", theme_en:"Mate in 1 — Queen mate, cornered king" },
    { fen:"7k/R7/1R6/8/8/8/8/6K1 w - - 0 1", cote:940, theme:"Mat en 1 — Escalier", theme_en:"Mate in 1 — Ladder mate" },
    { fen:"6k1/8/6K1/8/8/8/8/2Q5 w - - 0 1", cote:820, theme:"Mat en 1 — Dame soutenue par le roi", theme_en:"Mate in 1 — King-supported queen mate" },
    { fen:"k7/2K5/8/8/8/8/8/1Q6 w - - 0 1", cote:970, theme:"Mat en 1 — Dame, roi au coin", theme_en:"Mate in 1 — Queen mate, king in the corner" },

    { fen:"k7/8/K7/8/8/8/8/Q7 w - - 0 1", cote:870, theme:"Mat en 1 — Dame en diagonale (coin a8)", theme_en:"Mate in 1 — Diagonal queen mate (a8 corner)" },
    { fen:"k7/8/K7/8/8/8/Q7/8 w - - 0 1", cote:910, theme:"Mat en 1 — Dame rapprochée (coin a8)", theme_en:"Mate in 1 — Close queen mate (a8 corner)" },
    { fen:"7k/Q7/5K2/8/8/8/8/8 w - - 0 1", cote:900, theme:"Mat en 1 — Dame et roi (coin h8)", theme_en:"Mate in 1 — Queen & king mate (h8 corner)" },
    { fen:"7k/1Q6/5K2/8/8/8/8/8 w - - 0 1", cote:980, theme:"Mat en 1 — Variante coin h8", theme_en:"Mate in 1 — h8 corner variation" },
    { fen:"8/8/8/8/Q7/K7/8/k7 w - - 0 1", cote:870, theme:"Mat en 1 — Roi noir en a1", theme_en:"Mate in 1 — Black king on a1" },
    { fen:"8/8/8/Q7/8/K7/8/k7 w - - 0 1", cote:910, theme:"Mat en 1 — Variante coin a1", theme_en:"Mate in 1 — a1 corner variation" },
    { fen:"8/8/8/8/8/8/8/Q4K1k w - - 0 1", cote:870, theme:"Mat en 1 — Roi noir en h1", theme_en:"Mate in 1 — Black king on h1" },
    { fen:"8/8/8/8/8/8/Q7/5K1k w - - 0 1", cote:890, theme:"Mat en 1 — Variante coin h1", theme_en:"Mate in 1 — h1 corner variation" },

    { fen:"k7/8/K7/8/8/8/8/2R5 w - - 0 1", cote:770, theme:"Mat en 1 — Tour (coin a8)", theme_en:"Mate in 1 — Rook mate (a8 corner)" },
    { fen:"k7/8/K7/8/8/8/2R5/8 w - - 0 1", cote:770, theme:"Mat en 1 — Tour rapprochée (coin a8)", theme_en:"Mate in 1 — Close rook mate (a8 corner)" },
    { fen:"7k/5K2/8/8/8/8/8/R7 w - - 0 1", cote:820, theme:"Mat en 1 — Tour (coin h8)", theme_en:"Mate in 1 — Rook mate (h8 corner)" },
    { fen:"7k/5K2/8/8/8/8/R7/8 w - - 0 1", cote:820, theme:"Mat en 1 — Variante coin h8", theme_en:"Mate in 1 — h8 corner variation" },
    { fen:"8/8/8/8/8/K7/2R5/k7 w - - 0 1", cote:810, theme:"Mat en 1 — Roi noir en a1", theme_en:"Mate in 1 — Black king on a1" },
    { fen:"8/8/8/8/8/K1R5/8/k7 w - - 0 1", cote:770, theme:"Mat en 1 — Variante coin a1", theme_en:"Mate in 1 — a1 corner variation" },
    { fen:"8/8/8/8/8/R7/8/5K1k w - - 0 1", cote:770, theme:"Mat en 1 — Roi noir en h1", theme_en:"Mate in 1 — Black king on h1" },
    { fen:"8/8/8/8/R7/8/8/5K1k w - - 0 1", cote:770, theme:"Mat en 1 — Variante coin h1", theme_en:"Mate in 1 — h1 corner variation" },

    // Motifs de mat classiques, en position de partie
    { fen:"6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", cote:820, theme:"Mat en 1 — Mat étouffé", theme_en:"Mate in 1 — Smothered mate" },
    { fen:"8/4N1pk/8/3R4/8/8/6PP/6K1 w - - 0 1", cote:810, theme:"Mat en 1 — Mat d'Anastasia", theme_en:"Mate in 1 — Anastasia's mate" },
    { fen:"7k/1R6/5N2/8/8/8/8/K7 w - - 0 1", cote:840, theme:"Mat en 1 — Mat arabe (tour et cavalier)", theme_en:"Mate in 1 — Arabian mate (rook and knight)" },
    { fen:"2kr4/p2n4/8/8/5B2/8/4B3/6K1 w - - 0 1", cote:850, theme:"Mat en 1 — Mat de Boden (deux fous)", theme_en:"Mate in 1 — Boden's mate (two bishops)" },
    { fen:"3rkr2/8/8/8/8/8/Q7/6K1 w - - 0 1", cote:890, theme:"Mat en 1 — Mat épaulette", theme_en:"Mate in 1 — Epaulette mate" },
    { fen:"r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", cote:890, theme:"Mat en 1 — Coup du berger", theme_en:"Mate in 1 — Scholar's mate" },
    { fen:"5rk1/5ppp/8/7Q/8/3B4/8/6K1 w - - 0 1", cote:860, theme:"Mat en 1 — Dame et fou sur h7", theme_en:"Mate in 1 — Queen and bishop on h7" },
    { fen:"7k/7p/8/8/7B/8/8/6RK w - - 0 1", cote:870, theme:"Mat en 1 — Mat de Morphy", theme_en:"Mate in 1 — Morphy's mate" },
    { fen:"4k3/5ppp/8/6B1/8/8/8/3R2K1 w - - 0 1", cote:840, theme:"Mat en 1 — Mat de l'Opéra", theme_en:"Mate in 1 — Opera mate" },
    { fen:"6k1/5p1p/5P1Q/8/8/8/8/6K1 w - - 0 1", cote:900, theme:"Mat en 1 — Dame soutenue par un pion", theme_en:"Mate in 1 — Pawn-supported queen" },
    { fen:"5rk1/5ppp/8/6NQ/8/8/8/6K1 w - - 0 1", cote:770, theme:"Mat en 1 — Dame et cavalier sur h7", theme_en:"Mate in 1 — Queen and knight on h7" },
    { fen:"6k1/5p1p/6p1/8/8/2Q5/1B6/6K1 w - - 0 1", cote:880, theme:"Mat en 1 — Dame et fou sur la grande diagonale", theme_en:"Mate in 1 — Queen and bishop on the long diagonal" },

    // Générés et vérifiés automatiquement (mat unique, ou meilleur coup net selon Stockfish)
    { fen:"3k4/2pp4/2P5/4R3/6R1/8/PPP4n/2K5 w - - 0 1", cote:890, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/3ppp2/8/8/Q7/8/PP6/2K5 w - - 0 1", cote:820, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2b1k3/r3pp1r/3p4/8/R7/8/PP1N4/1KQ5 w - - 0 1", cote:810, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"6k1/6pp/8/8/3Q4/b5P1/5P1P/Q5KR w - - 0 1", cote:940, theme:"Mat en 1 — Mat à la dame", theme_en:"Mate in 1 — Queen mate" },
    { fen:"r5k1/5ppp/2Q4p/8/8/8/6PP/7K w - - 0 1", cote:830, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"1RB3k1/6pp/5p2/8/8/8/PP1r4/1KR5 w - - 0 1", cote:1070, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"4k3/3ppp2/8/8/1p3Q2/n4B2/5PPP/6K1 w - - 0 1", cote:860, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2k5/ppp5/8/3R4/5n2/2Q4n/6PP/7K w - - 0 1", cote:950, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"7k/6pp/8/3n4/8/1R1Q2P1/5P2/6K1 w - - 0 1", cote:880, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2k3N1/ppp5/8/8/QR6/8/7P/7K w - - 0 1", cote:880, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2k5/ppp5/8/4Q2R/8/1r6/8/7K w - - 0 1", cote:1000, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"1b2k3/3ppp2/8/1Q6/8/8/PPP5/2K5 w - - 0 1", cote:800, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"5k2/4pp2/4nRQ1/8/8/8/6PP/7K w - - 0 1", cote:890, theme:"Mat en 1 — Mat à la dame", theme_en:"Mate in 1 — Queen mate" },
    { fen:"5k2/4pppq/3p4/R7/5Q2/6p1/PPP5/B1K5 w - - 0 1", cote:900, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"6k1/6pp/5pQ1/8/8/6r1/1q3PPP/6K1 w - - 0 1", cote:880, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"6k1/7p/7Q/1Q1r4/8/8/PP6/1K6 w - - 0 1", cote:1140, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2k5/ppp1Pr1R/8/6Q1/8/3p4/6P1/7K w - - 0 1", cote:1070, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"4k3/3ppp2/8/8/1n6/6P1/3Q1P1P/2Q3K1 w - - 0 1", cote:880, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/R1bppp2/1p6/4Q3/8/8/5P1P/6K1 w - - 0 1", cote:920, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2R2N1k/6pp/5np1/8/B7/6P1/5P1P/6K1 w - - 0 1", cote:960, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"5k2/2R1pppr/8/4N3/1N6/8/5PPP/6K1 w - - 0 1", cote:910, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2k5/pppR4/5B2/p7/4r3/8/8/7K w - - 0 1", cote:840, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"6k1/5ppp/8/4R3/3n2N1/6PR/5P1P/6K1 w - - 0 1", cote:880, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"2n3k1/6pp/8/8/5R2/6PR/5P1P/2R3K1 w - - 0 1", cote:830, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/3ppp2/8/5Q2/8/4r3/PP5R/2K5 w - - 0 1", cote:950, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k2b/2P1pp2/3p4/8/8/2n5/6PP/1b5K w - - 0 1", cote:830, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"4k3/3pppRN/1r6/8/8/6P1/5P1P/4Q1K1 w - - 0 1", cote:900, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"3k4/2Rpp3/3r4/1b6/1p6/8/6PP/2R4K w - - 0 1", cote:840, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/3ppp2/8/5Q2/8/2Rn4/PP5N/1K6 w - - 0 1", cote:940, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"7k/3R2p1/8/8/4Q3/8/5P1P/6K1 w - - 0 1", cote:1030, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/3ppp2/7p/8/8/3Q2P1/2R2P2/6K1 w - - 0 1", cote:890, theme:"Mat en 1 — Mat du couloir", theme_en:"Mate in 1 — Back-rank mate" },
    { fen:"4k3/2P1pp2/n2p4/8/b7/8/5PPP/6K1 w - - 0 1", cote:840, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"2k5/ppp1P3/8/r7/7P/5B2/6PP/7K w - - 0 1", cote:930, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"1rk5/ppp5/4n3/3N4/5b2/6P1/5P1P/3R2K1 w - - 0 1", cote:910, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"R3N1k1/5pp1/7p/8/3b4/4Qb2/PP6/1K6 w - - 0 1", cote:1030, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"7k/4N1pp/5P2/r3N3/8/r7/6PP/7K w - - 0 1", cote:960, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"6k1/4P1pp/5p2/8/2P4r/r5R1/5PPP/6K1 w - - 0 1", cote:910, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"Q3N1k1/5pp1/1n5p/6p1/8/8/5P1P/6K1 w - - 0 1", cote:990, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"6k1/6p1/7R/8/4B2q/5R2/PPP5/2K5 w - - 0 1", cote:1020, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"7k/6R1/7N/4Q3/4p2b/8/5PPP/6K1 w - - 0 1", cote:1400, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"7k/5P1p/8/6n1/4Rn2/5N2/P7/1K6 w - - 0 1", cote:950, theme:"Mat en 1 — Promotion et mat", theme_en:"Mate in 1 — Promotion mate" },
    { fen:"Q1N4k/6pp/1n6/8/8/3p4/1PP5/2K5 w - - 0 1", cote:950, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"2R1N2k/6p1/7p/4n2p/8/6P1/5P1P/6K1 w - - 0 1", cote:970, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"QN1k4/2rpp3/8/8/5N2/8/1P6/1K6 w - - 0 1", cote:1000, theme:"Mat en 1 — Mat au cavalier", theme_en:"Mate in 1 — Knight mate" },
    { fen:"4k3/4pp1p/3pN3/8/8/6P1/2B2P1P/6K1 w - - 0 1", cote:920, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"6k1/3N1p1p/3p4/6B1/6Q1/8/5P1P/6K1 w - - 0 1", cote:1210, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"4k1BR/4p3/3p4/8/6p1/8/6P1/6K1 w - - 0 1", cote:1030, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"2B3kq/6pp/1N6/8/5Q2/8/6PP/6K1 w - - 0 1", cote:1020, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"1kB1R3/ppp5/8/8/8/4rNp1/PPP5/2K5 w - - 0 1", cote:1050, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" },
    { fen:"2k1B2Q/ppp5/1q6/8/4r3/3Q4/6PP/7K w - - 0 1", cote:1280, theme:"Mat en 1 — Mat au fou", theme_en:"Mate in 1 — Bishop mate" }

];

const PUZZLES_MAT2 = [

    { fen:"k7/8/8/K7/8/8/Q7/8 w - - 0 1", cote:1170, theme:"Mat en 2 — Technique dame + roi", theme_en:"Mate in 2 — King & queen technique" },
    { fen:"k7/4Q3/8/K7/8/8/8/8 w - - 0 1", cote:1440, theme:"Mat en 2 — Dame proche du roi noir", theme_en:"Mate in 2 — Queen near the black king" },
    { fen:"k7/8/8/K2R4/8/8/8/8 w - - 0 1", cote:1410, theme:"Mat en 2 — Technique tour + roi", theme_en:"Mate in 2 — King & rook technique" },
    { fen:"7k/1Q6/8/4K3/8/8/8/8 w - - 0 1", cote:1450, theme:"Mat en 2 — Roi noir dans le coin h8", theme_en:"Mate in 2 — Black king in the h8 corner" },
    { fen:"7k/8/4K3/8/8/8/Q7/8 w - - 0 1", cote:1430, theme:"Mat en 2 — Dame à distance", theme_en:"Mate in 2 — Queen from afar" },
    { fen:"k7/3R4/8/1K6/8/8/8/8 w - - 0 1", cote:1420, theme:"Mat en 2 — Tour déjà avancée", theme_en:"Mate in 2 — Rook already advanced" },

    { fen:"k7/8/8/K7/8/8/1Q6/8 w - - 0 1", cote:1440, theme:"Mat en 2 — Coin a8, dame en b2", theme_en:"Mate in 2 — a8 corner, queen on b2" },
    { fen:"k7/8/8/K1Q5/8/8/8/8 w - - 0 1", cote:1440, theme:"Mat en 2 — Coin a8, dame en c5", theme_en:"Mate in 2 — a8 corner, queen on c5" },
    { fen:"7k/Q7/8/4K3/8/8/8/8 w - - 0 1", cote:1440, theme:"Mat en 2 — Coin h8, dame en a7", theme_en:"Mate in 2 — h8 corner, queen on a7" },
    { fen:"8/8/8/1Q6/K7/8/8/k7 w - - 0 1", cote:1430, theme:"Mat en 2 — Coin a1, dame en b5", theme_en:"Mate in 2 — a1 corner, queen on b5" },
    { fen:"8/8/8/8/8/8/1Q6/4K2k w - - 0 1", cote:1440, theme:"Mat en 2 — Coin h1, dame en b2", theme_en:"Mate in 2 — h1 corner, queen on b2" },
    { fen:"k7/8/8/K7/8/8/8/3R4 w - - 0 1", cote:1410, theme:"Mat en 2 — Coin a8, tour en d1", theme_en:"Mate in 2 — a8 corner, rook on d1" },
    { fen:"k7/4R3/8/K7/8/8/8/8 w - - 0 1", cote:1410, theme:"Mat en 2 — Coin a8, tour en e7", theme_en:"Mate in 2 — a8 corner, rook on e7" },
    { fen:"7k/8/4K3/8/8/8/8/1R6 w - - 0 1", cote:1420, theme:"Mat en 2 — Coin h8, tour en b1", theme_en:"Mate in 2 — h8 corner, rook on b1" },
    { fen:"8/3R4/8/8/K7/8/8/k7 w - - 0 1", cote:1410, theme:"Mat en 2 — Coin a1, tour en d7", theme_en:"Mate in 2 — a1 corner, rook on d7" },
    { fen:"8/8/1R6/8/8/8/8/4K2k w - - 0 1", cote:1410, theme:"Mat en 2 — Coin h1, tour en b6", theme_en:"Mate in 2 — h1 corner, rook on b6" },

    // Combinaisons avec sacrifice
    { fen:"5r1k/6pp/7N/3Q4/8/8/6PP/6K1 w - - 0 1", cote:1360, theme:"Mat en 2 — Legs de Philidor (mat étouffé)", theme_en:"Mate in 2 — Philidor's legacy (smothered mate)" },
    { fen:"2r3k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1", cote:1320, theme:"Mat en 2 — Tours doublées sur le couloir", theme_en:"Mate in 2 — Doubled rooks on the back rank" },
    { fen:"7k/4N1pp/8/4R3/7Q/8/8/6K1 w - - 0 1", cote:1230, theme:"Mat en 2 — Sacrifice en h7 (Anastasia)", theme_en:"Mate in 2 — Sacrifice on h7 (Anastasia)" },

    // Générés et vérifiés automatiquement (mat unique, ou meilleur coup net selon Stockfish)
    { fen:"1k6/pp2R3/8/4r3/8/Q5P1/B4P1P/6K1 w - - 0 1", cote:1220, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/7p/6p1/6N1/8/3R1RP1/5P1P/6K1 w - - 0 1", cote:1450, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"6k1/R4p1p/2Q5/8/8/p7/5P1P/6K1 w - - 0 1", cote:1500, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"4k3/4pp2/2p4N/4Q3/1p6/6P1/p1Q2P1P/6K1 w - - 0 1", cote:1220, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"2r4k/8/8/nQ5N/8/8/6PP/7K w - - 0 1", cote:1200, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/5p1p/8/8/5N2/1n2R3/3QpPPP/6K1 w - - 0 1", cote:1230, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/5pBp/p7/3Q4/8/3N4/5P1P/6K1 w - - 0 1", cote:1500, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"B3k3/4pp2/3p2p1/7R/8/8/1Q3P1P/6K1 w - - 0 1", cote:1250, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"q5k1/5ppp/4q3/8/5N2/3pR3/6PP/Q6K w - - 0 1", cote:1170, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/7p/6p1/8/7n/Q3R3/6PP/7K w - - 0 1", cote:1210, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/4Qpp1/3p3p/3Q4/8/2p3P1/5BpP/6K1 w - - 0 1", cote:1210, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"7k/r1N2qpp/8/4Q3/8/5R2/PP6/1K6 w - - 0 1", cote:1500, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"4k3/3pp3/8/2R3p1/7Q/8/6PP/4Q2K w - - 0 1", cote:1540, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"7k/3q2pp/4R3/6p1/8/n1Q3P1/2R4P/6K1 w - - 0 1", cote:1410, theme:"Mat en 2 — Sacrifice", theme_en:"Mate in 2 — Sacrifice" },
    { fen:"6k1/5ppp/2n5/Q7/P7/2N5/1P6/1K6 w - - 0 1", cote:1190, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"7k/6p1/6bp/2p5/6Q1/3R2P1/5P1P/6K1 w - - 0 1", cote:1430, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"2k5/ppp5/7R/1p6/8/2Q5/5PPP/6K1 w - - 0 1", cote:1520, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"Bk6/ppp5/8/6q1/3Q4/8/5PPP/6K1 w - - 0 1", cote:1210, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"n3b2k/6p1/7p/2B5/8/8/1Q4PP/7K w - - 0 1", cote:1520, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"6k1/3b1pp1/2p3Bp/6R1/8/6Q1/PP6/1K6 w - - 0 1", cote:1230, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"4N1k1/5ppp/8/2Q1n2N/8/8/PP6/1K6 w - - 0 1", cote:1370, theme:"Mat en 2 — Sacrifice", theme_en:"Mate in 2 — Sacrifice" },
    { fen:"5rk1/6pp/r6Q/8/8/r7/PPP3B1/2K3Q1 w - - 0 1", cote:1250, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/2N3pp/1b1Q4/8/5r2/8/PP4Q1/1K5n w - - 0 1", cote:1270, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6kN/5pp1/7p/8/3n4/5Q2/Q5PP/7K w - - 0 1", cote:1200, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"2k5/ppp5/4n3/1R6/8/1Q6/4n1PP/3n3K w - - 0 1", cote:1150, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"4k3/3p1p2/8/3n4/8/5Q2/PP5Q/1K6 w - - 0 1", cote:1260, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"7k/4Q1p1/7p/p4N1n/8/7Q/6PP/7K w - - 0 1", cote:1450, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"6k1/2b2ppp/8/3n4/R7/8/2N2BPP/7K w - - 0 1", cote:1210, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"6k1/5p2/1Q1nN3/8/8/8/PPP5/2K5 w - - 0 1", cote:1210, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"7k/5ppp/2q5/8/8/1R6/PP3N2/1K6 w - - 0 1", cote:1170, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"4k3/3p4/8/1Q6/6n1/8/1Q3PP1/6K1 w - - 0 1", cote:1510, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"6k1/3Q1pp1/7p/1b6/8/1n6/P7/1K3Q2 w - - 0 1", cote:1190, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" },
    { fen:"7k/6p1/3Q3p/8/2R5/5BP1/5P1P/6K1 w - - 0 1", cote:1520, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"4B2k/6p1/1Q5p/8/8/8/6PP/7K w - - 0 1", cote:1470, theme:"Mat en 2 — Coup tranquille", theme_en:"Mate in 2 — Quiet move" },
    { fen:"6k1/6pp/B4p2/5Q2/8/2Q4p/6PP/7K w - - 0 1", cote:1280, theme:"Mat en 2 — Échecs forcés", theme_en:"Mate in 2 — Forcing checks" }

];

const PUZZLES_TACTIQUE = [

    { fen:"4k3/8/8/7q/6N1/8/8/6K1 w - - 0 1", cote:1330, theme:"Tactique — Fourchette de cavalier", theme_en:"Tactic — Knight fork" },
    { fen:"6k1/8/8/q7/8/8/8/R5K1 w - - 0 1", cote:1140, theme:"Tactique — Pièce non défendue", theme_en:"Tactic — Undefended piece" },
    { fen:"6k1/5p2/8/3b4/8/1B6/6PP/6K1 w - - 0 1", cote:1340, theme:"Tactique — Gagner une pièce", theme_en:"Tactic — Win a piece" },

    { fen:"4r1k1/5ppp/8/8/8/1B6/5PPP/6K1 w - - 0 1", cote:1350, theme:"Tactique — Clouage et gain de la tour", theme_en:"Tactic — Pin and win the rook" },
    { fen:"6k1/4rppp/8/2B5/8/8/5PPP/6K1 w - - 0 1", cote:1350, theme:"Tactique — Fourchette de fou", theme_en:"Tactic — Bishop fork" },
    { fen:"3r2k1/5ppp/8/8/8/5N2/5PPP/6K1 w - - 0 1", cote:1340, theme:"Tactique — Fourchette de cavalier (tour)", theme_en:"Tactic — Knight fork (rook)" },
    { fen:"6k1/3n1ppp/8/8/B7/8/5PPP/6K1 w - - 0 1", cote:1140, theme:"Tactique — Cavalier non défendu", theme_en:"Tactic — Undefended knight" },
    { fen:"r5k1/5ppp/8/8/8/8/1R3PPP/6K1 w - - 0 1", cote:1360, theme:"Tactique — Colonne ouverte", theme_en:"Tactic — Open file" },
    { fen:"6k1/2q2ppp/8/8/4N3/8/5PPP/6K1 w - - 0 1", cote:1350, theme:"Tactique — Fourchette de cavalier (dame)", theme_en:"Tactic — Knight fork (queen)" },
    { fen:"r3k3/pp6/8/1N6/8/8/PP6/4K3 w - - 0 1", cote:1350, theme:"Tactique — Fourchette royale", theme_en:"Tactic — Royal fork" },
    { fen:"6q1/5k2/8/1B6/8/8/PP6/7K w - - 0 1", cote:1340, theme:"Tactique — Enfilade", theme_en:"Tactic — Skewer" },
    { fen:"r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", cote:1380, theme:"Tactique — Double attaque de la dame", theme_en:"Tactic — Queen double attack" },

    // Générés et vérifiés automatiquement (mat unique, ou meilleur coup net selon Stockfish)
    { fen:"7k/5ppp/2r2b2/8/6nR/B4N2/PPP3p1/2K5 w - - 0 1", cote:1280, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"2k5/ppp5/4p3/7n/6R1/P3P1r1/N1rP1PR1/4K3 w - - 0 1", cote:1430, theme:"Tactique — Échange gagnant", theme_en:"Tactic — Winning exchange" },
    { fen:"2k5/ppp5/2pB4/4n3/6q1/1b6/PPPQ2N1/2K5 w - - 0 1", cote:1300, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"6k1/2q2p1p/6p1/1R6/8/1PrQ4/PPPN1n2/2K5 w - - 0 1", cote:1460, theme:"Tactique — Échange gagnant", theme_en:"Tactic — Winning exchange" },
    { fen:"2k5/pppN4/1r6/pRR5/8/3pr2n/PPP4P/2K5 w - - 0 1", cote:1330, theme:"Tactique — Fourchette de cavalier", theme_en:"Tactic — Knight fork" },
    { fen:"4k3/r2p1p2/4p3/8/2p1n2N/R7/5PPP/7K w - - 0 1", cote:1270, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"2k5/ppp3b1/8/4p3/r5RB/8/4PPPP/7K w - - 0 1", cote:1270, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"7k/3npppp/2p4P/2R5/5N2/5r2/5PPP/7K w - - 0 1", cote:1280, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"4k3/3pqp2/2n1p3/2N5/1r6/7R/1Q3PPP/6K1 w - - 0 1", cote:1580, theme:"Tactique — Double attaque", theme_en:"Tactic — Double attack" },
    { fen:"4k3/R2p1p2/4p3/3r2n1/4N3/8/5PPP/6K1 w - - 0 1", cote:1530, theme:"Tactique — Fourchette de cavalier", theme_en:"Tactic — Knight fork" },
    { fen:"6k1/3q1pPp/3r2p1/8/3R1p2/2Q5/5PPP/6K1 w - - 0 1", cote:1660, theme:"Tactique — Coup tranquille gagnant", theme_en:"Tactic — Quiet winning move" },
    { fen:"6k1/5p1p/4N1p1/2rnRP2/1p6/4P3/3P1P2/4K3 w - - 0 1", cote:1260, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"6k1/N4ppp/1R4r1/1r1n4/8/6P1/5PRP/6K1 w - - 0 1", cote:1260, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"4k3/1p1p1p2/4pB1N/n7/2r5/1R1bP3/3P1P2/4K3 w - - 0 1", cote:1280, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"2k5/pppp4/n2Pp3/1R1q4/6r1/6QN/PPP5/2K5 w - - 0 1", cote:1300, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" },
    { fen:"6k1/Q4p1p/6p1/8/3q4/1p3bPB/5P1P/6K1 w - - 0 1", cote:1280, theme:"Tactique — Pièce en prise", theme_en:"Tactic — Hanging piece" }

];

const ENSEMBLES_PUZZLES = {
    mat1: PUZZLES_MAT1,
    mat2: PUZZLES_MAT2,
    tactique: PUZZLES_TACTIQUE
};

let puzzleCategorie = "mat1";

/* -------- Difficulté et classement des puzzles -------- */

let puzzleDifficulte = "tous";

const COTE_DEFAUT = { mat1: 900, mat2: 1350, tactique: 1500 };

const cotePuzzle = (p, cat) => p.cote || COTE_DEFAUT[cat] || 1000;

const cacheTri = {};

/* -------- « Mes erreurs » : positions tirées de vos parties -------- */

// Instantané de la liste : il ne change qu'en ouvrant la catégorie,
// pour que l'ordre ne bouge pas pendant qu'on résout.
let listeErreurs = [];

function rafraichirErreurs(){

    listeErreurs = (window.ChessProgres && ChessProgres.erreurs ? ChessProgres.erreurs() : []).map(e => {
        return Object.assign({}, e, {
            theme: (e.type === "puzzle" ? "Puzzle manqué le " : "Votre partie du ") + new Date(e.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
            theme_en: (e.type === "puzzle" ? "Puzzle missed on " : "Your game of ") + new Date(e.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })
        });
    });

    majCompteErreurs();

}

function majCompteErreurs(){

    const el = document.getElementById("puzzle-erreurs-compte");
    if(!el || !window.ChessProgres || !ChessProgres.erreurs) return;

    const dues = ChessProgres.erreurs().filter(e => e.due).length;
    el.textContent = dues;
    el.hidden = dues === 0;
    majRappelRevision(dues);

}

// Rappel sur l'accueil : positions à réviser aujourd'hui (révision espacée)
function majRappelRevision(dues){

    const bloc = document.getElementById("revision-rappel");
    if(!bloc) return;

    if(typeof dues !== "number") dues = window.ChessProgres && ChessProgres.erreurs ? ChessProgres.erreurs().filter(e => e.due).length : 0;

    const anglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const texte = bloc.querySelector("[data-revision-texte]");

    bloc.hidden = dues === 0;
    if(texte) texte.textContent = anglais
        ? `${dues} position${dues > 1 ? "s" : ""} to review today`
        : `${dues} position${dues > 1 ? "s" : ""} à réviser aujourd'hui`;

}

document.addEventListener("DOMContentLoaded", () => majRappelRevision());
document.addEventListener("langue:change", () => majRappelRevision());

// Un puzzle « mat en 1 » manqué rejoint la révision espacée (la solution est le coup qui mate)
function garderPuzzleManque(){

    const p = puzzleActuel();
    if(puzzleCategorie !== "mat1" || !p || !window.ChessProgres || !ChessProgres.ajouterErreurs) return;

    try{
        const etat = parserFEN(p.fen);
        const mat = genererCoupsLegaux(etat).find(c => {
            const apres = appliquerCoup(etat, c);
            return estEnEchec(apres, apres.turn) && genererCoupsLegaux(apres).length === 0;
        });
        if(!mat) return;
        ChessProgres.ajouterErreurs([{ fen: p.fen, best: mat.from + mat.to + (mat.promotion ? mat.promotion.toLowerCase() : ""), joue: "", type: "puzzle", perte: 0, cp: 0 }]);
        rafraichirErreurs();
    }catch(e){ /* position illisible : on n'enregistre rien */ }

}

// Chaque catégorie, du plus facile au plus difficile ; seuils aux tiers
function puzzlesTries(cat){

    if(cat === "erreurs") return { liste: listeErreurs, seuils: [0, 0] };

    if(!cacheTri[cat]){
        const liste = ENSEMBLES_PUZZLES[cat].slice().sort((a, b) => cotePuzzle(a, cat) - cotePuzzle(b, cat));
        const cotes = liste.map(p => cotePuzzle(p, cat));
        cacheTri[cat] = { liste, seuils: [cotes[Math.floor(cotes.length / 3)], cotes[Math.floor(cotes.length * 2 / 3)]] };
    }

    return cacheTri[cat];

}

function niveauPuzzle(p, cat){

    if(cat === "erreurs") return "moyen";

    const [a, b] = puzzlesTries(cat).seuils;
    const c = cotePuzzle(p, cat);
    return c < a ? "facile" : c < b ? "moyen" : "difficile";

}

/* -------- Motifs tactiques : déduits de la solution et du titre de chaque puzzle -------- */

let puzzleMotif = "tous";

const MOTIFS_PUZZLE = {
    couloir: ["Mat du couloir", "Back-rank mate"],
    celebres: ["Mats célèbres", "Famous mates"],
    dame: ["Mat à la dame", "Queen mate"],
    tour: ["Mat à la tour", "Rook mate"],
    cavalier: ["Mat au cavalier", "Knight mate"],
    fou: ["Mat au fou", "Bishop mate"],
    promotion: ["Promotion", "Promotion"],
    sacrifice: ["Sacrifice", "Sacrifice"],
    "echecs-forces": ["Échecs forcés", "Forcing checks"],
    tranquille: ["Coup tranquille", "Quiet move"],
    "roi-seul": ["Mater le roi seul", "Mating a lone king"],
    fourchette: ["Fourchette", "Fork"],
    clouage: ["Clouage et enfilade", "Pin and skewer"],
    "en-prise": ["Pièce en prise", "Hanging piece"]
};

function motifsPuzzle(p){

    if(p._motifs) return p._motifs;

    // Puzzles générés : motifs fournis avec les données (pas de calcul au chargement)
    if(p.m){ p._motifs = p.m; return p._motifs; }

    const m = new Set();
    const t = (p.theme || "").toLowerCase();

    if(/couloir/.test(t)) m.add("couloir");
    if(/mat (de |d'|d’)|anastasia|boden|opéra|morphy|épaulette|arabe|philidor|étouffé/.test(t)) m.add("celebres");
    if(/promotion/.test(t)) m.add("promotion");
    if(/sacrifice/.test(t)) m.add("sacrifice");
    if(/échecs forcés/.test(t)) m.add("echecs-forces");
    if(/tranquille/.test(t)) m.add("tranquille");
    if(/fourchette|double attaque/.test(t)) m.add("fourchette");
    if(/clouage|enfilade/.test(t)) m.add("clouage");
    if(/en prise|non défendu|gagner une pièce|échange gagnant|colonne ouverte/.test(t)) m.add("en-prise");

    try{

        const etat = parserFEN(p.fen);
        const adverses = Object.values(etat.board).filter(x => x && x[0] !== etat.turn);

        // Le camp qui se défend n'a que son roi (et parfois des pions bloqués)
        if(adverses.every(x => x[1] === "K" || x[1] === "P") && /coin|technique|acculé|escalier|rapprochée|roi au coin|en diagonale|dame et roi|tour \(|dame à distance|dame proche|tour déjà/.test(t)) m.add("roi-seul");

        // Mat en 1 : la pièce qui donne mat, et le mat du couloir reconnu sur l'échiquier
        const mats = genererCoupsLegaux(etat).filter(c => {
            const apres = appliquerCoup(etat, c);
            return estEnEchec(apres, apres.turn) && genererCoupsLegaux(apres).length === 0;
        });

        if(mats.length){
            const c = mats[0];
            const type = c.promotion || c.piece[1];
            const noms = { Q: "dame", R: "tour", N: "cavalier", B: "fou" };
            if(noms[type]) m.add(noms[type]);
            if(c.promotion) m.add("promotion");
            const apres = appliquerCoup(etat, c);
            const roi = Object.keys(apres.board).find(sq => apres.board[sq] === apres.turn + "K");
            const rangee = apres.turn === "b" ? "8" : "1";
            if(roi && roi[1] === rangee && c.to[1] === rangee && (type === "R" || type === "Q")) m.add("couloir");
        }

    }catch(e){ /* position illisible : seuls les motifs du titre comptent */ }

    p._motifs = [...m];
    return p._motifs;

}

function puzzlesAffiches(){

    const { liste } = puzzlesTries(puzzleCategorie);

    if(puzzleCategorie === "erreurs") return liste;

    return liste.filter(p =>
        (puzzleDifficulte === "tous" || niveauPuzzle(p, puzzleCategorie) === puzzleDifficulte) &&
        (puzzleMotif === "tous" || motifsPuzzle(p).includes(puzzleMotif))
    );

}

// Liste des motifs de la catégorie (avec le nombre de puzzles), pour le menu
function remplirMotifsPuzzle(){

    const select = document.getElementById("puzzle-motif");
    if(!select) return;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const conteneur = select.closest(".puzzle-motif");

    if(puzzleCategorie === "erreurs"){ if(conteneur) conteneur.hidden = true; return; }
    if(conteneur) conteneur.hidden = false;

    const { liste } = puzzlesTries(puzzleCategorie);
    const comptes = {};
    liste.forEach(p => motifsPuzzle(p).forEach(id => { comptes[id] = (comptes[id] || 0) + 1; }));

    if(puzzleMotif !== "tous" && !comptes[puzzleMotif]) puzzleMotif = "tous";

    select.innerHTML = `<option value="tous">${estAnglais ? "All themes" : "Tous les motifs"} (${liste.length})</option>` +
        Object.keys(MOTIFS_PUZZLE).filter(id => comptes[id]).map(id =>
            `<option value="${id}"${id === puzzleMotif ? " selected" : ""}>${MOTIFS_PUZZLE[id][estAnglais ? 1 : 0]} (${comptes[id]})</option>`
        ).join("");

}

function changerMotifPuzzle(motif){

    puzzleMotif = motif;
    chargerPuzzle(0);

}

const puzzleActuel = () => puzzlesAffiches()[puzzleIndex];

const NIVEAUX_PUZZLE = {
    facile: ["Facile", "Easy"],
    moyen: ["Moyen", "Medium"],
    difficile: ["Difficile", "Hard"]
};

let deltaClassement = null;

function afficherInfosPuzzle(){

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const p = puzzleActuel();
    const niveauEl = document.getElementById("puzzle-niveau");

    if(niveauEl && p && puzzleCategorie === "erreurs"){
        const e = (window.ChessProgres ? ChessProgres.erreurs() : []).find(x => x.id === p.id) || p;
        const etatTxt = e.maitrisee ? (estAnglais ? "Mastered" : "Maîtrisée")
            : e.due ? (estAnglais ? "To review today" : "À revoir aujourd'hui")
            : (j => estAnglais ? `Next review in ${j} day${j > 1 ? "s" : ""}` : `Prochaine révision dans ${j} jour${j > 1 ? "s" : ""}`)(Math.max(1, Math.ceil((e.prochaine - Date.now()) / 864e5)));
        let joue = "";
        try{
            const etat = parserFEN(p.fen);
            const c = coupUCIVersObjet(etat, p.joue);
            if(c) joue = coupVersSAN(etat, c, estAnglais);
        }catch(err){ /* coup illisible : on ne l'affiche pas */ }
        const type = p.type === "gaffe" ? (estAnglais ? "blunder" : "gaffe") : (estAnglais ? "mistake" : "erreur");
        niveauEl.className = "puzzle-niveau puzzle-niveau--erreur" + (e.maitrisee ? " is-maitrisee" : "");
        niveauEl.innerHTML = `${etatTxt}` + (joue ? ` · <span>${estAnglais ? "You played" : "Vous aviez joué"} <strong>${joue}</strong> (${type})</span>` : "");
    }
    else if(niveauEl && p){
        const n = niveauPuzzle(p, puzzleCategorie);
        const fait = window.ChessProgres && ChessProgres.lire().puzzles.resolus[clePuzzleActuel()];
        niveauEl.className = "puzzle-niveau puzzle-niveau--" + n;
        niveauEl.innerHTML = `${NIVEAUX_PUZZLE[n][estAnglais ? 1 : 0]} · ${cotePuzzle(p, puzzleCategorie)}` +
            (fait ? ` <span class="puzzle-fait">✓ ${estAnglais ? "solved" : "résolu"}</span>` : "");
    }

    const classementEl = document.getElementById("puzzle-classement");

    if(classementEl && window.ChessProgres){
        const c = ChessProgres.lire().puzzles.classement;
        const valeur = classementEl.querySelector("strong");
        const delta = classementEl.querySelector(".puzzle-delta");
        valeur.textContent = Math.round(c);
        delta.textContent = deltaClassement === null || deltaClassement === 0 ? "" : (deltaClassement > 0 ? "+" : "−") + Math.abs(deltaClassement);
        delta.className = "puzzle-delta" + (deltaClassement > 0 ? " is-up" : deltaClassement < 0 ? " is-down" : "");
    }

}

function changerDifficultePuzzle(niveau){

    puzzleDifficulte = niveau;

    document.querySelectorAll(".puzzle-difficulte [data-difficulte]").forEach(b => {
        b.setAttribute("aria-pressed", String(b.dataset.difficulte === niveau));
    });

    chargerPuzzle(0);

}

let puzzleIndex = 0;

let puzzleEtatActuel = null;

let puzzleSelection = null;

let puzzleCoupsPossibles = [];

let puzzleResolu = false;

let puzzleEtape = 1; // pour mat2 : 1 = premier coup, 2 = coup final

let puzzleEnVerification = false;

function construirePlateauPuzzleDOM(){

    const plateau = document.getElementById("puzzle-plateau");

    if(!plateau) return;

    plateau.innerHTML = "";

    const fichiers = ["a","b","c","d","e","f","g","h"];

    for(let rangee=8; rangee>=1; rangee--){

        for(let f=0; f<8; f++){

            const caseDiv = document.createElement("div");

            const carre = fichiers[f] + rangee;

            const claire = (f + rangee) % 2 === 0;

            caseDiv.className = "echiquier-case " + (claire ? "claire" : "sombre");

            caseDiv.dataset.square = carre;

            caseDiv.tabIndex = 0;

            caseDiv.setAttribute("role", "button");

            caseDiv.setAttribute("aria-label", carre);

            caseDiv.addEventListener("click", ()=> gererClicPuzzle(carre));

            caseDiv.addEventListener("keydown", (e)=>{

                if(e.key === "Enter" || e.key === " "){

                    e.preventDefault();

                    gererClicPuzzle(carre);

                }

            });

            plateau.appendChild(caseDiv);

        }

    }

}

function afficherPositionPuzzle(){

    const cases = document.querySelectorAll("#puzzle-plateau .echiquier-case");

    cases.forEach(caseDiv=>{

        const carre = caseDiv.dataset.square;

        caseDiv.classList.remove(
            "case-selectionnee", "coup-possible", "coup-capture"
        );

        const piece = puzzleEtatActuel.board[carre];

        caseDiv.innerHTML = piece
            ? htmlPiece(piece)
            : "";

        if(puzzleSelection === carre){

            caseDiv.classList.add("case-selectionnee");

        }

        const coup = puzzleCoupsPossibles.find(c => c.to === carre);

        if(coup){

            caseDiv.classList.add("coup-possible");

            if(coup.capture) caseDiv.classList.add("coup-capture");

        }

    });

}

function chargerPuzzle(index){

    const ensemble = puzzlesAffiches();

    const vide = document.getElementById("puzzle-erreurs-vide");

    const difficulte = document.querySelector(".puzzle-difficulte");

    if(difficulte) difficulte.hidden = puzzleCategorie === "erreurs";

    if(vide) vide.hidden = !(puzzleCategorie === "erreurs" && ensemble.length === 0);

    const aucun = document.getElementById("puzzle-aucun");

    if(aucun) aucun.hidden = !(puzzleCategorie !== "erreurs" && ensemble.length === 0);

    document.querySelectorAll("#puzzles .puzzle-controles button").forEach(b => { b.disabled = ensemble.length === 0; });

    if(ensemble.length === 0){

        puzzleIndex = 0;
        puzzleEtatActuel = parserFEN("8/8/8/8/8/8/8/8 w - - 0 1");
        puzzleSelection = null;
        puzzleCoupsPossibles = [];
        puzzleResolu = true;
        afficherPositionPuzzle();
        ["puzzle-theme", "puzzle-niveau", "puzzle-message"].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = ""; });
        const compteur = document.getElementById("puzzle-compteur");
        if(compteur) compteur.textContent = "0 / 0";
        return;

    }

    puzzleIndex = ((index % ensemble.length) + ensemble.length) % ensemble.length;

    deltaClassement = null;

    puzzleEtatActuel = parserFEN(ensemble[puzzleIndex].fen);

    afficherTraitPuzzle();

    puzzleSelection = null;

    puzzleCoupsPossibles = [];

    puzzleResolu = false;

    puzzleEtape = 1;

    puzzleEnVerification = false;

    afficherPositionPuzzle();

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const themeEl = document.getElementById("puzzle-theme");

    const compteurEl = document.getElementById("puzzle-compteur");

    const messageEl = document.getElementById("puzzle-message");

    const boutonPrecedent = document.getElementById("puzzle-precedent");

    if(themeEl){

        themeEl.textContent = estAnglais
            ? ensemble[puzzleIndex].theme_en
            : ensemble[puzzleIndex].theme;

    }

    if(compteurEl){

        compteurEl.textContent = (puzzleIndex + 1) + " / " + ensemble.length;

    }

    if(messageEl){

        messageEl.textContent = "";

        messageEl.className = "puzzle-message";

    }

    if(boutonPrecedent){

        boutonPrecedent.disabled = puzzleIndex === 0;

    }

    afficherInfosPuzzle();

}

// Trait et sens du plateau : vos erreurs avec les noirs se jouent plateau retourné
function afficherTraitPuzzle(){

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const actuel = puzzleActuel();
    const noirs = !!actuel && actuel.fen.split(" ")[1] === "b";
    const plateau = document.getElementById("puzzle-plateau");
    const titre = document.getElementById("puzzle-trait");
    const piece = document.getElementById("puzzle-trait-piece");

    if(plateau) plateau.classList.toggle("retourne", noirs);

    if(titre){
        titre.textContent = noirs ? (estAnglais ? "Black to play" : "Les noirs jouent") : (estAnglais ? "White to play" : "Les blancs jouent");
    }

    if(piece) piece.setAttribute("class", "turn-piece piece " + (noirs ? "piece-noire" : "piece-blanche"));

}

function changerCategoriePuzzle(categorie){

    if(categorie === "erreurs") rafraichirErreurs();

    puzzleCategorie = categorie;

    remplirMotifsPuzzle();

    document.querySelectorAll(".puzzle-onglet").forEach(onglet=>{

        onglet.classList.toggle("active", onglet.dataset.categorie === categorie);

    });

    chargerPuzzle(0);

}

// Puzzle déjà manqué une fois (pour le classement : seule la première tentative compte)
let puzzleRateCle = null;

// Clé stable : la position, pas le rang (l'ordre dépend du filtre de difficulté)
const clePuzzleActuel = () => puzzleCategorie + ":" + (puzzleActuel() ? puzzleActuel().fen.split(" ")[0] : puzzleIndex);

function noterResultatPuzzle(reussi, dejaRate){

    if(!window.ChessProgres) return;

    if(puzzleCategorie === "erreurs"){
        const p = puzzleActuel();
        if(p && ChessProgres.noterErreur) ChessProgres.noterErreur(p.id, reussi, dejaRate);
        majCompteErreurs();
        afficherInfosPuzzle();
        return;
    }

    const r = ChessProgres.noterPuzzle(puzzleCategorie, clePuzzleActuel(), reussi, dejaRate, cotePuzzle(puzzleActuel() || {}, puzzleCategorie));

    if(r && typeof r.delta === "number") deltaClassement = r.delta;

    if(!reussi && !dejaRate) garderPuzzleManque();

    afficherInfosPuzzle();

}

function marquerReussitePuzzle(){

    if(window.ChessSons) ChessSons.jouer("succes");

    noterResultatPuzzle(true, puzzleRateCle === clePuzzleActuel());

    puzzleResolu = true;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const messageEl = document.getElementById("puzzle-message");

    if(messageEl){

        messageEl.textContent = estAnglais
            ? "✅ Well played!"
            : "✅ Bien joué !";

        messageEl.className = "puzzle-message succes";

    }

}

function marquerEchecPuzzleEtRecharger(messagePersonnalise){

    if(window.ChessSons) ChessSons.jouer("erreur");

    if(puzzleRateCle !== clePuzzleActuel()) noterResultatPuzzle(false, false);

    puzzleRateCle = clePuzzleActuel();

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const messageEl = document.getElementById("puzzle-message");

    if(messageEl){

        messageEl.textContent = messagePersonnalise || (estAnglais
            ? "Not quite — try again."
            : "Pas tout à fait — réessayez.");

        messageEl.className = "puzzle-message erreur";

    }

    const garder = puzzleCategorie === "erreurs" && messagePersonnalise;

    setTimeout(()=>{

        chargerPuzzle(puzzleIndex);

        // Pour vos erreurs, la solution reste affichée
        if(garder && messageEl){
            messageEl.textContent = messagePersonnalise;
            messageEl.className = "puzzle-message erreur";
        }

    }, 900);

}

function gererClicPuzzle(carre){

    if(puzzleResolu || puzzleEnVerification) return;

    if(puzzleSelection){

        const candidats = puzzleCoupsPossibles.filter(c => c.to === carre);

        if(candidats.length > 0){

            if(candidats.length > 1){

                ouvrirSelecteurPromotion("puzzle", (typeChoisi)=>{

                    const coupFinal = candidats.find(c => c.promotion === typeChoisi) || candidats[0];

                    jouerCoupPuzzle(coupFinal);

                });

            }
            else{

                jouerCoupPuzzle(candidats[0]);

            }

            return;

        }

    }

    const piece = puzzleEtatActuel.board[carre];

    if(piece && piece[0] === puzzleEtatActuel.turn){

        puzzleSelection = carre;

        puzzleCoupsPossibles = genererCoupsLegaux(puzzleEtatActuel).filter(c => c.from === carre);

    }
    else{

        puzzleSelection = null;

        puzzleCoupsPossibles = [];

    }

    afficherPositionPuzzle();

}

function jouerCoupPuzzle(coup){

    if(puzzleCategorie === "erreurs"){

        jouerCoupPuzzleErreur(coup);

        return;

    }

    if(puzzleCategorie === "tactique"){

        jouerCoupPuzzleTactique(coup);

        return;

    }

    const nCible = puzzleCategorie === "mat2" ? 2 : 1;

    // Étape 1 d'un mat en 2 : le coup doit garantir un mat forcé, pas forcément immédiat
    if(puzzleCategorie === "mat2" && puzzleEtape === 1){

        const valide = coupMeneAuMatForce(puzzleEtatActuel, coup, 2);

        puzzleSelection = null;

        puzzleCoupsPossibles = [];

        if(!valide){

            afficherPositionPuzzle();

            marquerEchecPuzzleEtRecharger();

            return;

        }

        const apres = appliquerCoup(puzzleEtatActuel, coup);

        const adversaire = coup.piece[0] === "w" ? "b" : "w";
        const coupsAdversaire = genererCoupsLegaux(apres);

        puzzleEtatActuel = apres;

        afficherPositionPuzzle();

        if(coupsAdversaire.length === 0 && estEnEchec(apres, adversaire)){

            // mat trouvé dès le premier coup : réussite immédiate
            marquerReussitePuzzle();

            return;

        }

        puzzleEtape = 2;

        const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
        const messageEl = document.getElementById("puzzle-message");

        if(messageEl){

            messageEl.textContent = estAnglais
                ? "Black replies… find the mate!"
                : "Les noirs répondent… trouvez le mat !";

            messageEl.className = "puzzle-message";

        }

        setTimeout(()=>{

            const repliqueChoisie = coupsAdversaire[Math.floor(Math.random() * coupsAdversaire.length)];

            puzzleEtatActuel = appliquerCoup(puzzleEtatActuel, repliqueChoisie);

            afficherPositionPuzzle();

        }, 700);

        return;

    }

    // Coup final (mat en 1, ou 2e coup d'un mat en 2) : doit être un mat immédiat
    const apres = appliquerCoup(puzzleEtatActuel, coup);

    const adversaire = coup.piece[0] === "w" ? "b" : "w";
    const estMat = estEnEchec(apres, adversaire) && genererCoupsLegaux(apres).length === 0;

    puzzleEtatActuel = apres;

    puzzleSelection = null;

    puzzleCoupsPossibles = [];

    afficherPositionPuzzle();

    if(estMat){

        marquerReussitePuzzle();

    }
    else{

        marquerEchecPuzzleEtRecharger();

    }

}

function jouerCoupPuzzleTactique(coup){

    const etatAvant = puzzleEtatActuel;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const uciJoue = coup.from + coup.to + (coup.promotion ? coup.promotion.toLowerCase() : "");

    puzzleSelection = null;

    puzzleCoupsPossibles = [];

    puzzleEnVerification = true;

    const messageEl = document.getElementById("puzzle-message");

    if(messageEl){

        messageEl.textContent = estAnglais ? "⏳ Checking with Stockfish…" : "⏳ Vérification avec Stockfish…";

        messageEl.className = "puzzle-message";

    }

    initialiserStockfishWorker()
        .then(worker=>{

            const surMessage = (evenement)=>{

                const ligne = evenement.data;

                if(typeof ligne !== "string") return;

                if(ligne.startsWith("bestmove")){

                    worker.removeEventListener("message", surMessage);

                    puzzleEnVerification = false;

                    const meilleurUCI = ligne.split(" ")[1] || "";

                    puzzleEtatActuel = appliquerCoup(etatAvant, coup);

                    afficherPositionPuzzle();

                    if(meilleurUCI === uciJoue){

                        marquerReussitePuzzle();

                    }
                    else{

                        marquerEchecPuzzleEtRecharger(
                            estAnglais
                                ? "Not the best move — try again."
                                : "Ce n'est pas le meilleur coup — réessayez."
                        );

                    }

                }

            };

            worker.addEventListener("message", surMessage);

            worker.postMessage("setoption name MultiPV value 1");

            worker.postMessage("position fen " + exporterFEN(etatAvant));

            worker.postMessage("go depth 15");

        })
        .catch(()=>{

            puzzleEnVerification = false;

            if(messageEl){

                messageEl.innerHTML = estAnglais
                    ? "⚠️ Stockfish engine not found. This puzzle type needs it (see the Analysis section)."
                    : "⚠️ Moteur Stockfish introuvable. Ce type de puzzle en a besoin (voir la section Analyse).";

                messageEl.className = "puzzle-message erreur";

            }

        });

}

// Un coup est accepté s'il est celui du moteur, ou s'il garde presque toutes les chances
// (perte de probabilité de gain inférieure à 8 points).
const probaGainPuzzle = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);

function jouerCoupPuzzleErreur(coup){

    const p = puzzleActuel();
    const etatAvant = puzzleEtatActuel;
    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";
    const uciJoue = coup.from + coup.to + (coup.promotion ? coup.promotion.toLowerCase() : "");
    const messageEl = document.getElementById("puzzle-message");
    const apres = appliquerCoup(etatAvant, coup);

    puzzleSelection = null;
    puzzleCoupsPossibles = [];
    puzzleEtatActuel = apres;
    afficherPositionPuzzle();

    const solution = () => {
        try{
            const c = coupUCIVersObjet(etatAvant, p.best);
            return c ? coupVersSAN(etatAvant, c, estAnglais) : p.best;
        }catch(e){ return p.best; }
    };

    const rater = () => marquerEchecPuzzleEtRecharger(estAnglais
        ? `Not this one. The best move was ${solution()} — try it.`
        : `Pas celui-ci. Le meilleur coup était ${solution()} — essayez-le.`);

    if(uciJoue === p.best || (genererCoupsLegaux(apres).length === 0 && estEnEchec(apres, apres.turn))){
        marquerReussitePuzzle();
        return;
    }

    if(genererCoupsLegaux(apres).length === 0){ rater(); return; }

    puzzleEnVerification = true;

    if(messageEl){
        messageEl.textContent = estAnglais ? "⏳ Checking with Stockfish…" : "⏳ Vérification avec Stockfish…";
        messageEl.className = "puzzle-message";
    }

    const coteJoueur = etatAvant.turn === "w" ? (p.cp || 0) : -(p.cp || 0);

    initialiserStockfishWorker().then(worker => {

        let score = null;

        const surMessage = evenement => {

            const ligne = evenement.data;
            if(typeof ligne !== "string") return;

            if(ligne.startsWith("info") && !/ (lower|upper)bound/.test(ligne)){
                const cp = ligne.match(/ score cp (-?\d+)/);
                const mat = ligne.match(/ score mate (-?\d+)/);
                // Le score est donné pour l'adversaire (c'est à lui de jouer)
                if(cp) score = -Number(cp[1]);
                else if(mat) score = Number(mat[1]) > 0 ? -10000 : 10000;
            }

            if(ligne.startsWith("bestmove")){
                worker.removeEventListener("message", surMessage);
                puzzleEnVerification = false;
                if(puzzleActuel() !== p) return;
                if(score !== null && probaGainPuzzle(coteJoueur) - probaGainPuzzle(score) < 8){
                    marquerReussitePuzzle();
                    if(messageEl) messageEl.textContent = estAnglais
                        ? `✅ Good move! Stockfish's choice was ${solution()}.`
                        : `✅ Bon coup ! Le choix de Stockfish était ${solution()}.`;
                }else{
                    rater();
                }
            }

        };

        worker.addEventListener("message", surMessage);
        worker.postMessage("setoption name MultiPV value 1");
        worker.postMessage("position fen " + exporterFEN(apres));
        worker.postMessage("go depth 12");

    }).catch(() => {
        puzzleEnVerification = false;
        rater();
    });

}

function initialiserPuzzles(){

    document.addEventListener("click", e => {
        if(e.target.closest("[data-puzzles-erreurs]")) changerCategoriePuzzle("erreurs");
    });

    document.addEventListener("outil:affiche", e => {
        if(e.detail === "puzzles") majCompteErreurs();
    });

    setTimeout(majCompteErreurs, 0);

    const plateau = document.getElementById("puzzle-plateau");

    if(!plateau) return;

    construirePlateauPuzzleDOM();

    chargerPuzzle(0);

    const boutonPrecedent = document.getElementById("puzzle-precedent");

    const boutonSuivant = document.getElementById("puzzle-suivant");

    const boutonReset = document.getElementById("puzzle-reset");

    const onglets = document.querySelectorAll(".puzzle-onglet");

    if(boutonPrecedent){

        boutonPrecedent.addEventListener("click", ()=> chargerPuzzle(puzzleIndex - 1));

    }

    if(boutonSuivant){

        boutonSuivant.addEventListener("click", ()=> chargerPuzzle(puzzleIndex + 1));

    }

    if(boutonReset){

        boutonReset.addEventListener("click", ()=> chargerPuzzle(puzzleIndex));

    }

    onglets.forEach(onglet=>{

        onglet.addEventListener("click", ()=> changerCategoriePuzzle(onglet.dataset.categorie));

    });

    document.querySelectorAll(".puzzle-difficulte [data-difficulte]").forEach(b=>{

        b.addEventListener("click", ()=> changerDifficultePuzzle(b.dataset.difficulte));

    });

    const selectMotif = document.getElementById("puzzle-motif");

    if(selectMotif){

        if(window.requestIdleCallback) requestIdleCallback(() => remplirMotifsPuzzle(), { timeout: 1500 });
        else setTimeout(remplirMotifsPuzzle, 300);

        selectMotif.addEventListener("change", ()=> changerMotifPuzzle(selectMotif.value));

    }

}

log("✅ Module 9 undecies chargé");
/* =====================================================
   MODULE 20
   PWA — ENREGISTREMENT DU SERVICE WORKER
===================================================== */

function initialiserPWA(){

    if(!("serviceWorker" in navigator)) return;

    window.addEventListener("load", ()=>{

        navigator.serviceWorker.register("sw.js").catch(()=>{

            // Échec silencieux : le site continue de fonctionner normalement,
            // simplement sans installation ni mode hors-ligne.

        });

    });

}

/* -------- Bouton « Installer l'application » --------
   Le navigateur propose l'installation (beforeinstallprompt) :
   on garde l'invite et on montre nos boutons. Absent sur Safari iOS,
   où l'installation passe par « Partager > Sur l'écran d'accueil ». */

let inviteInstallation = null;

function afficherBoutonsInstallation(visible){

    document.querySelectorAll(".js-installer").forEach(b => { b.hidden = !visible; });

}

window.addEventListener("beforeinstallprompt", evenement => {

    evenement.preventDefault();
    inviteInstallation = evenement;
    afficherBoutonsInstallation(true);

});

window.addEventListener("appinstalled", () => {

    inviteInstallation = null;
    afficherBoutonsInstallation(false);

});

document.addEventListener("click", evenement => {

    const bouton = evenement.target.closest(".js-installer");

    if(!bouton || !inviteInstallation) return;

    const invite = inviteInstallation;
    inviteInstallation = null;
    afficherBoutonsInstallation(false);

    invite.prompt();

    // Refus : on pourra reproposer si le navigateur renvoie l'événement
    invite.userChoice.catch(() => {});

});

log("✅ Module 9 duodecies chargé");
/* =====================================================
   MODULE 22
   HORLOGE D'ÉCHECS
===================================================== */

let horlogeMinutes = 5;

let horlogeIncrement = 0;

let horlogeTemps1 = 300;

let horlogeTemps2 = 300;

let horlogeActif = null; // 1, 2, ou null

let horlogeEnCours = false;

let horlogeTermine = false;

let horlogeIntervalId = null;

function formaterTempsHorloge(secondes){

    const s = Math.max(0, Math.round(secondes));

    const m = Math.floor(s / 60);

    const reste = s % 60;

    return String(m).padStart(2, "0") + ":" + String(reste).padStart(2, "0");

}

function mettreAJourAffichageHorloge(){

    const el1 = document.getElementById("horloge-temps1");

    const el2 = document.getElementById("horloge-temps2");

    const pendule1 = document.getElementById("horloge-joueur1");

    const pendule2 = document.getElementById("horloge-joueur2");

    if(el1) el1.textContent = formaterTempsHorloge(horlogeTemps1);

    if(el2) el2.textContent = formaterTempsHorloge(horlogeTemps2);

    if(pendule1){

        pendule1.classList.toggle("actif", horlogeActif === 1 && horlogeEnCours);

        pendule1.classList.toggle("expire", horlogeTemps1 <= 0);

    }

    if(pendule2){

        pendule2.classList.toggle("actif", horlogeActif === 2 && horlogeEnCours);

        pendule2.classList.toggle("expire", horlogeTemps2 <= 0);

    }

}

function appliquerReglagesHorloge(){

    arreterIntervalHorloge();

    const selectMinutes = document.getElementById("horloge-minutes");

    const selectIncrement = document.getElementById("horloge-increment");

    horlogeMinutes = selectMinutes ? Number(selectMinutes.value) : 5;

    horlogeIncrement = selectIncrement ? Number(selectIncrement.value) : 0;

    horlogeTemps1 = horlogeMinutes * 60;

    horlogeTemps2 = horlogeMinutes * 60;

    horlogeActif = null;

    horlogeEnCours = false;

    horlogeTermine = false;

    const pendule1 = document.getElementById("horloge-joueur1");

    const pendule2 = document.getElementById("horloge-joueur2");

    if(pendule1) pendule1.disabled = true;

    if(pendule2) pendule2.disabled = true;

    const messageEl = document.getElementById("horloge-message");

    if(messageEl) messageEl.textContent = "";

    mettreAJourAffichageHorloge();

}

function arreterIntervalHorloge(){

    if(horlogeIntervalId !== null){

        clearInterval(horlogeIntervalId);

        horlogeIntervalId = null;

    }

}

function tickHorloge(){

    if(horlogeActif === 1){

        horlogeTemps1--;

        if(horlogeTemps1 <= 0){

            horlogeTemps1 = 0;

            finDeTempsHorloge(1);

        }

    }
    else if(horlogeActif === 2){

        horlogeTemps2--;

        if(horlogeTemps2 <= 0){

            horlogeTemps2 = 0;

            finDeTempsHorloge(2);

        }

    }

    mettreAJourAffichageHorloge();

}

function finDeTempsHorloge(joueur){

    arreterIntervalHorloge();

    horlogeEnCours = false;

    horlogeTermine = true;

    const pendule1 = document.getElementById("horloge-joueur1");

    const pendule2 = document.getElementById("horloge-joueur2");

    if(pendule1) pendule1.disabled = true;

    if(pendule2) pendule2.disabled = true;

    const estAnglais = (typeof langueActuelle !== "undefined") && langueActuelle === "en";

    const messageEl = document.getElementById("horloge-message");

    if(messageEl){

        messageEl.textContent = estAnglais
            ? `⏱️ Time's up for Player ${joueur}!`
            : `⏱️ Temps écoulé pour le Joueur ${joueur} !`;

        messageEl.className = "puzzle-message erreur";

    }

}

function demarrerHorloge(){

    if(horlogeTermine) return;

    if(horlogeActif === null) horlogeActif = 1;

    horlogeEnCours = true;

    const pendule1 = document.getElementById("horloge-joueur1");

    const pendule2 = document.getElementById("horloge-joueur2");

    if(pendule1) pendule1.disabled = false;

    if(pendule2) pendule2.disabled = false;

    arreterIntervalHorloge();

    horlogeIntervalId = setInterval(tickHorloge, 1000);

    mettreAJourAffichageHorloge();

}

function pauseHorloge(){

    arreterIntervalHorloge();

    horlogeEnCours = false;

    mettreAJourAffichageHorloge();

}

function clicPenduleHorloge(joueur){

    if(!horlogeEnCours || horlogeTermine) return;

    if(horlogeActif !== joueur) return;

    if(joueur === 1) horlogeTemps1 += horlogeIncrement;

    if(joueur === 2) horlogeTemps2 += horlogeIncrement;

    horlogeActif = joueur === 1 ? 2 : 1;

    mettreAJourAffichageHorloge();

}

function initialiserHorloge(){

    const widget = document.querySelector(".horloge-widget");

    if(!widget) return;

    appliquerReglagesHorloge();

    const boutonAppliquer = document.getElementById("horloge-appliquer");

    const boutonDemarrer = document.getElementById("horloge-demarrer");

    const boutonPause = document.getElementById("horloge-pause");

    const boutonReset = document.getElementById("horloge-reset");

    const pendule1 = document.getElementById("horloge-joueur1");

    const pendule2 = document.getElementById("horloge-joueur2");

    if(boutonAppliquer) boutonAppliquer.addEventListener("click", appliquerReglagesHorloge);

    if(boutonDemarrer) boutonDemarrer.addEventListener("click", demarrerHorloge);

    if(boutonPause) boutonPause.addEventListener("click", pauseHorloge);

    if(boutonReset) boutonReset.addEventListener("click", appliquerReglagesHorloge);

    if(pendule1) pendule1.addEventListener("click", ()=> clicPenduleHorloge(1));

    if(pendule2) pendule2.addEventListener("click", ()=> clicPenduleHorloge(2));

}

log("✅ Module 9 quaterdecies chargé");
/* =====================================================
   MODULE 24
   INITIALISATION GÉNÉRALE
===================================================== */

document.addEventListener("DOMContentLoaded",()=>{

    log("🚀 Initialisation de Chess.dev Studio V7");

    // Contenu et thème
    afficherCitation();
    initialiserTheme();
    initialiserCompteurs();

    // Outils interactifs
    initialiserQuiz();
    initialiserEchiquier();
    initialiserI18n();
    initialiserAnalyse();
    initialiserHistorique();
    initialiserPuzzles();
    initialiserHorloge();

    // PWA
    initialiserPWA();

    // Interface V7 (routeur, navigation, animations) : app.js
    if(window.ChessApp) window.ChessApp.init();

    log("✅ Chess.dev Studio prêt.");

});