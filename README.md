# Popote

Compose les soupers de la semaine, de 1 à 7, au hasard ou à la main. Donne ensuite la liste d'épicerie, une estimation du prix et les recettes pas à pas. Tout se télécharge en PDF.

Le site est statique : pas de compte, pas de serveur, pas de suivi. Les plats, les favoris et les listes restent dans le navigateur de chaque appareil.

## Ce qu'on peut faire

- **95 plats rangés en listes** : Défaut, Végétarien, Express, Petit prix, Algérien, Asiatique et d'autres. Une liste Favoris se remplit avec les cœurs.
- **Piger au hasard dans une liste**, garder les plats qu'on aime, changer les autres.
- **Choisir soi-même**, puis laisser le hasard compléter.
- **Liste d'épicerie** regroupée par rayon, arrondie aux emballages, avec ce qui reste de la semaine d'avant.
- **Mode pas à pas** avec minuteurs. L'écran reste allumé et on reprend où on était.
- **Sans réseau** après une première visite, même pour les PDF.

## Développer

Il faut Node 22 ou plus récent.

```
npm install
npm run dev      # site de travail, se met à jour tout seul
npm test         # recettes, prix, listes, choix des plats, PDF
npm run build    # écrit le site dans dist/
```

Sur Windows, `Lancer Recettes.bat` ouvre ensuite le site à l'adresse http://127.0.0.1:8028/. Il faut Python.

## Ajouter un plat ou une liste

- **Un plat** : un fichier de `src/donnees/plats/`. Les quantités sont pour 4 portions. Dans une étape, `{300}` suit le nombre de portions. Les tests disent ce qui manque.
- **La liste Défaut** : ce sont les plats de `src/donnees/plats/defaut.ts`.
- **Une autre liste** : `src/logique/listes.ts`, avec un nom, une phrase et au moins sept plats.
- **Un prix** : `src/donnees/ingredients.ts`. `estime: true` marque un prix deviné, affiché avec « env. ».

Les autres prix sont les moyennes du Québec d'octobre 2026 : Statistique Canada, tableau 18-10-0245-01.

## Mettre en ligne

**GitHub Pages** : dans le dépôt, Settings, Pages, Source, « GitHub Actions ». Chaque envoi sur `main` lance alors les tests et met le site à jour (`.github/workflows/pages.yml`). Si un test échoue, l'ancienne version reste en ligne.

**Ailleurs** : `npm run build`, puis servir le dossier `dist/`. Les adresses sont relatives, donc un sous-dossier convient.

## Sur le téléphone

- Prévu pour iOS 15.4 et Chrome 100, ou plus récents.
- « Ajouter à l'écran d'accueil » l'ouvre comme une application.
- Le minuteur sonne si la page est ouverte. Sur iPhone, le bouton silencieux coupe le son.

## Organisation

- `src/donnees` : plats, ingrédients, prix.
- `src/logique` : listes, choix des plats, épicerie, sauvegarde, minuteurs. Sans affichage, donc testé.
- `src/assiette` : dessins des plats, faits par le code.
- `src/pages`, `src/pdf` : ce qu'on voit, et ce qu'on imprime.
- `src/hors-ligne.js` : modèle du fichier qui garde le site utilisable sans réseau.

## Licence

Code sous licence MIT. Les polices Sofia Sans suivent leur propre licence, dans `public/polices/LICENSE.txt`.
