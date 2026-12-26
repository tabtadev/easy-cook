import { HOT, p, RICE, type TexteAnglais } from "./aides";

export const POISSONS_EN: Record<string, TexteAnglais> = {
  "tacos-poisson": p("Fish tacos with crunchy cabbage", "fish tacos", "Golden fish, cabbage, lime and a sauce with a kick.",
    { poissonBlanc: "in strips", chou: "finely shredded", avocat: "sliced", coriandre: "chopped", sriracha: HOT }, [
      "Mix the cabbage with the juice of one lime, the cilantro and salt.",
      "Mix the yogurt, mayonnaise and the juice of half a lime.",
      "Pat the fish dry. Coat it in flour mixed with the chili powder, paprika and salt.",
      "Brown it in hot oil, three minutes per side. It is ready when it flakes with a fork.",
      "Warm the tortillas. Fill with cabbage, fish, avocado and sauce.",
    ], "Eat the fish the same day or the next.", "Frozen fish? Thaw it in the fridge the day before and pat it dry twice."),
  "pates-thon": p("Tuna and tomato pasta", "tuna pasta", "The pantry dinner: you already have almost everything.",
    { thon: "drained", oignon: "chopped", ail: "sliced", olive: "sliced", persil: "chopped" }, [
      "Cook the spaghetti in salted water. Keep a cup of the cooking water.",
      "Meanwhile, fry the onion and garlic in the oil without burning them.",
      "Add the tomatoes, herbs and olives. Let it thicken.",
      "Add the tuna, then the pasta and a little cooking water. Toss for a minute.",
      "Finish with the parsley and a little lemon.",
    ], "2 days in the fridge.", "Tuna goes in at the end: cooked too long, it dries out."),
  "saumon-soya": p("Soy and honey salmon bowl", "salmon bowl", "Glazed salmon, rice, cucumber and avocado.",
    { saumon: "cubed", concombre: "sliced", avocat: "sliced", carotte: "grated", oignonVert: "sliced", ail: "grated", sriracha: "in the mayonnaise" }, [
      RICE,
      "Mix the soy sauce, honey and garlic. Pour half of it over the salmon.",
      "Mix the cucumber with the vinegar and a pinch of salt.",
      "Cook the salmon in the oil on medium-high, on two or three sides, then add the rest of the sauce.",
      "Build the bowls: rice, salmon, cucumber, carrot, avocado. Finish with the mayonnaise, sesame seeds and green onion.",
    ], "2 days in the fridge, without the avocado.", "Leave the skin on while cooking, then take it off: it peels away on its own."),
  "croquettes-saumon": p("Salmon patties and salad", "salmon patties", "Two cans, some mashed potato, and dinner is sorted.",
    { saumonBoite: "drained", patate: "peeled, in chunks", oignonVert: "sliced", romaine: "as a salad" }, [
      "Boil the potatoes in salted water, drain them well and mash them.",
      "Mix in the salmon, egg, green onion, a third of the panko, half the mustard, salt and pepper.",
      "Shape {8} patties and coat them in the rest of the panko.",
      "Brown them in the oil on medium heat, four minutes per side.",
      "Mix the mayonnaise, the rest of the mustard and a squeeze of lemon. Serve with the salad.",
    ], "2 days in the fridge. Reheat in a pan.", "The soft bones in canned salmon crush easily and are fine to eat: they are calcium."),
  "fish-chips": p("Oven-baked fish and chips", "fish and chips", "Crispy, with no fryer and no smell in the apartment.",
    { poissonBlanc: "in thick sticks" }, [
      "Heat the oven to 425 °F. Spread the fries on a tray and put them in.",
      "Pat the fish dry. Dip it in the salted flour, the beaten egg, then the panko mixed with the oil and paprika.",
      "Lay it on a second tray and bake it with the fries, until golden and flaking with a fork.",
      "Heat the peas. Mix the mayonnaise, mustard and a squeeze of lemon.",
    ], "Eat right away.", "Two trays, not one: when crowded, the fish and fries go soft."),
  papillotes: p("Fish and vegetable parcels", "fish parcels", "Everything cooks in its own packet. No pots to wash.",
    { poissonBlanc: "{4} fillets", courgette: "in thin rounds", tomateCerise: "halved", carotte: "grated", ail: "chopped" }, [
      "Heat the oven to 400 °F.",
      RICE,
      "Cut {4} large sheets of parchment paper. Divide the zucchini and carrot, then the fish, tomatoes and garlic.",
      "Drizzle with oil and lemon, add the herbs and salt. Close the parcels tightly.",
      "Bake. The fish is ready when it is opaque and flakes with a fork.",
    ], "The next day at the latest.", "Make the parcels in the morning and keep them in the fridge: in the evening, only the oven is left."),
  "riz-thon": p("Spicy tuna rice bowl", "tuna bowl", "Fifteen minutes, two cans, no effort.",
    { thon: "drained", concombre: "sliced", avocat: "sliced", mais: "drained", oignonVert: "sliced", sriracha: HOT }, [
      RICE,
      "Mix the tuna, mayonnaise and half the green onion. Add the sriracha if you are using it.",
      "Build the bowls: rice, tuna, cucumber, corn and avocado.",
      "Drizzle with soy sauce and sesame oil. Finish with the sesame seeds and the rest of the green onion.",
    ], "Tuna and rice: 2 days in the fridge, separate.", "Leftover cold rice works too: heat it well before building the bowl."),
};
