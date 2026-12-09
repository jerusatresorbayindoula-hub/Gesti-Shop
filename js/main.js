
// js/main.js — point d'entrée

import { initialiserDonnees } from "./services/seed.js";
import {
    getSession,
    deconnecter
} from "./services/auth.js";

import { renderNavbar } from "./ui/navbar.js";

import {
    afficherConnexion,
    afficherInscription
} from "./ui/authView.js";

// Les autres modules seront réactivés lorsqu'ils seront prêts.
// import { afficherProduits } from "./ui/produitsView.js";
// import { afficherCategories } from "./ui/categoriesView.js";
// import { afficherUtilisateurs } from "./ui/usersView.js";


// Déclaration des routes
const routes = {
    "#/connexion": afficherConnexion,
    "#/inscription": afficherInscription,

    // Routes à réactiver plus tard :
    // "#/produits": afficherProduits,
    // "#/categories": afficherCategories,
    // "#/utilisateurs": afficherUtilisateurs,
};


// Page temporaire après connexion
const afficherAccueilTemporaire = (conteneur, session) => {
    conteneur.innerHTML = `
        <section>
            <h2>Bienvenue ${session.prenom} !</h2>
            <p>Vous êtes connecté avec succès.</p>
            <p>Votre compte est prêt à être utilisé.</p>
        </section>
    `;
};


// Fonction de navigation
const naviguer = () => {
    const session = getSession();

    const hash = routes[location.hash]
        ? location.hash
        : "#/connexion";

    // RG10 : empêcher un utilisateur connecté
    // d'accéder à la connexion ou à l'inscription
    if (
        session &&
        ["#/connexion", "#/inscription"].includes(hash)
    ) {
        renderNavbar(session);

        afficherAccueilTemporaire(
            document.querySelector("#app"),
            session
        );

        return;
    }

    // Affichage normal des pages AUTH
    renderNavbar(session);

    routes[hash](
        document.querySelector("#app"),
        session
    );
};


// Gestion de la déconnexion
const navCompte = document.querySelector("#nav-compte");

if (navCompte) {
    navCompte.addEventListener("click", ({ target }) => {
        const bouton = target.closest("#btn-deconnexion");

        if (!bouton) return;

        deconnecter();

        // Retour à la page de connexion
        location.hash = "#/connexion";

        // Forcer le rendu si le hash n'a pas changé
        naviguer();
    });
}


// Écoute des changements de route
window.addEventListener("hashchange", naviguer);


// Initialisation de l'application
initialiserDonnees();
naviguer();
