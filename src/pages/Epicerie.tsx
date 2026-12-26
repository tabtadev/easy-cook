import { RAYONS } from "../donnees/ingredients";
import { parId } from "../donnees/recettes";
import { faireListe, texteListe, totalCaisse, type Article } from "../logique/epicerie";
import { agir, useEtat } from "../logique/etat";
import { cuilleres, dateLongue, dollars, liste, majuscule, mesure, nombre, phrase } from "../logique/format";
import { ingredient, type IdIngredient } from "../donnees/ingredients";
import { copier, Icone, MenuPdf, partager, TACTILE } from "./Composants";

const court = (noms: string[]) => liste([...new Set(noms)].map((n) => [...parId.values()].find((r) => r.nom === n)!.court));
const montant = (n: number, a: Article) => { const i = ingredient(a.id); return i.unite === "u" ? `${nombre(n)}${i.piece ? ` ${i.piece[n > 1 ? 1 : 0]}` : ""}` : i.unite === "ml" ? cuilleres(n) : mesure(n, "g"); };

export function Epicerie() {
  const e = useEtat(), s = e.semaine, articles = faireListe(s.plats, e.portions, s.choix, e.stock);
  const achats = articles.filter((a) => a.lieu === "acheter"), maison = articles.filter((a) => a.lieu === "maison"), facultatifs = articles.filter((a) => a.lieu === "facultatif");
  const dansPanier = (a: Article) => (s.coches[a.id] ?? 0) >= a.achat, manque = (a: Article) => !dansPanier(a) && !!s.coches[a.id];
  const enTrop = (Object.keys(s.coches) as IdIngredient[]).filter((id) => !achats.some((a) => a.id === id)).map((id) => ingredient(id).nom);
  const pris = achats.filter(dansPanier), reste = totalCaisse(achats) - totalCaisse(pris);
  const titre = `Épicerie, semaine du ${dateLongue(s.debut)}`;
  const deplacer = (a: Article, lieu: "acheter" | "maison" | null) => agir({ type: "lieu", id: a.id, lieu });
  return (
    <main className="epicerie">
      <header className="tete">
        <p className="date">Semaine du {dateLongue(s.debut)}</p>
        <h1>{achats.length} articles, environ {dollars(totalCaisse(achats))}</h1>
        <p>Pour {liste(s.plats.map((id) => parId.get(id)!.court))}, {e.portions} portions de chaque.{!s.validee && <> Ces plats peuvent encore changer. <a href="#/">Revoir la semaine</a></>}</p>
      </header>
      <div className="deux">
        <div>
          {enTrop.length > 0 && <p className="note-bande">Déjà dans ton panier, mais plus au menu : {phrase(enTrop)}</p>}
          {RAYONS.map((r) => [r, achats.filter((a) => a.rayon === r)] as const).filter(([, l]) => l.length).map(([r, l]) => (
            <section key={r} className="rayon">
              <h2>{r}</h2>
              <ul>{l.map((a) => (
                <li key={a.id} data-pris={dansPanier(a) || undefined}>
                  <label>
                    <input type="checkbox" checked={dansPanier(a)} onChange={() => agir({ type: "cocher", id: a.id, achat: a.achat })} />
                    <span className="article"><b>{a.nom}</b><span>{a.libelle}</span><small>{majuscule(court(a.pour))}{manque(a) ? ". Ton menu a changé : il en faut plus" : ""}{a.reste > 0 && a.reste < a.besoin ? `. Il t'en reste ${montant(a.reste, a)}` : ""}</small></span>
                  </label>
                  <span className="prix">{a.estime ? "env. " : ""}{dollars(a.prix, true)}</span>
                  <button type="button" className="bouton discret petit" onClick={() => deplacer(a, "maison")}>J'en ai</button>
                </li>))}</ul>
            </section>))}
          {facultatifs.length > 0 && (
            <section className="rayon calme">
              <h2>Facultatif</h2>
              <ul>{facultatifs.map((a) => <li key={a.id}><span className="article"><b>{a.nom}</b><span>{a.libelle}</span><small>{majuscule(court(a.pour))}</small></span><span className="prix">{a.estime ? "env. " : ""}{dollars(a.prix, true)}</span><button type="button" className="bouton discret petit" onClick={() => deplacer(a, "acheter")}>Ajouter</button></li>)}</ul>
            </section>)}
          {maison.length > 0 && (
            <section className="rayon calme">
              <h2>À vérifier dans tes armoires</h2>
              <p>Ces articles ne sont pas dans le total. S'il t'en manque un, ajoute-le.</p>
              <ul>{maison.map((a) => <li key={a.id}><span className="article"><b>{a.nom}</b><span>{a.besoin ? `besoin de ${montant(a.besoin, a)}${a.reste > 0 ? `, il en reste environ ${montant(a.reste, a)}` : ""}` : "au goût"}</span></span><button type="button" className="bouton discret petit" onClick={() => deplacer(a, s.choix[a.id] === "maison" && !ingredient(a.id).placard && a.reste < a.besoin ? null : "acheter")}>Il m'en manque</button></li>)}</ul>
            </section>)}
        </div>
        <aside className="ticket">
          <div className="avance-bloc">
            <p><b>{pris.length}</b> sur {achats.length} dans le panier</p>
            <progress max={achats.length || 1} value={pris.length} aria-label="Avancement" />
          </div>
          <p className="total">{pris.length ? <>Encore environ <strong>{dollars(reste)}</strong></> : <>Environ <strong>{dollars(totalCaisse(achats))}</strong></>}</p>
          <div className="actions">
            {TACTILE && !!navigator.share && <button type="button" className="bouton" onClick={() => partager({ text: texteListe(articles, titre) })}><Icone nom="partager" />Envoyer la liste</button>}
            <button type="button" className={TACTILE && !!navigator.share ? "bouton second" : "bouton"} onClick={() => copier(texteListe(articles, titre), "Liste copiée")}><Icone nom="copier" />Copier la liste</button>
            <MenuPdf plats={s.plats} />
          </div>
          <p className="petit-texte">Prix moyens au Québec en octobre 2026, selon Statistique Canada. « Env. » veut dire que c'est une estimation. Les rabais et les marques maison font baisser le total.</p>
        </aside>
      </div>
    </main>
  );
}
