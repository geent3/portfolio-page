/* Die Beschriftungen sind HTML, damit sie bei grosser Schrift umbrechen können. */
const RadarDiagramm = (() => {
  'use strict';

  function zeichnen(fahrten, auswahl) {
    const anzahl = new Map(RadarModell.gruppen.map(gruppe => [gruppe.id, 0]));
    for (const fahrt of fahrten) anzahl.set(fahrt.gruppe, anzahl.get(fahrt.gruppe) + 1);
    const werte = RadarModell.gruppen.map(gruppe => ({
      ...gruppe,
      wert: auswahl === 'alle' || auswahl === gruppe.id ? anzahl.get(gruppe.id) : 0
    }));
    // Beim Filtern bleibt der Massstab gleich. Gezählt werden auch die weiteren Tabellenseiten.
    const maximum = Math.max(1, d3.max(Array.from(anzahl.values())));
    const breite = d3.scaleLinear().domain([0, maximum]).range([0, 100]);
    const liste = d3.select('#balkenliste').selectAll('li').data(werte, gruppe => gruppe.id);
    const neu = liste.enter().append('li').attr('data-gruppe', gruppe => gruppe.id);
    const legende = neu.append('div').attr('class', 'balken-legende');
    legende.append('span').text(gruppe => gruppe.name);
    legende.append('strong');
    const svg = neu.append('svg')
      .attr('viewBox', '0 0 100 8').attr('preserveAspectRatio', 'none').attr('aria-hidden', 'true');
    svg.append('rect').attr('class', 'balken-grund').attr('width', 100).attr('height', 8);
    svg.append('rect').attr('class', 'balken').attr('height', 8);
    const alle = neu.merge(liste);
    alle.select('strong').text(gruppe => gruppe.wert);
    alle.select('.balken').attr('width', gruppe => breite(gruppe.wert));
    liste.exit().remove();
  }

  return { zeichnen };
})();
