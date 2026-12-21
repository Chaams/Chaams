# Portfolio

Site portfolio d'une seule page, en HTML, CSS et JavaScript, sans framework ni étape de build.

## Personnaliser

Tout le contenu se trouve dans **`data.js`** : nom, rôle, statistiques, compétences, parcours, projets, formation et contact.
Remplacez chaque valeur entre crochets `[ ... ]`. Pour proposer un CV, déposez `cv.pdf` dans ce dossier et indiquez `cv: "cv.pdf"`.

## Fonctions

- Écran de chargement, badge « disponible », statistiques
- Bandeau défilant d'outils
- Barres de compétences animées et pastilles par catégorie
- Frise du parcours
- Projets filtrables par catégorie, avec liens GitHub et démo
- Thème clair ou sombre, mémorisé dans le navigateur
- Apparition des sections au défilement, mouvements réduits respectés
- Adapté au mobile

## Tester en local

```bash
cd portfolio && python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```
