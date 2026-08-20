// Baustein-Bibliothek: juristisch freigegebene Textbaustein-Paare.
//
// Jeder Baustein existiert in zwei Fassungen, die aus denselben Parametern
// deterministisch denselben Sachinhalt erzeugen:
//   amtlich  – rechtssichere Fassung (der heutige Bescheidtext)
//   alltag   – alltagssprachliche Fassung (adressatenorientiert)
//
// Im Zielbild entstehen die Alltagssprache-Fassungen redaktionell zur
// Build-Zeit (LLM-gestuetzt) und werden einmal juristisch freigegeben –
// danach werden sie tausendfach deterministisch ausgespielt. Zur Laufzeit
// wird hier nichts generiert. Fallindividuelle Passagen sind keine
// Bausteine: sie bleiben Freitext-Residuen (siehe musterfall.ts) und
// werden nie uebersetzt.

export type Params = Record<string, string>;

export interface BausteinPaar {
  id: string;
  amtlich: (p: Params) => string;
  alltag: (p: Params) => string;
}

const bausteine: BausteinPaar[] = [
  {
    id: "betreff-wohngeld-bewilligung",
    amtlich: (p) =>
      `Ihr Antrag auf Wohngeld (Mietzuschuss) vom ${p.antragsdatum} – Bewilligungsbescheid`,
    alltag: (p) => `Ihr Wohngeld-Antrag vom ${p.antragsdatum}: Sie bekommen Wohngeld`,
  },
  {
    id: "tenor-bewilligung",
    amtlich: (p) =>
      `Auf Ihren Antrag vom ${p.antragsdatum} wird Ihnen gemäß §§ 4 und 19 des Wohngeldgesetzes (WoGG) für den Bewilligungszeitraum vom ${p.von} bis zum ${p.bis} Wohngeld als Mietzuschuss in Höhe von monatlich ${p.betrag} bewilligt.`,
    alltag: (p) =>
      `Sie bekommen Wohngeld: ${p.betrag} im Monat. Das Geld erhalten Sie vom ${p.von} bis zum ${p.bis}, also für 12 Monate.`,
  },
  {
    id: "tenor-zahlung",
    amtlich: (p) =>
      `Das Wohngeld wird monatlich im Voraus auf das von Ihnen angegebene Konto (IBAN ${p.iban}) überwiesen.`,
    alltag: (p) =>
      `Wir überweisen das Geld immer am Monatsanfang auf Ihr Konto (IBAN ${p.iban}).`,
  },
  {
    id: "berechnung-intro",
    amtlich: () =>
      `Der Berechnung des Wohngeldes liegen nach § 4 WoGG die Anzahl der zu berücksichtigenden Haushaltsmitglieder, das monatliche Gesamteinkommen sowie die zu berücksichtigende Miete zugrunde. Die Berechnung ergibt sich im Einzelnen aus der nachstehenden Aufstellung.`,
    alltag: () =>
      `So haben wir Ihr Wohngeld berechnet. Drei Dinge zählen: wie viele Personen in Ihrem Haushalt leben, wie viel Einkommen Ihr Haushalt hat und wie hoch Ihre Miete ist. Die einzelnen Schritte sehen Sie in dieser Tabelle.`,
  },
  {
    id: "begruendung-intro",
    amtlich: () =>
      `Nach § 4 WoGG richtet sich das Wohngeld nach der Anzahl der zu berücksichtigenden Haushaltsmitglieder (§§ 5 bis 8 WoGG), dem monatlichen Gesamteinkommen (§§ 13 bis 18 WoGG) sowie der zu berücksichtigenden Miete (§§ 9 bis 12 WoGG). Die Höhe des Wohngeldes ergibt sich aus der Formel nach § 19 Abs. 1 WoGG. Die Anspruchsvoraussetzungen liegen vor; die Berechnung führt zu dem im Tenor genannten Betrag.`,
    alltag: () =>
      `Warum bekommen Sie genau diesen Betrag? Das Wohngeldgesetz legt fest, wie gerechnet wird. Wir haben Ihre Angaben geprüft: Sie erfüllen die Voraussetzungen. Aus Ihrem Einkommen, Ihrer Miete und der Größe Ihres Haushalts ergibt sich der Betrag oben. Jeden Rechenschritt finden Sie im Abschnitt "Berechnung".`,
  },
  {
    id: "nebenbestimmung-mitteilungspflicht",
    amtlich: () =>
      `Sie sind nach § 27 Abs. 3 WoGG verpflichtet, der Wohngeldbehörde unverzüglich mitzuteilen, wenn sich während des Bewilligungszeitraums die Zahl der zu berücksichtigenden Haushaltsmitglieder verringert, das monatliche Gesamteinkommen um mehr als 15 Prozent erhöht oder die zu berücksichtigende Miete um mehr als 15 Prozent verringert. Die Verletzung der Mitteilungspflicht kann zur Rückforderung überzahlten Wohngeldes führen und als Ordnungswidrigkeit geahndet werden.`,
    alltag: () =>
      `Bitte melden Sie uns sofort, wenn sich bei Ihnen etwas ändert: wenn eine Person aus Ihrem Haushalt auszieht, wenn Ihr Einkommen deutlich steigt (um mehr als 15 Prozent) oder wenn Ihre Miete deutlich sinkt (um mehr als 15 Prozent). Das ist wichtig: Wenn Sie es nicht melden, müssen Sie zu viel gezahltes Wohngeld zurückzahlen. Es kann auch ein Bußgeld geben.`,
  },
  {
    id: "nebenbestimmung-weiterleistung",
    amtlich: () =>
      `Das Wohngeld wird längstens bis zum Ende des Bewilligungszeitraums geleistet. Wird die Weiterleistung von Wohngeld begehrt, ist ein erneuter Antrag zu stellen; dieser soll frühestens zwei Monate vor Ablauf des Bewilligungszeitraums gestellt werden (§ 25 Abs. 4 WoGG).`,
    alltag: (p) =>
      `Das Wohngeld endet am ${p.bis}. Wenn Sie danach weiter Wohngeld möchten, stellen Sie bitte rechtzeitig einen neuen Antrag – am besten ab dem ${p.weiterantragAb}, also etwa zwei Monate vor dem Ende.`,
  },
  {
    id: "rechtsbehelfsbelehrung-widerspruch",
    amtlich: (p) =>
      `Gegen diesen Bescheid kann innerhalb eines Monats nach Bekanntgabe Widerspruch erhoben werden. Der Widerspruch ist schriftlich oder zur Niederschrift bei der ${p.stelle}, ${p.anschrift}, einzulegen.`,
    alltag: (p) =>
      `Sie sind mit dieser Entscheidung nicht einverstanden? Dann können Sie Widerspruch einlegen. Das heißt: Sie teilen uns schriftlich mit, dass wir noch einmal prüfen sollen. Dafür haben Sie einen Monat Zeit, gerechnet ab dem Tag, an dem dieser Bescheid bei Ihnen angekommen ist. Schreiben Sie an: ${p.stelle}, ${p.anschrift}. Sie können auch persönlich vorbeikommen – dann nehmen wir Ihren Widerspruch dort auf.`,
  },
  {
    id: "zustellung-bekanntgabe-fiktion",
    amtlich: () =>
      `Dieser Bescheid gilt gemäß § 41 Abs. 2 VwVfG am dritten Tag nach der Aufgabe zur Post als bekannt gegeben.`,
    alltag: () =>
      `Dieser Bescheid gilt drei Tage nach dem Versand als angekommen. Ab dann laufen die Fristen – zum Beispiel die Frist für einen Widerspruch.`,
  },
  {
    id: "gruss",
    amtlich: (p) => `Mit freundlichen Grüßen\nIm Auftrag\n${p.sachbearbeitung}`,
    alltag: (p) => `Freundliche Grüße\n${p.sachbearbeitung}\nIhre Wohngeldbehörde`,
  },
];

