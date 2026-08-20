// Deterministischer Multi-Renderer.
//
// Beide Textfassungen (amtlich, alltagssprachlich) entstehen aus denselben
// Schema-Feldern des Bescheid-Datensatzes: Der Renderer laeuft ueber die
// Baustein-Referenzen im Datensatz, schlaegt das gepruefte Sprachpaar in der
// Baustein-Bibliothek nach und setzt die Parameter ein. Es gibt keinen
// generativen Schritt zur Laufzeit.
//
// Freitext-Residual-Regel: Passagen mit original = true werden als eigener
// Blocktyp durchgereicht und in der Alltagssprache-Ansicht sichtbar als
// Originaltext markiert – nie uebersetzt.

import type { Bescheid, BausteinRef } from "../types";
import { bausteinIndex, positionsLabels, abschnittsTitel } from "../data/bausteine";

export type Sprachmodus = "amtlich" | "alltag" | "en";

export type Block =
  | { kind: "absatz"; text: string }
  | { kind: "original"; text: string; id: string }
  | { kind: "tabelle"; zeilen: TabellenZeile[] }
  | { kind: "normliste"; normen: string[] };

export interface TabellenZeile {
  label: string;
  wert: string;
  norm?: string;
  typ: string;
}

export interface Abschnitt {
  id: string;
  titel: string;
  blocks: Block[];
}

function textAus(ref: BausteinRef, modus: Sprachmodus): string {
  const paar = bausteinIndex.get(ref.bausteinId);
  if (!paar) {
    throw new Error(`Unbekannter Baustein: ${ref.bausteinId}`);
  }
  return paar[modus](ref.parameter ?? {});
}

export function betreff(b: Bescheid, modus: Sprachmodus): string {
  if (b.betreff) return textAus(b.betreff, modus);
  // Rueckfall fuer Datensaetze ohne eigenes Betreff-Feld: Antragsdatum aus dem
  // Tenor-Baustein wiederverwenden, damit es nur eine Quelle gibt.
  const antragsdatum =
    b.tenor.bausteine.find((r) => r.parameter?.antragsdatum)?.parameter
      ?.antragsdatum ?? "";
  return textAus(
    { bausteinId: "betreff-wohngeld-bewilligung", parameter: { antragsdatum } },
    modus
  );
}

export function renderAbschnitte(b: Bescheid, modus: Sprachmodus): Abschnitt[] {
  const abschnitte: Abschnitt[] = [];

  // 1. Tenor
  abschnitte.push({
    id: "tenor",
    titel: abschnittsTitel.tenor[modus],
    blocks: b.tenor.bausteine.map((ref) => ({
      kind: "absatz",
      text: textAus(ref, modus),
    })),
  });

  // 2. Berechnung
  const berechnungBlocks: Block[] = [];
  if (b.berechnung.intro) {
    berechnungBlocks.push({ kind: "absatz", text: textAus(b.berechnung.intro, modus) });
  }
  berechnungBlocks.push({
    kind: "tabelle",
    zeilen: b.berechnung.positionen.map((pos) => {
      const label = positionsLabels[pos.id];
      return {
        label: label ? label[modus] : pos.id,
        wert: pos.wert,
        norm:
          modus === "amtlich"
            ? pos.normbezug?.map((n) => n.norm).join(", ")
            : undefined,
        typ: pos.typ,
      };
    }),
  });
  abschnitte.push({
    id: "berechnung",
    titel: abschnittsTitel.berechnung[modus],
    blocks: berechnungBlocks,
  });

  // 3. Nebenbestimmungen
  abschnitte.push({
    id: "nebenbestimmungen",
    titel: abschnittsTitel.nebenbestimmungen[modus],
    blocks: b.nebenbestimmungen.map((ref) => ({
      kind: "absatz",
      text: textAus(ref, modus),
    })),
  });

  // 4. Begruendung: Bausteine + Normbezuege + Freitext-Residuen
  const begruendungBlocks: Block[] = b.begruendung.bausteine.map((ref) => ({
    kind: "absatz",
    text: textAus(ref, modus),
  }));
  if (modus === "amtlich" && b.begruendung.normbezug) {
    begruendungBlocks.push({
      kind: "normliste",
      normen: b.begruendung.normbezug.map((n) => n.norm),
    });
  }
  for (const ft of b.begruendung.freitexte ?? []) {
    // Freitext-Residual: in beiden Modi woertlich – im Alltagsmodus
    // uebernimmt die UI die sichtbare Originaltext-Markierung.
    begruendungBlocks.push({ kind: "original", text: ft.text, id: ft.id });
  }
  abschnitte.push({
    id: "begruendung",
    titel: abschnittsTitel.begruendung[modus],
    blocks: begruendungBlocks,
  });

  // 5. Bekanntgabe / Zustellung
  if (b.zustellung.bekanntgabeFiktion) {
    abschnitte.push({
      id: "zustellung",
      titel: abschnittsTitel.zustellung[modus],
      blocks: [
        { kind: "absatz", text: textAus(b.zustellung.bekanntgabeFiktion, modus) },
      ],
    });
  }

  // 6. Rechtsbehelfsbelehrung
  abschnitte.push({
    id: "rechtsbehelfsbelehrung",
    titel: abschnittsTitel.rechtsbehelfsbelehrung[modus],
    blocks: [{ kind: "absatz", text: textAus(b.rechtsbehelf.baustein, modus) }],
  });

  return abschnitte;
}

export function grussformel(b: Bescheid, modus: Sprachmodus): string {
  return textAus(
    {
      bausteinId: "gruss",
      parameter: { sachbearbeitung: b.meta.behoerde.sachbearbeitung ?? "" },
    },
    modus
  );
}

/** Gesamten gerenderten Text als String (fuer Lesbarkeitsmetriken). */
export function alsFliesstext(b: Bescheid, modus: Sprachmodus): string {
  const teile: string[] = [betreff(b, modus)];
  for (const abschnitt of renderAbschnitte(b, modus)) {
    for (const block of abschnitt.blocks) {
      if (block.kind === "absatz" || block.kind === "original") {
        teile.push(block.text);
      }
    }
  }
  return teile.join(" ");
}
