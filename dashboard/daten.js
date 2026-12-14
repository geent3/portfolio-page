// Ausschliesslich erfundene Projekte. Alle Plankosten sind in Tausend CHF,
// von Januar bis Dezember. Stunden und Kapazität gelten für das ganze Jahr.
const PortfolioDaten = [
  {
    id: "SC-001", name: "Fahrzeugdiagnose", bereich: "flotte",
    ziel: "Diagnosedaten aus den Fahrzeugen bündeln, damit das Werkstattteam Störungen früher erkennt.",
    jahre: {
      2025: {
        kosten: [37, 63, 44, 100, 32, 138, 96, 64, 62, 54, 53, 45],
        stunden: 5290, kapazitaet: 5980, status: "beobachten"
      },
      2026: {
        kosten: [49, 105, 178, 52, 76, 88, 34, 180, 109, 67, 52, 50],
        stunden: 6270, kapazitaet: 7080, status: "plan"
      }
    }
  },
  {
    id: "SC-002", name: "Werkstattplanung", bereich: "flotte",
    ziel: "Die Belegung von Arbeitsständen mit den geplanten Wartungsfenstern abgleichen.",
    jahre: {
      2025: {
        kosten: [29, 91, 30, 97, 82, 85, 81, 70, 42, 65, 54, 34],
        stunden: 5410, kapazitaet: 6340, status: "plan"
      },
      2026: {
        kosten: [61, 55, 76, 86, 42, 58, 66, 102, 89, 83, 61, 81],
        stunden: 6300, kapazitaet: 7330, status: "beobachten"
      }
    }
  },
  {
    id: "SC-003", name: "Digitale Fahrzeugakte", bereich: "flotte",
    ziel: "Wartungsprotokolle und technische Unterlagen pro Fahrzeug zusammenführen.",
    jahre: {
      2025: {
        kosten: [56, 32, 18, 37, 57, 98, 70, 24, 49, 108, 42, 70],
        stunden: 6020, kapazitaet: 6460, status: "beobachten"
      },
      2026: {
        kosten: [53, 77, 64, 44, 31, 41, 35, 99, 60, 105, 49, 62],
        stunden: 3960, kapazitaet: 4570, status: "plan"
      }
    }
  },
  {
    id: "SC-004", name: "Flotteneinsatz planen", bereich: "flotte",
    ziel: "Den Bedarf an Reservefahrzeugen für saisonale Spitzen berechnen.",
    jahre: {
      2025: {
        kosten: [36, 33, 22, 49, 23, 86, 41, 25, 48, 64, 68, 38],
        stunden: 3330, kapazitaet: 4410, status: "plan"
      },
      2026: {
        kosten: [19, 45, 60, 24, 80, 29, 35, 52, 60, 116, 65, 35],
        stunden: 4950, kapazitaet: 5230, status: "kritisch"
      }
    }
  },
  {
    id: "SC-005", name: "Mobile Inspektion", bereich: "flotte",
    ziel: "Kontrolllisten für das Werkstattteam auf Tablets verfügbar machen.",
    jahre: {
      2025: {
        kosten: [31, 26, 36, 56, 59, 77, 49, 51, 26, 51, 36, 42],
        stunden: 2970, kapazitaet: 3810, status: "kritisch"
      },
      2026: {
        kosten: [27, 53, 77, 32, 78, 60, 19, 80, 30, 57, 43, 24],
        stunden: 4570, kapazitaet: 5160, status: "plan"
      }
    }
  },
  {
    id: "SC-006", name: "Energieverbrauch auswerten", bereich: "flotte",
    ziel: "Den Energiebedarf unterschiedlicher Fahrzeugtypen auf vergleichbaren Strecken auswerten.",
    jahre: {
      2025: {
        kosten: [27, 17, 17, 49, 20, 46, 52, 35, 50, 50, 24, 51],
        stunden: 3480, kapazitaet: 4150, status: "beobachten"
      },
      2026: {
        kosten: [22, 34, 53, 34, 47, 66, 66, 41, 28, 35, 46, 28],
        stunden: 3750, kapazitaet: 3890, status: "plan"
      }
    }
  },
  {
    id: "SC-007", name: "Reinigungsintervalle", bereich: "flotte",
    ziel: "Reinigungsfenster anhand der Fahrleistung und der Standzeiten planen.",
    jahre: {
      2025: {
        kosten: [26, 27, 15, 43, 20, 53, 32, 15, 29, 46, 35, 43],
        stunden: 2470, kapazitaet: 2760, status: "plan"
      },
      2026: {
        kosten: [29, 24, 70, 22, 52, 72, 30, 26, 21, 38, 32, 14],
        stunden: 3530, kapazitaet: 3830, status: "beobachten"
      }
    }
  },
  {
    id: "SC-008", name: "Standzeiten analysieren", bereich: "flotte",
    ziel: "Wartezeiten zwischen Ankunft, Wartung und Freigabe eines Fahrzeugs sichtbar machen.",
    jahre: {
      2025: {
        kosten: [11, 22, 12, 25, 19, 24, 16, 10, 15, 37, 30, 29],
        stunden: 1830, kapazitaet: 2090, status: "plan"
      },
      2026: {
        kosten: [10, 17, 47, 29, 20, 56, 12, 46, 26, 37, 31, 19],
        stunden: 2670, kapazitaet: 2910, status: "plan"
      }
    }
  },
  {
    id: "SC-009", name: "Prüfstand erneuern", bereich: "technik",
    ziel: "Einen neuen Prüfstand einrichten und die Ergebnisse direkt in die Prüfberichte übertragen.",
    jahre: {
      2025: {
        kosten: [32, 69, 35, 105, 79, 53, 43, 32, 60, 48, 35, 45],
        stunden: 4910, kapazitaet: 5360, status: "plan"
      },
      2026: {
        kosten: [44, 52, 69, 65, 84, 61, 56, 105, 102, 92, 163, 67],
        stunden: 6880, kapazitaet: 7210, status: "beobachten"
      }
    }
  },
  {
    id: "SC-010", name: "Bauteile kennzeichnen", bereich: "technik",
    ziel: "Bauteile mit einer eindeutigen Kennung über mehrere Arbeitsschritte hinweg verfolgen.",
    jahre: {
      2025: {
        kosten: [29, 26, 34, 48, 31, 87, 43, 47, 39, 68, 84, 44],
        stunden: 4460, kapazitaet: 5640, status: "beobachten"
      },
      2026: {
        kosten: [43, 81, 102, 91, 65, 89, 48, 69, 58, 75, 37, 22],
        stunden: 5020, kapazitaet: 5970, status: "plan"
      }
    }
  },
  {
    id: "SC-011", name: "Messmittelverwaltung", bereich: "technik",
    ziel: "Kalibriertermine frühzeitig anzeigen und die Verfügbarkeit der Messmittel planen.",
    jahre: {
      2025: {
        kosten: [62, 42, 16, 54, 67, 81, 49, 22, 42, 96, 68, 77],
        stunden: 6290, kapazitaet: 6580, status: "kritisch"
      },
      2026: {
        kosten: [35, 46, 71, 69, 70, 50, 49, 62, 37, 77, 51, 33],
        stunden: 3750, kapazitaet: 4640, status: "plan"
      }
    }
  },
  {
    id: "SC-012", name: "Montageplätze umbauen", bereich: "technik",
    ziel: "Laufwege in der Montage verkürzen und Werkzeuge am jeweiligen Arbeitsplatz bereitstellen.",
    jahre: {
      2025: {
        kosten: [13, 22, 18, 51, 34, 36, 17, 24, 19, 30, 30, 26],
        stunden: 2760, kapazitaet: 3150, status: "plan"
      },
      2026: {
        kosten: [33, 32, 48, 54, 34, 56, 59, 71, 34, 33, 47, 19],
        stunden: 3590, kapazitaet: 4050, status: "plan"
      }
    }
  },
  {
    id: "SC-013", name: "Digitale Arbeitsaufträge", bereich: "technik",
    ziel: "Aufträge digital an die Fertigung übergeben und Rückmeldungen zentral sammeln.",
    jahre: {
      2025: {
        kosten: [27, 13, 15, 18, 19, 52, 29, 34, 48, 48, 40, 25],
        stunden: 2170, kapazitaet: 2630, status: "kritisch"
      },
      2026: {
        kosten: [33, 40, 25, 28, 33, 27, 36, 35, 43, 86, 36, 38],
        stunden: 3130, kapazitaet: 3580, status: "plan"
      }
    }
  },
  {
    id: "SC-014", name: "Qualitätsberichte", bereich: "technik",
    ziel: "Messwerte und Abweichungen für die wöchentliche Qualitätsbesprechung zusammenfassen.",
    jahre: {
      2025: {
        kosten: [24, 36, 31, 27, 19, 63, 13, 19, 19, 38, 16, 22],
        stunden: 2130, kapazitaet: 2430, status: "plan"
      },
      2026: {
        kosten: [29, 19, 61, 41, 59, 32, 16, 39, 19, 36, 30, 9],
        stunden: 2810, kapazitaet: 3140, status: "kritisch"
      }
    }
  },
  {
    id: "SC-015", name: "Werkzeugausgabe", bereich: "technik",
    ziel: "Die Ausgabe und Rückgabe von Spezialwerkzeugen per Scan dokumentieren.",
    jahre: {
      2025: {
        kosten: [21, 13, 6, 18, 24, 29, 29, 14, 23, 31, 34, 32],
        stunden: 2060, kapazitaet: 2660, status: "plan"
      },
      2026: {
        kosten: [15, 11, 23, 9, 34, 34, 13, 34, 33, 45, 39, 10],
        stunden: 1800, kapazitaet: 1920, status: "plan"
      }
    }
  },
  {
    id: "SC-016", name: "Schichtübergabe", bereich: "technik",
    ziel: "Offene Arbeiten und Hinweise für die nächste Schicht in einer gemeinsamen Übersicht erfassen.",
    jahre: {
      2025: {
        kosten: [14, 12, 10, 10, 8, 26, 24, 16, 5, 12, 11, 13],
        stunden: 1420, kapazitaet: 1550, status: "beobachten"
      },
      2026: {
        kosten: [6, 14, 24, 20, 15, 9, 18, 10, 24, 24, 17, 9],
        stunden: 1420, kapazitaet: 1490, status: "beobachten"
      }
    }
  },
  {
    id: "SC-017", name: "Lager digitalisieren", bereich: "logistik",
    ziel: "Lagerplätze per Barcode erfassen und Bestandsänderungen beim Einlagern direkt buchen.",
    jahre: {
      2025: {
        kosten: [60, 57, 45, 69, 40, 61, 35, 61, 75, 108, 75, 61],
        stunden: 6630, kapazitaet: 8470, status: "beobachten"
      },
      2026: {
        kosten: [37, 56, 44, 31, 74, 78, 35, 42, 97, 80, 76, 40],
        stunden: 3700, kapazitaet: 5440, status: "plan"
      }
    }
  },
  {
    id: "SC-018", name: "Liefertermine verfolgen", bereich: "logistik",
    ziel: "Verschobene Liefertermine von Ersatzteilen anzeigen und den Klärungsbedarf zuordnen.",
    jahre: {
      2025: {
        kosten: [51, 20, 34, 31, 40, 80, 61, 43, 78, 80, 68, 41],
        stunden: 2730, kapazitaet: 5060, status: "plan"
      },
      2026: {
        kosten: [19, 58, 22, 23, 61, 50, 25, 52, 56, 84, 50, 55],
        stunden: 5040, kapazitaet: 5560, status: "kritisch"
      }
    }
  },
  {
    id: "SC-019", name: "Wareneingang vereinfachen", bereich: "logistik",
    ziel: "Eingehende Sendungen direkt mit den offenen Bestellpositionen abgleichen.",
    jahre: {
      2025: {
        kosten: [15, 35, 30, 52, 27, 70, 17, 32, 26, 35, 36, 58],
        stunden: 3450, kapazitaet: 3960, status: "beobachten"
      },
      2026: {
        kosten: [30, 36, 56, 27, 20, 54, 20, 44, 32, 57, 71, 23],
        stunden: 3030, kapazitaet: 4320, status: "plan"
      }
    }
  },
  {
    id: "SC-020", name: "Mehrwegbehälter", bereich: "logistik",
    ziel: "Die Rückführung leerer Behälter zwischen den Standorten koordinieren.",
    jahre: {
      2025: {
        kosten: [14, 37, 25, 35, 31, 32, 25, 15, 17, 21, 25, 27],
        stunden: 1820, kapazitaet: 2610, status: "plan"
      },
      2026: {
        kosten: [29, 17, 55, 23, 40, 22, 40, 54, 26, 45, 44, 30],
        stunden: 3750, kapazitaet: 4430, status: "beobachten"
      }
    }
  },
  {
    id: "SC-021", name: "Transportwege planen", bereich: "logistik",
    ziel: "Lieferungen mit ähnlichen Zielorten bündeln und freie Kapazitäten nutzen.",
    jahre: {
      2025: {
        kosten: [29, 20, 26, 39, 31, 40, 36, 16, 38, 29, 41, 22],
        stunden: 2250, kapazitaet: 4200, status: "plan"
      },
      2026: {
        kosten: [8, 33, 38, 31, 27, 38, 10, 33, 35, 48, 15, 19],
        stunden: 2170, kapazitaet: 2460, status: "beobachten"
      }
    }
  },
  {
    id: "SC-022", name: "Bestandsprognose", bereich: "logistik",
    ziel: "Den erwarteten Verbrauch mit dem Lagerbestand und offenen Bestellungen vergleichen.",
    jahre: {
      2025: {
        kosten: [20, 30, 19, 35, 18, 35, 36, 21, 30, 22, 24, 19],
        stunden: 1800, kapazitaet: 2370, status: "beobachten"
      },
      2026: {
        kosten: [17, 19, 24, 18, 36, 47, 18, 32, 24, 19, 19, 12],
        stunden: 1830, kapazitaet: 2370, status: "plan"
      }
    }
  },
  {
    id: "SC-023", name: "Retouren bearbeiten", bereich: "logistik",
    ziel: "Den Bearbeitungsstand zurückgesandter Bauteile für Einkauf und Lager sichtbar machen.",
    jahre: {
      2025: {
        kosten: [5, 20, 9, 15, 15, 19, 16, 17, 16, 26, 13, 23],
        stunden: 1250, kapazitaet: 1650, status: "kritisch"
      },
      2026: {
        kosten: [13, 14, 10, 16, 16, 33, 12, 21, 19, 18, 30, 23],
        stunden: 1770, kapazitaet: 2000, status: "plan"
      }
    }
  },
  {
    id: "SC-024", name: "Inventur per App", bereich: "logistik",
    ziel: "Zählergebnisse am Regal erfassen und Differenzen zur Nachkontrolle markieren.",
    jahre: {
      2025: {
        kosten: [13, 29, 17, 16, 13, 15, 13, 9, 9, 16, 12, 11],
        stunden: 970, kapazitaet: 1680, status: "plan"
      },
      2026: {
        kosten: [12, 7, 13, 17, 10, 21, 9, 21, 10, 24, 14, 7],
        stunden: 1310, kapazitaet: 1420, status: "plan"
      }
    }
  }
];
