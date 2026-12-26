import { useLayoutEffect, useSyncExternalStore } from "react";

// Une page ouverte par un lien commence en haut. Avec le bouton « retour » du téléphone, on retrouve sa place.
const places = new Map<string, number>();
let enHaut = false;

/** Change de page depuis le code. */
export function aller(adresse: string) { enHaut = true; location.hash = adresse; }

if (typeof window !== "undefined") {
  history.scrollRestoration = "manual";
  let ici = location.hash;
  window.addEventListener("hashchange", () => { ici = location.hash; });
  window.addEventListener("scroll", () => { if (ici === location.hash) places.set(ici, window.scrollY); }, { passive: true });
  document.addEventListener("click", (e) => { const a = (e.target as Element).closest?.('a[href^="#"]'); if (a) enHaut = !a.classList.contains("retour"); }, true);
}

export const useAdresse = () => useSyncExternalStore((f) => { window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, () => location.hash);
export function useDefilement(adresse: string) {
  useLayoutEffect(() => { window.scrollTo(0, enHaut ? 0 : places.get(adresse) ?? 0); enHaut = false; }, [adresse]);
}
