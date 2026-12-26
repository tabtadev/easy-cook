import { useSyncExternalStore } from "react";

export type Langue = "fr" | "en";
/** La monnaie dit aussi d'où viennent les prix : dollars du Québec, ou euros de France. */
export type Monnaie = "CAD" | "EUR";
export interface Affichage { langue: Langue; monnaie: Monnaie }

const CLE = "popote-affichage";
const stockage = typeof localStorage === "undefined" ? null : localStorage;

/** Ce que la personne a choisi, sinon ce que dit son appareil. Qui utilisait déjà le site le garde en français. */
export function deviner(garde: string | null, ancien: boolean, langues: readonly string[], fuseau: string): Affichage {
  let x: Partial<Affichage> = {};
  try { x = (JSON.parse(garde ?? "{}") as Partial<Affichage> | null) ?? {}; } catch { /* abîmé : on devine */ }
  const connue = langues.map((l) => l.slice(0, 2)).find((l) => l === "fr" || l === "en") as Langue | undefined;
  return {
    langue: x.langue === "fr" || x.langue === "en" ? x.langue : ancien || !langues.length ? "fr" : connue ?? "en",
    monnaie: x.monnaie === "CAD" || x.monnaie === "EUR" ? x.monnaie : !ancien && fuseau.startsWith("Europe/") ? "EUR" : "CAD",
  };
}

let affichage: Affichage = stockage
  ? deviner(stockage.getItem(CLE), !!stockage.getItem("popote"), navigator.languages, Intl.DateTimeFormat().resolvedOptions().timeZone ?? "")
  : { langue: "fr", monnaie: "CAD" };
const abonnes = new Set<() => void>();

export const langue = () => affichage.langue;
export const monnaie = () => affichage.monnaie;
/** Le texte dans la langue choisie. */
export const t = (fr: string, en: string) => (affichage.langue === "fr" ? fr : en);
/** Pour les nombres et les dates. */
export const locale = () => t("fr-CA", "en-CA");

export function regler(x: Partial<Affichage>) {
  affichage = { ...affichage, ...x };
  try { stockage?.setItem(CLE, JSON.stringify(affichage)); } catch { /* navigation privée : le choix vaut pour cette visite */ }
  abonnes.forEach((f) => f());
}
export const useAffichage = () => useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => affichage);
