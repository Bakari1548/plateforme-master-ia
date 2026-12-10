# La simulation de Monte-Carlo

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est l'espérance d'une variable de Bernoulli de paramètre $p$ ? Et sa variance (cours 4) ?
2. Que devient la variance de la moyenne de $N$ variables indépendantes de même variance $\sigma^2$ (cours 4) ?
3. Quelle fonction NumPy tire des entiers au hasard (semaine 1, cours 7) ?

## Objectifs du cours

- Estimer une probabilité ou une espérance en **simulant** l'expérience un grand nombre de fois.
- Écrire une simulation **vectorisée** et **reproductible** avec NumPy.
- Donner la **précision** d'une estimation de Monte-Carlo, et savoir combien de tirages il faut.
- Utiliser la simulation pour vérifier un calcul, ou pour remplacer un calcul trop difficile.

## Pourquoi c'est utile en IA

C'est l'objectif de la semaine : vérifier ses calculs par simulation. Mais la méthode de Monte-Carlo va bien au-delà. Quand une probabilité ou une espérance est trop compliquée à calculer, on la simule : c'est ainsi qu'on évalue des stratégies en apprentissage par renforcement, qu'on estime l'incertitude d'un réseau avec le _dropout_ de Monte-Carlo, et qu'on calcule les lois a posteriori en apprentissage bayésien. La méthode porte le nom du casino de Monaco ; elle a été inventée dans les années 1940 pour des calculs de physique que personne ne savait faire à la main.

## Le principe

Une probabilité est la fréquence à laquelle un événement se produit quand on répète l'expérience très souvent. La méthode de **Monte-Carlo** retourne cette idée : pour **estimer** $P(A)$, on simule l'expérience $N$ fois et on calcule la fréquence de $A$. Pour estimer $E[X]$, on calcule la moyenne des $N$ valeurs simulées.

En quatre étapes :

1. **Modéliser** l'expérience avec des tirages au hasard (dés, nombres uniformes entre 0 et 1, lois du cours 3).
2. **Répéter** $N$ fois, avec NumPy, en tirant tout d'un coup dans un tableau plutôt qu'avec une boucle.
3. **Moyenner** : la fréquence ou la moyenne des $N$ résultats est l'estimation.
4. **Donner la précision** : une estimation sans marge d'erreur ne vaut pas grand-chose.

**La reproductibilité.** Un générateur créé avec `np.random.default_rng(0)` produit toujours la même suite de nombres : la même simulation donne le même résultat, ce qui permet de vérifier et de partager son travail. Changez le nombre (la **graine**) pour obtenir d'autres tirages.

## Premier exemple : estimer π avec des fléchettes

On lance des fléchettes au hasard dans un carré de côté 1. Le quart de disque de rayon 1, centré dans un coin, couvre une aire de $\dfrac{\pi}{4} \approx 0{,}785$ : une fléchette y tombe avec probabilité $\dfrac{\pi}{4}$. Une fléchette en $(x, y)$ est dans le quart de disque si $x^2 + y^2 \leq 1$.

```python
import numpy as np

rng = np.random.default_rng(0)
N = 1_000_000
points = rng.random((N, 2))                          # N fléchettes uniformes dans le carré
dedans = (points ** 2).sum(axis=1) <= 1
print(4 * dedans.mean())                             # ≈ 3.141
```

Avec 100 fléchettes, on obtient environ 2,9 ; avec 10 000, environ 3,15 ; avec un million, environ 3,141. L'estimation se rapproche de $\pi$, mais lentement.

## Quelle précision ?

La fréquence $\hat{p}$ est la moyenne de $N$ variables de Bernoulli indépendantes de paramètre $p$ (chaque fléchette tombe dedans ou non). D'après le cours 4, son espérance est $p$ et son écart-type :

$$
\sigma_{\hat{p}} = \sqrt{\frac{p(1 - p)}{N}}
$$

On ne connaît pas $p$, mais on peut le remplacer par l'estimation $\hat{p}$. En pratique, l'estimation tombe à moins de **deux écarts-types** de la vraie valeur dans environ 95 % des cas ; vous verrez pourquoi en semaine 10.

**La règle des $\sqrt{N}$.** L'erreur diminue comme $\dfrac{1}{\sqrt{N}}$. Pour gagner un chiffre exact (diviser l'erreur par 10), il faut **cent fois** plus de tirages. Pour $\pi$, l'écart-type vaut $4\sqrt{\dfrac{0{,}785 \times 0{,}215}{N}} \approx \dfrac{1{,}64}{\sqrt{N}}$ : environ $0{,}016$ pour $N = 10\,000$, et $0{,}0016$ pour un million.

