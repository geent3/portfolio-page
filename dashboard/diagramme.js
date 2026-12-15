// Die Schaltflächen bleiben bei einem Filterwechsel erhalten. So bleibt auch der Tastaturfokus erhalten.
const PortfolioDiagramme = (() => {
  const { kompakt, prozent, chf, zahl } = PortfolioFormat;
  const kurz = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const farben = {
    flotte: '#df0011', technik: '#303944', logistik: '#8095a9',
    plan: '#137652', beobachten: '#e69b15', kritisch: '#cb192c'
  };

  function einrichten(aktionen) {
    const monate = d3.select('#monatswerte').selectAll('button')
      .data(PortfolioModell.monate).enter().append('button')
      .attr('type', 'button')
      .on('click', d => aktionen.monat(d.monat));

    // Ein einziger Button je Monat. CSS wählt je nach Breite Säule oder Querbalken.
    const grafik = monate.append('svg').attr('viewBox', '0 0 100 200')
      .attr('preserveAspectRatio', 'none').attr('aria-hidden', 'true');
    grafik.append('rect').attr('class', 'senkrecht')
      .attr('x', 15).attr('width', 70).attr('rx', 3).attr('ry', 1.3);
    grafik.append('rect').attr('class', 'waagrecht')
      .attr('height', 200).attr('display', 'none');
    monate.append('span').attr('class', 'monatsname').text((d, i) => kurz[i]);
    monate.append('span').attr('class', 'monatszahl').attr('aria-hidden', 'true');

    const legende = d3.select('#bereichsliste').selectAll('button')
      .data(Object.keys(PortfolioModell.bereiche)).enter().append('button')
      .attr('type', 'button').on('click', d => aktionen.bereich(d.id));
    legende.append('i').attr('class', d => 'punkt ' + d).attr('aria-hidden', 'true');
    legende.append('span').attr('class', 'bereich-name').text(id => PortfolioModell.bereiche[id]);
    legende.append('strong');

    const status = d3.select('#statusliste').selectAll('button')
      .data(Object.keys(PortfolioModell.status)).enter().append('button')
      .attr('type', 'button').on('click', d => aktionen.status(d.id));
    status.append('strong');
    const text = status.append('span');
    text.append('i').attr('class', d => 'punkt ' + d).attr('aria-hidden', 'true');
    text.append('span').text(id => PortfolioModell.status[id]);
  }

  function kosten(verlauf, monat, kumuliert) {
    const wert = d => kumuliert ? d.kumuliert : d.betrag;
    const maximum = d3.max(verlauf, wert) || 1;
    // Gleichmässige Abstände mit gut lesbaren Beschriftungen.
    const schritt = Math.max(1, d3.tickStep(0, maximum, 5));
    const obergrenze = Math.ceil(maximum / schritt) * schritt;
    const hoehe = d3.scaleLinear().domain([0, obergrenze]).range([0, 200]);
    const breite = hoehe.copy().range([0, 100]);
    const marken = d3.range(obergrenze, -schritt, -schritt);
    const raster = d3.select('#gitter').selectAll('div').data(marken);
    raster.exit().remove();
    raster.enter().append('div').merge(raster).text(zahl);

    function betragAnzeigen(d) {
      const beschriftung = (kumuliert ? 'Bis ' : '') + d.name + ' · ' + chf(wert(d)) + ' CHF';
      d3.select('#monat-wert').text(beschriftung);
    }
    const aktuell = verlauf[monat - 1];
    betragAnzeigen(aktuell);
    const balken = d3.select('#monatswerte').selectAll('button').data(verlauf)
      .attr('aria-pressed', d => d.monat === monat)
      .attr('class', d => d.monat <= monat ? 'ytd' : 'ytg')
      .attr('aria-label', d => (kumuliert ? 'Bis ' : '') + d.name + ', ' + chf(wert(d)) + ' CHF. Als Stichtag wählen')
      .on('mouseenter', betragAnzeigen).on('focus', betragAnzeigen)
      .on('mouseleave', () => betragAnzeigen(aktuell)).on('blur', () => betragAnzeigen(aktuell));
    balken.select('.senkrecht')
      .attr('y', d => 200 - hoehe(wert(d))).attr('height', d => hoehe(wert(d)));
    balken.select('.waagrecht').attr('width', d => breite(wert(d)));
    balken.select('.monatszahl').text(d => zahl(wert(d)));
    d3.select('#monats-hilfe').text(kumuliert ? 'Summe ab Januar. Monat als Stichtag wählen.' : 'Wähle einen Monat als Stichtag.');
  }

  function budget(bereiche, gesamt, auswahl) {
    d3.select('#bereich-tipp').text(auswahl
      ? 'Wähle den markierten Bereich erneut, um wieder alle Bereiche zu sehen.'
      : 'Wähle einen Bereich, um alle Ansichten zu filtern.');
    const segmente = d3.pie().sort(null).value(d => d.budget)(bereiche.filter(d => d.budget));
    const kreis = d3.arc().innerRadius(63).outerRadius(89).padAngle(segmente.length > 1 ? .027 : 0);
    const pfade = d3.select('#ring').selectAll('path').data(segmente);
    pfade.exit().remove();
    pfade.enter().append('path').merge(pfade)
      .attr('fill', d => farben[d.data.id]).attr('d', kreis);
    d3.select('#ring-wert').text(kompakt(gesamt.budget));
    const knoepfe = d3.select('#bereichsliste').selectAll('button').data(bereiche)
      .attr('aria-pressed', d => d.id === auswahl)
      .attr('aria-label', d => d.name + (d.budget ? ', ' + chf(d.budget) + ' CHF' : '') +
        (d.id === auswahl ? ', Filter entfernen' : ', auswählen'));
    knoepfe.select('strong').text(d => d.budget
      ? kompakt(d.budget) + ' CHF · ' + prozent(d.budget / gesamt.budget) : '–');
  }

  function ampel(werte, gesamt, auswahl) {
    d3.select('#status-tipp').text(auswahl
      ? 'Wähle den markierten Status erneut, um den Statusfilter aufzuheben.'
      : 'Wähle einen Status, um die Projekte einzugrenzen.');
    const skala = d3.scaleLinear().domain([0, gesamt.anzahl || 1]).range([0, 100]);
    let start = 0;
    const teile = werte.map(d => {
      const x = skala(start);
      start += d.anzahl;
      return { ...d, x, breite: skala(d.anzahl) };
    });
    const band = d3.select('#statusband').selectAll('rect').data(teile);
    band.enter().append('rect').merge(band)
      .attr('fill', d => farben[d.id]).attr('x', d => d.x)
      .attr('width', d => d.breite).attr('height', 16);
    const knoepfe = d3.select('#statusliste').selectAll('button').data(werte)
      .attr('aria-pressed', d => d.id === auswahl)
      .attr('aria-label', d => d.name + ', ' + d.anzahl +
        (d.id === auswahl ? ', Filter entfernen' : ', auswählen'));
    knoepfe.select('strong').text(d => d.anzahl);
  }

  function ressourcen(bereiche, jahr) {
    d3.select('#stunden-jahr').text('Jahresplanung ' + jahr);
    const liste = d3.select('#balken').selectAll('div').data(bereiche.filter(d => d.anzahl));
    liste.exit().remove();
    const neu = liste.enter().append('div').attr('role', 'listitem');
    neu.append('span');
    neu.append('strong');
    neu.append('svg').attr('viewBox', '0 0 100 8').attr('aria-hidden', 'true')
      .attr('preserveAspectRatio', 'none').append('rect').attr('height', 8);
    const alle = neu.merge(liste);
    alle.select('span').text(d => d.name);
    alle.select('strong').text(d => prozent(d.auslastung));
    alle.attr('title', d => zahl(d.stunden) + ' von ' + zahl(d.kapazitaet) + ' Stunden');
    alle.select('svg').select('rect')
      .attr('fill', d => farben[d.id]).attr('width', d => 100 * d.auslastung);
  }

  function zeichnen(bericht, filter, kumuliert) {
    kosten(bericht.verlauf, filter.monat, kumuliert);
    budget(bericht.bereichswerte, bericht.gesamt, filter.bereich);
    ampel(bericht.verteilung, bericht.gesamt, filter.status);
    ressourcen(bericht.bereichswerte, filter.jahr);
  }

  return { einrichten, zeichnen, kosten };
})();
