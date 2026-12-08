// Vérification des données saisies

// js/utils/validators.js
const REGLE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGLE_MDP = /^(?=.*[A-Z])(?=.*\d).{8,}$/; // 8 car. min, 1 majuscule, 1 chiffre

// Retourne un objet { champ: message } — objet vide = formulaire valide
export const validerInscription = ({ prenom, nom, email, motDePasse, confirmation }) => {
  const erreurs = {};
  if (prenom.trim().length < 2) erreurs.prenom = "Au moins 2 caractères.";
  if (nom.trim().length < 2) erreurs.nom = "Au moins 2 caractères.";
  if (!REGLE_EMAIL.test(email.trim())) erreurs.email = "Adresse email invalide.";
  if (!REGLE_MDP.test(motDePasse)) erreurs.motDePasse = "8 caractères min., 1 majuscule, 1 chiffre.";
  if (motDePasse !== confirmation) erreurs.confirmation = "Les mots de passe ne correspondent pas.";
  return erreurs;
};

export const validerProduit = ({ nom, categorie, prix, stock, note }) => {
  const erreurs = {};
  // À TOI : écris les 5 vérifications ici, sur le modèle de validerInscription
  return erreurs;
};