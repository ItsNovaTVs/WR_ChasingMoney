// =====================================
// FRAGEN
// =====================================

const questions = [
    {
        question: "Wie alt sind Sie?",
        type: "normal",
        answers: [
            { id: "a", text: "Unter 20" },
            { id: "b", text: "20–30" },
            { id: "c", text: "31–40" },
            { id: "d", text: "41–60" },
            { id: "e", text: "Über 60" }
        ]
    },
    {
        question: "Wie viel Geld möchten Sie investieren?",
        type: "investment"
    },
    {
        question: "Wie lange möchten Sie das Geld anlegen?",
        type: "normal",
        answers: [
            { id: "a", text: "Unter 1 Jahr" },
            { id: "b", text: "1–3 Jahre" },
            { id: "c", text: "3–5 Jahre" },
            { id: "d", text: "5–10 Jahre" },
            { id: "e", text: "Über 10 Jahre" }
        ]
    },
    {
        question: "Wie wichtig sind Ihnen die folgenden Eigenschaften?",
        type: "bewertung"
    },
    {
        question: "Haben Sie bereits einen Notgroschen?",
        type: "normal",
        answers: [
            { id: "a", text: "Ja" },
            { id: "b", text: "Teilweise" },
            { id: "c", text: "Nein" }
        ]
    },
    {
        question: "Möchten Sie bestimmte Anlageformen bevorzugen?",
        type: "multiple",
        answers: [
            { id: "a", text: "Tagesgeld" },
            { id: "b", text: "Festgeld" },
            { id: "c", text: "Anleihen" },
            { id: "d", text: "Aktien" },
            { id: "e", text: "ETFs" },
            { id: "f", text: "Krypto" },
            { id: "g", text: "Keine bestimmte Anlageform" }
        ]
    }
];


// =====================================
// HTML-ELEMENTE
// =====================================

const frageElement = document.getElementById("frage");
const antwortenElement = document.getElementById("antworten");
const weiterButton = document.getElementById("weiter-btn");
const zurueckButton = document.getElementById("zurueck-btn");
const fehlermeldung = document.getElementById("fehlermeldung");

const quizElement = document.getElementById("quiz");
const ergebnisseElement = document.getElementById("ergebnisse");
const bildschirmElement = document.querySelector(".bildschirm");


// =====================================
// VARIABLEN
// =====================================

let aktuelleFrage = 0;
let ausgewaehlteAntworten = [];

let aktuelleVerteilung = {};
let aktuelleEignung = {};
let aktuellerBetrag = 0;
let investitionsArt = "einmalig";


// =====================================
// HILFSFUNKTIONEN
// =====================================

function euro(betrag) {
    return new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2
    }).format(betrag);
}

function prozent(wert) {
    return wert.toFixed(1).replace(".", ",") + " %";
}

function zeigeFehler(text) {
    fehlermeldung.textContent = text;
    fehlermeldung.style.display = "block";
}

function versteckeFehler() {
    fehlermeldung.style.display = "none";
}


// =====================================
// FRAGEN ANZEIGEN
// =====================================

function zeigeFrage() {

    const frage = questions[aktuelleFrage];

    frageElement.textContent = frage.question;
    antwortenElement.innerHTML = "";
    versteckeFehler();

    zurueckButton.style.display =
        aktuelleFrage === 0 ? "none" : "block";

    weiterButton.style.marginLeft =
        aktuelleFrage === 0 ? "auto" : "0";

    if (frage.type === "investment") {
        zeigeInvestitionsfrage();
        return;
    }

    if (frage.type === "bewertung") {
        zeigeBewertungsfrage();
        return;
    }

    if (frage.type === "multiple") {
        zeigeMehrfachauswahl();
        return;
    }

    frage.answers.forEach(answer => {

        const button = document.createElement("button");

        button.className = "btn";
        button.type = "button";
        button.textContent = answer.text;

        if (ausgewaehlteAntworten[aktuelleFrage] === answer.id) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {

            ausgewaehlteAntworten[aktuelleFrage] = answer.id;

            antwortenElement.querySelectorAll(".btn")
                .forEach(btn => btn.classList.remove("selected"));

            button.classList.add("selected");
            versteckeFehler();
        });

        antwortenElement.appendChild(button);
    });
}


// =====================================
// INVESTITIONSFRAGE
// =====================================

