// Gestion du stockage des données
// js/services/storage.js — FOURNI
export const KEYS = Object.freeze({
  USERS: "gs_users",
  SESSION: "gs_session",
  CATEGORIES: "gs_categories",
  PRODUITS: "gs_produits",
});

// Lit une clé et la convertit depuis JSON (valeur par défaut si absente)
export const lire = (cle, valeurParDefaut = []) => {
  const brut = localStorage.getItem(cle);
  if (brut === null) return valeurParDefaut;
  try {
    return JSON.parse(brut);
  } catch {
    console.warn(`Donnée corrompue pour ${cle} : valeur par défaut utilisée.`);
    return valeurParDefaut;
  }
};

// Écrit une valeur JS en la convertissant en JSON
export const ecrire = (cle, valeur) => localStorage.setItem(cle, JSON.stringify(valeur));

export const supprimer = (cle) => localStorage.removeItem(cle);
