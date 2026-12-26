import type { IdIngredient } from "./ingredients";
import type { Etape, Ligne } from "./types";

// Petites fonctions pour écrire une recette sur peu de lignes. Les quantités sont pour 4 portions.
export const q = (id: IdIngredient, n: number, note?: string): Ligne => ({ id, q: n, note });
export const cs = (id: IdIngredient, n: number, note?: string): Ligne => ({ id, q: n * 15, cuillere: "soupe", note });
export const ct = (id: IdIngredient, n: number, note?: string): Ligne => ({ id, q: n * 5, cuillere: "thé", note });
export const option = (l: Ligne): Ligne => ({ ...l, option: true });
export const sel = q("selPoivre", 0);
export const e = (texte: string, minutes?: number): Etape => ({ texte, minutes });

export const RIZ = e("Lance le riz : rince {300} g de riz, ajoute {2,25} tasses d'eau et une pincée de sel. Dès que ça bout, couvre et cuis 12 minutes à feu doux. Laisse reposer 5 minutes hors du feu.", 12);
export const FRIGO = "3 à 4 jours au frigo.";