function zeigeInvestitionsfrage() {

    const gespeichert =
        ausgewaehlteAntworten[aktuelleFrage] || {};

    const artContainer = document.createElement("div");
    artContainer.className = "art-container";

    const betragContainer = document.createElement("div");
    betragContainer.className = "betrag-container";

    const arten = [
        { id: "einmalig", text: "Einmalig" },
        { id: "monatlich", text: "Monatlich" }
    ];

    arten.forEach(art => {

        const button = document.createElement("button");

        button.className = "btn";
        button.type = "button";
        button.textContent = art.text;

        if (gespeichert.art === art.id) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {

            if (!ausgewaehlteAntworten[aktuelleFrage]) {
                ausgewaehlteAntworten[aktuelleFrage] = {
                    art: null,
                    betrag: ""
                };
            }

            ausgewaehlteAntworten[aktuelleFrage].art = art.id;

            artContainer.querySelectorAll(".btn")
                .forEach(btn => btn.classList.remove("selected"));

            button.classList.add("selected");
            versteckeFehler();
        });

        artContainer.appendChild(button);
    });

    const label = document.createElement("label");
    label.className = "betrag-label";
    label.textContent = "Betrag in Euro";
    label.htmlFor = "investitionsbetrag";

    const wrapper = document.createElement("div");
    wrapper.className = "betrag-eingabe-wrapper";

    const input = document.createElement("input");

    input.type = "number";
    input.id = "investitionsbetrag";
    input.min = "0.01";
    input.step = "0.01";
    input.placeholder = "Betrag eingeben";
    input.inputMode = "decimal";
    input.value = gespeichert.betrag || "";

    const euroZeichen = document.createElement("span");
    euroZeichen.className = "euro-zeichen";
    euroZeichen.textContent = "€";

    input.addEventListener("input", () => {

        if (!ausgewaehlteAntworten[aktuelleFrage]) {
            ausgewaehlteAntworten[aktuelleFrage] = {
                art: null,
                betrag: ""
            };
        }

        ausgewaehlteAntworten[aktuelleFrage].betrag = input.value;

        versteckeFehler();
    });

    wrapper.appendChild(input);
    wrapper.appendChild(euroZeichen);

    betragContainer.appendChild(label);
    betragContainer.appendChild(wrapper);

    antwortenElement.appendChild(artContainer);
    antwortenElement.appendChild(betragContainer);
}


// =====================================
// BEWERTUNGSFRAGE
// =====================================

function zeigeBewertungsfrage() {

    const gespeichert =
        ausgewaehlteAntworten[aktuelleFrage] || {};

    const container = document.createElement("div");
    container.className = "bewertung-container";

    const notiz = document.createElement("p");
    notiz.className = "bewertung-notiz";
    notiz.textContent =
        "1 = wenig wichtig | 5 = sehr wichtig";

    container.appendChild(notiz);

    const werte = [
        { id: "rendite", text: "Rendite" },
        { id: "sicherheit", text: "Sicherheit" },
        { id: "liquiditaet", text: "Liquidität" }
    ];

    werte.forEach(wert => {

        const bewertung = document.createElement("div");
        bewertung.className = "bewertung";

        const titel = document.createElement("h3");
        titel.textContent = wert.text;

        const skala = document.createElement("div");
        skala.className = "skala";

        for (let i = 1; i <= 5; i++) {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = i;

            if (gespeichert[wert.id] === i) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => {

                skala.querySelectorAll("button")
                    .forEach(btn => btn.classList.remove("selected"));

                button.classList.add("selected");

                if (!ausgewaehlteAntworten[aktuelleFrage]) {
                    ausgewaehlteAntworten[aktuelleFrage] = {};
                }

                ausgewaehlteAntworten[aktuelleFrage][wert.id] = i;

                versteckeFehler();
            });

            skala.appendChild(button);
        }

        bewertung.appendChild(titel);
        bewertung.appendChild(skala);
        container.appendChild(bewertung);
    });

    antwortenElement.appendChild(container);
}


// =====================================
// MEHRFACHAUSWAHL
// =====================================

function zeigeMehrfachauswahl() {

    const gespeichert =
        ausgewaehlteAntworten[aktuelleFrage] || [];

    questions[aktuelleFrage].answers.forEach(answer => {

        const button = document.createElement("button");

        button.className = "btn";
        button.type = "button";
        button.textContent = answer.text;

        if (gespeichert.includes(answer.id)) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {

            if (!ausgewaehlteAntworten[aktuelleFrage]) {
                ausgewaehlteAntworten[aktuelleFrage] = [];
            }

            const antworten = ausgewaehlteAntworten[aktuelleFrage];

            if (answer.id === "g") {

                ausgewaehlteAntworten[aktuelleFrage] = ["g"];

            } else {

                const indexKeine = antworten.indexOf("g");

                if (indexKeine !== -1) {
                    antworten.splice(indexKeine, 1);
                }

                const index = antworten.indexOf(answer.id);

                if (index !== -1) {
                    antworten.splice(index, 1);
                } else {
                    antworten.push(answer.id);
                }
            }

            zeigeFrage();
        });

        antwortenElement.appendChild(button);
    });
}


