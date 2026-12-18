# Argjent Elmazi – Portfolio

**[Portfolio auf GitHub Pages öffnen](https://geent3.github.io/portfolio-page/)**

2019 begann ich meine kaufmännische Lehre bei der SBB. Heute arbeite ich dort als Business Analyst und studiere Wirtschaftsinformatik an der Berner Fachhochschule. In diesem Portfolio für das Modul Web Engineering zeige ich vier Projekte aus Beruf und Studium.

## Hinweis zur Commit-Historie

Das Repository liegt unter meinem GitHub-Konto `geent3`. Die meisten Commits sind meinem zweiten Konto `argjentE` zugeordnet. Dieses Konto habe ich bereits während meiner HF-Ausbildung für Projektarbeiten genutzt.

Beide Konten gehören ausschliesslich mir. Ich habe alle Änderungen an diesem Repository selbst auf GitHub gepusht.

## Einsatz von künstlicher Intelligenz

Bei der Entwicklung dieses Portfolios habe ich ChatGPT und Codex (OpenAI) eingesetzt. Sämtliche persönlichen und fachlichen Angaben zu meiner Person, meiner Ausbildung, meiner beruflichen Laufbahn, meinen Kompetenzen sowie meinen beruflichen Projekten stammen von mir und basieren auf meinen eigenen Erfahrungen und Tätigkeiten.

Die künstliche Intelligenz unterstützte mich bei der Konzeption, der gestalterischen Umsetzung, der Formulierung von Texten sowie bei der Erstellung, Überarbeitung und Optimierung des HTML-, CSS- und JavaScript-Codes. Darüber hinaus setzte ich sie für die Fehlersuche, Funktionstests und Qualitätssicherung ein.

Die Entwicklung erfolgte schrittweise. Nach jedem Entwicklungsschritt habe ich die vorgeschlagenen Lösungen überprüft, die Änderungen getestet und entschieden, welche Anpassungen ich übernehmen oder weiterentwickeln möchte. Dabei habe ich mir die technischen Zusammenhänge und Funktionsweisen einzelner Codebestandteile erklären lassen.

Durch diese Vorgehensweise konnte ich meine Kenntnisse in der Webentwicklung kontinuierlich erweitern und insbesondere mein Verständnis für responsive Gestaltung, JavaScript, API-Integrationen und die Strukturierung von Programmcode vertiefen.

Die inhaltliche Ausrichtung, die gestalterischen Entscheidungen sowie die abschliessende Überprüfung und Verantwortung für das eingereichte Portfolio liegen bei mir.

## Projekte

| Projekt | Was du entdecken kannst |
| --- | --- |
| [Risikomanagement](https://geent3.github.io/portfolio-page/risikomanagement/index.html) | Ich zeige, wie ich die Risikobewertung vereinheitlicht und die Ergebnisse für die Geschäftsbereichsleitung aufbereitet habe. |
| [Projekte priorisieren](https://geent3.github.io/portfolio-page/priorisierung/rechner.html) | Verändere im Modell meiner HF-Diplomarbeit die Gewichtung von fünf Kriterien und vergleiche die Rangfolge der drei Vorhaben. |
| [Portfolio-Dashboard](https://geent3.github.io/portfolio-page/dashboard/portfolio.html) | Filtere 24 Projekte nach Bereich und Status. Vergleiche die Plankosten bis zum Stichtag (YTD) mit denen für das restliche Jahr (YTG). |
| [Fahrplan-Radar](https://geent3.github.io/portfolio-page/fahrplan.html) | Wähle einen von vier Schweizer Bahnhöfen, filtere die Abfahrten nach Zugart und schalte zwischen Beispiel- und Live-Daten um. |

Das Dashboard ist eine Webdemo meines Power-BI-Berichts. Dashboard und Priorisierungsrechner verwenden fiktive Projektdaten. Auch die Gewichtungen im Rechner sind Beispielwerte.

## Technische Umsetzung

- **Layout** – HTML, CSS Grid und Flexbox bilden die Grundlage für die responsive Darstellung. Die Laufbahn zeigt Ausbildung und Beruf als zwei Linien im [rot-grauen Farbkonzept](https://geent3.github.io/portfolio-page/farbkonzept.html).
- **Interaktion** – JavaScript berechnet die Rangliste, filtert Tabellen und verteilt längere Listen auf mehrere Seiten. D3.js visualisiert die Daten im Dashboard und im Fahrplan-Radar.
- **Live-Daten** – Der Fahrplan-Radar kombiniert Abfahrten der [Transport API](https://transport.opendata.ch/) mit Wetterdaten von [Open-Meteo](https://open-meteo.com/). Ein Cache im Browser vermeidet wiederholte Anfragen für denselben Bahnhof. Die Beispieldaten funktionieren auch ohne Zugriff auf die APIs.

## Lokal starten

1. Das Repository klonen oder als ZIP herunterladen und entpacken.
2. Den Projektordner in Visual Studio Code öffnen.
3. Die Erweiterung **Live Server** installieren, falls sie noch fehlt.
4. Im Hauptverzeichnis mit der rechten Maustaste auf `index.html` klicken und **Open with Live Server** wählen.

Ein Build-Schritt ist nicht erforderlich.
