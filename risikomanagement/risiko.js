// Ohne JavaScript stehen alle Abschnitte untereinander.
(() => {
  const bereich = document.querySelector('.risiko-schritte');
  if (!bereich) return;

  const leiste = bereich.querySelector('.risiko-schalter');
  const ansicht = bereich.querySelector('.risiko-ansicht');
  if (!leiste || !ansicht) return;
  const tabs = Array.from(leiste.querySelectorAll('[role="tab"]'));
  const texte = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (!tabs.length || texte.some(text => !text)) return;

  let gewaehlt = 0;
  function waehlen(index) {
    gewaehlt = index;
    tabs.forEach((tab, i) => {
      const aktiv = i === index;
      tab.setAttribute('aria-selected', String(aktiv));
      tab.tabIndex = aktiv ? 0 : -1;
      texte[i].hidden = !aktiv;
    });
  }

  function ansichtSetzen(alle) {
    leiste.hidden = alle;
    ansicht.textContent = alle ? 'Schritte einzeln anzeigen' : 'Alle Schritte anzeigen';
    texte.forEach((text, i) => {
      if (alle) {
        text.hidden = false;
        text.removeAttribute('role');
        text.removeAttribute('aria-labelledby');
        text.removeAttribute('tabindex');
      } else {
        text.setAttribute('role', 'tabpanel');
        text.setAttribute('aria-labelledby', tabs[i].id);
        text.tabIndex = 0;
      }
    });
    if (!alle) waehlen(gewaehlt);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => waehlen(index));
    tab.addEventListener('keydown', event => {
      // Auf kleinen Bildschirmen sind die vier Tasten in zwei Reihen angeordnet.
      const zweiReihen = tabs[2]?.offsetTop > tabs[0].offsetTop;
      const ziel = {
        ArrowUp: zweiReihen ? (index + 2) % tabs.length : null,
        ArrowDown: zweiReihen ? (index + 2) % tabs.length : null,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (!Number.isInteger(ziel)) return;
      event.preventDefault();
      waehlen(ziel);
      tabs[ziel].focus();
    });
  });

  ansicht.addEventListener('click', () => {
    const alle = !leiste.hidden;
    ansichtSetzen(alle);
    if (alle) {
      const start = texte[0].querySelector('h2');
      start.tabIndex = -1;
      start.focus({ preventScroll: true });
    } else {
      tabs[gewaehlt].focus({ preventScroll: true });
    }
    bereich.scrollIntoView({block: 'start', behavior: 'instant'});
  });
  ansichtSetzen(false);
  ansicht.hidden = false;
})();