// =====================================
// ANLAGEDATEN
// =====================================

const dauerPunkte = {
    tagesgeld: [100, 85, 65, 45, 35],
    festgeld: [65, 90, 85, 65, 50],
    anleihen: [30, 55, 75, 85, 85],
    aktien: [0, 10, 45, 80, 95],
    etfs: [0, 15, 55, 85, 100],
    krypto: [0, 0, 20, 25, 30]
};

const anlageProfile = {
    tagesgeld: {
        rendite: 1,
        sicherheit: 5,
        liquiditaet: 5
    },
    festgeld: {
        rendite: 2,
        sicherheit: 5,
        liquiditaet: 1
    },
    anleihen: {
        rendite: 3,
        sicherheit: 3,
        liquiditaet: 3
    },
    aktien: {
        rendite: 5,
        sicherheit: 1,
        liquiditaet: 4
    },
    etfs: {
        rendite: 4,
        sicherheit: 3,
        liquiditaet: 4
    },
    krypto: {
        rendite: 5,
        sicherheit: 1,
        liquiditaet: 3
    }
};

const anlageDaten = {

    tagesgeld: {
        name: "Tagesgeld",
        farbe: "#83a88a",

        beschreibung:
            "Das Guthaben ist meist täglich verfügbar. Der Zinssatz kann sich ändern.",

        empfehlung:
            "Geeignet für kurzfristige Ziele und flexibel verfügbares Geld.",

        beispiel:
            "Notgroschen oder Geld für geplante Ausgaben.",

        eigenschaften: {
            rendite: "Eher niedrig, Zinssatz variabel.",
            sicherheit: "Gesetzliche Einlagensicherung bis 100.000 € pro Person und Bank, sofern anwendbar.",
            liquiditaet: "Sehr hoch, normalerweise täglich verfügbar.",
            dauer: "Vor allem für kurzfristige Rücklagen."
        },

        risiko: [
            "Der Zinssatz kann sinken.",
            "Inflation kann die Kaufkraft verringern."
        ]
    },

    festgeld: {
        name: "Festgeld",
        farbe: "#b4c6a6",

        beschreibung:
            "Zins und Laufzeit werden vorab vereinbart. Während der Laufzeit ist das Geld oft gebunden.",

        empfehlung:
            "Geeignet für Geld, das für eine feste Zeit nicht benötigt wird.",

        beispiel:
            "Ein Betrag, den Sie für ein bis fünf Jahre entbehren können.",

        eigenschaften: {
            rendite: "Planbarer Zinssatz, abhängig vom Angebot.",
            sicherheit: "Bei entsprechend abgesicherten Banken gesetzlich einlagengesichert.",
            liquiditaet: "Gering, normalerweise nicht vorzeitig verfügbar.",
            dauer: "Feste Laufzeit, beispielsweise ein bis fünf Jahre."
        },

        risiko: [
            "Vorzeitige Auszahlung normalerweise nicht möglich.",
            "Bei steigenden Marktzinsen bleibt der vereinbarte Zinssatz unverändert."
        ]
    },

    anleihen: {
        name: "Anleihen",
        farbe: "#d5b77c",

        beschreibung:
            "Staaten oder Unternehmen leihen sich Geld. Zins, Kurs und Rückzahlung hängen unter anderem vom Herausgeber ab.",

        empfehlung:
            "Laufzeit, Schwankungen und mögliche Verluste vergleichen.",

        beispiel:
            "Anleihen unterschiedlicher Laufzeiten und Herausgeber.",

        eigenschaften: {
            rendite: "Abhängig von Herausgeber, Laufzeit und Risiko.",
            sicherheit: "Abhängig von der Bonität des Herausgebers.",
            liquiditaet: "Oft handelbar, der Verkaufspreis kann schwanken.",
            dauer: "Abhängig von der jeweiligen Laufzeit."
        },

        risiko: [
            "Ausfallrisiko des Herausgebers.",
            "Kursverluste bei steigenden Zinsen möglich.",
            "Verluste bei Verkauf vor Laufzeitende möglich."
        ]
    },

    aktien: {
        name: "Aktien",
        farbe: "#7d9bb5",

        beschreibung:
            "Mit Aktien erwerben Sie Anteile an Unternehmen. Die Kurse können deutlich schwanken.",

        empfehlung:
            "Eher für langfristige Anlagen mit hoher Risikobereitschaft.",

        beispiel:
            "Anteile an einzelnen börsennotierten Unternehmen.",

        eigenschaften: {
            rendite: "Hohe Renditechancen, aber keine garantierten Gewinne.",
            sicherheit: "Starke Kursschwankungen, hoher Verlust möglich.",
            liquiditaet: "Während der Börsenzeiten handelbar.",
            dauer: "Eher langfristig."
        },

        risiko: [
            "Einzelne Unternehmen können stark an Wert verlieren.",
            "Keine automatische breite Streuung.",
            "Totalverlust bei einzelnen Aktien möglich."
        ]
    },

    etfs: {
        name: "ETFs",
        farbe: "#a18eb8",

        beschreibung:
            "Viele ETFs bündeln Wertpapiere und bilden einen Index ab. Der Wert kann schwanken.",

        empfehlung:
            "Breit gestreute ETFs können für langfristige Anlageziele geeignet sein.",

        beispiel:
            "Ein breit gestreuter Aktienindex-ETF als langfristiger Sparplan.",

        eigenschaften: {
            rendite: "Abhängig vom Markt und der Anlageklasse.",
            sicherheit: "Breite Streuung möglich, aber kein Schutz vor Marktverlusten.",
            liquiditaet: "Während der Handelszeiten verkäuflich.",
            dauer: "Aktien-ETFs häufig langfristig."
        },

        risiko: [
            "Ein ETF ist nicht automatisch sicher.",
            "Marktverluste und Währungsrisiken möglich.",
            "Kosten mindern die Rendite."
        ]
    },

    krypto: {
        name: "Krypto",
        farbe: "#bd8d82",

        beschreibung:
            "Kryptowerte sind digitale Vermögenswerte. Ihr Wert kann stark schwanken.",

        empfehlung:
            "Nur mit hoher Risikobereitschaft und unter Berücksichtigung möglicher Totalverluste.",

        beispiel:
            "Digitale Vermögenswerte wie Bitcoin oder Ether.",

        eigenschaften: {
            rendite: "Hohe Gewinnchancen, aber erhebliche Verluste möglich.",
            sicherheit: "Hohes Risiko, keine klassische Einlagensicherung.",
            liquiditaet: "Oft rund um die Uhr handelbar.",
            dauer: "Starke Schwankungen auch langfristig möglich."
        },

        risiko: [
            "Totalverlust möglich.",
            "Risiken durch Handelsplattformen und Verwahrung.",
            "Betrug und regulatorische Änderungen möglich."
        ]
    }
};


