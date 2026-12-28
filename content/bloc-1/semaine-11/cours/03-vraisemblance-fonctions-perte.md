# Vraisemblance et fonctions de perte

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Pourquoi maximise-t-on la log-vraisemblance plutôt que la vraisemblance (cours 2) ?
2. Que vaut la sigmoïde $\sigma(0)$, et que représente sa sortie (semaine 7, cours 1) ?
3. Quelle droite minimise l'erreur quadratique moyenne pour les salaires de la semaine 5 ?

## Objectifs du cours

- Montrer que minimiser l'**erreur quadratique moyenne** revient à maximiser la vraisemblance avec un bruit **normal**.
- Montrer que l'**entropie croisée binaire** (la _log loss_) est la log-vraisemblance négative d'un modèle de **Bernoulli**.
- Relier d'autres hypothèses de bruit à d'autres pertes : erreur absolue, perte de Poisson.
- Entraîner une régression logistique en minimisant sa log-vraisemblance négative.

## Pourquoi c'est utile en IA

C'est la réponse à la question de la semaine : d'où viennent les fonctions de perte ? Elles ne sont pas choisies au hasard. Chaque perte correspond à une **hypothèse sur la façon dont les données ont été produites** : choisir l'erreur quadratique, c'est supposer un bruit normal ; choisir l'entropie croisée, c'est supposer que l'étiquette suit une loi de Bernoulli. Le comprendre permet de choisir la bonne perte pour un nouveau problème, et de savoir quoi changer quand les hypothèses ne tiennent pas, par exemple en présence de valeurs aberrantes.

## Minimiser une perte, c'est maximiser une vraisemblance

Un modèle prédit $\hat{y}_i$ à partir des entrées $x_i$, avec des paramètres $\theta$. Pour l'entraîner, on minimise une **perte moyenne** $\dfrac{1}{n}\sum_i \text{perte}(y_i, \hat{y}_i)$. Le maximum de vraisemblance, lui, maximise $\sum_i \ln f(y_i \mid x_i; \theta)$.

Ces deux procédures coïncident dès que

$$
\text{perte}(y_i, \hat{y}_i) = -\ln f(y_i \mid x_i; \theta) + \text{constante}
$$

**La perte est la log-vraisemblance négative**, à une constante près. Voyons ce que cela donne pour les principaux modèles.

## La régression et le bruit normal

On suppose que chaque observation est la prédiction du modèle plus un **bruit** normal, indépendant d'une observation à l'autre :

$$
y_i = \hat{y}_i + \varepsilon_i, \qquad \varepsilon_i \sim \mathcal{N}(0, \sigma^2)
$$

Autrement dit, $y_i$ suit $\mathcal{N}(\hat{y}_i, \sigma^2)$. Sa log-densité vaut :

$$
\ln f(y_i \mid x_i; \theta) = -\frac{(y_i - \hat{y}_i)^2}{2\sigma^2} - \ln\sigma - \frac{1}{2}\ln(2\pi)
$$

En sommant sur les $n$ observations et en changeant de signe :

$$
-\ell(\theta) = \frac{1}{2\sigma^2}\sum_{i=1}^{n}(y_i - \hat{y}_i)^2 + n\ln\sigma + \text{constante}
$$

Seul le premier terme dépend des paramètres du modèle. **Maximiser la vraisemblance revient donc à minimiser la somme des carrés des erreurs**, c'est-à-dire l'erreur quadratique moyenne. La méthode des moindres carrés de la semaine 5 est un maximum de vraisemblance, sous l'hypothèse d'un bruit normal. Le théorème central limite de la semaine 10 explique pourquoi cette hypothèse est souvent raisonnable : un bruit qui additionne de nombreux petits effets est approximativement normal.

En bonus, on obtient l'estimation du bruit : $\hat{\sigma}^2$ est l'erreur quadratique moyenne du meilleur modèle. Pour les salaires, la droite $y = 0{,}5 + 1{,}4x$ a une erreur quadratique moyenne de $0{,}05$ : le bruit estimé a un écart-type d'environ $0{,}22$.

## Le bruit de Laplace et l'erreur absolue

