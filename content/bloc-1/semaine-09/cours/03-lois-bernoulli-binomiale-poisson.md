# Lois de Bernoulli, binomiale et de Poisson

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Deux événements indépendants ont des probabilités $0{,}3$ et $0{,}3$ : quelle est la probabilité qu'ils arrivent tous les deux (semaine 1, cours 7) ?
2. Quelle condition doit vérifier la loi d'une variable aléatoire discrète (cours 2) ?
3. Quelle est la valeur de $e^{-1}$, à deux décimales ?

## Objectifs du cours

- Reconnaître trois lois qui reviennent sans cesse : **Bernoulli**, **binomiale** et **Poisson**.
- Calculer leurs probabilités, à la main pour de petits cas et avec `scipy.stats` sinon.
- Savoir quand utiliser chacune, et quand la loi de Poisson remplace la loi binomiale.
- Utiliser la loi binomiale pour mesurer l'incertitude sur la précision d'un modèle.

## Pourquoi c'est utile en IA

On ne recalcule pas une loi à chaque nouveau problème : la plupart des situations ressemblent à quelques modèles bien connus. Un client clique ou ne clique pas : c'est Bernoulli. Sur 1 000 images de test, combien sont bien classées : c'est la binomiale. Combien de requêtes un serveur reçoit en une minute : c'est Poisson. Reconnaître la bonne loi, c'est obtenir d'un coup toutes ses probabilités, sa moyenne et sa dispersion. La régression logistique (bloc 2) repose sur la loi de Bernoulli, et la loi binomiale dit à quel point on peut faire confiance à une précision mesurée.

## La loi de Bernoulli : un seul essai

Une expérience n'a que deux issues : **succès** (noté 1) ou **échec** (noté 0). Un client clique sur une publicité, ou pas ; un e-mail est un spam, ou pas. Si la probabilité de succès est $p$, la variable $X$ suit la **loi de Bernoulli** de paramètre $p$, notée $\mathcal{B}(p)$ :

$$
P(X = 1) = p, \qquad P(X = 0) = 1 - p
$$

Exemple : un client clique sur une publicité avec probabilité $p = 0{,}3$.

## La loi binomiale : compter les succès

On répète $n$ fois la même épreuve de Bernoulli, de façon **indépendante**, avec **la même** probabilité de succès $p$. Le nombre total de succès $X$ suit la **loi binomiale** de paramètres $n$ et $p$, notée $\mathcal{B}(n, p)$ :

$$
P(X = k) = \binom{n}{k}\,p^k\,(1 - p)^{n - k}, \qquad k = 0, 1, \ldots, n
$$

**D'où vient cette formule ?** Une suite précise de $k$ succès et $n - k$ échecs, par exemple SSE…E, a la probabilité $p^k(1 - p)^{n - k}$ (on multiplie, car les essais sont indépendants). Il reste à compter les suites qui ont exactement $k$ succès : c'est le nombre de façons de choisir les $k$ positions des succès parmi $n$, noté $\binom{n}{k}$ et lu « $k$ parmi $n$ » :

$$
\binom{n}{k} = \frac{n!}{k!\,(n - k)!}
$$

Par exemple $\binom{10}{3} = \dfrac{10 \times 9 \times 8}{3 \times 2 \times 1} = 120$.

**Exemple résolu.** 10 clients voient la publicité, chacun clique avec probabilité $0{,}3$, indépendamment des autres.

1. $P(X = 3) = \binom{10}{3}\,0{,}3^3\,0{,}7^7 = 120 \times 0{,}027 \times 0{,}0824 \approx 0{,}267$ : c'est la valeur la plus probable.
2. $P(X = 0) = 0{,}7^{10} \approx 0{,}028$ : aucun clic.
3. $P(X \geq 1) = 1 - 0{,}7^{10} \approx 0{,}972$ : au moins un clic, par le complémentaire.

**Attention aux conditions.** La loi binomiale exige des essais indépendants et une même probabilité $p$. Si les clients se parlent entre eux, ou si la probabilité change d'un client à l'autre, elle ne s'applique plus exactement.

> **À vous (1).** Un étudiant répond au hasard à 5 questions à 4 choix. Quelle est la probabilité qu'il ait au moins 3 bonnes réponses ?

## La loi de Poisson : compter des événements rares

