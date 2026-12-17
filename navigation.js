// Die Sprunglinks funktionieren auch ohne JavaScript.
(() => {
  if (!document.getElementById('seitenanfang')) return;
  const kopf = document.querySelector('.seitenkopf');
  const abschnitte = Array.from(kopf.querySelectorAll('nav a[href^="#"]'), link => ({
    link,
    ziel: document.getElementById(link.hash.slice(1))
  })).filter(eintrag => eintrag.ziel);

  let aktiv = null;
  let kopfhoehe = 0;
  let geplant = false;

  // Die Linie bewegt sich auch dann, wenn derselbe Menüpunkt aktiv bleibt.
  function fortschrittZeigen(strecke, position) {
    kopf.classList.toggle('mit-fortschritt', strecke > 0);
    if (strecke <= 0) return;

    // Beim Überziehen auf dem Handy kann die Position ausserhalb der Seite liegen.
    const anteil = Math.max(0, Math.min(1, position / strecke));
    kopf.style.setProperty('--fortschritt', String(anteil));
  }

  function markieren() {
    geplant = false;
    if (!window.innerHeight) return;

    // Sobald der nächste Titel unter der Kopfzeile erscheint, wechselt die Markierung.
    const leselinie = kopfhoehe + Math.min(140, Math.max(32, window.innerHeight * .2));
    const strecke = document.documentElement.scrollHeight - window.innerHeight;
    const position = window.scrollY;
    // Auf hohen Bildschirmen erreicht der kurze Kontaktbereich die Leselinie nicht.
    const amEnde = strecke > 0 && position > 0 && strecke - position <= 2;
    let naechsterLink = null;
    for (const { link, ziel } of abschnitte) {
      if (amEnde || ziel.getBoundingClientRect().top <= leselinie) naechsterLink = link;
    }

    fortschrittZeigen(strecke, amEnde ? strecke : position);
    if (aktiv === naechsterLink) return;
    aktiv?.removeAttribute('aria-current');
    naechsterLink?.setAttribute('aria-current', 'location');
    aktiv = naechsterLink;
  }

  function vormerken() {
    if (geplant) return;
    geplant = true;
    window.requestAnimationFrame(markieren);
  }

  function neuMessen() {
    const hoehe = Math.ceil(kopf.getBoundingClientRect().height);
    if (hoehe && hoehe !== kopfhoehe) {
      kopfhoehe = hoehe;
      document.documentElement.style.setProperty('--kopfhoehe', hoehe + 'px');
    }
    vormerken();
  }

  window.addEventListener('scroll', vormerken, { passive: true });
  window.addEventListener('resize', neuMessen);
  window.addEventListener('pageshow', neuMessen);
  if ('ResizeObserver' in window) {
    const beobachter = new ResizeObserver(neuMessen);
    beobachter.observe(kopf);
    beobachter.observe(document.querySelector('main'));
  }
  neuMessen();
})();

