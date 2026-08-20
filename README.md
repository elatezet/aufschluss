# aufschluss – Demonstrator

Bescheide als strukturierter, offener Datensatz statt als Fließtext. Der Demonstrator zeigt
einen Wohngeld-Bewilligungsbescheid als **eine Datenquelle mit drei gleichberechtigten
Ansichten**:

1. **Rechtssicherer Volltext** – bausteinbasiert, mit Normbezügen, wie er heute aus
   Fachverfahren kommt
2. **Alltagssprache** – dieselben Daten, dieselbe Reihenfolge, dieselben Fakten,
   adressatenorientiert formuliert
3. **Maschinenformat (JSON)** – Tenor, Berechnung, Fristen, Rechtsbehelf und
   Zustellmetadaten als maschinenlesbare Felder (Kalender, Wallets, Fachverfahren, Dritte)

Beitrag zur SPRIND/BMDS-Mission „Deutschland, was geht?", Problemfeld **Verwaltung in
Alltagssprache**.

> **Fiktiver Musterfall:** Alle Personen, Aktenzeichen, IBANs und Beträge sind erfunden und
> nur an realistischen Größenordnungen orientiert (2-Personen-Haushalt, Mietenstufe IV,
> WoGG-Systematik). Der Demonstrator enthält bewusst **keine Wohngeld-Berechnungslogik** –
> er zeigt die Struktur des Bescheids, nicht die Berechnung.

## Screenshots

| Volltext | Alltagssprache | Maschinenformat |
|---|---|---|
| ![Rechtssicherer Volltext](screenshots/1-volltext.png) | ![Alltagssprache](screenshots/2-alltagssprache.png) | ![Maschinenformat](screenshots/3-maschinenformat.png) |

Freitext-Residual in Aktion: `screenshots/2b-alltagssprache-originaltext.png`

## Architektur

```
bescheid.schema.json          JSON-Schema v0 (offener Arbeitsstandard-Vorschlag,
                              FIM-/XÖV-anschlussfähig gedacht)
        │
src/data/musterfall.ts        EIN Bescheid als Datensatz (konform zum Schema):
                              Tenor, Berechnung (Positionen), Begründung mit
                              Normbezug, Nebenbestimmungen, Fristen,
                              Rechtsbehelf, Zustellmetadaten
        │
src/data/bausteine.ts         Baustein-Bibliothek: juristisch freigegebene
                              Textbaustein-PAARE (amtlich / alltagssprachlich),
                              parametrisiert – die einzige Stelle, an der
                              Sprache lebt
        │
src/lib/render.ts             Deterministischer Multi-Renderer: läuft über die
                              Baustein-Referenzen des Datensatzes, schlägt das
                              Sprachpaar nach, setzt Parameter ein
        │
src/App.tsx                   Drei Ansichten (Tabs), KERN-nahe UI,
                              barrierefreies Tab-Pattern
```

Ergänzend: `src/lib/wstf.ts` berechnet die **Wiener Sachtextformel** je Textfassung
(Lesbarkeits-Delta der beiden Renderings, im UI als Badge sichtbar).

## Determinismus-Prinzip

**Kein generierter Text erreicht ungeprüft einen Menschen.**

- Beide Textfassungen entstehen **deterministisch aus denselben Schema-Feldern**. Der
  Datensatz referenziert Bausteine nur per ID plus Parameter; die Sprachfassungen liegen
  als geprüfte Paare in der Baustein-Bibliothek.
- LLMs arbeiten im Zielbild nur **redaktionell zur Build-Zeit** (Übersetzung eines
  Bausteins in sein Alltagssprache-Pendant, mit juristischem Review-Workflow) – nie zur
  Laufzeit am Einzelbescheid. Dieser Demonstrator enthält gar keinen LLM-Anteil.
- **Freitext-Residual-Regel:** Fallindividuelle Passagen (Sachverhalt,
  Ermessensbegründung) sind keine Bausteine. Sie stehen als Freitext im Datensatz, tragen
  das Flag `original: true`, werden in jedem Rendering **wörtlich übernommen** und im
  Alltagssprache-Rendering **sichtbar als Originaltext markiert – nie übersetzt**.

## Entwicklung

```bash
npm install
npm run dev          # Entwicklungsserver
npm run build        # Typecheck + Produktions-Build (dist/)
npm run preview      # Build lokal ausliefern (Port 4173)
npm run screenshots  # Playwright-Screenshots je Ansicht (Preview muss laufen)
```

Stack: Vite + React + TypeScript, kein Backend, keine externen Ressourcen zur Laufzeit
(CSP-fest). UI orientiert am KERN-UX-Standard der deutschen Verwaltung (zur Bauzeit war
kein KERN-npm-Paket aus der Sandbox erreichbar; die Tokens sind KERN-nah selbst gesetzt:
System-Fonts, hohe Kontraste, sichtbarer Fokus, nüchterne Behörden-Anmutung).

## Lizenz und Ausblick

- **Lizenz:** EUPL-1.2 (siehe `LICENSE`)
- **Stand:** Demonstrator zur Bewerbung (Slice A), gebaut im August 2026.
- Förderphase (Slice B): zweiter Bescheidtyp, Textbaustein-Compiler mit Review-UI,
  Leichte Sprache, Mehrsprachigkeit, Verwaltungsansichten (Vorschau, Auskunft,
  Schreibhilfe), juristische Validierung und Veröffentlichung auf openCode.de.
