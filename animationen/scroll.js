// Der Seiteninhalt funktioniert auch ohne Animationen.
(() => {
  if (typeof window.IntersectionObserver !== 'function' || !window.matchMedia) return;
  const ruhe = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  if (!ruhe.addEventListener) return;

  // Nur gleichzeitig eintreffende Elemente bekommen einen kurzen Versatz.
  // Auf schmalen Bildschirmen beginnt eine einzelne Karte deshalb sofort.
  function vorbereiten(bereich, auswahl, abstand) {
    const abschnitt = document.getElementById(bereich);
    if (!abschnitt) return;
    const elemente = abschnitt.querySelectorAll(auswahl);
    let naechsterStart = 0;

    const beobachter = new IntersectionObserver(eintraege => {
      if (ruhe.matches) return;
      const jetzt = Math.round(performance.now());
      for (const { target: element, isIntersecting } of eintraege) {
        if (!isIntersecting || element.dataset.eintritt !== 'bereit') continue;
        beobachter.unobserve(element);

        // Bei einem Rücksprung muss der gewählte Link sofort am richtigen Ort sein.
        if (element.matches(':focus-within, :target')) {
          zuruecksetzen(element);
          continue;
        }

        const start = Math.max(jetzt, naechsterStart);
        element.style.setProperty('--versatz', (start - jetzt) + 'ms');
        element.dataset.eintritt = 'aktiv';
        naechsterStart = start + abstand;
      }
    });

    function zuruecksetzen(element) {
      delete element.dataset.eintritt;
      element.style.removeProperty('--versatz');
    }

    function einrichten() {
      beobachter.disconnect();
      naechsterStart = 0;
      for (const element of elemente) {
        zuruecksetzen(element);
        if (ruhe.matches) continue;
        element.dataset.eintritt = 'bereit';
        beobachter.observe(element);
      }
    }

    // Der Tastaturfokus hat Vorrang. Nach dem Einblenden gilt wieder das normale CSS.
    abschnitt.addEventListener('focusin', ereignis => {
      const element = ereignis.target.closest(auswahl);
      if (!element) return;
      beobachter.unobserve(element);
      zuruecksetzen(element);
    });
    abschnitt.addEventListener('animationend', ereignis => {
      if (!['portfolio-einblenden', 'gleis-zeichnen'].includes(ereignis.animationName)) return;
      const element = ereignis.target.closest(auswahl);
      if (element) zuruecksetzen(element);
    });
    ruhe.addEventListener('change', einrichten);
    abschnitt.addEventListener('eintritt-wiederholen', einrichten);
    einrichten();
  }

  vorbereiten('projekte', '.projektkarte', 55);
  vorbereiten('kompetenzen', '.kompetenz-spalten > div', 75);
  vorbereiten('einblicke', '.fotogalerie > .aufnahme', 60);
  vorbereiten('laufbahn', '.route-list > .route-row', 150);
})();
