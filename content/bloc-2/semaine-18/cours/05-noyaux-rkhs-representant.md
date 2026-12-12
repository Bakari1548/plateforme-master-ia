# Noyaux, RKHS et théorème du représentant

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une matrice symétrique semi-définie positive, et que peut-on dire de ses valeurs propres (semaine 6) ?
2. Pourquoi le dual des SVM ne fait-il intervenir les données qu'à travers des produits scalaires (semaine 13, cours 6) ?
3. Que vaut la solution de la régression Ridge, $\hat{\vec{w}}$, en fonction de $X$, $\vec{y}$ et $\lambda$ (semaine 16) ?

## Objectifs du cours

- Savoir quand une fonction $K(\vec{x}, \vec{z})$ est un **noyau** : symétrique et **défini positif**.
- Construire de nouveaux noyaux à partir d'anciens.
- Comprendre l'**espace de Hilbert à noyau reproduisant** (RKHS) associé à un noyau, et ce que mesure la norme d'une fonction dans cet espace.
- Énoncer et utiliser le **théorème du représentant**, et en déduire la **régression ridge à noyau**.

## Pourquoi c'est utile en IA

Le cours 4 a montré l'astuce du noyau sur les SVM. Mais quelles fonctions $K$ a-t-on le droit d'utiliser ? Et pourquoi un problème posé dans un espace de dimension infinie se résout-il avec seulement $n$ inconnues, une par exemple ? Ce cours répond avec deux outils que tous les masters en apprentissage enseignent : les espaces de Hilbert à noyau reproduisant et le théorème du représentant. Ils transforment n'importe quelle méthode linéaire régularisée (Ridge, régression logistique, ACP, SVM) en méthode non linéaire. On les retrouve dans les processus gaussiens, très utilisés pour optimiser des hyperparamètres ou modéliser des phénomènes physiques, et dans l'analyse théorique des réseaux de neurones très larges (le « noyau tangent neuronal »).

## Qu'est-ce qu'un noyau ?

Une fonction $K(\vec{x}, \vec{z})$ est un **noyau défini positif** si elle est symétrique ($K(\vec{x}, \vec{z}) = K(\vec{z}, \vec{x})$) et si, pour **tous** points $\vec{x}_1, \dots, \vec{x}_n$, la **matrice de Gram** $\mathbf{K}$, de terme $\mathbf{K}_{ij} = K(\vec{x}_i, \vec{x}_j)$, est semi-définie positive : $\vec{c}^{\,T}\mathbf{K}\,\vec{c} \geq 0$ pour tout vecteur $\vec{c}$, autrement dit toutes ses valeurs propres sont positives ou nulles.

Le théorème fondamental (Aronszajn, Moore, Mercer) : **$K$ est un noyau défini positif si et seulement s'il existe un plongement $\varphi$ dans un espace muni d'un produit scalaire tel que $K(\vec{x}, \vec{z}) = \varphi(\vec{x}) \cdot \varphi(\vec{z})$.** C'est exactement ce dont l'astuce du noyau a besoin.

**Exemple.** Pour les points 0, 1 et 3 de la droite, le noyau gaussien avec $\gamma = 0{,}5$ donne la matrice de Gram

$$\mathbf{K} = \begin{pmatrix} 1 & 0{,}607 & 0{,}011 \\ 0{,}607 & 1 & 0{,}135 \\ 0{,}011 & 0{,}135 & 1 \end{pmatrix}$$

de valeurs propres 0,381, 0,995 et 1,624, toutes positives. À l'inverse, $K(x, z) = -(x - z)^2$ n'est pas un noyau : pour les points 0, 1, 2, sa matrice a une valeur propre de $-4{,}45$. Le noyau « sigmoïde » $\tanh(a\,\vec{x} \cdot \vec{z} + b)$, proposé par scikit-learn, n'est pas défini positif en général : pour $a = 2$, $b = -1$ et les mêmes points, deux valeurs propres sont négatives.

