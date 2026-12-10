# Gradient stochastique et mini-lots

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Combien d'opérations coûte le calcul du gradient $\dfrac{2}{n}X^\top(Xw - y)$ pour $n$ exemples et $d$ variables, à peu près ?
2. Quel est l'écart-type de la moyenne de $B$ valeurs indépendantes d'écart-type $\sigma$ (semaine 10) ?
3. Que se passe-t-il quand le taux d'apprentissage est trop grand (cours 2) ?

## Objectifs du cours

- Comprendre pourquoi la descente de gradient complète est trop coûteuse pour de grands jeux de données.
- Définir le **gradient stochastique** et la descente par **mini-lots**, les notions d'**époque** et de **taille de lot**.
- Relier le **bruit** du gradient à la taille du lot.
- Comprendre pourquoi on fait **décroître** le taux d'apprentissage au cours de l'entraînement.

## Pourquoi c'est utile en IA

Les jeux de données modernes contiennent des millions d'images ou des milliards de mots. Calculer le gradient exact demanderait de parcourir **toutes** les données à chaque petit pas : un seul pas prendrait des heures. Tous les réseaux de neurones sont donc entraînés avec des gradients **estimés** sur de petits paquets d'exemples, les mini-lots. Les paramètres `batch_size`, `epochs` et `learning_rate` que vous réglerez dans PyTorch ou Keras viennent directement de ce cours.

## Le coût du gradient complet

La perte d'un modèle est une **moyenne** sur les $n$ exemples :

$$
L(w) = \frac{1}{n}\sum_{i=1}^{n} \ell_i(w)
$$

où $\ell_i$ est la perte sur l'exemple $i$. Son gradient est aussi une moyenne : $\nabla L(w) = \dfrac{1}{n}\sum_i \nabla \ell_i(w)$. Pour faire **un** pas de descente, il faut donc calculer $n$ gradients. Avec un million d'exemples, c'est un million de calculs pour un seul pas, alors que les premiers pas ne demandent pas une direction très précise : il suffit d'aller à peu près vers le bas.

## L'idée : estimer le gradient sur un échantillon

Le gradient complet est une moyenne sur la population des exemples. Comme à la semaine 10, on peut l'**estimer** par la moyenne sur un échantillon tiré au hasard.

- **Gradient stochastique** (en anglais _stochastic gradient descent_, SGD) : on estime le gradient sur **un seul** exemple tiré au hasard, et l'on fait un pas.
- **Mini-lots** : on l'estime sur un petit lot de $B$ exemples (typiquement 32, 64, 256) :

$$
w_{t+1} = w_t - \eta \cdot \frac{1}{B}\sum_{i \in \text{lot}} \nabla \ell_i(w_t)
$$

Chaque gradient de mini-lot est une estimation **sans biais** du vrai gradient : en moyenne, il pointe dans la bonne direction. Mais il est **bruité** : d'un lot à l'autre, la direction varie.

En pratique, on mélange les données, on les découpe en lots successifs, et l'on fait un pas par lot. Un passage complet sur les données s'appelle une **époque**. Avec $n = 100\,000$ et $B = 32$, une époque compte $\dfrac{100\,000}{32} \approx 3\,125$ pas, contre **un seul** pas pour la descente complète.

> **À vous (1).** Un jeu de 60 000 images est entraîné avec des lots de 128, pendant 10 époques. Combien de pas de gradient sont effectués ?

## Beaucoup de pas approximatifs valent mieux que peu de pas exacts

Expérience : une régression linéaire à 5 variables, sur $n = 100\,000$ exemples, dont la perte minimale vaut 1,001.

| Méthode                            | Données parcourues | Nombre de pas | Perte finale |
| ---------------------------------- | ------------------ | ------------- | ------------ |
| Descente complète ($\eta = 0{,}1$) | 10 époques         | 10            | 1,221        |
| Mini-lots de 32 ($\eta = 0{,}05$)  | 1 époque           | 3 125         | 1,009        |

Pour **dix fois moins** de calcul, les mini-lots arrivent bien plus près du minimum. Les données contiennent beaucoup de redondance : 32 exemples suffisent pour avoir une bonne idée de la direction à suivre.

![À gauche, sur des lignes de niveau elliptiques, deux trajectoires vers le minimum : celle de la descente complète, lisse et régulière, et celle des mini-lots, qui avance en zigzaguant de façon irrégulière autour de la direction moyenne. À droite, la perte en fonction des exemples parcourus : la courbe des mini-lots descend beaucoup plus vite mais de façon bruitée, celle de la descente complète descend lentement par paliers.](images/sgd-trajectoires.svg 'Les mini-lots avancent de façon bruitée, mais font beaucoup plus de pas pour le même calcul : ils atteignent le minimum bien plus vite.')

