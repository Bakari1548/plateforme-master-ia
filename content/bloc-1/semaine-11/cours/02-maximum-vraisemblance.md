# Le maximum de vraisemblance

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Pour une loi de Poisson de paramètre $\lambda$, quelle valeur de $\lambda$ rend l'observation « 2 événements » la plus probable (semaine 9, série) ?
2. Que vaut $\ln(ab)$ ? Et $\ln(a^k)$ ?
3. Comment trouve-t-on le maximum d'une fonction dérivable d'une variable (semaine 7, cours 4) ?

## Objectifs du cours

- Définir la **vraisemblance** d'un paramètre à partir de données observées.
- Trouver l'**estimateur du maximum de vraisemblance** en annulant la dérivée de la **log-vraisemblance**.
- Le calculer pour les lois de Bernoulli, de Poisson, normale et exponentielle.
- Le calculer **numériquement** avec `scipy.optimize`, quand il n'y a pas de formule.

## Pourquoi c'est utile en IA

Le maximum de vraisemblance est la méthode d'estimation la plus utilisée en apprentissage automatique : la régression linéaire, la régression logistique et les réseaux de neurones de classification sont tous entraînés, au fond, par maximum de vraisemblance. C'est l'objectif de la semaine : comprendre d'où viennent les fonctions de perte. Ce cours pose la méthode ; le cours 3 montrera qu'elle donne exactement l'erreur quadratique et l'entropie croisée.

## L'idée : quel paramètre explique le mieux ce qu'on a vu ?

Une publicité est montrée à 20 personnes ; 7 cliquent. Chaque personne clique avec une probabilité $p$ inconnue. Quelle valeur de $p$ est la plus plausible ?

Pour chaque valeur possible de $p$, on calcule la probabilité d'avoir observé exactement ces données. Si les clics sont indépendants, une suite précise de 7 clics et 13 non-clics a la probabilité :

$$
L(p) = p^7\,(1 - p)^{13}
$$

C'est la **vraisemblance** de $p$. Ce n'est pas une probabilité sur $p$ : c'est la probabilité des **données**, vue comme une fonction du **paramètre**. Par exemple, $L(0{,}35) \approx 2{,}4 \times 10^{-6}$, alors que $L(0{,}5) \approx 9{,}5 \times 10^{-7}$ : les données sont deux fois et demie plus probables si $p = 0{,}35$ que si $p = 0{,}5$.

L'**estimateur du maximum de vraisemblance** (on dit aussi « EMV ») est la valeur $\hat{\theta}$ qui rend $L(\theta)$ la plus grande : celle sous laquelle les données observées étaient les plus probables.

En général, pour des observations indépendantes $x_1, \ldots, x_n$ de densité (ou de loi) $f(x; \theta)$ :

$$
L(\theta) = \prod_{i=1}^{n} f(x_i; \theta)
$$

## Passer au logarithme

On maximise presque toujours la **log-vraisemblance** $\ell(\theta) = \ln L(\theta)$ plutôt que $L$ elle-même :

$$
\ell(\theta) = \sum_{i=1}^{n} \ln f(x_i; \theta)
$$

Trois raisons :

1. Le logarithme est croissant : $L$ et $\ln L$ ont leur maximum au **même** endroit.
2. Le produit devient une **somme**, beaucoup plus simple à dériver.
3. Sur ordinateur, un produit de 1 000 probabilités vaut environ $10^{-272}$, au bord de ce que les nombres à virgule flottante peuvent représenter ; avec 10 000 observations, il vaudrait exactement 0. La somme des logarithmes, elle, reste un nombre raisonnable.

**Exemple résolu : les clics.** $\ell(p) = 7\ln p + 13\ln(1 - p)$.

1. On dérive : $\ell'(p) = \dfrac{7}{p} - \dfrac{13}{1 - p}$.
2. On annule : $7(1 - p) = 13p$, soit $p = \dfrac{7}{20} = 0{,}35$.
3. C'est bien un maximum : $\ell''(p) = -\dfrac{7}{p^2} - \dfrac{13}{(1 - p)^2} < 0$.

Avec $k$ succès sur $n$ essais, on trouve de même $\hat{p} = \dfrac{k}{n}$ : la fréquence observée. Le maximum de vraisemblance retrouve ici l'intuition.

![À gauche, la vraisemblance L(p) = p⁷(1 − p)¹³ en fonction de p : une bosse très aplatie, de hauteur environ 2,4 × 10⁻⁶, dont le sommet est en p = 0,35. À droite, la log-vraisemblance : une courbe en dôme bien visible, avec le même sommet en 0,35.](images/vraisemblance-clics.svg 'La vraisemblance et son logarithme ont leur maximum au même endroit, p = 7/20 ; le logarithme est bien plus facile à manipuler.')

> **À vous (1).** Sur 50 e-mails, 4 sont des spams. Quelle est l'estimation du maximum de vraisemblance de la proportion de spams ?

## Les lois usuelles

Le même calcul donne des formules simples pour les lois de la semaine 9 et de la semaine 10.

| Loi           | Paramètre           | Estimateur du maximum de vraisemblance            |
| ------------- | ------------------- | ------------------------------------------------- |
| Bernoulli     | $p$                 | la fréquence observée $\bar{x}$                   |
| Poisson       | $\lambda$           | la moyenne $\bar{x}$                              |
| Exponentielle | $\lambda$           | l'inverse de la moyenne, $\dfrac{1}{\bar{x}}$     |
| Normale       | $\mu$ et $\sigma^2$ | $\bar{x}$ et $\dfrac{1}{n}\sum (x_i - \bar{x})^2$ |

