// Die Reihenfolge der fünf Kriterien gilt auch für die Punkte der Vorhaben.
// Sämtliche Gewichte und Projektbewertungen sind frei gewählte Beispielwerte.
const Priorisierungsmodell = (() => {
  'use strict';

  const kriterien = [
    {
      name: 'Betriebliche Auswirkungen',
      frage: 'Wie stark leidet der Betrieb, wenn das Vorhaben ausbleibt?',
      gewicht: 30
    },
    {
      name: 'Wirtschaftlichkeit',
      frage: 'Wie gross ist der erwartete Nutzen im Verhältnis zu den Kosten?',
      gewicht: 20
    },
    {
      name: 'Sicherheitsrelevanz',
      frage: 'Wie stark trägt das Vorhaben zur Sicherheit bei?',
      gewicht: 25
    },
    {
      name: 'Regulatorische Verbindlichkeit',
      frage: 'Wie verbindlich schreiben Gesetze oder Normen die Umsetzung vor?',
      gewicht: 15
    },
    {
      name: 'Strategischer Beitrag',
      frage: 'Wie stark unterstützt das Vorhaben die langfristigen Ziele?',
      gewicht: 10
    }
  ];

  const vorhaben = [
    {
      name: 'Fahrzeugdiagnose',
      bereich: 'Fahrzeug- und Flottenmanagement',
      beschreibung: 'Sensoren melden Verschleiss an Unterhaltsfahrzeugen frühzeitig. So kann die Werkstatt Reparaturen planen, bevor ein Fahrzeug ausfällt.',
      punkte: [5, 4, 4, 3, 4]
    },
    {
      name: 'Prüfstand erneuern',
      bereich: 'Bahntechnik Center',
      beschreibung: 'Ein neuer Prüfstand für Bahnbauteile ersetzt ein störungsanfälliges Gerät. Er dokumentiert jede Prüfung für die vorgeschriebenen Nachweise.',
      punkte: [4, 3, 5, 4, 3]
    },
    {
      name: 'Lager digitalisieren',
      bereich: 'Logistik',
      beschreibung: 'Das Lagerteam erfasst Wareneingänge und Entnahmen mit Handscannern. So sind die Bestände schneller aktuell und es gibt weniger Fehlbuchungen.',
      punkte: [3, 5, 2, 1, 5]
    }
  ];

  function startwerte() {
    return {
      gewichte: kriterien.map(kriterium => kriterium.gewicht),
      bewertungen: vorhaben.map(projekt => [...projekt.punkte])
    };
  }

  function prozentLesen(eingabe) {
    const wert = eingabe.trim().replace(',', '.');
    if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(wert)) return null;
    const zahl = Number(wert);
    return zahl <= 100 ? zahl : null;
  }

  // Mit Hundertstel-Prozentpunkten rechnen, damit auch Dezimalgewichte
  // bei gleichen Gesamtergebnissen immer denselben Rang erhalten.
  function gewichtssumme(gewichte) {
    return gewichte.reduce((summe, gewicht) => summe + Math.round(gewicht * 100), 0) / 100;
  }

  function bewerten(punkte, gewichte) {
    const anteile = punkte.map((wert, i) => wert * Math.round(gewichte[i] * 100));
    const summe = anteile.reduce((gesamt, anteil) => gesamt + anteil, 0);
    return {
      beitraege: anteile.map(anteil => anteil / 10_000),
      gesamt: summe / 10_000
    };
  }

  function rangliste(bewertungen, gewichte) {
    const ergebnisse = bewertungen.map((punkte, index) => ({
      index,
      name: vorhaben[index].name,
      ...bewerten(punkte, gewichte)
    }));
    ergebnisse.sort((a, b) => b.gesamt - a.gesamt || a.index - b.index);
    ergebnisse.forEach((eintrag, i) => {
      const vorher = ergebnisse[i - 1];
      eintrag.rang = vorher?.gesamt === eintrag.gesamt ? vorher.rang : i + 1;
    });
    return ergebnisse;
  }

  return { kriterien, vorhaben, startwerte, prozentLesen, gewichtssumme, rangliste };
})();
