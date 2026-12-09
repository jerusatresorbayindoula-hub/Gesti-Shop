
// js/main.js — point d'entrée

import { initialiserDonnees } from "./services/seed.js";
import { getSession, deconnecter } from "./services/auth.js";

import { renderNavbar } from "./ui/navbar.js";
// import { afficherProduits } from "./ui/produitsView.js";
// import { afficherCategories } from "./ui/categoriesView.js";
import {
    afficherConnexion,
    afficherInscription
} from "./ui/authView.js";
// import { afficherUtilisateurs } from "./ui/usersView.js";

// Déclaration des routes
const routes = {
    // "#/produits": afficherProduits,
    // "#/categories": afficherCategories,
    "#/connexion": afficherConnexion,
    "#/inscription": afficherInscription,
    // "#/utilisateurs": afficherUtilisateurs,
};

// Fonction de navigation
const naviguer = () => {
    const session = getSession();

    const hash = routes[location.hash]
        ? location.hash
        : "#/produits";

    // RG06 : seuls les administrateurs accèdent aux utilisateurs
    if (hash === "#/utilisateurs" && session?.role !== "admin") {
        location.hash = "#/produits";
        return;
    }

    // RG10 : un utilisateur connecté ne revient pas à l'authentification
    if (
        session &&
        ["#/connexion", "#/inscription"].includes(hash)
    ) {
        location.hash = "#/produits";
        return;
    }

    // Afficher la navigation
    renderNavbar(session);

    // Afficher la page demandée
    routes[hash](
        document.querySelector("#app"),
        session
    );
};

// Gestion de la déconnexion
document.querySelector("#nav-compte").addEventListener(
    "click",
    ({ target }) => {
        if (!target.closest("#btn-deconnexion")) return;

        deconnecter();

        location.hash = "#/produits";

        // Forcer le rendu si le hash n'a pas changé
        naviguer();
    }
);

// Écouter les changements de route
window.addEventListener("hashchange", naviguer);

// Initialisation de l'application
initialiserDonnees();
naviguer();
