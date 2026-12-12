/* Jede Quelle hat eine eigene Gültigkeitsdauer und kann unabhängig ausfallen. */
const RadarLive = (() => {
  'use strict';

  const minuten = 60_000;
  const speicher = new Map();
  const quellen = {
    fahrplan: {
      frisch: minuten, maximal: 30 * minuten,
      auswerten: RadarModell.liesAbfahrten,
      passt: Array.isArray,
      adresse(station) {
        const url = new URL('https://transport.opendata.ch/v1/stationboard');
        url.search = new URLSearchParams({ id: station.id, limit: '30', 'transportations[]': 'train' });
        return url;
      }
    },
    wetter: {
      frisch: 10 * minuten, maximal: 60 * minuten,
      auswerten: RadarModell.liesWetter,
      passt: wert => Number.isFinite(wert?.grad) && Number.isFinite(wert?.zeit),
      adresse(station) {
        const url = new URL('https://api.open-meteo.com/v1/forecast');
        url.search = new URLSearchParams({
          latitude: station.lat, longitude: station.lon, current: 'temperature_2m,weather_code',
          timeformat: 'unixtime', timezone: 'Europe/Zurich'
        });
        return url;
      }
    }
  };

  function ladeKopie(key, quelle) {
    let eintrag = speicher.get(key);
    if (!eintrag) {
      try { eintrag = JSON.parse(sessionStorage.getItem(key)); }
      catch { return null; }
    }
    const alter = Date.now() - eintrag?.stand;
    if (!Number.isFinite(alter) || alter < 0 || alter > quelle.maximal || !quelle.passt(eintrag?.daten)) {
      return null;
    }
    return eintrag;
  }

  function speichere(key, eintrag) {
    speicher.set(key, eintrag);
    try { sessionStorage.setItem(key, JSON.stringify(eintrag)); }
    catch { /* Auch bei gesperrtem Browserspeicher bleibt der Tab-Cache nutzbar. */ }
  }

  async function laden(art, station, signal) {
    const quelle = quellen[art];
    const key = 'ae-fahrplan-radar-v1:' + art + ':' + station.id;
    const kopie = ladeKopie(key, quelle);
    if (signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    if (kopie && Date.now() - kopie.stand < quelle.frisch) {
      return { ...kopie, status: 'gespeichert' };
    }

    const anfrage = new AbortController();
    const abbrechen = () => anfrage.abort();
    signal.addEventListener('abort', abbrechen, { once: true });
    const timeout = setTimeout(abbrechen, 8_000);
    try {
      const antwort = await fetch(quelle.adresse(station), { signal: anfrage.signal, cache: 'no-store' });
      if (!antwort.ok) throw new Error('HTTP ' + antwort.status);
      const daten = quelle.auswerten(await antwort.json());
      if (anfrage.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
      const eintrag = { daten, stand: Date.now() };
      speichere(key, eintrag);
      return { ...eintrag, status: 'live' };
    } catch (fehler) {
      if (signal.aborted) throw fehler;
      if (kopie && Date.now() - kopie.stand <= quelle.maximal) return { ...kopie, status: 'alt' };
      return { daten: null, stand: null, status: 'fehler' };
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort', abbrechen);
    }
  }

  return { laden };
})();
