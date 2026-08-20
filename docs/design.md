# Gestaltung

Wie dieser Demonstrator gestaltet ist, welche Werte erlaubt sind und was beim
Arbeiten mit KERN schon schiefgegangen ist. Wer hier etwas ändert, liest zuerst
die Regel und dann die Fallen.

## Die Regel

Das Designsystem ist **KERN-UX**, das Designsystem der deutschen Verwaltung
(`@kern-ux/native`, EUPL-1.2, ab 01.01.2027 Produkt des IT-Planungsrats). Es ist
lokal gebundelt; zur Laufzeit lädt die Anwendung keine externe Ressource.

**Eine Abweichung ist bewusst gesetzt: die Schrift.** KERN legt Fira Sans fest,
diese Anwendung nutzt Inter. Begründung und Bedingungen stehen unter Schrift.
Alles andere, also Farben, Abstände, Komponenten und Zustände, kommt unverändert
aus KERN.

Daraus folgt für `src/styles.css`:

- **Keine eigenen Farbwerte.** Jede Farbe ist ein `--kern-color-*`-Token.
- **Keine eigenen Abstands-, Schriftgrößen- oder Rahmenwerte.** Alles kommt aus
  `--kern-metric-*`, `--kern-font-size-*`, `--kern-typography-*`.
- **Zwei Ausnahmen, beide dokumentiert:** `--mass-text` (siehe Typografie)
  benennt eine Rolle und bezieht ihren Wert aus einem KERN-Größentoken. Das
  Favicon trägt aufgelöste Token-Werte, weil eine Bilddatei keine CSS-Variablen
  kennt (siehe Marke und Favicon).
- KERN-Komponentenklassen stehen direkt im Markup. In `styles.css` steht nur
  Layout und das, wofür KERN keine Komponente hat.

Was KERN nicht liefert und deshalb im Projekt selbst gebaut ist: das
Tab-Pattern (`role="tablist"`), das Architekturbild als handgeschriebenes
Inline-SVG, die Lesbarkeitszeile und die Kartenliste der Startseite.

## Fallen, die schon zugeschlagen haben

**1. Buttons: Textfarbe und Innenabstand leben am Kindelement.** Nicht
`.kern-btn` gestalten, sondern `.kern-label` darin. Ein Button ohne
`<span class="kern-label">` bleibt ohne Innenabstand.

```jsx
<button className="kern-btn kern-btn--secondary kern-btn--x-small">
  <span className="kern-label">Hell</span>
</button>
```

**2. Zeilenhöhe: die statische Variante nehmen.** Lauftext gehört an
`--kern-typography-line-height-medium-static` (16 auf 24). Die adaptive Variante
ist 2rem und ergibt bei 16px eine Zeilenhöhe von 2,0.

**3. Elementselektoren verlieren gegen Klassen am selben Element.**
`main` trägt selbst `.inhalt-breite`. Eine Regel `main { padding: ... }` hat die
Spezifität 0-0-1 und verliert gegen `.inhalt-breite { padding: 0 1rem }` mit
0-1-0. Die Innenabstände oben und unten fielen dadurch monatelang auf 0, obwohl
die Regel im Stylesheet stand. Richtig ist `main.inhalt-breite`. Wer eine
Layoutklasse und einen Elementselektor am gleichen Element benutzt, prüft die
berechneten Werte im Browser und verlässt sich nicht auf die Quelle.

**4. Das Farbschema-Attribut gehört auf `<body>`, nicht auf `<html>`.** KERN
definiert das dunkle Token-Set per Attributselektor `[data-kern-theme=dark]`
(0-1-0) und die Systemvariante per `:root` im Media-Query (0-1-0). Auf `<html>`
sind beide gleich spezifisch und die Reihenfolge im Stylesheet entscheidet. Auf
`<body>` gewinnt die eigene Deklaration verlässlich gegen den geerbten Wert.

## Farbschema

Ein Icon-Knopf rechts im Kopf, neben dem Untertitel
(`src/components/Thema.tsx`). Voreinstellung ist das System; solange sie gilt,
folgt die Anzeige einer Änderung am Betriebssystem. Der Knopf wechselt zwischen
hell und dunkel und zeigt das Ziel des Klicks, nicht den Zustand; die
Beschriftung sagt dasselbe.

| Zustand | Mechanik |
|---|---|
| System (Voreinstellung) | kein Attribut, KERN folgt `prefers-color-scheme` |
| Hell | `document.body.dataset.kernTheme = "light"` |
| Dunkel | `document.body.dataset.kernTheme = "dark"` |

