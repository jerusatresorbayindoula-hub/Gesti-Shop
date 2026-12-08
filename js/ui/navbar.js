// Barre de navigation

// js/ui/navbar.js
import { escapeHtml } from "../utils/helpers.js";

const LIENS = [
  { href: "#/produits", label: "Produits", roles: ["visiteur", "user", "admin"] },
  { href: "#/categories", label: "Catégories", roles: ["visiteur", "user", "admin"] },
  { href: "#/utilisateurs", label: "Utilisateurs", roles: ["admin"] },
];

export const renderNavbar = (session) => {
  const role = session?.role ?? "visiteur";

  document.querySelector("#nav-liens").innerHTML = LIENS
    .filter(({ roles }) => roles.includes(role))
    .map(({ href, label }) => {
      const actif = location.hash === href ? "nav__lien--actif" : "";
      return `<a class="nav__lien ${actif}" href="${href}">${label}</a>`;
    })
    .join("");

  document.querySelector("#nav-compte").innerHTML = session
    ? `<span class="avatar">${escapeHtml(session.prenom[0] + session.nom[0])}</span>
       <span>${escapeHtml(session.prenom)} · ${role === "admin" ? "Admin" : "Utilisateur"}</span>
       <button class="btn btn--ghost" id="btn-deconnexion">Déconnexion</button>`
    : `<a class="btn btn--ghost" href="#/connexion">Se connecter</a>
       <a class="btn btn--primary" href="#/inscription">Créer un compte</a>`;
};
