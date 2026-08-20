import { useMemo, useState } from "react";
import {
  AUSSCHREIBUNGEN,
  BESTAND_GESAMT,
  BETRIEB,
  NACHWEISE,
  abdeckung,
  type NachweisId,
} from "../data/vergabe";

type Seite = "betrieb" | "stelle";

const SEITEN: { id: Seite; label: string }[] = [
  { id: "betrieb", label: "Sicht des Betriebs" },
  { id: "stelle", label: "Sicht der Vergabestelle" },
];

function datumDe(iso: string): string {
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.${j}`;
}

function label(id: NachweisId): string {
  return NACHWEISE.find((n) => n.id === id)?.label ?? id;
}

function Betriebssicht() {
  return (
    <>
      <p className="ansicht-intro">
        Der Betrieb hinterlegt seine Nachweise einmal strukturiert. Danach ist
        für jede Ausschreibung maschinell beantwortbar, ob er teilnehmen kann
        und was ihm fehlt. Heute steckt diese Information in Dokumentenmappen
        und wird je Verfahren neu zusammengesucht.
      </p>

      <h2 className="kern-heading-small abschnitt-titel">
        Eignungsprofil {BETRIEB.name}
      </h2>
      <ul className="nachweis-liste">
        {NACHWEISE.map((n) => {
          const hat = BETRIEB.hat.has(n.id);
          return (
            <li key={n.id} className={hat ? "nw nw--ja" : "nw nw--nein"}>
              <span className="nw-marke" aria-hidden="true">
                {hat ? "✓" : "–"}
              </span>
              <span>
                <span className="nw-label">{n.label}</span>
                <span className="nw-quelle">
                  {hat ? n.quelle : `fehlt, Quelle: ${n.quelle}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <h2 className="kern-heading-small abschnitt-titel">
        Passende Ausschreibungen
      </h2>
      <ul className="ausschreibungen">
        {AUSSCHREIBUNGEN.map((a) => {
          const fehlt = a.gefordert.filter((g) => !BETRIEB.hat.has(g));
          return (
            <li key={a.id} className="ausschreibung">
              <p className="aus-titel">{a.titel}</p>
              <p className="aus-meta">
                {a.stelle} · Frist {datumDe(a.frist)}
              </p>
              {fehlt.length === 0 ? (
                <p className="aus-urteil aus-urteil--ja">
                  Alle {a.gefordert.length} geforderten Nachweise liegen vor.
                </p>
              ) : (
                <p className="aus-urteil aus-urteil--luecke">
                  {fehlt.length === 1 ? "Ein Nachweis fehlt" : `${fehlt.length} Nachweise fehlen`}
                  : {fehlt.map(label).join(", ")}.
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="aktion-hinweis">
        Das Ergebnis ist begründet und nicht geschätzt: es nennt den fehlenden
        Nachweis, statt einen Prozentwert auszugeben. Möglich wird das nur, weil
        Eignung als Datensatz vorliegt.
      </p>
    </>
  );
}

function Stellensicht() {
  const [gefordert, setGefordert] = useState<Set<NachweisId>>(
    new Set<NachweisId>([
      "praequalifikation",
      "unbedenklichkeit",
      "sozialkasse",
      "haftpflicht",
    ])
  );

  const treffer = useMemo(() => abdeckung(gefordert), [gefordert]);
  const anteil = Math.round((treffer / BESTAND_GESAMT) * 1000) / 10;

  // Statt einer pauschalen Warnung der belegbare Befund: welche einzelne
  // Anforderung kostet die meisten Betriebe. Genau das ist der Hebel, den eine
  // Vergabestelle vor der Veroeffentlichung drehen kann.
  const hebel = useMemo(() => {
    let beste: { id: NachweisId; gewinn: number } | null = null;
    for (const id of gefordert) {
      const ohne = new Set(gefordert);
      ohne.delete(id);
      const gewinn = abdeckung(ohne) - treffer;
      if (gewinn > 0 && (!beste || gewinn > beste.gewinn)) beste = { id, gewinn };
    }
    return beste;
  }, [gefordert, treffer]);

  const umschalten = (id: NachweisId) => {
    const neu = new Set(gefordert);
    if (neu.has(id)) neu.delete(id);
    else neu.add(id);
    setGefordert(neu);
  };

  return (
    <>
      <p className="ansicht-intro">
        Vor der Veröffentlichung beantwortbar: wie viele Betriebe erfüllen die
        geforderten Nachweise überhaupt. Aggregiert und ohne Namen. Damit wird
        Anforderungsinflation korrigierbar, bevor sie zum Ein-Bieter-Verfahren
        führt.
      </p>

      <fieldset className="anforderungen">
        <legend className="kern-heading-small">Geforderte Nachweise</legend>
        {NACHWEISE.map((n) => (
          <label key={n.id} className="anforderung">
            <input
              type="checkbox"
              checked={gefordert.has(n.id)}
              onChange={() => umschalten(n.id)}
            />
            <span>{n.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="abdeckung" aria-live="polite">
        <p className="abdeckung-zahl">
          <span>{treffer.toLocaleString("de-DE")}</span>{" "}
          <span className="abdeckung-von">
            von {BESTAND_GESAMT.toLocaleString("de-DE")} Betrieben
          </span>
        </p>
        <div className="abdeckung-balken">
          <div
            className="abdeckung-fuellung"
            style={{ width: `${Math.max(anteil, 0.6)}%` }}
          />
        </div>
        <p className="abdeckung-anteil">
          {anteil.toLocaleString("de-DE")} Prozent des Bestands erfüllen diese
          Kombination.
          {hebel && (
            <>
              {" "}
              <strong className="abdeckung-hebel">
                Größter Einzeleffekt: ohne „{label(hebel.id)}" kämen{" "}
                {hebel.gewinn.toLocaleString("de-DE")} Betriebe hinzu.
              </strong>
            </>
          )}
        </p>
      </div>

      <p className="aktion-hinweis">
        Fiktiver Bestand, als Profilklassen modelliert, damit die Summen exakt
        aufgehen. Im Zielbild rechnet die Abfrage gegen die realen
        Präqualifizierungsbestände.
      </p>

      <div className="rote-linie">
        <h2 className="kern-heading-small">Was wir bewusst nicht bauen</h2>
        <p>
          Eine Suche nach passenden Unternehmen gibt es nicht. Wen eine
          Vergabestelle anspricht, darf keine Software vorsortieren: bei
          beschränkten Ausschreibungen und Verhandlungsvergaben muss die Auswahl
          diskriminierungsfrei zustande kommen, und ein Ranking von Unternehmen
          lädt zu Nachprüfungsverfahren ein. Bieterdaten gehören den Betrieben.
          Die aggregierte Abdeckung liefert denselben Hebel ohne dieses Problem.
        </p>
      </div>
    </>
  );
}

export function Vergabe() {
  const [seite, setSeite] = useState<Seite>("betrieb");

  return (
    <>
      <p className="zielbild-marke">Zielbild, lauffähig auf fiktiven Daten</p>
      <h1 className="kern-heading-large">
        Dieselbe Engine für Eignungsnachweise in der Vergabe
      </h1>
      <p className="einleitung">
        Eignung hat dieselbe Diagnose wie der Bescheid: sie existiert als
        Dokumentenmappe statt als Datensatz. Deshalb kann heute niemand sagen,
        welche Ausschreibung zu einem Betrieb passt oder wie viele Betriebe eine
        Anforderung überhaupt erfüllen. Schema, Compiler und Renderer aus der
        Förderphase sind die Grundlage auch für diesen Fall. Eine zweite
        Förderung braucht er nicht.
      </p>

      <p className="feld-marke" id="marke-ansicht-vergabe">
        Ansicht
      </p>
      <div className="tabs" role="tablist" aria-labelledby="marke-ansicht-vergabe">
        {SEITEN.map((s) => (
          <button
            key={s.id}
            role="tab"
            id={`gtab-${s.id}`}
            aria-selected={seite === s.id}
            aria-controls={`gpanel-${s.id}`}
            className={seite === s.id ? "tab aktiv" : "tab"}
            onClick={() => setSeite(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      {SEITEN.map((s) => (
        <div
          key={s.id}
          role="tabpanel"
          id={`gpanel-${s.id}`}
          aria-labelledby={`gtab-${s.id}`}
          hidden={seite !== s.id}
          className="tab-panel"
        >
          {s.id === "betrieb" && <Betriebssicht />}
          {s.id === "stelle" && <Stellensicht />}
        </div>
      ))}
    </>
  );
}
