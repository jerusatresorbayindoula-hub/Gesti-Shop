// js/main.js — point d'entrée
//
import { initialiserDonnees } from "./services/seed.js";
import { getSession, deconnecter } from "./services/auth.js";
import { renderNavbar } from "./ui/navbar.js";
import { afficherProduits } from "./ui/produitsView.js";
import { afficherCategories } from "./ui/categoriesView.js";
import { afficherConnexion, afficherInscription } from "./ui/authView.js";
import { afficherUtilisateurs } from "./ui/usersView.js";

const routes = {
    "#/produits": afficherProduits,
    "#/categories": afficherCategories,
    "#/connexion": afficherConnexion,
    "#/inscription": afficherInscription,
    "#/utilisateurs": afficherUtilisateurs,
};

const naviguer = () => {
    const session = getSession();

    const hash = routes[location.hash] ? location.hash : "#/produits";

    // Gardes de navigation (RG06, RG10)
    if (hash === "#/utilisateurs" && session?.role !== "admin") {
        location.hash = "#/produits";
        return;
    }

    if (!session && ["#/connexion", "#/inscription"].includes(hash)) {
        location.hash = "#/produits";
        return;
    }

    renderNavbar(session);
    routes[hash](document.querySelector("#app"), session);
};

// Délégation : le bouton Déconnexion est recréé à chaque rendu de la navbar
document.querySelector("#nav-compte").addEventListener("click", ({ target }) => {
    if (target.id !== "btn-deconnexion") return;

    deconnecter();
    location.hash = "#/produits";
    naviguer(); // si le hash n'a pas changé, on force le rendu
});

window.addEventListener("hashchange", naviguer);
initialiserDonnees();
naviguer();
