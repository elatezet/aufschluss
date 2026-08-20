// Baustein-Bibliothek: juristisch freigegebene Textbaustein-Paare.
//
// Jeder Baustein existiert in zwei Fassungen, die aus denselben Parametern
// deterministisch denselben Sachinhalt erzeugen:
//   amtlich  – rechtssichere Fassung (der heutige Bescheidtext)
//   alltag   – alltagssprachliche Fassung (adressatenorientiert)
//   en       – englische Fassung
//
// Mehrsprachigkeit ist in diesem Modell keine Uebersetzung des fertigen
// Bescheids, sondern eine weitere Spalte im selben gepruefen Baustein: einmal
// freigegeben, danach deterministisch ausgespielt. Die englischen Fassungen
// hier sind Beispieltexte OHNE juristische Freigabe; die Freigabe ist Teil der
// Foerderphase.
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
  /** Englische Fassung. Im Zielbild eine weitere gepruefte Spalte desselben
   *  Bausteins, hier eine Beispieluebersetzung ohne juristische Freigabe. */
  en: (p: Params) => string;
}

const bausteine: BausteinPaar[] = [
  {
    id: "betreff-wohngeld-bewilligung",
    amtlich: (p) =>
      `Ihr Antrag auf Wohngeld (Mietzuschuss) vom ${p.antragsdatum} – Bewilligungsbescheid`,
    alltag: (p) => `Ihr Wohngeld-Antrag vom ${p.antragsdatum}: Sie bekommen Wohngeld`,
    en: (p) =>
      `Your housing benefit application (rent subsidy) of ${p.antragsdatum}: approved`,
  },
  {
    id: "tenor-bewilligung",
    amtlich: (p) =>
      `Auf Ihren Antrag vom ${p.antragsdatum} wird Ihnen gemäß §§ 4 und 19 des Wohngeldgesetzes (WoGG) für den Bewilligungszeitraum vom ${p.von} bis zum ${p.bis} Wohngeld als Mietzuschuss in Höhe von monatlich ${p.betrag} bewilligt.`,
    alltag: (p) =>
      `Sie bekommen Wohngeld: ${p.betrag} im Monat. Das Geld erhalten Sie vom ${p.von} bis zum ${p.bis}, also für 12 Monate.`,
    en: (p) =>
      `Following your application of ${p.antragsdatum}, you are granted housing benefit as a rent subsidy of ${p.betrag} per month for the period from ${p.von} to ${p.bis}, under sections 4 and 19 of the German Housing Benefit Act (WoGG).`,
  },
  {
    id: "tenor-zahlung",
    amtlich: (p) =>
      `Das Wohngeld wird monatlich im Voraus auf das von Ihnen angegebene Konto (IBAN ${p.iban}) überwiesen.`,
    alltag: (p) =>
      `Wir überweisen das Geld immer am Monatsanfang auf Ihr Konto (IBAN ${p.iban}).`,
    en: (p) =>
      `The amount is transferred to the account you gave us (IBAN ${p.iban}) at the start of each month.`,
  },
  {
    id: "berechnung-intro",
    amtlich: () =>
      `Der Berechnung des Wohngeldes liegen nach § 4 WoGG die Anzahl der zu berücksichtigenden Haushaltsmitglieder, das monatliche Gesamteinkommen sowie die zu berücksichtigende Miete zugrunde. Die Berechnung ergibt sich im Einzelnen aus der nachstehenden Aufstellung.`,
    alltag: () =>
      `So haben wir Ihr Wohngeld berechnet. Drei Dinge zählen: wie viele Personen in Ihrem Haushalt leben, wie viel Einkommen Ihr Haushalt hat und wie hoch Ihre Miete ist. Die einzelnen Schritte sehen Sie in dieser Tabelle.`,
    en: () =>
      `Three figures determine your housing benefit under section 4 WoGG: how many household members are counted, your total monthly household income, and the rent that can be taken into account. The table below shows each step.`,
  },
  {
    id: "begruendung-intro",
    amtlich: () =>
      `Nach § 4 WoGG richtet sich das Wohngeld nach der Anzahl der zu berücksichtigenden Haushaltsmitglieder (§§ 5 bis 8 WoGG), dem monatlichen Gesamteinkommen (§§ 13 bis 18 WoGG) sowie der zu berücksichtigenden Miete (§§ 9 bis 12 WoGG). Die Höhe des Wohngeldes ergibt sich aus der Formel nach § 19 Abs. 1 WoGG. Die Anspruchsvoraussetzungen liegen vor; die Berechnung führt zu dem im Tenor genannten Betrag.`,
    alltag: () =>
      `Warum bekommen Sie genau diesen Betrag? Das Wohngeldgesetz legt fest, wie gerechnet wird. Wir haben Ihre Angaben geprüft: Sie erfüllen die Voraussetzungen. Aus Ihrem Einkommen, Ihrer Miete und der Größe Ihres Haushalts ergibt sich der Betrag oben. Jeden Rechenschritt finden Sie im Abschnitt "Berechnung".`,
    en: () =>
      `The Housing Benefit Act sets out how the amount is calculated. We checked your information and you meet the requirements. The amount above follows from your income, your rent and the size of your household. Every step is shown in the calculation section.`,
  },
  {
    id: "nebenbestimmung-mitteilungspflicht",
    amtlich: () =>
      `Sie sind nach § 27 Abs. 3 WoGG verpflichtet, der Wohngeldbehörde unverzüglich mitzuteilen, wenn sich während des Bewilligungszeitraums die Zahl der zu berücksichtigenden Haushaltsmitglieder verringert, das monatliche Gesamteinkommen um mehr als 15 Prozent erhöht oder die zu berücksichtigende Miete um mehr als 15 Prozent verringert. Die Verletzung der Mitteilungspflicht kann zur Rückforderung überzahlten Wohngeldes führen und als Ordnungswidrigkeit geahndet werden.`,
    alltag: () =>
      `Bitte melden Sie uns sofort, wenn sich bei Ihnen etwas ändert: wenn eine Person aus Ihrem Haushalt auszieht, wenn Ihr Einkommen deutlich steigt (um mehr als 15 Prozent) oder wenn Ihre Miete deutlich sinkt (um mehr als 15 Prozent). Das ist wichtig: Wenn Sie es nicht melden, müssen Sie zu viel gezahltes Wohngeld zurückzahlen. Es kann auch ein Bußgeld geben.`,
    en: () =>
      `Please tell us immediately if something changes: if a person moves out of your household, if your income rises by more than 15 percent, or if your rent falls by more than 15 percent. This matters. If you do not report it, you will have to repay housing benefit you were not entitled to, and a fine is possible.`,
  },
  {
    id: "nebenbestimmung-weiterleistung",
    amtlich: () =>
      `Das Wohngeld wird längstens bis zum Ende des Bewilligungszeitraums geleistet. Wird die Weiterleistung von Wohngeld begehrt, ist ein erneuter Antrag zu stellen; dieser soll frühestens zwei Monate vor Ablauf des Bewilligungszeitraums gestellt werden (§ 25 Abs. 4 WoGG).`,
    alltag: (p) =>
      `Das Wohngeld endet am ${p.bis}. Wenn Sie danach weiter Wohngeld möchten, stellen Sie bitte rechtzeitig einen neuen Antrag – am besten ab dem ${p.weiterantragAb}, also etwa zwei Monate vor dem Ende.`,
    en: (p) =>
      `Your housing benefit ends on ${p.bis}. If you want to keep receiving it afterwards, please apply again in good time, ideally from ${p.weiterantragAb}, about two months before it ends.`,
  },
  {
    id: "betreff-wohngeld-aufhebung",
    amtlich: (p) =>
      `Wohngeld für den Bewilligungszeitraum ${p.von} bis ${p.bis} – Aufhebung und Rückforderung`,
    alltag: () => `Sie müssen Wohngeld zurückzahlen`,
    en: (p) =>
      `Housing benefit for the period ${p.von} to ${p.bis}: withdrawal and repayment`,
  },
  {
    id: "tenor-aufhebung",
    amtlich: (p) =>
      `Der Bewilligungsbescheid vom ${p.bescheiddatum} wird nach § 27 Abs. 2 des Wohngeldgesetzes (WoGG) mit Wirkung ab dem ${p.aenderungAb} aufgehoben. Für die Zeit ab diesem Zeitpunkt beträgt der Wohngeldanspruch monatlich ${p.neu} statt bisher ${p.bisher}.`,
    alltag: (p) =>
      `Ihr Einkommen ist ab dem ${p.aenderungAb} gestiegen. Damit stand Ihnen ab diesem Tag weniger Wohngeld zu: ${p.neu} im Monat statt ${p.bisher}. Deshalb heben wir die alte Entscheidung ab diesem Tag auf.`,
    en: (p) =>
      `Your income rose from ${p.aenderungAb}. From that date you were entitled to less housing benefit: ${p.neu} per month instead of ${p.bisher}. The earlier decision is therefore withdrawn from that date.`,
  },
  {
    id: "tenor-rueckforderung",
    amtlich: (p) =>
      `Das für den Zeitraum ${p.zeitraum} überzahlte Wohngeld in Höhe von ${p.summe} ist nach § 50 Abs. 1 des Zehnten Buches Sozialgesetzbuch (SGB X) zu erstatten. Der Betrag ist innerhalb eines Monats nach Bekanntgabe dieses Bescheides auf das unten genannte Konto zu zahlen.`,
    alltag: (p) =>
      `Sie haben deshalb ${p.summe} zu viel bekommen, verteilt auf den Zeitraum ${p.zeitraum}. Diesen Betrag müssen Sie zurückzahlen. Sie haben dafür einen Monat Zeit, gerechnet ab dem Tag, an dem dieser Brief bei Ihnen angekommen ist.`,
    en: (p) =>
      `You received ${p.summe} more than you were entitled to, spread over the period ${p.zeitraum}. You have to repay this amount. You have one month from the day this letter reached you.`,
  },
  {
    id: "berechnung-intro-rueckforderung",
    amtlich: () =>
      `Die Höhe der Überzahlung ergibt sich aus der Differenz zwischen dem bewilligten und dem nach den geänderten Verhältnissen zustehenden monatlichen Wohngeld, multipliziert mit der Zahl der betroffenen Monate.`,
    alltag: () =>
      `So kommt der Betrag zustande: Wir vergleichen, was Sie bekommen haben, mit dem, was Ihnen zustand. Die Differenz rechnen wir für jeden betroffenen Monat zusammen.`,
    en: () =>
      `This is how the amount arises: we compare what you received with what you were entitled to. The difference is added up for every month affected.`,
  },
  {
    id: "begruendung-aufhebung",
    amtlich: () =>
      `Nach § 27 Abs. 3 WoGG ist eine nicht nur vorübergehende Erhöhung des monatlichen Gesamteinkommens unverzüglich mitzuteilen. Diese Mitteilung ist nicht erfolgt. Nach § 27 Abs. 2 WoGG ist bei einer Änderung der Verhältnisse von Amts wegen unter Aufhebung des Bewilligungsbescheides neu zu entscheiden. Soweit ein Verwaltungsakt aufgehoben worden ist, sind bereits erbrachte Leistungen nach § 50 Abs. 1 SGB X zu erstatten.`,
    alltag: () =>
      `Warum fordern wir das Geld zurück? Wenn Ihr Einkommen dauerhaft steigt, müssen Sie uns das sofort mitteilen. Das steht im Wohngeldgesetz. Diese Mitteilung haben wir nicht erhalten. Wir müssen die alte Entscheidung dann von uns aus ändern und dürfen nur das Wohngeld behalten lassen, das Ihnen tatsächlich zustand. Den Rest müssen wir zurückfordern, auch das ist gesetzlich vorgeschrieben.`,
    en: () =>
      `Why are we asking for the money back? If your income rises for the longer term, you have to tell us immediately. That is set out in the Housing Benefit Act. We did not receive this notification. We then have to change the earlier decision ourselves, and we may only leave you the housing benefit you were actually entitled to. The rest has to be reclaimed, and that too is required by law.`,
  },
  {
    id: "nebenbestimmung-zahlung",
    amtlich: (p) =>
      `Die Zahlung ist unter Angabe des Aktenzeichens ${p.aktenzeichen} auf das Konto ${p.konto} zu leisten. Können Sie den Betrag nicht in einer Summe aufbringen, kann auf Antrag eine Ratenzahlung eingeräumt werden.`,
    alltag: (p) =>
      `Bitte überweisen Sie den Betrag auf das Konto ${p.konto} und geben Sie dabei das Aktenzeichen ${p.aktenzeichen} an. Wenn Sie den Betrag nicht auf einmal zahlen können, melden Sie sich bei uns: Ratenzahlung ist möglich.`,
    en: (p) =>
      `Please transfer the amount to account ${p.konto} and state the file reference ${p.aktenzeichen}. If you cannot pay it in one sum, get in touch with us: payment in instalments is possible.`,
  },
  {
    id: "nebenbestimmung-mitteilungspflicht-fortbestehen",
    amtlich: () =>
      `Die Mitteilungspflicht nach § 27 Abs. 3 WoGG besteht für laufende und künftige Bewilligungszeiträume unverändert fort.`,
    alltag: () =>
      `Die Pflicht, uns Änderungen zu melden, gilt weiter. Sie betrifft jeden künftigen Bewilligungszeitraum.`,
    en: () =>
      `Your duty to report changes to us continues. It applies to every future benefit period.`,
  },
  {
    id: "rechtsbehelfsbelehrung-widerspruch",
    amtlich: (p) =>
      `Gegen diesen Bescheid kann innerhalb eines Monats nach Bekanntgabe Widerspruch erhoben werden. Der Widerspruch ist schriftlich oder zur Niederschrift bei der ${p.stelle}, ${p.anschrift}, einzulegen.`,
    alltag: (p) =>
      `Sie sind mit dieser Entscheidung nicht einverstanden? Dann können Sie Widerspruch einlegen. Das heißt: Sie teilen uns schriftlich mit, dass wir noch einmal prüfen sollen. Dafür haben Sie einen Monat Zeit, gerechnet ab dem Tag, an dem dieser Bescheid bei Ihnen angekommen ist. Schreiben Sie an: ${p.stelle}, ${p.anschrift}. Sie können auch persönlich vorbeikommen – dann nehmen wir Ihren Widerspruch dort auf.`,
    en: (p) =>
      `Do you disagree with this decision? You can object to it. That means you tell us in writing that we should look at it again. You have one month, counted from the day this notice reached you. Write to: ${p.stelle}, ${p.anschrift}. You can also come in person, and we will record your objection there.`,
  },
  {
    id: "zustellung-bekanntgabe-fiktion",
    amtlich: () =>
      `Dieser Bescheid gilt gemäß § 41 Abs. 2 VwVfG am dritten Tag nach der Aufgabe zur Post als bekannt gegeben.`,
    alltag: () =>
      `Dieser Bescheid gilt drei Tage nach dem Versand als angekommen. Ab dann laufen die Fristen – zum Beispiel die Frist für einen Widerspruch.`,
    en: () =>
      `This notice counts as delivered three days after it was posted. Deadlines start from that date, for example the deadline for an objection.`,
  },
  {
    id: "gruss",
    amtlich: (p) => `Mit freundlichen Grüßen\nIm Auftrag\n${p.sachbearbeitung}`,
    alltag: (p) => `Freundliche Grüße\n${p.sachbearbeitung}\nIhre Wohngeldbehörde`,
    en: (p) => `Kind regards\n${p.sachbearbeitung}\nYour housing benefit office`,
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
  en: string;
}

export const positionsLabels: Record<string, PositionsLabel> = {
  "wohngeld-bisher": {
    amtlich: "Bewilligtes Wohngeld je Monat",
    alltag: "Wohngeld, das Sie bekommen haben",
    en: "Housing benefit you received",
  },
  "wohngeld-neu": {
    amtlich: "Zustehendes Wohngeld je Monat",
    alltag: "Wohngeld, das Ihnen zustand",
    en: "Housing benefit you were entitled to",
  },
  "ueberzahlung-monat": {
    amtlich: "Überzahlung je Monat",
    alltag: "Zu viel gezahlt pro Monat",
    en: "Overpaid each month",
  },
  "betroffene-monate": {
    amtlich: "Zahl der betroffenen Monate",
    alltag: "Betroffene Monate",
    en: "Months affected",
  },
  "rueckforderung-summe": {
    amtlich: "Rückforderungsbetrag",
    alltag: "Diesen Betrag müssen Sie zurückzahlen",
    en: "Amount you have to repay",
  },
  haushaltsmitglieder: {
    amtlich: "Zu berücksichtigende Haushaltsmitglieder (§§ 5 bis 8 WoGG)",
    alltag: "Personen in Ihrem Haushalt, die mitzählen",
    en: "People in your household who count",
  },
  "miete-monatlich": {
    amtlich: "Monatliche Miete ohne Heizkosten (§ 9 WoGG)",
    alltag: "Ihre Miete ohne Heizkosten",
    en: "Your rent, not counting heating",
  },
  "hoechstbetrag-miete": {
    amtlich:
      "Höchstbetrag nach § 12 WoGG (Mietenstufe IV, 2 Haushaltsmitglieder) einschließlich Entlastung bei den Heizkosten",
    alltag: "Obergrenze für die Miete, die wir für Ihren Wohnort anrechnen dürfen",
    en: "Upper limit for the rent we may count where you live",
  },
  "miete-beruecksichtigt": {
    amtlich: "Zu berücksichtigende Miete (M)",
    alltag: "Miete, mit der wir rechnen",
    en: "Rent we calculate with",
  },
  "jahreseinkommen-brutto": {
    amtlich: "Jahreseinkommen aus nichtselbständiger Arbeit (§ 14 WoGG)",
    alltag: "Ihr Brutto-Einkommen im Jahr",
    en: "Your gross income for the year",
  },
  werbungskostenpauschale: {
    amtlich: "abzüglich Werbungskostenpauschale (§ 14 WoGG i. V. m. § 9a EStG)",
    alltag: "minus Pauschale für Kosten rund um die Arbeit",
    en: "minus the standard allowance for work-related costs",
  },
  "pauschaler-abzug": {
    amtlich:
      "abzüglich pauschaler Abzug von 30 Prozent (§ 16 WoGG: Steuern, Kranken- und Rentenversicherung)",
    alltag: "minus 30 Prozent, weil Sie Steuern, Kranken- und Rentenversicherung zahlen",
    en: "minus 30 percent, because you pay tax, health and pension insurance",
  },
  "gesamteinkommen-monatlich": {
    amtlich: "Monatliches Gesamteinkommen (Y, §§ 13 bis 15 WoGG)",
    alltag: "Einkommen pro Monat, mit dem wir rechnen",
    en: "Income per month we calculate with",
  },
  "wohngeld-monatlich": {
    amtlich: "Monatliches Wohngeld nach § 19 Abs. 1 WoGG (gerundet)",
    alltag: "Ihr Wohngeld pro Monat",
    en: "Your housing benefit per month",
  },
};

// Ueberschriften-Paare fuer die Dokument-Abschnitte.
export const abschnittsTitel: Record<string, PositionsLabel> = {
  tenor: { amtlich: "Bescheid", alltag: "Unsere Entscheidung", en: "Decision" },
  berechnung: { amtlich: "Berechnung", alltag: "So haben wir gerechnet", en: "How we calculated it" },
  nebenbestimmungen: {
    amtlich: "Nebenbestimmungen und Hinweise",
    alltag: "Das müssen Sie beachten", en: "What you need to observe" },
  begruendung: { amtlich: "Begründung", alltag: "Warum wir so entschieden haben", en: "Why we decided this way" },
  rechtsbehelfsbelehrung: {
    amtlich: "Rechtsbehelfsbelehrung",
    alltag: "Ihre Rechte: Widerspruch", en: "Your rights: objection" },
  zustellung: { amtlich: "Bekanntgabe", alltag: "Ab wann dieser Bescheid gilt", en: "When this notice takes effect" },
};
