// Die Galerie bleibt ohne JavaScript als Sammlung von Fotos und Bildtiteln lesbar.
(() => {
  const fenster = document.getElementById('fotofenster');
  const fotos = Array.from(document.querySelectorAll('.fotogalerie .aufnahme'));
  if (!fenster?.showModal || !fotos.length) return;

  const buehne = fenster.querySelector('.foto-buehne');
  const titel = document.getElementById('bildtitel');
  const text = document.getElementById('bildtext');
  const stand = document.getElementById('foto-stand');
  const zurueck = document.getElementById('foto-zurueck');
  const weiter = document.getElementById('foto-weiter');
  let aktiv = 0;
  let ausloeser;
  let beruehrung;

  function anzeigen(index) {
    aktiv = (index + fotos.length) % fotos.length;
    const aufnahme = fotos[aktiv];
    const bild = aufnahme.querySelector('img').cloneNode(false);
    bild.loading = 'eager';
    bild.draggable = false;
    buehne.replaceChildren(bild);

    titel.textContent = aufnahme.querySelector('.foto-titel').textContent;
    text.textContent = aufnahme.querySelector('.foto-text').textContent;
    stand.textContent = (aktiv + 1) + ' von ' + fotos.length;
    fenster.scrollTop = 0;
  }

  // Auch der Linienplan öffnet das zugehörige Foto aus der Galerie.
  function verbinden(taste, index) {
    if (!taste || index < 0) return;
    taste.hidden = false;
    taste.addEventListener('click', () => {
      ausloeser = taste;
      anzeigen(index);
      fenster.showModal();
    });
  }
  fotos.forEach((aufnahme, index) => verbinden(aufnahme.querySelector('.foto-oeffnen'), index));
  document.querySelectorAll('.stationsfoto').forEach(taste => {
    verbinden(taste, fotos.findIndex(foto => foto.id === taste.dataset.foto));
  });

  zurueck.disabled = weiter.disabled = fotos.length < 2;
  zurueck.addEventListener('click', () => anzeigen(aktiv - 1));
  weiter.addEventListener('click', () => anzeigen(aktiv + 1));
  document.getElementById('foto-schliessen').addEventListener('click', () => fenster.close());

  // Escape und die Fokusbegrenzung übernimmt das native Dialogelement.
  fenster.addEventListener('keydown', ereignis => {
    if (ereignis.altKey || ereignis.ctrlKey || ereignis.metaKey) return;
    const richtung = { ArrowLeft: -1, ArrowRight: 1 }[ereignis.key];
    if (!richtung) return;
    ereignis.preventDefault();
    anzeigen(aktiv + richtung);
  });
  fenster.addEventListener('click', ereignis => {
    if (ereignis.target !== fenster) return;
    const { left, right, top, bottom } = fenster.getBoundingClientRect();
    const { clientX, clientY } = ereignis;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) fenster.close();
  });
  fenster.addEventListener('close', () => {
    beruehrung = null;
    buehne.replaceChildren();
    ausloeser?.focus({ preventScroll: true });
  });

  // Nur eindeutiges horizontales Wischen blättert. Zoomen und Scrollen bleiben möglich.
  buehne.addEventListener('pointerdown', ereignis => {
    beruehrung = ereignis.isPrimary && ereignis.pointerType === 'touch' ? ereignis : null;
  });
  buehne.addEventListener('pointercancel', () => { beruehrung = null; });
  buehne.addEventListener('pointerup', ende => {
    const start = beruehrung;
    beruehrung = null;
    if (!start || start.pointerId !== ende.pointerId) return;
    const dx = ende.clientX - start.clientX;
    const dy = ende.clientY - start.clientY;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      anzeigen(aktiv + (dx < 0 ? 1 : -1));
    }
  });
})();
