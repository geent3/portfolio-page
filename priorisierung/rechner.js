(() => {
  'use strict';

  const modell = Priorisierungsmodell;
  const feld = id => document.getElementById(id);
  const projektwahl = Array.from(document.querySelectorAll('input[name="projekt"]'));
  const dialog = feld('gewichtsdialog');
  const punktformat = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 4
  });
  const prozentformat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
  const punktzahl = zahl => punktformat.format(zahl);
  const prozent = zahl => prozentformat.format(zahl) + ' %';
  let werte = modell.startwerte();
  let auswahl = 0;

  function erstelleElement(tag, klasse, text) {
    const element = document.createElement(tag);
    if (klasse) element.className = klasse;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function erstelleKriterium(kriterium, index) {
    const zeile = erstelleElement('div', 'kriterium');
    const beschriftung = erstelleElement('div', 'beschriftung');
    const name = erstelleElement('strong', '', kriterium.name);
    name.id = 'name-' + index;
    const gewicht = erstelleElement('span', 'anteil');
    gewicht.id = 'anteil-' + index;
    const frage = erstelleElement('p', 'frage', kriterium.frage);
    frage.id = 'frage-' + index;
    beschriftung.append(name, gewicht, frage);

    const skala = erstelleElement('div', 'punktwahl');
    skala.setAttribute('role', 'radiogroup');
    skala.setAttribute('aria-labelledby', name.id);
    skala.setAttribute('aria-describedby', [frage.id, gewicht.id, 'skalenhinweis'].join(' '));
    const radios = [];
    for (let punkt = 1; punkt <= 5; punkt++) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'kriterium-' + index;
      radio.value = String(punkt);
      radio.addEventListener('change', () => {
        werte.bewertungen[auswahl][index] = punkt;
        aktualisiereErgebnis();
      });
      label.append(radio, erstelleElement('span', '', punkt));
      skala.append(label);
      radios.push(radio);
    }
    zeile.append(beschriftung, skala);
    feld('kriterien').append(zeile);
    return { radios, gewicht };
  }

  function erstelleGewichtsfeld(kriterium, index) {
    const label = erstelleElement('label', 'gewichtszeile');
    const eingabe = document.createElement('input');
    eingabe.type = 'text';
    eingabe.inputMode = 'decimal';
    eingabe.autocomplete = 'off';
    eingabe.name = 'gewicht-' + index;
    eingabe.setAttribute('aria-describedby', 'summenhinweis');
    eingabe.addEventListener('input', pruefeGewichte);
    label.append(erstelleElement('span', '', kriterium.name), eingabe, erstelleElement('span', '', '%'));
    feld('gewichtsfelder').append(label);
    return eingabe;
  }

  function erstelleRangzeile() {
    const zeile = erstelleElement('li', 'rangzeile');
    const platz = erstelleElement('span', 'platz');
    const titel = erstelleElement('span', 'rangname');
    const wert = erstelleElement('strong', 'rangwert');
    const balken = document.createElement('meter');
    balken.min = 0;
    balken.max = 5;
    // Die exakte Punktzahl steht bereits neben dem Namen.
    balken.setAttribute('aria-hidden', 'true');
    zeile.append(platz, titel, wert, balken);
    feld('rangkarten').append(zeile);
    return { zeile, platz, titel, wert, balken };
  }

  const kriterienzeilen = modell.kriterien.map(erstelleKriterium);
  const gewichtsfelder = modell.kriterien.map(erstelleGewichtsfeld);
  const rangzeilen = modell.vorhaben.map(erstelleRangzeile);

  function zeigeRangliste(liste) {
    liste.forEach((projekt, index) => {
      const zeile = rangzeilen[index];
      zeile.zeile.dataset.rang = projekt.rang;
      zeile.platz.textContent = projekt.rang + '.';
      zeile.titel.textContent = projekt.name;
      zeile.wert.textContent = punktzahl(projekt.gesamt);
      zeile.balken.value = projekt.gesamt;
    });
    const vorsprung = feld('vorsprung');
    const differenz = liste[0].gesamt - liste[1].gesamt;
    if (liste[2].rang === 1) {
      vorsprung.textContent = 'Alle drei Vorhaben teilen sich den ersten Rang.';
    } else if (liste[1].rang === 1) {
      vorsprung.textContent = 'Zwei Vorhaben teilen sich den ersten Rang.';
    } else {
      const einheit = differenz === 1 ? ' Punkt' : ' Punkte';
      vorsprung.textContent = punktzahl(differenz) + einheit + ' Vorsprung auf Rang 2.';
    }
  }

  function zeigeRechenweg(projekt) {
    feld('rechnungstitel').textContent = 'Berechnung für ' + projekt.name;
    const zeilen = modell.kriterien.map((kriterium, i) => {
      const zeile = document.createElement('tr');
      const titel = erstelleElement('th', '', kriterium.name);
      titel.scope = 'row';
      const formel = werte.bewertungen[auswahl][i] + ' × ' + prozent(werte.gewichte[i]);
      zeile.append(titel, erstelleElement('td', '', formel), erstelleElement('td', '', punktzahl(projekt.beitraege[i])));
      return zeile;
    });
    feld('rechnung').replaceChildren(...zeilen);
    feld('rechnungssumme').textContent = punktzahl(projekt.gesamt);
  }

  function aktualisiereErgebnis() {
    const liste = modell.rangliste(werte.bewertungen, werte.gewichte);
    const projekt = liste.find(eintrag => eintrag.index === auswahl);
    feld('gesamtwert').textContent = punktzahl(projekt.gesamt);
    zeigeRangliste(liste);
    zeigeRechenweg(projekt);
    feld('rueckmeldung').textContent = projekt.name + ', ' + punktzahl(projekt.gesamt)
      + ' von 5 Punkten, Rang ' + projekt.rang + ' von ' + liste.length + '.';
  }

  function zeigeVorhaben() {
    const projekt = modell.vorhaben[auswahl];
    feld('projektname').textContent = projekt.name;
    feld('bereich').textContent = projekt.bereich;
    feld('beschreibung').textContent = projekt.beschreibung;
    projektwahl[auswahl].checked = true;
    kriterienzeilen.forEach(({ radios, gewicht }, i) => {
      const punkte = werte.bewertungen[auswahl][i];
      radios[punkte - 1].checked = true;
      gewicht.textContent = prozent(werte.gewichte[i]);
    });
    const beispiel = modell.kriterien.every((kriterium, i) => kriterium.gewicht === werte.gewichte[i]);
    feld('gewichtungsart').textContent = beispiel
      ? 'Die Prozentwerte sind Beispiele. Ändere die Gewichte, um ihren Einfluss auf die Rangfolge zu sehen.'
      : 'Deine eigenen Gewichte gelten für alle drei Vorhaben. Mit «Beispiel zurücksetzen» stellst du die Ausgangswerte wieder her.';
    aktualisiereErgebnis();
  }

  function pruefeGewichte() {
    const vorschlag = gewichtsfelder.map(eingabe => {
      const wert = modell.prozentLesen(eingabe.value);
      eingabe.setAttribute('aria-invalid', String(wert === null));
      return wert;
    });
    const status = feld('summenhinweis');
    const vollstaendig = !vorschlag.includes(null);
    const summe = vollstaendig ? modell.gewichtssumme(vorschlag) : null;
    if (!vollstaendig) {
      status.textContent = 'Gib pro Feld 0 bis 100 mit höchstens zwei Nachkommastellen ein.';
    } else if (summe < 100) {
      status.textContent = 'Summe ' + prozent(summe) + ' · Noch ' + prozent(100 - summe) + ' zu verteilen.';
    } else if (summe > 100) {
      status.textContent = 'Summe ' + prozent(summe) + ' · Reduziere die Gewichte um ' + prozent(summe - 100) + '.';
    } else {
      status.textContent = 'Summe 100 % · Alle Gewichte sind verteilt.';
    }
    status.dataset.gueltig = String(summe === 100);
    feld('speichern').disabled = summe !== 100;
    return summe === 100 ? vorschlag : null;
  }

  projektwahl.forEach(radio => {
    radio.addEventListener('change', () => {
      auswahl = Number(radio.value);
      zeigeVorhaben();
    });
  });

  feld('gewichte-oeffnen').addEventListener('click', () => {
    gewichtsfelder.forEach((eingabe, i) => {
      eingabe.value = prozentformat.format(werte.gewichte[i]);
    });
    pruefeGewichte();
    dialog.showModal();
  });
  feld('schliessen').addEventListener('click', () => dialog.close());
  feld('abbrechen').addEventListener('click', () => dialog.close());
  feld('gewichtsformular').addEventListener('submit', event => {
    event.preventDefault();
    const vorschlag = pruefeGewichte();
    if (!vorschlag) return;
    werte.gewichte = vorschlag;
    dialog.close();
    zeigeVorhaben();
  });
  feld('zuruecksetzen').addEventListener('click', () => {
    werte = modell.startwerte();
    auswahl = 0;
    zeigeVorhaben();
    feld('rueckmeldung').textContent = 'Beispiel zurückgesetzt. ' + feld('rueckmeldung').textContent;
  });

  zeigeVorhaben();
  feld('ladehinweis').hidden = true;
  feld('arbeitsbereich').hidden = false;
})();
