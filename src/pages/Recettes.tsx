import { useEffect, useRef, useState } from "react";
import { AssietteTardive } from "../assiette/Assiette";
import { ingredient } from "../donnees/ingredients";
import { nomBase, nomCuisine, parId, plat, RECETTES, type Proteine, type Recette } from "../donnees/recettes";
import { langue, t } from "../langue";
import { aller } from "../logique/adresse";
import { agir, lireEtat, useEtat } from "../logique/etat";
import { argent, duree } from "../logique/format";
import { listeDe, listes } from "../logique/listes";
import { prixPlat } from "../logique/planifier";
import { avis, Icone } from "./Composants";

/** Gardé d'une page à l'autre : après une recette, on retrouve sa liste et sa recherche. */
const memoire = { liste: "", mots: "", viande: "" };

const VIANDES: [string, string, Proteine[]][] = [["Poulet", "Chicken", ["poulet"]], ["Bœuf", "Beef", ["bœuf", "merguez"]], ["Poisson", "Fish", ["poisson"]], ["Sans viande", "Meatless", ["sans viande"]]];
const simple = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
const textes = new Map<string, string>();
/** Les mots où l'on cherche : ceux de la langue choisie, plus le nom français, utile pour « tajine » ou « loubia ». */
function texte(id: string): string {
  const cle = langue() + id, fait = textes.get(cle);
  if (fait) return fait;
  const r = plat(id), s = simple([r.nom, r.court, parId.get(id)!.nom, nomCuisine(r.cuisine), nomBase(r.base), ...r.ingredients.map((x) => ingredient(x.id).nom)].join(" "));
  textes.set(cle, s);
  return s;
}

/** Les plats de la semaine viendront de cette liste. */
export function pigerDans(id: string) {
  const avant = lireEtat().semaine.plats, annuler = agir({ type: "liste", id }), { semaine, favoris } = lireEtat(), { nom } = listeDe(id, favoris);
  avis(semaine.plats === avant ? t(`Prochain tirage : ${nom}`, `Next draw: ${nom}`) : t(`Nouveaux plats : ${nom}`, `New dishes: ${nom}`), annuler);
}

