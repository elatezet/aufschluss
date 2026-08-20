// MUSTERFALL – vollstaendig fiktiv.
// Person, Adresse, Aktenzeichen, IBAN und alle Betraege sind erfunden,
// aber an realistischen Groessenordnungen orientiert (Wohngeld 2026,
// 2-Personen-Haushalt, Mietenstufe IV). Die Werte sind hartkodiert:
// Der Demonstrator enthaelt bewusst KEINE Wohngeld-Berechnungslogik –
// er zeigt die Struktur des Bescheids, nicht die Berechnung.
//
// Struktur-Vorbild: klassischer Bescheidaufbau der deutschen
// Verwaltungspraxis (Kopf, Tenor, Berechnung, Nebenbestimmungen,
// Begruendung, Rechtsbehelfsbelehrung) und die Wohngeld-Systematik
// nach §§ 4, 5 bis 19, 25, 27 WoGG.

import type { Bescheid } from "../types";

export const musterfall: Bescheid = {
  meta: {
    bescheidTyp: "wohngeld-bewilligung",
    leistung: {
      name: "Wohngeld (Mietzuschuss)",
      rechtsgrundlage: "Wohngeldgesetz (WoGG)",
      // fimLeistungsId bewusst leer: Das Schema haelt das Feld als Anschluss an
      // den LeiKa-Leistungsschluessel vor. Der konkrete Schluessel fuer Wohngeld
      // ist hier nicht belegt, und eine plausibel aussehende 99er-Kennung waere
      // eine Erfindung. Wird nachgetragen, sobald am FIM-Portal geprueft.
      // TODO: VERIFY gegen fimportal.de/kataloge
    },
    aktenzeichen: "WG-2026-004711",
    datum: "2026-08-14",
    behoerde: {
      name: "Wohngeldbehörde der Stadt Musterstadt",
      anschrift: "Rathausplatz 1, 44100 Musterstadt",
      kontakt: "wohngeld@musterstadt.example.de, Telefon 0231 99999-0",
      sachbearbeitung: "Frau Schulte",
    },
    musterfall: true,
  },
  adressat: {
    name: "Maria Beispiel",
    anschrift: "Gartenstraße 12, 44100 Musterstadt",
  },
  tenor: {
    entscheidung: "bewilligung",
    leistungshoehe: { betrag: 174, waehrung: "EUR" },
    intervall: "monatlich",
    bewilligungszeitraum: { von: "2026-09-01", bis: "2027-08-31" },
    normbezug: [
      { norm: "§ 4 WoGG", titel: "Berechnungsgrößen des Wohngeldes" },
      { norm: "§ 19 Abs. 1 WoGG", titel: "Höhe des Wohngeldes" },
      { norm: "§ 25 WoGG", titel: "Bewilligungszeitraum" },
    ],
    bausteine: [
      {
        bausteinId: "tenor-bewilligung",
        parameter: {
          antragsdatum: "01.07.2026",
          von: "01.09.2026",
          bis: "31.08.2027",
          betrag: "174,00 Euro",
        },
      },
      {
        bausteinId: "tenor-zahlung",
        parameter: { iban: "DE00 0000 0000 0000 4711 00" },
      },
    ],
  },
  berechnung: {
    intro: { bausteinId: "berechnung-intro" },
    positionen: [
      { id: "haushaltsmitglieder", wert: "2", typ: "eingang", normbezug: [{ norm: "§§ 5–8 WoGG" }] },
      { id: "miete-monatlich", wert: "720,00 Euro", typ: "eingang", normbezug: [{ norm: "§ 9 WoGG" }] },
      { id: "hoechstbetrag-miete", wert: "768,60 Euro", typ: "grenzwert", normbezug: [{ norm: "§ 12 WoGG" }] },
      { id: "miete-beruecksichtigt", wert: "720,00 Euro", typ: "zwischenergebnis", normbezug: [{ norm: "§ 11 WoGG" }] },
      { id: "jahreseinkommen-brutto", wert: "26.400,00 Euro", typ: "eingang", normbezug: [{ norm: "§ 14 WoGG" }] },
      { id: "werbungskostenpauschale", wert: "1.230,00 Euro", typ: "abzug", normbezug: [{ norm: "§ 9a EStG" }] },
      { id: "pauschaler-abzug", wert: "7.551,00 Euro", typ: "abzug", normbezug: [{ norm: "§ 16 WoGG" }] },
      { id: "gesamteinkommen-monatlich", wert: "1.468,25 Euro", typ: "zwischenergebnis", normbezug: [{ norm: "§§ 13–15 WoGG" }] },
      { id: "wohngeld-monatlich", wert: "174,00 Euro", typ: "ergebnis", normbezug: [{ norm: "§ 19 Abs. 1 WoGG" }] },
    ],
  },
  begruendung: {
    bausteine: [{ bausteinId: "begruendung-intro" }],
    normbezug: [
      { norm: "§ 4 WoGG" },
      { norm: "§§ 5–8 WoGG" },
      { norm: "§§ 9–12 WoGG" },
      { norm: "§§ 13–18 WoGG" },
      { norm: "§ 19 Abs. 1 WoGG" },
    ],
    // Freitext-Residuen: fallindividuell, original = true.
    // Diese Passagen werden in JEDEM Rendering woertlich uebernommen
    // und sichtbar als Originaltext markiert – nie uebersetzt.
    freitexte: [
      {
        id: "ft-einmalzahlung",
        original: true,
        kontext: "begruendung",
        text: "Bei der Ermittlung des Jahreseinkommens wurde die mit Ihrem Schreiben vom 08.07.2026 nachgewiesene Einmalzahlung Ihres Arbeitgebers (Urlaubsgeld in Höhe von 600,00 Euro) gemäß § 15 Abs. 2 WoGG dem Bewilligungszeitraum zeitanteilig zugerechnet.",
      },
      {
        id: "ft-stellplatz",
        original: true,
        kontext: "begruendung",
        text: "Die von Ihnen geltend gemachten Aufwendungen für den angemieteten Stellplatz in Höhe von monatlich 35,00 Euro konnten nach § 9 Abs. 2 WoGG nicht als Miete berücksichtigt werden, da Aufwendungen für die Überlassung einer Garage oder eines Stellplatzes vom Mietbegriff des Wohngeldgesetzes ausgenommen sind.",
      },
    ],
  },
  nebenbestimmungen: [
    { bausteinId: "nebenbestimmung-mitteilungspflicht" },
    {
      bausteinId: "nebenbestimmung-weiterleistung",
      parameter: { bis: "31.08.2027", weiterantragAb: "01.07.2027" },
    },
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
      id: "frist-mitteilungspflicht",
      typ: "mitteilungspflicht",
      beginn: "laufend im Bewilligungszeitraum",
      beschreibung: "Änderungen (Haushalt, Einkommen +15 %, Miete −15 %) unverzüglich mitteilen",
    },
    {
      id: "frist-weiterleistungsantrag",
      typ: "weiterleistungsantrag",
      datum: "2027-07-01",
      beschreibung: "Weiterleistungsantrag ab 01.07.2027 empfohlen (Bewilligung endet 31.08.2027)",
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
