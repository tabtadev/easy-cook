// Ce qu'on n'a pas fini : l'étape d'une recette en cours et une sélection pas encore validée.
// Un téléphone ferme souvent la page quand on change d'application ; on doit retrouver sa place.
const ETAPE = "popote-etape", SELECTION = "popote-selection";
const QUATRE_HEURES = 4 * 3600_000;

function lire<T>(cle: string): T | null {
  try { return JSON.parse(localStorage.getItem(cle) ?? "null") as T | null; } catch { return null; }
}
function ecrire(cle: string, valeur: unknown) {
  try { if (valeur == null) localStorage.removeItem(cle); else localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* sans mémoire, on repart du début */ }
}

/** Étape où l'on était rendu dans cette recette, ou 0. */
export function etapeEnCours(id: string, maintenant = Date.now()): number {
  const x = lire<{ id: string; n: number; quand: number }>(ETAPE);
  return x?.id === id && Number.isInteger(x.n) && x.n > 0 && maintenant - x.quand < QUATRE_HEURES ? x.n : 0;
}
export function noterEtape(id: string, n: number) {
  if (n > 0) ecrire(ETAPE, { id, n, quand: Date.now() });
  else if (etapeEnCours(id)) oublierEtape(); // jeter un œil à une autre recette n'efface pas celle qu'on cuisine
}
export const oublierEtape = () => ecrire(ETAPE, null);

/** Sélection à la main commencée pour cette semaine, ou `null`. */
export function selectionEnCours(debut: string): string[] | null {
  const x = lire<{ debut: string; plats: string[] }>(SELECTION);
  return x?.debut === debut && Array.isArray(x.plats) ? x.plats : null;
}
export const noterSelection = (debut: string, plats: string[]) => ecrire(SELECTION, { debut, plats });
export const oublierSelection = () => ecrire(SELECTION, null);
