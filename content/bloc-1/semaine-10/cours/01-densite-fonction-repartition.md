# Densité et fonction de répartition

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que représente l'intégrale $\displaystyle\int_a^b f(x)\,dx$ sur le graphique de $f$ (semaine 1, cours 4) ?
2. Que vaut $\displaystyle\int_0^1 2x\,dx$ ?
3. Comment calcule-t-on l'espérance d'une variable aléatoire discrète (semaine 9, cours 4) ?

## Objectifs du cours

- Comprendre pourquoi une variable continue a une probabilité nulle de prendre une valeur exacte.
- Décrire une variable continue par sa **densité**, et calculer des probabilités comme des **aires**.
- Passer de la densité à la **fonction de répartition** et inversement, et lire des **quantiles** comme la médiane.
- Calculer l'espérance et la variance d'une variable continue.

## Pourquoi c'est utile en IA

La plupart des données réelles sont continues : une taille, une tension artérielle, un temps de réponse, l'intensité d'un pixel normalisée entre 0 et 1. Pour les modéliser, il faut remplacer les tableaux de probabilités de la semaine 9 par des fonctions : les densités. Les modèles génératifs, qui produisent des images ou des sons, apprennent précisément une densité de probabilité ; la détection d'anomalies signale les points où la densité est très faible.

## Pourquoi P(X = x) vaut 0

Choisissons un nombre au hasard entre 0 et 1, uniformément. Quelle est la probabilité de tomber exactement sur $0{,}5$ ? Il y a une infinité de nombres possibles, tous aussi probables : si chacun avait une probabilité strictement positive, leur somme serait infinie, alors qu'elle doit valoir 1. Donc $P(X = 0{,}5) = 0$, et de même pour toute valeur précise.

Pour une **variable continue**, ce qui a du sens, ce sont les probabilités d'**intervalles** : $P(0{,}4 \leq X \leq 0{,}6) = 0{,}2$. Et comme les points isolés ne comptent pas, $P(X \leq x)$ et $P(X < x)$ sont égales.

## La densité : la probabilité est une aire

Faisons un histogramme de beaucoup de valeurs simulées, en divisant la hauteur de chaque barre par le nombre de valeurs et par la largeur de la barre. L'**aire** de chaque barre est alors la proportion de valeurs qui tombent dedans. Quand le nombre de valeurs augmente et que les barres s'affinent, le haut de l'histogramme dessine une courbe lisse : la **densité** $f$.

Une densité vérifie deux conditions :

$$
f(x) \geq 0 \quad \text{pour tout } x, \qquad \int_{-\infty}^{+\infty} f(x)\,dx = 1
$$

Et les probabilités se calculent comme des aires sous la courbe :

$$
P(a \leq X \leq b) = \int_a^b f(x)\,dx
$$

**Attention :** $f(x)$ n'est pas une probabilité. C'est une probabilité **par unité de longueur**, et elle peut dépasser 1. Par exemple, un nombre uniforme entre 0 et $0{,}5$ a une densité égale à 2 sur cet intervalle.

**Exemple résolu.** On pose $f(x) = 2x$ pour $0 \leq x \leq 1$, et $f(x) = 0$ ailleurs. Ce pourrait être la proportion de surface traitée par un produit, plus souvent proche de 1 que de 0.

1. C'est bien une densité : $f \geq 0$, et $\displaystyle\int_0^1 2x\,dx = \big[x^2\big]_0^1 = 1$.
2. $P(X \leq 0{,}5) = \displaystyle\int_0^{0{,}5} 2x\,dx = 0{,}5^2 = 0{,}25$.
3. $P(0{,}5 \leq X \leq 1) = 1 - 0{,}25 = 0{,}75$ : les grandes valeurs sont trois fois plus probables.

