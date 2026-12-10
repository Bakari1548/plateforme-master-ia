# La loi des grands nombres

Durée : 70 min

## Pour commencer : trois questions de rappel

1. Que vaut la variance de la moyenne de $n$ variables indépendantes de variance $\sigma^2$ (semaine 9, cours 4) ?
2. Quelle est l'espérance d'un lancer de dé ? Et sa variance ?
3. Comment la marge d'une estimation de Monte-Carlo évolue-t-elle avec le nombre de tirages (semaine 9, cours 5) ?

## Objectifs du cours

- Énoncer la **loi des grands nombres** : la moyenne d'un grand échantillon se rapproche de l'espérance.
- La démontrer avec l'**inégalité de Bienaymé-Tchebychev**.
- Éviter deux erreurs : croire que le hasard « compense », et oublier que certaines lois n'ont pas d'espérance.
- Comprendre pourquoi cette loi justifie l'apprentissage à partir de données.

## Pourquoi c'est utile en IA

On n'entraîne jamais un modèle sur toutes les données possibles, seulement sur un échantillon. On ne mesure jamais sa vraie erreur, seulement son erreur moyenne sur un jeu de test. Pourquoi a-t-on le droit de faire confiance à ces moyennes ? Parce que la loi des grands nombres garantit qu'une moyenne calculée sur beaucoup d'exemples indépendants se rapproche de la vraie espérance. C'est aussi elle qui justifie la méthode de Monte-Carlo de la semaine 9, et la descente de gradient par mini-lots du bloc 2.

## L'énoncé

Soit $X_1, X_2, \ldots, X_n$ des variables **indépendantes et de même loi**, d'espérance $\mu$ et de variance $\sigma^2$ finie. On note leur moyenne :

$$
\bar{X}_n = \frac{X_1 + X_2 + \cdots + X_n}{n}
$$

La **loi des grands nombres** dit que $\bar{X}_n$ se rapproche de $\mu$ quand $n$ grandit : pour tout écart $\varepsilon > 0$, aussi petit soit-il,

$$
P\big(|\bar{X}_n - \mu| \geq \varepsilon\big) \longrightarrow 0 \quad \text{quand } n \to \infty
$$

Autrement dit, avec assez de données, la moyenne observée est très probablement très proche de l'espérance.

**Le cas des fréquences.** Si $X_i$ vaut 1 quand un événement $A$ se produit et 0 sinon, $\bar{X}_n$ est la fréquence de $A$ sur $n$ essais, et $\mu = P(A)$. La loi des grands nombres dit donc que **la fréquence tend vers la probabilité**. C'est ce qui donne un sens concret au mot « probabilité », et ce qui justifie toutes les simulations de la semaine 9.

![La moyenne courante de lancers de dé, pour cinq suites de lancers, en fonction du nombre de lancers de 1 à 10 000, en échelle logarithmique. Au début, les cinq courbes partent dans tous les sens entre 1 et 6 ; puis elles se resserrent toutes autour de la droite horizontale 3,5. Deux courbes en pointillés, à 3,5 plus ou moins deux écarts-types de la moyenne, forment un entonnoir qui se referme.](images/loi-grands-nombres.svg 'Cinq suites de lancers de dé : chaque moyenne courante finit par se stabiliser autour de l’espérance 3,5.')

## Pourquoi c'est vrai : l'inégalité de Bienaymé-Tchebychev

Pour toute variable $Y$ d'espérance $\mu$ et de variance $\text{Var}(Y)$, et tout $\varepsilon > 0$ :

$$
P\big(|Y - \mu| \geq \varepsilon\big) \leq \frac{\text{Var}(Y)}{\varepsilon^2}
$$

C'est l'**inégalité de Bienaymé-Tchebychev** : une variable de petite variance s'écarte rarement de sa moyenne. Elle est valable pour **n'importe quelle** loi, ce qui la rend souvent grossière, mais très générale.

**La démonstration de la loi des grands nombres** tient en deux lignes. On l'applique à $Y = \bar{X}_n$, d'espérance $\mu$ et de variance $\dfrac{\sigma^2}{n}$ (semaine 9) :

$$
P\big(|\bar{X}_n - \mu| \geq \varepsilon\big) \leq \frac{\sigma^2}{n\,\varepsilon^2}
$$

Le membre de droite tend vers 0 quand $n$ grandit : c'est terminé.

**Exemple résolu.** On lance 1 000 dés ($\mu = 3{,}5$, $\sigma^2 = \dfrac{35}{12} \approx 2{,}92$). Quelle est la probabilité que leur moyenne s'écarte de $3{,}5$ d'au moins $0{,}1$ ?

1. Bienaymé-Tchebychev donne une majoration : $\dfrac{2{,}92}{1\,000 \times 0{,}01} \approx 0{,}29$.
2. Une simulation de 100 000 séries de 1 000 dés donne en réalité environ $0{,}065$.

La borne est vraie, mais pessimiste : elle ne sait rien de la forme de la loi. Le théorème central limite du cours 5 donnera la bonne valeur.

> **À vous (1).** On lance 10 000 fois une pièce équilibrée. Majorez avec Bienaymé-Tchebychev la probabilité que la fréquence de « pile » s'écarte de $0{,}5$ d'au moins $0{,}01$.

## Deux erreurs à éviter

