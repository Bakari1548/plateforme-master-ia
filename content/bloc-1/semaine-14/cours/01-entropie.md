# L'entropie

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Que vaut $\log_2 8$ ? Et $\log_2 \dfrac{1}{4}$ ?
2. Comment calcule-t-on l'espérance d'une variable discrète (semaine 9) ?
3. Quelle loi sur $\{1, \ldots, 6\}$ représente un dé équilibré (semaine 9) ?

## Objectifs du cours

- Mesurer la **surprise** d'un événement par $-\log_2 p$.
- Définir l'**entropie** d'une loi comme la surprise moyenne, et la calculer.
- Interpréter l'entropie comme le nombre moyen de **bits** nécessaires pour coder un résultat.
- Savoir quelles lois ont une entropie maximale ou minimale.

## Pourquoi c'est utile en IA

La dernière semaine du bloc relie les mathématiques aux pertes de classification. Le point de départ est une question posée par Claude Shannon en 1948 : comment mesurer la quantité d'information ? Sa réponse, l'entropie, est partout en apprentissage automatique : elle sert à choisir les questions d'un arbre de décision (bloc 3), à mesurer l'incertitude d'une prédiction, à régler la « température » d'un modèle de langage. Et elle mène directement, au cours 2, à l'entropie croisée, la perte de presque tous les classifieurs.

## La surprise d'un événement

