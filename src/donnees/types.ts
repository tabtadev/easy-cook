import type { Couche, Support } from "../assiette/couches";
import type { IdIngredient } from "./ingredients";

export type Proteine = "poulet" | "bœuf" | "poisson" | "merguez" | "dinde" | "sans viande";
export type Base = "riz" | "pâtes" | "patates" | "pain" | "tortilla" | "semoule" | "gnocchis" | "crêpes" | "nouilles" | "soupe" | "salade" | "légumes";
export type Cuisine = "mexicaine" | "asiatique" | "indienne" | "italienne" | "algérienne" | "française" | "orientale" | "grecque" | "québécoise" | "classique";

export interface Ligne {
  id: IdIngredient;
  /** Quantité pour 4 portions, dans l'unité de base de l'ingrédient. */
  q: number;
  /** Affichage en cuillères au lieu de millilitres. */
  cuillere?: "soupe" | "thé";
  /** Les quantités entre accolades suivent les portions, comme dans les étapes. */
  note?: string;
  /** Facultatif : ni dans le prix, ni dans la liste par défaut. */
  option?: boolean;
}

export interface Etape {
  /** `{2,25}` est une quantité pour 4 portions, recalculée selon le nombre de portions. */
  texte: string;
  minutes?: number;
}

export interface Recette {
  id: string;
  nom: string;
  /** Nom court, pour les titres. */
  court: string;
  accroche: string;
  proteine: Proteine;
  base: Base;
  cuisine: Cuisine;
  /** Temps total, puis temps où l'on travaille vraiment. */
  temps: number;
  actif: number;
  ingredients: Ligne[];
  etapes: Etape[];
  conserver: string;
  congele?: boolean;
  astuce: string;
  support: Support;
  couches: Couche[];
}

export const PORTIONS_BASE = 4;