// Gemeinsame Rückwege für Startseite und Arbeitsproben.
// Die URL enthält nur eine bekannte Kennung. Das Linkziel bleibt im Portfolio.
const PortfolioRueckweg = (() => {
  const wege = [
    { id: 'projekt-risiko', seite: 'risiko', pfad: 'risikomanagement/index.html' },
    { id: 'projekt-rechner', seite: 'rechner', pfad: 'priorisierung/rechner.html' },
    { id: 'projekt-dashboard', seite: 'dashboard', pfad: 'dashboard/portfolio.html' },
    { id: 'projekt-radar', seite: 'radar', pfad: 'fahrplan.html' },
    { id: 'tool-powerbi', seite: 'dashboard', pfad: 'dashboard/portfolio.html', tool: 'Power BI' },
    { id: 'tool-js', seite: 'radar', pfad: 'fahrplan.html', tool: 'JavaScript' }
  ];
  const speicher = 'ae-portfolio.rueckweg';
  const einstiege = new Map();
  const zurueck = document.querySelector('a[data-rueckweg]');
  const startpfad = zurueck?.getAttribute('href').split('#')[0];

  function ruecklink(von) {
    if (!zurueck) return;
    const weg = wege.find(w => w.seite === zurueck.dataset.rueckweg && w.id === von);
    const zusatz = weg?.tool ? 'zu ' + weg.tool : 'zu meinen Projekten';
    zurueck.setAttribute('href', startpfad + '#' + (weg?.id ?? 'projekte'));
    zurueck.setAttribute('aria-label', 'Zurück ' + zusatz);
    zurueck.querySelector('.lang').textContent = ' ' + zusatz;
  }

  // Nur für den laufenden Tab und nur für den nächsten passenden Rücksprung.
  function merken(id, link, ereignis) {
    if (ereignis.defaultPrevented || ereignis.ctrlKey || ereignis.metaKey ||
        ereignis.shiftKey || ereignis.altKey || ereignis.button > 0) return;
    try {
      const oben = link.getBoundingClientRect().top;
      sessionStorage.setItem(speicher, JSON.stringify({ id, oben, breite: window.innerWidth }));
    } catch { /* Bei gesperrtem Speicher genügt der Abschnitt. */ }
    if (window.top !== window) return;
    try {
      // Auch die Zurück-Taste des Browsers kennt so das gewählte Beispiel.
      history.replaceState(history.state, '', '#' + id);
    } catch { /* Lokale Dateivorschauen können die Browserhistorie einschränken. */ }
  }

  function positionLesen(id) {
    try {
      const ort = JSON.parse(sessionStorage.getItem(speicher));
      if (ort?.id !== id) return null;
      sessionStorage.removeItem(speicher);
      if (ort.breite === window.innerWidth && Number.isFinite(ort.oben)) return ort.oben;
    } catch { /* Der Rücksprung funktioniert auch ohne Speicher. */ }
    return null;
  }

  function zurStelle(id) {
    const einstieg = einstiege.get(id);
    if (!einstieg) return false;
    const { link, bereich, feld } = einstieg;
    if (feld) {
      feld.checked = true;
      feld.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const oben = positionLesen(id);
    const kopf = document.querySelector('.seitenkopf').getBoundingClientRect().bottom;
    const box = link.getBoundingClientRect();
    if (oben !== null && oben >= kopf && oben + box.height <= window.innerHeight) {
      // Die Position des Links bleibt erhalten, auch wenn sich der Inhalt davor ändert.
      window.scrollBy(0, box.top - oben);
    } else {
      bereich.scrollIntoView({ block: 'start' });
      link.scrollIntoView({ block: 'nearest' });
    }
    link.focus({ preventScroll: true });
    return true;
  }

  function startseiteEinrichten() {
    for (const { id, pfad, tool } of wege) {
      const quelle = document.getElementById(tool ? id : 'projekte');
      const link = quelle?.querySelector('a[href="' + pfad + '"]');
      if (!link) continue;
      const feld = tool ? document.querySelector('input[aria-controls="' + id + '"]') : null;
      const bereich = tool ? document.getElementById('technologien') : link.closest('article');
      if (!bereich || (tool && !feld)) continue;
      if (!tool && !bereich.id) bereich.id = id;
      einstiege.set(id, { link, bereich, feld });
      link.setAttribute('href', pfad + '?von=' + id);
      link.addEventListener('click', ereignis => merken(id, link, ereignis));
    }

    function wiederherstellen() {
      const id = location.hash.slice(1);
      if (einstiege.has(id)) window.requestAnimationFrame(() => zurStelle(id));
    }
    window.addEventListener('pageshow', wiederherstellen);
    window.addEventListener('hashchange', wiederherstellen);
  }

  if (zurueck) {
    ruecklink(new URLSearchParams(location.search).get('von'));
  } else if (document.getElementById('seitenanfang')) {
    startseiteEinrichten();
  }
  return { ruecklink, zurStelle };
})();
