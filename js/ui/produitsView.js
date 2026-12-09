// js/ui/produitsView.js
import { listerProduits, creerProduit, modifierProduit, supprimerProduit } from "../services/produits.js";
import { listerCategories } from "../services/categories.js";
import { getSession } from "../services/auth.js";
import { validerProduit } from "../utils/validators.js";
import { escapeHtml, formatPrix, toast } from "../utils/helpers.js";

// Retrouve le libellé d'une catégorie à partir de son code
const libelleDe = (code) =>
  listerCategories().find((c) => c.code === code)?.libelle ?? code;


const classeBadgeDe = (code) => {
  if (code === "informatique") return "badge--informatique";
  if (code === "telephonie") return "badge--telephonie";
  if (code === "bureautique") return "badge--bureautique";
  return "";
};


// Paramètre DESTRUCTURÉ : on ne prend que ce dont on a besoin
const ligneProduit = ({ id, nom, categorie, prix, stock, note }, peutModifier) => `
  <tr>
    <td>${escapeHtml(nom)}</td>

    <td>
    <span class="badge ${classeBadgeDe(categorie)}">
        ${escapeHtml(libelleDe(categorie))}
    </span>
    </td>

    <td class="num">${formatPrix(prix)}</td>
    <td class="num">${stock === 0 ? '<span class="badge badge--danger">Rupture</span>' : stock}</td>
    <td class="num"><span class="etoile">★</span> ${note.toFixed(1)}</td>
    ${peutModifier ? `<td class="actions">
      <button class="btn-icone" data-action="modifier" data-id="${id}" title="Modifier" aria-label="Modifier">
        <i class="fa-regular fa-pen-to-square" style="color: rgb(47, 44, 48);"></i>
        </button>
        <button class="btn-icone btn-icone--danger" data-action="supprimer" data-id="${id}" title="Supprimer" aria-label="Supprimer">
        <i class="fa-regular fa-trash-can" style="color: #dc2626;""></i>
        </button>
    </td>` : ""}
  </tr>`;

// Écrit chaque message d'erreur sous son champ
const afficherErreurs = (form, erreurs) => {
  form.querySelectorAll("[data-erreur]").forEach((p) => (p.textContent = ""));
  Object.entries(erreurs).forEach(([champ, message]) => {
    form.querySelector(`[data-erreur="${champ}"]`).textContent = message;
  });
};

// Ferme la fenêtre modale
const fermerModale = () => document.querySelector("#modale").close();

// Ouvre la modale : vide pour créer, pré-remplie pour modifier
const ouvrirFormulaire = (id = null) => {
  const modale = document.querySelector("#modale");
  // Si un id est donné, on cherche le produit à modifier
  const produit = id === null ? null : listerProduits().find((p) => p.id === id);

  modale.innerHTML = `
    <form id="form-produit" novalidate>
      <h2 class="modale__titre">${produit ? "Modifier le produit" : "Nouveau produit"}</h2>
      <div class="modale__corps">
        <input type="hidden" name="id" value="${produit ? produit.id : ""}" />

        <div class="champ">
          <label for="p-nom">Nom du produit *</label>
          <input id="p-nom" name="nom" type="text" value="${produit ? escapeHtml(produit.nom) : ""}" />
          <p class="erreur" data-erreur="nom"></p>
        </div>

        <div class="champ">
          <label for="p-categorie">Catégorie *</label>
          <select id="p-categorie" name="categorie">
            ${listerCategories().map(({ code, libelle }) =>
              `<option value="${escapeHtml(code)}" ${produit?.categorie === code ? "selected" : ""}>${escapeHtml(libelle)}</option>`).join("")}
          </select>
          <p class="aide">Liste alimentée par les catégories enregistrées.</p>
          <p class="erreur" data-erreur="categorie"></p>
        </div>

        <div class="grille-3">
          <div class="champ">
            <label for="p-prix">Prix (FCFA) *</label>
            <input id="p-prix" name="prix" type="number" value="${produit ? produit.prix : ""}" />
            <p class="erreur" data-erreur="prix"></p>
          </div>
          <div class="champ">
            <label for="p-stock">Stock *</label>
            <input id="p-stock" name="stock" type="number" value="${produit ? produit.stock : ""}" />
            <p class="erreur" data-erreur="stock"></p>
          </div>
          <div class="champ">
            <label for="p-note">Note (0–5)</label>
            <input id="p-note" name="note" type="number" step="0.1" value="${produit ? produit.note : ""}" />
            <p class="erreur" data-erreur="note"></p>
          </div>
        </div>
      </div>
      <div class="modale__pied">
        <button type="button" class="btn" id="btn-annuler">Annuler</button>
        <button type="submit" class="btn btn--primary">Enregistrer</button>
      </div>
    </form>`;

  const form = modale.querySelector("#form-produit");
  modale.querySelector("#btn-annuler").addEventListener("click", fermerModale);

  form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { id, nom, categorie, prix, stock, note } = Object.fromEntries(new FormData(form));
  // FormData renvoie TOUJOURS des chaînes : on convertit
  const produit = { nom: nom.trim(), categorie, prix: Number(prix), stock: Number(stock), note: Number(note) };
  const erreurs = validerProduit(produit);
  afficherErreurs(form, erreurs);
  if (Object.keys(erreurs).length > 0) return;
  try {
    if (id) modifierProduit(Number(id), produit); // champ caché rempli = modification
    else creerProduit(produit);
    toast(id ? "Produit modifié." : "Produit ajouté.");
    fermerModale();
    afficherProduits(document.querySelector("#app"), getSession());
  } catch ({ message }) {
    toast(message, "erreur");
  }
});

  modale.showModal(); // affiche la modale par-dessus la page
};

