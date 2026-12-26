import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Écrit sw.js avec la liste exacte des fichiers du site : à l'épicerie, sans réseau, tout s'ouvre quand même. */
const horsLigne: Plugin = {
  name: "hors-ligne",
  apply: "build",
  generateBundle(_, sortie) {
    const publics = readdirSync("public", { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll("\\", "/").replace(/^public\//, ""));
    const fichiers = [...Object.keys(sortie).filter((f) => f !== "index.html"), ...publics].sort();
    const version = createHash("sha256").update(fichiers.join()).update(JSON.stringify(sortie["index.html"] ?? "")).digest("hex").slice(0, 12);
    this.emitFile({ type: "asset", fileName: "sw.js", source: readFileSync("src/hors-ligne.js", "utf8").replace("__VERSION__", version).replace('"__FICHIERS__"', JSON.stringify(fichiers)) });
  },
};

export default defineConfig({
  base: "./", // adresses relatives : le site marche à la racine comme dans un sous-dossier (GitHub Pages)
  plugins: [react(), horsLigne],
  build: {
    chunkSizeWarningLimit: 1800, // le moteur PDF est gros, mais chargé seulement à l'export
    target: ["es2021", "chrome100", "edge100", "firefox100", "safari15.4"],
  },
});