Die Icons kommen aus KERN (`kern-icon--light-mode`, `kern-icon--dark-mode`), als
CSS-Maske mit Data-URI, also ohne externe Ressource. Der Knopf selbst ist kein
`kern-btn`: die Variante `secondary` zeichnet Rand und Text in der Aktionsfarbe
und wäre auf der Kopffarbe unsichtbar. Er erbt die Farbe des Kopfes und setzt
keine eigene.

Die Wahl liegt in `localStorage` unter `aufschluss-farbschema` und wird in
`main.tsx` vor dem ersten Rendern angewandt, damit die Seite nicht erst im
Systemschema aufblitzt. Ist der Speicher gesperrt, gilt die Systemeinstellung.

Beide Schemata tragen dieselben Token-Namen. Deshalb funktioniert auch das
Architekturbild im Dunkelmodus: sein SVG setzt keine Farbe hart, sondern nutzt
`var(--kern-color-*)` für Fläche, Linie, Text und Marke. **Wer Grafik ergänzt,
hält sich daran** – ein hart gesetztes `#fff` fällt im Dunkelmodus aus.

## Schrift

Verwendet wird **Inter** von Rasmus Andersson unter der **SIL Open Font
License 1.1**. Die Dateien liegen unter `src/fonts/inter/`, der Lizenztext
daneben als `OFL.txt`. Eine variable Datei je Subset, Gewichtsachse 100 bis 900,
zusammen rund 230 KB; der Browser lädt nur die Subsets, die der Text braucht.
Abgedeckt sind Latin, Latin Extended, Kyrillisch (auch erweitert), Griechisch
(auch erweitert) und Vietnamesisch. Arabisch fehlt und bräuchte eine eigene
Familie.

Der Wechsel sitzt an der einen Fuge, die KERN dafür vorsieht: das Token
`--kern-typography-font-family-default` ist bei KERN selbst nur ein Alias auf die
konkrete Familie, und alle Komponenten hängen daran. Im Projekt-Layer wird es
einmal umgelegt, das genügt. Monospace bleibt unberührt, Inter hat keine
Monospace-Variante.

**Was dabei zu wissen ist:** KERN begründet die Wahl von Fira Sans mit
Lesbarkeit und Zeichenabdeckung; die Typografie-Seite von KERN äußert sich nicht
dazu, ob eine abweichende Schrift zulässig ist. Wer im Antrag oder im Fußtext
KERN-Konformität behauptet, sollte die Abweichung erwähnen, statt sie stehen zu
lassen. Zurückgedreht ist sie mit einer Zeile.

**Nicht verwendbar wäre General Sans von Fontshare**, obwohl dort ebenfalls als
kostenlos geführt: die ITF Free Font License verbietet die Weitergabe der
Schriftdateien ausdrücklich auch über ein Repository und über öffentlich
erreichbare Server. Für ein klonbares EUPL-Repo ist das ausgeschlossen. Bei
Schriften entscheidet nicht der Preis, sondern das Recht zur Weitergabe.

Geprüft wurde vor dem Wechsel: Tabellenziffern. Die Anwendung setzt in Tabellen,
Fristen und Kennzahlen auf `font-variant-numeric: tabular-nums`. Bei Inter
gleicht das die Ziffernbreiten auf denselben Wert aus, gemessen im Browser, wie
zuvor bei Fira Sans.

**Zwischenstand für das Protokoll:** vor Inter lief der Demonstrator kurz auf
Manrope, ebenfalls OFL. Der Wechsel auf Inter ist eine Entscheidung von David.
Inter ist für Bedienoberflächen in kleinen Graden gezeichnet und deckt mehr
Zeichen ab; der Preis ist Wiedererkennbarkeit, weil sie die verbreitetste
Oberflächenschrift der letzten Jahre ist.

## Typografie

- **Lauftext:** `--kern-typography-font-size-small-static` auf
  `--kern-typography-line-height-medium-static`, also 16 auf 24.
- **Überschriften:** KERN-Klassen `kern-heading-large`, `kern-heading-medium`,
  `kern-heading-small`. Größe und Ebene sind unabhängig: eine
  Abschnittsüberschrift direkt unter der Seitenüberschrift ist ein `h2`, auch
  wenn sie `kern-heading-small` trägt. Ebenen nie überspringen.
- **Textmaß:** `--mass-text` (`--kern-512`, also 32rem) begrenzt Prosa.
  Gemessen ergibt das bei Fira Sans 16px rund **68 Zeichen je Zeile**. Vorher
  standen 46rem und damit **98 Zeichen**, deutlich über der Leseempfehlung von
  45 bis 80. Für einen Demonstrator über Verständlichkeit ist das Maß kein
  Detail. Tabellen und das Bescheid-Blatt behalten ihre eigene Breite,
  begrenzt wird der Absatz.
