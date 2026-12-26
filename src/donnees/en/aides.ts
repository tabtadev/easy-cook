import type { IdIngredient } from "../ingredients";

export interface TexteAnglais {
  nom: string; court: string; accroche: string;
  /** Précisions par ingrédient, aux mêmes endroits qu'en français. */
  notes: Partial<Record<IdIngredient, string>>;
  etapes: string[];
  conserver: string; astuce: string;
}
export const p = (nom: string, court: string, accroche: string, notes: TexteAnglais["notes"], etapes: string[], conserver: string, astuce: string): TexteAnglais => ({ nom, court, accroche, notes, etapes, conserver, astuce });

export const RICE = "Start the rice: rinse {300} g of rice, add {2,25} cups of water and a pinch of salt. As soon as it boils, cover and cook 12 minutes on low heat. Let it rest 5 minutes off the heat.";
export const FRIDGE = "3 to 4 days in the fridge.";
export const HOT = "if you like it hot";
