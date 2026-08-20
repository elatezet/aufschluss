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

export type Thema = "system" | "light" | "dark";

const SCHLUESSEL = "aufschluss-farbschema";

const AUSWAHL: { id: Thema; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Hell" },
  { id: "dark", label: "Dunkel" },
];

export function liesThema(): Thema {
  try {
    const wert = localStorage.getItem(SCHLUESSEL);
    if (wert === "light" || wert === "dark" || wert === "system") return wert;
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

  useEffect(() => {
    wendeThemaAn(thema);
    try {
      localStorage.setItem(SCHLUESSEL, thema);
    } catch {
      // Ohne Speicher bleibt die Wahl auf diese Sitzung beschraenkt.
    }
  }, [thema]);

  return (
    <div className="thema" role="group" aria-label="Farbschema">
      {AUSWAHL.map((a) => (
        <button
          key={a.id}
          type="button"
          className={`kern-btn ${
            thema === a.id ? "kern-btn--primary" : "kern-btn--secondary"
          } kern-btn--x-small`}
          aria-pressed={thema === a.id}
          onClick={() => setzeThema(a.id)}
        >
          <span className="kern-label">{a.label}</span>
        </button>
      ))}
    </div>
  );
}
