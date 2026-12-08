console.log("GestiShop est lancé !");

import { initialiserDonnees } from "./services/seed.js";

initialiserDonnees();

import { nextId, slugify } from "./utils/helpers.js";
console.log(nextId([]), slugify("Téléphonie mobile"));