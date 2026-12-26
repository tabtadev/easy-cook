import { useEffect, useRef, useState } from "react";
import { AssietteTardive } from "../assiette/Assiette";
import { ingredient } from "../donnees/ingredients";
import { parId, RECETTES, type Proteine, type Recette } from "../donnees/recettes";
import { aller } from "../logique/adresse";
import { agir, lireEtat, useEtat } from "../logique/etat";
import { dollars, duree } from "../logique/format";
import { listeDe, listes } from "../logique/listes";
import { prixPlat } from "../logique/planifier";
import { avis, Icone } from "./Composants";

/** Gardé d'une page à l'autre : après une recette, on retrouve sa liste et sa recherche. */
const memoire = { liste: "", mots: "", viande: "" };

const VIANDES: [string, Proteine[]][] = [["Poulet", ["poulet"]], ["Bœuf", ["bœuf", "merguez"]], ["Poisson", ["poisson"]], ["Sans viande", ["sans viande"]]];
const simple = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
const texte = new Map(RECETTES.map((r) => [r.id, simple([r.nom, r.court, r.cuisine, r.base, ...r.ingredients.map((x) => ingredient(x.id).nom)].join(" "))]));

/** Les plats de la semaine viendront de cette liste. */
export function pigerDans(id: string) {
  const avant = lireEtat().semaine.plats, annuler = agir({ type: "liste", id }), { semaine, favoris } = lireEtat(), { nom } = listeDe(id, favoris);
  avis(semaine.plats === avant ? `Prochain tirage : ${nom}` : `Nouveaux plats : ${nom}`, annuler);
}

/** Sans `prendre`, une vignette ouvre la recette. Avec `choisis`, on coche plusieurs plats. */
export function Catalogue({ prendre, choisis }: { prendre?: (id: string) => void; choisis?: string[] }) {
  const e = useEtat(), depart = prendre ? { liste: "", mots: "", viande: "" } : memoire;
  const [id, setId] = useState(depart.liste || e.liste), [mots, setMots] = useState(depart.mots), [viande, setViande] = useState(depart.viande), rangee = useRef<HTMLDivElement>(null);
  if (!prendre) Object.assign(memoire, { liste: id, mots, viande });
  // sur un téléphone, la liste ouverte peut être hors de l'écran : on la ramène
  useEffect(() => { const r = rangee.current, b = r?.querySelector<HTMLElement>("[aria-pressed=true]"); if (r && b) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }, []);
  const liste = listeDe(id, e.favoris), cherche = simple(mots.trim()), sortes = VIANDES.find(([nom]) => nom === viande)?.[1];
  // une recherche porte sur tout le catalogue : chercher « lasagne » ne doit pas échouer à cause de la liste ouverte
  const l = (cherche ? RECETTES : liste.plats.map((x) => parId.get(x)!)).filter((r) => (!sortes || sortes.includes(r.proteine)) && texte.get(r.id)!.includes(cherche));
  const presentes = VIANDES.filter(([, p]) => (cherche ? RECETTES : liste.plats.map((x) => parId.get(x)!)).some((r) => p.includes(r.proteine)));
  const contenu = (r: Recette) => (<>
    <AssietteTardive recette={r} className="assiette" />
    <span className="nom">{r.nom}</span>
    <span className="faits"><span>{duree(r.temps)}</span><span>{dollars(prixPlat(r.id))}</span>{e.exclus.includes(r.id) && <span>mis de côté</span>}</span>
  </>);
  return (
    <>
      <div className="filtres">
        <div className="puces listes" ref={rangee} role="group" aria-label="Listes">
          {listes(e.favoris).map((x) => <button key={x.id} type="button" aria-pressed={!cherche && x.id === liste.id} onClick={() => { setId(x.id); setMots(""); setViande(""); }}>{x.id === "favoris" && <Icone nom="coeur" plein={liste.id === "favoris"} />}{x.nom} <small>{x.plats.length}</small></button>)}
        </div>
        <div className="outils">
          <label className="recherche"><Icone nom="recherche" /><input type="search" placeholder="Un plat ou un ingrédient" aria-label="Chercher dans tous les plats" value={mots} onChange={(ev) => setMots(ev.target.value)} /></label>
          {presentes.length > 1 && <div className="puces" role="group" aria-label="Sorte de plat">{presentes.map(([nom]) => <button key={nom} type="button" aria-pressed={viande === nom} onClick={() => setViande(viande === nom ? "" : nom)}>{nom}</button>)}</div>}
        </div>
        <div className="intitule">
          <p aria-live="polite">{cherche ? <><b>{l.length} {l.length > 1 ? "plats" : "plat"}</b> dans tout le catalogue</> : <><b>{liste.nom}.</b> {liste.description}</>}</p>
          {!prendre && !cherche && liste.plats.length > 0 && <button type="button" className="bouton second" onClick={() => { pigerDans(liste.id); if (!lireEtat().semaine.validee) aller("#/"); }}><Icone nom="changer" />Tirer ma semaine ici</button>}
        </div>
      </div>
      {l.length ? (
        <ul className="grille">{l.map((r) => (
          <li key={r.id} data-exclu={e.exclus.includes(r.id) || undefined}>
            {prendre ? <button type="button" className="vignette" aria-pressed={choisis?.includes(r.id)} disabled={!choisis && e.semaine.plats.includes(r.id)} onClick={() => prendre(r.id)}>{contenu(r)}{choisis?.includes(r.id) && <span className="pris"><Icone nom="coche" /></span>}</button> : <a className="vignette" href={`#/recette/${r.id}`}>{contenu(r)}</a>}
            {!prendre && <button type="button" className="rond coeur" aria-pressed={e.favoris.includes(r.id)} aria-label={`Favori : ${r.nom}`} onClick={() => agir({ type: "favori", id: r.id })}><Icone nom="coeur" plein={e.favoris.includes(r.id)} /></button>}
          </li>))}</ul>
      ) : liste.id === "favoris" && !cherche && !viande ? <p className="vide">Aucun favori pour l'instant. Ouvre une liste et touche le cœur d'un plat : il viendra ici. <button type="button" className="lien" onClick={() => setId("tous")}>Voir tous les plats</button></p>
        : <p className="vide">Aucun plat ne correspond. <button type="button" className="lien" onClick={() => { setMots(""); setViande(""); }}>Tout afficher</button></p>}
    </>
  );
}

export const Recettes = () => (
  <main>
    <header className="tete"><h1>Les plats</h1><p>{RECETTES.length} plats, rangés en listes. Touche un cœur pour remplir tes favoris. Les prix sont pour 4 portions.</p></header>
    <Catalogue />
  </main>
);