Supposons maintenant que le bruit suive une **loi de Laplace**, de densité proportionnelle à $e^{-|\varepsilon|/b}$ : une cloche pointue, aux queues plus épaisses que la loi normale, qui laisse davantage de place aux valeurs extrêmes. La log-vraisemblance négative devient, à une constante près, $\dfrac{1}{b}\sum_i |y_i - \hat{y}_i|$ : c'est l'**erreur absolue moyenne**.

Le choix change le comportement face aux **valeurs aberrantes**. Prenons le modèle le plus simple, une constante $c$, sur les revenus $2, 3, 3, 4, 30$ (en millions de francs CFA) :

- l'erreur quadratique est minimale pour $c = $ la **moyenne**, $8{,}4$ : un seul revenu très élevé la tire loin des autres ;
- l'erreur absolue est minimale pour $c = $ la **médiane**, $3$ : elle ignore presque la valeur extrême.

L'erreur quadratique pénalise une erreur de 10 cent fois plus qu'une erreur de 1 ; l'erreur absolue, seulement dix fois. Quand les données contiennent des erreurs de saisie ou des cas extrêmes, l'erreur absolue (ou une perte intermédiaire comme la perte de Huber) est plus **robuste**.

## La classification et la loi de Bernoulli

Pour une classification binaire, l'étiquette $y_i$ vaut 0 ou 1. Le modèle prédit une **probabilité** $\hat{p}_i = \sigma(w^Tx_i + b)$, avec la sigmoïde (semaine 7), et on suppose que $y_i$ suit une loi de Bernoulli de paramètre $\hat{p}_i$. La probabilité de l'étiquette observée s'écrit en une formule :

$$
f(y_i) = \hat{p}_i^{\,y_i}\,(1 - \hat{p}_i)^{1 - y_i}
$$

(elle vaut $\hat{p}_i$ si $y_i = 1$, et $1 - \hat{p}_i$ si $y_i = 0$). La log-vraisemblance négative est :

$$
-\ell = \sum_{i=1}^{n} -\big[y_i\ln\hat{p}_i + (1 - y_i)\ln(1 - \hat{p}_i)\big]
$$

C'est l'**entropie croisée binaire**, appelée aussi _log loss_. C'est la perte de la régression logistique et de tous les classifieurs binaires à sortie probabiliste. Le nom d'entropie croisée sera expliqué en semaine 14.

**Ce qu'elle pénalise.** Pour un exemple positif ($y = 1$), la perte vaut $-\ln\hat{p}$ :

| Probabilité prédite $\hat{p}$ | Perte $-\ln\hat{p}$ |
| ----------------------------- | ------------------- |
| 0,9 (confiant et juste)       | 0,105               |
| 0,5 (hésitant)                | 0,693               |
| 0,1 (confiant et faux)        | 2,303               |

Une erreur **confiante** coûte très cher : la perte tend vers l'infini quand $\hat{p}$ tend vers 0. Cette perte récompense donc des probabilités **honnêtes**, pas seulement la bonne réponse.

![À gauche, l'erreur quadratique et l'erreur absolue en fonction de l'écart entre la valeur prédite et la valeur réelle : une parabole et un V ; pour un écart de 3, la parabole vaut 9 et le V vaut 3. À droite, la perte d'entropie croisée pour un exemple positif en fonction de la probabilité prédite : elle vaut 0 en 1, et monte vers l'infini quand la probabilité tend vers 0.](images/pertes.svg 'Chaque perte correspond à une hypothèse de bruit : l’erreur quadratique punit fort les grands écarts, l’entropie croisée punit très fort les erreurs confiantes.')

Bonne nouvelle pour l'entraînement : le gradient de cette perte par rapport à $w$ est simplement $(\hat{p} - y)\,x$ (vous l'avez vérifié par un contrôle de gradient en semaine 7). Une formule aussi simple vient de l'accord entre la sigmoïde et la loi de Bernoulli.

> **À vous (1).** Un classifieur prédit $\hat{p} = 0{,}8$ pour un exemple négatif ($y = 0$). Quelle est sa perte d'entropie croisée ?

## Le tableau d'ensemble

