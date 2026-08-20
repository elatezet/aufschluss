import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// KERN-UX Designsystem der deutschen Verwaltung (EUPL-1.2, @kern-ux/native).
// Lokal gebundelt, keine CDN-Abhaengigkeit zur Laufzeit (CSP-fest).
import "@kern-ux/native/dist/kern.min.css";

// Schrift: Manrope (SIL Open Font License) statt der KERN-Vorgabe Fira Sans.
// Bewusste Abweichung, begruendet in docs/design.md. Lokal gebundelt.
import "./fonts/manrope.css";

// Projektspezifische Ergaenzungen, ausschliesslich auf KERN-Tokens aufgebaut.
import "./styles.css";

import { liesThema, wendeThemaAn } from "./components/Thema";

// Gespeicherte Schemawahl vor dem ersten Rendern setzen, damit die Seite nicht
// erst im Systemschema aufblitzt.
wendeThemaAn(liesThema());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
