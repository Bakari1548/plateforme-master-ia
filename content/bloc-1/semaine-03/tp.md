## TP — Une petite boîte à outils pour les vecteurs

**Objectif :** écrire en NumPy les outils de la semaine (tracer, tester l'indépendance, changer de coordonnées) et voir de vos yeux ce qu'est un espace engendré.

### Étapes

1. Créez un notebook `bloc-1/semaine-03.ipynb` dans votre dépôt.
2. Écrivez une fonction `tracer_vecteurs(vecteurs, couleurs=None)` qui dessine des vecteurs du plan sous forme de flèches partant de l'origine, avec la même échelle sur les deux axes et une grille (cours 1). Utilisez-la pour représenter $\vec{u} = (2, 1)$, $\vec{v} = (1, 3)$, $\vec{u} + \vec{v}$, $2\vec{u}$ et $-\vec{v}$.
3. Écrivez une fonction `est_libre(vecteurs)` qui renvoie `True` si la famille est libre, à l'aide du rang (cours 3). Testez-la sur toutes les familles des exercices du cours 3.
4. Écrivez une fonction `coordonnees(w, base)` qui renvoie les coordonnées de `w` dans `base` (cours 4). Elle doit lever une `ValueError` avec un message clair si `base` n'est pas une base : nombre de vecteurs différent de la dimension, ou famille liée. Testez-la sur les exercices du cours 4.
5. Pour deux vecteurs $\vec{u}$ et $\vec{v}$ du plan, tirez 2 000 couples de coefficients $(a, b)$ au hasard entre −2 et 2 et dessinez les points $a\vec{u} + b\vec{v}$ (cours 2). Faites-le pour une famille libre, puis pour une famille liée, côte à côte.
6. Dans une cellule Markdown, expliquez en trois ou quatre phrases ce que montrent les deux nuages de points, en utilisant les mots « espace engendré », « libre » et « dimension ».
7. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Les flèches sont à la bonne longueur et les angles ne sont pas déformés.
- `est_libre` et `coordonnees` donnent les mêmes résultats que les corrections du cours ; `coordonnees` refuse proprement une famille qui n'est pas une base.
- Le nuage de la famille libre couvre une zone du plan, celui de la famille liée reste sur une droite, et votre explication relie ce constat à la dimension de l'espace engendré (2 dans un cas, 1 dans l'autre).