![L'estimation de π par Monte-Carlo en fonction du nombre de fléchettes N, de 10 à un million, en échelle logarithmique. La courbe oscille fortement au début puis se stabilise autour de la droite horizontale π. Une bande grisée, de largeur deux écarts-types de part et d'autre de π, se resserre comme 1 sur racine de N ; la courbe y reste la plupart du temps, et n'en sort que de peu.](images/convergence-pi.svg 'L’estimation se resserre autour de π, mais lentement : la bande d’erreur se divise par 10 quand N est multiplié par 100.')

Cette lenteur est le prix de la méthode. Son grand avantage : la vitesse en $\dfrac{1}{\sqrt{N}}$ ne dépend ni de la complexité du problème ni du nombre de dimensions, là où les méthodes de calcul classiques s'effondrent quand les dimensions augmentent.

> **À vous (1).** Combien de fléchettes faut-il pour que deux écarts-types de l'estimation de $\pi$ valent au plus $0{,}001$ ?

## Vérifier un calcul : le problème des anniversaires

Dans un groupe de 23 personnes, quelle est la probabilité que deux d'entre elles aient le même anniversaire ? L'intuition répond « faible » ; le calcul exact donne $1 - \dfrac{365 \times 364 \times \cdots \times 343}{365^{23}} \approx 0{,}507$. Plus d'une chance sur deux ! Quand un résultat surprend, la simulation est le meilleur moyen de s'en convaincre :

```python
groupes = rng.integers(0, 365, size=(100_000, 23))   # 100 000 groupes de 23 dates
triees = np.sort(groupes, axis=1)
doublon = (np.diff(triees, axis=1) == 0).any(axis=1) # deux dates égales sont voisines une fois triées
print(doublon.mean())                                # ≈ 0.505
```

Avec $N = 100\,000$, l'écart-type est $\sqrt{0{,}5 \times 0{,}5 / 100\,000} \approx 0{,}0016$ : l'estimation est compatible avec $0{,}507$.

## Remplacer un calcul difficile : la collection complète

Combien de lancers de dé faut-il, en moyenne, pour avoir vu les six faces au moins une fois ? On peut le calculer (la réponse est $6\left(1 + \dfrac{1}{2} + \cdots + \dfrac{1}{6}\right) = 14{,}7$), mais ce n'est pas évident. La simulation, elle, est directe : on lance le dé jusqu'à avoir tout vu, et on recommence.

```python
lancers = rng.integers(1, 7, size=(100_000, 100))     # 100 lancers par expérience suffisent presque toujours
premiere = np.stack([(lancers == f).argmax(axis=1) for f in range(1, 7)])  # rang de la 1re apparition
nombre = premiere.max(axis=0) + 1                     # il faut attendre la dernière face
print(nombre.mean(), 2 * nombre.std() / np.sqrt(len(nombre)))   # ≈ 14.7 ± 0.04
```

On donne le résultat avec sa marge : environ $14{,}7 \pm 0{,}04$. C'est la même règle : l'écart-type de la moyenne est l'écart-type des valeurs divisé par $\sqrt{N}$.

> **À vous (2).** Estimez par simulation la probabilité que la somme de deux dés soit au moins 10, et comparez avec la valeur exacte du cours 2.

## Les pièges à éviter

- **Trop peu de tirages.** Une estimation sur 100 tirages a une erreur de l'ordre de 5 points de pourcentage. Calculez toujours la marge avant de conclure.
- **Les événements très rares.** Pour une probabilité de $10^{-6}$, un million de tirages ne donne en moyenne qu'un seul succès : l'estimation relative est très imprécise. Il faut des techniques spéciales, ou le calcul.
- **Une mauvaise modélisation.** La simulation ne fait que répéter le modèle qu'on lui donne : si les dés simulés ne ressemblent pas aux vrais, l'estimation est précise, mais fausse.

## À retenir

- Monte-Carlo : estimer une probabilité par une fréquence, une espérance par une moyenne, sur $N$ simulations indépendantes.
- Simulez de façon vectorisée avec NumPy, et fixez la graine (`default_rng(0)`) pour des résultats reproductibles.
- L'écart-type d'une fréquence est $\sqrt{\dfrac{p(1 - p)}{N}}$, celui d'une moyenne $\dfrac{\sigma}{\sqrt{N}}$ : pour un chiffre exact de plus, il faut 100 fois plus de tirages.
- Annoncez toujours l'estimation avec sa marge, environ deux écarts-types.

## Réponses

**Questions de rappel.**

1. Espérance $p$, variance $p(1 - p)$.
2. Elle vaut $\dfrac{\sigma^2}{N}$.
3. `rng.integers(a, b, size=...)`, qui tire des entiers de $a$ inclus à $b$ exclu.

**À vous (1).** Il faut $2 \times \dfrac{1{,}64}{\sqrt{N}} \leq 0{,}001$, soit $\sqrt{N} \geq 3\,280$ et $N \geq 10{,}8$ millions environ.

**À vous (2).** Par exemple `S = rng.integers(1, 7, size=100_000) + rng.integers(1, 7, size=100_000)` puis `(S >= 10).mean()`, qui donne environ $0{,}167$, à $\pm 0{,}002$ près : c'est bien $\dfrac{6}{36} = \dfrac{1}{6}$.
