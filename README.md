# Robin du Parc — page personnelle

Page unique en HTML, CSS et JavaScript simples. Aucun build, aucun cookie, aucun traceur, aucune ressource tierce.

## Voir le site en local

```bash
cd ~/code/architecht25.github.io
python3 -m http.server 8765
```

Puis ouvrir <http://localhost:8765>. Un serveur est nécessaire : le contenu est chargé depuis `data/content.json`.

## Modifier le contenu

Tout le texte est dans `data/content.json`, sans toucher au HTML :

- `site` : e-mail (séparé en deux morceaux contre les robots), liens de profil, thèmes, photo.
- `fr` et `en` : textes, frise (`timeline`), cartes de projets (`projects`).
- Chaque étape ou projet a des `themes` (reno, patrimoine, tech, ecriture, repos).
- Statut d'un projet : `ongoing`, `upcoming` ou `done`.
- Le champ `confirm` affiche une pastille « À confirmer ». Supprime-le une fois l'information validée.

Garde le même nombre de rubriques en `fr` et en `en`.

### Ajouter le portrait

Dépose l'image dans `assets/` (par ex. `assets/portrait.jpg`, environ 400 × 500 px, moins de 100 Ko), puis ajoute dans `site` : `"photo": "assets/portrait.jpg"`.

## Republier (GitHub Pages)

```bash
git add -A
git commit -m "Mise à jour du contenu"
git push
```

GitHub Pages republie automatiquement la branche `main` en une minute environ.

## Structure

- `index.html` : squelette de la page
- `style.css` : styles (palette « Pierre & lin », mode sombre automatique)
- `app.js` : rendu, filtre, bascule FR/EN et thème
- `data/content.json` : contenu
- `assets/` : favicon et image de partage

## Point à connaître

LinkedIn et Facebook n'affichent pas les images de partage SVG. Pour un bel aperçu au partage, remplace `assets/og.svg` par un PNG de 1200 × 630 et mets à jour la balise `og:image` dans `index.html`.