**Fabriquer des noyaux.** Si $K_1$ et $K_2$ sont des noyaux, alors sont aussi des noyaux :

- $K_1 + K_2$ et $c\,K_1$ pour $c > 0$ ;
- $K_1 \times K_2$ ;
- $f(\vec{x})\,K_1(\vec{x}, \vec{z})\,f(\vec{z})$ pour toute fonction $f$ ;
- $\exp(K_1)$, et plus généralement toute série entière à coefficients positifs de $K_1$.

Ainsi, $(\vec{x} \cdot \vec{z} + 1)^d$ est un noyau (produit de noyaux), et le noyau gaussien aussi : $e^{-\gamma\|\vec{x} - \vec{z}\|^2} = e^{-\gamma\|\vec{x}\|^2}\, e^{2\gamma\,\vec{x} \cdot \vec{z}}\, e^{-\gamma\|\vec{z}\|^2}$. On peut ainsi concevoir des noyaux pour des textes, des graphes ou des séquences d'ADN, pourvu qu'ils restent définis positifs.

> **À vous (1).** Vérifiez que $K(x, z) = xz$ sur la droite est un noyau : écrivez sa matrice de Gram pour des points $x_1, \dots, x_n$ et calculez $\vec{c}^{\,T}\mathbf{K}\,\vec{c}$.

## L'espace de Hilbert à noyau reproduisant

À un noyau $K$, on associe un espace de **fonctions** : toutes les combinaisons

$$f(\cdot) = \sum_i \alpha_i\, K(\vec{x}_i, \cdot)$$

(et leurs limites). Chaque $K(\vec{x}_i, \cdot)$ est une « bosse » centrée sur $\vec{x}_i$ pour le noyau gaussien. On munit cet espace du produit scalaire défini par

$$\langle K(\vec{x}, \cdot), K(\vec{z}, \cdot) \rangle = K(\vec{x}, \vec{z})$$

On obtient un espace de Hilbert, le **RKHS** de $K$ (_reproducing kernel Hilbert space_), noté $\mathcal{H}_K$. Son nom vient de la **propriété reproduisante** : pour toute fonction $f$ de l'espace,

$$f(\vec{x}) = \langle f, K(\vec{x}, \cdot) \rangle$$

Évaluer une fonction en un point revient à faire un produit scalaire avec la bosse centrée en ce point. Pour $f = \sum_i \alpha_i K(\vec{x}_i, \cdot)$, la norme vaut

$$\|f\|^2_{\mathcal{H}_K} = \sum_{i, j}\alpha_i\alpha_j K(\vec{x}_i, \vec{x}_j) = \vec{\alpha}^T\mathbf{K}\,\vec{\alpha}$$

Cette norme mesure la **complexité** de la fonction : pour le noyau gaussien, une fonction qui oscille beaucoup a une grande norme, une fonction lisse une petite. Pénaliser $\|f\|^2_{\mathcal{H}_K}$, c'est demander une fonction lisse : c'est la version fonctionnelle de la pénalité Ridge $\|\vec{w}\|^2$. Et pour le noyau linéaire $K(\vec{x}, \vec{z}) = \vec{x} \cdot \vec{z}$, le RKHS est exactement l'ensemble des fonctions linéaires $f(\vec{x}) = \vec{w} \cdot \vec{x}$, avec $\|f\| = \|\vec{w}\|$.

## Le théorème du représentant

On cherche une fonction $f$ du RKHS qui minimise une perte sur les données plus une pénalité :

$$\min_{f \in \mathcal{H}_K} \ \sum_{i=1}^{n} L\big(y_i, f(\vec{x}_i)\big) + \lambda\,\|f\|^2_{\mathcal{H}_K}$$

L'espace est de dimension infinie pour le noyau gaussien. Pourtant, le **théorème du représentant** (Kimeldorf et Wahba, 1971 ; Schölkopf, Herbrich et Smola, 2001) affirme que la solution s'écrit toujours

$$f^*(\cdot) = \sum_{i=1}^{n} \alpha_i\, K(\vec{x}_i, \cdot)$$

