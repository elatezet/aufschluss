// Minimaler Hash-Router. Bewusst ohne Router-Bibliothek: der Demonstrator soll
// ohne Server-Rewrites auf jedem statischen Host laufen und keine zusaetzliche
// Abhaengigkeit mitbringen.

import { useEffect, useState } from "react";

export const ROUTEN = [
  "start",
  "bescheid",
  "verwaltung",
  "empfaenger",
  "vergabe",
] as const;

export type RouteId = (typeof ROUTEN)[number];

function lesen(): RouteId {
  const h = window.location.hash.replace(/^#\/?/, "");
  return (ROUTEN as readonly string[]).includes(h) ? (h as RouteId) : "start";
}

export function useRoute(): [RouteId, (r: RouteId) => void] {
  const [route, setRoute] = useState<RouteId>(lesen);

  useEffect(() => {
    const auf = () => setRoute(lesen());
    window.addEventListener("hashchange", auf);
    return () => window.removeEventListener("hashchange", auf);
  }, []);

  useEffect(() => {
    // Nach einem Wechsel an den Anfang, sonst bleibt die Scrollposition
    // der vorherigen Ansicht stehen.
    window.scrollTo(0, 0);
  }, [route]);

  return [route, (r: RouteId) => {
    window.location.hash = `#/${r}`;
  }];
}
