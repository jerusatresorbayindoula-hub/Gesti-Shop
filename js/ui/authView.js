
// Affichage de l'authentification

import { inscrire, connecter } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { toast } from "../utils/helpers.js";

// Afficher les erreurs dans les formulaires
const afficherErreurs = (form, erreurs) => {

    // Effacer les anciennes erreurs
    form.querySelectorAll("[data-erreur]").forEach((p) => {
        p.textContent = "";
    });

    // Afficher les nouvelles erreurs
    Object.entries(erreurs).forEach(([champ, message]) => {

        const zone = form.querySelector(
            `[data-erreur="${champ}"]`
        );

        if (zone) {
            zone.textContent = message;
        }
    });
};


// Gestion de l'inscription
const brancherInscription = (form) => {

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        // Récupérer les données du formulaire
        const donnees = Object.fromEntries(
            new FormData(form)
        );

        // REST : séparer la confirmation du compte
        const { confirmation, ...compte } = donnees;

        // Valider les données
        const erreurs = validerInscription(donnees);

        afficherErreurs(form, erreurs);

        // Arrêter si des erreurs existent
        if (Object.keys(erreurs).length > 0) return;

        try {

            // Créer le compte
            inscrire(compte);

            // Connecter automatiquement le nouvel utilisateur
            const session = connecter(
                compte.email,
                compte.motDePasse
            );

            toast(`Bienvenue ${session.prenom} !`);

            // Rediriger vers les produits
            location.hash = "#/produits";

        } catch (erreur) {

            console.error("Erreur inscription :", erreur);

            afficherErreurs(form, {
                email: erreur.message
            });
        }
    });
};


// Gestion de la connexion
const brancherConnexion = (form) => {

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        // Récupérer les données du formulaire
        const donnees = Object.fromEntries(
            new FormData(form)
        );

        // Effacer les anciennes erreurs
        afficherErreurs(form, {});

        try {

            // Vérifier les identifiants et créer la session
            const session = connecter(
                donnees.email,
                donnees.motDePasse
            );

            toast(`Bienvenue ${session.prenom} !`);

            // Rediriger vers les produits
            location.hash = "#/produits";

        } catch (erreur) {

            console.error("Erreur connexion :", erreur);

            afficherErreurs(form, {
                email: erreur.message
            });
        }
    });
};


// Afficher le formulaire d'inscription
export const afficherInscription = (conteneur) => {

    conteneur.innerHTML = `
        <section class="auth">

            <h1>Créer un compte</h1>

            <form id="form-inscription">

                <label for="prenom">Prénom</label>
                <input
                    type="text"
                    id="prenom"
                    name="prenom"
                    required
                >
                <p data-erreur="prenom"></p>

                <label for="nom">Nom</label>
                <input
                    type="text"
                    id="nom"
                    name="nom"
                    required
                >
                <p data-erreur="nom"></p>

                <label for="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    required
                >
                <p data-erreur="email"></p>

                <label for="motDePasse">Mot de passe</label>
                <input
                    type="password"
                    id="motDePasse"
                    name="motDePasse"
                    required
                >
                <p data-erreur="motDePasse"></p>

                <label for="confirmation">
                    Confirmer le mot de passe
                </label>

                <input
                    type="password"
                    id="confirmation"
                    name="confirmation"
                    required
                >
                <p data-erreur="confirmation"></p>

                <button type="submit">
                    Créer mon compte
                </button>

            </form>

            <p>
                Déjà un compte ?
                <a href="#/connexion">Se connecter</a>
            </p>

        </section>
    `;

    const form = conteneur.querySelector(
        "#form-inscription"
    );

    brancherInscription(form);
};


// Afficher le formulaire de connexion
export const afficherConnexion = (conteneur) => {

    conteneur.innerHTML = `
        <section class="auth">

            <h1>Se connecter</h1>

            <form id="form-connexion">

                <label for="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    required
                >
                <p data-erreur="email"></p>

                <label for="motDePasse">Mot de passe</label>
                <input
                    type="password"
                    id="motDePasse"
                    name="motDePasse"
                    required
                >
                <p data-erreur="motDePasse"></p>

                <button type="submit">
                    Se connecter
                </button>

            </form>

            <p>
                Pas encore de compte ?
                <a href="#/inscription">Créer un compte</a>
            </p>

        </section>
    `;

    const form = conteneur.querySelector(
        "#form-connexion"
    );

    brancherConnexion(form);
};
