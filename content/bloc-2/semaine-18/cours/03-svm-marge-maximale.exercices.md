## Exercice 1 — Lire une SVM (guidé)

Une SVM linéaire a appris $\vec{w} = (2, -1)$ et $b = -1$. On examine six points d'entraînement :

| Point       | A      | B      | C      | D      | E      | F           |
| ----------- | ------ | ------ | ------ | ------ | ------ | ----------- |
| Coordonnées | (1, 0) | (0, 0) | (2, 1) | (0, 2) | (1, 1) | (0,5 ; 0,5) |
| Classe $y$  | $+1$   | $-1$   | $+1$   | $-1$   | $+1$   | $+1$        |

1. Calculez le score $\vec{w} \cdot \vec{x} + b$ et la marge signée $m = y(\vec{w} \cdot \vec{x} + b)$ de chaque point.
2. Quels points sont mal classés ? Lesquels sont dans la bande ou sur son bord ?
3. Calculez la perte charnière de chaque point, et la largeur de la marge.
4. Quels points sont des vecteurs de support ?

### Correction

1. Scores : A $= 1$, B $= -1$, C $= 2$, D $= -3$, E $= 0$, F $= -0{,}5$. Marges signées : A $= 1$, B $= 1$, C $= 2$, D $= 3$, E $= 0$, F $= -0{,}5$.
2. F est mal classé ($m < 0$). E est exactement sur la frontière. A et B sont sur le bord de la bande ($m = 1$). C et D sont en dehors.
3. Pertes charnières $\max(0, 1 - m)$ : A, B, C, D : 0 ; E : 1 ; F : 1,5. Largeur de la marge : $\dfrac{2}{\|\vec{w}\|} = \dfrac{2}{\sqrt{5}} \approx 0{,}894$.
4. A, B, E et F : les points sur le bord, dans la bande ou du mauvais côté. C et D n'influencent pas la solution.

## Exercice 2 — Le rôle de C (à compléter)

1. Complétez le code pour mesurer, sur les 80 points du cours, le nombre de vecteurs de support, la largeur de la marge et l'exactitude de validation croisée pour plusieurs valeurs de $C$ :

```python
import numpy as np
from sklearn.datasets import make_blobs
from sklearn.model_selection import cross_val_score
from sklearn.svm import SVC

X, y = make_blobs(n_samples=80, centers=[[-1.5, -1], [1.5, 1]], cluster_std=1.0, random_state=3)
for C in [0.01, 0.1, 1, 100]:
    svm = SVC(kernel="linear", C=C).fit(X, y)
    largeur = 2 / np.linalg.norm(...)
    score = cross_val_score(SVC(kernel="linear", C=C), X, y, cv=5).mean()
    print(C, svm.n_support_.sum(), round(largeur, 2), round(score, 3))
```

2. Comment évoluent le nombre de vecteurs de support et la largeur de la marge quand $C$ augmente ? Expliquez.
3. Quelles valeurs de $C$ conviennent ? Pourquoi la plus petite est-elle moins bonne ?

### Correction

1. `np.linalg.norm(svm.coef_)`.

| $C$                 | 0,01  | 0,1   | 1     | 100   |
| ------------------- | ----- | ----- | ----- | ----- |
| Vecteurs de support | 45    | 20    | 11    | 7     |
| Largeur de la marge | 4,10  | 2,15  | 0,98  | 0,89  |
| Validation croisée  | 0,938 | 0,988 | 0,988 | 0,988 |

2. Quand $C$ augmente, chaque violation coûte plus cher : la marge se resserre pour en laisser le moins possible, et seuls les points tout près de la frontière restent dans la bande ou sur son bord. Avec $C = 0{,}01$, la marge est si large que plus de la moitié des points sont des vecteurs de support.
3. Toutes les valeurs de 0,1 à 100 donnent 98,8 %. Avec $C = 0{,}01$, la pénalité sur les violations est si faible que la frontière est mal placée (93,8 %) : le modèle sous-apprend. Entre plusieurs valeurs équivalentes, on préfère souvent la plus petite, la plus régularisée.

## Exercice 3 — Une SVM par descente de sous-gradient (libre)

La perte d'une SVM linéaire peut s'écrire $L(\vec{w}, b) = \dfrac{\lambda}{2}\|\vec{w}\|^2 + \dfrac{1}{n}\sum_i \max(0, 1 - y_i(\vec{w} \cdot \vec{x}_i + b))$. La perte charnière n'est pas dérivable en $m = 1$, mais on peut utiliser un **sous-gradient** : $-y_i \vec{x}_i$ pour les points tels que $m_i < 1$, et 0 sinon.

1. Écrivez le sous-gradient de $L$ par rapport à $\vec{w}$ et à $b$.
2. Programmez 2 000 pas de descente avec $\lambda = 0{,}01$ et un pas $\eta_t = \dfrac{0{,}1}{\sqrt{t}}$, sur les tumeurs du sein standardisées (classes codées $+1$ pour maligne, $-1$ pour bénigne, même découpage que le cours).
3. Mesurez l'exactitude sur le test et le nombre de points d'entraînement dans la bande ($m < 1$). Comparez avec `SVC(kernel="linear", C=0.1)`.

### Correction

1. $\nabla_{\vec{w}} L = \lambda \vec{w} - \dfrac{1}{n}\sum_{i : m_i < 1} y_i \vec{x}_i$ et $\dfrac{\partial L}{\partial b} = -\dfrac{1}{n}\sum_{i : m_i < 1} y_i$.

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

donnees = load_breast_cancer()
X, y = donnees.data, np.where(donnees.target == 0, 1, -1)       # +1 = maligne
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
normaliseur = StandardScaler().fit(X_tr)
X_tr, X_te = normaliseur.transform(X_tr), normaliseur.transform(X_te)

w, b, lam, n = np.zeros(X_tr.shape[1]), 0.0, 0.01, len(y_tr)
for t in range(1, 2001):
    eta = 0.1 / np.sqrt(t)
    actifs = y_tr * (X_tr @ w + b) < 1                          # points dans la bande ou mal classés
    w -= eta * (lam * w - (y_tr[actifs, None] * X_tr[actifs]).sum(axis=0) / n)
    b -= eta * (-y_tr[actifs].sum() / n)

print(round(np.mean(np.sign(X_te @ w + b) == y_te), 3))        # 0.986
print(int((y_tr * (X_tr @ w + b) < 1).sum()))                   # 50
```

3. La descente atteint 98,6 % sur le test, comme `SVC` avec $C = 0{,}1$, avec 50 points dans la bande (contre 49 vecteurs de support pour `SVC`). Les deux résolvent presque le même problème : $\lambda = 0{,}01$ avec une moyenne sur $n = 426$ points correspond à $C = \dfrac{1}{\lambda n} \approx 0{,}23$, du même ordre que 0,1. Les points hors de la bande ne contribuent jamais au gradient : c'est, dans l'algorithme même, la propriété des vecteurs de support.
