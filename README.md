# Atlas civique — Comprendre l'Europe fédérale

Guide indépendant, pédagogique et sourcé en français pour comprendre ce qu'est une Europe fédérale, ce qui l'est déjà dans l'Union européenne, ce qui relève des propositions politiques et ce qui fait débat.

> Ce site n'a aucun lien avec les institutions de l'Union européenne ni avec le Conseil de l'Europe. Données et sources vérifiées au **22 décembre 2026**.

## Principes éditoriaux

- **Neutralité** : présenter les faits, les arguments pour, les arguments contre et les alternatives (Europe des nations, confédération renforcée, fédéralisme pragmatique à plusieurs vitesses).
- **Traçabilité épistémique** : chaque affirmation et chaque fiche FAQ est étiquetée `Fait établi`, `Proposition` ou `Débat`.
- **Langage clair** : phrases courtes, définitions accessibles, zéro jargon non expliqué.
- **Respect de la vie privée** : zéro cookie, zéro traceur, polices auto-hébergées (`@fontsource-variable`), recherche 100 % locale sans clé d'API.

## Stack technique

- **Astro 5** (génération statique, `lang="fr"`, sitemap, collections typées Zod)
- **Tailwind CSS v4** (tokens CSS « Atlas civique »)
- **D3.js** (visualisations interactives avec équivalents textuels `<table>` accessibles)
- **MiniSearch** (recherche instantanée floue et synonymes sur `faq.json`)
- **Pagefind** (recherche plein texte statique en français sur toutes les pages)

## Commandes

```bash
npm install      # Installer les dépendances
npm run dev      # Serveur local (http://localhost:4321)
npm run build    # Compilation Astro + indexation Pagefind (--force-language fr)
npm run preview  # Prévisualiser dist/ avec Pagefind actif
```

## Organisation du projet

```text
src/
  content/
    faits/*.json          # Base de faits vérifiés (un fichier par fait)
    faq/*.md              # 52 fiches FAQ (une URL dédiée par question)
  data/
    competences.ts        # Matrice 18 domaines × 4 niveaux (UE 2026 / modèle fédéral)
    budgets.ts            # Données budgétaires comparées (RNB / PIB)
    timeline.ts           # Frise historique 1941–2026
    federations.ts        # Comparaison avec 6 fédérations
    myths.ts              # Idées reçues vérifiées
    searchSynonyms.ts     # Synonymes français pour MiniSearch
  components/
    viz/                  # Composants D3 accessibles (tableaux HTML inclus)
  layouts/
    BaseLayout.astro
  pages/                  # Pages éditoriales, FAQ dynamique, Sources, Mentions, Confidentialité
```

## Mettre à jour les faits et la FAQ

1. Ajouter ou éditer un fichier JSON dans `src/content/faits/` (mettre à jour `verifie_le`).
2. Ajouter ou éditer une fiche Markdown dans `src/content/faq/`.
3. Exécuter `npm run build` pour revalider les schémas Zod et régénérer l'index MiniSearch + Pagefind.

## Licences

- **Code source** : licence MIT (`LICENSE-CODE`).
- **Contenus éditoriaux** : licence CC BY-SA 4.0 (`LICENSE-CONTENT`).
