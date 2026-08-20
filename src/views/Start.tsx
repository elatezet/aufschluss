import { Architektur } from "../components/Architektur";
import type { RouteId } from "../lib/route";

type Einstieg = {
  route: RouteId;
  titel: string;
  stand: "gebaut" | "zielbild";
  text: string;
};

const EINSTIEGE: Einstieg[] = [
  {
    route: "bescheid",
    titel: "Der Bescheid",
    stand: "gebaut",
    text: "Zwei Musterfälle, jeder viermal aus demselben Datensatz ausgegeben: rechtssicherer Volltext, Alltagssprache, Englisch und Maschinenformat. Die Bewilligung und die Rückforderung, bei der Unverständlichkeit Geld kostet.",
  },
  {
    route: "empfaenger",
    titel: "Was beim Empfänger ankommt",
    stand: "gebaut",
    text: "Aus den Feldern Fristen, Rechtsbehelf und Mitteilungspflicht wird eine Liste mit Terminen und Restlaufzeiten, dazu ein Kalender-Export. Bei der Rückforderung laufen zwei Fristen gleichzeitig.",
  },
  {
    route: "verwaltung",
    titel: "Was die Sachbearbeitung sieht",
    stand: "gebaut",
    text: "Vorschau vor dem Versand und Auskunftsansicht für Anruf und Vorsprache, beide aus demselben Renderer. Wer den Bescheid verantwortet, sieht seine Wirkung vorher.",
  },
  {
    route: "vergabe",
    titel: "Derselbe Ansatz in der Vergabe",
    stand: "zielbild",
    text: "Eignung als Datensatz statt als Dokumentenmappe: Lückenliste je Ausschreibung und eine aggregierte Marktabdeckungs-Abfrage. Lauffähig, aber auf einem fiktiven Bestand statt auf echten Vergabedaten.",
  },
];

export function Start({ gehe }: { gehe: (r: RouteId) => void }) {
  return (
    <>
      <h1 className="kern-heading-large">
        Jede Fassung des Bescheids entsteht aus einem geprüften Datensatz
      </h1>
      <p className="einleitung">
        Tenor, Begründung mit Normbezug, Berechnung, Fristen und Rechtsbehelf
        werden Felder in einem offenen Schema. Aus dieser einen Quelle erzeugt
        ein Renderer den rechtsverbindlichen Volltext, eine Fassung in
        Alltagssprache und ein Maschinenformat für Kalender und Fachverfahren.
        Die juristische Prüfung wandert vom einzelnen Bescheid auf den
        Textbaustein.
      </p>

      <h2 className="kern-heading-medium abschnitt-titel">Die Architektur</h2>
      <Architektur />

      <h2 className="kern-heading-medium abschnitt-titel">Vier Ansichten</h2>
      <ul className="einstiege">
        {EINSTIEGE.map((e) => (
          <li key={e.route}>
            <a
              className="einstieg"
              href={`#/${e.route}`}
              onClick={(ev) => {
                ev.preventDefault();
                gehe(e.route);
              }}
            >
              <span className="einstieg-titel">{e.titel}</span>
              <span className="einstieg-text">{e.text}</span>
              {/* Der Reifegrad steht am Kartenfuss und konkurriert damit nicht
                  mehr mit der Ueberschrift um die erste Aufmerksamkeit. */}
              <span className={`stand stand--${e.stand}`}>
                Stand: {e.stand === "gebaut" ? "gebaut" : "Zielbild"}
              </span>
            </a>
          </li>
        ))}
      </ul>

    </>
  );
}
