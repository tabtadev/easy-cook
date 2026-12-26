import { useEffect, useState } from "react";
import { Assiette } from "../assiette/Assiette";
import { parId } from "../donnees/recettes";
import { aller } from "../logique/adresse";
import { noterSelection, oublierSelection, selectionEnCours } from "../logique/brouillons";
import { faireListe, totalCaisse } from "../logique/epicerie";
import { agir, lireEtat, MAX_PLATS, useEtat, type Action } from "../logique/etat";
import { dollars } from "../logique/format";
import { avis, Icone } from "./Composants";
import { Catalogue } from "./Recettes";

/** Le mode manuel : on compose sa semaine plat par plat, le prix suit. */
export function Choisir() {
  const e = useEtat(), s = e.semaine;
  // on reprend une sélection laissée en plan ; sinon on part de ce que la personne a déjà choisi, pas de ce que le hasard propose
  const [choix, setChoix] = useState<string[]>(() => { const { semaine: x } = lireEtat(); return selectionEnCours(x.debut)?.filter((id) => parId.has(id)) ?? (x.validee ? x.plats : x.plats.filter((id) => x.gardes.includes(id))); });
  const [touche, setTouche] = useState(false);
  useEffect(() => { if (touche) noterSelection(s.debut, choix); }, [touche, s.debut, choix]);
  const basculer = (id: string) => {
    setTouche(true);
    if (choix.includes(id)) setChoix(choix.filter((x) => x !== id));
    else if (choix.length >= MAX_PLATS) avis(`${MAX_PLATS} plats au maximum. Enlèves-en un d'abord.`);
    else setChoix([...choix, id]);
  };
  const finir = (a: Action) => { oublierSelection(); avis("Ta semaine est à jour", agir(a)); aller("#/"); };
  const prix = totalCaisse(faireListe(choix, e.portions, s.choix, e.stock)), manque = e.nombre - choix.length;
  return (
    <main className="choisir">
      <a className="retour" href="#/" onClick={oublierSelection}><Icone nom="arriere" />Annuler</a>
      <header className="tete"><h1>Choisis tes plats</h1><p>Prends ceux que tu veux, {MAX_PLATS} au maximum. Rien ne change avant que tu valides.</p></header>
      <Catalogue choisis={choix} prendre={basculer} />
      <aside className="plateau" aria-label="Ta sélection">
        {choix.length > 0 && <ul>{choix.map((id) => <li key={id}><button type="button" aria-label={`Enlever ${parId.get(id)!.nom}`} onClick={() => basculer(id)}><Assiette recette={parId.get(id)!} className="assiette" /></button></li>)}</ul>}
        <p aria-live="polite">{choix.length ? <><b>{choix.length} {choix.length > 1 ? "plats" : "plat"}</b>, environ {dollars(prix)} à la caisse</> : "Aucun plat choisi"}</p>
        <div className="actions">
          {choix.length > 0 && manque > 0 && <button type="button" className="bouton second" onClick={() => finir({ type: "composer", plats: choix, completer: true })}>{manque > 1 ? `Et ${manque} au hasard` : "Et 1 au hasard"}</button>}
          <button type="button" className="bouton" disabled={!choix.length} onClick={() => finir({ type: "composer", plats: choix })}>C'est bon</button>
        </div>
      </aside>
    </main>
  );
}
