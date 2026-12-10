# Estimateurs, biais et variance

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est la variance de la moyenne de $n$ variables indépendantes de variance $\sigma^2$ (semaine 9, cours 4) ?
2. Que vaut $\text{Var}(X)$ en fonction de $E[X^2]$ et de $E[X]$ ?
3. Pourquoi a-t-on utilisé `ddof=1` pour calculer l'écart-type d'un échantillon en semaine 10 ?

## Objectifs du cours

- Comprendre qu'une estimation calculée sur un échantillon est elle-même une **variable aléatoire**.
- Mesurer la qualité d'un estimateur avec son **biais**, sa **variance** et son **erreur quadratique moyenne**.
- Démontrer la décomposition **erreur = biais² + variance**.
- Expliquer pourquoi on divise par $n - 1$ pour estimer une variance, et pourquoi un estimateur biaisé peut être meilleur.

## Pourquoi c'est utile en IA

Entraîner un modèle, c'est **estimer** ses paramètres à partir de données. Si l'on refaisait l'entraînement sur un autre échantillon, on obtiendrait d'autres paramètres : un modèle entraîné est une variable aléatoire. Le compromis entre **biais** et **variance** de ce cours est exactement celui qu'on retrouvera tout au long du bloc 2 : un modèle trop simple se trompe systématiquement (biais), un modèle trop souple change beaucoup d'un échantillon à l'autre (variance). Comprendre cette tension sur l'exemple le plus simple, l'estimation d'une moyenne, prépare à tout le reste.

## Un estimateur est une variable aléatoire

On veut connaître une grandeur inconnue $\theta$ (la lettre grecque thêta) : la taille moyenne d'une population, la proportion de clients satisfaits, la pente d'une relation. On dispose d'un **échantillon** $X_1, \ldots, X_n$, tiré au hasard. Un **estimateur** est une formule qui calcule une approximation de $\theta$ à partir de l'échantillon : on la note $\hat{\theta}$ (« thêta chapeau »).

Par exemple, pour estimer l'espérance $\mu$, on prend la moyenne de l'échantillon $\hat{\mu} = \bar{X}$.

Le point essentiel : **l'échantillon est aléatoire, donc l'estimateur aussi**. Avec un autre échantillon, on obtiendrait une autre valeur. Un estimateur a donc une loi, une espérance et une variance, et c'est grâce à elles qu'on juge sa qualité.

## Biais, variance et erreur quadratique moyenne

Trois nombres décrivent un estimateur :

- le **biais** $\text{B}(\hat{\theta}) = E[\hat{\theta}] - \theta$ : l'erreur **systématique**, celle qui reste en moyenne. Un estimateur de biais nul est dit **sans biais** ;
- la **variance** $\text{Var}(\hat{\theta})$ : à quel point l'estimation **fluctue** d'un échantillon à l'autre ;
- l'**erreur quadratique moyenne** $\text{EQM}(\hat{\theta}) = E\big[(\hat{\theta} - \theta)^2\big]$ : l'écart moyen, au carré, avec la vraie valeur. C'est elle qui compte au final.

L'image classique est celle d'une cible. Un estimateur biaisé vise à côté du centre ; un estimateur à forte variance disperse ses tirs. Le meilleur tire groupé et au centre.

![Quatre cibles. En haut à gauche, des points groupés au centre : biais faible, variance faible. En haut à droite, des points groupés mais décalés du centre : biais fort, variance faible. En bas à gauche, des points dispersés autour du centre : biais faible, variance forte. En bas à droite, des points dispersés et décalés : biais et variance forts.](images/cibles-biais-variance.svg 'Le biais décale les tirs, la variance les disperse. L’erreur totale combine les deux.')

**La décomposition.** On écrit $\hat{\theta} - \theta = \big(\hat{\theta} - E[\hat{\theta}]\big) + \big(E[\hat{\theta}] - \theta\big)$, on élève au carré et on prend l'espérance. Le terme croisé disparaît, car $E\big[\hat{\theta} - E[\hat{\theta}]\big] = 0$. Il reste :

