import { useRoute, type RouteId } from "./lib/route";
import { ThemaSchalter } from "./components/Thema";
import { Start } from "./views/Start";
import { Bescheid } from "./views/Bescheid";
import { Verwaltung } from "./views/Verwaltung";
import { Empfaenger } from "./views/Empfaenger";
import { Vergabe } from "./views/Vergabe";

const NAV: { id: RouteId; label: string }[] = [
  { id: "start", label: "Überblick" },
  { id: "bescheid", label: "Bescheid" },
  { id: "empfaenger", label: "Empfänger" },
  { id: "verwaltung", label: "Sachbearbeitung" },
  { id: "vergabe", label: "Vergabe" },
];

export default function App() {
  const [route, gehe] = useRoute();

  return (
    <>
      <a className="skip-link" href="#hauptinhalt">
        Zum Inhalt springen
      </a>
      <header className="app-header">
        <div className="inhalt-breite app-header-inhalt">
          <a
            className="app-marke-link"
            href="#/start"
            onClick={(e) => {
              e.preventDefault();
              gehe("start");
            }}
          >
            <span className="app-marke">aufschluss</span>
          </a>
          <p className="app-untertitel">Bescheide als offener Datensatz</p>
        </div>
      </header>

      {/* Die Leiste traegt Flaeche und Trennlinie. Der Farbschema-Umschalter
          steht neben <nav> und nicht darin: er ist keine Navigation. */}
      <div className="leiste">
        <div className="inhalt-breite leiste-inhalt">
          <nav className="hauptnav" aria-label="Ansichten">
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#/${n.id}`}
                    aria-current={route === n.id ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      gehe(n.id);
                    }}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ThemaSchalter />
        </div>
      </div>

      <main id="hauptinhalt" className="inhalt-breite">
        {route === "start" && <Start gehe={gehe} />}
        {route === "bescheid" && <Bescheid />}
        {route === "empfaenger" && <Empfaenger />}
        {route === "verwaltung" && <Verwaltung />}
        {route === "vergabe" && <Vergabe />}
      </main>

      <footer className="app-footer">
        <div className="inhalt-breite">
          <p>
            aufschluss-Demonstrator · Open Source unter EUPL-1.2 · Beitrag zur
            SPRIND/BMDS-Mission „Deutschland, was geht?" (Problemfeld:
            Verwaltung in Alltagssprache) · gebaut mit dem KERN-UX-Designsystem
            der deutschen Verwaltung (@kern-ux/native)
          </p>
          <p className="fuss-hinweis">
            Alle Musterfälle sind fiktiv. Personen, Aktenzeichen und Beträge
            sind erfunden und nur an realistischen Größenordnungen orientiert;
            eine Wohngeld-Berechnung findet nicht statt. Gezeigt wird die
            Struktur. Was als Zielbild markiert ist, skizziert die Anwendung und
            läuft nicht auf echten Vergabedaten.
          </p>
        </div>
      </footer>
    </>
  );
}
