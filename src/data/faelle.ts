// Fall-Registry und Auswahl.
//
// Der Demonstrator zeigt zwei Musterfaelle derselben Leistung mit
// unterschiedlicher Entscheidungsart. Alle Ansichten lesen denselben aktiven
// Fall, damit Bescheid, Empfaengersicht und Sachbearbeitung nie auseinander
// laufen. Bewusst ein winziger Store statt Props durch die halbe Anwendung.

import { useSyncExternalStore } from "react";
import type { Bescheid } from "../types";
import { musterfall } from "./musterfall";
import { rueckforderung } from "./rueckforderung";

export type FallId = "bewilligung" | "rueckforderung";

export interface Fall {
  id: FallId;
  label: string;
  einzeiler: string;
  bescheid: Bescheid;
}

export const FAELLE: Fall[] = [
  {
    id: "bewilligung",
    label: "Bewilligung",
    einzeiler:
      "Wohngeld wird bewilligt. Unverständlichkeit ist hier ärgerlich, aber folgenlos.",
    bescheid: musterfall,
  },
  {
    id: "rueckforderung",
    label: "Aufhebung und Rückforderung",
    einzeiler:
      "1.044 Euro sind zurückzuzahlen, zwei Fristen laufen. Hier kostet Unverständlichkeit Geld.",
    bescheid: rueckforderung,
  },
];

let aktiv: FallId = "bewilligung";
const hoerer = new Set<() => void>();

function abonnieren(h: () => void) {
  hoerer.add(h);
  return () => {
    hoerer.delete(h);
  };
}

function lesen(): FallId {
  return aktiv;
}

export function setzeFall(id: FallId) {
  if (id === aktiv) return;
  aktiv = id;
  hoerer.forEach((h) => h());
}

export function useFall(): { fall: Fall; setzeFall: (id: FallId) => void } {
  const id = useSyncExternalStore(abonnieren, lesen, lesen);
  const fall = FAELLE.find((f) => f.id === id) ?? FAELLE[0];
  return { fall, setzeFall };
}
