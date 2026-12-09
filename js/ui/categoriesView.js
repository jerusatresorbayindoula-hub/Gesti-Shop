// js/ui/categoriesView.js
import {
  listerCategories, compterProduits,
  creerCategorie, modifierCategorie, supprimerCategorie
} from "../services/categories.js";
import { escapeHtml, toast } from "../utils/helpers.js";

export const afficherCategories = (conteneur, session) => {
  // 1. Est-ce que quelqu'un est connecté ?
  const peutModifier = Boolean(session);
  const categories = listerCategories();

  // 2. Une ligne de tableau par catégorie
  const lignes = categories.map((c) => `
        <tr>
            <td>${escapeHtml(c.libelle)}</td>
            <td>${escapeHtml(c.code)}</td>
            <td>${compterProduits(c.code)}</td>
            ${peutModifier ? `
                
            <td class="actions">
                <button
                    class="btn-icone"
                    data-action="modifier"
                    data-id="${c.id}"
                    title="Modifier"
                    aria-label="Modifier"
                >
                    <i class="fa-regular fa-pen-to-square" style="color: rgb(47, 44, 48);"></i>
                </button>

                <button
                    class="btn-icone btn-icone--danger"
                    data-action="supprimer"
                    data-id="${c.id}"
                    title="Supprimer"
                    aria-label="Supprimer"
                >
                    <i class="fa-regular fa-trash-can" style="color: rgb(28, 26, 29);"></i>
                </button>
            </td>` : ""}
        </tr>
`).join("");

  // 3. Le formulaire seulement si connecté
  const formulaire = peutModifier ? `
        <form id="form-categorie">
            <h2 id="titre-form">Nouvelle catégorie</h2>
            <input type="hidden" name="id">

            <label for="libelle">Libellé *</label>
            <input id="libelle" name="libelle">
            <p id="erreur" style="color:red"></p>

            <label for="description">Description</label>
            <textarea id="description" name="description"></textarea>

           <button type="submit" id="btn-valider" class="btn btn--primary">
              Ajouter
          </button>
        </form>` : "";

  // 4. On affiche tout
  conteneur.innerHTML = `
        <h1>Catégories</h1>
        <table>
            <thead>
                <tr>
                    <th>Libellé</th>
                    <th>Code</th>
                    <th>Produits</th>
                    ${peutModifier ? "<th>Actions</th>" : ""}
                </tr>
            </thead>
            <tbody>${lignes}</tbody>
        </table>
        ${formulaire}
    `;

  // Visiteur : on s'arrête ici, il n'y a rien à brancher
  if (!peutModifier) return;

  const form = conteneur.querySelector("#form-categorie");
  const erreur = conteneur.querySelector("#erreur");

  // 5. Envoi du formulaire : création ou modification
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { id, libelle, description } = Object.fromEntries(new FormData(form));

    try {
      if (id) {
        modifierCategorie(Number(id), { libelle, description });
        toast("Catégorie modifiée.");
      } else {
        creerCategorie({ libelle, description });
        toast("Catégorie ajoutée.");
      }
      afficherCategories(conteneur, session);
    } catch ({ message }) {
      erreur.textContent = message;
    }
  });

  // 6. Clic sur Modifier ou Supprimer : un seul écouteur pour tout le tableau
  conteneur.querySelector("tbody").addEventListener("click", ({ target }) => {
    const bouton = target.closest("button[data-action]");
    if (!bouton) return;

    const { action, id } = bouton.dataset;
    const categorie = categories.find((c) => c.id === Number(id));

    if (action === "modifier") {
      // On remplit le formulaire avec la catégorie choisie
      form.elements.id.value = categorie.id;
      form.elements.libelle.value = categorie.libelle;
      form.elements.description.value = categorie.description;
      conteneur.querySelector("#titre-form").textContent = "Modifier la catégorie";
      conteneur.querySelector("#btn-valider").textContent = "Enregistrer";
    }

    if (action === "supprimer") {
      if (!confirm(`Supprimer « ${categorie.libelle} » ?`)) return;
      try {
        supprimerCategorie(categorie.id);
        toast("Catégorie supprimée.");
        afficherCategories(conteneur, session);
      } catch ({ message }) {
        toast(message, "erreur");
      }
    }
  });
};