![À gauche, un histogramme normalisé de 100 000 valeurs tirées selon la densité 2x entre 0 et 1, et la droite f(x) = 2x qui épouse le haut des barres. À droite, la même densité avec l'aire sous la courbe entre 0 et 0,5 coloriée : c'est un triangle d'aire 0,25.](images/densite-aire.svg 'Un histogramme normalisé se rapproche de la densité ; une probabilité est une aire sous la courbe.')

## La fonction de répartition

Comme en semaine 9, la **fonction de répartition** est $F(x) = P(X \leq x)$. Pour une variable continue, c'est l'aire sous la densité à gauche de $x$ :

$$
F(x) = \int_{-\infty}^{x} f(t)\,dt
$$

Ce n'est plus un escalier, mais une courbe continue qui monte de 0 à 1. Et la dérivée de $F$ redonne la densité : $F'(x) = f(x)$. La densité dit où la probabilité est **concentrée** ; la fonction de répartition dit combien il y en a **à gauche**.

Pour notre exemple : $F(x) = x^2$ sur $[0, 1]$, avec $F(x) = 0$ avant 0 et $F(x) = 1$ après 1. On retrouve $P(X \leq 0{,}5) = F(0{,}5) = 0{,}25$, et $P(a \leq X \leq b) = F(b) - F(a)$.

## Les quantiles et la médiane

Le **quantile** d'ordre $q$ est la valeur $x_q$ telle que $F(x_q) = q$ : une proportion $q$ des valeurs est en dessous. La **médiane** est le quantile d'ordre $0{,}5$ : la moitié des valeurs est en dessous.

Pour $f(x) = 2x$ : la médiane vérifie $x^2 = 0{,}5$, soit $x = \sqrt{0{,}5} \approx 0{,}707$. Le quantile d'ordre $0{,}9$ vérifie $x^2 = 0{,}9$, soit $x \approx 0{,}949$ : 90 % des valeurs sont en dessous de $0{,}949$.

> **À vous (1).** Pour la même densité $f(x) = 2x$, calculez $P(0{,}2 \leq X \leq 0{,}6)$ avec la fonction de répartition.

## Espérance et variance

Les formules de la semaine 9 restent valables, en remplaçant la somme par une intégrale et les probabilités $P(X = x)$ par $f(x)\,dx$ :

$$
E[X] = \int x\,f(x)\,dx, \qquad \text{Var}(X) = E\big[(X - \mu)^2\big] = E[X^2] - \mu^2
$$

Les règles de calcul (linéarité de l'espérance, $\text{Var}(aX + b) = a^2\text{Var}(X)$, additivité de la variance pour des variables indépendantes) sont les mêmes.

**Exemple résolu.** Pour $f(x) = 2x$ sur $[0, 1]$ :

1. $E[X] = \displaystyle\int_0^1 x \times 2x\,dx = \left[\frac{2x^3}{3}\right]_0^1 = \frac{2}{3} \approx 0{,}667$.
2. $E[X^2] = \displaystyle\int_0^1 2x^3\,dx = \frac{1}{2}$, donc $\text{Var}(X) = \dfrac{1}{2} - \dfrac{4}{9} = \dfrac{1}{18} \approx 0{,}056$ et $\sigma \approx 0{,}236$.

L'espérance ($0{,}667$) est plus petite que la médiane ($0{,}707$) : la longue pente vers les petites valeurs tire la moyenne vers la gauche.

> **À vous (2).** Un nombre $X$ est tiré uniformément entre 0 et 1, de densité $f(x) = 1$ sur $[0, 1]$. Calculez $E[X]$ et $\text{Var}(X)$.

## Simuler selon une densité

Comment tirer des nombres selon la densité $2x$ ? Une méthode générale : on tire $U$ uniforme entre 0 et 1, puis on calcule $X = F^{-1}(U)$, l'inverse de la fonction de répartition. Ici $F(x) = x^2$, donc $X = \sqrt{U}$. Cette **méthode de l'inverse** fonctionne pour toute loi dont on sait inverser $F$.

## En Python

```python
import numpy as np
from scipy.integrate import quad

f = lambda x: 2 * x                              # la densité sur [0, 1]
print(quad(f, 0, 1)[0])                          # 1.0 : l'aire totale
print(quad(f, 0, 0.5)[0])                        # 0.25 : P(X ≤ 0,5)
print(quad(lambda x: x * f(x), 0, 1)[0])         # 0.666... : l'espérance

# Simulation par la méthode de l'inverse : X = √U
rng = np.random.default_rng(0)
X = np.sqrt(rng.random(100_000))
print((X <= 0.5).mean())                         # ≈ 0.25
print(X.mean(), X.var())                         # ≈ 0.667 ≈ 0.0556
print(np.median(X), np.quantile(X, 0.9))         # ≈ 0.707 ≈ 0.949

# L'histogramme normalisé approche la densité
hauteurs, bords = np.histogram(X, bins=10, range=(0, 1), density=True)
centres = (bords[:-1] + bords[1:]) / 2
print(np.abs(hauteurs - f(centres)).max() < 0.05)   # True
```

L'option `density=True` de `np.histogram` (et de `plt.hist`) divise les hauteurs comme on l'a décrit : l'aire totale des barres vaut 1, et l'histogramme se compare directement à la densité.

## À retenir

- Pour une variable continue, $P(X = x) = 0$ : on calcule des probabilités d'intervalles.
- La densité $f$ est positive, d'intégrale 1, et $P(a \leq X \leq b) = \displaystyle\int_a^b f(x)\,dx$ ; $f(x)$ peut dépasser 1.
- La fonction de répartition $F(x) = P(X \leq x)$ est l'aire à gauche de $x$ ; $F' = f$ et $P(a \leq X \leq b) = F(b) - F(a)$.
- Le quantile d'ordre $q$ vérifie $F(x_q) = q$ ; la médiane est le quantile d'ordre $0{,}5$.
- $E[X] = \displaystyle\int x\,f(x)\,dx$ ; les règles de calcul de la semaine 9 restent valables.

## Réponses

**Questions de rappel.**

1. L'aire sous la courbe de $f$, entre $a$ et $b$ (comptée négativement là où $f$ est négative).
2. $\big[x^2\big]_0^1 = 1$.
3. $E[X] = \sum_x x\,P(X = x)$.

**À vous (1).** $F(0{,}6) - F(0{,}2) = 0{,}36 - 0{,}04 = 0{,}32$.

**À vous (2).** $E[X] = \displaystyle\int_0^1 x\,dx = \frac{1}{2}$ et $E[X^2] = \displaystyle\int_0^1 x^2\,dx = \frac{1}{3}$, donc $\text{Var}(X) = \dfrac{1}{3} - \dfrac{1}{4} = \dfrac{1}{12} \approx 0{,}083$.