## La taille du lot et le bruit

Le gradient d'un mini-lot est une moyenne de $B$ gradients individuels. D'après la semaine 10, son écart au vrai gradient diminue comme $\dfrac{1}{\sqrt{B}}$. Dans l'expérience précédente, au point de départ, l'erreur typique sur le gradient vaut 24,5 pour $B = 1$, 4,2 pour $B = 32$, 1,5 pour $B = 256$ et 0,7 pour $B = 1\,024$.

Le choix de $B$ est un compromis :

- **Petit lot** : beaucoup de pas par époque, mais très bruités. Le bruit peut même aider à sortir des points cols et des minimums locaux peu profonds (cours 1).
- **Grand lot** : des gradients précis, et un calcul efficace sur carte graphique, qui traite des centaines d'exemples en parallèle presque aussi vite qu'un seul. Mais moins de pas par époque.

En pratique, on choisit la plus grande taille de lot qui tient dans la mémoire de la carte graphique, souvent entre 32 et 512, et l'on ajuste le taux d'apprentissage en conséquence : un lot plus grand supporte un taux plus grand.

## Pourquoi faire décroître le taux d'apprentissage

Avec un taux constant, le gradient stochastique ne s'arrête jamais exactement au minimum : près du fond, le vrai gradient devient petit, mais le bruit, lui, reste. Les paramètres « tremblent » autour du minimum, dans une zone dont la taille est proportionnelle à $\eta$.

La solution est de **faire décroître** le taux au fil de l'entraînement :

- au début, un grand taux pour avancer vite ;
- à la fin, un petit taux pour se poser au fond.

Les **calendriers** usuels : diviser le taux par 10 à certaines époques (paliers), le faire décroître en cosinus de sa valeur initiale jusqu'à presque 0, ou le réduire automatiquement quand la perte de validation stagne. On ajoute souvent une courte phase de **montée progressive** (_warm-up_) au tout début, quand les poids aléatoires produisent des gradients instables.

> **À vous (2).** Pendant l'entraînement d'un réseau, la perte baisse vite, puis se met à osciller autour de 0,35 sans plus descendre. Que proposez-vous ?

## En Python

```python
import numpy as np

rng = np.random.default_rng(0)
n = 100_000
X = rng.normal(size=(n, 5))
y = X @ np.array([2.0, -1.0, 0.5, 3.0, -2.0]) + 1 + rng.normal(0, 1, n)
X = np.c_[X, np.ones(n)]                      # colonne de 1 pour le biais
perte = lambda w: np.mean((X @ w - y) ** 2)

# Descente de gradient complète : 10 époques = 10 étapes
w = np.zeros(6)
for _ in range(10):
    w -= 0.1 * 2 / n * X.T @ (X @ w - y)
print("complète, 10 époques :", round(perte(w), 3))          # 1.221

# Mini-lots de 32 : une seule époque = 3 125 étapes
r = np.random.default_rng(1)
w = np.zeros(6)
ordre = r.permutation(n)
for debut in range(0, n, 32):
    i = ordre[debut:debut + 32]
    w -= 0.05 * 2 / len(i) * X[i].T @ (X[i] @ w - y[i])
print("mini-lots de 32, 1 époque :", round(perte(w), 3))     # 1.009
print("optimum :", round(perte(np.linalg.lstsq(X, y, rcond=None)[0]), 3))   # 1.001
```

Dans scikit-learn, `SGDRegressor` et `SGDClassifier` appliquent ce principe ; dans PyTorch, c'est le `DataLoader` qui découpe les données en mini-lots mélangés à chaque époque.

## À retenir

- Le gradient complet coûte un passage sur toutes les données par pas ; c'est trop cher pour de grands jeux.
- Le gradient d'un mini-lot est une estimation sans biais, mais bruitée, du vrai gradient.
- Une époque est un passage complet sur les données ; elle contient $\dfrac{n}{B}$ pas.
- Le bruit diminue comme $\dfrac{1}{\sqrt{B}}$ ; le choix de $B$ est un compromis entre précision et nombre de pas.
- Avec un taux constant, on tremble autour du minimum : on fait décroître le taux au cours de l'entraînement.

## Réponses

**Questions de rappel.**

1. Environ $n \times d$ multiplications, pour calculer $Xw$ puis $X^\top(Xw - y)$.
2. $\dfrac{\sigma}{\sqrt{B}}$.
3. On saute par-dessus le minimum ; la perte oscille, puis explose.

**À vous (1).** $\dfrac{60\,000}{128} \approx 469$ pas par époque, soit environ 4 690 pas.

**À vous (2).** Le bruit du gradient empêche de descendre davantage : il faut réduire le taux d'apprentissage (par exemple le diviser par 10), ou augmenter la taille des lots.
