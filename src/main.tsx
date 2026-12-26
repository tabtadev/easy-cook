import "@fontsource/sofia-sans/latin-400.css";
import "@fontsource/sofia-sans/latin-600.css";
import "@fontsource/sofia-sans/latin-700.css";
import "@fontsource/sofia-sans-condensed/latin-800.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./style.css";

createRoot(document.getElementById("racine")!).render(<StrictMode><App /></StrictMode>);

// le site reste utilisable sans réseau, une fois ouvert une première fois
if (import.meta.env.PROD && "serviceWorker" in navigator) window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
