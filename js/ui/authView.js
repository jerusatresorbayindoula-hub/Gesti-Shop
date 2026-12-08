// Affichage de l'authentification


import { inscrire, connecter } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { toast } from "../utils/helpers.js";

const afficherErreurs = (form, erreurs) => {
    form.querySelectorAll("[data-erreur]").forEach((p) => {
        p.textContent = "";
    });

    Object.entries(erreurs).forEach(([champ, message]) => {
        form.querySelector(`[data-erreur="${champ}"]`).textContent = message;
    });
};

const brancherInscription = (form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const donnees = Object.fromEntries(new FormData(form));
        const { confirmation, ...compte } = donnees; // REST : on écarte la confirmation

        const erreurs = validerInscription(compte);
        afficherErreurs(form, erreurs);

        if (Object.keys(erreurs).length > 0) return;

        try {
            inscrire(compte); // rôle forcé à "user" côté service
            connecter(compte.email, compte.motDePasse); // connexion automatique (UX)
            toast(`Bienvenue ${compte.prenom} !`);
            location.hash = "#/produits";
        } catch ({ message }) {
            afficherErreurs(form, { email: message });
        }
    });
};