**une combinaison des bosses centrées sur les seuls exemples d'entraînement.**

L'idée de la preuve tient en deux lignes. Décomposons $f = f_\parallel + f_\perp$, où $f_\parallel$ est dans l'espace engendré par les $K(\vec{x}_i, \cdot)$ et $f_\perp$ lui est orthogonale. Par la propriété reproduisante, $f(\vec{x}_i) = \langle f_\parallel + f_\perp, K(\vec{x}_i, \cdot)\rangle = f_\parallel(\vec{x}_i)$ : la partie orthogonale ne change aucune prédiction sur les données, donc ne change pas la perte. Mais elle augmente la norme, $\|f\|^2 = \|f_\parallel\|^2 + \|f_\perp\|^2$. À l'optimum, $f_\perp = 0$.

Conséquence : un problème en dimension infinie devient un problème à $n$ inconnues, les $\alpha_i$. C'est le fondement de toutes les méthodes à noyaux, y compris les SVM, dont le vecteur $\vec{w} = \sum_i \alpha_i y_i\, \varphi(\vec{x}_i)$ est un cas particulier.

## La régression ridge à noyau

Avec la perte quadratique, $\sum_i (y_i - f(\vec{x}_i))^2 + \lambda\|f\|^2$, on remplace $f$ par $\sum_j \alpha_j K(\vec{x}_j, \cdot)$ : les prédictions sur l'entraînement valent $\mathbf{K}\vec{\alpha}$, et l'on minimise

$$\|\vec{y} - \mathbf{K}\vec{\alpha}\|^2 + \lambda\,\vec{\alpha}^T\mathbf{K}\,\vec{\alpha}$$

En annulant le gradient, on obtient une solution explicite, la cousine de la formule de Ridge :

$$\vec{\alpha} = (\mathbf{K} + \lambda I)^{-1}\vec{y}, \qquad f(\vec{x}) = \sum_i \alpha_i K(\vec{x}_i, \vec{x})$$

**Exemple.** On tire 300 points $y = \sin(x) + $ un bruit d'écart-type 0,3, pour $x$ entre 0 et 6 (210 pour l'entraînement). Avec le noyau gaussien, $\gamma = 1$ et $\lambda = 0{,}1$, la régression ridge à noyau obtient une RMSE de test de **0,323**, proche de l'erreur irréductible 0,3. On retrouvera ces données en semaine 19 : le meilleur arbre de décision n'y fera que 0,353, et le gradient boosting 0,335. Le calcul à la main donne exactement les prédictions de `KernelRidge` de scikit-learn. La norme de la fonction obtenue vaut $\vec{\alpha}^T\mathbf{K}\vec{\alpha} \approx 3{,}0$.

| $\lambda$ \ $\gamma$ | 0,1   | 1     | 30    |
| -------------------- | ----- | ----- | ----- |
| 0,0001               | 0,325 | 0,330 | 0,380 |
| 0,1                  | 0,324 | 0,323 | 0,345 |
| 10                   | 0,420 | 0,339 | 0,467 |

Un $\gamma$ trop grand et un $\lambda$ trop petit donnent une fonction qui suit le bruit ; un $\lambda$ trop grand l'écrase vers 0. Comme pour les SVM, on règle $\lambda$ et $\gamma$ par validation croisée.

![À gauche, les points bruités autour d'une sinusoïde et trois régressions ridge à noyau gaussien : avec un lambda trop grand, une courbe aplatie ; avec les bons réglages, une courbe lisse qui suit la sinusoïde ; avec un gamma trop grand et un lambda minuscule, une courbe qui zigzague entre les points. À droite, une régression ridge à noyau apprise sur 12 exemples seulement : les 12 bosses gaussiennes centrées sur ces exemples, pondérées par leurs coefficients alpha, certaines positives et d'autres négatives, et leur somme, une courbe lisse qui passe près des points.](images/ridge-noyau.svg 'La prédiction est une somme de bosses centrées sur les exemples d’entraînement, comme le dit le théorème du représentant ; lambda et gamma règlent sa régularité.')