/** Sans `prendre`, une vignette ouvre la recette. Avec `choisis`, on coche plusieurs plats. */
export function Catalogue({ prendre, choisis }: { prendre?: (id: string) => void; choisis?: string[] }) {
  const e = useEtat(), depart = prendre ? { liste: "", mots: "", viande: "" } : memoire;
  const [id, setId] = useState(depart.liste || e.liste), [mots, setMots] = useState(depart.mots), [viande, setViande] = useState(depart.viande), rangee = useRef<HTMLDivElement>(null);
  if (!prendre) Object.assign(memoire, { liste: id, mots, viande });
  // sur un téléphone, la liste ouverte peut être hors de l'écran : on la ramène
  useEffect(() => { const r = rangee.current, b = r?.querySelector<HTMLElement>("[aria-pressed=true]"); if (r && b) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }, []);
  const liste = listeDe(id, e.favoris), cherche = simple(mots.trim()), sortes = VIANDES.find(([nom]) => nom === viande)?.[2];
  // une recherche porte sur tout le catalogue : chercher « lasagne » ne doit pas échouer à cause de la liste ouverte
  const l = (cherche ? RECETTES : liste.plats.map((x) => parId.get(x)!)).filter((r) => (!sortes || sortes.includes(r.proteine)) && texte(r.id).includes(cherche));
  const presentes = VIANDES.filter(([, , p]) => (cherche ? RECETTES : liste.plats.map((x) => parId.get(x)!)).some((r) => p.includes(r.proteine)));
  const contenu = (r: Recette) => (<>
    <AssietteTardive recette={r} className="assiette" />
    <span className="nom">{plat(r.id).nom}</span>
    <span className="faits"><span>{duree(r.temps)}</span><span>{argent(prixPlat(r.id))}</span>{e.exclus.includes(r.id) && <span>{t("mis de côté", "set aside")}</span>}</span>
  </>);
  return (
    <>
      <div className="filtres">
        <div className="puces listes" ref={rangee} role="group" aria-label={t("Listes", "Lists")}>
          {listes(e.favoris).map((x) => <button key={x.id} type="button" aria-pressed={!cherche && x.id === liste.id} onClick={() => { setId(x.id); setMots(""); setViande(""); }}>{x.id === "favoris" && <Icone nom="coeur" plein={liste.id === "favoris"} />}{x.nom} <small>{x.plats.length}</small></button>)}
        </div>
        <div className="outils">
          <label className="recherche"><Icone nom="recherche" /><input type="search" placeholder={t("Un plat ou un ingrédient", "A dish or an ingredient")} aria-label={t("Chercher dans tous les plats", "Search all dishes")} value={mots} onChange={(ev) => setMots(ev.target.value)} /></label>
          {presentes.length > 1 && <div className="puces" role="group" aria-label={t("Sorte de plat", "Kind of dish")}>{presentes.map(([nom, en]) => <button key={nom} type="button" aria-pressed={viande === nom} onClick={() => setViande(viande === nom ? "" : nom)}>{t(nom, en)}</button>)}</div>}
        </div>
        <div className="intitule">
          <p aria-live="polite">{cherche ? <><b>{l.length} {l.length > 1 ? t("plats", "dishes") : t("plat", "dish")}</b> {t("dans tout le catalogue", "in the whole catalogue")}</> : <><b>{liste.nom}.</b> {liste.description}</>}</p>
          {!prendre && !cherche && liste.plats.length > 0 && <button type="button" className="bouton second" onClick={() => { pigerDans(liste.id); if (!lireEtat().semaine.validee) aller("#/"); }}><Icone nom="changer" />{t("Tirer ma semaine ici", "Draw my week here")}</button>}
        </div>
      </div>
      {l.length ? (
        <ul className="grille">{l.map((r) => (
          <li key={r.id} data-exclu={e.exclus.includes(r.id) || undefined}>
            {prendre ? <button type="button" className="vignette" aria-pressed={choisis?.includes(r.id)} disabled={!choisis && e.semaine.plats.includes(r.id)} onClick={() => prendre(r.id)}>{contenu(r)}{choisis?.includes(r.id) && <span className="pris"><Icone nom="coche" /></span>}</button> : <a className="vignette" href={`#/recette/${r.id}`}>{contenu(r)}</a>}
            {!prendre && <button type="button" className="rond coeur" aria-pressed={e.favoris.includes(r.id)} aria-label={t(`Favori : ${r.nom}`, `Favourite: ${plat(r.id).nom}`)} onClick={() => agir({ type: "favori", id: r.id })}><Icone nom="coeur" plein={e.favoris.includes(r.id)} /></button>}
          </li>))}</ul>
      ) : liste.id === "favoris" && !cherche && !viande ? <p className="vide">{t("Aucun favori pour l'instant. Ouvre une liste et touche le cœur d'un plat : il viendra ici.", "No favourites yet. Open a list and tap the heart on a dish: it will show up here.")} <button type="button" className="lien" onClick={() => setId("tous")}>{t("Voir tous les plats", "See all dishes")}</button></p>
        : <p className="vide">{t("Aucun plat ne correspond.", "No dish matches.")} <button type="button" className="lien" onClick={() => { setMots(""); setViande(""); }}>{t("Tout afficher", "Show all")}</button></p>}
    </>
  );
}

export const Recettes = () => (
  <main>
    <header className="tete"><h1>{t("Les plats", "Dishes")}</h1><p>{t(`${RECETTES.length} plats, rangés en listes. Touche un cœur pour remplir tes favoris. Les prix sont pour 4 portions.`, `${RECETTES.length} dishes, sorted into lists. Tap a heart to fill your favourites. Prices are for 4 servings.`)}</p></header>
    <Catalogue />
  </main>
);
