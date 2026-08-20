# Gestaltung

Wie dieser Demonstrator gestaltet ist, welche Werte erlaubt sind und was beim
Arbeiten mit KERN schon schiefgegangen ist. Wer hier etwas ändert, liest zuerst
die Regel und dann die Fallen.

## Die Regel

Das Designsystem ist **KERN-UX**, das Designsystem der deutschen Verwaltung
(`@kern-ux/native`, EUPL-1.2, ab 01.01.2027 Produkt des IT-Planungsrats). Es ist
lokal gebundelt; zur Laufzeit lädt die Anwendung keine externe Ressource. Auch
die Schriften Fira Sans und Fira Mono kommen aus dem Paket, nicht von einem
Font-Dienst.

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

Drei Zustände, umschaltbar in der Leiste unter dem Kopf
(`src/components/Thema.tsx`):

| Zustand | Mechanik |
|---|---|
| System | kein Attribut, KERN folgt `prefers-color-scheme` |
| Hell | `document.body.dataset.kernTheme = "light"` |
| Dunkel | `document.body.dataset.kernTheme = "dark"` |

Die Wahl liegt in `localStorage` unter `aufschluss-farbschema` und wird in
`main.tsx` vor dem ersten Rendern angewandt, damit die Seite nicht erst im
Systemschema aufblitzt. Ist der Speicher gesperrt, gilt die Systemeinstellung.

Beide Schemata tragen dieselben Token-Namen. Deshalb funktioniert auch das
Architekturbild im Dunkelmodus: sein SVG setzt keine Farbe hart, sondern nutzt
`var(--kern-color-*)` für Fläche, Linie, Text und Marke. **Wer Grafik ergänzt,
hält sich daran** – ein hart gesetztes `#fff` fällt im Dunkelmodus aus.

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

Die Wortmarke ist der Schriftzug „aufschluss" in Fira Sans, Gewicht 600, weiss
auf `--kern-color-action-default`. Das Favicon nimmt daraus die Glyphe `a`.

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
