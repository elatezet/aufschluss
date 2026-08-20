// Architekturbild als handgeschriebenes Inline-SVG.
//
// Bewusst kein Mermaid: das waere eine zusaetzliche Laufzeit-Abhaengigkeit und
// wuerde die Aussage "keine externen Ressourcen zur Laufzeit" aufweichen.
// Ausserdem laesst sich bei Mermaid weder die Textalternative noch der
// Farbkontrast kontrollieren. Farben kommen aus KERN-Tokens.

type Fall = "bescheid" | "vergabe";

const BESCHREIBUNG =
  "Eine gemeinsame Engine mit drei Stufen: ein offenes Schema hält den " +
  "Vorgang als Datensatz, ein Compiler verbindet Rechtsbausteine mit " +
  "freigegebenen Alltagssprache-Paaren, ein Renderer erzeugt daraus die " +
  "Ausgaben. Links speisen zwei Fälle ein, der Bescheid und die " +
  "Eignungsnachweise in der Vergabe. Rechts entstehen vier Ausgaben: " +
  "rechtssicherer Volltext, Alltagssprache, eine englische Fassung, " +
  "Maschinenformat und die " +
  "Ansichten für die Sachbearbeitung. Sprachmodelle arbeiten nur im " +
  "Compiler zur Bauzeit, nie zur Laufzeit.";

export function Architektur({ hervorheben }: { hervorheben?: Fall }) {
  const dick = "var(--kern-color-layout-text-default)";
  const linie = "var(--kern-color-layout-border)";
  const flaeche = "var(--kern-color-layout-background-level-1)";
  const marke = "var(--kern-color-action-default)";
  const aufMarke = "var(--kern-color-action-on-default)";
  const gedimmt = "var(--kern-color-layout-text-muted)";

  const kasten = (
    x: number,
    y: number,
    w: number,
    h: number,
    fuellung: string,
    rand: string,
    strich = 1
  ) => (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={fuellung}
      stroke={rand}
      strokeWidth={strich}
    />
  );

  const betontBescheid = hervorheben === "bescheid";
  const betontVergabe = hervorheben === "vergabe";

  return (
    <figure className="architektur">
      <div className="architektur-buehne">
        <svg
          viewBox="0 0 920 380"
          role="img"
          aria-label={BESCHREIBUNG}
          className="architektur-svg"
        >
          {/* ---- Eingang: zwei Faelle ---- */}
          <text x="8" y="22" className="dia-eyebrow" fill={gedimmt}>
            VORGANG
          </text>

          {kasten(
            8,
            36,
            190,
            64,
            betontBescheid ? marke : flaeche,
            betontBescheid ? marke : linie,
            betontBescheid ? 2 : 1
          )}
          <text
            x="24"
            y="62"
            className="dia-titel"
            fill={betontBescheid ? aufMarke : dick}
          >
            Bescheid
          </text>
          <text
            x="24"
            y="82"
            className="dia-klein"
            fill={betontBescheid ? aufMarke : gedimmt}
          >
            Wohngeld, gebaut
          </text>

          {kasten(
            8,
            116,
            190,
            64,
            betontVergabe ? marke : flaeche,
            betontVergabe ? marke : linie,
            betontVergabe ? 2 : 1
          )}
          <text
            x="24"
            y="142"
            className="dia-titel"
            fill={betontVergabe ? aufMarke : dick}
          >
            Eignungsnachweis
          </text>
          <text
            x="24"
            y="162"
            className="dia-klein"
            fill={betontVergabe ? aufMarke : gedimmt}
          >
            Vergabe, Zielbild
          </text>

          {/* ---- Pfeile in die Engine ---- */}
          <path d="M198 68 H 246" stroke={linie} strokeWidth="1.5" fill="none" />
          <path d="M198 148 H 222 V 90 H 246" stroke={linie} strokeWidth="1.5" fill="none" />
          <path d="M240 63 l 8 5 l -8 5 z" fill={linie} />

          {/* ---- Engine ---- */}
          <text x="252" y="22" className="dia-eyebrow" fill={gedimmt}>
            GEMEINSAME ENGINE
          </text>
          {kasten(246, 36, 340, 300, "none", dick, 2)}

          {kasten(266, 56, 300, 60, flaeche, linie)}
          <text x="282" y="80" className="dia-titel" fill={dick}>
            Offenes Schema
          </text>
          <text x="282" y="99" className="dia-klein" fill={gedimmt}>
            Tenor, Fristen, Rechtsbehelf als Felder
          </text>

          <path d="M416 116 V 140" stroke={linie} strokeWidth="1.5" />
          <path d="M411 134 l 5 8 l 5 -8 z" fill={linie} />

          {kasten(266, 142, 300, 74, flaeche, linie)}
          <text x="282" y="166" className="dia-titel" fill={dick}>
            Textbaustein-Compiler
          </text>
          <text x="282" y="185" className="dia-klein" fill={gedimmt}>
            Rechtstext plus Alltagssprache, juristisch
          </text>
          <text x="282" y="201" className="dia-klein" fill={gedimmt}>
            freigegeben. Sprachmodell nur hier, zur Bauzeit.
          </text>

          <path d="M416 216 V 240" stroke={linie} strokeWidth="1.5" />
          <path d="M411 234 l 5 8 l 5 -8 z" fill={linie} />

          {kasten(266, 242, 300, 60, flaeche, linie)}
          <text x="282" y="266" className="dia-titel" fill={dick}>
            Renderer
          </text>
          <text x="282" y="285" className="dia-klein" fill={gedimmt}>
            deterministisch, kein Modell zur Laufzeit
          </text>

          {/* ---- Ausgaben ---- */}
          <text x="640" y="22" className="dia-eyebrow" fill={gedimmt}>
            AUSGABEN
          </text>
          <path d="M586 186 H 634" stroke={linie} strokeWidth="1.5" />
          <path d="M628 181 l 8 5 l -8 5 z" fill={linie} />

          {[
            ["Rechtssicherer Volltext", "unverändert verbindlich", 36],
            ["Alltagssprache und Englisch", "gemessen 9,6 auf 6,5", 108],
            ["Maschinenformat", "Fristen in Kalender und Wallet", 180],
            ["Verwaltungsansichten", "Vorschau und Auskunft", 252],
          ].map(([titel, unter, y]) => (
            <g key={titel as string}>
              {kasten(634, y as number, 278, 56, flaeche, linie)}
              <text x="650" y={(y as number) + 24} className="dia-titel" fill={dick}>
                {titel}
              </text>
              <text x="650" y={(y as number) + 43} className="dia-klein" fill={gedimmt}>
                {unter}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption>
        In der Mitte liegt, was in der Förderphase entsteht: das Schema, der
        Textbaustein-Compiler und der Renderer. Links laufen die Vorgänge
        hinein, rechts sind alle Ausgaben Renderings derselben geprüften
        Struktur.
      </figcaption>
    </figure>
  );
}
