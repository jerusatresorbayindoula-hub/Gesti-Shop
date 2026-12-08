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
    const erreurs = validerInscription(donnees);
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

// Fonction exportée : main.js l'appelle quand l'adresse est #/inscription
export const afficherInscription = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte carte--auth">
      <h1>Créer un compte</h1>
      <form id="form-inscription" novalidate>
        <div class="champ">
          <label for="prenom">Prénom *</label>
          <input id="prenom" name="prenom" type="text" />
          <p class="erreur" data-erreur="prenom"></p>
        </div>
        <div class="champ">
          <label for="nom">Nom *</label>
          <input id="nom" name="nom" type="text" />
          <p class="erreur" data-erreur="nom"></p>
        </div>
        <div class="champ">
          <label for="email">Adresse email *</label>
          <input id="email" name="email" type="email" />
          <p class="erreur" data-erreur="email"></p>
        </div>
        <div class="champ">
          <label for="motDePasse">Mot de passe *</label>
          <input id="motDePasse" name="motDePasse" type="password" />
          <p class="aide">8 caractères minimum, dont 1 majuscule et 1 chiffre.</p>
          <p class="erreur" data-erreur="motDePasse"></p>
        </div>
        <div class="champ">
          <label for="confirmation">Confirmer le mot de passe *</label>
          <input id="confirmation" name="confirmation" type="password" />
          <p class="erreur" data-erreur="confirmation"></p>
        </div>
        <button class="btn btn--primary" type="submit">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a href="#/connexion">Se connecter</a></p>
    </section>`;

  brancherInscription(conteneur.querySelector("#form-inscription"));
};

// Branche le formulaire de connexion : réagit à son envoi
const brancherConnexion = (form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { email, motDePasse } = Object.fromEntries(new FormData(form));
    afficherErreurs(form, {});
    try {
      connecter(email, motDePasse);
      toast("Connexion réussie.");
      location.hash = "#/produits";
    } catch ({ message }) {
      afficherErreurs(form, { general: message });
    }
  });
};

// Fonction exportée : main.js l'appelle quand l'adresse est #/connexion
export const afficherConnexion = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte carte--auth">
      <h1>Connexion</h1>
      <form id="form-connexion" novalidate>
        <p class="erreur" data-erreur="general"></p>
        <div class="champ">
          <label for="email">Adresse email</label>
          <input id="email" name="email" type="email" />
        </div>
        <div class="champ">
          <label for="motDePasse">Mot de passe</label>
          <input id="motDePasse" name="motDePasse" type="password" />
        </div>
        <button class="btn btn--primary" type="submit">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    </section>`;

  brancherConnexion(conteneur.querySelector("#form-connexion"));
};