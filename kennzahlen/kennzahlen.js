(() => {
  const abschnitt = document.getElementById('kennzahlen');
  if (!abschnitt) return;

  // Die Laufbahn enthält den Eintrittsmonat. Massgeblich ist der Schweizer Kalender.
  function dienstjahre(eintritt, heute) {
    if (!eintritt) return null;
    const [jahr, monat] = eintritt.dateTime.split('-').map(Number);
    if (!jahr || !monat || monat > 12) return null;
    const kalender = new Intl.DateTimeFormat('de-CH', {
      timeZone: 'Europe/Zurich', year: 'numeric', month: 'numeric'
    });
    const teile = kalender.formatToParts(heute);
    const wert = typ => Number(teile.find(teil => teil.type === typ).value);
    return Math.max(0, wert('year') - jahr - (wert('month') < monat ? 1 : 0));
  }

  const eintritt = document.querySelector('#laufbahn .shared-stop .route-career time');
  const werte = {
    jahre: dienstjahre(eintritt, new Date()),
    rollen: document.querySelectorAll('#profil .profil-aufgaben > article').length,
    stationen: document.querySelectorAll('#laufbahn .route-career').length
  };

  // Die Angaben im HTML funktionieren auch ohne JavaScript.
  const zahlen = Array.from(abschnitt.querySelectorAll('[data-kennzahl]'), feld => {
    const ziel = werte[feld.dataset.kennzahl] ?? Number(feld.textContent);
    feld.textContent = String(ziel);
    return { feld, ziel };
  });
  const reduziert = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduziert.matches || !('IntersectionObserver' in window)) return;

  for (const zahl of zahlen) {
    zahl.feld.classList.add('zahlen-endwert');
    zahl.anzeige = document.createElement('span');
    zahl.anzeige.setAttribute('aria-hidden', 'true');
    zahl.anzeige.textContent = '0';
    zahl.feld.after(zahl.anzeige);
  }

  let bild;
  function abschliessen() {
    window.cancelAnimationFrame(bild);
    abschnitt.classList.remove('zaehlt');
    for (const { anzeige, ziel } of zahlen) anzeige.textContent = String(ziel);
  }

  function abspielen() {
    beobachter.disconnect();
    if (reduziert.matches) return abschliessen();
    window.cancelAnimationFrame(bild);
    abschnitt.classList.remove('zaehlt');
    for (const { anzeige } of zahlen) anzeige.textContent = '0';
    const start = performance.now();
    const dauer = 850;
    const versatz = 65;
    function aktualisieren(zeit) {
      zahlen.forEach(({ anzeige, ziel }, index) => {
        const fortschritt = Math.min(1, Math.max(0, (zeit - start - index * versatz) / dauer));
        const wert = Math.round(ziel * (1 - (1 - fortschritt) ** 2));
        if (anzeige.textContent !== String(wert)) anzeige.textContent = String(wert);
      });
      if (zeit - start < dauer + (zahlen.length - 1) * versatz) {
        bild = window.requestAnimationFrame(aktualisieren);
      } else {
        abschliessen();
      }
    }
    bild = window.requestAnimationFrame(zeit => {
      abschnitt.classList.add('zaehlt');
      aktualisieren(zeit);
    });
  }

  const beobachter = new IntersectionObserver(eintraege => {
    if (eintraege.some(eintrag => eintrag.isIntersecting && eintrag.intersectionRatio >= .2)) abspielen();
  }, { threshold: .2 });
  beobachter.observe(abschnitt);
  reduziert.addEventListener('change', () => {
    if (reduziert.matches) {
      beobachter.disconnect();
      abschliessen();
    }
  });
  abschnitt.addEventListener('kennzahlen-abspielen', abspielen);
})();
