import { faireListe } from "../logique/epicerie";
import { lireEtat } from "../logique/etat";
import { t } from "../langue";

export type Quoi = "tout" | "liste" | "recettes";

/** Crée le PDF dans le navigateur. Le moteur est lourd : on ne le charge qu'au premier clic. */
export async function exporter(quoi: Quoi, plats: string[], portionsVoulues?: number) {
  const e = lireEtat(), s = e.semaine, portions = portionsVoulues ?? e.portions, { fabriquer } = await import("./fabriquer");
  const blob = await fabriquer({ articles: quoi === "recettes" ? null : faireListe(plats, portions, s.choix, e.stock), recettes: quoi === "liste" ? [] : plats, plats, portions, debut: s.debut });
  const nom = quoi === "recettes" && plats.length === 1 ? `${t("recette", "recipe")}-${plats[0]}.pdf` : `popote-${{ tout: t("semaine", "week"), liste: t("liste", "list"), recettes: t("recettes", "recipes") }[quoi]}-${s.debut}.pdf`;
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.href = url;
  a.download = nom;
  document.body.append(a); // Safari ignore parfois un lien hors de la page
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return new File([blob], nom, { type: "application/pdf" });
}
