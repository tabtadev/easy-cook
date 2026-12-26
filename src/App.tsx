import { useEffect } from "react";
import { parId } from "./donnees/recettes";
import { aller, useAdresse, useDefilement } from "./logique/adresse";
import { agir, MAX_PLATS, useEtat } from "./logique/etat";
import { liste, majuscule } from "./logique/format";
import { ajouterMinute, arreter, compteARebours, useMinuteurs, useSeconde } from "./logique/minuteurs";
import { Avis, avis, Icone } from "./pages/Composants";
import { Choisir } from "./pages/Choisir";
import { Cuisine } from "./pages/Cuisine";
import { Epicerie } from "./pages/Epicerie";
import { PageRecette } from "./pages/Recette";
import { Recettes } from "./pages/Recettes";
import { Semaine } from "./pages/Semaine";

function Minuteurs() {
  const l = useMinuteurs();
  useSeconde(l.length > 0);
  const sonne = l.find((m) => m.sonne);
  useEffect(() => { document.title = sonne ? `Prêt : ${sonne.nom}` : "Popote"; }, [sonne]);
  if (!l.length) return null;
  return <div className="minuteurs">{l.map((m) => (
    <div key={m.cle} data-sonne={m.sonne || undefined} role={m.sonne ? "alert" : undefined}>
      <span>{majuscule(m.nom)}</span><b>{m.sonne ? "C'est prêt" : compteARebours(m.fin)}</b>
      <button type="button" className="bouton discret petit" onClick={() => ajouterMinute(m.cle)}>+ 1 min</button>
      <button type="button" className="rond" aria-label={`Arrêter le minuteur ${m.nom}`} onClick={() => arreter(m.cle)}><Icone nom="fermer" /></button>
    </div>))}</div>;
}

/** Une semaine reçue par lien : on la montre avant de remplacer la sienne. */
function Partage({ adresse }: { adresse: string }) {
  const p = new URLSearchParams(adresse.split("?")[1]), plats = [...new Set((p.get("p") ?? "").split(","))].filter((id) => parId.has(id)).slice(0, MAX_PLATS), n = Number(p.get("n")), portions = [2, 4, 6, 8].includes(n) ? n : 4;
  if (!plats.length) return <main><header className="tete"><h1>Ce lien ne marche pas</h1><p>Il est peut-être incomplet. <a href="#/">Voir ta semaine</a></p></header></main>;
  return <main><header className="tete"><p className="date">Une semaine partagée avec toi</p><h1>{majuscule(liste(plats.map((id) => parId.get(id)!.court)))}</h1><p>{portions} portions de chaque plat. Elle remplacera ta semaine actuelle sur cet appareil.</p>
    <div className="actions"><button type="button" className="bouton" onClick={() => { avis("Semaine reçue", agir({ type: "partage", plats, portions })); aller("#/"); }}>Prendre cette semaine</button><a className="bouton second" href="#/">Garder la mienne</a></div></header></main>;
}

export function App() {
  const adresse = useAdresse(), e = useEtat(), [page = "", id = "", combien] = adresse.replace(/^#\/?/, "").split("?")[0].split("/");
  useDefilement(adresse);
  const lien = (cle: string, nom: string, actif = page === cle) => <a href={`#/${cle}`} aria-current={actif ? "page" : undefined}>{nom}</a>;
  if (page === "cuisiner") return <><Cuisine key={id} id={id} combien={Number(combien)} /><Minuteurs /><Avis /></>;
  return (
    <>
      <header className="barre" data-page={page || undefined}>
        <a className="plaque" href="#/">Popote</a>
        <nav aria-label="Principal">{lien("", "Semaine", page === "" || page === "choisir")}{lien("epicerie", "Épicerie")}{lien("recettes", "Plats", page === "recettes" || page === "recette")}</nav>
      </header>
      {page === "epicerie" ? <Epicerie /> : page === "recettes" ? <Recettes /> : page === "recette" ? <PageRecette key={`${id}-${e.portions}`} id={id} /> : page === "choisir" ? <Choisir /> : page === "partage" ? <Partage adresse={adresse} /> : <Semaine />}
      <Minuteurs />
      <Avis />
    </>
  );
}
