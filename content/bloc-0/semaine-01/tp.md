## TP — Mettre en place votre environnement et votre dépôt

**Objectif :** avoir, à la fin de la semaine, un environnement Python qui fonctionne et un dépôt GitHub prêt à accueillir tout votre travail du parcours.

### Étapes

1. Ouvrez un notebook dans Google Colab (ou installez l'environnement local décrit dans le cours 1).
2. Créez un dépôt GitHub `parcours-master-ia-travaux` avec un dossier par bloc : `bloc-0/`, `bloc-1/`, etc.
3. Dans un notebook `bloc-0/semaine-01.ipynb`, écrivez une fonction `produit_matriciel(A, B)` **sans NumPy** (avec des listes Python, en suivant la règle du cours 5), puis comparez son résultat avec `A @ B` de NumPy sur trois exemples.
4. Toujours sans boucle Python, simulez 100 000 lancers de deux dés avec NumPy. Comparez la fréquence de « la somme vaut 7 » à la probabilité calculée au cours 7, puis donnez la moyenne, la médiane et l'écart-type des sommes obtenues (cours 8).
5. Ajoutez une cellule Markdown qui résume votre résultat au test de diagnostic : vos domaines « maîtrisés », « à revoir » et « à apprendre ».
6. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Votre fonction donne le même résultat que NumPy sur les trois exemples.
- Elle refuse proprement deux matrices de dimensions incompatibles (par exemple en levant une `ValueError`).
- La fréquence simulée de « somme égale à 7 » est proche de $\dfrac{1}{6} \approx 0{,}167$, et la moyenne des sommes proche de 7.
- Votre dépôt contient le notebook et votre plan de révision.
