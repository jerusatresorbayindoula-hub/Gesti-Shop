// js/services/categories.js
//
import { KEYS, lire, ecrire } from "./storage.js";
import { exigerConnexion } from "./auth.js";
import { nextId, slugify } from "../utils/helpers.js";

export const listerCategories = () => lire(KEYS.CATEGORIES);

export const compterProduits = (code) =>
    lire(KEYS.PRODUITS).filter(({ categorie }) => categorie === code).length;

export const creerCategorie = ({ libelle, description = "" }) => {
    exigerConnexion();

    const categories = listerCategories();
    const code = slugify(libelle);

    if (!code) throw new Error("Le libellé est obligatoire.");
    if (categories.some((c) => c.code === code))
        throw new Error("Cette catégorie existe déjà.");

    const categorie = { id: nextId(categories), code, libelle: libelle.trim(), description };

    ecrire(KEYS.CATEGORIES, [...categories, categorie]);
    return categorie;
};

export const modifierCategorie = (id, { libelle, description }) => {
    // TODO : exigerConnexion(), puis map + SPREAD : { ...c, libelle, description }
    // Attention : le code ne change JAMAIS (les produits y font référence) — RG09
};

export const supprimerCategorie = (id) => {
    // TODO : retrouver la catégorie, refuser si compterProduits(code) > 0 — RG08
    // sinon filter() puis ecrire()
};

