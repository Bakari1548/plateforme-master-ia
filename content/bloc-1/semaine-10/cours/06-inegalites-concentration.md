# Les inégalités de concentration

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Énoncez l'inégalité de Bienaymé-Tchebychev (cours 4).
2. Que dit le théorème central limite sur la moyenne $\bar{X}_n$ de $n$ variables indépendantes (cours 5) ?
3. Si $A$ et $B$ sont deux événements, pourquoi a-t-on $P(A \cup B) \leq P(A) + P(B)$ (semaine 9) ?

## Objectifs du cours

- Connaître la famille des **inégalités de concentration** : Markov, Bienaymé-Tchebychev, **Hoeffding**.
- Comprendre pourquoi Hoeffding donne des bornes **exponentiellement** meilleures pour des variables bornées.
- Utiliser la **borne de l'union** pour contrôler plusieurs estimations à la fois.
- Calculer la taille d'un jeu de test qui garantit une précision donnée, et préparer la théorie de l'apprentissage du bloc 2.

## Pourquoi c'est utile en IA

Quand on mesure l'exactitude d'un modèle sur 1 000 exemples de test, on obtient une estimation. À quel point peut-elle se tromper ? Le théorème central limite donne une réponse approchée, valable « pour $n$ assez grand ». Les inégalités de concentration donnent une réponse **garantie**, pour tout $n$, avec une probabilité d'erreur contrôlée. Ce sont les outils de base de la théorie de l'apprentissage : toutes les bornes de généralisation (« avec probabilité au moins 95 %, l'erreur réelle est inférieure à l'erreur d'entraînement plus tant ») reposent sur elles. On s'en servira dès la semaine 15.

## Markov et Tchebychev

La plus simple est l'**inégalité de Markov** : pour une variable **positive** $X$ et tout $a > 0$,

$$P(X \geq a) \leq \frac{\mathbb{E}[X]}{a}$$

Intuition : si la moyenne vaut 10, au plus un dixième de la masse peut se trouver au-delà de 100, sinon la moyenne dépasserait 10. Appliquée à $X = (Y - \mu)^2$, elle redonne **Bienaymé-Tchebychev** (cours 4) :

$$P(|Y - \mu| \geq \varepsilon) \leq \frac{\text{Var}(Y)}{\varepsilon^2}$$

Pour la moyenne $\bar{X}_n$ de $n$ variables indépendantes de variance $\sigma^2$, la borne devient $\dfrac{\sigma^2}{n\varepsilon^2}$ : elle décroît comme $\dfrac{1}{n}$. C'est assez pour démontrer la loi des grands nombres, mais lent.

## L'inégalité de Hoeffding

Si les variables sont **bornées**, on peut faire beaucoup mieux. Soit $X_1, \dots, X_n$ indépendantes, à valeurs dans $[a, b]$, de moyenne commune $\mu$. Alors :

$$P\left(|\bar{X}_n - \mu| \geq \varepsilon\right) \leq 2\exp\left(-\frac{2n\varepsilon^2}{(b - a)^2}\right)$$

La borne décroît **exponentiellement** avec $n$ et avec $\varepsilon^2$, comme le ferait une loi normale, mais elle est garantie pour tout $n$, sans approximation. Pour des variables à valeurs dans $[0, 1]$ (succès ou échec, erreur ou non), elle s'écrit $2e^{-2n\varepsilon^2}$.

**Exemple.** On lance $n = 100$ fois une pièce équilibrée et l'on regarde la fréquence de « pile ».

| Écart $\varepsilon$ | Probabilité exacte | Tchebychev | Hoeffding |
| ------------------- | ------------------ | ---------- | --------- |
| 0,1                 | 0,057              | 0,25       | 0,27      |
| 0,2                 | 0,00008            | 0,0625     | 0,00067   |

Pour un petit écart, les deux bornes se valent (et sont larges). Pour un écart plus grand, Hoeffding est presque cent fois meilleure que Tchebychev : c'est l'effet de l'exponentielle. Aucune des deux n'est exacte, mais toutes deux sont **sûres**.

> **À vous (1).** Avec $n = 1\,000$ lancers et $\varepsilon = 0{,}05$, calculez les bornes de Tchebychev et de Hoeffding. La probabilité exacte vaut environ 0,0017.

## Combien d'exemples de test ?

Hoeffding se retourne facilement. Pour que $P(|\bar{X}_n - \mu| \geq \varepsilon) \leq \delta$, il suffit que $2e^{-2n\varepsilon^2} \leq \delta$, soit :

$$n \geq \frac{\ln(2/\delta)}{2\varepsilon^2}$$

**Exemple.** On veut connaître l'exactitude d'un classifieur à $\pm 2$ points près ($\varepsilon = 0{,}02$), avec une probabilité d'au moins 95 % ($\delta = 0{,}05$). Chaque exemple de test donne 1 (bonne réponse) ou 0. Il faut :

- avec Hoeffding : $n \geq \dfrac{\ln 40}{2 \times 0{,}0004} \approx 4\,612$ exemples ;
- avec Tchebychev (cours 4, en majorant la variance par $\tfrac{1}{4}$) : $n \geq \dfrac{1}{4\delta\varepsilon^2} = 12\,500$ ;
- avec l'approximation du théorème central limite : environ 2 401, mais sans garantie pour un $n$ donné.

Hoeffding est un bon compromis : garanti, et seulement deux fois plus exigeant que l'approximation normale. Retenez l'ordre de grandeur : **pour une précision de $\pm 1/\sqrt{n}$, il faut $n$ exemples**. Avec 100 exemples de test, une différence de 3 points entre deux modèles ne veut presque rien dire.

## Plusieurs estimations à la fois : la borne de l'union

On compare maintenant $K = 10$ modèles sur le même jeu de test, et l'on garde le meilleur. Le danger : avec dix estimations, l'une d'elles peut être trop optimiste par hasard, et c'est justement celle-là qu'on risque de choisir. On veut donc que **toutes** les estimations soient précises en même temps.

La **borne de l'union** dit que la probabilité qu'au moins un événement se produise est au plus la somme de leurs probabilités : $P(A_1 \cup \dots \cup A_K) \leq \sum_k P(A_k)$. Si chaque estimation se trompe de plus de $\varepsilon$ avec probabilité au plus $2e^{-2n\varepsilon^2}$, alors :

$$P\left(\text{au moins un des } K \text{ modèles est mal estimé}\right) \leq 2K e^{-2n\varepsilon^2}$$

et il suffit de $n \geq \dfrac{\ln(2K/\delta)}{2\varepsilon^2}$. Pour $K = 10$ modèles, $\varepsilon = 0{,}02$ et $\delta = 0{,}05$ : $n \approx 7\,490$ exemples, contre 4 612 pour un seul. Le nombre de modèles comparés n'entre que par son **logarithme** : comparer 1 000 modèles ne demande qu'environ deux fois plus d'exemples qu'en comparer un seul.

C'est exactement le raisonnement de la **théorie de l'apprentissage** (semaine 15) : un algorithme qui choisit parmi $K$ modèles possibles (ses hypothèses) peut être trompé par le hasard des données d'entraînement, et la borne de l'union, combinée à Hoeffding, mesure ce risque.

![Pour 100 lancers d'une pièce équilibrée, la probabilité que la fréquence s'écarte de 0,5 d'au moins epsilon, en fonction de epsilon, en échelle logarithmique : la courbe exacte décroît très vite ; la borne de Hoeffding la suit avec la même pente, un peu au-dessus ; la borne de Tchebychev reste bien plus haute et décroît lentement.](images/concentration.svg 'Les deux bornes sont toujours au-dessus de la vraie probabilité, mais celle de Hoeffding décroît exponentiellement, comme elle.')

> **À vous (2).** Combien d'exemples de test faut-il pour comparer 1 000 modèles avec $\varepsilon = 0{,}02$ et $\delta = 0{,}05$ ?

## En Python

```python
import numpy as np
from scipy.stats import binom

n = 100
for eps in [0.1, 0.2]:
    exacte = binom.cdf(n * (0.5 - eps), n, 0.5) + binom.sf(n * (0.5 + eps) - 1, n, 0.5)
    tchebychev = 0.25 / (n * eps**2)
    hoeffding = 2 * np.exp(-2 * n * eps**2)
    print(eps, round(exacte, 5), round(tchebychev, 4), round(hoeffding, 5))
# 0.1 0.05689 0.25 0.27067
# 0.2 8e-05 0.0625 0.00067

def taille_test(eps, delta, K=1):
    """Nombre d'exemples pour que K estimations soient toutes à ±eps près, avec probabilité 1 - delta."""
    return int(np.ceil(np.log(2 * K / delta) / (2 * eps**2)))

print(taille_test(0.02, 0.05), taille_test(0.02, 0.05, K=10))    # 4612 7490
```

## À retenir

- Markov : $P(X \geq a) \leq \mathbb{E}[X]/a$ pour $X \geq 0$ ; Tchebychev en découle, en $1/(n\varepsilon^2)$ pour une moyenne.
- Hoeffding, pour des variables indépendantes à valeurs dans $[a, b]$ : $P(|\bar{X}_n - \mu| \geq \varepsilon) \leq 2e^{-2n\varepsilon^2/(b-a)^2}$, exponentiellement petite.
- Pour une précision $\varepsilon$ avec probabilité $1 - \delta$ : $n \geq \ln(2/\delta)/(2\varepsilon^2)$.
- La borne de l'union contrôle $K$ estimations à la fois, au prix d'un $\ln K$ seulement : c'est la base des bornes de généralisation.

## Réponses

**Questions de rappel.**

1. $P(|Y - \mu| \geq \varepsilon) \leq \dfrac{\text{Var}(Y)}{\varepsilon^2}$ pour tout $\varepsilon > 0$.
2. Que $\sqrt{n}(\bar{X}_n - \mu)/\sigma$ suit approximativement une loi normale centrée réduite quand $n$ est grand.
3. Parce que $P(A \cup B) = P(A) + P(B) - P(A \cap B)$, et que $P(A \cap B) \geq 0$.

**À vous (1).** Tchebychev : $\dfrac{0{,}25}{1\,000 \times 0{,}0025} = 0{,}1$. Hoeffding : $2e^{-2 \times 1\,000 \times 0{,}0025} = 2e^{-5} \approx 0{,}0135$. Hoeffding est sept fois plus précise, mais reste huit fois au-dessus de la vraie valeur.

**À vous (2).** $n \geq \dfrac{\ln(2\,000/0{,}05)}{2 \times 0{,}0004} = \dfrac{\ln 40\,000}{0{,}0008} \approx 13\,246$ exemples, moins de trois fois plus que pour un seul modèle.