**Exemple résolu : Poisson.** On compte des messages par heure pendant 5 heures : $2, 4, 3, 1, 5$.

1. $\ln f(x; \lambda) = x\ln\lambda - \lambda - \ln(x!)$, donc $\ell(\lambda) = \left(\sum x_i\right)\ln\lambda - n\lambda - \text{constante}$.
2. $\ell'(\lambda) = \dfrac{\sum x_i}{\lambda} - n = 0$ donne $\hat{\lambda} = \dfrac{\sum x_i}{n} = \bar{x} = 3$.

**Remarque sur la loi normale.** L'estimateur de $\sigma^2$ divise par $n$ : c'est l'estimateur biaisé du cours 1. Le maximum de vraisemblance n'est pas toujours sans biais ; mais le biais disparaît quand $n$ grandit.

## Les bonnes propriétés

Quand le nombre d'observations est grand, l'estimateur du maximum de vraisemblance :

- se rapproche de la vraie valeur (il est **convergent**) ;
- suit approximativement une loi normale autour d'elle ;
- a, parmi les estimateurs raisonnables, la plus petite variance possible.

Et il est **invariant** : l'estimateur de $g(\theta)$ est simplement $g(\hat{\theta})$. Par exemple, pour une loi exponentielle, le temps moyen $\dfrac{1}{\lambda}$ s'estime par $\dfrac{1}{\hat{\lambda}} = \bar{x}$.

> **À vous (2).** Des temps d'attente observés, en minutes, sont $3, 7, 2, 8$. Si on les modélise par une loi exponentielle, quelle est l'estimation de $\lambda$ ?

## Quand il n'y a pas de formule : l'optimisation numérique

Pour beaucoup de modèles, l'équation $\ell'(\theta) = 0$ n'a pas de solution explicite. On **minimise** alors numériquement la **log-vraisemblance négative** $-\ell(\theta)$, avec les méthodes d'optimisation de la semaine 7 (et du cours 13). C'est exactement ce que font les bibliothèques d'apprentissage automatique pendant l'entraînement.

**Exemple.** On ajuste une loi normale à la tension artérielle des 442 patients du jeu `diabetes` en minimisant $-\ell(\mu, \sigma)$ avec `scipy.optimize.minimize`. On trouve $\hat{\mu} \approx 94{,}65$ et $\hat{\sigma} \approx 13{,}82$, exactement la moyenne et l'écart-type calculé en divisant par $n$, comme le prévoit le tableau.

Une astuce courante : on optimise $\ln\sigma$ plutôt que $\sigma$, pour que l'algorithme ne propose jamais un écart-type négatif.

## En Python

```python
import numpy as np
from scipy.optimize import minimize, minimize_scalar
from scipy.stats import norm, poisson

# Les clics : on minimise la log-vraisemblance négative
nll_clics = lambda p: -(7 * np.log(p) + 13 * np.log(1 - p))
resultat = minimize_scalar(nll_clics, bounds=(0.001, 0.999), method="bounded")
print(round(resultat.x, 4))                         # 0.35

# Poisson : le maximum de vraisemblance est la moyenne
messages = np.array([2, 4, 3, 1, 5])
nll_poisson = lambda lam: -poisson.logpmf(messages, lam).sum()
print(round(minimize_scalar(nll_poisson, bounds=(0.01, 20), method="bounded").x, 3), messages.mean())   # 3.0 3.0

# Le produit des vraisemblances s'écroule, la somme des logarithmes non
rng = np.random.default_rng(0)
clics = rng.random(1000) < 0.35
print(np.prod(np.where(clics, 0.35, 0.65)))         # ≈ 6e-272 : au bord du zéro
print(np.log(np.where(clics, 0.35, 0.65)).sum())    # ≈ -625 : un nombre ordinaire

# Une loi normale ajustée à des données réelles, en optimisant (μ, ln σ)
from sklearn.datasets import load_diabetes
tension = load_diabetes(scaled=False, as_frame=True).frame["bp"].to_numpy()
nll_normale = lambda t: -norm.logpdf(tension, loc=t[0], scale=np.exp(t[1])).sum()
t = minimize(nll_normale, x0=[80, np.log(10)]).x
print(round(t[0], 2), round(np.exp(t[1]), 2))       # 94.65 13.82
print(round(tension.mean(), 2), round(tension.std(), 2))   # 94.65 13.82 (std divise par n)
```

## À retenir

- La vraisemblance $L(\theta) = \prod f(x_i; \theta)$ est la probabilité des données observées, vue comme une fonction du paramètre.
- L'estimateur du maximum de vraisemblance est le paramètre qui rend les données les plus probables.
- On maximise la log-vraisemblance $\ell(\theta) = \sum \ln f(x_i; \theta)$ : même maximum, calculs plus simples, pas de problème numérique.
- Bernoulli : la fréquence ; Poisson : la moyenne ; exponentielle : l'inverse de la moyenne ; normale : la moyenne et la variance divisée par $n$.
- Sans formule, on minimise numériquement $-\ell(\theta)$ : c'est ce que fait l'entraînement d'un modèle.

## Réponses

**Questions de rappel.**

1. $\lambda = 2$, le nombre observé.
2. $\ln(ab) = \ln a + \ln b$ et $\ln(a^k) = k\ln a$.
3. On annule la dérivée, puis on vérifie avec la dérivée seconde ou le signe de la dérivée que c'est un maximum.

**À vous (1).** $\hat{p} = \dfrac{4}{50} = 0{,}08$.

**À vous (2).** $\bar{x} = \dfrac{20}{4} = 5$ minutes, donc $\hat{\lambda} = \dfrac{1}{5} = 0{,}2$ par minute.
