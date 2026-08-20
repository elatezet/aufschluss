import { useMemo } from "react";
import { useFall } from "../data/faelle";
import { FallSchalter } from "../components/FallSchalter";
import type { Bescheid } from "../types";

// Was der Datensatz fuer den Empfaenger moeglich macht: Fristen als Termine
// statt als Nebensatz in der Rechtsbehelfsbelehrung. Alle Werte werden aus
// denselben Schema-Feldern gerechnet, die auch die Textfassungen speisen.

function ausIso(iso: string): Date {
  const [j, m, t] = iso.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t));
}

function alsIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function plusTage(iso: string, tage: number): string {
  const d = ausIso(iso);
  d.setUTCDate(d.getUTCDate() + tage);
  return alsIso(d);
}

function plusMonate(iso: string, monate: number): string {
  const d = ausIso(iso);
  const tag = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + monate);
  // Monatsende abfangen: 31.01. plus einen Monat ist der 28./29.02.
  if (d.getUTCDate() < tag) d.setUTCDate(0);
  return alsIso(d);
}

function datumDe(iso: string): string {
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.${j}`;
}

// Wochentag zum Datum: bei einer Frist ist er die Information, die im Kalender
// zaehlt. Gerechnet, nicht hinterlegt.
function wochentagDe(iso: string): string {
  return ausIso(iso).toLocaleDateString("de-DE", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function tageBis(iso: string): number {
  const heute = new Date();
  const h = Date.UTC(heute.getFullYear(), heute.getMonth(), heute.getDate());
  return Math.round((ausIso(iso).getTime() - h) / 86400000);
}

// Klartext fuer die Entscheidungsarten des Schemas. Ohne diese Zuordnung
// stand der rohe Feldwert in der Oberflaeche.
const ENTSCHEIDUNG: Record<string, string> = {
  bewilligung: "Bewilligt",
  teilbewilligung: "Teilweise bewilligt",
  ablehnung: "Abgelehnt",
  aufhebung: "Aufgehoben, Betrag wird zurückgefordert",
  aenderung: "Geändert",
};

type Termin = {
  id: string;
  titel: string;
  datum?: string;
  laufend?: boolean;
  was: string;
  grundlage: string;
};

function termine(b: Bescheid): Termin[] {
  const versand = b.zustellung.versanddatum ?? b.meta.datum;
  // Bekanntgabefiktion beim einfachen Brief: drei Tage nach Aufgabe zur Post.
  const bekanntgabe = plusTage(versand, 3);
  const widerspruchBis = plusMonate(bekanntgabe, b.rechtsbehelf.fristMonate);

  const liste: Termin[] = [
    {
      id: "widerspruch",
      titel: "Letzter Tag für einen Widerspruch",
      datum: widerspruchBis,
      was: `Widerspruch bei der ${b.rechtsbehelf.stelle.name}, schriftlich oder zur Niederschrift.`,
      grundlage: `Bekanntgabe am ${datumDe(bekanntgabe)} plus ${b.rechtsbehelf.fristMonate} Monat`,
    },
  ];

  for (const f of b.fristen) {
    if (f.typ === "widerspruchsfrist") continue;

    // Festes Datum im Datensatz
    if (f.datum) {
      liste.push({
        id: f.id,
        titel:
          f.typ === "weiterleistungsantrag"
            ? "Weiterleistungsantrag stellen"
            : f.beschreibung,
        datum: f.datum,
        was: f.beschreibung,
        grundlage: "Feld fristen im Datensatz",
      });
      continue;
    }

    // Relative Dauer ab Bekanntgabe, z. B. die Zahlungsfrist einer
    // Rueckforderung. ISO-8601-Dauer P<n>M.
    const monate = f.dauer?.match(/^P(\d+)M$/)?.[1];
    if (monate && /bekanntgabe/i.test(f.beginn ?? "")) {
      liste.push({
        id: f.id,
        titel: f.typ === "sonstige" ? "Zahlung fällig" : f.beschreibung,
        datum: plusMonate(bekanntgabe, Number(monate)),
        was: f.beschreibung,
        grundlage: `Bekanntgabe am ${datumDe(bekanntgabe)} plus ${monate} Monat`,
      });
      continue;
    }

    liste.push({
      id: f.id,
      titel: "Laufende Mitteilungspflicht",
      laufend: true,
      was: f.beschreibung,
      grundlage: f.beginn ?? "laufend",
    });
  }
  return liste;
}

function icsEscape(s: string): string {
  return s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
}

function baueIcs(liste: Termin[], b: Bescheid): string {
  const stempel =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const zeilen = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//aufschluss//Demonstrator//DE",
    "CALSCALE:GREGORIAN",
  ];
  for (const t of liste) {
    if (!t.datum) continue;
    zeilen.push(
      "BEGIN:VEVENT",
      `UID:${t.id}-${b.meta.aktenzeichen}@aufschluss.example`,
      `DTSTAMP:${stempel}`,
      `DTSTART;VALUE=DATE:${t.datum.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${plusTage(t.datum, 1).replace(/-/g, "")}`,
      `SUMMARY:${icsEscape(t.titel)}`,
      `DESCRIPTION:${icsEscape(
        `${t.was}\nAktenzeichen ${b.meta.aktenzeichen}, ${b.meta.behoerde.name}. Fiktiver Musterfall aus dem aufschluss-Demonstrator.`
      )}`,
      "END:VEVENT"
    );
  }
  zeilen.push("END:VCALENDAR");
  return zeilen.join("\r\n");
}

export function Empfaenger() {
  const { fall } = useFall();
  const b = fall.bescheid;
  const liste = useMemo(() => termine(b), [b]);
  const ics = useMemo(() => baueIcs(liste, b), [liste, b]);
  const icsUrl = useMemo(
    () => `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
    [ics]
  );
  const t = b.tenor;

  return (
    <>
      <h1 className="kern-heading-large">
        Was beim Empfänger ankommt, wenn der Bescheid ein Datensatz ist
      </h1>
      <p className="einleitung">
        Heute stehen Fristen als Nebensatz in der Rechtsbehelfsbelehrung. Liegen
        sie als Felder vor, wird daraus eine Liste mit Terminen und
        Restlaufzeiten, die sich in den Kalender übernehmen lässt. Alles auf
        dieser Seite ist aus denselben Feldern gerechnet, die auch den Volltext
        erzeugen.
      </p>

      <FallSchalter />

      <h2 className="kern-heading-medium abschnitt-titel">Die Entscheidung</h2>
      <dl className="fakten">
        <div>
          <dt>Ergebnis</dt>
          <dd>{ENTSCHEIDUNG[t.entscheidung] ?? t.entscheidung}</dd>
        </div>
        {t.leistungshoehe && (
          <div>
            <dt>Betrag</dt>
            <dd>
              {t.leistungshoehe.betrag.toLocaleString("de-DE", {
                style: "currency",
                currency: t.leistungshoehe.waehrung,
              })}
              {t.intervall ? ` ${t.intervall}` : ""}
            </dd>
          </div>
        )}
        {t.bewilligungszeitraum && (
          <div>
            <dt>Zeitraum</dt>
            <dd>
              {datumDe(t.bewilligungszeitraum.von)} bis{" "}
              {datumDe(t.bewilligungszeitraum.bis)}
            </dd>
          </div>
        )}
      </dl>

      <h2 className="kern-heading-medium abschnitt-titel">Ihre Termine</h2>
      {/* Datumsgefuehrte Tabelle statt Karten: das Datum steht in einer eigenen
          Spalte und die Termine liegen untereinander auf einer Achse, wie in
          einem Kalender. Kasten und farbiger Balken je Termin entfallen. */}
      <table className="kern-table termine">
        <caption className="visually-hidden">
          Termine und Fristen aus diesem Bescheid
        </caption>
        <thead>
          <tr className="kern-table__row">
            <th scope="col" className="kern-table__header">
              Termin
            </th>
            <th scope="col" className="kern-table__header">
              Was zu tun ist
            </th>
          </tr>
        </thead>
        <tbody className="kern-table__body">
          {liste.map((termin) => {
            const rest = termin.datum ? tageBis(termin.datum) : null;
            return (
              <tr className="kern-table__row" key={termin.id}>
                <th scope="row" className="kern-table__header termin-wann">
                  {termin.laufend ? (
                    <span className="termin-tag">laufend</span>
                  ) : (
                    <>
                      <span className="termin-tag">
                        {wochentagDe(termin.datum!)} {datumDe(termin.datum!)}
                      </span>
                      {rest !== null && (
                        <span className="termin-rest">
                          {rest > 0
                            ? `noch ${rest} Tage`
                            : rest === 0
                              ? "heute"
                              : "abgelaufen"}
                        </span>
                      )}
                    </>
                  )}
                </th>
                <td className="kern-table__cell">
                  <span className="termin-titel">{termin.titel}</span>
                  <span className="termin-was">{termin.was}</span>
                  <span className="termin-grundlage">
                    Berechnet aus: {termin.grundlage}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="aktion">
        <a
          className="kern-btn kern-btn--primary"
          href={icsUrl}
          download={`fristen-${b.meta.aktenzeichen}.ics`}
        >
          <span className="kern-label">Termine als Kalenderdatei laden</span>
        </a>
      </p>
      <p className="aktion-hinweis">
        Die Datei entsteht im Browser aus dem Datensatz, ohne Server. Genau
        dieser Schritt ist heute unmöglich, weil der Bescheid als Fließtext
        ankommt.
      </p>
    </>
  );
}
