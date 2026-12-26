import { useEffect } from "react";
import { parId, plat } from "./donnees/recettes";
import { langue, locale, t, useAffichage } from "./langue";
import { aller, useAdresse, useDefilement } from "./logique/adresse";
import { agir, MAX_PLATS, useEtat } from "./logique/etat";
import { liste, majuscule } from "./logique/format";
import { ajouterMinute, arreter, compteARebours, useMinuteurs, useSeconde } from "./logique/minuteurs";
import { Avis, avis, ChoixLangue, ChoixMonnaie, Icone } from "./pages/Composants";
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
  // le nom suit la langue, même si le minuteur est parti avant qu'on en change
  const nom = (m: { cle: string; nom: string }) => { const id = m.cle.replace(/-\d+$/, ""); return parId.has(id) ? plat(id).court : m.nom; };
  const titre = sonne ? t(`Prêt : ${nom(sonne)}`, `Ready: ${nom(sonne)}`) : "Popote";
  useEffect(() => { document.title = titre; }, [titre]);
  if (!l.length) return null;
  return <div className="minuteurs">{l.map((m) => (
    <div key={m.cle} data-sonne={m.sonne || undefined} role={m.sonne ? "alert" : undefined}>
      <span>{majuscule(nom(m))}</span><b>{m.sonne ? t("C'est prêt", "It's ready") : compteARebours(m.fin)}</b>
      <button type="button" className="bouton discret petit" onClick={() => ajouterMinute(m.cle)}>+ 1 min</button>
      <button type="button" className="rond" aria-label={t(`Arrêter le minuteur ${nom(m)}`, `Stop the ${nom(m)} timer`)} onClick={() => arreter(m.cle)}><Icone nom="fermer" /></button>
    </div>))}</div>;
}

/** Une semaine reçue par lien : on la montre avant de remplacer la sienne. */
function Partage({ adresse }: { adresse: string }) {
  const p = new URLSearchParams(adresse.split("?")[1]), plats = [...new Set((p.get("p") ?? "").split(","))].filter((id) => parId.has(id)).slice(0, MAX_PLATS), n = Number(p.get("n")), portions = [2, 4, 6, 8].includes(n) ? n : 4;
  if (!plats.length) return <main><header className="tete"><h1>{t("Ce lien ne marche pas", "This link does not work")}</h1><p>{t("Il est peut-être incomplet.", "It may be incomplete.")} <a href="#/">{t("Voir ta semaine", "See your week")}</a></p></header></main>;
  return <main><header className="tete"><p className="date">{t("Une semaine partagée avec toi", "A week shared with you")}</p><h1>{majuscule(liste(plats.map((id) => plat(id).court)))}</h1><p>{t(`${portions} portions de chaque plat. Elle remplacera ta semaine actuelle sur cet appareil.`, `${portions} servings of each dish. It will replace your current week on this device.`)}</p>
    <div className="actions"><button type="button" className="bouton" onClick={() => { avis(t("Semaine reçue", "Week received"), agir({ type: "partage", plats, portions })); aller("#/"); }}>{t("Prendre cette semaine", "Use this week")}</button><a className="bouton second" href="#/">{t("Garder la mienne", "Keep mine")}</a></div></header></main>;
}

export function App() {
  const adresse = useAdresse(), e = useEtat(), [page = "", id = "", combien] = adresse.replace(/^#\/?/, "").split("?")[0].split("/");
  useAffichage(); // changer de langue ou de monnaie redessine tout
  useDefilement(adresse);
  useEffect(() => { document.documentElement.lang = locale(); }, [langue()]);
  const lien = (cle: string, nom: string, actif = page === cle) => <a href={`#/${cle}`} aria-current={actif ? "page" : undefined}>{nom}</a>;
  if (page === "cuisiner") return <><Cuisine key={id} id={id} combien={Number(combien)} /><Minuteurs /><Avis /></>;
  return (
    <>
      <header className="barre" data-page={page || undefined}>
        <a className="plaque" href="#/">Popote</a>
        <div className="options"><ChoixMonnaie /><ChoixLangue /></div>
        <nav aria-label={t("Principal", "Main")}>{lien("", t("Semaine", "Week"), page === "" || page === "choisir")}{lien("epicerie", t("Épicerie", "Groceries"))}{lien("recettes", t("Plats", "Dishes"), page === "recettes" || page === "recette")}</nav>
      </header>
      {page === "epicerie" ? <Epicerie /> : page === "recettes" ? <Recettes /> : page === "recette" ? <PageRecette key={`${id}-${e.portions}`} id={id} /> : page === "choisir" ? <Choisir /> : page === "partage" ? <Partage adresse={adresse} /> : <Semaine />}
      <Minuteurs />
      <Avis />
    </>
  );
}
