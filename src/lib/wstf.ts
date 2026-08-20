// Wiener Sachtextformel (Erste WSTF) – Lesbarkeitsindex fuer deutsche
// Sachtexte. Ergebnis entspricht grob der Schulstufe, ab der ein Text
// verstaendlich ist (4 = sehr leicht, 15 = sehr schwer).
//
// WSTF1 = 0,1935 * MS + 0,1672 * SL + 0,1297 * IW - 0,0327 * ES - 0,875
//   MS = Prozentanteil der Woerter mit drei oder mehr Silben
//   SL = mittlere Satzlaenge in Woertern
//   IW = Prozentanteil der Woerter mit mehr als sechs Buchstaben
//   ES = Prozentanteil der einsilbigen Woerter
//
// Die Silbenzaehlung ist eine Naeherung (Vokalgruppen); fuer den
// Demonstrator-Vergleich zweier Fassungen desselben Inhalts reicht das.

const VOKALE = /[aeiouäöüy]+/gi;

export function silben(wort: string): number {
  const treffer = wort.match(VOKALE);
  return treffer ? treffer.length : 1;
}

export interface WstfErgebnis {
  wert: number;
  saetze: number;
  woerter: number;
  mittlereSatzlaenge: number;
}

export function wienerSachtextformel(text: string): WstfErgebnis {
  const saetze = text
    .split(/[.!?]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const woerter = text
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w));

  const n = woerter.length || 1;
  const nSaetze = saetze.length || 1;

  const mehrsilbig = woerter.filter((w) => silben(w) >= 3).length;
  const lang = woerter.filter((w) => w.length > 6).length;
  const einsilbig = woerter.filter((w) => silben(w) === 1).length;

  const MS = (mehrsilbig / n) * 100;
  const SL = n / nSaetze;
  const IW = (lang / n) * 100;
  const ES = (einsilbig / n) * 100;

  const wert = 0.1935 * MS + 0.1672 * SL + 0.1297 * IW - 0.0327 * ES - 0.875;

  return {
    wert: Math.round(wert * 10) / 10,
    saetze: nSaetze,
    woerter: n,
    mittlereSatzlaenge: Math.round(SL * 10) / 10,
  };
}
