import { ingredient, nomRayon, RAYONS, type IdIngredient } from "../donnees/ingredients";
import { plat } from "../donnees/recettes";
import { monnaie, t } from "../langue";
import { faireListe, texteListe, totalCaisse, type Article } from "../logique/epicerie";
import { agir, useEtat } from "../logique/etat";
import { compter, cuilleres, dateLongue, argent, liste, majuscule, mesure, nombre, phrase } from "../logique/format";
import { copier, Icone, MenuPdf, partager, TACTILE } from "./Composants";

const court = (ids: string[]) => liste([...new Set(ids)].map((id) => plat(id).court));
const montant = (n: number, a: Article) => { const i = ingredient(a.id); return i.unite === "u" ? compter(nombre(n), i.piece?.[n > 1 ? 1 : 0] ?? "") : i.unite === "ml" ? cuilleres(n) : mesure(n, "g"); };

export function Epicerie() {
  const e = useEtat(), s = e.semaine, articles = faireListe(s.plats, e.portions, s.choix, e.stock);
  const achats = articles.filter((a) => a.lieu === "acheter"), maison = articles.filter((a) => a.lieu === "maison"), facultatifs = articles.filter((a) => a.lieu === "facultatif");
  const dansPanier = (a: Article) => (s.coches[a.id] ?? 0) >= a.achat, manque = (a: Article) => !dansPanier(a) && !!s.coches[a.id];
  const enTrop = (Object.keys(s.coches) as IdIngredient[]).filter((id) => !achats.some((a) => a.id === id)).map((id) => ingredient(id).nom);
  const pris = achats.filter(dansPanier), reste = totalCaisse(achats) - totalCaisse(pris);
  const titre = t(`Épicerie, semaine du ${dateLongue(s.debut)}`, `Groceries, week of ${dateLongue(s.debut)}`), env = (a: Article) => (a.estime ? t("env. ", "est. ") : "");
  const deplacer = (a: Article, lieu: "acheter" | "maison" | null) => agir({ type: "lieu", id: a.id, lieu });
  return (
    <main className="epicerie">
      <header className="tete">
        <p className="date">{t("Semaine du", "Week of")} {dateLongue(s.debut)}</p>
        <h1>{t(`${achats.length} articles, environ ${argent(totalCaisse(achats))}`, `${achats.length} items, about ${argent(totalCaisse(achats))}`)}</h1>
        <p>{t(`Pour ${liste(s.plats.map((id) => plat(id).court))}, ${e.portions} portions de chaque.`, `For ${liste(s.plats.map((id) => plat(id).court))}, ${e.portions} servings of each.`)}{!s.validee && <> {t("Ces plats peuvent encore changer.", "These dishes can still change.")} <a href="#/">{t("Revoir la semaine", "Review the week")}</a></>}</p>
      </header>
      <div className="deux">
        <div>
          {enTrop.length > 0 && <p className="note-bande">{t("Déjà dans ton panier, mais plus au menu :", "Already in your cart, but no longer on the menu:")} {phrase(enTrop)}</p>}
          {RAYONS.map((r) => [r, achats.filter((a) => a.rayon === r)] as const).filter(([, l]) => l.length).map(([r, l]) => (
            <section key={r} className="rayon">
              <h2>{nomRayon(r)}</h2>
              <ul>{l.map((a) => (
                <li key={a.id} data-pris={dansPanier(a) || undefined}>
                  <label>
                    <input type="checkbox" checked={dansPanier(a)} onChange={() => agir({ type: "cocher", id: a.id, achat: a.achat })} />
                    <span className="article"><b>{a.nom}</b><span>{a.libelle}</span><small>{majuscule(court(a.pour))}{manque(a) ? t(". Ton menu a changé : il en faut plus", ". Your menu changed: you need more") : ""}{a.reste > 0 && a.reste < a.besoin ? t(`. Il t'en reste ${montant(a.reste, a)}`, `. You have ${montant(a.reste, a)} left`) : ""}</small></span>
                  </label>
                  <span className="prix">{env(a)}{argent(a.prix, true)}</span>
                  <button type="button" className="bouton discret petit" onClick={() => deplacer(a, "maison")}>{t("J'en ai", "Have it")}</button>
                </li>))}</ul>
            </section>))}
          {facultatifs.length > 0 && (
            <section className="rayon calme">
              <h2>{t("Facultatif", "Optional")}</h2>
              <ul>{facultatifs.map((a) => <li key={a.id}><span className="article"><b>{a.nom}</b><span>{a.libelle}</span><small>{majuscule(court(a.pour))}</small></span><span className="prix">{env(a)}{argent(a.prix, true)}</span><button type="button" className="bouton discret petit" onClick={() => deplacer(a, "acheter")}>{t("Ajouter", "Add")}</button></li>)}</ul>
            </section>)}
          {maison.length > 0 && (
            <section className="rayon calme">
              <h2>{t("À vérifier dans tes armoires", "Check your cupboards")}</h2>
              <p>{t("Ces articles ne sont pas dans le total. S'il t'en manque un, ajoute-le.", "These items are not in the total. If you are missing one, add it.")}</p>
              <ul>{maison.map((a) => <li key={a.id}><span className="article"><b>{a.nom}</b><span>{a.besoin ? t("besoin de ", "you need ") + montant(a.besoin, a) + (a.reste > 0 ? t(", il en reste environ ", ", about ") + montant(a.reste, a) + t("", " left") : "") : t("au goût", "to taste")}</span></span><button type="button" className="bouton discret petit" onClick={() => deplacer(a, s.choix[a.id] === "maison" && !ingredient(a.id).placard && a.reste < a.besoin ? null : "acheter")}>{t("Il m'en manque", "I'm out")}</button></li>)}</ul>
            </section>)}
        </div>
        <aside className="ticket">
          <div className="avance-bloc">
            <p><b>{pris.length}</b> {t(`sur ${achats.length} dans le panier`, `of ${achats.length} in the cart`)}</p>
            <progress max={achats.length || 1} value={pris.length} aria-label={t("Avancement", "Progress")} />
          </div>
          <p className="total">{pris.length ? <>{t("Encore environ", "About")} <strong>{argent(reste)}</strong> {t("", "to go")}</> : <>{t("Environ", "About")} <strong>{argent(totalCaisse(achats))}</strong></>}</p>
          <div className="actions">
            {TACTILE && !!navigator.share && <button type="button" className="bouton" onClick={() => partager({ text: texteListe(articles, titre) })}><Icone nom="partager" />{t("Envoyer la liste", "Send the list")}</button>}
            <button type="button" className={TACTILE && !!navigator.share ? "bouton second" : "bouton"} onClick={() => copier(texteListe(articles, titre), t("Liste copiée", "List copied"))}><Icone nom="copier" />{t("Copier la liste", "Copy the list")}</button>
            <MenuPdf plats={s.plats} />
          </div>
          <p className="petit-texte">{monnaie() === "EUR"
            ? t("Prix approximatifs en France à la fin de 2026, d'après le RNM, l'Insee et Open Prices. Les emballages sont ceux du Québec : le prix vaut pour la même quantité.", "Approximate prices in France in late 2026, based on RNM, Insee and Open Prices. Pack sizes are the Quebec ones: the price is for the same quantity.")
            : t("Prix moyens au Québec en octobre 2026, selon Statistique Canada.", "Average Quebec prices in October 2026, from Statistics Canada.")}{" "}
            {t("« Env. » veut dire que c'est une estimation. Les rabais et les marques maison font baisser le total.", "“Est.” means it is an estimate. Discounts and store brands bring the total down.")}</p>
        </aside>
      </div>
    </main>
  );
}
