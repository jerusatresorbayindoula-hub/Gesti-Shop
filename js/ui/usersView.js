// js/ui/usersView.js — écran réservé à l'administrateur (M8, US10, RG05, RG06)
import { inscrire, listerUtilisateurs } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { escapeHtml, toast } from "../utils/helpers.js";
import { afficherErreurs } from "./authView.js";

const formatDate = (iso) => new Date(iso).toLocaleDateString("fr-FR");

// Paramètre DESTRUCTURÉ : on ne prend que ce qui s'affiche
const ligneUtilisateur = ({ prenom, nom, email, role, creeLe }) => `
  <tr>
    <td>${escapeHtml(prenom)} ${escapeHtml(nom)}</td>
    <td>${escapeHtml(email)}</td>
    <td><span class="badge badge--${role === "admin" ? "admin" : "user"}">${escapeHtml(role)}</span></td>
    <td class="num">${formatDate(creeLe)}</td>
  </tr>`;

const brancherCreation = (form, conteneur, session) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const compte = Object.fromEntries(new FormData(form)); // { prenom, nom, email, motDePasse, role }

    // On réutilise validerInscription() : pas de confirmation ici, on la fait correspondre
    const erreurs = validerInscription({ ...compte, confirmation: compte.motDePasse }); // SPREAD
    afficherErreurs(form, erreurs);
    if (Object.keys(erreurs).length > 0) return;

    try {
      // inscrire() revérifie que la session est admin avant d'accorder le rôle admin (RG05)
      const { prenom, nom, role } = inscrire(compte);
      toast(`Compte ${role} créé pour ${prenom} ${nom}.`);
      afficherUtilisateurs(conteneur, session); // l'admin reste connecté sous son compte
    } catch ({ message }) {
      afficherErreurs(form, { email: message });
    }
  });
};

export const afficherUtilisateurs = (conteneur, session) => {
  // REST : on retire le mot de passe de chaque compte avant tout affichage
  const utilisateurs = listerUtilisateurs().map(({ motDePasse, ...compte }) => compte);
  const nbAdmins = utilisateurs.filter(({ role }) => role === "admin").length;

  conteneur.innerHTML = `
    <div class="entete">
      <div>
        <h1>Utilisateurs</h1>
        <p class="sous-titre">${utilisateurs.length} comptes · ${nbAdmins} administrateur${nbAdmins > 1 ? "s" : ""}</p>
      </div>
    </div>

    <div class="deux-colonnes">
      <table>
        <thead>
          <tr><th>Nom</th><th>Email</th><th>Rôle</th><th class="num">Créé le</th></tr>
        </thead>
        <tbody>${utilisateurs.map(ligneUtilisateur).join("")}</tbody>
      </table>

      <form id="form-utilisateur" class="carte" novalidate>
        <h2>Nouveau compte</h2>
        <p class="aide">Réservé à l'administrateur.</p>

        <div class="grille-3">
          <div class="champ">
            <label for="prenom">Prénom *</label>
            <input id="prenom" name="prenom">
            <p class="erreur" data-erreur="prenom"></p>
          </div>
          <div class="champ">
            <label for="nom">Nom *</label>
            <input id="nom" name="nom">
            <p class="erreur" data-erreur="nom"></p>
          </div>
        </div>

        <div class="champ">
          <label for="email">Email *</label>
          <input id="email" name="email" type="email" autocomplete="off">
          <p class="erreur" data-erreur="email"></p>
        </div>

        <div class="champ">
          <label for="motDePasse">Mot de passe provisoire *</label>
          <input id="motDePasse" name="motDePasse" type="password" autocomplete="new-password">
          <p class="aide">8 caractères minimum, dont 1 majuscule et 1 chiffre.</p>
          <p class="erreur" data-erreur="motDePasse"></p>
        </div>

        <div class="champ">
          <label for="role">Rôle *</label>
          <select id="role" name="role">
            <option value="user">Utilisateur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>

        <button type="submit" class="btn btn--primary">Créer le compte</button>
      </form>
    </div>`;

  brancherCreation(conteneur.querySelector("#form-utilisateur"), conteneur, session);
};
