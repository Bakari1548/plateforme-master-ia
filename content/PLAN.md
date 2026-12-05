# Plan de référence et règles de rédaction

## Le plan

Le plan du parcours (7 blocs, 50 semaines, environ 213 cours) est défini dans
[`packages/shared/src/programme.ts`](../packages/shared/src/programme.ts). C'est la source unique :

- le site vitrine l'affiche (page « Programme ») ;
- chaque semaine rédigée ici doit en reprendre **le titre, le bloc et la liste des cours, dans l'ordre** : le test `contenu et plan de référence` de `apps/api/src/cli/bundle-content.test.ts` le vérifie à chaque `pnpm test`.

Pour changer le plan (ajouter un cours, renommer une semaine), on modifie d'abord `programme.ts`, puis le contenu.

## Rédiger un cours

Chaque cours traite une seule notion, pour un apprenant débutant en maths et à l'aise en Python :

1. `# Titre` (celui du plan), puis `Durée : N min`.
2. **Objectifs du cours** (2 ou 3), puis **Pourquoi c'est utile en IA** quand le lien n'est pas évident.
3. L'intuition, la définition, au moins **un exemple résolu** pas à pas.
4. Au moins **une illustration** quand la notion a une forme : une courbe, une aire, un schéma, des vecteurs.
5. Un court extrait de code Python qui vérifie ou applique la notion (tous les extraits sont exécutés avant publication).
6. **À retenir** : 3 à 5 points.

Exercices : 2 ou 3 par cours dans `NN-nom.exercices.md`, du plus guidé au plus libre, chacun avec sa correction détaillée. Tous les résultats numériques sont recalculés en Python.

## Illustrations

Les figures sont générées par [`illustrations/generer.py`](illustrations/generer.py) (matplotlib, SVG) dans le dossier `cours/images/` de chaque semaine, à partir des valeurs exactes du cours :

```bash
python3 content/illustrations/generer.py
```

Dans le cours, une illustration s'écrit avec un texte alternatif (obligatoire) et une légende :

```markdown
![Description de l'image pour les lecteurs d'écran](images/tangente.svg 'Légende affichée sous la figure')
```

`pnpm content:bundle` intègre l'image au fichier d'import (300 Ko au plus par image). Les figures s'affichent sur fond blanc, aussi en thème sombre.
