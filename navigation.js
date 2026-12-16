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

  function markieren() {
    geplant = false;
    if (!window.innerHeight) return;

    // Sobald der nächste Titel unter der Kopfzeile erscheint, wechselt die Markierung.
    const leselinie = kopfhoehe + Math.min(140, Math.max(32, window.innerHeight * .2));
    const rest = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
    // Auf hohen Bildschirmen erreicht der kurze Kontaktbereich die Leselinie nicht.
    const amEnde = window.scrollY > 0 && rest <= 2;
    let naechsterLink = null;
    for (const { link, ziel } of abschnitte) {
      if (amEnde || ziel.getBoundingClientRect().top <= leselinie) naechsterLink = link;
    }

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