// =====================================
// EIGNUNG BERECHNEN
// =====================================

function berechneEignung(
    anlage,
    dauerIndex,
    bewertungen,
    notgroschen,
    praferenzen
) {

    const dauerScore = dauerPunkte[anlage][dauerIndex];
    const profil = anlageProfile[anlage];

    let gewichtetePunkte = 0;
    let gesamtGewicht = 0;

    Object.keys(bewertungen).forEach(kriterium => {

        const gewicht = bewertungen[kriterium];

        gewichtetePunkte += profil[kriterium] * gewicht;
        gesamtGewicht += 5 * gewicht;
    });

    const kriteriumsScore = gesamtGewicht > 0
        ? (gewichtetePunkte / gesamtGewicht) * 100
        : 0;

    let score =
        dauerScore * 0.45 +
        kriteriumsScore * 0.45;

    if (notgroschen === "c") {

        const werte = {
            tagesgeld: 20,
            festgeld: -5,
            aktien: -12,
            etfs: -8,
            krypto: -20
        };

        score += werte[anlage] || 0;

    } else if (notgroschen === "b") {

        const werte = {
            tagesgeld: 10,
            festgeld: -2,
            aktien: -5,
            etfs: -4,
            krypto: -10
        };

        score += werte[anlage] || 0;
    }

    const anlageIds = {
        tagesgeld: "a",
        festgeld: "b",
        anleihen: "c",
        aktien: "d",
        etfs: "e",
        krypto: "f"
    };

    if (praferenzen.includes(anlageIds[anlage])) {
        score += 12;
    }

    if (anlage === "krypto" && !praferenzen.includes("f")) {
        score = 0;
    }

    return Math.round(Math.max(0, Math.min(100, score)));
}


// =====================================
// GESAMTERGEBNIS UND VERTEILUNG
// =====================================

