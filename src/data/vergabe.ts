// ZIELBILD-DATEN, vollstaendig fiktiv.
//
// Case 5 der SPRIND-Bewerbung: Eignung als Datensatz statt als Dokumentenmappe.
// Diese Datei enthaelt keine echten Vergabe- oder Praequalifizierungsdaten. Der
// Bestand ist als Profilklassen modelliert, damit die aggregierte Auswertung
// exakt aufgeht: jede Klasse haelt eine feste Menge Nachweise und eine Anzahl
// Betriebe. Multiplizierte Einzelquoten waeren rechnerisch falsch, weil die
// Nachweise nicht unabhaengig voneinander vorliegen.

export type NachweisId =
  | "praequalifikation"
  | "unbedenklichkeit"
  | "sozialkasse"
  | "haftpflicht"
  | "iso9001"
  | "fachkraft"
  | "referenzen"
  | "mindestumsatz";

export const NACHWEISE: {
  id: NachweisId;
  label: string;
  quelle: string;
}[] = [
  {
    id: "praequalifikation",
    label: "Präqualifikation Bau",
    quelle: "Präqualifizierungsverzeichnis",
  },
  {
    id: "unbedenklichkeit",
    label: "Unbedenklichkeitsbescheinigung",
    quelle: "Finanzamt, über Nachweisabruf",
  },
  {
    id: "sozialkasse",
    label: "Sozialkassen-Nachweis",
    quelle: "Sozialkasse",
  },
  {
    id: "haftpflicht",
    label: "Betriebshaftpflicht 3 Mio. Euro",
    quelle: "Versicherer",
  },
  {
    id: "iso9001",
    label: "Qualitätsmanagement ISO 9001",
    quelle: "Zertifizierer",
  },
  {
    id: "fachkraft",
    label: "Sachkundige Person Absturzsicherung",
    quelle: "Schulungsnachweis",
  },
  {
    id: "referenzen",
    label: "Drei Referenzen der letzten drei Jahre",
    quelle: "Eigenerklärung mit Belegen",
  },
  {
    id: "mindestumsatz",
    label: "Mindestumsatz 500.000 Euro",
    quelle: "Jahresabschluss",
  },
];

// Das eigene Profil eines fiktiven Betriebs.
export const BETRIEB = {
  name: "Dachtechnik Musterstadt GmbH",
  ort: "44100 Musterstadt",
  beschaeftigte: 24,
  hat: new Set<NachweisId>([
    "praequalifikation",
    "unbedenklichkeit",
    "sozialkasse",
    "haftpflicht",
    "referenzen",
    "mindestumsatz",
  ]),
};

export const AUSSCHREIBUNGEN: {
  id: string;
  titel: string;
  stelle: string;
  frist: string;
  gefordert: NachweisId[];
}[] = [
  {
    id: "a1",
    titel: "Flachdachsanierung Grundschule Nord",
    stelle: "Stadt Musterstadt, Zentrale Vergabe",
    frist: "2026-09-18",
    gefordert: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
    ],
  },
  {
    id: "a2",
    titel: "Absturzsicherung Betriebshof, Rahmenvertrag",
    stelle: "Kreis Musterland",
    frist: "2026-09-30",
    gefordert: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "fachkraft",
      "referenzen",
    ],
  },
  {
    id: "a3",
    titel: "Dachinstandhaltung Klinikum, Losverfahren",
    stelle: "Klinikum Musterstadt gGmbH",
    frist: "2026-10-09",
    gefordert: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "iso9001",
      "fachkraft",
      "referenzen",
      "mindestumsatz",
    ],
  },
];

// Fiktiver Marktbestand als Profilklassen. Summe 1.240 Betriebe.
export const PROFILKLASSEN: { anzahl: number; hat: NachweisId[] }[] = [
  {
    anzahl: 410,
    hat: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
      "mindestumsatz",
    ],
  },
  {
    anzahl: 210,
    hat: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
      "mindestumsatz",
      "iso9001",
    ],
  },
  {
    anzahl: 95,
    hat: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
      "mindestumsatz",
      "iso9001",
      "fachkraft",
    ],
  },
  {
    anzahl: 180,
    hat: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
    ],
  },
  {
    anzahl: 140,
    hat: ["unbedenklichkeit", "sozialkasse", "haftpflicht"],
  },
  {
    anzahl: 120,
    hat: [
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
      "referenzen",
      "mindestumsatz",
      "fachkraft",
    ],
  },
  {
    anzahl: 85,
    hat: ["unbedenklichkeit", "sozialkasse"],
  },
];

export const BESTAND_GESAMT = PROFILKLASSEN.reduce(
  (s, k) => s + k.anzahl,
  0
);

export function abdeckung(gefordert: Set<NachweisId>): number {
  return PROFILKLASSEN.filter((k) => {
    const hat = new Set(k.hat);
    for (const g of gefordert) if (!hat.has(g)) return false;
    return true;
  }).reduce((s, k) => s + k.anzahl, 0);
}