export const bausteinIndex: Map<string, BausteinPaar> = new Map(
  bausteine.map((b) => [b.id, b])
);

// Label-Paare fuer Berechnungspositionen. Auch sie sind gepruefte
// Sprachbausteine – der Datensatz referenziert nur die Positions-ID.
export interface PositionsLabel {
  amtlich: string;
  alltag: string;
}

export const positionsLabels: Record<string, PositionsLabel> = {
  haushaltsmitglieder: {
    amtlich: "Zu berücksichtigende Haushaltsmitglieder (§§ 5 bis 8 WoGG)",
    alltag: "Personen in Ihrem Haushalt, die mitzählen",
  },
  "miete-monatlich": {
    amtlich: "Monatliche Miete ohne Heizkosten (§ 9 WoGG)",
    alltag: "Ihre Miete ohne Heizkosten",
  },
  "hoechstbetrag-miete": {
    amtlich:
      "Höchstbetrag nach § 12 WoGG (Mietenstufe IV, 2 Haushaltsmitglieder) einschließlich Entlastung bei den Heizkosten",
    alltag: "Obergrenze für die Miete, die wir für Ihren Wohnort anrechnen dürfen",
  },
  "miete-beruecksichtigt": {
    amtlich: "Zu berücksichtigende Miete (M)",
    alltag: "Miete, mit der wir rechnen",
  },
  "jahreseinkommen-brutto": {
    amtlich: "Jahreseinkommen aus nichtselbständiger Arbeit (§ 14 WoGG)",
    alltag: "Ihr Brutto-Einkommen im Jahr",
  },
  werbungskostenpauschale: {
    amtlich: "abzüglich Werbungskostenpauschale (§ 14 WoGG i. V. m. § 9a EStG)",
    alltag: "minus Pauschale für Kosten rund um die Arbeit",
  },
  "pauschaler-abzug": {
    amtlich:
      "abzüglich pauschaler Abzug von 30 Prozent (§ 16 WoGG: Steuern, Kranken- und Rentenversicherung)",
    alltag: "minus 30 Prozent, weil Sie Steuern, Kranken- und Rentenversicherung zahlen",
  },
  "gesamteinkommen-monatlich": {
    amtlich: "Monatliches Gesamteinkommen (Y, §§ 13 bis 15 WoGG)",
    alltag: "Einkommen pro Monat, mit dem wir rechnen",
  },
  "wohngeld-monatlich": {
    amtlich: "Monatliches Wohngeld nach § 19 Abs. 1 WoGG (gerundet)",
    alltag: "Ihr Wohngeld pro Monat",
  },
};

// Ueberschriften-Paare fuer die Dokument-Abschnitte.
export const abschnittsTitel: Record<string, PositionsLabel> = {
  tenor: { amtlich: "Bescheid", alltag: "Unsere Entscheidung" },
  berechnung: { amtlich: "Berechnung", alltag: "So haben wir gerechnet" },
  nebenbestimmungen: {
    amtlich: "Nebenbestimmungen und Hinweise",
    alltag: "Das müssen Sie beachten",
  },
  begruendung: { amtlich: "Begründung", alltag: "Warum wir so entschieden haben" },
  rechtsbehelfsbelehrung: {
    amtlich: "Rechtsbehelfsbelehrung",
    alltag: "Ihre Rechte: Widerspruch",
  },
  zustellung: { amtlich: "Bekanntgabe", alltag: "Ab wann dieser Bescheid gilt" },
};
