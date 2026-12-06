// ====== Réglages du jeu ======
// URL du script Google Apps Script qui enregistre les participations dans le Google Sheet
// (voir apps-script/Code.gs et le README).
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzAo5FP3vZUDiQjEasDorlvv1_vITYyaujwYKuyQMAAzztOCOxNi2dRPH3kgstRnWEW/exec";
// Fin des participations (heure de Paris). À garder identique au règlement et à Code.gs.
const CLOTURE = new Date("2027-01-30T23:59:59+01:00");

const formulaire = document.getElementById("formulaire");
const bouton = document.getElementById("bouton");
const messageErreur = document.getElementById("message-erreur");

function afficher(id) {
  document.getElementById("ecran-formulaire").style.display = "none";
  document.getElementById(id).style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

if (new Date() > CLOTURE) afficher("ecran-termine");

// ====== Validation ======
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TEL_OK = /^(?:(?:\+|00)\d{2,3}|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;

function marquer(element, ok) {
  const bloc = element.closest(".champ, .groupe, .coche");
  bloc.classList.toggle("erreur", !ok);
  if (element.tagName === "INPUT" && element.type !== "radio" && element.type !== "checkbox") {
    element.classList.toggle("invalide", !ok);
    element.setAttribute("aria-invalid", String(!ok));
  }
  return ok;
}

function valider() {
  const f = formulaire.elements;
  const resultats = [
    marquer(f.prenom, f.prenom.value.trim() !== ""),
    marquer(f.nom, f.nom.value.trim() !== ""),
    marquer(f.email, EMAIL_OK.test(f.email.value.trim())),
    marquer(f.telephone, f.telephone.value.trim() === "" || TEL_OK.test(f.telephone.value.trim())),
    marquer(f.team[0], !!formulaire.querySelector("input[name=team]:checked")),
    marquer(f.saveur[0], !!formulaire.querySelector("input[name=saveur]:checked")),
    marquer(f.reglement, f.reglement.checked),
  ];
  const premierEnErreur = formulaire.querySelector(".erreur");
  if (premierEnErreur) premierEnErreur.scrollIntoView({ behavior: "smooth", block: "center" });
  return resultats.every(Boolean);
}

// Efface l'erreur d'un champ dès qu'il est corrigé
formulaire.addEventListener("input", (e) => {
  const bloc = e.target.closest(".erreur");
  if (bloc) { bloc.classList.remove("erreur"); e.target.classList.remove("invalide"); }
});
formulaire.addEventListener("change", (e) => {
  const bloc = e.target.closest(".erreur");
  if (bloc) bloc.classList.remove("erreur");
});

// ====== Envoi ======
function erreur(texte) {
  messageErreur.textContent = texte;
  messageErreur.style.display = "block";
  bouton.disabled = false;
  bouton.textContent = "Je participe !";
}

formulaire.addEventListener("submit", async (e) => {
  e.preventDefault();
  messageErreur.style.display = "none";
  if (!valider()) return;

  if (new Date() > CLOTURE) { afficher("ecran-termine"); return; }

  // Robot qui a rempli le champ piège : on fait semblant que tout va bien
  if (formulaire.elements.site.value) { afficher("ecran-merci"); return; }

  bouton.disabled = true;
  bouton.textContent = "Envoi…";

  const donnees = new URLSearchParams();
  const f = formulaire.elements;
  donnees.set("prenom", f.prenom.value.trim());
  donnees.set("nom", f.nom.value.trim());
  donnees.set("email", f.email.value.trim().toLowerCase());
  donnees.set("telephone", f.telephone.value.trim());
  donnees.set("team", formulaire.querySelector("input[name=team]:checked").value);
  donnees.set("saveur", formulaire.querySelector("input[name=saveur]:checked").value);
  donnees.set("reglement", "Oui");
  donnees.set("newsletter", f.newsletter.checked ? "Oui" : "Non");
  donnees.set("source", new URLSearchParams(location.search).get("src") || "flyer");

  let statut = "ok";
  try {
    // Requête « simple » : Apps Script renvoie une réponse JSON lisible (CORS autorisé)
    const reponse = await fetch(SCRIPT_URL, { method: "POST", body: donnees });
    const json = await reponse.json().catch(() => ({ status: "ok" }));
    statut = json.status || "ok";
  } catch (err) {
    // Réponse illisible (ancien script, réseau capricieux) : on renvoie sans lire la réponse.
    // Le script ignore les doublons, donc pas de risque de double participation.
    try {
      await fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", body: donnees });
    } catch (err2) {
      erreur("Oups, la connexion a échoué. Vérifie ton réseau et réessaie.");
      return;
    }
  }

  if (statut === "duplicate") { afficher("ecran-deja"); return; }
  if (statut === "closed") { afficher("ecran-termine"); return; }
  if (statut === "error") { erreur("Une erreur est survenue, merci de réessayer dans un instant."); return; }

  document.getElementById("merci-prenom").textContent = f.prenom.value.trim() + " !";
  afficher("ecran-merci");
});
