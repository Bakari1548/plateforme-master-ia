# Espérance et variance

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Comment calcule-t-on la moyenne de la série 2, 4, 4, 6 ? Et sa variance (semaine 1, cours 8) ?
2. Quelle est la loi de la somme de deux dés (cours 2) ?
3. Quelle loi suit le nombre de succès en $n$ essais indépendants de probabilité $p$ (cours 3) ?

## Objectifs du cours

- Calculer l'**espérance** d'une variable aléatoire, et l'interpréter comme une moyenne à long terme.
- Utiliser la **linéarité** de l'espérance pour éviter des calculs longs.
- Mesurer la dispersion avec la **variance** et l'**écart-type**, et connaître leurs règles de calcul.
- Connaître l'espérance et la variance des lois de Bernoulli, binomiale et de Poisson.

## Pourquoi c'est utile en IA

Entraîner un modèle, c'est rendre petite une **espérance** : celle de l'erreur sur des données qu'on n'a pas encore vues. L'erreur quadratique moyenne, la précision, le gain moyen d'une décision sont tous des espérances. La **variance**, elle, mesure le risque et l'incertitude : deux stratégies de même gain moyen peuvent être très différentes si l'une est beaucoup plus dispersée. Et le fait que moyenner des variables indépendantes réduit la variance explique pourquoi les ensembles de modèles, comme les forêts aléatoires (bloc 2), marchent si bien.

## L'espérance : une moyenne pondérée par les probabilités

L'**espérance** de $X$ est la moyenne de ses valeurs, chacune pondérée par sa probabilité :

$$
E[X] = \sum_x x\,P(X = x)
$$

On la note aussi $\mu$ (la lettre grecque mu). C'est la valeur moyenne qu'on obtiendrait en répétant l'expérience un très grand nombre de fois, comme on le verra avec la loi des grands nombres en semaine 10.

**Exemple résolu : un dé.** Chaque face a la probabilité $\dfrac{1}{6}$ :

$$
E[X] = \frac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3{,}5
$$

L'espérance n'est pas forcément une valeur possible : un dé ne tombe jamais sur 3,5.

**Exemple résolu : un jeu.** On lance un dé. Sur un 6, on gagne 3 000 francs CFA ; sinon, on perd 500 francs. Le gain $G$ a pour espérance :

$$
E[G] = 3\,000 \times \frac{1}{6} + (-500) \times \frac{5}{6} = 500 - 416{,}67 \approx 83{,}3
$$

En moyenne, on gagne environ 83 francs par partie : le jeu est favorable au joueur. On perd pourtant 5 parties sur 6.

**Le centre de gravité.** Si l'on pose des masses égales aux probabilités sur une règle, aux positions des valeurs, l'espérance est le point où la règle tient en équilibre.

## La linéarité de l'espérance

Deux règles très utiles, toujours vraies :

$$
E[aX + b] = a\,E[X] + b \qquad\qquad E[X + Y] = E[X] + E[Y]
$$

La seconde est vraie **même si $X$ et $Y$ ne sont pas indépendantes**. C'est ce qui la rend si puissante.

**Exemple résolu.** La somme de deux dés a pour espérance $3{,}5 + 3{,}5 = 7$, sans avoir besoin de la loi du cours 2.

**Exemple résolu : l'espérance de la loi binomiale.** Un nombre de succès $X$ de loi $\mathcal{B}(n, p)$ est une somme de $n$ variables de Bernoulli $X_1 + \cdots + X_n$, où $X_i$ vaut 1 si le $i$-ème essai réussit. Chacune a pour espérance $1 \times p + 0 \times (1 - p) = p$. Donc $E[X] = np$. Pour 10 clients qui cliquent avec probabilité $0{,}3$ : 3 clics en moyenne.

**Attention.** Pour une fonction $g$, on a $E[g(X)] = \sum_x g(x)\,P(X = x)$, mais en général $E[g(X)] \neq g(E[X])$. Pour un dé, $E[X^2] = \dfrac{1 + 4 + 9 + 16 + 25 + 36}{6} = \dfrac{91}{6} \approx 15{,}17$, alors que $E[X]^2 = 12{,}25$.

> **À vous (1).** On lance 10 dés. Quelle est l'espérance de la somme ?

## La variance : mesurer la dispersion

Deux variables peuvent avoir la même espérance et être très différentes. La **variance** mesure à quel point $X$ s'écarte de son espérance, en moyenne, en élevant les écarts au carré :

$$
\text{Var}(X) = E\big[(X - \mu)^2\big] = E[X^2] - \mu^2
$$

La seconde formule, souvent plus rapide, se déduit de la première en développant le carré. L'**écart-type** $\sigma = \sqrt{\text{Var}(X)}$ (la lettre grecque sigma) est dans la même unité que $X$.

**Exemple résolu : un dé.** $\text{Var}(X) = E[X^2] - \mu^2 = \dfrac{91}{6} - 12{,}25 = \dfrac{35}{12} \approx 2{,}92$, et $\sigma \approx 1{,}71$.

**Exemple résolu : le jeu.** $E[G^2] = 3\,000^2 \times \dfrac{1}{6} + 500^2 \times \dfrac{5}{6} \approx 1\,708\,333$, donc $\text{Var}(G) \approx 1\,708\,333 - 83{,}3^2 \approx 1\,701\,389$ et $\sigma \approx 1\,304$ francs. L'écart-type est 15 fois plus grand que le gain moyen : c'est un jeu très risqué, où le résultat d'une partie ne dit presque rien de l'espérance.

