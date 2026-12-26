import { Font, pdf } from "@react-pdf/renderer";
import { Livret, type Contenu } from "./Document";
import { POLICES } from "./polices";

POLICES.forEach(([family, fontWeight, fichier]) => Font.register({ family, fontWeight, src: `${import.meta.env.BASE_URL}polices/${fichier}` }));
Font.registerHyphenationCallback((mot) => [mot]); // pas de césure à l'anglaise

export const fabriquer = (c: Contenu) => pdf(<Livret {...c} />).toBlob();