Un événement très probable ne nous apprend presque rien : « il fait jour à midi ». Un événement rare nous apprend beaucoup : « il neige à Marseille en juillet ». On veut une mesure de la **surprise** (on dit aussi l'**information**) d'un événement de probabilité $p$, avec trois propriétés :

- un événement certain ($p = 1$) n'apporte aucune surprise ;
- plus l'événement est rare, plus il surprend ;
- la surprise de deux événements indépendants est la somme de leurs surprises.

La seule fonction qui convient, à une constante près, est le logarithme :

$$
I(p) = -\log_2 p = \log_2 \frac{1}{p}
$$

Avec le logarithme en base 2, la surprise se mesure en **bits**. Pile ou face avec une pièce équilibrée : $-\log_2 \dfrac{1}{2} = 1$ bit. Une chance sur 8 : 3 bits. Une chance sur 1 024 : 10 bits. Pour deux événements indépendants, $-\log_2(p_1 p_2) = -\log_2 p_1 - \log_2 p_2$ : les surprises s'additionnent.

## L'entropie : la surprise moyenne

L'**entropie** d'une variable aléatoire $X$ est la surprise **moyenne** de ses résultats, c'est-à-dire l'espérance de $-\log_2 p(X)$ :

$$
H(X) = -\sum_{x} p(x)\,\log_2 p(x)
$$

avec la convention $0 \log_2 0 = 0$ (un résultat impossible ne compte pas).

**Exemples.**

- Pièce équilibrée : $H = -2 \times \dfrac{1}{2}\log_2\dfrac{1}{2} = 1$ bit.
- Pièce truquée, face avec probabilité 0,9 : $H = -0{,}9\log_2 0{,}9 - 0{,}1\log_2 0{,}1 \approx 0{,}47$ bit. Le résultat est plus prévisible : il y a moins d'incertitude.
- Dé équilibré : $H = \log_2 6 \approx 2{,}58$ bits.
- Une issue certaine : $H = 0$.

L'entropie mesure donc l'**incertitude** d'une loi : 0 quand le résultat est connu d'avance, maximale quand tout est également possible.

> **À vous (1).** Calculez l'entropie d'une loi uniforme sur 8 issues, puis d'une loi uniforme sur 1 000 issues.

## Les bornes de l'entropie

Pour une variable à $k$ issues possibles :

$$
0 \leq H(X) \leq \log_2 k
$$

- $H = 0$ exactement quand une issue a la probabilité 1.
- $H = \log_2 k$ exactement quand la loi est **uniforme** : c'est la loi la plus incertaine. Vous l'avez montré avec les multiplicateurs de Lagrange à la semaine 13.

![À gauche, l'entropie d'une pièce en fonction de la probabilité de face p : une courbe en dôme, nulle en p = 0 et p = 1, maximale et égale à 1 bit en p = 0,5 ; le point p = 0,9 est marqué à 0,47 bit. À droite, quatre lois sur quatre issues en diagrammes en barres, de la plus concentrée à l'uniforme, avec leurs entropies : 0, 0,85, 1,75 et 2 bits.](images/entropie.svg 'L’entropie mesure l’incertitude : nulle pour une issue certaine, maximale pour une loi uniforme.')

## L'entropie comme longueur de code

L'entropie a une interprétation très concrète : c'est le nombre moyen de bits nécessaires pour **transmettre** un résultat, avec le meilleur code possible.

Une station météo envoie chaque jour un message parmi quatre : soleil (probabilité $\dfrac{1}{2}$), nuages ($\dfrac{1}{4}$), pluie ($\dfrac{1}{8}$), neige ($\dfrac{1}{8}$).

- Avec un code de longueur fixe, il faut 2 bits par message : 00, 01, 10, 11.
- On peut faire mieux en donnant les codes **courts** aux messages **fréquents** : soleil = 0, nuages = 10, pluie = 110, neige = 111. Aucun code n'est le début d'un autre, donc on peut toujours découper un message reçu.
- Longueur moyenne : $\dfrac{1}{2} \times 1 + \dfrac{1}{4} \times 2 + \dfrac{1}{8} \times 3 + \dfrac{1}{8} \times 3 = 1{,}75$ bit.

Et l'entropie vaut exactement $H = \dfrac{1}{2} \times 1 + \dfrac{1}{4} \times 2 + 2 \times \dfrac{1}{8} \times 3 = 1{,}75$ bit. Le **théorème du codage de source** de Shannon affirme qu'aucun code ne peut faire mieux, en moyenne, que l'entropie. Chaque message de probabilité $p$ reçoit idéalement un code de longueur $-\log_2 p$ : c'est sa surprise. C'est le principe des formats de compression, comme ZIP ou PNG.

> **À vous (2).** Si les quatre temps étaient également probables, quelle serait l'entropie ? Le code « 0, 10, 110, 111 » serait-il encore intéressant ?

## Bits ou nats

En apprentissage automatique, on utilise souvent le logarithme népérien $\ln$ : l'entropie se mesure alors en **nats**. Les deux unités ne diffèrent que d'un facteur : $1 \text{ bit} = \ln 2 \approx 0{,}693$ nat. Une pièce équilibrée a une entropie de 1 bit, ou 0,693 nat. Les bibliothèques (PyTorch, scikit-learn, `scipy.stats.entropy`) utilisent le logarithme népérien par défaut.

## L'entropie en IA

- **Arbres de décision** (bloc 3) : à chaque nœud, on choisit la question qui fait le plus baisser l'entropie des classes : on cherche à rendre les groupes aussi « purs » que possible.
- **Incertitude d'une prédiction** : un classifieur qui donne $(0{,}98 \,;\, 0{,}01 \,;\, 0{,}01)$ est sûr de lui (entropie faible) ; s'il donne $(0{,}34 \,;\, 0{,}33 \,;\, 0{,}33)$, il hésite (entropie proche du maximum $\log_2 3$). On peut ainsi repérer les exemples à faire vérifier par un humain.
- **Modèles de langage** : la « température » rend la loi des mots suivants plus ou moins étalée, c'est-à-dire d'entropie plus ou moins grande.

## En Python

```python
import numpy as np
from scipy.stats import entropy

def H(p):
    p = np.asarray(p, dtype=float)
    p = p[p > 0]                      # convention 0 log 0 = 0
    return -np.sum(p * np.log2(p))

print(H([0.5, 0.5]))                  # 1.0
print(round(H([0.9, 0.1]), 3))        # 0.469
print(round(H([1 / 6] * 6), 3))       # 2.585
print(H([1 / 2, 1 / 4, 1 / 8, 1 / 8]))    # 1.75

# scipy calcule en nats par défaut ; base=2 pour des bits
print(round(entropy([0.5, 0.5]), 3), entropy([0.5, 0.5], base=2))   # 0.693 1.0
```

## À retenir

- La surprise d'un événement de probabilité $p$ vaut $-\log_2 p$ bits ; les surprises d'événements indépendants s'additionnent.
- L'entropie $H = -\sum p(x)\log_2 p(x)$ est la surprise moyenne : elle mesure l'incertitude d'une loi.
- $0 \leq H \leq \log_2 k$ : nulle pour une issue certaine, maximale pour la loi uniforme.
- L'entropie est le nombre moyen minimal de bits pour coder un résultat (Shannon).
- En nats avec $\ln$ : $1 \text{ bit} = 0{,}693$ nat.

## Réponses

**Questions de rappel.**

1. $\log_2 8 = 3$ et $\log_2 \dfrac{1}{4} = -2$.
2. $E[X] = \sum_x x\,P(X = x)$.
3. La loi uniforme : chaque face a la probabilité $\dfrac{1}{6}$.

**À vous (1).** $\log_2 8 = 3$ bits ; $\log_2 1\,000 \approx 9{,}97$ bits.

**À vous (2).** $\log_2 4 = 2$ bits. Le code variable aurait alors une longueur moyenne de $\dfrac{1 + 2 + 3 + 3}{4} = 2{,}25$ bits : pire que le code fixe de 2 bits. Un code n'est efficace que s'il est adapté à la vraie loi ; c'est l'idée de l'entropie croisée, au cours 2.