$$
\text{EQM}(\hat{\theta}) = \text{B}(\hat{\theta})^2 + \text{Var}(\hat{\theta})
$$

**L'erreur totale est la somme du biais au carré et de la variance.** On peut donc réduire l'erreur de deux façons, et parfois accepter un peu de l'un pour gagner beaucoup sur l'autre.

**Exemple : la moyenne.** $\bar{X}$ est sans biais, car $E[\bar{X}] = \mu$ (linéarité). Sa variance vaut $\dfrac{\sigma^2}{n}$ (semaine 9), donc son erreur quadratique moyenne aussi. Elle tend vers 0 quand $n$ grandit : on dit que l'estimateur est **convergent**.

> **À vous (1).** On estime $\mu$ avec seulement la première observation, $\hat{\mu} = X_1$. Quel est son biais ? Sa variance ? Pourquoi est-ce un mauvais estimateur ?

## Estimer une variance : pourquoi n − 1 ?

Pour estimer la variance $\sigma^2$, l'idée naturelle est de prendre la moyenne des carrés des écarts à la moyenne :

$$
S_n^2 = \frac{1}{n}\sum_{i=1}^{n}(X_i - \bar{X})^2
$$

Mais cet estimateur est **biaisé** : on montre que $E[S_n^2] = \dfrac{n - 1}{n}\,\sigma^2$. Il sous-estime la vraie variance. La raison : les écarts sont mesurés par rapport à $\bar{X}$, qui est calculée sur les mêmes données et se place au plus près d'elles. Les écarts paraissent donc plus petits qu'ils ne le sont par rapport à la vraie moyenne $\mu$.

Pour corriger, on multiplie par $\dfrac{n}{n - 1}$ : c'est la **variance corrigée**

$$
S^2 = \frac{1}{n - 1}\sum_{i=1}^{n}(X_i - \bar{X})^2
$$

qui est sans biais. C'est elle que calcule `np.var(x, ddof=1)` ; `ddof=0`, la valeur par défaut de NumPy, donne $S_n^2$. Pandas, lui, utilise $n - 1$ par défaut.

**Vérification par simulation.** Avec des échantillons de taille 5 tirés d'une loi de variance 4, la moyenne de $S_n^2$ sur 200 000 échantillons vaut environ $3{,}2 = \dfrac{4}{5} \times 4$, et celle de $S^2$ environ $4{,}0$. La différence est nette pour de petits échantillons, et devient négligeable quand $n$ est grand.

## Un estimateur biaisé peut être meilleur

Sans biais n'est pas synonyme de meilleur. Considérons l'estimateur **rétréci** $\hat{\mu}_c = c\,\bar{X}$, avec $0 < c \leq 1$ : on tire la moyenne vers 0. Il est biaisé dès que $c < 1$, mais sa variance est divisée par $c^2$.

**Exemple résolu.** $\mu = 1$, $\sigma = 2$, $n = 5$, donc $\text{Var}(\bar{X}) = \dfrac{4}{5} = 0{,}8$.

| $c$ | biais $(c - 1)\mu$ | variance $c^2 \times 0{,}8$ | EQM = biais² + variance |
| --- | ------------------ | --------------------------- | ----------------------- |
| 1   | 0                  | 0,8                         | 0,8                     |
| 0,8 | −0,2               | 0,512                       | 0,552                   |
| 0,5 | −0,5               | 0,2                         | 0,45                    |

En acceptant un biais, on divise presque par deux l'erreur totale. Le meilleur choix ici est $c = \dfrac{\mu^2}{\mu^2 + 0{,}8} \approx 0{,}56$, avec une erreur d'environ $0{,}44$.

