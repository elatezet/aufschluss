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
        Bescheide, die man beim ersten Lesen versteht
      </h1>
      <p className="einleitung">
        Dieser Demonstrator zeigt, wie ein Bescheid entstehen kann, ohne dass
        Verständlichkeit und Rechtssicherheit gegeneinander stehen. Alles hier
        läuft mit erfundenen Musterfällen.
      </p>

      {/* Problem und Ansatz zuerst, in Alltagssprache und ohne Fachvokabular:
          eine Demo über Verständlichkeit darf nicht selbst Vorwissen
          voraussetzen. Die Fachbegriffe kommen erst im Architekturbild. */}
      <div className="aufschlag">
        <section className="aufschlag-teil" aria-labelledby="das-problem">
          <h2 className="aufschlag-marke" id="das-problem">
            Das Problem
          </h2>
          <p>
            Ein Bescheid ist der Brief, mit dem ein Amt entscheidet: über
            Wohngeld, über einen Antrag, über eine Rückzahlung. Geschrieben wird
            er so, dass er vor Gericht hält, und nicht so, dass ihn der
            Empfänger versteht.
          </p>
          <p>
            Das hat Folgen. Bei der Grundsicherung im Alter nehmen rund 62
            Prozent der Berechtigten ihren Anspruch nicht wahr, auch weil das
            Verfahren als zu kompliziert und schwer verständlich gilt (DIW
            2019). Im Amt kommt jeder unverstandene Bescheid zurück: als Anruf,
            als Nachfrage am Schalter, als Widerspruch, der sachlich unbegründet
            ist und trotzdem bearbeitet werden muss.
          </p>
        </section>
        <section className="aufschlag-teil" aria-labelledby="der-ansatz">
          <h2 className="aufschlag-marke" id="der-ansatz">
            Der Ansatz
          </h2>
          <p>
            Der Bescheid wird hier zuerst als Daten festgehalten und erst danach
            in Sprache gebracht. Entscheidung, Berechnung, Fristen und
            Rechtsmittel liegen als einzelne Felder vor, nicht als ein Block
            Text.
          </p>
          <p>
            Aus denselben Feldern entstehen mehrere Fassungen desselben
            Bescheids, die alle dasselbe sagen: der rechtsverbindliche Text,
            eine Fassung in Alltagssprache, eine englische und eine für
            Maschinen, die die Frist in den Kalender legt. Geprüft wird dabei
            einmal der Textbaustein und nicht jeder einzelne Brief.
          </p>
        </section>
      </div>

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
