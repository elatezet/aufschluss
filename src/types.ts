// Typen des Bescheid-Datensatzes (Spiegel von bescheid.schema.json, v0).
// Wichtig: Der Datensatz enthaelt keine Sprache ausser den Freitext-Residuen –
// alle Formulierungen liegen als geprueftes Paar (amtlich/alltagssprachlich)
// in der Baustein-Bibliothek (data/bausteine.ts).

export interface Geldbetrag {
  betrag: number;
  waehrung: "EUR";
}

export interface Normbezug {
  norm: string;
  titel?: string;
}

export interface BausteinRef {
  bausteinId: string;
  parameter?: Record<string, string>;
}

/**
 * Fallindividuelle Passage (Sachverhalt, Ermessensbegruendung).
 * Freitext-Residual-Regel: wird in jedem Rendering woertlich uebernommen
 * und sichtbar als Originaltext markiert – nie uebersetzt.
 */
export interface Freitext {
  id: string;
  text: string;
  original: true;
  kontext?: string;
}

export type PositionsTyp =
  | "eingang"
  | "grenzwert"
  | "abzug"
  | "zwischenergebnis"
  | "ergebnis";

export interface BerechnungsPosition {
  id: string;
  /** Formatierter Wert des hartkodierten Musterfalls – keine Berechnungslogik. */
  wert: string;
  typ: PositionsTyp;
  normbezug?: Normbezug[];
}

export interface Frist {
  id: string;
  typ: "widerspruchsfrist" | "mitteilungspflicht" | "weiterleistungsantrag" | "sonstige";
  beginn?: string;
  dauer?: string;
  datum?: string;
  beschreibung: string;
}

export interface Bescheid {
  meta: {
    bescheidTyp: string;
    leistung: { name: string; rechtsgrundlage: string; fimLeistungsId?: string };
    aktenzeichen: string;
    datum: string;
    behoerde: {
      name: string;
      anschrift: string;
      kontakt?: string;
      sachbearbeitung?: string;
    };
    musterfall: boolean;
  };
  adressat: { name: string; anschrift: string };
  /** Betreffzeile als Baustein-Referenz. Wie alles Sprachliche liegt der
   *  Wortlaut in der Baustein-Bibliothek, nicht im Datensatz. */
  betreff?: BausteinRef;
  tenor: {
    entscheidung: "bewilligung" | "teilbewilligung" | "ablehnung" | "aufhebung" | "aenderung";
    leistungshoehe?: Geldbetrag;
    intervall?: "monatlich" | "jaehrlich" | "einmalig";
    bewilligungszeitraum?: { von: string; bis: string };
    normbezug?: Normbezug[];
    bausteine: BausteinRef[];
  };
  berechnung: {
    intro?: BausteinRef;
    positionen: BerechnungsPosition[];
  };
  begruendung: {
    bausteine: BausteinRef[];
    normbezug?: Normbezug[];
    freitexte?: Freitext[];
  };
  nebenbestimmungen: BausteinRef[];
  fristen: Frist[];
  rechtsbehelf: {
    art: "widerspruch" | "klage";
    fristMonate: number;
    stelle: { name: string; anschrift: string };
    form?: ("schriftlich" | "zur-niederschrift" | "elektronisch")[];
    baustein: BausteinRef;
  };
  zustellung: {
    art: "einfacher-brief" | "postzustellungsurkunde" | "elektronisch" | "abholung";
    versanddatum?: string;
    bekanntgabeFiktion?: BausteinRef;
  };
}