**Le hasard ne compense pas.** Après dix « pile » de suite, beaucoup pensent que « face » est devenu plus probable, pour rétablir l'équilibre. C'est faux : la pièce n'a pas de mémoire, et la probabilité reste $0{,}5$. La loi des grands nombres ne dit pas que les **nombres** de pile et de face s'égalisent ; elle dit que leurs **proportions** se rapprochent. Dans la simulation du code ci-dessous, l'écart entre le nombre de pile et $\dfrac{n}{2}$ vaut 5 après 100 lancers, 23 après 10 000, et 267 après un million : l'écart absolu a grandi, mais divisé par $n$, il est passé de $0{,}05$ à $0{,}0003$. Les premiers lancers ne sont pas compensés : ils sont **noyés** dans la masse.

**Il faut une espérance finie.** La loi de Cauchy a une densité en cloche, $\dfrac{1}{\pi(1 + x^2)}$, mais des queues si épaisses que son espérance n'existe pas : l'intégrale $\displaystyle\int |x|\,f(x)\,dx$ est infinie. Sa moyenne courante ne se stabilise jamais : régulièrement, une valeur énorme la fait sauter. Dans la pratique, des données avec des valeurs extrêmes très fréquentes (certains revenus, certaines pertes financières) demandent la même prudence : leur moyenne peut converger très lentement.

> **À vous (2).** Une roulette est tombée 8 fois de suite sur rouge. Quelle est la probabilité qu'elle tombe sur rouge au prochain coup, si elle est équilibrée (18 rouges, 18 noirs, 1 zéro) ?

## Le lien avec l'IA : le risque empirique

Le but d'un modèle $h$ est d'avoir une petite **erreur en moyenne sur toutes les données possibles** : c'est le **risque** $R(h) = E[L(h, X)]$, une espérance qu'on ne peut pas calculer. On dispose seulement de $n$ exemples, et on calcule le **risque empirique** :

$$
\hat{R}(h) = \frac{1}{n}\sum_{i=1}^{n} L(h, x_i)
$$

Si les exemples sont indépendants et tirés de la même loi que les futures données, la loi des grands nombres dit que $\hat{R}(h)$ se rapproche de $R(h)$ quand $n$ grandit. C'est ce qui justifie :

- d'**évaluer** un modèle sur un jeu de test : avec assez d'exemples, l'erreur de test est proche de la vraie erreur ;
- d'**entraîner** un modèle en minimisant l'erreur moyenne sur les données d'entraînement ;
- la **descente de gradient stochastique** : le gradient moyen sur un mini-lot d'exemples est une estimation du vrai gradient.

Les hypothèses comptent : si les données de test ne ressemblent pas aux données réelles (une autre population, une autre époque), la loi des grands nombres ne protège de rien.

## En Python

```python
import numpy as np

rng = np.random.default_rng(0)

# La moyenne courante de 10 000 lancers de dé
des = rng.integers(1, 7, size=10_000)
moyennes = des.cumsum() / np.arange(1, 10_001)
print(moyennes[[9, 99, 999, 9_999]].round(3))         # se rapproche de 3.5

# Bienaymé-Tchebychev contre la réalité : 1 000 dés, écart d'au moins 0,1
borne = (35 / 12) / (1000 * 0.1 ** 2)
series = rng.integers(1, 7, size=(100_000, 1000)).mean(axis=1)
print(round(borne, 2), (np.abs(series - 3.5) >= 0.1).mean())   # 0.29 ≈ 0.065

# Le hasard ne compense pas : l'écart absolu grandit, la proportion converge
piles = rng.integers(0, 2, size=1_000_000).cumsum()
for n in (100, 10_000, 1_000_000):
    print(n, abs(piles[n - 1] - n / 2), abs(piles[n - 1] / n - 0.5))

# La loi de Cauchy : pas d'espérance, pas de convergence
cauchy = rng.standard_cauchy(1_000_000).cumsum() / np.arange(1, 1_000_001)
print(cauchy[[999, 99_999, 999_999]].round(2))        # ne se stabilise pas
```

## À retenir

- Loi des grands nombres : pour des variables indépendantes de même loi et de variance finie, la moyenne $\bar{X}_n$ se rapproche de l'espérance $\mu$ ; la fréquence d'un événement se rapproche de sa probabilité.
- Bienaymé-Tchebychev : $P(|Y - \mu| \geq \varepsilon) \leq \dfrac{\text{Var}(Y)}{\varepsilon^2}$, toujours vrai mais souvent grossier ; appliqué à $\bar{X}_n$, il démontre la loi.
- Le hasard ne compense pas : les proportions convergent, pas les effectifs.
- Sans espérance finie (loi de Cauchy), la moyenne ne converge pas.
- En IA, la loi justifie de remplacer le risque par le risque empirique, à condition que les données soient indépendantes et représentatives.

## Réponses

**Questions de rappel.**

1. $\dfrac{\sigma^2}{n}$.
2. Espérance $3{,}5$, variance $\dfrac{35}{12} \approx 2{,}92$.
3. Elle diminue comme $\dfrac{1}{\sqrt{N}}$.

**À vous (1).** La fréquence a pour variance $\dfrac{0{,}25}{10\,000}$. La borne vaut $\dfrac{0{,}25}{10\,000 \times 0{,}0001} = 0{,}25$. (La vraie probabilité est bien plus petite, environ $0{,}046$.)

**À vous (2).** $\dfrac{18}{37} \approx 0{,}486$, comme à chaque coup : les huit rouges précédents ne changent rien.