- **Zahlen:** in Tabellen und Kennzahlen `font-variant-numeric: tabular-nums`,
  damit Stellen untereinander stehen.

## Marke und Favicon

Die Wortmarke ist der Schriftzug „aufschluss" in Inter, Gewicht 600, weiss
auf `--kern-color-action-default`. Das Favicon nimmt daraus die Glyphe `a`. Wird
die Schrift gewechselt, wird das Favicon neu erzeugt.

Es liegt als **gerasterte PNG** in `public/` (32, 180, 192 und 512 Pixel), nicht
als SVG. Grund: ein SVG-Favicon kann keine Schrift mitbringen und fiele je
System auf eine andere Grundschrift zurück. Rasterisiert sieht die Marke überall
gleich aus und die Regel, zur Laufzeit nichts nachzuladen, bleibt unberührt.

Erzeugt wird sie mit Chrome über Playwright: die Glyphe wird auf ein Canvas
gezeichnet, die Schriftgröße aus der gemessenen Tintenhöhe zurückgerechnet
(Höhenanteil 0,62, beim Touch-Icon 0,56 wegen des iOS-Beschnitts) und auf die
**Tintenfläche** zentriert, nicht auf die Glyphenbox. Ein auf die Box
zentriertes kleines `a` sitzt sichtbar links und zu tief.

**Zweite dokumentierte Ausnahme von der Token-Regel:** in einer Bilddatei können
keine CSS-Variablen stehen. Das Favicon trägt deshalb die *aufgelösten* Werte
der beiden Tokens, `oklch(42.84% 0.1689 265.02)` und `oklch(100% 0 0)`. Ändert
KERN diese Tokens, muss die Datei neu erzeugt werden; sie ist kein eigener
Farbentscheid.

## Beschriftung von Bedienelementen

Jede Gruppe aus Umschaltern trägt eine **sichtbare** Beschriftung in der Klasse
`.feld-marke`: „Musterfall" über dem Fall-Umschalter, „Ausgabe" über den
Fassungen des Bescheids, „Ansicht" über den Umschaltern in Sachbearbeitung und
Vergabe, „Anzeigen" über Datensatz und Schema. Vorher trugen diese Gruppen nur
ein `aria-label`, also eine Beschriftung für Screenreader und keine für
Sehende.

Die sichtbare Beschriftung ist gleichzeitig der zugängliche Name: die Gruppe
verweist mit `aria-labelledby` auf sie, statt daneben ein eigenes `aria-label`
zu führen. Zwei Namen für dieselbe Gruppe driften auseinander.

## Abstände

Verfügbare Stufen aus `--kern-metric-space-*`:

| Token | Wert |
|---|---|
| `2x-small` | 2px |
| `x-small` | 4px |
| `small` | 8px |
| `default` | 16px |
| `large` | 24px |
| `x-large` | 32px |
| `2x-large` | 40px |
| `5x-large` | 64px |

Seitenrhythmus: `main.inhalt-breite` setzt 40px oben und 64px unten, seitlich
16px. Der Abstand zur ersten Überschrift kommt aus diesem Innenabstand, nicht
aus einem Rand an der Überschrift. Ein Zwischenwert, den es als Token nicht
gibt, wird nicht erfunden, sondern aus zwei Stufen zusammengesetzt oder auf die
nächste Stufe gelegt.

Das Kartenraster der Startseite verlangt `minmax(var(--kern-384), 1fr)`. Im
1024er Inhaltsbereich ergibt das zwei Spalten. Mit den früheren 19rem wurden es
drei und die vierte Karte stand allein in der zweiten Zeile.

## Ruhe als Voreinstellung

Der Demonstrator zeigt Bescheide. Alles, was um den Inhalt herum um
Aufmerksamkeit konkurriert, arbeitet gegen die eigene These. Daraus folgen vier
Regeln:

**Linien sind 1px.** Zwei Pixel bleiben der Summenzeile einer Tabelle
vorbehalten. Um jede Trennlinie steht Luft, mindestens 24px.

**Die Aktionsfarbe markiert Aktionen.** Links, Knöpfe und die aktive Marke in
der Navigation, nichts sonst. Sie steht im hellen Schema eine Stufe dunkler als
KERNs Voreinstellung, `darkblue-800` statt `darkblue-700`, weil 700 als Fläche
zu laut auftritt. Das Kopfband trägt eine eigene Farbe und nicht die
Aktionsfarbe: `darkblue-950`, der mattste dunkle Blauton der Palette
(Buntheit 0,147 gegen 0,186 bei 850 und 900), mit `darkblue-025` als Text.
Beide Werte gelten in hell und dunkel gleich, ein Band, das im Dunkelmodus
aufhellt, wäre kein Band mehr. Im dunklen Schema bleibt KERNs `darkblue-300` stehen: dort ist
die Wahl Kontrast und nicht Geschmack. Beide Werte kommen aus der KERN-Palette,
es entsteht keine eigene Farbe. Der Kopf ist eine neutrale Fläche; eine
vollflächige Aktionsfarbe dort trägt keine Bedeutung und übertönt, was darunter
steht. Der aktive Tab zeigt die Fläche seines Panels und eine schmale Marke
oben statt eines blauen Blocks.