// Demande confirmation, puis supprime le produit (RG14)
const confirmerSuppression = (id) => {
  const produit = listerProduits().find((p) => p.id === id);
  if (!produit) return;

  // confirm() ouvre une boîte Oui/Non du navigateur
  if (!confirm(`Supprimer « ${produit.nom} » ? Cette action est définitive.`)) return;

  try {
    supprimerProduit(id);
    toast(`Produit « ${produit.nom} » supprimé.`);
    afficherProduits(document.querySelector("#app"), getSession());
  } catch ({ message }) {
    toast(message, "erreur");
  }
};

// Construit le HTML de l'écran Produits (maquettes M1, M4 et M6)
const gabaritPage = ({ peutModifier, aucuneCategorie }) => {
  const categories = listerCategories();
  const total = listerProduits().length;

  return `
    <div class="entete">
      <div>
        <h1>${peutModifier ? "Produits" : "Catalogue produits"}</h1>
        <p class="sous-titre">${total} produits · ${categories.length} catégories</p>
      </div>
      ${peutModifier ? `
        <button class="btn btn--primary" id="btn-nouveau" ${aucuneCategorie ? 'disabled title="Créez d\'abord une catégorie"' : ""}>
          + Nouveau produit
        </button>` : ""}
    </div>

    ${!peutModifier ? `
      <p class="bandeau">Vous consultez le catalogue en lecture seule. Connectez-vous pour ajouter, modifier ou supprimer des produits.</p>` : ""}

    ${aucuneCategorie && peutModifier ? `
      <p class="bandeau bandeau--alerte">Un produit doit appartenir à une catégorie. Aucune catégorie n'existe pour le moment.</p>
      <div class="vide">
        <h2>Aucune catégorie disponible</h2>
        <p>Pour ajouter des produits, commencez par créer au moins une catégorie.</p>
        <a class="btn btn--primary" href="#/categories">+ Créer une catégorie</a>
      </div>` : `
      <div class="outils">
        <input type="search" id="recherche" placeholder="Rechercher un produit…" aria-label="Rechercher un produit" />
        <select id="filtre-categorie" aria-label="Filtrer par catégorie">
          <option value="">Toutes les catégories</option>
          ${categories.map(({ code, libelle }) =>
            `<option value="${escapeHtml(code)}">${escapeHtml(libelle)}</option>`).join("")}
        </select>
      </div>
      <table>
        <thead>
          <tr>
            <th>Produit</th><th>Catégorie</th>
            <th class="num">Prix</th><th class="num">Stock</th><th class="num">Note</th>
            ${peutModifier ? '<th class="actions">Actions</th>' : ""}
          </tr>
        </thead>
        <tbody></tbody>
      </table>
      <p class="pied-tableau">Prix en FCFA</p>`}
  `;
};

export const afficherProduits = (conteneur, session) => {
  const peutModifier = Boolean(session); // RG07 : visiteur = lecture seule
  const aucuneCategorie = listerCategories().length === 0;
  conteneur.innerHTML = gabaritPage({ peutModifier, aucuneCategorie });

    const tbody = conteneur.querySelector("tbody");
  if (!tbody) return; // pas de tableau quand il n'y a aucune catégorie

  const recherche = conteneur.querySelector("#recherche");
  const filtre = conteneur.querySelector("#filtre-categorie");

  // Affiche les lignes selon la recherche et le filtre choisis
  const remplirTableau = () => {
    const produits = listerProduits({ recherche: recherche.value, categorie: filtre.value });
    tbody.innerHTML = produits.map((p) => ligneProduit(p, peutModifier)).join("");
  };

  remplirTableau();
  recherche.addEventListener("input", remplirTableau); // à chaque frappe
  filtre.addEventListener("change", remplirTableau); // à chaque changement de catégorie


  // Délégation d'événements : un seul écouteur pour toutes les lignes
  tbody.addEventListener("click", ({ target }) => {
    const bouton = target.closest("button[data-action]");
    if (!bouton) return;
    const { action, id } = bouton.dataset; // DESTRUCTURING du dataset
    if (action === "modifier") ouvrirFormulaire(Number(id));
    if (action === "supprimer") confirmerSuppression(Number(id));
  });

  // Bouton "Nouveau produit" : n'existe que si la personne est connectée
    conteneur.querySelector("#btn-nouveau") 
    ?.addEventListener("click", () => ouvrirFormulaire());
};

