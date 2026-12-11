## Exercice 1 — Des matrices de noyau à la main (guidé)

On considère trois points : $\vec{a} = (0, 0)$, $\vec{b} = (1, 0)$ et $\vec{c} = (0, 2)$.

1. Calculez la matrice $3 \times 3$ du noyau gaussien $K(\vec{x}, \vec{z}) = e^{-\|\vec{x} - \vec{z}\|^2}$ ($\gamma = 1$).
2. Calculez la matrice du noyau polynomial $K(\vec{x}, \vec{z}) = (\vec{x} \cdot \vec{z} + 1)^2$.
3. Quelles propriétés partagent ces deux matrices ? Que représente la diagonale de la matrice gaussienne ?
4. Parmi $\vec{b}$ et $\vec{c}$, quel point le noyau gaussien juge-t-il le plus « ressemblant » à $\vec{a}$ ?

### Correction

1. $\|\vec{a} - \vec{b}\|^2 = 1$, $\|\vec{a} - \vec{c}\|^2 = 4$, $\|\vec{b} - \vec{c}\|^2 = 5$.

$$K_{\text{RBF}} = \begin{pmatrix} 1 & 0{,}368 & 0{,}018 \\ 0{,}368 & 1 & 0{,}007 \\ 0{,}018 & 0{,}007 & 1 \end{pmatrix}$$

2. Les produits scalaires valent $\vec{a} \cdot \vec{a} = \vec{a} \cdot \vec{b} = \vec{a} \cdot \vec{c} = \vec{b} \cdot \vec{c} = 0$, $\vec{b} \cdot \vec{b} = 1$ et $\vec{c} \cdot \vec{c} = 4$.

$$K_{\text{poly}} = \begin{pmatrix} 1 & 1 & 1 \\ 1 & 4 & 1 \\ 1 & 1 & 25 \end{pmatrix}$$

3. Elles sont symétriques ($K(\vec{x}, \vec{z}) = K(\vec{z}, \vec{x})$) et, comme toute matrice de produits scalaires (une matrice de Gram, semaine 6), semi-définies positives. La diagonale gaussienne vaut toujours 1 : un point se ressemble parfaitement à lui-même.
4. $\vec{b}$ : $K(\vec{a}, \vec{b}) \approx 0{,}368$, contre 0,018 pour $\vec{c}$, deux fois plus loin. Le noyau gaussien décroît très vite avec la distance.

## Exercice 2 — Le problème du XOR (à compléter)

Dans le « XOR », la classe vaut 1 quand $x_1$ et $x_2$ ont le même signe : les quatre quarts du plan alternent, et aucune droite ne sépare les classes.

1. Complétez le code pour comparer plusieurs noyaux :

```python
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, size=(200, 2))
y = (X[:, 0] * X[:, 1] > 0).astype(int)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

for svm in [SVC(kernel="linear"), SVC(kernel="poly", degree=..., coef0=1), SVC(kernel="rbf")]:
    svm.fit(X_tr, y_tr)
    print(svm.kernel, round(svm.score(X_te, y_te), 3), svm.n_support_.sum())
```

2. Pourquoi le noyau polynomial de degré 2 suffit-il ? Quelle coordonnée de $\varphi$ fait le travail ?
3. Vérifiez votre réponse : ajoutez à `X` la seule colonne qui convient et entraînez une SVM **linéaire**.

### Correction

1. `degree=2`.

| Noyau                 | Exactitude de test | Vecteurs de support (sur 140) |
| --------------------- | ------------------ | ----------------------------- |
| Linéaire              | 0,733              | 124                           |
| Polynomial de degré 2 | 0,950              | 49                            |
| Gaussien              | 0,950              | 58                            |

2. La classe dépend du signe du produit $x_1 x_2$. Or $\varphi$ contient la coordonnée $\sqrt{2}\,x_1 x_2$ : dans l'espace transformé, l'hyperplan « cette coordonnée vaut 0 » sépare les classes.
3. Avec `X_produit = np.c_[X, X[:, 0] * X[:, 1]]` (même découpage), une SVM linéaire obtient aussi 0,950. Le noyau polynomial fait la même chose, sans qu'on ait à deviner quelle combinaison ajouter. Les erreurs restantes sont des points tout près des axes, où le produit est presque nul.

## Exercice 3 — Refaire la prédiction d'une SVM à noyau (libre)

Après l'entraînement, une `SVC` stocke ses vecteurs de support (`support_vectors_`), les coefficients $\alpha_i y_i$ (`dual_coef_`) et l'ordonnée à l'origine (`intercept_`).

1. Entraînez `SVC(C=1, gamma=1)` sur les demi-lunes du cours (400 points, `noise=0.3`, même découpage).
2. Recalculez à la main, avec NumPy, la fonction de décision $f(\vec{x}) = \sum_i \alpha_i y_i K(\vec{x}_i, \vec{x}) + b$ pour les cinq premiers points du test, et comparez avec `decision_function`.
3. Combien de vecteurs de support y a-t-il ? Quelle est la plus grande valeur de $|\alpha_i y_i|$, et pourquoi ?

### Correction

```python
import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

X, y = make_moons(n_samples=400, noise=0.3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
svm = SVC(C=1, gamma=1).fit(X_tr, y_tr)

distances = ((X_te[:5, None, :] - svm.support_vectors_[None, :, :]) ** 2).sum(axis=2)
K = np.exp(-1 * distances)                                   # noyau gaussien, gamma = 1
f = K @ svm.dual_coef_[0] + svm.intercept_[0]
print(np.round(f, 3))                                        # [-1.651  1.232 -1.298  1.451  0.061]
print(np.round(svm.decision_function(X_te[:5]), 3))          # identique
print(svm.dual_coef_.shape, np.abs(svm.dual_coef_).max())    # (1, 91) 1.0
```

2. Les deux calculs coïncident : la prédiction n'est qu'une somme pondérée de ressemblances aux 91 vecteurs de support. Le cinquième point, de score 0,061, est presque sur la frontière.
3. Il y a 91 vecteurs de support. Les coefficients $\alpha_i$ sont compris entre 0 et $C$ ; ils valent exactement $C = 1$ pour les points dans la bande ou mal classés. La plus grande valeur absolue est donc 1. Les points sur le bord exact de la bande ont un $\alpha_i$ strictement entre 0 et $C$ ; tous les autres points, hors de la bande, ont $\alpha_i = 0$ et disparaissent de la somme.