Une boîte reçoit en moyenne 3 messages par heure, qui arrivent indépendamment les uns des autres. Combien en recevra-t-elle dans l'heure qui vient ? On ne peut pas parler de $n$ essais : il y a une infinité d'instants où un message pourrait arriver. Le nombre de messages $X$ suit la **loi de Poisson** de paramètre $\lambda = 3$ (la lettre grecque lambda, le nombre moyen d'événements), notée $\mathcal{P}(\lambda)$ :

$$
P(X = k) = \frac{\lambda^k\,e^{-\lambda}}{k!}, \qquad k = 0, 1, 2, \ldots
$$

**Exemple résolu.** Avec $\lambda = 3$ :

1. $P(X = 0) = e^{-3} \approx 0{,}050$ : une heure sans message, environ une fois sur vingt.
2. $P(X = 3) = \dfrac{27\,e^{-3}}{6} \approx 0{,}224$ : autant que $P(X = 2)$, ce sont les deux valeurs les plus probables.
3. $P(X \geq 6) = 1 - P(X \leq 5) \approx 0{,}084$ : une heure chargée, environ une fois sur douze.

La loi de Poisson décrit le nombre d'appels à un standard en une minute, de requêtes sur un serveur, d'accidents sur une route en une semaine, de fautes de frappe dans une page.

**Poisson, une binomiale à la limite.** Un serveur a 1 000 utilisateurs, et chacun envoie une requête dans la minute avec probabilité $0{,}003$. Le nombre de requêtes suit $\mathcal{B}(1\,000;\ 0{,}003)$, de moyenne $1\,000 \times 0{,}003 = 3$. Quand $n$ est grand et $p$ petit, la loi binomiale est presque égale à la loi de Poisson de paramètre $\lambda = np$ : par exemple $P(X = 0)$ vaut $0{,}0496$ avec la binomiale et $0{,}0498$ avec Poisson. Poisson est plus simple : elle n'a besoin que de la moyenne.

![Trois diagrammes en bâtons. À gauche, la loi de Bernoulli de paramètre 0,3 : deux bâtons, 0,7 en 0 et 0,3 en 1. Au centre, la loi binomiale B(10 ; 0,3) : des bâtons de 0 à 10, le plus haut en 3. À droite, la loi de Poisson de paramètre 3 en bâtons, et par-dessus des points pour la binomiale B(1 000 ; 0,003) : les points se posent presque exactement au sommet des bâtons.](images/trois-lois.svg 'Bernoulli compte un essai, la binomiale n essais, et Poisson des événements rares : avec n grand et p petit, binomiale et Poisson se confondent.')

> **À vous (2).** Sur une route, il y a en moyenne 2 accidents par semaine. Quelle est la probabilité d'une semaine sans accident ?

## Le lien avec l'IA : la précision d'un modèle est aléatoire

Un classifieur a une vraie précision de 90 % : chaque nouvelle image a 9 chances sur 10 d'être bien classée. On le teste sur 1 000 images. Le nombre d'images bien classées suit $\mathcal{B}(1\,000;\ 0{,}9)$. Dans 95 % des cas, il tombe entre 881 et 918 : la précision **mesurée** peut donc aller de 88,1 % à 91,8 %, uniquement à cause du hasard du choix des images.

Conséquence pratique : si un modèle obtient 90,5 % et un autre 89,8 % sur le même petit jeu de test, rien ne prouve que le premier est meilleur. Vous apprendrez à quantifier cela en semaine 12, avec les intervalles de confiance et les tests.

## En Python

```python
from scipy.stats import bernoulli, binom, poisson

print(bernoulli.pmf([0, 1], 0.3))                  # [0.7 0.3]

# Binomiale B(10 ; 0,3) : pmf = P(X = k), cdf = P(X ≤ k), sf = P(X > k)
print(round(binom.pmf(3, 10, 0.3), 4))             # 0.2668
print(round(binom.sf(0, 10, 0.3), 4))              # 0.9718 = P(X ≥ 1)

# Poisson de paramètre 3
print(poisson.pmf([0, 3], 3).round(4))             # [0.0498 0.224 ]
print(round(poisson.sf(5, 3), 4))                  # 0.0839 = P(X ≥ 6)

# Binomiale B(1000 ; 0,003) contre Poisson(3)
print(binom.pmf(range(5), 1000, 0.003).round(4))   # [0.0496 0.1491 0.2242 0.2244 0.1683]
print(poisson.pmf(range(5), 3).round(4))           # [0.0498 0.1494 0.224  0.224  0.168 ]

# La précision mesurée d'un modèle à 90 % sur 1 000 images
print(binom.interval(0.95, 1000, 0.9))             # (881.0, 918.0)

# Simulation : 100 000 heures de messages
import numpy as np
rng = np.random.default_rng(0)
messages = rng.poisson(3, size=100_000)
print(round((messages == 0).mean(), 3))            # ≈ 0.05
```

Dans `scipy.stats`, chaque loi a les mêmes méthodes : `pmf` pour $P(X = k)$, `cdf` pour la fonction de répartition, `sf` pour $1 - F$ (la queue de droite), et `rvs` pour simuler.

## À retenir

- Bernoulli $\mathcal{B}(p)$ : un essai, succès avec probabilité $p$.
- Binomiale $\mathcal{B}(n, p)$ : nombre de succès en $n$ essais indépendants de même $p$ ; $P(X = k) = \binom{n}{k}p^k(1 - p)^{n - k}$.
- Poisson $\mathcal{P}(\lambda)$ : nombre d'événements rares et indépendants, en moyenne $\lambda$ ; $P(X = k) = \dfrac{\lambda^k e^{-\lambda}}{k!}$. Elle approche $\mathcal{B}(n, p)$ quand $n$ est grand et $p$ petit, avec $\lambda = np$.
- La précision mesurée sur un jeu de test suit une loi binomiale : elle varie d'un jeu de test à l'autre.

## Réponses

**Questions de rappel.**

1. $0{,}3 \times 0{,}3 = 0{,}09$.
2. Les probabilités sont entre 0 et 1, et leur somme vaut 1.
3. $e^{-1} \approx 0{,}37$.

**À vous (1).** Le nombre de bonnes réponses suit $\mathcal{B}(5;\ 0{,}25)$. $P(X = 3) = 10 \times 0{,}25^3 \times 0{,}75^2 \approx 0{,}088$, $P(X = 4) = 5 \times 0{,}25^4 \times 0{,}75 \approx 0{,}015$, $P(X = 5) = 0{,}25^5 \approx 0{,}001$. Total : environ $0{,}104$, soit une chance sur dix.

**À vous (2).** $P(X = 0) = e^{-2} \approx 0{,}135$.