![Deux diagrammes en bâtons de même espérance 3,5. En haut, un dé ordinaire : six bâtons égaux de 1 à 6. En bas, un dé truqué qui ne donne que 1 ou 6, chacun avec probabilité 1/2. Un triangle marque le point d'équilibre, en 3,5, dans les deux cas. L'écart-type vaut 1,71 en haut et 2,5 en bas.](images/meme-esperance.svg 'Même espérance, dispersions différentes : l’espérance est le point d’équilibre, l’écart-type mesure l’étalement autour.')

## Les règles de la variance

$$
\text{Var}(aX + b) = a^2\,\text{Var}(X)
$$

Ajouter une constante ne change pas la dispersion ; multiplier par $a$ multiplie l'écart-type par $|a|$, donc la variance par $a^2$.

$$
\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y) \quad \text{si } X \text{ et } Y \text{ sont indépendantes}
$$

Contrairement à l'espérance, cette règle exige l'indépendance.

**Les trois lois du cours 3.**

| Loi                            | Espérance | Variance    |
| ------------------------------ | --------- | ----------- |
| Bernoulli $\mathcal{B}(p)$     | $p$       | $p(1 - p)$  |
| Binomiale $\mathcal{B}(n, p)$  | $np$      | $np(1 - p)$ |
| Poisson $\mathcal{P}(\lambda)$ | $\lambda$ | $\lambda$   |

Pour la binomiale, c'est la somme de $n$ variances de Bernoulli indépendantes. Pour Poisson, l'espérance et la variance sont égales : c'est une signature de cette loi, qu'on peut vérifier sur des données.

**Retour à la précision d'un modèle (cours 3).** Pour 1 000 images et une vraie précision de $0{,}9$, le nombre d'images bien classées a pour écart-type $\sqrt{1\,000 \times 0{,}9 \times 0{,}1} \approx 9{,}5$. La précision mesurée a donc un écart-type d'environ $0{,}95$ point de pourcentage : à deux écarts-types, de 88,1 % à 91,9 %, ce qui correspond à l'intervalle du cours 3.

> **À vous (2).** Quelle est la variance de la somme de 10 dés ? Et celle de leur moyenne ?

## Moyenner réduit la variance

Soit $X_1, \ldots, X_k$ des variables indépendantes de même loi, de variance $\sigma^2$. Leur moyenne $\bar{X} = \dfrac{X_1 + \cdots + X_k}{k}$ a pour espérance $\mu$, et pour variance :

$$
\text{Var}(\bar{X}) = \frac{1}{k^2} \times k\,\sigma^2 = \frac{\sigma^2}{k}
$$

L'écart-type est divisé par $\sqrt{k}$. C'est l'idée des **ensembles de modèles** : en moyennant les prédictions de nombreux modèles dont les erreurs sont à peu près indépendantes, on réduit la variance de la prédiction. C'est aussi pourquoi la simulation de Monte-Carlo du cours 5 devient précise quand on augmente le nombre de tirages.

## En Python

```python
import numpy as np
from scipy.stats import binom, poisson

# Le jeu : gain 3 000 sur un 6, perte de 500 sinon
gains = np.array([3000, -500])
probas = np.array([1 / 6, 5 / 6])
esperance = (gains * probas).sum()
variance = ((gains - esperance) ** 2 * probas).sum()
print(round(esperance, 1), round(np.sqrt(variance)))    # 83.3 1304

# Vérification par simulation de 1 000 000 de parties
rng = np.random.default_rng(0)
des = rng.integers(1, 7, size=1_000_000)
G = np.where(des == 6, 3000, -500)
print(round(G.mean(), 1), round(G.std()))               # ≈ 83 ≈ 1304

# Les lois du cours 3 : mean() et var()
print(binom.mean(10, 0.3), binom.var(10, 0.3))          # 3.0 2.1
print(poisson.mean(3), poisson.var(3))                  # 3.0 3.0

# Moyenner 25 dés : l'écart-type est divisé par 5
moyennes = rng.integers(1, 7, size=(100_000, 25)).mean(axis=1)
print(round(des.std(), 2), round(moyennes.std(), 3))    # ≈ 1.71 ≈ 0.342
```

## À retenir

- Espérance : $E[X] = \sum_x x\,P(X = x)$, la moyenne à long terme et le point d'équilibre de la loi.
- Linéarité : $E[aX + b] = aE[X] + b$ et $E[X + Y] = E[X] + E[Y]$, même sans indépendance. Mais $E[g(X)] \neq g(E[X])$ en général.
- Variance : $\text{Var}(X) = E[(X - \mu)^2] = E[X^2] - \mu^2$ ; écart-type $\sigma = \sqrt{\text{Var}(X)}$.
- $\text{Var}(aX + b) = a^2\text{Var}(X)$ ; pour des variables indépendantes, les variances s'additionnent, et la moyenne de $k$ variables a une variance divisée par $k$.
- Bernoulli : $p$ et $p(1 - p)$ ; binomiale : $np$ et $np(1 - p)$ ; Poisson : $\lambda$ et $\lambda$.

## Réponses

**Questions de rappel.**

1. Moyenne : $\dfrac{2 + 4 + 4 + 6}{4} = 4$. Variance : la moyenne des carrés des écarts, $\dfrac{4 + 0 + 0 + 4}{4} = 2$.
2. $P(S = k) = \dfrac{k - 1}{36}$ pour $k \leq 7$ et $\dfrac{13 - k}{36}$ pour $k \geq 7$.
3. La loi binomiale $\mathcal{B}(n, p)$.

**À vous (1).** Par linéarité : $10 \times 3{,}5 = 35$.

**À vous (2).** Les dés sont indépendants : la variance de la somme vaut $10 \times \dfrac{35}{12} \approx 29{,}2$. La moyenne est la somme divisée par 10 : sa variance est divisée par $10^2$, soit environ $0{,}29$.
