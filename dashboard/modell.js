// Datenaufbereitung ohne DOM-Zugriffe. Geldbeträge bleiben bis zur Anzeige in Tsd. CHF.
const PortfolioModell = (() => {
  const bereiche = {
    flotte: 'Fahrzeug- und Flottenmanagement',
    technik: 'Bahntechnik Center',
    logistik: 'Logistik'
  };
  const status = { plan: 'Im Plan', beobachten: 'Beobachten', kritisch: 'Kritisch' };
  const monate = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
  const standard = Object.freeze({ jahr: 2026, monat: 8, bereich: '', status: '' });
  const summe = werte => werte.reduce((gesamt, wert) => gesamt + wert, 0);
  const auslastung = (stunden, kapazitaet) => kapazitaet ? stunden / kapazitaet : null;

  function monatsende(jahr, monat) {
    const letzterTag = new Date(jahr, monat, 0).getDate();
    return letzterTag + '. ' + monate[monat - 1];
  }

  // Die Monatsnummer ist einsbasiert. YTD umfasst den Stichtagsmonat vollständig.
  function jahreswerte(projekt, jahr, monat) {
    const { kosten, stunden, kapazitaet, status } = projekt.jahre[jahr];
    const budget = summe(kosten);
    const ytd = summe(kosten.slice(0, monat));
    return {
      id: projekt.id, name: projekt.name, ziel: projekt.ziel, bereich: projekt.bereich,
      status, kosten, budget, ytd, ytg: budget - ytd,
      stunden, kapazitaet, auslastung: auslastung(stunden, kapazitaet)
    };
  }

  function verdichten(projekte) {
    const summiere = feld => summe(projekte.map(p => p[feld]));
    const stunden = summiere('stunden');
    const kapazitaet = summiere('kapazitaet');
    return {
      anzahl: projekte.length,
      budget: summiere('budget'), ytd: summiere('ytd'), ytg: summiere('ytg'),
      stunden, kapazitaet, auslastung: auslastung(stunden, kapazitaet)
    };
  }

  function auswerten(daten, filter) {
    const projekte = daten
      .filter(p => p.jahre[filter.jahr] && (!filter.bereich || p.bereich === filter.bereich))
      .map(p => jahreswerte(p, filter.jahr, filter.monat))
      .filter(p => !filter.status || p.status === filter.status);
    const bereichswerte = Object.keys(bereiche).map(id => ({
      id, name: bereiche[id], ...verdichten(projekte.filter(p => p.bereich === id))
    }));
    const verteilung = Object.keys(status).map(id => ({
      id, name: status[id], anzahl: projekte.filter(p => p.status === id).length
    }));
    let kumuliert = 0;
    const verlauf = monate.map((name, index) => {
      const betrag = summe(projekte.map(p => p.kosten[index]));
      kumuliert += betrag;
      return { monat: index + 1, name, betrag, kumuliert };
    });
    return { projekte, gesamt: verdichten(projekte), bereichswerte, verteilung, verlauf };
  }

  const vergleich = new Intl.Collator('de-CH');
  const prioritaet = { kritisch: 0, beobachten: 1, plan: 2 };
  const sortierungen = {
    budget: (a, b) => b.budget - a.budget,
    name: (a, b) => vergleich.compare(a.name, b.name),
    status: (a, b) => prioritaet[a.status] - prioritaet[b.status] || b.budget - a.budget,
    auslastung: (a, b) => b.auslastung - a.auslastung
  };

  function tabellenseite(projekte, suche, sortierung, seite, groesse = 6) {
    const begriff = suche.trim().toLowerCase();
    const treffer = projekte.filter(p =>
      [p.id, p.name, bereiche[p.bereich]].some(text => text.toLowerCase().includes(begriff))
    );
    treffer.sort(sortierungen[sortierung] || sortierungen.budget);
    const seiten = Math.max(1, Math.ceil(treffer.length / groesse));
    const nummer = Math.min(Math.max(1, seite), seiten);
    const start = (nummer - 1) * groesse;
    return {
      nummer, seiten, anzahl: treffer.length, start,
      zeilen: treffer.slice(start, start + groesse)
    };
  }

  return { bereiche, status, monate, standard, monatsende, auswerten, tabellenseite };
})();

// Kompakte Kennzahlen, exakte Frankenbeträge in Tabelle und Detailansicht.
const PortfolioFormat = (() => {
  const ganz = new Intl.NumberFormat('de-CH');
  const dezimal = stellen => new Intl.NumberFormat('de-DE', {
    maximumFractionDigits: stellen, useGrouping: false
  });
  const millionen = dezimal(3);
  const anteil = dezimal(1);
  const zahl = wert => ganz.format(wert);
  const chf = betrag => zahl(betrag * 1000);
  const kompakt = betrag => betrag >= 1000
    ? millionen.format(betrag / 1000) + ' Mio.'
    : chf(betrag);
  const prozent = wert => wert === null ? '–' : anteil.format(wert * 100) + ' %';
  return { zahl, chf, kompakt, prozent };
})();
