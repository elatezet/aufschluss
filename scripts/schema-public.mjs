// Das Schema liegt im Repo-Wurzelverzeichnis, weil die Anwendung es importiert.
// Damit die $id des Schemas auch aufloest, wird es zusaetzlich unter public/
// ausgeliefert. Eine Quelle, zwei Orte: kopiert wird beim Build, nicht gepflegt.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public", { recursive: true });
copyFileSync("bescheid.schema.json", "public/bescheid.schema.json");
console.log("bescheid.schema.json nach public/ kopiert");
