// Die Sprunglinks funktionieren auch ohne JavaScript.
(() => {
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
