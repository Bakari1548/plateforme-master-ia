# Calcul vectorisé et broadcasting

Durée : 60 min

## Objectifs du cours

- Appliquer des opérations et des fonctions à des tableaux entiers.
- Prévoir la forme du résultat quand deux tableaux de formes différentes se rencontrent.

## Calculer élément par élément

Les opérations arithmétiques (`+`, `-`, `*`, `/`, `**`) et les fonctions mathématiques de NumPy (`np.sqrt`, `np.exp`, `np.log`, `np.abs`…) s'appliquent **élément par élément** :

```python
x = np.array([1.0, 4.0, 9.0])
np.sqrt(x)      # [1. 2. 3.]
x * 2 + 1       # [ 3.  9. 19.]
x * x           # [ 1. 16. 81.] : produit élément par élément, PAS un produit matriciel
```

Les agrégations résument un tableau : `sum`, `mean`, `std` (écart-type, une mesure de dispersion vue au cours 8 de la semaine 1), `min`, `max`, `argmax` (la **position** du maximum).

```python
ventes = np.array([120, 340, 95, 410])
ventes.argmax()   # 3 : c'est la 4e valeur qui est la plus grande
```

## Le broadcasting

Que se passe-t-il quand on additionne deux tableaux de formes différentes ? NumPy **étire** virtuellement le plus petit pour qu'il corresponde au plus grand, sans copier les données. C'est le broadcasting.

```python
x = np.array([[1, 2, 3],
              [4, 5, 6]])     # forme (2, 3)
x + 10                        # le nombre 10 est étiré à toute la grille
x + np.array([100, 200, 300]) # la ligne (3,) est répétée sur chaque ligne
# [[101 202 303]
#  [104 205 306]]
```

![Un tableau 2 × 3 plus la ligne (100, 200, 300), recopiée en pointillés sur la deuxième ligne, donne le tableau (101, 202, 303 ; 104, 205, 306).](images/broadcasting.svg 'La ligne de forme (3,) est étirée sur les deux lignes, sans copie réelle des données.')

**La règle.** On compare les formes **en partant de la droite**. Deux dimensions sont compatibles si elles sont **égales** ou si l'une des deux vaut **1** (ou est absente). Sinon, NumPy lève une erreur.

| Forme A  | Forme B  | Résultat   | Pourquoi                             |
| -------- | -------- | ---------- | ------------------------------------ |
| `(2, 3)` | `(3,)`   | `(2, 3)`   | 3 = 3, et B n'a pas de 1re dimension |
| `(2, 3)` | `(2, 1)` | `(2, 3)`   | 3 contre 1 : la colonne est étirée   |
| `(2, 3)` | `(2,)`   | **erreur** | à droite, 3 contre 2 : incompatible  |

**Exemple résolu : centrer des données.** En IA, on soustrait souvent à chaque colonne sa moyenne, pour que chaque caractéristique soit centrée autour de 0.

```python
X = np.array([[170, 65],
              [180, 80],
              [160, 50]])      # 3 personnes : taille (cm), poids (kg)
moyennes = X.mean(axis=0)      # [170. 65.], forme (2,)
X_centre = X - moyennes        # (3, 2) - (2,) → broadcasting sur chaque ligne
# [[  0.   0.]
#  [ 10.  15.]
#  [-10. -15.]]
```

Une ligne, aucune boucle, et le code marche aussi bien pour 3 lignes que pour 3 millions.

## À retenir

- Les opérations `+ - * / **` et les fonctions `np.sqrt`, `np.exp`… s'appliquent élément par élément.
- `sum`, `mean`, `std`, `min`, `max` résument un tableau ; `argmax` donne la position du maximum.
- Broadcasting : on compare les formes en partant de la droite ; deux dimensions sont compatibles si elles sont égales ou si l'une vaut 1.
- Centrer ou standardiser des données tient en une ligne : `(X - X.mean(axis=0)) / X.std(axis=0)`.
