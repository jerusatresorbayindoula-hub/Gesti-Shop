// Gestion de l'authentification
// js/services/auth.js
import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";

export const getSession = () => lire(KEYS.SESSION, null);
export const estConnecte = () => getSession() !== null;
export const estAdmin = () => getSession()?.role === "admin";

// Garde côté service : même si un bouton est affiché par erreur, l'action est refusée
export const exigerConnexion = () => {
  if (!estConnecte()) throw new Error("Action réservée aux utilisateurs connectés.");
};

// Liste des comptes : réservée à l'administrateur (défense en profondeur, RG06)
export const listerUtilisateurs = () => {
  if (!estAdmin()) throw new Error("Action réservée aux administrateurs.");
  return lire(KEYS.USERS);
};

export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {
  const users = lire(KEYS.USERS);
  const emailNormalise = email.trim().toLowerCase();
  if (users.some((u) => u.email === emailNormalise)) {
    throw new Error("Un compte existe déjà avec cet email."); // RG02
  }
  // RG04 + RG05 : le rôle admin n'est accordé QUE si un admin est connecté
  const roleFinal = role === "admin" && estAdmin() ? "admin" : "user";

  const utilisateur = {
    id: nextId(users),
    prenom: prenom.trim(),
    nom: nom.trim(),
    email: emailNormalise,
    motDePasse, // en clair : simulation pédagogique uniquement !
    role: roleFinal,
    creeLe: new Date().toISOString(),
  };
  ecrire(KEYS.USERS, [...users, utilisateur]); // SPREAD
  return utilisateur;
};


export const connecter = (email, motDePasse) => {
    // Récupérer les utilisateurs
    const users = lire(KEYS.USERS);

    // Normaliser l'email
    const emailNormalise = email.trim().toLowerCase();

    // Rechercher l'utilisateur
    const utilisateur = users.find(
        (u) =>
            u.email === emailNormalise &&
            u.motDePasse === motDePasse
    );

    // Vérifier les identifiants
    if (!utilisateur) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    // Retirer le mot de passe de la session
    const { motDePasse: _mdp, ...session } = utilisateur;

    // Enregistrer la session
    ecrire(KEYS.SESSION, session);

    return session;
};
// Déconnexion
export const deconnecter = () => supprimer(KEYS.SESSION);
