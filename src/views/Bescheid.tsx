import { useMemo, useRef, useState } from "react";
import { useFall } from "../data/faelle";
import { FallSchalter } from "../components/FallSchalter";
import {
  renderAbschnitte,
  betreff,
  grussformel,
  alsFliesstext,
  type Sprachmodus,
  type Abschnitt,
} from "../lib/render";
import { wienerSachtextformel } from "../lib/wstf";
import schema from "../../bescheid.schema.json";

type AnsichtId =
  | "volltext"
  | "alltagssprache"
  | "englisch"
  | "maschinenformat";

const ANSICHTEN: { id: AnsichtId; label: string }[] = [
  { id: "volltext", label: "Rechtssicherer Volltext" },
  { id: "alltagssprache", label: "Alltagssprache" },
  { id: "englisch", label: "English" },
  { id: "maschinenformat", label: "Maschinenformat (JSON)" },
];

function anrede(modus: Sprachmodus, name: string): string {
  const nachname = name.split(" ").pop() ?? "";
  if (modus === "en") return `Dear Ms ${nachname},`;
  if (modus === "alltag") return `Guten Tag, Frau ${nachname},`;
  return `Sehr geehrte Frau ${nachname},`;
}

function datumDe(iso: string): string {
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.${j}`;
}

function WstfBadge({ modus }: { modus: Sprachmodus }) {
  const { fall } = useFall();
  const ergebnis = useMemo(
    () => wienerSachtextformel(alsFliesstext(fall.bescheid, modus)),
    [fall, modus]
  );
  return (
    <details className="wstf">
      <summary>
        <span className="wstf-wert">
          Lesbarkeit {ergebnis.wert.toLocaleString("de-DE")}
        </span>
        <span className="wstf-info" aria-hidden="true">
          i
        </span>
      </summary>
      <p className="wstf-detail">
        Wiener Sachtextformel, gemessen über die Fassung in dieser Ansicht.
        Entspricht etwa Schulstufe {Math.round(ergebnis.wert)}, mittlere
        Satzlänge {ergebnis.mittlereSatzlaenge.toLocaleString("de-DE")} Wörter.
      </p>
    </details>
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
              <OriginaltextBlock
                key={block.id}
                text={block.text}
                markiert={modus !== "amtlich"}
              />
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
  const { fall } = useFall();
  const b = fall.bescheid;
  const abschnitte = renderAbschnitte(b, modus);
  const meta = b.meta;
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
          {b.adressat.name}
          <br />
          {b.adressat.anschrift}
        </p>
        <h2 className="betreff kern-heading-medium">
          {betreff(b, modus)}
        </h2>
        <p className="anrede">{anrede(modus, b.adressat.name)}</p>
      </header>
      {abschnitte.map((a) => (
        <AbschnittView key={a.id} abschnitt={a} modus={modus} />
      ))}
      <p className="gruss">
        {grussformel(b, modus)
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
  const { fall } = useFall();
  const [zeige, setZeige] = useState<"datensatz" | "schema">("datensatz");
  return (
    <div>
      <p className="ansicht-intro">
        Derselbe Bescheid als offener Datensatz: Tenor, Berechnung, Fristen und
        Rechtsbehelf sind maschinenlesbare Felder – nutzbar für Kalender-Fristen,
        Wallets, Fachverfahren und Dritte. Die Sprache selbst sitzt außerhalb
        des Datensatzes, in juristisch freigegebenen Baustein-Paaren. Nur
        fallindividuelle Passagen stehen als Freitext darin, markiert mit{" "}
        <code>original: true</code>.
      </p>
      <p className="feld-marke" id="marke-json">Anzeigen</p>
      <div className="schalter-gruppe" role="group" aria-labelledby="marke-json">
        <button
          type="button"
          className={`kern-btn ${
            zeige === "datensatz" ? "kern-btn--primary" : "kern-btn--secondary"
          }`}
          aria-pressed={zeige === "datensatz"}
          onClick={() => setZeige("datensatz")}
        >
          <span className="kern-label">Bescheid-Datensatz</span>
        </button>
        <button
          type="button"
          className={`kern-btn ${
            zeige === "schema" ? "kern-btn--primary" : "kern-btn--secondary"
          }`}
          aria-pressed={zeige === "schema"}
          onClick={() => setZeige("schema")}
        >
          <span className="kern-label">JSON-Schema (v0)</span>
        </button>
      </div>
      <pre className="json-ansicht" tabIndex={0} aria-label={zeige === "datensatz" ? "Bescheid als JSON-Datensatz" : "JSON-Schema des Bescheids"}>
        <code>{JSON.stringify(zeige === "datensatz" ? fall.bescheid : schema, null, 2)}</code>
      </pre>
    </div>
  );
}

export function Bescheid() {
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
      <h1 className="kern-heading-large">
        Ein Wohngeld-Bescheid, viermal aus demselben Datensatz ausgegeben
      </h1>
      <p className="einleitung">
        Der Bescheid existiert hier als strukturierter, offener Datensatz
        (JSON-Schema v0). Aus dieser einen Quelle entstehen deterministisch der
        rechtssichere Volltext, eine Fassung in Alltagssprache, eine englische
        Fassung und ein Maschinenformat. Kein Text wird zur Laufzeit generiert:
        alle Sprachfassungen kommen aus denselben Feldern und aus geprüften
        Textbausteinen.
      </p>
      <FallSchalter />
      <p className="feld-marke" id="marke-ausgabe">
        Ausgabe
      </p>
      <div className="tabs" role="tablist" aria-labelledby="marke-ausgabe">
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
                Die rechtsverbindliche Fassung, bausteinbasiert und mit
                Normbezügen, wie sie heute aus Fachverfahren kommt.
              </p>
              <WstfBadge modus="amtlich" />
              <BescheidDokument modus="amtlich" />
            </>
          )}
          {a.id === "alltagssprache" && (
            <>
              <p className="ansicht-intro">
                Dieselben Felder in Alltagssprache, in derselben Reihenfolge und
                mit denselben Zahlen. Fallindividuelle Passagen bleiben wörtlich
                stehen und sind als Originaltext markiert.
              </p>
              <WstfBadge modus="alltag" />
              <BescheidDokument modus="alltag" />
            </>
          )}
          {a.id === "englisch" && (
            <>
              <p className="ansicht-intro">
                Dieselben Felder auf Englisch. Eine Übersetzung ist in diesem
                Modell keine Nachbearbeitung des fertigen Bescheids, sondern
                eine weitere Spalte im geprüften Baustein: einmal freigegeben,
                danach deterministisch ausgespielt. Zur Laufzeit läuft auch hier
                kein Sprachmodell.
              </p>
              <details className="sprach-hinweis">
                <summary>
                  <span>Stand der Übersetzung</span>
                  <span className="wstf-info" aria-hidden="true">
                    i
                  </span>
                </summary>
                <p>
                  Beispielübersetzung ohne juristische Freigabe. Die Freigabe je
                  Baustein und die Zielsprachen Türkisch, Ukrainisch, Arabisch,
                  Russisch und Polnisch gehören in die Förderphase.
                  Fallindividuelle Passagen bleiben deutsch und sind als
                  Originaltext markiert, sie werden nie übersetzt.
                </p>
              </details>
              <BescheidDokument modus="en" />
            </>
          )}
          {a.id === "maschinenformat" && <MaschinenformatView />}
        </div>
      ))}
    </>
  );
}