function berechneErgebnisse() {

    const dauerIndex = ["a", "b", "c", "d", "e"]
        .indexOf(ausgewaehlteAntworten[2]);

    const bewertungen = ausgewaehlteAntworten[3];
    const notgroschen = ausgewaehlteAntworten[4];
    const praferenzen = ausgewaehlteAntworten[5];

    const eignung = {};

    Object.keys(anlageDaten).forEach(anlage => {

        eignung[anlage] = berechneEignung(
            anlage,
            dauerIndex,
            bewertungen,
            notgroschen,
            praferenzen
        );
    });

    const gesamtPunkte = Object.values(eignung)
        .reduce((summe, punkte) => summe + punkte, 0);

    const verteilung = {};

    Object.keys(eignung).forEach(anlage => {

        verteilung[anlage] = gesamtPunkte > 0
            ? eignung[anlage] / gesamtPunkte * 100
            : 0;
    });

    // Krypto auf maximal 5 % begrenzen

    if (verteilung.krypto > 5) {

        const ueberschuss = verteilung.krypto - 5;
        verteilung.krypto = 5;

        const andereAnlagen = Object.keys(verteilung)
            .filter(anlage =>
                anlage !== "krypto" && verteilung[anlage] > 0
            );

        const andereSumme = andereAnlagen.reduce(
            (summe, anlage) => summe + verteilung[anlage],
            0
        );

        andereAnlagen.forEach(anlage => {

            verteilung[anlage] +=
                ueberschuss *
                (verteilung[anlage] / andereSumme);
        });
    }

    // Mindestanteil für Tagesgeld bei fehlendem Notgroschen

    let mindestTagesgeld = 0;

    if (notgroschen === "c") {
        mindestTagesgeld = 30;
    } else if (notgroschen === "b") {
        mindestTagesgeld = 15;
    }

    if (
        mindestTagesgeld > 0 &&
        verteilung.tagesgeld < mindestTagesgeld
    ) {

        const bisherTagesgeld = verteilung.tagesgeld;
        const rest = 100 - bisherTagesgeld;
        const neueRestVerteilung = 100 - mindestTagesgeld;

        verteilung.tagesgeld = mindestTagesgeld;

        Object.keys(verteilung).forEach(anlage => {

            if (anlage === "tagesgeld") return;

            verteilung[anlage] = rest > 0
                ? verteilung[anlage] / rest * neueRestVerteilung
                : 0;
        });
    }

    // Runden und Rundungsdifferenz ausgleichen

    const gerundet = {};

    Object.keys(verteilung).forEach(anlage => {
        gerundet[anlage] =
            Math.round(verteilung[anlage] * 10) / 10;
    });

    const summe = Object.values(gerundet)
        .reduce((a, b) => a + b, 0);

    const groessteAnlage = Object.keys(gerundet).reduce(
        (a, b) => gerundet[a] >= gerundet[b] ? a : b
    );

    gerundet[groessteAnlage] =
        Math.round(
            (gerundet[groessteAnlage] + 100 - summe) * 10
        ) / 10;

    return {
        eignung,
        verteilung: gerundet
    };
}


// =====================================
// HÖCHSTEN ANLAGEANTEIL ERMITTELN
// =====================================

function findeHoechsteAnlage(verteilung) {

    return Object.keys(verteilung).reduce((besteAnlage, anlage) => {

        return verteilung[anlage] > verteilung[besteAnlage]
            ? anlage
            : besteAnlage;

    });
}


// =====================================
// DIAGRAMM ERSTELLEN
// =====================================

function rendereDiagramm(verteilung) {

    const diagramm = document.getElementById("kreisdiagramm");

    diagramm.innerHTML = `
        <circle cx="100" cy="100" r="72"
                fill="none"
                stroke="#eeeeee"
                stroke-width="30">
        </circle>
    `;

    const umfang = 2 * Math.PI * 72;
    let offset = 0;

    Object.keys(anlageDaten).forEach(anlage => {

        const anteil = verteilung[anlage];

        if (anteil <= 0) return;

        const laenge = umfang * anteil / 100;

        const segment = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle"
        );

        segment.setAttribute("cx", "100");
        segment.setAttribute("cy", "100");
        segment.setAttribute("r", "72");
        segment.setAttribute("class", "diagramm-segment");
        segment.setAttribute("stroke", anlageDaten[anlage].farbe);

        segment.setAttribute(
            "stroke-dasharray",
            `${laenge} ${umfang - laenge}`
        );

        segment.setAttribute("stroke-dashoffset", -offset);
        segment.setAttribute("data-anlage", anlage);
        segment.setAttribute("tabindex", "0");

        segment.setAttribute(
            "aria-label",
            `${anlageDaten[anlage].name}: ${prozent(anteil)}`
        );

        segment.addEventListener("click", () => {
            oeffneDetail(anlage);
        });

        segment.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                oeffneDetail(anlage);
            }
        });

        diagramm.appendChild(segment);

        offset += laenge;
    });
}


// =====================================
// DIAGRAMM-LEGENDE
// =====================================

