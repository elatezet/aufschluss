import { useEffect, useState } from "react";

// Farbschema-Umschalter. KERN liefert das dunkle Token-Set selbst
// ([data-kern-theme=dark] bzw. .kern-dark) und beachtet ohne Attribut die
// Systemeinstellung ueber prefers-color-scheme. Hier wird nur umgeschaltet,
// es entstehen keine eigenen Farbwerte.
//
// Das Attribut sitzt auf <body> und nicht auf <html>: KERN definiert die
// dunklen Tokens per Attributselektor, die Systemvariante per :root im
// Media-Query. Auf <html> haetten beide dieselbe Spezifitaet und die
// Reihenfolge im Stylesheet wuerde entscheiden. Auf <body> gewinnt die
// eigene Deklaration verlaesslich gegen den geerbten Wert.
//
// Voreinstellung ist das System. Erst ein Klick legt ein Schema fest; danach
// gilt die Wahl und wird gespeichert.

export type Thema = "system" | "light" | "dark";

const SCHLUESSEL = "aufschluss-farbschema";

function systemIstDunkel(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function liesThema(): Thema {
  try {
    const wert = localStorage.getItem(SCHLUESSEL);
    if (wert === "light" || wert === "dark") return wert;
  } catch {
    // Speicherzugriff kann gesperrt sein; dann gilt die Systemeinstellung.
  }
  return "system";
}

export function wendeThemaAn(thema: Thema): void {
  if (thema === "system") {
    delete document.body.dataset.kernTheme;
  } else {
    document.body.dataset.kernTheme = thema;
  }
}

export function ThemaSchalter() {
  const [thema, setzeThema] = useState<Thema>(liesThema);
  // Solange das System gilt, folgt die Anzeige der Systemeinstellung.
  const [systemDunkel, setzeSystemDunkel] = useState<boolean>(systemIstDunkel);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const auf = (e: MediaQueryListEvent) => setzeSystemDunkel(e.matches);
    mq.addEventListener("change", auf);
    return () => mq.removeEventListener("change", auf);
  }, []);

  useEffect(() => {
    wendeThemaAn(thema);
    try {
      if (thema === "system") localStorage.removeItem(SCHLUESSEL);
      else localStorage.setItem(SCHLUESSEL, thema);
    } catch {
      // Ohne Speicher bleibt die Wahl auf diese Sitzung beschraenkt.
    }
  }, [thema]);

  const istDunkel = thema === "dark" || (thema === "system" && systemDunkel);
  // Angezeigt wird das Ziel des Klicks, nicht der aktuelle Zustand.
  const ziel = istDunkel ? "light" : "dark";
  const beschriftung = istDunkel
    ? "Zu hellem Farbschema wechseln"
    : "Zu dunklem Farbschema wechseln";

  return (
    <button
      type="button"
      className="thema-schalter"
      onClick={() => setzeThema(ziel)}
      title={beschriftung}
      aria-label={beschriftung}
    >
      <span
        className={`kern-icon kern-icon--small kern-icon--${
          istDunkel ? "light-mode" : "dark-mode"
        }`}
        aria-hidden="true"
      />
    </button>
  );
}
