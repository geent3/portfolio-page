(() => {
  'use strict';
  const modell = PortfolioModell;
  const diagramme = PortfolioDiagramme;
  const { chf, kompakt, zahl, prozent } = PortfolioFormat;
  const feld = id => document.getElementById(id);
  const text = (id, wert) => { feld(id).textContent = wert; };

  const filter = { ...modell.standard };
  let bericht;
  let kumuliert = false;
  let seite = 1;

  function element(tag, inhalt, klasse) {
    const knoten = document.createElement(tag);
    if (klasse) knoten.className = klasse;
    if (inhalt !== undefined) knoten.textContent = inhalt;
    return knoten;
  }

  function auswahlErgaenzen(id, optionen) {
    for (const [wert, bezeichnung] of Object.entries(optionen)) {
      const option = element('option', bezeichnung);
      option.value = wert;
      feld(id).append(option);
    }
  }

  function kennzahlen() {
    const k = bericht.gesamt;
    const bereiche = bericht.bereichswerte.filter(d => d.anzahl).length;
    text('k-anzahl', k.anzahl);
    text('k-bereiche', bereiche === 1 ? '1 Bereich' : bereiche + ' Bereiche');
    text('k-budget', kompakt(k.budget));
    text('k-jahr', 'CHF · ' + filter.jahr);
    text('k-ytd', kompakt(k.ytd));
    text('k-ytg', kompakt(k.ytg));
    text('k-bis', 'CHF · ' + (filter.monat === 1 ? 'Januar' : 'Jan. bis ' + modell.monate[filter.monat - 1]));
    const rest = filter.monat === 12 ? 'Jahresende' : 'ab ' + modell.monate[filter.monat];
    text('k-ab', 'CHF · ' + rest);
    text('k-auslastung', prozent(k.auslastung));
    text('k-stunden', zahl(k.stunden) + ' von ' + zahl(k.kapazitaet) + ' h');
  }

  function statusText(status) {
    const anzeige = element('span', undefined, 'status-text');
    const punkt = element('i', undefined, 'punkt ' + status);
    punkt.setAttribute('aria-hidden', 'true');
    anzeige.append(punkt, document.createTextNode(modell.status[status]));
    return anzeige;
  }

  function details(p) {
    const datum = modell.monatsende(filter.jahr, filter.monat) + ' ' + filter.jahr;
    text('detail-id', p.id + ' · ' + datum);
    text('detail-name', p.name);
    text('detail-bereich', modell.bereiche[p.bereich]);
    text('detail-ziel', p.ziel);

    const liste = feld('detail-daten');
    liste.replaceChildren();
    const details = [
      ['Projektstatus', statusText(p.status)],
      ['Jahresbudget', chf(p.budget) + ' CHF'],
      ['Plankosten YTD', chf(p.ytd) + ' CHF'],
      ['Plankosten YTG', chf(p.ytg) + ' CHF'],
      ['Stunden im Jahr', zahl(p.stunden) + ' von ' + zahl(p.kapazitaet)],
      ['Auslastung', prozent(p.auslastung)]
    ];
    for (const [label, wert] of details) {
      const inhalt = element('dd');
      inhalt.append(typeof wert === 'string' ? document.createTextNode(wert) : wert);
      liste.append(element('dt', label), inhalt);
    }
    feld('details').showModal();
  }

  function projektzeile(p) {
    const zeile = element('tr');
    const kopf = element('th');
    kopf.scope = 'row';
    const link = element('button', p.name, 'projekt');
    link.type = 'button';
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', () => details(p));
    kopf.append(link, element('span', p.id, 'kennung'));
    const bereich = element('td', modell.bereiche[p.bereich], 'bereich');
    const status = element('td', undefined, 'zustand');
    status.append(statusText(p.status));
    zeile.append(kopf, bereich, status);
    const werte = [
      ['Budget (CHF)', chf(p.budget)], ['YTD (CHF)', chf(p.ytd)],
      ['YTG (CHF)', chf(p.ytg)], ['Auslastung', prozent(p.auslastung)]
    ];
    for (const [label, wert] of werte) {
      const zelle = element('td', undefined, 'zahl');
      const mobil = element('span', label, 'mobil-label');
      mobil.setAttribute('aria-hidden', 'true');
      zelle.append(mobil, document.createTextNode(wert));
      zeile.append(zelle);
    }
    return zeile;
  }

  // Die Suche betrifft nur die Tabelle. Die vier Filter steuern den ganzen Bericht.
  function tabelle(nummer) {
    const ergebnis = modell.tabellenseite(bericht.projekte, feld('suche').value, feld('sortierung').value, nummer);
    seite = ergebnis.nummer;
    feld('zeilen').replaceChildren(...ergebnis.zeilen.map(projektzeile));
    feld('tabelle').hidden = !ergebnis.anzahl;
    feld('kein-treffer').hidden = ergebnis.anzahl > 0;
    feld('vorher').disabled = seite === 1;
    feld('weiter').disabled = seite === ergebnis.seiten;
    const ende = ergebnis.start + ergebnis.zeilen.length;
    const anzeige = ergebnis.anzahl
      ? (ergebnis.start + 1) + '–' + ende + ' von ' + ergebnis.anzahl
      : '0 Treffer';
    text('treffer', anzeige);
  }

  function aktualisieren() {
    for (const [id, wert] of Object.entries(filter)) feld(id).value = String(wert);
    bericht = modell.auswerten(PortfolioDaten, filter);
    kennzahlen();
    diagramme.zeichnen(bericht, filter, kumuliert);
    tabelle(1);
  }

  function umschalten(aktiv) {
    kumuliert = aktiv;
    feld('monatlich').setAttribute('aria-pressed', String(!aktiv));
    feld('kumuliert').setAttribute('aria-pressed', String(aktiv));
    diagramme.kosten(bericht.verlauf, filter.monat, aktiv);
  }

  function filtern(id, wert) {
    const umschaltbar = id === 'bereich' || id === 'status';
    filter[id] = umschaltbar && filter[id] === wert ? '' : wert;
    aktualisieren();
  }

  function zuruecksetzen() {
    Object.assign(filter, modell.standard);
    stichtage();
    feld('suche').value = '';
    feld('sortierung').value = 'budget';
    kumuliert = false;
    feld('monatlich').setAttribute('aria-pressed', 'true');
    feld('kumuliert').setAttribute('aria-pressed', 'false');
    aktualisieren();
  }

  function blaettern(richtung) {
    tabelle(seite + richtung);
    const ersteZeile = feld('zeilen').querySelector('button');
    if (ersteZeile) {
      ersteZeile.focus({ preventScroll: true });
      feld('projektliste').scrollIntoView({ block: 'start' });
    }
  }

  function stichtage() {
    feld('monat').replaceChildren();
    const tage = modell.monate.map((_, i) => [i + 1, modell.monatsende(filter.jahr, i + 1)]);
    auswahlErgaenzen('monat', Object.fromEntries(tage));
  }

  auswahlErgaenzen('bereich', modell.bereiche);
  auswahlErgaenzen('status', modell.status);
  for (const id of Object.keys(filter)) {
    feld(id).addEventListener('change', () => {
      const wert = feld(id).value;
      filter[id] = id === 'monat' || id === 'jahr' ? Number(wert) : wert;
      if (id === 'jahr') stichtage();
      aktualisieren();
    });
  }
  feld('reset').addEventListener('click', zuruecksetzen);
  feld('monatlich').addEventListener('click', () => umschalten(false));
  feld('kumuliert').addEventListener('click', () => umschalten(true));
  feld('suche').addEventListener('input', () => tabelle(1));
  feld('sortierung').addEventListener('change', () => tabelle(1));
  feld('vorher').addEventListener('click', () => blaettern(-1));
  feld('weiter').addEventListener('click', () => blaettern(1));
  feld('suche-leeren').addEventListener('click', () => {
    feld('suche').value = '';
    tabelle(1);
    feld('suche').focus();
  });
  feld('schliessen').addEventListener('click', () => feld('details').close());
  diagramme.einrichten({
    monat: wert => filtern('monat', wert),
    bereich: wert => filtern('bereich', wert),
    status: wert => filtern('status', wert)
  });
  zuruecksetzen();
  feld('ladehinweis').hidden = true;
  feld('arbeitsbereich').hidden = false;
})();