function rendereLegende(verteilung) {

    const legende = document.getElementById("diagramm-legende");

    legende.innerHTML = "";

    Object.keys(anlageDaten)
        .sort((a, b) => verteilung[b] - verteilung[a])
        .forEach(anlage => {

            const daten = anlageDaten[anlage];

            const button = document.createElement("button");
            button.className = "legenden-eintrag";
            button.type = "button";
            button.dataset.anlage = anlage;

            const farbe = document.createElement("span");
            farbe.className = "legenden-farbe";
            farbe.style.background = daten.farbe;

            const name = document.createElement("span");
            name.textContent = daten.name;

            const werte = document.createElement("span");
            werte.className = "legenden-werte";

            const prozentWert = document.createElement("span");
            prozentWert.className = "legenden-prozent";
            prozentWert.textContent = prozent(verteilung[anlage]);

            const betragWert = document.createElement("span");
            betragWert.className = "legenden-betrag";
            betragWert.textContent = euro(
                aktuellerBetrag * verteilung[anlage] / 100
            );

            werte.appendChild(prozentWert);
            werte.appendChild(betragWert);

            button.appendChild(farbe);
            button.appendChild(name);
            button.appendChild(werte);

            button.addEventListener("click", () => {
                oeffneDetail(anlage);
            });

            legende.appendChild(button);
        });
}


// =====================================
// BEGRÜNDUNG DER EIGNUNG
// =====================================

function erstelleEignungsBegruendung(anlage) {

    const dauerNamen = [
        "Unter 1 Jahr",
        "1–3 Jahre",
        "3–5 Jahre",
        "5–10 Jahre",
        "Über 10 Jahre"
    ];

    const dauerIndex = ["a", "b", "c", "d", "e"]
        .indexOf(ausgewaehlteAntworten[2]);

    const bewertungen = ausgewaehlteAntworten[3];
    const notgroschen = ausgewaehlteAntworten[4];
    const praferenzen = ausgewaehlteAntworten[5] || [];

    const profil = anlageProfile[anlage];
    const dauerScore = dauerPunkte[anlage][dauerIndex];

    const kriteriumNamen = {
        rendite: "Rendite",
        sicherheit: "Sicherheit",
        liquiditaet: "Liquidität"
    };

    const container = document.createElement("div");
    container.className = "begruendung-inhalt";

    // Tabelle erstellen

    const wrapper = document.createElement("div");
    wrapper.className = "begruendung-tabelle-wrapper";

    const tabelle = document.createElement("table");
    tabelle.className = "begruendung-tabelle";

    // Tabellenkopf

    const thead = document.createElement("thead");
    const kopfzeile = document.createElement("tr");

    const kopftexte = [
        "Kriterium",
        "Ihre Angabe",
        "Anlageprofil"
    ];

    kopftexte.forEach(text => {

        const th = document.createElement("th");
        th.textContent = text;
        kopfzeile.appendChild(th);
    });

    thead.appendChild(kopfzeile);
    tabelle.appendChild(thead);

    // Tabelleninhalt

    const tbody = document.createElement("tbody");

    const zeilen = [
        {
            kriterium: "Anlagedauer",
            angabe: dauerNamen[dauerIndex],
            profil: `${dauerScore} / 100`
        },
        {
            kriterium: "Rendite",
            angabe: `${bewertungen.rendite} / 5`,
            profil: `${profil.rendite} / 5`
        },
        {
            kriterium: "Sicherheit",
            angabe: `${bewertungen.sicherheit} / 5`,
            profil: `${profil.sicherheit} / 5`
        },
        {
            kriterium: "Liquidität",
            angabe: `${bewertungen.liquiditaet} / 5`,
            profil: `${profil.liquiditaet} / 5`
        }
    ];

    zeilen.forEach(zeile => {

        const tr = document.createElement("tr");

        const kriteriumZelle = document.createElement("td");
        kriteriumZelle.textContent = zeile.kriterium;

        const angabeZelle = document.createElement("td");
        angabeZelle.textContent = zeile.angabe;

        const profilZelle = document.createElement("td");
        profilZelle.textContent = zeile.profil;

        tr.appendChild(kriteriumZelle);
        tr.appendChild(angabeZelle);
        tr.appendChild(profilZelle);

        tbody.appendChild(tr);
    });

    tabelle.appendChild(tbody);
    wrapper.appendChild(tabelle);
    container.appendChild(wrapper);

    // Zusätzliche Einflussfaktoren

    const zusatz = document.createElement("div");
    zusatz.className = "begruendung-zusatz";

    // Notgroschen

    const notgroschenText = document.createElement("p");

    const notgroschenTitel = document.createElement("strong");
    notgroschenTitel.textContent = "Notgroschen: ";

    let notgroschenAngabe = "";

    if (notgroschen === "c") {

        notgroschenAngabe =
            "Sie besitzen noch keinen Notgroschen. Dies erhöht den Bedarf an flexibel verfügbarem Tagesgeld.";

    } else if (notgroschen === "b") {

        notgroschenAngabe =
            "Sie besitzen teilweise einen Notgroschen. Dies wird bei der Bewertung berücksichtigt.";

    } else {

        notgroschenAngabe =
            "Sie besitzen bereits einen Notgroschen.";
    }

    notgroschenText.appendChild(notgroschenTitel);
    notgroschenText.appendChild(
        document.createTextNode(notgroschenAngabe)
    );

    zusatz.appendChild(notgroschenText);

    // Bevorzugte Anlageform

    const anlageIds = {
        tagesgeld: "a",
        festgeld: "b",
        anleihen: "c",
        aktien: "d",
        etfs: "e",
        krypto: "f"
    };

    const praferenzText = document.createElement("p");

    const praferenzTitel = document.createElement("strong");
    praferenzTitel.textContent = "Anlagepräferenz: ";

    let praferenzAngabe = "";

    if (praferenzen.includes(anlageIds[anlage])) {

        praferenzAngabe =
            "Diese Anlageform wurde von Ihnen ausdrücklich bevorzugt.";

    } else if (praferenzen.includes("g")) {

        praferenzAngabe =
            "Sie haben keine bestimmte Anlageform bevorzugt.";

    } else {

        praferenzAngabe =
            "Diese Anlageform wurde von Ihnen nicht ausdrücklich bevorzugt.";
    }

    praferenzText.appendChild(praferenzTitel);
    praferenzText.appendChild(
        document.createTextNode(praferenzAngabe)
    );

    zusatz.appendChild(praferenzText);

    container.appendChild(zusatz);

    return container;
}


