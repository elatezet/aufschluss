import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Bescheidkern-Demonstrator – keine externen Ressourcen zur Laufzeit (CSP-fest).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
