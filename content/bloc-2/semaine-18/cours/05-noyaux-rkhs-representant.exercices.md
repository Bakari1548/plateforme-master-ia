## Exercice 1 — Une fonction dans un RKHS (guidé)

On prend le noyau gaussien $K(x, z) = e^{-0{,}5(x - z)^2}$ sur la droite, et la fonction $f = K(0, \cdot) - K(1, \cdot)$, différence de deux bosses centrées en 0 et en 1.

1. Calculez $f(0)$, $f(1)$ et $f(3)$, en utilisant $K(0, 1) \approx 0{,}607$, $K(0, 3) \approx 0{,}011$ et $K(1, 3) \approx 0{,}135$.
2. Vérifiez $f(3)$ avec la propriété reproduisante : $f(3) = \langle f, K(3, \cdot)\rangle$.
3. Calculez $\|f\|^2_{\mathcal{H}_K} = \vec{\alpha}^T\mathbf{K}\,\vec{\alpha}$ avec $\vec{\alpha} = (1, -1)$.
4. Que deviendrait cette norme si les deux bosses étaient centrées en 0 et en 0,1 ? Et en 0 et en 10 ? Interprétez.

### Correction

1. $f(0) = 1 - 0{,}607 = 0{,}393$ ; $f(1) = 0{,}607 - 1 = -0{,}393$ ; $f(3) = 0{,}011 - 0{,}135 = -0{,}124$.
2. $\langle K(0, \cdot) - K(1, \cdot), K(3, \cdot)\rangle = K(0, 3) - K(1, 3)$ par définition du produit scalaire : on retrouve $-0{,}124$.
3. $\vec{\alpha}^T\mathbf{K}\vec{\alpha} = K(0, 0) - 2K(0, 1) + K(1, 1) = 1 - 1{,}214 + 1 = 0{,}786$.
4. En 0 et 0,1 : $K = e^{-0{,}005} \approx 0{,}995$, norme $2 - 1{,}99 = 0{,}01$ : les deux bosses se compensent presque, la fonction est presque nulle et de très petite norme. En 0 et 10 : $K \approx 0$, norme $\approx 2$ : deux bosses séparées, de signes opposés. La norme mesure « combien » la fonction varie : une fonction qui monte et descend sur de courtes distances avec de grands coefficients aurait une grande norme.

## Exercice 2 — Noyau ou pas noyau ? (à compléter)

1. Complétez le code pour calculer la plus petite valeur propre de la matrice de Gram de six fonctions candidates, sur 30 points tirés entre 0 et 3 :

```python
import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(0, 3, 30)
candidats = {
    "gaussien": lambda a, b: np.exp(-0.5 * (a - b) ** 2),
    "polynomial": lambda a, b: (a * b + 1) ** 2,
    "min": lambda a, b: np.minimum(a, b),
    "moins distance au carré": lambda a, b: -(a - b) ** 2,
    "tanh": lambda a, b: np.tanh(2 * a * b - 1),
    "cos": lambda a, b: np.cos(a - b),
}
for nom, k in candidats.items():
    K = k(x[:, None], x[None, :])
    print(nom, round(np.linalg.eigvalsh(...).min(), 4))
```

2. Quels candidats échouent au test ? Une valeur propre minimale positive sur 30 points prouve-t-elle qu'une fonction est un noyau ?
3. Montrez que $\cos(a - b)$ est un noyau en écrivant un plongement $\varphi$ explicite.

### Correction

1. `np.linalg.eigvalsh(K)`.

| Candidat                | Plus petite valeur propre |
| ----------------------- | ------------------------- |
| gaussien                | 0,0000 (à l'arrondi près) |
| polynomial              | 0,0000                    |
| min                     | 0,0002                    |
| moins distance au carré | $-63{,}4$                 |
| tanh                    | $-6{,}1$                  |
| cos                     | 0,0000                    |

2. « Moins distance au carré » et « tanh » ont des valeurs propres franchement négatives : ce ne sont pas des noyaux. Pour les autres, le test ne prouve rien : un noyau doit donner une matrice semi-définie positive pour **tous** les ensembles de points, et l'on n'en a testé qu'un. Il faut une démonstration (pour $\min(a, b)$ sur $[0, +\infty[$, c'est le noyau du mouvement brownien). Les valeurs propres « nulles » des noyaux gaussien et polynomial sont dues aux arrondis : leurs matrices sont très proches d'être singulières.
3. $\cos(a - b) = \cos a\cos b + \sin a\sin b = \varphi(a) \cdot \varphi(b)$ avec $\varphi(a) = (\cos a, \sin a)$. C'est un noyau de rang 2, ce qui explique les 28 valeurs propres nulles.

## Exercice 3 — Ridge à noyau ou Ridge linéaire ? (libre)

Sur le jeu de données du diabète (semaine 16 ; 442 patients, 10 variables, 25 % de test, `random_state=0`) :

1. Réglez par validation croisée à 5 plis une régression ridge à noyau gaussien standardisée, avec $\lambda \in \{0{,}01 ;\ 0{,}1 ;\ 1 ;\ 10\}$ et $\gamma \in \{0{,}001 ;\ 0{,}01 ;\ 0{,}03 ;\ 0{,}1\}$.
2. Réglez de même une régression Ridge linéaire standardisée, avec $\lambda \in \{0{,}1 ;\ 1 ;\ 10 ;\ 100\}$.
3. Comparez les $R^2$ de validation croisée et de test. Le noyau vaut-il la peine ici ?

### Correction

```python
from sklearn.datasets import load_diabetes
from sklearn.kernel_ridge import KernelRidge
from sklearn.linear_model import Ridge
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_diabetes(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0)

noyau = GridSearchCV(make_pipeline(StandardScaler(), KernelRidge(kernel="rbf")),
                     {"kernelridge__alpha": [0.01, 0.1, 1, 10], "kernelridge__gamma": [0.001, 0.01, 0.03, 0.1]},
                     cv=5).fit(X_tr, y_tr)
lineaire = GridSearchCV(make_pipeline(StandardScaler(), Ridge()), {"ridge__alpha": [0.1, 1, 10, 100]}, cv=5).fit(X_tr, y_tr)
print(noyau.best_params_, round(noyau.best_score_, 3), round(noyau.score(X_te, y_te), 3))
print(lineaire.best_params_, round(lineaire.best_score_, 3), round(lineaire.score(X_te, y_te), 3))
```

1. Le noyau retient $\lambda = 0{,}1$ et $\gamma = 0{,}01$ : $R^2$ de validation croisée 0,532, de test 0,343.
2. Ridge retient $\lambda = 10$ : 0,516 en validation croisée, 0,358 sur le test.
3. Les deux modèles sont équivalents : les écarts sont du même ordre que le bruit de l'estimation. Le $\gamma$ choisi est petit, donc les bosses sont très larges et la fonction presque linéaire. Sur ces données, la relation est presque linéaire, et un noyau n'apporte rien, sauf du calcul et des réglages en plus. Comme pour les SVM du cours 4 : on commence linéaire.
