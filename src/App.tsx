import { useMemo, useRef, useState } from "react";
import { musterfall } from "./data/musterfall";
import {
  renderAbschnitte,
  betreff,
  grussformel,
  alsFliesstext,
  type Sprachmodus,
  type Abschnitt,
} from "./lib/render";
import { wienerSachtextformel } from "./lib/wstf";
import schema from "../bescheid.schema.json";

type AnsichtId = "volltext" | "alltagssprache" | "maschinenformat";

const ANSICHTEN: { id: AnsichtId; label: string }[] = [
  { id: "volltext", label: "Rechtssicherer Volltext" },
  { id: "alltagssprache", label: "Alltagssprache" },
  { id: "maschinenformat", label: "Maschinenformat (JSON)" },
];

function datumDe(iso: string): string {
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.${j}`;
}

function WstfBadge({ modus }: { modus: Sprachmodus }) {
  const ergebnis = useMemo(
    () => wienerSachtextformel(alsFliesstext(musterfall, modus)),
    [modus]
  );
  return (
    <div className="wstf-badge kern-alert kern-alert--info">
      <div className="kern-alert__header">
        <span className="kern-icon kern-icon--info" aria-hidden="true" />
        <p className="kern-title kern-body kern-body--small">
          <strong>
            Lesbarkeit (Wiener Sachtextformel):{" "}
            {ergebnis.wert.toLocaleString("de-DE")}
          </strong>{" "}
          – entspricht etwa Schulstufe {Math.round(ergebnis.wert)} · mittlere
          Satzlänge {ergebnis.mittlereSatzlaenge.toLocaleString("de-DE")} Wörter
        </p>
      </div>
    </div>
  );
}

function OriginaltextBlock({ text, markiert }: { text: string; markiert: boolean }) {
  if (!markiert) {
    return <p>{text}</p>;
  }
  return (
    <div className="originaltext" role="note">
      <p className="originaltext-label">
        Originaltext aus dem Bescheid – fallindividuelle Passage, wird nicht übersetzt
      </p>
      <p>{text}</p>
    </div>
  );
}

function AbschnittView({ abschnitt, modus }: { abschnitt: Abschnitt; modus: Sprachmodus }) {
  return (
    <section aria-labelledby={`${modus}-${abschnitt.id}`}>
      <h3 className="kern-heading-small" id={`${modus}-${abschnitt.id}`}>
        {abschnitt.titel}
      </h3>
      {abschnitt.blocks.map((block, i) => {
        switch (block.kind) {
          case "absatz":
            return <p key={i}>{block.text}</p>;
          case "original":
            return (
              <OriginaltextBlock key={block.id} text={block.text} markiert={modus === "alltag"} />
            );
          case "normliste":
            return (
              <p key={i} className="normliste">
                Rechtsgrundlagen: {block.normen.join(" · ")}
              </p>
            );
          case "tabelle":
            return (
              <div key={i} className="tabelle-wrapper">
                <table className="kern-table kern-table--small">
                  <caption className="visually-hidden">
                    Berechnung des Wohngeldes im Musterfall
                  </caption>
                  <thead>
                    <tr className="kern-table__row">
                      <th scope="col" className="kern-table__header">
                        Position
                      </th>
                      <th
                        scope="col"
                        className="kern-table__header kern-table__header--numeric"
                      >
                        Wert
                      </th>
                      {modus === "amtlich" && (
                        <th scope="col" className="kern-table__header">
                          Rechtsgrundlage
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="kern-table__body">
                    {block.zeilen.map((zeile) => (
                      <tr
                        key={zeile.label}
                        className={`kern-table__row zeile-${zeile.typ}`}
                      >
                        <th scope="row" className="kern-table__header">
                          {zeile.label}
                        </th>
                        <td className="kern-table__cell kern-table__cell--numeric">
                          {zeile.wert}
                        </td>
                        {modus === "amtlich" && (
                          <td className="kern-table__cell">{zeile.norm ?? ""}</td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </section>
  );
}

function BescheidDokument({ modus }: { modus: Sprachmodus }) {
  const abschnitte = renderAbschnitte(musterfall, modus);
  const meta = musterfall.meta;
  return (
    <article className="bescheid-dokument kern-card" lang="de">
      <header className="bescheid-kopf">
        <p className="behoerde">
          <strong>{meta.behoerde.name}</strong>
          <br />
          {meta.behoerde.anschrift}
          <br />
          {meta.behoerde.kontakt}
        </p>
        <p className="meta-zeile">
          Aktenzeichen: {meta.aktenzeichen} · Datum: {datumDe(meta.datum)}
        </p>
        <p className="adressat">
          {musterfall.adressat.name}
          <br />
          {musterfall.adressat.anschrift}
        </p>
        <h2 className="betreff kern-heading-medium">
          {betreff(musterfall, modus)}
        </h2>
        {modus === "alltag" && (
          <p className="anrede">Guten Tag, Frau Beispiel,</p>
        )}
        {modus === "amtlich" && (
          <p className="anrede">Sehr geehrte Frau Beispiel,</p>
        )}
      </header>
      {abschnitte.map((a) => (
        <AbschnittView key={a.id} abschnitt={a} modus={modus} />
      ))}
      <p className="gruss">
        {grussformel(musterfall, modus)
          .split("\n")
          .map((zeile, i) => (
            <span key={i}>
              {zeile}
              <br />
            </span>
          ))}
      </p>
    </article>
  );
}

function MaschinenformatView() {
  const [zeige, setZeige] = useState<"datensatz" | "schema">("datensatz");
  return (
    <div>
      <p className="ansicht-intro">
        Derselbe Bescheid als offener Datensatz: Tenor, Berechnung, Fristen und
        Rechtsbehelf sind maschinenlesbare Felder – nutzbar für Kalender-Fristen,
        Wallets, Fachverfahren und Dritte. Die Sprache liegt nicht im Datensatz,
        sondern in juristisch freigegebenen Baustein-Paaren; nur fallindividuelle
        Passagen stehen als Freitext im Datensatz und tragen das Flag{" "}
        <code>original: true</code>.
      </p>
      <div className="schalter-gruppe" role="group" aria-label="Datensatz oder Schema anzeigen">
        <button
          type="button"
          className={`kern-btn ${
            zeige === "datensatz" ? "kern-btn--primary" : "kern-btn--secondary"
          }`}
          aria-pressed={zeige === "datensatz"}
          onClick={() => setZeige("datensatz")}
        >
          Bescheid-Datensatz
        </button>
        <button
          type="button"
          className={`kern-btn ${
            zeige === "schema" ? "kern-btn--primary" : "kern-btn--secondary"
          }`}
          aria-pressed={zeige === "schema"}
          onClick={() => setZeige("schema")}
        >
          JSON-Schema (v0)
        </button>
      </div>
      <pre className="json-ansicht" tabIndex={0} aria-label={zeige === "datensatz" ? "Bescheid als JSON-Datensatz" : "JSON-Schema des Bescheids"}>
        <code>{JSON.stringify(zeige === "datensatz" ? musterfall : schema, null, 2)}</code>
      </pre>
    </div>
  );
}

export default function App() {
  const [ansicht, setAnsicht] = useState<AnsichtId>("volltext");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onTabKeyDown(e: React.KeyboardEvent, index: number) {
    let ziel = -1;
    if (e.key === "ArrowRight") ziel = (index + 1) % ANSICHTEN.length;
    if (e.key === "ArrowLeft") ziel = (index - 1 + ANSICHTEN.length) % ANSICHTEN.length;
    if (ziel >= 0) {
      e.preventDefault();
      setAnsicht(ANSICHTEN[ziel].id);
      tabRefs.current[ziel]?.focus();
    }
  }

  return (
    <>
      <a className="skip-link" href="#hauptinhalt">
        Zum Inhalt springen
      </a>
      <header className="app-header">
        <div className="inhalt-breite">
          <p className="app-marke">
            aufschluss
          </p>
          <p className="app-untertitel">Demonstrator: Bescheid als Datensatz</p>
        </div>
      </header>
      <div className="musterfall-banner">
        <div className="inhalt-breite">
          <div className="kern-alert kern-alert--warning" role="note">
            <div className="kern-alert__header">
              <span className="kern-icon kern-icon--warning" aria-hidden="true" />
              <p className="kern-title kern-body kern-body--small">
                <strong>Fiktiver Musterfall.</strong> Alle Personen,
                Aktenzeichen und Beträge sind erfunden und nur an realistischen
                Größenordnungen orientiert. Der Demonstrator zeigt die Struktur,
                nicht die Berechnung.
              </p>
            </div>
          </div>
        </div>
      </div>
      <main id="hauptinhalt" className="inhalt-breite">
        <h1 className="kern-heading-large">
          Ein Wohngeld-Bescheid, drei gleichberechtigte Ansichten
        </h1>
        <p className="einleitung">
          Der Bescheid existiert hier als strukturierter, offener Datensatz
          (JSON-Schema v0). Aus dieser einen Quelle entstehen deterministisch:
          der rechtssichere Volltext, eine Alltagssprache-Fassung und ein
          Maschinenformat. Kein Text wird zur Laufzeit generiert – beide
          Sprachfassungen kommen aus denselben Feldern und juristisch
          freigegebenen Textbaustein-Paaren.
        </p>
        <div className="tabs" role="tablist" aria-label="Ansichten des Bescheids">
          {ANSICHTEN.map((a, i) => (
            <button
              key={a.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${a.id}`}
              aria-selected={ansicht === a.id}
              aria-controls={`panel-${a.id}`}
              tabIndex={ansicht === a.id ? 0 : -1}
              className={ansicht === a.id ? "tab aktiv" : "tab"}
              onClick={() => setAnsicht(a.id)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
            >
              {a.label}
            </button>
          ))}
        </div>
        {ANSICHTEN.map((a) => (
          <div
            key={a.id}
            role="tabpanel"
            id={`panel-${a.id}`}
            aria-labelledby={`tab-${a.id}`}
            hidden={ansicht !== a.id}
            className="tab-panel"
          >
            {a.id === "volltext" && (
              <>
                <p className="ansicht-intro">
                  Die rechtsverbindliche Fassung – bausteinbasiert, mit
                  Normbezügen, wie sie heute aus Fachverfahren kommt.
                </p>
                <WstfBadge modus="amtlich" />
                <BescheidDokument modus="amtlich" />
              </>
            )}
            {a.id === "alltagssprache" && (
              <>
                <p className="ansicht-intro">
                  Dieselben Daten, dieselbe Reihenfolge, dieselben Fakten – aber
                  in Alltagssprache. Fallindividuelle Passagen werden nicht
                  übersetzt, sondern als Originaltext markiert übernommen.
                </p>
                <WstfBadge modus="alltag" />
                <BescheidDokument modus="alltag" />
              </>
            )}
            {a.id === "maschinenformat" && <MaschinenformatView />}
          </div>
        ))}
      </main>
      <footer className="app-footer">
        <div className="inhalt-breite">
          <p>
            aufschluss-Demonstrator · Open Source unter EUPL-1.2 · Beitrag zur
            SPRIND/BMDS-Mission "Deutschland, was geht?" (Problemfeld: Verwaltung
            in Alltagssprache) · gebaut mit dem KERN-UX-Designsystem der
            deutschen Verwaltung (@kern-ux/native)
          </p>
        </div>
      </footer>
    </>
  );
}
