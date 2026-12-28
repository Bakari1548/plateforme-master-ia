# Les moindres carrés

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Combien de solutions a un système dont les droites sont parallèles (semaine 4, cours 3) ?
2. Quelle équation donne la projection de $\vec{b}$ sur l'image de $A$ (cours 4) ?
3. Quelle mesure d'erreur donne beaucoup de poids aux grosses erreurs : la MAE ou la RMSE (cours 2) ?

## Objectifs du cours

- Comprendre pourquoi un nuage de points conduit à un système **sans solution**, et ce qu'on cherche à la place.
- Trouver la droite des **moindres carrés** avec les équations normales $A^TA\hat{x} = A^T\vec{y}$.
- Voir que cette droite est une **projection orthogonale**.
- Calculer votre première régression linéaire avec NumPy, et connaître ses limites.

## Pourquoi c'est utile en IA

Vous allez construire ici votre premier modèle d'apprentissage : la **régression linéaire**. Elle apprend, à partir d'exemples, une relation entre des caractéristiques (surface d'un logement, années d'expérience, dose d'engrais) et une valeur à prédire (prix, salaire, rendement). C'est le point de départ de presque tous les cours d'apprentissage automatique, et l'erreur qu'elle minimise, la somme des carrés des écarts, est celle de beaucoup de réseaux de neurones. Au bloc 2, vous l'entraînerez par descente de gradient et avec scikit-learn ; ici, vous verrez qu'elle n'est rien d'autre qu'une projection.

## Le problème : des points presque alignés

Une petite entreprise relève, pour quatre employés, les années d'expérience $x$ et le salaire mensuel $y$, en centaines de milliers de francs CFA :

| Expérience $x$ (années) | 1   | 2   | 3   | 4   |
| ----------------------- | --- | --- | --- | --- |
| Salaire $y$             | 2   | 3   | 5   | 6   |

On cherche une droite $y = c + m\,x$ qui résume cette relation, pour prédire le salaire d'un nouvel employé. Si la droite passait par les quatre points, on aurait :

$$
\begin{cases} c + 1\,m = 2 \\ c + 2\,m = 3 \\ c + 3\,m = 5 \\ c + 4\,m = 6 \end{cases}
\qquad\text{soit}\qquad
\underbrace{\begin{pmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \\ 1 & 4 \end{pmatrix}}_{A}
\begin{pmatrix} c \\ m \end{pmatrix}
=
\underbrace{\begin{pmatrix} 2 \\ 3 \\ 5 \\ 6 \end{pmatrix}}_{\vec{y}}
$$

Quatre équations, deux inconnues : les deux premières donnent $m = 1$ et $c = 1$, mais alors la troisième donnerait $4$ au lieu de $5$. **Le système n'a pas de solution**, comme presque toujours avec des données réelles : les points ne sont jamais parfaitement alignés.

## Ce qu'on cherche à la place : la plus petite erreur

Puisqu'aucune droite ne passe par tous les points, on cherche celle qui s'en approche le mieux. Pour une droite donnée, chaque point a un **résidu** : l'écart vertical entre la valeur observée et la valeur prédite, $y_i - (c + m\,x_i)$. La méthode des **moindres carrés** choisit la droite qui rend la somme des carrés des résidus la plus petite possible :

$$
\min_{c,\,m}\; \sum_i \big(y_i - (c + m\,x_i)\big)^2 \;=\; \min_{\vec{x}}\; \|\vec{y} - A\vec{x}\|^2
$$

Pourquoi des carrés ? Ils rendent toutes les erreurs positives, pénalisent les grosses erreurs, et surtout, ils conduisent à une solution unique qu'on sait calculer exactement, comme on va le voir.

## La solution : une projection

Quand $\vec{x} = (c, m)$ varie, le vecteur des prédictions $A\vec{x}$ parcourt l'**image** de $A$ : un plan dans l'espace à 4 dimensions. Le vecteur $\vec{y}$ des salaires observés n'est pas dans ce plan, puisque le système n'a pas de solution. Minimiser $\|\vec{y} - A\vec{x}\|$, c'est chercher le point du plan **le plus proche** de $\vec{y}$ : c'est la projection orthogonale du cours 4. Le vecteur des résidus doit donc être perpendiculaire à toutes les colonnes de $A$, ce qui donne les **équations normales** :

$$
A^TA\,\hat{x} = A^T\vec{y}
$$

**Exemple résolu.** Avec nos quatre employés :

1. $A^TA = \begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}$ : le 4 compte les points, le 10 est la somme des $x$, le 30 la somme des $x^2$.
2. $A^T\vec{y} = \begin{pmatrix} 2 + 3 + 5 + 6 \\ 2 + 6 + 15 + 24 \end{pmatrix} = \begin{pmatrix} 16 \\ 47 \end{pmatrix}$ : la somme des $y$ et la somme des $x\,y$.
3. On résout $4c + 10m = 16$ et $10c + 30m = 47$. Le déterminant vaut $4 \times 30 - 10 \times 10 = 20$, et l'on trouve $c = \dfrac{30 \times 16 - 10 \times 47}{20} = 0{,}5$ et $m = \dfrac{4 \times 47 - 10 \times 16}{20} = 1{,}4$.

La droite des moindres carrés est $y = 0{,}5 + 1{,}4\,x$ : chaque année d'expérience ajoute en moyenne 140 000 F au salaire.

![Les quatre points (1, 2), (2, 3), (3, 5) et (4, 6), la droite des moindres carrés y = 0,5 + 1,4x, et les résidus verticaux 0,1 ; −0,3 ; 0,3 et −0,1.](images/moindres-carres.svg 'La droite des moindres carrés rend la somme des carrés des résidus (les segments verticaux) la plus petite possible : ici 0,2.')

**Vérifions.** Les prédictions sont $1{,}9$ ; $3{,}3$ ; $4{,}7$ ; $6{,}1$, et les résidus $0{,}1$ ; $-0{,}3$ ; $0{,}3$ ; $-0{,}1$. Leur somme des carrés vaut $0{,}01 + 0{,}09 + 0{,}09 + 0{,}01 = 0{,}2$ : aucune autre droite ne fait mieux. Et le vecteur des résidus est bien perpendiculaire aux colonnes de $A$ : $0{,}1 - 0{,}3 + 0{,}3 - 0{,}1 = 0$ et $0{,}1 - 0{,}6 + 0{,}9 - 0{,}4 = 0$ ✓.

**Prédire.** Pour un employé de 5 ans d'expérience, le modèle prédit $0{,}5 + 1{,}4 \times 5 = 7{,}5$, soit 750 000 F.

> **À vous (1).** Trouvez la droite des moindres carrés pour les points $(0, 1)$, $(1, 3)$ et $(2, 4)$.

## Plus de caractéristiques, même formule

Pour prédire le prix d'un logement à partir de sa surface **et** de son nombre de pièces, on cherche $y = c + m_1 x_1 + m_2 x_2$. La matrice $A$ a alors trois colonnes : une colonne de 1 (pour $c$), la colonne des surfaces et celle des nombres de pièces. Les équations normales restent exactement les mêmes, $A^TA\hat{x} = A^T\vec{y}$ : on projette sur un sous-espace de dimension 3 au lieu de 2. C'est toute la force de l'écriture matricielle.

Une condition : $A^TA$ doit être inversible, c'est-à-dire que les colonnes de $A$ doivent être **libres**. Si une colonne est en double, comme un prix en euros et en francs CFA (semaine 3), la solution n'est plus unique et le calcul devient instable.

## Les limites des moindres carrés

Les carrés donnent beaucoup de poids aux grosses erreurs, comme la RMSE du cours 2. Une seule valeur aberrante peut donc tirer toute la droite. Si l'on remplaçait par erreur le dernier salaire, 6, par 12, la pente passerait de 1,4 à 3,2 : un seul point aurait plus que doublé la pente. Avant de faire confiance à une régression, on regarde donc toujours les données et les résidus. Et une droite ne convient que si la relation est à peu près linéaire.

> **À vous (2).** Dans l'exemple, que vaut la moyenne des résidus ? Est-ce un hasard ?

## En Python

```python
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 3.0, 5.0, 6.0])
A = np.column_stack([np.ones_like(x), x])   # colonne de 1, puis colonne des x

# 1. Les équations normales, telles quelles
print(np.linalg.solve(A.T @ A, A.T @ y))     # [0.5 1.4]

# 2. La fonction prévue pour cela, plus stable numériquement
coef, residus, rang, _ = np.linalg.lstsq(A, y, rcond=None)
print(coef, residus)                          # [0.5 1.4] [0.2]

# 3. Pour une droite, np.polyfit donne la pente d'abord
print(np.polyfit(x, y, 1))                    # [1.4 0.5]

print(coef @ [1, 5])                          # environ 7.5 : prédiction pour 5 ans
```

Les trois méthodes donnent la même droite. En pratique, on utilise `np.linalg.lstsq` (ou `LinearRegression` de scikit-learn, au bloc 2), qui évite de former $A^TA$ et reste précis même quand les colonnes sont presque liées.

## À retenir

- Avec des données réelles, $A\vec{x} = \vec{y}$ n'a presque jamais de solution : on minimise $\|\vec{y} - A\vec{x}\|^2$, la somme des carrés des résidus.
- La solution est la projection de $\vec{y}$ sur l'image de $A$ : $A^TA\hat{x} = A^T\vec{y}$, les équations normales.
- Pour une droite, $A$ a une colonne de 1 et une colonne de $x$. Avec plus de caractéristiques, on ajoute des colonnes.
- Les résidus sont orthogonaux aux colonnes de $A$, et leur moyenne est nulle.
- Les moindres carrés sont sensibles aux valeurs aberrantes : regardez les données.

## Réponses

**Questions de rappel.**

1. Aucune.
2. Les équations normales, $A^TA\hat{x} = A^T\vec{b}$, puis $\vec{p} = A\hat{x}$.
3. La RMSE.

**À vous (1).** $A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix}$, $A^TA = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}$ et $A^T\vec{y} = \begin{pmatrix} 8 \\ 11 \end{pmatrix}$. On résout $3c + 3m = 8$ et $3c + 5m = 11$ : en soustrayant, $2m = 3$, donc $m = 1{,}5$, puis $c = \tfrac{8 - 4{,}5}{3} = \tfrac{7}{6} \approx 1{,}17$. La droite est $y \approx 1{,}17 + 1{,}5\,x$.

**À vous (2).** $(0{,}1 - 0{,}3 + 0{,}3 - 0{,}1)/4 = 0$. Ce n'est pas un hasard : la première équation normale dit que les résidus sont orthogonaux à la colonne de 1, c'est-à-dire que leur somme est nulle. Dès que le modèle contient une constante $c$, la droite passe « au milieu » des points.