// =====================================
// DETAILANSICHT ÖFFNEN
// =====================================

function oeffneDetail(anlage) {

    const daten = anlageDaten[anlage];
    const eignung = aktuelleEignung[anlage];
    const anteil = aktuelleVerteilung[anlage];

    document.getElementById("detail-titel").textContent =
        daten.name;

    document.getElementById("detail-eignung").textContent =
        eignung + " / 100";

    document.getElementById("detail-beschreibung").textContent =
        daten.beschreibung;

    document.getElementById("diagramm-prozent").textContent =
        prozent(anteil);

    document.getElementById("diagramm-label").textContent =
        daten.name;

    document.getElementById("diagramm-betrag").textContent =
        euro(aktuellerBetrag * anteil / 100);

    // Begründung

    const begruendung =
        document.getElementById("detail-begruendung");

    begruendung.innerHTML = "";
    begruendung.appendChild(
        erstelleEignungsBegruendung(anlage)
    );

    // Eigenschaften

    const eigenschaftenContainer =
        document.getElementById("detail-eigenschaften");

    eigenschaftenContainer.innerHTML = "";

    const labels = {
        rendite: "Rendite",
        sicherheit: "Sicherheit",
        liquiditaet: "Liquidität",
        dauer: "Anlagedauer"
    };

    Object.keys(labels).forEach(key => {

        const element = document.createElement("div");
        element.className = "detail-eigenschaft";

        const titel = document.createElement("strong");
        titel.textContent = labels[key];

        const text = document.createElement("p");
        text.textContent = daten.eigenschaften[key];

        element.appendChild(titel);
        element.appendChild(text);

        eigenschaftenContainer.appendChild(element);
    });

    // Risiken

    const risikoListe =
        document.getElementById("detail-risiko");

    risikoListe.innerHTML = "";

    daten.risiko.forEach(risiko => {

        const li = document.createElement("li");
        li.textContent = risiko;

        risikoListe.appendChild(li);
    });

    // Ausgewählte Anlageform markieren

    document.querySelectorAll(
        ".legenden-eintrag, .diagramm-segment"
    ).forEach(element => {

        element.classList.toggle(
            "ausgewaehlt",
            element.dataset.anlage === anlage
        );

        element.classList.toggle(
            "aktiv",
            element.dataset.anlage === anlage
        );
    });

    document.getElementById("detailbereich")
        .classList.add("sichtbar");
}


// =====================================
// DETAILANSICHT SCHLIESSEN
// =====================================

function schliesseDetail() {

    document.getElementById("diagramm-prozent").textContent = "";
    document.getElementById("diagramm-label").textContent = "";
    document.getElementById("diagramm-betrag").textContent = "";

    document.getElementById("detailbereich")
        .classList.remove("sichtbar");

    document.querySelectorAll(
        ".legenden-eintrag, .diagramm-segment"
    ).forEach(element => {

        element.classList.remove("ausgewaehlt", "aktiv");
    });
}

document.getElementById("detail-schliessen")
    .addEventListener("click", schliesseDetail);


// =====================================
// NOTGROSCHEN-HINWEIS
// =====================================