**Kein farbiger Balken links.** Er war dreimal im Einsatz, um eine Karte, eine
Frist oder eine Fassung auszuzeichnen, und hat jedes Mal Struktur durch Farbe
ersetzt. Wo etwas gegenübergestellt oder aufgelistet wird, ist das eine
**Tabelle**: Zeilen und Spalten mit Überschriften. Screenreader bekommen die
Zuordnung mitgeliefert, und Fassungen brauchen keine Einfärbung, weil die
Spaltenüberschrift sie benennt. Die einzige Ausnahme bleibt die Markierung von
Originaltext im Bescheid, weil sie rechtlich etwas aussagt.

**Der Fokusring ist Pflicht und gehört genau einmal auf ein Element.** KERN
zeichnet für seine eigenen Komponenten 4px mit 2px Abstand. Eine zusätzliche
globale Regel im Projekt ergab dort einen Doppelring. Umgekehrt gilt: für
Elemente, die keine KERN-Komponenten sind, greift KERNs Reset und nimmt den Ring
weg, teils mit hoher Spezifität. Gemessen hatte `.tab` deshalb **gar keinen**
sichtbaren Fokus, weil KERN mit
`[tabindex]:not([tabindex="-1"]):focus:focus-visible { outline: 0 }` bei 0-4-0
liegt und die Tabs wegen des Tab-Patterns ein `tabindex` tragen. Deshalb trägt
das Projekt einen Ring nur für seine eigenen Bedienelemente, in einer Liste, und
für die Tabs mit erhöhter Spezifität. Wer hier ein Element ergänzt, prüft mit
der Tabulatortaste, ob es einen Ring hat, und misst nicht am Screenshot.

**Dauerinformation gehört hinter ein (i).** Lesbarkeitswert und Hinweis zum
Stand der Übersetzung stehen als leise Zeile mit Aufklapper, nicht als Kasten.
Ein Aufklapper unterstreicht beim Hover nicht: er ist kein Link, die Rückmeldung
kommt aus der Fläche.

## Barrierefreiheit

Anspruch ist WCAG 2.1 AA, **gemessen statt geschätzt**. Der Durchlauf am
20.08.2026 über alle fünf Ansichten in beiden Farbschemata:

- **Kontrast:** 259 Textknoten je Schema geprüft, jeder gegen seinen effektiv
  gerenderten Hintergrund, Schwelle 4.5:1 beziehungsweise 3:1 für großen Text.
  **0 Verstöße.** Das trägt KERN, nicht das Projekt.
- **Überschriftenfolge:** keine übersprungene Ebene, genau ein `h1` je Ansicht.
  Sachbearbeitung und Vergabe sprangen vorher von `h1` auf `h3`.
- **Zielgrößen:** die Schaltflächen der Umschalter sind 32px hoch und erfüllen
  die 24px aus WCAG 2.2 Zielgröße (Minimum).
- **Tastatur:** Sprungmarke zum Inhalt, sichtbarer Fokus über
  `:focus-visible` mit `--kern-color-action-focus-default`, Tab-Pattern mit
  Pfeiltasten, alle Umschalter mit `aria-pressed`.
- **Landmarken:** `header`, `nav` mit Label, `main` mit `id="hauptinhalt"`,
  `footer`. Der Farbschema-Umschalter steht neben `nav` und nicht darin, weil er
  keine Navigation ist.

So wird gemessen: die Anwendung starten, dann im Browser über alle Ansichten
laufen und für jeden Textknoten die Vordergrund- und die effektive
Hintergrundfarbe auslesen, nach sRGB umrechnen und das Kontrastverhältnis
bilden. Farben liegen in `oklch` vor, deshalb führt der Weg über ein Canvas
statt über Zeichenkettenvergleiche. Dasselbe für `[data-kern-theme=dark]`.
Geschätzte Werte gelten nicht.

## Prüfen vor dem Ausliefern

```bash
npm run build          # Typprüfung und Produktions-Build
grep -rc $'\u2014' src/  # Geviertstrich in deutschen Texten: muss 0 sein
npm run screenshots    # Belegaufnahmen je Ansicht
```

Dazu der Kontrast- und Überschriftendurchlauf oben, in Hell und Dunkel.

---

*Angelegt: 2026-08-20*
