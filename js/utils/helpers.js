// js/utils/helpers.js
// Prochain identifiant : SPREAD des ids dans Math.max
//
export const nextId = (liste) => Math.max(0, ...liste.map(({ id }) => id)) + 1;

// "Téléphonie mobile" -> "telephonie_mobile"
export const slugify = (texte) =>
    texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// Toute donnée saisie par un utilisateur est échappée avant innerHTML (anti-XSS)
export const escapeHtml = (texte) =>
    String(texte)
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

// Création d'élément : REST pour un nombre variable d'enfants
export const el = (tag, attributs = {}, ...enfants) => {
    const noeud = document.createElement(tag);
    Object.entries(attributs).forEach(([cle, valeur]) => noeud.setAttribute(cle, valeur));
    noeud.append(...enfants); // SPREAD
    return noeud;
};

export const formatPrix = (montant) => `${new Intl.NumberFormat("fr-FR").format(montant)} FCFA`;

export const toast = (message, type = "succes") => {
    const notif = el("div", { class: `toast toast--${type}`, role: "status" }, message);
    document.querySelector("#toasts").append(notif);
    setTimeout(() => notif.remove(), 3000);
};