Mais ce meilleur $c$ dépend de $\mu$, qu'on ne connaît pas : si $\mu$ était grand, rétrécir vers 0 serait une mauvaise idée. Tout l'art est de choisir **où** et **combien** rétrécir. C'est exactement ce que fait la **régularisation** des modèles (cours 4) : elle tire les paramètres vers 0, introduit un petit biais, et réduit beaucoup la variance quand les données sont peu nombreuses.

> **À vous (2).** Avec les mêmes valeurs, calculez l'erreur quadratique moyenne de l'estimateur pour $c = 0{,}6$.

## Le lien avec l'IA : le compromis biais-variance

Remplacez « estimateur » par « modèle » et « $\theta$ » par « la vraie relation entre entrées et sorties » : la même décomposition s'applique à l'erreur de prédiction.

- Un modèle **trop simple** (une droite pour une relation courbe) se trompe de la même façon quel que soit l'échantillon : **biais fort**, on parle de **sous-apprentissage**.
- Un modèle **trop souple** (un polynôme de degré 15 sur 20 points) colle à chaque échantillon, bruit compris, et change beaucoup d'un échantillon à l'autre : **variance forte**, on parle de **sur-apprentissage**.

Le bon modèle se trouve entre les deux. Vous construirez ce compromis concrètement au bloc 2.

## En Python

```python
import numpy as np

rng = np.random.default_rng(0)

# 200 000 échantillons de taille 5, tirés d'une loi de variance 4
echantillons = rng.normal(loc=0, scale=2, size=(200_000, 5))
print(echantillons.var(axis=1, ddof=0).mean().round(2))   # ≈ 3.2 : biaisé (divise par n)
print(echantillons.var(axis=1, ddof=1).mean().round(2))   # ≈ 4.0 : sans biais (divise par n − 1)

# L'estimateur rétréci c × moyenne, avec μ = 1
mu = 1
moyennes = rng.normal(loc=mu, scale=2, size=(200_000, 5)).mean(axis=1)
for c in (1, 0.8, 0.5):
    estimation = c * moyennes
    biais = estimation.mean() - mu
    variance = estimation.var()
    eqm = ((estimation - mu) ** 2).mean()
    print(c, round(biais, 2), round(variance, 3), round(eqm, 3), round(biais**2 + variance, 3))
# 1 0.0 0.801 0.801 0.801
# 0.8 -0.2 0.513 0.552 0.552
# 0.5 -0.5 0.2 0.45 0.45
```

La dernière colonne vérifie la décomposition : $\text{biais}^2 + \text{variance}$ redonne exactement l'erreur quadratique moyenne.

## À retenir

- Un estimateur $\hat{\theta}$ est calculé sur un échantillon aléatoire : c'est une variable aléatoire.
- Biais $E[\hat{\theta}] - \theta$ (erreur systématique), variance (fluctuation), et $\text{EQM} = \text{biais}^2 + \text{variance}$.
- $\bar{X}$ est sans biais, de variance $\dfrac{\sigma^2}{n}$ ; pour la variance, diviser par $n - 1$ (`ddof=1`) supprime le biais.
- Un estimateur biaisé peut avoir une erreur plus petite : c'est le principe de la régularisation, et du compromis biais-variance des modèles.

## Réponses

**Questions de rappel.**

1. $\dfrac{\sigma^2}{n}$.
2. $\text{Var}(X) = E[X^2] - E[X]^2$.
3. Parce qu'on estimait l'écart-type d'une population à partir d'un échantillon : diviser par $n - 1$ corrige un biais, comme on le voit dans ce cours.

**À vous (1).** $E[X_1] = \mu$ : il est sans biais. Mais sa variance vaut $\sigma^2$, quelle que soit la taille de l'échantillon : il n'utilise qu'une observation et ne s'améliore jamais. La moyenne a une variance $n$ fois plus petite.

**À vous (2).** Biais : $-0{,}4$ ; variance : $0{,}36 \times 0{,}8 = 0{,}288$ ; EQM : $0{,}16 + 0{,}288 = 0{,}448$.
