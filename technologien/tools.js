// Ohne JavaScript sind alle Praxisbeispiele lesbar.
(() => {
  const liste = document.querySelector('#technologien .tool-liste');
  if (!liste) return;

  const auswahl = [...liste.querySelectorAll('input')].map(feld => ({
    feld,
    beispiel: document.getElementById(feld.getAttribute('aria-controls'))
  }));
  if (auswahl.some(eintrag => !eintrag.beispiel)) return;

  function anzeigen() {
    for (const { feld, beispiel } of auswahl) {
      beispiel.setAttribute('aria-hidden', String(!feld.checked));
    }
  }

  liste.addEventListener('change', anzeigen);
  window.addEventListener('pageshow', anzeigen);
  anzeigen();
  liste.hidden = false;
})();
