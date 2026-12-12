/* Fahrplan, Wetter und Beispieldaten verwenden in beiden Modi dieselbe Datenform. */
const RadarModell = (() => {
  'use strict';

  const stationen = [
    { id: '8507000', name: 'Bern', lat: 46.949, lon: 7.439 },
    { id: '8503000', name: 'Zürich HB', lat: 47.378, lon: 8.540 },
    { id: '8500010', name: 'Basel SBB', lat: 47.547, lon: 7.589 },
    { id: '8501120', name: 'Lausanne', lat: 46.517, lon: 6.629 }
  ];
  const gruppen = [
    { id: 'fern', name: 'Fernverkehr' },
    { id: 'regional', name: 'Regionalverkehr' },
    { id: 'weitere', name: 'Weitere Züge' }
  ];
  const beispielStand = Date.parse('2026-12-02T08:00:00+01:00');

  // Beispielzeilen: Minuten nach 08:00, Linie, Ziel, Gleis, Abweichung in Minuten.
  // null kennzeichnet eine fehlende Prognose.
  const beispiele = {
    '8507000': {
      grad: 7, code: 2,
      zeilen: [
        [3, 'S 1', 'Fribourg/Freiburg', '3', 0], [7, 'IC 1', 'Zürich HB', '7', 2],
        [10, 'RE 1', 'Brig', '4', 0], [13, 'S 3', 'Biel/Bienne', '9', 0],
        [17, 'IC 6', 'Basel SBB', '5', null], [20, 'IR 15', 'Luzern', '2', 0],
        [22, 'S 2', 'Langnau i.E.', '13', 1], [25, 'S 4', 'Thun', '9', 0],
        [28, 'IC 8', 'Brig', '6', 3], [31, 'EXT', 'Spiez', '8', null],
        [33, 'S 1', 'Thun', '3', 0], [37, 'IC 1', 'Genève-Aéroport', '7', 0],
        [40, 'RE 1', 'Zweisimmen', '4', null], [44, 'IR 65', 'Biel/Bienne', '12', 0],
        [49, 'S 3', 'Belp', '9', 0]
      ]
    },
    '8503000': {
      grad: 6, code: 45,
      zeilen: [
        [2, 'S 3', 'Wetzikon ZH', '43', 0], [5, 'IC 1', 'Bern', '31', 0],
        [8, 'S 6', 'Baden', '42', 0], [11, 'IR 75', 'Konstanz', '34', 1],
        [14, 'S 5', 'Zug', '41', null], [17, 'IC 3', 'Chur', '8', 0],
        [20, 'S 7', 'Rapperswil SG', '43', 2], [24, 'TGV', 'Paris Gare de Lyon', '18', 0],
        [27, 'S 12', 'Winterthur', '44', 0], [30, 'EXT', 'Zug', '12', null],
        [33, 'IR 36', 'Basel SBB', '16', 0], [36, 'S 2', 'Ziegelbrücke', '32', 0],
        [40, 'IC 8', 'Brig', '31', 3], [44, 'S 9', 'Uster', '43', 0],
        [48, 'IR 70', 'Luzern', '5', 0]
      ]
    },
    '8500010': {
      grad: 9, code: 61,
      zeilen: [
        [4, 'S 3', 'Laufen', '15', 0], [6, 'IC 3', 'Zürich HB', '7', 1],
        [10, 'TER', 'Mulhouse Ville', '30', 0], [13, 'IR 26', 'Luzern', '5', 0],
        [16, 'S 1', 'Frick', '2', null], [19, 'ICE', 'Frankfurt (Main) Hbf', '10', 4],
        [21, 'S 3', 'Olten', '15', 0], [24, 'IR 36', 'Zürich Flughafen', '4', 0],
        [27, 'IC 6', 'Brig', '8', 0], [31, 'EXT', 'Liestal', '14', null],
        [35, 'S 1', 'Laufenburg', '2', 0], [38, 'TGV', 'Paris Gare de Lyon', '11', 0],
        [41, 'TER', 'Strasbourg', '31', 2], [45, 'IR 27', 'Luzern', '5', 0],
        [50, 'S 3', 'Laufen', '15', 0]
      ]
    },
    '8501120': {
      grad: 8, code: 3,
      zeilen: [
        [2, 'R 1', 'Grandson', '8', 0], [6, 'IC 1', 'St. Gallen', '1', 0],
        [9, 'RE 33', 'Genève-Aéroport', '3', 2], [12, 'IR 90', 'Brig', '4', 0],
        [15, 'R 4', 'Palézieux', '6', null], [19, 'IR 15', 'Luzern', '1', 0],
        [23, 'R 2', 'Aigle', '5', 0], [26, 'TGV', 'Paris Gare de Lyon', '7', 1],
        [30, 'IC 5', 'Neuchâtel', '8', 0], [33, 'EXT', 'Montreux', '4', null],
        [36, 'R 3', 'Allaman', '6', 0], [39, 'IR 90', 'Genève-Aéroport', '3', 0],
        [42, 'R 1', 'Cully', '5', 0], [46, 'RE 33', 'Annemasse', '3', 3],
        [50, 'IC 1', 'Genève-Aéroport', '4', 0]
      ]
    }
  };

  function zuggruppe(linie, categoryCode) {
    const code = String(categoryCode ?? '');
    if (['0', '1', '2'].includes(code)) return 'fern';
    if (['3', '5'].includes(code)) return 'regional';
    if (code === '8') return 'weitere';
    const kategorie = String(linie).trim().toUpperCase().match(/^[A-Z]+/)?.[0];
    if (['IC', 'ICE', 'ICN', 'EC', 'ECE', 'IR', 'TGV', 'RJ', 'RJX', 'NJ', 'EN', 'ECX'].includes(kategorie)) return 'fern';
    if (['S', 'SN', 'R', 'RE', 'REX', 'RB', 'TER', 'IRE', 'SNL'].includes(kategorie)) return 'regional';
    return 'weitere';
  }

  function beispielFuer(station) {
    const { zeilen, grad, code } = beispiele[station.id];
    const abfahrten = zeilen.map(([minute, linie, ziel, gleis, abweichung]) => ({
      zeit: beispielStand + minute * 60_000, linie, ziel, gleis, abweichung, gruppe: zuggruppe(linie)
    }));
    return { abfahrten, wetter: { grad, code, zeit: beispielStand }, stand: beispielStand };
  }

  function zahl(wert) {
    if (typeof wert !== 'number' && (typeof wert !== 'string' || !wert.trim())) return null;
    const nummer = Number(wert);
    return Number.isFinite(nummer) ? nummer : null;
  }

  function textwert(wert) {
    if (typeof wert !== 'string' && typeof wert !== 'number') return '';
    return String(wert).trim();
  }

  function ausZeit(iso, sekunden) {
    const ms = (zahl(sekunden) ?? 0) * 1000;
    if (ms > 0 && Number.isFinite(new Date(ms).getTime())) return ms;
    const zeit = Date.parse(textwert(iso));
    return Number.isFinite(zeit) ? zeit : null;
  }

  function linienname(fahrt) {
    const kat = textwert(fahrt.category).toUpperCase();
    const nummer = textwert(fahrt.number);
    const name = textwert(fahrt.name).replace(/\s+/g, ' ');
    if (name && /^[A-ZÄÖÜ]/i.test(name)) return name;
    if (nummer && kat && nummer.toUpperCase().startsWith(kat)) return nummer;
    return [kat, nummer].filter(Boolean).join(' ') || name || 'Zug';
  }

  function liesAbfahrten(antwort) {
    if (!Array.isArray(antwort?.stationboard) || antwort.errors?.length) {
      throw new Error('Unerwartete Fahrplandaten');
    }
    const abfahrten = [];
    for (const fahrt of antwort.stationboard) {
      if (fahrt?.cancelled || !fahrt?.stop) continue;
      const halt = fahrt.stop;
      const zeit = ausZeit(halt.departure, halt.departureTimestamp);
      if (zeit === null) continue;
      const prognose = ausZeit(halt.prognosis?.departure);
      const minuten = zahl(halt.delay);
      const linie = linienname(fahrt);
      abfahrten.push({
        zeit, linie, ziel: textwert(fahrt.to) || 'Ziel offen',
        gleis: textwert(halt.prognosis?.platform) || textwert(halt.platform) || null,
        abweichung: minuten ?? (prognose === null ? null : Math.round((prognose - zeit) / 60_000)),
        gruppe: zuggruppe(textwert(fahrt.category) || linie, fahrt.categoryCode)
      });
    }
    if (!abfahrten.length && antwort.stationboard.some(fahrt => !fahrt?.cancelled)) {
      throw new Error('Fahrplandaten ohne lesbare Abfahrtszeit');
    }
    return abfahrten.sort((a, b) => a.zeit - b.zeit);
  }

  function liesWetter(antwort) {
    const aktuell = antwort?.current;
    const grad = zahl(aktuell?.temperature_2m);
    const zeit = ausZeit(null, aktuell?.time);
    if (grad === null || zeit === null) throw new Error('Unerwartete Wetterdaten');
    return { grad, code: zahl(aktuell.weather_code), zeit };
  }

  const wettercodes = [
    [[0], 'Klar'], [[1], 'Meist klar'], [[2], 'Leicht bewölkt'], [[3], 'Bedeckt'],
    [[45, 48], 'Nebel'], [[51, 53, 55], 'Nieselregen'], [[56, 57], 'Gefrierender Nieselregen'],
    [[61], 'Leichter Regen'], [[63], 'Regen'], [[65], 'Starker Regen'], [[66, 67], 'Gefrierender Regen'],
    [[71, 73, 75, 77], 'Schnee'], [[80, 81, 82], 'Regenschauer'], [[85, 86], 'Schneeschauer'],
    [[95, 97], 'Gewitter'], [[96, 99], 'Gewitter mit Hagel']
  ];
  function wettertext(code) {
    return wettercodes.find(([codes]) => codes.includes(code))?.[1] ?? 'Wetterlage unbekannt';
  }

  return { stationen, gruppen, beispielFuer, liesAbfahrten, liesWetter, wettertext };
})();