| Ce qu'on suppose sur les données                 | Perte obtenue                                        | Usage typique                           |
| ------------------------------------------------ | ---------------------------------------------------- | --------------------------------------- |
| bruit normal autour de la prédiction             | erreur quadratique                                   | régression                              |
| bruit de Laplace                                 | erreur absolue                                       | régression robuste                      |
| étiquette de Bernoulli de paramètre $\hat{p}$    | entropie croisée binaire                             | classification binaire                  |
| étiquette catégorielle (plusieurs classes)       | entropie croisée                                     | classification multiclasse (semaine 14) |
| comptage de Poisson de paramètre $\hat{\lambda}$ | perte de Poisson $\hat{\lambda} - y\ln\hat{\lambda}$ | nombres de clics, de ventes             |

> **À vous (2).** Écrivez la log-vraisemblance négative d'une observation $y$ de loi de Poisson de paramètre $\hat{\lambda}$, en supprimant les termes qui ne dépendent pas de $\hat{\lambda}$.

## En Python : une régression logistique par maximum de vraisemblance

Dix étudiants ont révisé de $0{,}5$ à 5 heures ; on note s'ils ont réussi (1) ou non (0). On cherche $w$ et $b$ tels que $\hat{p} = \sigma(w \times \text{heures} + b)$ explique au mieux les résultats.

```python
import numpy as np
from scipy.optimize import minimize
from sklearn.linear_model import LogisticRegression

heures = np.array([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
reussite = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1])
sigma = lambda z: 1 / (1 + np.exp(-z))

def entropie_croisee(t):                   # la log-vraisemblance négative de Bernoulli
    p = sigma(t[0] * heures + t[1])
    return -(reussite * np.log(p) + (1 - reussite) * np.log(1 - p)).sum()

w, b = minimize(entropie_croisee, x0=[0, 0]).x
print(round(w, 2), round(b, 2))            # 2.6 -7.16
print(round(sigma(w * 3 + b), 2))          # 0.66 : probabilité de réussir avec 3 heures
print(round(-b / w, 2))                    # 2.75 : le seuil où la probabilité vaut 0,5

# scikit-learn trouve la même chose (C=np.inf : sans régularisation)
modele = LogisticRegression(C=np.inf).fit(heures.reshape(-1, 1), reussite)
print(modele.coef_.round(2), modele.intercept_.round(2))   # [[2.6]] [-7.16]

# Moyenne ou médiane : l'effet d'une valeur aberrante
revenus = np.array([2, 3, 3, 4, 30])
print(revenus.mean(), np.median(revenus))  # 8.4 3.0
```

On n'a écrit aucune formule d'apprentissage : seulement la vraisemblance du modèle. L'optimiseur et scikit-learn trouvent les mêmes paramètres, parce que la régression logistique **est** un maximum de vraisemblance.

## À retenir

- Une fonction de perte est une log-vraisemblance négative : choisir une perte, c'est faire une hypothèse sur la façon dont les données sont produites.
- Bruit normal → erreur quadratique (moindres carrés) ; bruit de Laplace → erreur absolue, plus robuste aux valeurs aberrantes.
- Étiquette de Bernoulli de paramètre $\hat{p} = \sigma(w^Tx + b)$ → entropie croisée binaire $-[y\ln\hat{p} + (1 - y)\ln(1 - \hat{p})]$, qui punit très fort les erreurs confiantes.
- Entraîner un modèle avec ces pertes, c'est faire du maximum de vraisemblance.

## Réponses

**Questions de rappel.**

1. Le logarithme a le même maximum, transforme le produit en somme (plus simple à dériver) et évite que le produit devienne trop petit pour l'ordinateur.
2. $\sigma(0) = 0{,}5$ ; la sortie de la sigmoïde est un nombre entre 0 et 1, qu'on interprète comme une probabilité.
3. $y = 0{,}5 + 1{,}4x$.

**À vous (1).** Pour $y = 0$, la perte vaut $-\ln(1 - \hat{p}) = -\ln 0{,}2 \approx 1{,}61$.

**À vous (2).** $\ln f(y) = y\ln\hat{\lambda} - \hat{\lambda} - \ln(y!)$, donc la perte vaut $\hat{\lambda} - y\ln\hat{\lambda}$, en supprimant $\ln(y!)$ qui ne dépend pas de $\hat{\lambda}$.
