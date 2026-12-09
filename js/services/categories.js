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

export const modifierCategorie = (id, { libelle, description = ""}) => {
    // TODO : exigerConnexion(), puis map + SPREAD : { ...c, libelle, description }
    // Attention : le code ne change JAMAIS (les produits y font référence) — RG09
    exigerConnexion();
    const categories = listerCategories;
    if (!categories.some((c) => c.id === id)) {
        throw new Error("Catégorie introuvable");
    }
    if (!libelle?.trim()) {
        throw new Error("Le libellé est obligatoire");
    }
    const misAJour = categories.map((c) => {
        c.id === id ? [...c, libelle = libelle.trim(), description] : [c];
    })
    ecrire(KEYS.CATEGORIES, misAJour);
    return misAJour.find((c) => c.id === id);
};

export const supprimerCategorie = (id) => {
    // TODO : retrouver la catégorie, refuser si compterProduits(code) > 0 — RG08
    // sinon filter() puis ecrire()
    exigerConnexion();
    const categories = listerCategories();
    const categorie = categories.find((c) => c.id === id)
    if (!categorie) {
        throw new Error("Catégorie introuvable");
    }
    const nombreDeProduits = compterProduits(categorie.code);
    if (nombreDeProduits > 0) {
        let message;
        if (nombreDeProduits === 1) {
            message = "Impossible : 1 produit utilise « " + categorie.libelle + " ».";
        } else {
            message = "Impossible : " + nombreDeProduits + " produits utilisent « " + categorie.libelle + " ».";
        }
        throw new Error(message);
    }
    ecrire(KEYS.CATEGORIES, categories.filter((c) => c.id !== id));
};

