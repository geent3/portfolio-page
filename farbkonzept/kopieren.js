// Ohne JavaScript bleiben alle Muster und Hex-Codes als Text sichtbar.
(() => {
  const vorlage = document.getElementById('kopiertaste');
  const meldung = document.getElementById('meldung');
  const inhalt = document.getElementById('inhalt');
  let letzteAktion = 0;
  let timer;

  for (const code of inhalt.querySelectorAll('code')) {
    const taste = vorlage.content.firstElementChild.cloneNode(true);
    const name = code.closest('li').querySelector('h3, strong').textContent;
    taste.setAttribute('aria-label', code.textContent + ' für ' + name + ' kopieren');
    taste.title = 'Hex-Code kopieren';
    code.replaceWith(taste);
    taste.prepend(code);
  }
  document.getElementById('kopierhinweis').hidden = false;

  function anzeigen(text) {
    window.clearTimeout(timer);
    meldung.textContent = text;
    timer = window.setTimeout(() => { meldung.textContent = ''; }, 3400);
  }

  inhalt.addEventListener('click', async ereignis => {
    const taste = ereignis.target.closest('button.kopieren');
    if (!taste) return;
    const code = taste.querySelector('code');
    const wert = code.textContent;
    const aktion = ++letzteAktion;
    try {
      await navigator.clipboard.writeText(wert);
      if (aktion === letzteAktion) anzeigen(wert + ' kopiert.');
    } catch {
      // Eine lokale Vorschau oder eine Browsereinstellung kann den Zugriff sperren.
      if (aktion !== letzteAktion) return;
      const auswahl = window.getSelection();
      if (!auswahl) {
        anzeigen('Bitte ' + wert + ' von Hand kopieren.');
        return;
      }
      const bereich = document.createRange();
      bereich.selectNodeContents(code);
      auswahl.removeAllRanges();
      auswahl.addRange(bereich);
      anzeigen(wert + ' ist markiert. Wähle «Kopieren».');
    }
  });
})();
