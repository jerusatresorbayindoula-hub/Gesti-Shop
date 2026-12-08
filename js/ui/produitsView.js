// js/ui/produitsView.js (extrait)
// Paramètre DESTRUCTURÉ : on ne prend que ce dont on a besoin
//
const ligneProduit = ({ id, nom, categorie, prix, stock, note }, peutModifier) => `
    <tr>
        <td>${escapeHtml(nom)}</td>
        <td><span class="badge">${escapeHtml(libelleDe(categorie))}</span></td>
        <td class="num">${formatPrix(prix)}</td>
        <td class="num">${stock === 0 ? '<span class="badge badge--danger">Rupture</span>' : stock}</td>
        <td class="num">★ ${note.toFixed(1)}</td>
        ${peutModifier ? `<td class="actions">
            <button class="btn-icone" data-action="modifier" data-id="${id}">Modifier</button>
            <button class="btn-icone btn-icone--danger" data-action="supprimer" data-id="${id}">Supprimer</button>
        </td>` : ""}
    </tr>`;

export const afficherProduits = (conteneur, session) => {
    const peutModifier = Boolean(session); // RG07 : visiteur = lecture seule
    const aucuneCategorie = listerCategories().length === 0;

    conteneur.innerHTML = gabaritPage({ peutModifier, aucuneCategorie });

    const tbody = conteneur.querySelector("tbody");
    tbody.innerHTML = listerProduits().map((p) => ligneProduit(p, peutModifier)).join("");

    // Délégation d'événements : un seul écouteur pour toutes les lignes
    tbody.addEventListener("click", ({ target }) => {
        const bouton = target.closest("button[data-action]");
        if (!bouton) return;

        const { action, id } = bouton.dataset; // DESTRUCTURING du dataset
        if (action === "modifier") ouvrirFormulaire(Number(id));
        if (action === "supprimer") confirmerSuppression(Number(id));
    });
};

// js/ui/produitsView.js (suite) — soumission du formulaire (création ou modification)
//
form.addEventListener("submit", (event) => {
    event.preventDefault();

    const { id, nom, categorie, prix, stock, note } =
        Object.fromEntries(new FormData(form));

    // FormData renvoie TOUJOURS des chaînes : on convertit
    const produit = {
        nom: nom.trim(),
        categorie,
        prix: Number(prix),
        stock: Number(stock),
        note: Number(note)
    };

    const erreurs = validerProduit(produit);
    afficherErreurs(form, erreurs);
    if (Object.keys(erreurs).length > 0) return;

    try {
        if (id) modifierProduit(Number(id), produit); // champ caché rempli = modification
        else creerProduit(produit);

        toast(id ? "Produit modifié." : "Produit ajouté.");
        fermerModal();
        afficherProduits(document.querySelector("#app"), getSession());
    } catch ({ message }) {
        toast(message, "erreur");
    }
});
