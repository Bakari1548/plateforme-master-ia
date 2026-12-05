# Le tableau NumPy

Durée : 75 min

## Objectifs du cours

- Comprendre pourquoi on calcule par tableaux entiers plutôt qu'élément par élément.
- Créer un tableau, lire sa forme et agréger selon un axe.
- Sélectionner des éléments par indices, tranches et masques booléens.

## Pourquoi c'est utile en IA

Toutes les bibliothèques d'IA (scikit-learn, PyTorch, TensorFlow) parlent le langage de NumPy : un jeu de données y est un **tableau de nombres**, une ligne par exemple et une colonne par caractéristique. Et avant d'entraîner le moindre modèle, on passe beaucoup de temps à explorer et nettoyer les données avec pandas. Bien maîtriser ces deux outils, c'est gagner des heures sur chaque projet du parcours.

Vous savez déjà programmer en Python : cette semaine n'apprend pas le langage, elle apprend une **autre façon de calculer**, par tableaux entiers plutôt qu'élément par élément.

## Pourquoi NumPy ?

Une liste Python peut contenir n'importe quoi, ce qui la rend souple mais lente pour le calcul. Un tableau NumPy (`ndarray`) contient des valeurs **toutes du même type**, rangées côte à côte en mémoire : les opérations s'exécutent en C, sur tout le tableau d'un coup. C'est ce qu'on appelle la **vectorisation**.

```python
import numpy as np

valeurs = list(range(1_000_000))
tableau = np.arange(1_000_000)

# Avec une liste : une boucle (même cachée dans une compréhension)
carres_liste = [v * v for v in valeurs]

# Avec NumPy : une seule opération sur tout le tableau
carres_tableau = tableau * tableau
```

Sur une machine ordinaire, la version NumPy est **50 à 100 fois plus rapide**. Mesurez-le vous-même dans un notebook avec `%timeit`.

> **Règle d'or de la semaine.** Si vous écrivez une boucle `for` sur les éléments d'un tableau NumPy, il existe presque toujours une façon vectorisée de faire la même chose.

## Créer un tableau

```python
np.array([1.5, 2.0, 3.5])        # à partir d'une liste
np.zeros((2, 3))                 # 2 lignes, 3 colonnes, remplies de 0
np.ones(4)                       # [1. 1. 1. 1.]
np.arange(0, 10, 2)              # [0 2 4 6 8] (comme range)
np.linspace(0, 1, 5)             # 5 valeurs régulières de 0 à 1 : [0. 0.25 0.5 0.75 1.]
rng = np.random.default_rng(42)  # générateur aléatoire, graine 42 pour des résultats reproductibles
rng.normal(size=(3, 2))          # 3 × 2 valeurs tirées au hasard
```

## Forme, dimensions, type

Trois attributs décrivent un tableau :

| Attribut | Signification                    | Exemple pour `np.zeros((2, 3))` |
| -------- | -------------------------------- | ------------------------------- |
| `shape`  | nombre d'éléments sur chaque axe | `(2, 3)`                        |
| `ndim`   | nombre d'axes (de dimensions)    | `2`                             |
| `dtype`  | type des éléments                | `float64`                       |

`reshape` change la forme sans changer les données, à condition de garder le même nombre d'éléments :

```python
a = np.arange(6)       # [0 1 2 3 4 5], forme (6,)
a.reshape(2, 3)        # [[0 1 2]
                       #  [3 4 5]]  forme (2, 3)
a.reshape(3, -1)       # -1 : « calcule cette dimension pour moi » → forme (3, 2)
```

## Les axes : la notion qui piège tout le monde

Dans un tableau à deux dimensions, l'**axe 0** parcourt les **lignes** (on descend), l'**axe 1** parcourt les **colonnes** (on va vers la droite). Une agrégation selon un axe **fait disparaître cet axe** :

```python
notes = np.array([[12, 15, 9],
                  [14, 11, 16]])   # 2 élèves (lignes), 3 matières (colonnes)

notes.mean()          # 12.83… : moyenne de tout le tableau
notes.mean(axis=0)    # [13. 13. 12.5] : moyenne par matière (on écrase les lignes)
notes.mean(axis=1)    # [12. 13.67] : moyenne par élève (on écrase les colonnes)
```

![Tableau des notes de 2 élèves dans 3 matières. Une flèche vers le bas donne les moyennes par matière (13, 13, 12,5) ; une flèche vers la droite donne les moyennes par élève (12 et 13,67).](images/axes.svg 'axis=0 : on descend les lignes, une valeur par colonne. axis=1 : on parcourt les colonnes, une valeur par ligne.')

**Astuce mnémotechnique.** `axis=0` répond à la question « pour chaque colonne ? », `axis=1` à « pour chaque ligne ? ». En IA, les lignes sont les exemples : `X.mean(axis=0)` donne la moyenne de chaque caractéristique.

## Indices et tranches

```python
m = np.arange(12).reshape(3, 4)
# [[ 0  1  2  3]
#  [ 4  5  6  7]
#  [ 8  9 10 11]]

m[1, 2]       # 6 : ligne 1, colonne 2 (on compte à partir de 0)
m[0]          # [0 1 2 3] : la première ligne
m[:, 1]       # [1 5 9] : la colonne 1 (« : » veut dire « tout »)
m[1:, :2]     # [[4 5] [8 9]] : lignes 1 et suivantes, deux premières colonnes
```

## Masques booléens

Une comparaison sur un tableau donne un tableau de `True` et `False`, qu'on peut utiliser pour **filtrer** :

```python
temperatures = np.array([31, 27, 35, 22, 38])
chaud = temperatures > 30          # [ True False  True False  True]
temperatures[chaud]                # [31 35 38]
chaud.sum()                        # 3 : True compte pour 1
temperatures[temperatures < 25] = 25   # remplace les valeurs sous 25 par 25
```

On combine les conditions avec `&` (et), `|` (ou), `~` (non), **et des parenthèses** : `(t > 25) & (t < 35)`.

## Vue ou copie ?

Une tranche (`m[0]`, `m[:, 1]`) est une **vue** : elle partage les données du tableau d'origine. La modifier modifie l'original.

```python
ligne = m[0]
ligne[0] = 100
print(m[0, 0])   # 100 : l'original a changé !
ligne = m[0].copy()   # une vraie copie, indépendante
```

Un filtrage par masque (`t[t > 30]`), lui, renvoie toujours une copie.

## À retenir

- NumPy calcule sur des tableaux entiers (vectorisation) : pas de boucle sur les éléments.
- `shape` décrit la forme ; `axis=0` agrège « pour chaque colonne », `axis=1` « pour chaque ligne ».
- Un masque booléen filtre un tableau ; on combine les conditions avec `&`, `|`, `~` et des parenthèses.
- Une tranche est une vue (elle partage les données) ; un masque booléen renvoie une copie.
