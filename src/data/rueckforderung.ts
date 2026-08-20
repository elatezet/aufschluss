// MUSTERFALL 2 – vollstaendig fiktiv.
//
// Gleiche Leistung (Wohngeld), andere Entscheidungsart: Aufhebung und
// Rueckforderung. Das ist bewusst KEIN zweiter Bescheidtyp im Sinne des
// Antrags: die Fachlichkeit bleibt dieselbe, nur der Tenor wechselt von
// Bewilligung zu Aufhebung. Der fachlich andere Bescheidtyp gehoert in die
// Foerderphase (M1).
//
// Warum dieser Fall dazugehoert: Bei einer Bewilligung ist Unverstaendlichkeit
// aergerlich, aber folgenlos. Hier kostet sie Geld und Fristen. Erst damit wird
// sichtbar, was eine verstaendliche Fassung wert ist.
//
// Normbezuege am Primaertext geprueft (gesetze-im-internet.de, 20.08.2026):
//   § 27 Abs. 3 WoGG  Mitteilungspflicht bei nicht nur voruebergehender
//                     Erhoehung des Gesamteinkommens
//   § 27 Abs. 2 WoGG  Neuentscheidung von Amts wegen unter Aufhebung des
//                     Bewilligungsbescheides ab Aenderung der Verhaeltnisse
//   § 50 Abs. 1 SGB X "Soweit ein Verwaltungsakt aufgehoben worden ist, sind
//                     bereits erbrachte Leistungen zu erstatten."
//
// Zahlen: 174 EUR bewilligt, 58 EUR zustehend, Differenz 116 EUR ueber neun
// Monate (12/2025 bis 08/2026) = 1.044 EUR. Keine Berechnungslogik im Code.

import type { Bescheid } from "../types";

export const rueckforderung: Bescheid = {
  meta: {
    bescheidTyp: "wohngeld-aufhebung-rueckforderung",
    leistung: {
      name: "Wohngeld (Mietzuschuss)",
      rechtsgrundlage: "Wohngeldgesetz (WoGG)",
    },
    aktenzeichen: "WG-2025-003912",
    datum: "2026-08-14",
    behoerde: {
      name: "Wohngeldbehörde der Stadt Musterstadt",
      anschrift: "Rathausplatz 1, 44100 Musterstadt",
      kontakt: "wohngeld@musterstadt.example.de, Telefon 0231 99999-0",
      sachbearbeitung: "Herr Adam",
    },
    musterfall: true,
  },
  adressat: {
    name: "Maria Beispiel",
    anschrift: "Gartenstraße 12, 44100 Musterstadt",
  },
  betreff: {
    bausteinId: "betreff-wohngeld-aufhebung",
    parameter: { von: "01.09.2025", bis: "31.08.2026" },
  },
  tenor: {
    entscheidung: "aufhebung",
    normbezug: [
      { norm: "§ 27 Abs. 2 WoGG", titel: "Neuentscheidung von Amts wegen" },
      { norm: "§ 50 Abs. 1 SGB X", titel: "Erstattung zu Unrecht erbrachter Leistungen" },
    ],
    bausteine: [
      {
        bausteinId: "tenor-aufhebung",
        parameter: {
          bescheiddatum: "18.08.2025",
          aenderungAb: "01.12.2025",
          neu: "58,00 Euro",
          bisher: "174,00 Euro",
        },
      },
      {
        bausteinId: "tenor-rueckforderung",
        parameter: {
          zeitraum: "Dezember 2025 bis August 2026",
          summe: "1.044,00 Euro",
        },
      },
    ],
  },
  berechnung: {
    intro: { bausteinId: "berechnung-intro-rueckforderung" },
    positionen: [
      {
        id: "wohngeld-bisher",
        wert: "174,00 Euro",
        typ: "eingang",
        normbezug: [{ norm: "§ 19 Abs. 1 WoGG" }],
      },
      {
        id: "wohngeld-neu",
        wert: "58,00 Euro",
        typ: "zwischenergebnis",
        normbezug: [{ norm: "§ 19 Abs. 1 WoGG" }],
      },
      {
        id: "ueberzahlung-monat",
        wert: "116,00 Euro",
        typ: "abzug",
      },
      {
        id: "betroffene-monate",
        wert: "9",
        typ: "eingang",
      },
      {
        id: "rueckforderung-summe",
        wert: "1.044,00 Euro",
        typ: "ergebnis",
        normbezug: [{ norm: "§ 50 Abs. 1 SGB X" }],
      },
    ],
  },
  begruendung: {
    bausteine: [{ bausteinId: "begruendung-aufhebung" }],
    normbezug: [
      { norm: "§ 27 Abs. 2 WoGG" },
      { norm: "§ 27 Abs. 3 WoGG" },
      { norm: "§ 50 Abs. 1 SGB X" },
    ],
    freitexte: [
      {
        id: "freitext-sachverhalt",
        original: true,
        kontext: "Sachverhalt",
        text:
          "Im Rahmen der Prüfung Ihres Weiterleistungsantrages vom 04.08.2026 wurde anhand der vorgelegten Verdienstbescheinigungen festgestellt, dass sich Ihr monatliches Gesamteinkommen ab dem 01.12.2025 dauerhaft um 218,00 Euro erhöht hat. Eine Mitteilung hierüber ist bei der Wohngeldbehörde nicht eingegangen.",
      },
    ],
  },
  nebenbestimmungen: [
    {
      bausteinId: "nebenbestimmung-zahlung",
      parameter: {
        aktenzeichen: "WG-2025-003912",
        konto: "DE00 0000 0000 0000 1234 00",
      },
    },
    { bausteinId: "nebenbestimmung-mitteilungspflicht-fortbestehen" },
  ],
  fristen: [
    {
      id: "frist-widerspruch",
      typ: "widerspruchsfrist",
      beginn: "Bekanntgabe des Bescheids",
      dauer: "P1M",
      beschreibung: "Widerspruch innerhalb eines Monats nach Bekanntgabe",
    },
    {
      id: "frist-zahlung",
      typ: "sonstige",
      beginn: "Bekanntgabe des Bescheids",
      dauer: "P1M",
      beschreibung:
        "Rückzahlung von 1.044,00 Euro innerhalb eines Monats nach Bekanntgabe, Ratenzahlung auf Antrag möglich",
    },
  ],
  rechtsbehelf: {
    art: "widerspruch",
    fristMonate: 1,
    stelle: {
      name: "Wohngeldbehörde der Stadt Musterstadt",
      anschrift: "Rathausplatz 1, 44100 Musterstadt",
    },
    form: ["schriftlich", "zur-niederschrift"],
    baustein: {
      bausteinId: "rechtsbehelfsbelehrung-widerspruch",
      parameter: {
        stelle: "Wohngeldbehörde der Stadt Musterstadt",
        anschrift: "Rathausplatz 1, 44100 Musterstadt",
      },
    },
  },
  zustellung: {
    art: "einfacher-brief",
    versanddatum: "2026-08-14",
    bekanntgabeFiktion: { bausteinId: "zustellung-bekanntgabe-fiktion" },
  },
};
