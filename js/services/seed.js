// Données initiales
// js/services/seed.js — FOURNI
import { produits } from "../data.js";
import { KEYS, lire, ecrire } from "./storage.js";

const LIBELLES = { informatique: "Informatique", telephonie: "Téléphonie", bureautique: "Bureautique" };

export const initialiserDonnees = () => {
  // 1. Catégories déduites des produits : SPREAD d'un Set => codes uniques
  if (lire(KEYS.CATEGORIES, null) === null) {
    const codes = [...new Set(produits.map(({ categorie }) => categorie))];
    const categories = codes.map((code, index) => ({
      id: index + 1,
      code,
      libelle: LIBELLES[code] ?? code,
      description: "",
    }));
    ecrire(KEYS.CATEGORIES, categories);
  }

  // 2. Produits : copie de chaque objet (on ne modifie jamais data.js)
  if (lire(KEYS.PRODUITS, null) === null) {
    ecrire(KEYS.PRODUITS, produits.map((produit) => ({ ...produit })));
  }

  // 3. Premier administrateur (sinon personne ne pourrait en créer)
  if (lire(KEYS.USERS, null) === null) {
    ecrire(KEYS.USERS, [{
      id: 1, prenom: "Saliou", nom: "Sarr", email: "saliou@gmail.com",
      motDePasse: "Admin@2026", role: "admin", creeLe: new Date().toISOString(),
    },
    {
       id: 2, prenom: "tresor", nom: "Bayindoula", email: "tresor@gmail.com",
      motDePasse: "Admin@2026", role: "admin", creeLe: new Date().toISOString(),
    },
    {
       id: 3, prenom: "Mariama", nom: "Diallo", email: "mariama@gmail.com",
      motDePasse: "Admin@2026", role: "admin", creeLe: new Date().toISOString(),
    }
  ]);
  }
};