function zeigeNotgroschenHinweis() {

    const hinweis =
        document.getElementById("notgroschen-hinweis");

    const text =
        document.getElementById("notgroschen-text");

    const antwort = ausgewaehlteAntworten[4];

    if (antwort === "c") {

        hinweis.hidden = false;

        text.textContent =
            "Da Sie angegeben haben, noch keinen Notgroschen zu besitzen, werden mindestens 30 % Ihrer berechneten Geldverteilung für Tagesgeld vorgesehen. Dieser Anteil bleibt flexibel verfügbar und kann als finanzielle Reserve dienen. Als allgemeine Orientierung gelten etwa drei bis sechs Monatsausgaben als Notgroschen.";

    } else if (antwort === "b") {

        hinweis.hidden = false;

        text.textContent =
            "Da Sie angegeben haben, bisher nur teilweise einen Notgroschen zu besitzen, werden mindestens 15 % Ihrer berechneten Geldverteilung für Tagesgeld vorgesehen. So können Sie Ihre finanzielle Reserve weiter aufbauen.";

    } else {

        hinweis.hidden = true;
        text.textContent = "";
    }
}


// =====================================
// ERGEBNISSE ANZEIGEN
// =====================================

function zeigeErgebnisse() {

    const ergebnis = berechneErgebnisse();

    aktuelleEignung = ergebnis.eignung;
    aktuelleVerteilung = ergebnis.verteilung;

    const investition = ausgewaehlteAntworten[1];

    aktuellerBetrag = Number(investition.betrag);
    investitionsArt = investition.art;

    quizElement.style.display = "none";
    ergebnisseElement.hidden = false;

    bildschirmElement.classList.add("ergebnis-modus");

    rendereDiagramm(aktuelleVerteilung);
    rendereLegende(aktuelleVerteilung);

    zeigeNotgroschenHinweis();

    // Detailansicht zurücksetzen

    schliesseDetail();

    // Anlageform mit dem höchsten Prozentanteil automatisch auswählen

    const hoechsteAnlage =
        findeHoechsteAnlage(aktuelleVerteilung);

    oeffneDetail(hoechsteAnlage);
}


// =====================================
// ANTWORTEN PRÜFEN
// =====================================

function antwortIstVollstaendig() {

    const antwort = ausgewaehlteAntworten[aktuelleFrage];

    if (antwort === undefined || antwort === null) {
        zeigeFehler("Bitte wählen Sie zuerst eine Antwort aus.");
        return false;
    }

    const typ = questions[aktuelleFrage].type;

    if (typ === "investment") {

        const betrag = Number(antwort.betrag);

        if (!antwort.art) {
            zeigeFehler(
                "Bitte wählen Sie einmalig oder monatlich aus."
            );
            return false;
        }

        if (
            !antwort.betrag ||
            !Number.isFinite(betrag) ||
            betrag <= 0
        ) {
            zeigeFehler(
                "Bitte geben Sie einen gültigen Betrag größer als 0 € ein."
            );
            return false;
        }

        return true;
    }

    if (typ === "multiple") {

        if (antwort.length === 0) {
            zeigeFehler("Bitte wählen Sie mindestens eine Antwort aus.");
            return false;
        }

        return true;
    }

    if (typ === "bewertung") {

        if (
            antwort.rendite === undefined ||
            antwort.sicherheit === undefined ||
            antwort.liquiditaet === undefined
        ) {
            zeigeFehler(
                "Bitte bewerten Sie alle drei Eigenschaften."
            );
            return false;
        }

        return true;
    }

    return true;
}


// =====================================
// WEITER-BUTTON
// =====================================

weiterButton.addEventListener("click", () => {

    if (!antwortIstVollstaendig()) {
        return;
    }

    versteckeFehler();

    aktuelleFrage++;

    if (aktuelleFrage < questions.length) {

        zeigeFrage();

    } else {

        zeigeErgebnisse();
    }
});


// =====================================
// ZURÜCK-BUTTON
// =====================================

zurueckButton.addEventListener("click", () => {

    if (aktuelleFrage > 0) {

        aktuelleFrage--;
        zeigeFrage();
    }
});


// =====================================
// QUIZ NEU STARTEN
// =====================================

document.getElementById("neustart-btn")
    .addEventListener("click", () => {

        aktuelleFrage = 0;
        ausgewaehlteAntworten = [];

        aktuelleVerteilung = {};
        aktuelleEignung = {};
        aktuellerBetrag = 0;
        investitionsArt = "einmalig";

        ergebnisseElement.hidden = true;
        quizElement.style.display = "block";

        bildschirmElement.classList.remove("ergebnis-modus");

        schliesseDetail();

        zeigeFrage();
    });


// =====================================
// ERSTE FRAGE ANZEIGEN
// =====================================

zeigeFrage();