**Le prix à payer.** Il faut former et inverser une matrice $n \times n$ : un coût de l'ordre de $n^3$ en calcul et $n^2$ en mémoire. Au-delà de quelques dizaines de milliers d'exemples, on approche le noyau (méthode de Nyström, caractéristiques aléatoires de Fourier) ou l'on passe à d'autres modèles.

> **À vous (2).** Que devient $\vec{\alpha} = (\mathbf{K} + \lambda I)^{-1}\vec{y}$ quand $\lambda \to 0$ ? Quel risque cela fait-il courir ?

## En Python

```python
import numpy as np
from sklearn.kernel_ridge import KernelRidge
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 6, 300))
y = np.sin(x) + 0.3 * rng.normal(size=300)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

def noyau_gaussien(A, B, gamma):
    return np.exp(-gamma * ((A[:, None, :] - B[None, :, :]) ** 2).sum(axis=2))

gamma, lam = 1.0, 0.1
K = noyau_gaussien(X_tr, X_tr, gamma)
alpha = np.linalg.solve(K + lam * np.eye(len(K)), y_tr)        # théorème du représentant
prediction = noyau_gaussien(X_te, X_tr, gamma) @ alpha
print(round(np.sqrt(np.mean((prediction - y_te) ** 2)), 3))     # 0.323

modele = KernelRidge(kernel="rbf", gamma=gamma, alpha=lam).fit(X_tr, y_tr)
print(np.allclose(modele.predict(X_te), prediction))            # True
print(np.linalg.eigvalsh(K).min() > -1e-10)                     # True : matrice de Gram semi-définie positive
```

## À retenir

- Un noyau est une fonction symétrique dont toutes les matrices de Gram sont semi-définies positives ; c'est exactement un produit scalaire après un plongement.
- Sommes, produits, multiples positifs et exponentielles de noyaux sont des noyaux.
- Le RKHS d'un noyau est un espace de fonctions $\sum_i \alpha_i K(\vec{x}_i, \cdot)$ ; propriété reproduisante : $f(\vec{x}) = \langle f, K(\vec{x}, \cdot)\rangle$ ; sa norme mesure la complexité.
- Théorème du représentant : la solution d'un problème « perte + $\lambda\|f\|^2$ » est une combinaison des $K(\vec{x}_i, \cdot)$ sur les exemples d'entraînement.
- Régression ridge à noyau : $\vec{\alpha} = (\mathbf{K} + \lambda I)^{-1}\vec{y}$, au prix d'un calcul en $n^3$.

## Réponses

**Questions de rappel.**

1. Une matrice symétrique $S$ telle que $\vec{c}^{\,T}S\vec{c} \geq 0$ pour tout $\vec{c}$ ; ses valeurs propres sont toutes positives ou nulles.
2. Parce qu'en minimisant le lagrangien sur $\vec{w}$, on trouve $\vec{w} = \sum_i \alpha_i y_i \vec{x}_i$ ; en remplaçant, seuls les produits $\vec{x}_i \cdot \vec{x}_j$ restent.
3. $\hat{\vec{w}} = (X^TX + \lambda I)^{-1}X^T\vec{y}$.

**À vous (1).** $\mathbf{K}_{ij} = x_ix_j$, donc $\vec{c}^{\,T}\mathbf{K}\,\vec{c} = \sum_{i, j}c_ic_jx_ix_j = \left(\sum_i c_ix_i\right)^2 \geq 0$ ✓. Le plongement est simplement $\varphi(x) = x$.

**À vous (2).** $\vec{\alpha} \to \mathbf{K}^{-1}\vec{y}$ (si $\mathbf{K}$ est inversible) : la fonction passe exactement par tous les points d'entraînement, $\mathbf{K}\vec{\alpha} = \vec{y}$. Elle interpole le bruit et surapprend ; numériquement, $\mathbf{K}$ est souvent presque singulière, et l'inversion devient instable.
