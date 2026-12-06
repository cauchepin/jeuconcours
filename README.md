# Jeu concours « Crée ton chocolat ! »

Page du jeu concours de **La Chocolaterie des Bauges**, ouverte en scannant le QR code de la plaquette.
Site statique (HTML/CSS/JS, sans outil de build), pensé pour le mobile.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Formulaire de participation, écrans « Merci », « Déjà inscrit » et « Jeu terminé » |
| `reglement.html` | Règlement du jeu et informations RGPD |
| `style.css` | Styles aux couleurs de la plaquette (orange `#D9600B`, crème, brun, montagnes) |
| `app.js` | Validation, envoi, réglages (URL du script, date de clôture) |
| `apps-script/Code.gs` | Script Google qui enregistre les participations dans un Google Sheet |
| `fonts/` | Polices Bebas Neue et Barlow Condensed (licence SIL OFL), hébergées ici pour ne rien charger depuis Google |

## Enregistrement des participations (Google Sheet)

Les participations arrivent dans un Google Sheet via un script Google Apps Script, comme dans la première version du formulaire.

1. Ouvrir le Google Sheet du jeu, puis **Extensions → Apps Script**.
2. Remplacer le contenu de `Code.gs` par celui de `apps-script/Code.gs`, puis enregistrer.
3. **Déployer → Gérer les déploiements → ✏️ Modifier → Version : Nouvelle version → Déployer**.
   L'URL reste la même, rien à changer dans `app.js`.
   (Pour un nouveau déploiement : type « Application Web », exécuter en tant que « Moi », accès « Tout le monde », puis coller l'URL dans `SCRIPT_URL` de `app.js`.)

Le script crée l'onglet **Participations** au premier envoi, refuse un deuxième envoi avec le même email
et refuse les envois après la date de clôture.

**Tirage au sort :** dans l'éditeur Apps Script, choisir la fonction `tirerAuSort` puis **Exécuter**.
Le gagnant et les 3 lots de consolation s'affichent dans un onglet **Tirage**.

## Dates

Fin des participations : **30 janvier 2027 à 23 h 59**, tirage le **31 janvier 2027**.
Pour les changer, modifier `CLOTURE` dans `app.js` **et** dans `apps-script/Code.gs`, ainsi que les dates dans `index.html` et `reglement.html`.

## Suivre la provenance

Ajouter `?src=...` à l'URL du QR code (ex. `?src=flyer-marche-noel`) pour savoir d'où viennent les participants (colonne « Source »).

## Mise en ligne

Avec GitHub Pages : **Settings → Pages → Deploy from a branch → `main` / root**. Le QR code doit pointer vers l'URL obtenue.
