import type { IdIngredient } from "./ingredients";

// Prix approximatifs en France, en euros, fin 2026, pour les mêmes quantités que dans ingredients.ts.
// Frais : relevé en grandes surfaces du RNM (FranceAgriMer), 17 décembre 2026, et prix moyens de l'Insee, novembre 2026.
// Reste : médiane des prix relevés en France dans Open Prices (Open Food Facts), 2025 et 2026 ;
// pour un format bien plus gros que l'ordinaire, le premier quartile, car le gros coûte moins cher au kilo.
// `env` marque un prix deviné, faute d'assez de relevés.
const env = (prix: number) => ({ prix, estime: true });

export const PRIX_FRANCE: Record<IdIngredient, number | { prix: number; estime: boolean }> = {
  oignon: 3.48, oignonVert: env(1.59), ail: 0.8, gingembre: 0.36, poivron: 1.0, carotte: 2.22, patate: 4.49, brocoli: 1.65, champignon: 1.5,
  tomate: 0.72, tomateCerise: 1.58, romaine: 1.38, concombre: 1.6, citron: 0.5, lime: 0.59, asperge: env(5.99), courgette: 0.72, navet: env(0.5),
  coriandre: env(1.2), persil: 1.04, celeri: env(2.99), chou: 1.9, avocat: 1.28, aubergine: 1.04, courge: 1.92, patateDouce: 2.79, epinard: env(1.99),

  poulet: 14.94, pilon: env(6.5), hautCuisse: 13.03, pouletEntier: 5.87, boeufHache: 17.11, surlonge: 31.13, boeufRagout: env(15.0), dindeHachee: env(11.5),
  saumon: 24.29, poissonBlanc: env(14.0), merguez: 14.26, dinde: 2.58, tofu: env(2.4),

  lait: 1.06, creme: 1.94, yogourt: 1.21, beurre: 5.28, fromage: 4.62, parmesan: 7.59, feta: 2.66, ricotta: 3.57, houmous: 3.89, tortellini: 3.65, oeuf: 3.16,

  tortilla: env(2.9), painBurger: 2.4, painTranche: 2.91, pita: 2.86, naan: env(3.5), baguette: 1.03,

  riz: 7.32, spaghetti: 1.17, penne: 1.14, macaroni: 1.09, lasagne: 1.32, orzo: env(1.3), nouille: env(2.2), gnocchi: 3.12, semoule: 1.91,
  tomateBoite: 2.28, pateTomate: 1.15, poisChiche: 2.13, mais: 1.31, laitCoco: 1.92, nouilleRiz: env(3.0), rizArborio: 4.13, lentille: 3.39, lentilleRouge: 4.4,
  haricotRouge: 2.27, haricotNoir: 2.98, haricotBlanc: 1.29, maisCreme: env(1.8), thon: 2.38, saumonBoite: 6.32, sauceTomate: 3.41, arachide: 2.57, nachos: 2.77,
  bouillonLegumes: 1.09, bouillon: 1.07, olive: 2.64, panko: env(2.8), farine: 3.23, fecule: 1.76, sucre: 3.1,

  huile: 4.56, huileOlive: 13.11, huileSesame: 4.06, soya: 6.41, miel: 7.99, vinaigre: env(2.5), mayonnaise: 4.41, moutarde: 1.77, beurreArachide: 8.59,
  ketchup: 4.84, salsa: env(3.5), pesto: 3.84, chiliSucre: env(4.0), sriracha: 5.98, cesar: 4.12,

  selPoivre: env(2.5), paprika: 1.91, ailPoudre: 1.78, herbes: env(1.5), cumin: 2.8, chili: env(2.5), cari: env(1.5), garamMasala: env(2.8), rasElHanout: 2.37, sesame: env(2.5),

  legumes: 3.09, haricotVert: 1.96, petitPois: 2.12, epinardSurgele: 0.62, frites: 2.75, croute: 2.6, brick: 1.49,
};
