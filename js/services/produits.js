// js/services/produits.js
import { KEYS, lire, ecrire } from "./storage.js";
import { exigerConnexion } from "./auth.js";
import { listerCategories } from "./categories.js";
import { nextId } from "../utils/helpers.js";

// Paramètre DESTRUCTURÉ avec valeurs par défaut
export const listerProduits = ({ recherche = "", categorie = "" } = {}) =>
    lire(KEYS.PRODUITS).filter(({ nom, categorie: cat }) =>
        nom.toLowerCase().includes(recherche.toLowerCase()) &&
        (categorie === "" || cat === categorie)
    );

export const creerProduit = (donnees) => {
    exigerConnexion();

    const categories = listerCategories();

    if (categories.length === 0) {
        throw new Error("Impossible : créez d'abord au moins une catégorie."); // RG11
    }

    if (!categories.some(({ code }) => code === donnees.categorie)) {
        throw new Error("La catégorie choisie n'existe pas."); // RG12
    }

    const produits = lire(KEYS.PRODUITS);
    const produit = { id: nextId(produits), ...donnees }; // SPREAD

    ecrire(KEYS.PRODUITS, [...produits, produit]);
    return produit;
};

export const modifierProduit = (id, modifications) => {
    exigerConnexion();

    const produits = lire(KEYS.PRODUITS).map((p) =>
        p.id === id ? { ...p, ...modifications, id } : p
    );

    ecrire(KEYS.PRODUITS, produits); // id protégé
};
export const supprimerProduit = (id) => {
  // Refuse l'action si personne n'est connecté
  exigerConnexion();
  // On garde tous les produits sauf celui dont l'id correspond
  const produits = lire(KEYS.PRODUITS).filter((p) => p.id !== id);
  // On réécrit la liste dans le localStorage
  ecrire(KEYS.PRODUITS, produits);
};
