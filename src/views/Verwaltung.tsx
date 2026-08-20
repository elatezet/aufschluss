import { useMemo, useState } from "react";
import { useFall } from "../data/faelle";
import { FallSchalter } from "../components/FallSchalter";
import { alsFliesstext, renderAbschnitte } from "../lib/render";
import { wienerSachtextformel } from "../lib/wstf";

// Die Seite der Sachbearbeitung. Kein zweiter Datenpfad: beide Ansichten
// lesen denselben Renderer wie die Empfaengerfassung. Der Unterschied liegt
// im Zuschnitt, nicht in den Daten.

type Modus = "vorschau" | "auskunft";

const MODI: { id: Modus; label: string }[] = [
  { id: "vorschau", label: "Vorschau vor dem Versand" },
  { id: "auskunft", label: "Auskunft am Telefon" },
];

function Gegenueberstellung() {
  const { fall } = useFall();
  const b = fall.bescheid;
  const amtlich = useMemo(() => renderAbschnitte(b, "amtlich"), [b]);
  const alltag = useMemo(() => renderAbschnitte(b, "alltag"), [b]);
  const wAmtlich = useMemo(
    () => wienerSachtextformel(alsFliesstext(b, "amtlich")),
    [b]
  );
  const wAlltag = useMemo(
    () => wienerSachtextformel(alsFliesstext(b, "alltag")),
    [b]
  );

  const paare = amtlich.map((a, i) => ({
    titel: a.titel,
    amtlich: a.blocks
      .filter((b) => b.kind === "absatz" || b.kind === "original")
      .map((b) => (b as { text: string }).text)
      .join(" "),
    alltag: (alltag[i]?.blocks ?? [])
      .filter((b) => b.kind === "absatz" || b.kind === "original")
      .map((b) => (b as { text: string }).text)
      .join(" "),
  }));

  return (
    <>
      <p className="ansicht-intro">
        Links steht, was rausgeht. Rechts steht, was davon ankommt. Wer den
        Bescheid verantwortet, entscheidet damit vor dem Versand und nicht nach
        dem ersten Anruf.
      </p>
      <p className="mess-zeile">
        Lesbarkeit {wAmtlich.wert.toLocaleString("de-DE")} gegenüber{" "}
        {wAlltag.wert.toLocaleString("de-DE")} nach Wiener Sachtextformel
      </p>
      {/* Eine Gegenueberstellung derselben Abschnitte in zwei Fassungen ist
          tabellarisch: Zeilen sind Abschnitte, Spalten sind Fassungen. Als
          Tabelle bekommen Screenreader die Zuordnung von Zeile und Spalte
          mitgeliefert, und die Fassungen brauchen keine farbige Markierung. */}
      <table className="kern-table gegenueber">
        <caption className="visually-hidden">
          Abschnitte des Bescheids in der rechtsverbindlichen Fassung und in
          Alltagssprache
        </caption>
        <thead>
          <tr className="kern-table__row">
            <th scope="col" className="kern-table__header">
              Abschnitt
            </th>
            <th scope="col" className="kern-table__header">
              Rechtsverbindlich, wird versandt
            </th>
            <th scope="col" className="kern-table__header">
              Alltagssprache, dieselbe Struktur
            </th>
          </tr>
        </thead>
        <tbody className="kern-table__body">
          {paare
            .filter((p) => p.amtlich || p.alltag)
            .map((p) => (
              <tr className="kern-table__row" key={p.titel}>
                <th scope="row" className="kern-table__header gegenueber-titel">
                  {p.titel}
                </th>
                <td className="kern-table__cell" lang="de">
                  {p.amtlich}
                </td>
                <td className="kern-table__cell" lang="de">
                  {p.alltag}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
}

function Auskunft() {
  const { fall } = useFall();
  const b = fall.bescheid;
  const abschnitte = useMemo(() => renderAbschnitte(b, "alltag"), [b]);
  const [offen, setOffen] = useState<string | null>(abschnitte[0]?.id ?? null);

  return (
    <>
      <p className="ansicht-intro">
        Ruft jemand an, liegt hier dieselbe Alltagssprache-Fassung vor, die der
        Empfänger in der Hand hält. Heute übersetzt die Sachbearbeitung im
        Gespräch spontan aus dem Juristentext, jedes Mal neu und jedes Mal
        anders.
      </p>
      <dl className="auskunft-kopf">
        <div>
          <dt>Aktenzeichen</dt>
          <dd>{b.meta.aktenzeichen}</dd>
        </div>
        <div>
          <dt>Anrufende Person</dt>
          <dd>{b.adressat.name}</dd>
        </div>
        <div>
          <dt>Sachbearbeitung</dt>
          <dd>{b.meta.behoerde.sachbearbeitung ?? "nicht hinterlegt"}</dd>
        </div>
      </dl>
      <ul className="auskunft-liste">
        {abschnitte.map((a) => {
          const text = a.blocks
            .filter((x) => x.kind === "absatz" || x.kind === "original")
            .map((x) => (x as { text: string }).text)
            .join(" ");
          if (!text) return null;
          const istOffen = offen === a.id;
          return (
            <li key={a.id}>
              <button
                type="button"
                className="auskunft-frage"
                aria-expanded={istOffen}
                onClick={() => setOffen(istOffen ? null : a.id)}
              >
                <span>{a.titel}</span>
                <span aria-hidden="true">{istOffen ? "−" : "+"}</span>
              </button>
              {istOffen && <p className="auskunft-antwort">{text}</p>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Verwaltung() {
  const [modus, setModus] = useState<Modus>("vorschau");

  return (
    <>
      <h1 className="kern-heading-large">
        Was die Sachbearbeitung sieht
      </h1>
      <p className="einleitung">
        Die Entlastung wirkt in beide Richtungen. Aus derselben geprüften
        Struktur, die den Bescheid erzeugt, entstehen zwei Ansichten für die
        Verwaltung: die Vorschau vor dem Versand und die Auskunft im Gespräch.
        Das Fachverfahren bleibt, wie es ist.
      </p>
      <FallSchalter />
      <p className="feld-marke" id="marke-ansicht-verwaltung">
        Ansicht
      </p>
      <div className="tabs" role="tablist" aria-labelledby="marke-ansicht-verwaltung">
        {MODI.map((m) => (
          <button
            key={m.id}
            role="tab"
            id={`vtab-${m.id}`}
            aria-selected={modus === m.id}
            aria-controls={`vpanel-${m.id}`}
            className={modus === m.id ? "tab aktiv" : "tab"}
            onClick={() => setModus(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {MODI.map((m) => (
        <div
          key={m.id}
          role="tabpanel"
          id={`vpanel-${m.id}`}
          aria-labelledby={`vtab-${m.id}`}
          hidden={modus !== m.id}
          className="tab-panel"
        >
          {m.id === "vorschau" && <Gegenueberstellung />}
          {m.id === "auskunft" && <Auskunft />}
        </div>
      ))}
    </>
  );
}
