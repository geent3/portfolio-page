// Vor den Stylesheets ausführen, damit gleich die passenden Farben erscheinen.
const Farbmodus = (() => {
  const seite = document.documentElement;
  const schluessel = seite.dataset.startmodus ? 'ae-portfolio.vorschau.farbmodus' : 'ae-portfolio.farbmodus';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const erlaubt = wert => ['hell', 'dunkel', 'system'].includes(wert);
  const zugbilder = {
    hell: 'kontakt/zugpanorama.svg',
    dunkel: 'kontakt/zugpanorama-nacht.svg'
  };
  let wahl = seite.dataset.startmodus || 'system';
  let schalter;
  let panorama;

  function lesen() {
    try {
      const wert = localStorage.getItem(schluessel);
      if (erlaubt(wert)) wahl = wert;
    } catch {
      // Der Schalter funktioniert auch bei gesperrtem Browserspeicher.
    }
  }

  function anzeigen() {
    const dunkel = wahl === 'system' ? system.matches : wahl === 'dunkel';
    seite.dataset.modus = dunkel ? 'dunkel' : 'hell';

    // Externe SVGs übernehmen einen manuellen Farbwechsel nicht in jedem Browser.
    // Bild und Schalter folgen deshalb derselben Auswahl.
    const bild = zugbilder[seite.dataset.modus];
    if (panorama && panorama.getAttribute('src') !== bild) {
      panorama.setAttribute('src', bild);
    }

    if (!schalter) return;
    schalter.setAttribute('aria-pressed', String(dunkel));
    schalter.title = dunkel ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln';
  }

  function waehlen(wert, speichern = true) {
    if (!erlaubt(wert)) return;
    wahl = wert;
    anzeigen();
    if (!speichern) return;
    try {
      localStorage.setItem(schluessel, wahl);
    } catch {
      // Die aktuelle Auswahl bleibt für diese Seite erhalten.
    }
  }

  lesen();
  anzeigen();
  document.addEventListener('DOMContentLoaded', () => {
    schalter = document.getElementById('farbschalter');
    panorama = document.querySelector('.seitenfuss-panorama');
    anzeigen();
    if (!schalter) return;
    schalter.hidden = false;
    schalter.addEventListener('click', () => {
      waehlen(seite.dataset.modus === 'dunkel' ? 'hell' : 'dunkel');
    });
  });
  system.addEventListener('change', () => {
    if (wahl === 'system') anzeigen();
  });
  window.addEventListener('storage', ereignis => {
    if (ereignis.key === schluessel || ereignis.key === null) {
      waehlen(erlaubt(ereignis.newValue) ? ereignis.newValue : 'system', false);
    }
  });
  window.addEventListener('pageshow', ereignis => {
    if (ereignis.persisted) {
      lesen();
      anzeigen();
    }
  });

  return { waehlen, get auswahl() { return wahl; } };
})();
