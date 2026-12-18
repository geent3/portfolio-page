Argjent Elmazi – Portfolio

Portfolio auf GitHub Pages öffnen

2019 begann ich meine kaufmännische Lehre bei der SBB. Heute arbeite ich dort als Business Analyst und studiere Wirtschaftsinformatik an der Berner Fachhochschule. In diesem Portfolio für das Modul Web Engineering zeige ich vier Projekte aus Beruf und Studium.

Hinweis zur Commit-Historie

Das Repository liegt unter meinem GitHub-Konto geent3. Die meisten Commits sind meinem zweiten Konto argjentE zugeordnet. Dieses Konto habe ich bereits während meiner HF-Ausbildung für Projektarbeiten genutzt.

Beide Konten gehören ausschliesslich mir. Ich habe alle Änderungen an diesem Repository selbst auf GitHub gepusht.

Projekte

Projekt

Was du entdecken kannst

Risikomanagement

Ich zeige, wie ich die Risikobewertung vereinheitlicht und die Ergebnisse für die Geschäftsbereichsleitung aufbereitet habe.

Projekte priorisieren

Verändere im Modell meiner HF-Diplomarbeit die Gewichtung von fünf Kriterien und vergleiche die Rangfolge der drei Vorhaben.

Portfolio-Dashboard

Filtere 24 Projekte nach Bereich und Status. Vergleiche die Plankosten bis zum Stichtag (YTD) mit denen für das restliche Jahr (YTG).

Fahrplan-Radar

Wähle einen von vier Schweizer Bahnhöfen, filtere die Abfahrten nach Zugart und schalte zwischen Beispiel- und Live-Daten um.

Das Dashboard ist eine Webdemo meines Power-BI-Berichts. Dashboard und Priorisierungsrechner verwenden fiktive Projektdaten. Auch die Gewichtungen im Rechner sind Beispielwerte.

Technische Umsetzung

Layout – HTML, CSS Grid und Flexbox bilden die Grundlage für die responsive Darstellung. Die Laufbahn zeigt Ausbildung und Beruf als zwei Linien im rot-grauen Farbkonzept.

Interaktion – JavaScript berechnet die Rangliste, filtert Tabellen und verteilt längere Listen auf mehrere Seiten. D3.js visualisiert die Daten im Dashboard und im Fahrplan-Radar.

Live-Daten – Der Fahrplan-Radar kombiniert Abfahrten der Transport API mit Wetterdaten von Open-Meteo. Ein Cache im Browser vermeidet wiederholte Anfragen für denselben Bahnhof. Die Beispieldaten funktionieren auch ohne Zugriff auf die APIs.

Lokal starten

Das Repository klonen oder als ZIP herunterladen und entpacken.

Den Projektordner in Visual Studio Code öffnen.

Die Erweiterung Live Server installieren, falls sie noch fehlt.

Im Hauptverzeichnis mit der rechten Maustaste auf index.html klicken und Open with Live Server wählen.

Ein Build-Schritt ist nicht erforderlich.
