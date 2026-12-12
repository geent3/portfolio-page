(() => {
  'use strict';

  const element = id => document.getElementById(id);
  const zeitformat = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const datumformat = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
  const gradformat = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 1 });
  const seitenlaenge = 6;
  const zustand = {
    station: RadarModell.stationen[0], gruppe: 'alle', modus: 'beispiel', seite: 0,
    fahrplan: null, wetter: null
  };
  let laufendeAnfrage;

  function optionenEinfuegen() {
    for (const station of RadarModell.stationen) {
      element('bahnhof').add(new Option(station.name, station.id));
    }
    for (const gruppe of RadarModell.gruppen) {
      element('zugart').add(new Option(gruppe.name, gruppe.id));
    }
    // Auch nach einer Browser-Wiederherstellung stimmen Auswahl und Startansicht überein.
    element('bahnhof').value = zustand.station.id;
    element('zugart').value = zustand.gruppe;
    document.querySelector('input[name="modus"][value="beispiel"]').checked = true;
  }

  function uhrVorbereiten() {
    const svgNS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 60; i++) {
      const strich = document.createElementNS(svgNS, 'line');
      const stundenmarke = i % 5 === 0;
      strich.setAttribute('x1', 50);
      strich.setAttribute('x2', 50);
      strich.setAttribute('y1', 6);
      strich.setAttribute('y2', stundenmarke ? 14 : 9);
      strich.setAttribute('stroke-width', stundenmarke ? 3 : 1);
      strich.setAttribute('transform', 'rotate(' + i * 6 + ' 50 50)');
      element('uhrstriche').append(strich);
    }
  }

  function uhrStellen(zeit) {
    document.querySelector('.bahnhofsuhr').toggleAttribute('hidden', !zeit);
    element('uhrzeiger').toggleAttribute('hidden', !zeit);
    if (!zeit) return;
    const teile = zeitformat.formatToParts(zeit);
    const stunden = Number(teile.find(teil => teil.type === 'hour').value);
    const minuten = Number(teile.find(teil => teil.type === 'minute').value);
    element('stundenzeiger').setAttribute('transform', 'rotate(' + ((stunden % 12) * 30 + minuten / 2) + ' 50 50)');
    element('minutenzeiger').setAttribute('transform', 'rotate(' + minuten * 6 + ' 50 50)');
  }

  function datenstand(quelle, zeit) {
    const beschriftungen = {
      beispiel: 'Beispieldaten', live: 'Live-Daten', gespeichert: 'Gespeicherter Stand',
      alt: 'Abruf fehlgeschlagen · Letzter verfügbarer Stand'
    };
    return beschriftungen[quelle.status] + ' · ' + datumformat.format(zeit) + ', ' + zeitformat.format(zeit) + ' Uhr';
  }

  function elementMitText(tag, klasse, inhalt) {
    const knoten = document.createElement(tag);
    knoten.className = klasse;
    knoten.textContent = inhalt;
    return knoten;
  }

  function abfahrtszeile(fahrt, stand) {
    const zeile = document.createElement('tr');
    const zeit = zeile.insertCell();
    const uhrzeit = elementMitText('time', 'fahrzeit', zeitformat.format(fahrt.zeit));
    uhrzeit.dateTime = new Date(fahrt.zeit).toISOString();
    zeit.append(uhrzeit);
    if (datumformat.format(fahrt.zeit) !== datumformat.format(stand)) {
      zeit.append(elementMitText('small', 'anderer-tag', datumformat.format(fahrt.zeit)));
    }
    const delta = fahrt.abweichung;
    let prognose = 'Planzeit';
    if (delta === 0) prognose = 'Pünktlich';
    if (delta > 0) prognose = '+' + delta + ' Min.';
    if (delta < 0) prognose = Math.abs(delta) + ' Min. früher';
    const hinweis = elementMitText('span', 'prognose', prognose);
    if (delta) hinweis.classList.add('veraendert');
    zeit.append(hinweis);

    const verbindung = document.createElement('div');
    verbindung.className = 'verbindung';
    const linie = elementMitText('span', 'linie', fahrt.linie);
    linie.dataset.gruppe = fahrt.gruppe;
    verbindung.append(linie, document.createTextNode(' '), elementMitText('span', 'ziel', fahrt.ziel));
    zeile.insertCell().append(verbindung);
    const gleis = elementMitText('span', 'gleis', fahrt.gleis ?? '–');
    if (!fahrt.gleis) gleis.setAttribute('aria-label', 'Gleis offen');
    zeile.insertCell().append(gleis);
    return zeile;
  }

  function fahrplanZeigen() {
    const quelle = zustand.fahrplan;
    const station = zustand.station.name;
    element('tafel-titel').textContent = station;
    element('tabellentitel').textContent = 'Abfahrten ab ' + station + ' in Schweizer Ortszeit';
    uhrStellen(quelle.stand);
    const hinweis = element('tafel-hinweis');
    const alle = quelle.daten ?? [];
    const auswahl = alle.filter(fahrt => zustand.gruppe === 'alle' || fahrt.gruppe === zustand.gruppe);
    const von = zustand.seite * seitenlaenge;
    const seite = auswahl.slice(von, von + seitenlaenge);
    const zeilen = seite.map(fahrt => abfahrtszeile(fahrt, quelle.stand));
    element('abfahrten').replaceChildren(...zeilen);
    element('abfahrtstabelle').hidden = !seite.length;
    element('seitenleiste').hidden = !seite.length;
    element('seiteninfo').textContent = seite.length
      ? (von + 1) + '–' + (von + seite.length) + ' von ' + auswahl.length + ' Abfahrten'
      : '';
    element('zurueck').disabled = von === 0;
    element('weiter').disabled = von + seitenlaenge >= auswahl.length;

    hinweis.hidden = Boolean(seite.length);
    hinweis.textContent = '';
    if (quelle.daten === null) {
      const wartet = quelle.status === 'laedt';
      element('tafel-stand').textContent = wartet ? 'Live-Fahrplan wird geladen …' : 'Live-Fahrplan nicht erreichbar';
      hinweis.textContent = wartet ? 'Die Abfahrten werden abgerufen.' : 'Versuche es erneut oder wähle oben die Beispieldaten.';
      element('balkenliste').replaceChildren();
      element('diagramm-hinweis').textContent = wartet ? 'Wartet auf die Abfahrten.' : 'Keine Fahrplandaten für das Diagramm verfügbar.';
      return;
    }

    element('tafel-stand').textContent = datenstand(quelle, quelle.stand);
    if (!auswahl.length) {
      hinweis.textContent = alle.length
        ? 'Für diese Zugart gibt es im aktuellen Ausschnitt keine Abfahrten.'
        : 'Für diesen Bahnhof wurden keine Abfahrten gemeldet.';
    }
    element('diagramm-hinweis').textContent = auswahl.length === 1
      ? '1 Abfahrt in der Auswahl.'
      : auswahl.length + ' Abfahrten in der Auswahl.';
    RadarDiagramm.zeichnen(alle, zustand.gruppe);
  }

  function wetterZeigen() {
    const quelle = zustand.wetter;
    element('wetter-titel').textContent = 'Wetter in ' + zustand.station.name;
    element('wetter-daten').hidden = !quelle.daten;
    const stand = element('wetter-stand');
    if (!quelle.daten) {
      stand.textContent = quelle.status === 'laedt' ? 'Wetter wird geladen …' : 'Wetterdienst zurzeit nicht erreichbar.';
      return;
    }
    element('temperatur').textContent = gradformat.format(quelle.daten.grad) + ' °C';
    element('wetterlage').textContent = RadarModell.wettertext(quelle.daten.code);
    stand.textContent = datenstand(quelle, quelle.daten.zeit);
  }

  function ladetasteAktualisieren() {
    element('aktualisieren').disabled = zustand.fahrplan.status === 'laedt' || zustand.wetter.status === 'laedt';
  }

  async function quelleAktualisieren(art, station, signal) {
    try {
      const ergebnis = await RadarLive.laden(art, station, signal);
      if (signal.aborted) return;
      zustand[art] = ergebnis;
      if (art === 'fahrplan') fahrplanZeigen();
      else wetterZeigen();
      ladetasteAktualisieren();
    } catch (fehler) {
      if (!signal.aborted) throw fehler;
    }
  }

  function laden() {
    laufendeAnfrage?.abort();
    zustand.seite = 0;
    const beispielmodus = zustand.modus === 'beispiel';
    element('aktualisieren').hidden = beispielmodus;
    element('modus-hinweis').textContent = beispielmodus
      ? 'Fiktiver Fahrplan und Beispielwetter. Alle Uhrzeiten gelten für die Schweiz.'
      : 'Schweizer Ortszeit. Angezeigt wird die planmässige Abfahrt mit der gemeldeten Abweichung. Der Fahrplan wird bis zu 1 Minute, das Wetter bis zu 10 Minuten zwischengespeichert.';
    if (beispielmodus) {
      const demo = RadarModell.beispielFuer(zustand.station);
      zustand.fahrplan = { daten: demo.abfahrten, status: 'beispiel', stand: demo.stand };
      zustand.wetter = { daten: demo.wetter, status: 'beispiel', stand: demo.stand };
    } else {
      zustand.fahrplan = { daten: null, status: 'laedt', stand: null };
      zustand.wetter = { daten: null, status: 'laedt', stand: null };
    }
    fahrplanZeigen();
    wetterZeigen();
    ladetasteAktualisieren();
    if (!beispielmodus) {
      laufendeAnfrage = new AbortController();
      for (const art of ['fahrplan', 'wetter']) {
        void quelleAktualisieren(art, zustand.station, laufendeAnfrage.signal);
      }
    }
  }

  optionenEinfuegen();
  uhrVorbereiten();
  laden();
  element('bahnhof').addEventListener('change', event => {
    zustand.station = RadarModell.stationen.find(station => station.id === event.target.value);
    laden();
  });
  element('zugart').addEventListener('change', event => {
    zustand.gruppe = event.target.value;
    zustand.seite = 0;
    fahrplanZeigen();
  });
  for (const wahl of document.querySelectorAll('input[name="modus"]')) {
    wahl.addEventListener('change', () => {
      zustand.modus = wahl.value;
      laden();
    });
  }
  element('zurueck').addEventListener('click', () => { zustand.seite--; fahrplanZeigen(); });
  element('weiter').addEventListener('click', () => { zustand.seite++; fahrplanZeigen(); });
  element('aktualisieren').addEventListener('click', laden);
})();
