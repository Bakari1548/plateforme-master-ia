# Le théorème central limite

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Que dit la loi des grands nombres sur la moyenne $\bar{X}_n$ (cours 4) ?
2. Quelle proportion des valeurs d'une loi normale se trouve à moins de $1{,}96$ écart-type de la moyenne (cours 2) ?
3. Comment standardise-t-on une variable de moyenne $\mu$ et d'écart-type $\sigma$ (cours 2) ?

## Objectifs du cours

- Énoncer le **théorème central limite** : la moyenne de nombreuses variables indépendantes suit approximativement une loi normale, quelle que soit leur loi de départ.
- L'utiliser pour calculer des probabilités sur des moyennes et des sommes.
- Construire un premier **intervalle de confiance** pour une moyenne, et calculer une **taille d'échantillon**.
- Comprendre pourquoi la loi normale est partout, et quand elle ne l'est pas.

## Pourquoi c'est utile en IA

C'est l'objectif de la semaine : comprendre pourquoi la loi normale est partout. Le théorème central limite explique pourquoi tant de grandeurs réelles ont une forme de cloche, pourquoi on suppose souvent que le bruit des données est normal, et pourquoi on peut donner une marge d'erreur à une précision mesurée, à un résultat de test A/B ou à une estimation de Monte-Carlo. C'est l'outil qui transforme une moyenne en une affirmation chiffrée et nuancée : « la précision est de 90 %, à $\pm\,1{,}9$ point près ».

## L'énoncé

La loi des grands nombres dit que la moyenne $\bar{X}_n$ se rapproche de $\mu$. Le **théorème central limite** dit **comment** elle fluctue autour de $\mu$.

Soit $X_1, \ldots, X_n$ des variables **indépendantes et de même loi**, d'espérance $\mu$ et d'écart-type $\sigma$ fini. Quand $n$ est grand :

$$
\bar{X}_n \approx \mathcal{N}\!\left(\mu,\ \frac{\sigma^2}{n}\right), \qquad \text{autrement dit} \qquad \frac{\bar{X}_n - \mu}{\sigma / \sqrt{n}} \approx \mathcal{N}(0, 1)
$$

De même, la somme $X_1 + \cdots + X_n$ suit approximativement $\mathcal{N}(n\mu,\ n\sigma^2)$.

Le point remarquable est **« quelle que soit la loi de départ »** : uniforme, exponentielle, Bernoulli, lancers de dé… La loi d'origine peut être plate, dissymétrique, ne prendre que deux valeurs : la moyenne finit toujours par avoir une forme de cloche. La moyenne et l'écart-type de départ sont les seules informations qui survivent.

La quantité $\dfrac{\sigma}{\sqrt{n}}$, l'écart-type de la moyenne, s'appelle l'**erreur type**.

![Quatre histogrammes de moyennes de n variables exponentielles de paramètre 1, pour n = 1, 2, 5 et 30, chacun avec en surimpression la densité normale de même moyenne et de même écart-type. Pour n = 1, l'histogramme est très dissymétrique et ne ressemble pas à la cloche. Pour n = 5, il s'en rapproche. Pour n = 30, il colle presque parfaitement à la cloche.](images/tcl-exponentielle.svg 'En partant d’une loi très dissymétrique, la moyenne de 30 variables a déjà une forme de cloche.')

**À partir de quel $n$ ?** On cite souvent « $n \geq 30$ », mais cela dépend de la loi de départ : pour des lancers de dé, déjà symétriques, 5 suffisent ; pour une loi très dissymétrique, il en faut davantage.

## Calculer des probabilités sur une moyenne

**Exemple résolu : 1 000 dés.** Au cours 4, Bienaymé-Tchebychev majorait par $0{,}29$ la probabilité que la moyenne de 1 000 dés s'écarte de $3{,}5$ d'au moins $0{,}1$, alors que la simulation donnait $0{,}065$.

1. L'erreur type vaut $\sqrt{\dfrac{2{,}92}{1\,000}} \approx 0{,}054$.
2. Un écart de $0{,}1$ correspond à $\dfrac{0{,}1}{0{,}054} \approx 1{,}85$ erreur type.
3. $P(|Z| \geq 1{,}85) = 2\big(1 - \Phi(1{,}85)\big) \approx 0{,}064$.

Le théorème central limite retrouve la valeur simulée.

**Exemple résolu : la précision d'un modèle.** Un modèle de vraie précision 90 % est testé sur 1 000 images. Le nombre d'images bien classées est une somme de 1 000 variables de Bernoulli : il suit approximativement $\mathcal{N}(900,\ 90)$, d'écart-type $\sqrt{90} \approx 9{,}5$. Dans 95 % des cas, il est entre $900 - 1{,}96 \times 9{,}5 \approx 881$ et $919$ : on retrouve l'intervalle de la loi binomiale exacte (881 à 918, semaine 9). Pour une binomiale, l'approximation est bonne quand $np$ et $n(1 - p)$ dépassent tous deux une dizaine.

> **À vous (1).** Un serveur traite des requêtes dont la durée moyenne est de 2 secondes, avec un écart-type de 2 secondes. Quelle est la probabilité que 100 requêtes prennent au total plus de 230 secondes ?

## Un premier intervalle de confiance

Retournons la question. On a un échantillon de $n$ valeurs, de moyenne $\bar{x}$ et d'écart-type $s$, et on veut estimer l'espérance $\mu$ inconnue. D'après le théorème central limite, $\bar{X}_n$ est à moins de $1{,}96$ erreur type de $\mu$ dans 95 % des cas. D'où l'**intervalle de confiance à 95 %** :

$$
\bar{x} \pm 1{,}96\,\frac{s}{\sqrt{n}}
$$

**Exemple résolu.** Dans le jeu `diabetes`, les 442 patients ont un indice de masse corporelle moyen de $26{,}38$, avec un écart-type de $4{,}42$. L'erreur type vaut $\dfrac{4{,}42}{\sqrt{442}} \approx 0{,}21$, et l'intervalle est $26{,}38 \pm 0{,}41$, soit de $25{,}97$ à $26{,}79$. Si ces patients sont représentatifs d'une population plus large, l'indice moyen de cette population est très probablement dans cet intervalle. La semaine 12 précisera ce que « très probablement » veut dire exactement.

**La taille d'échantillon.** Pour estimer une proportion à $\pm\,0{,}02$ près avec 95 % de confiance, il faut $1{,}96\sqrt{\dfrac{p(1 - p)}{n}} \leq 0{,}02$. Dans le pire cas $p = 0{,}5$, cela donne $n \geq \left(\dfrac{1{,}96}{0{,}02}\right)^2 \times 0{,}25 \approx 2\,400$ personnes. C'est pour cela que les sondages interrogent souvent environ 1 000 à 2 000 personnes.

> **À vous (2).** Combien de personnes faut-il interroger pour estimer une proportion à $\pm\,0{,}01$ près, avec 95 % de confiance ?

## Pourquoi la loi normale est partout

Beaucoup de grandeurs réelles sont la **somme de nombreux petits effets indépendants** : la taille d'une personne dépend de centaines de gènes et de facteurs d'environnement ; une erreur de mesure additionne de multiples petites perturbations ; le bruit d'un capteur résulte de l'agitation de milliards d'électrons. Le théorème central limite dit que de telles sommes ont une forme de cloche. Voilà pourquoi la loi normale est si fréquente, et pourquoi on la choisit souvent pour modéliser le bruit, par exemple dans la régression (semaine 11).

**Quand elle ne l'est pas.** Le théorème a des hypothèses, et la réalité ne les respecte pas toujours :

- des effets qui se **multiplient** au lieu de s'additionner (une croissance en pourcentage, des revenus) donnent plutôt une loi dissymétrique, dont le logarithme est normal ;
- des effets **dépendants** (une crise qui frappe tous les marchés à la fois) cassent l'hypothèse d'indépendance ;
- des lois à **queues très épaisses** (comme Cauchy, cours 4) n'obéissent pas au théorème.

Vérifiez donc toujours, avec un histogramme ou un diagramme quantile-quantile, avant de supposer des données normales.

## En Python

```python
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(0)

# Moyennes de 30 exponentielles : une cloche, malgré une loi de départ dissymétrique
moyennes = rng.exponential(scale=1, size=(200_000, 30)).mean(axis=1)
print(moyennes.mean().round(3), moyennes.std().round(3), round(1 / np.sqrt(30), 3))   # ≈ 1.0 ≈ 0.183 0.183

# 1 000 dés : probabilité d'un écart d'au moins 0,1
erreur_type = np.sqrt(35 / 12 / 1000)
print(round(2 * norm.sf(0.1 / erreur_type), 3))       # 0.064

# Intervalle de confiance à 95 % pour l'indice de masse corporelle moyen
from sklearn.datasets import load_diabetes
imc = load_diabetes(scaled=False, as_frame=True).frame["bmi"].to_numpy()
marge = 1.96 * imc.std(ddof=1) / np.sqrt(len(imc))
print(round(imc.mean(), 2), round(marge, 2))          # 26.38 0.41

# Taille d'échantillon pour une proportion à ± 0,02
print(int(np.ceil((1.96 / 0.02) ** 2 * 0.25)))        # 2401
```

Pour l'intervalle de confiance, on utilise l'écart-type avec `ddof=1` (division par $n - 1$) : c'est l'estimation habituelle de $\sigma$ à partir d'un échantillon, que la semaine 11 justifiera.

## À retenir

- Théorème central limite : pour $n$ variables indépendantes de même loi, d'espérance $\mu$ et d'écart-type $\sigma$, $\bar{X}_n \approx \mathcal{N}\!\left(\mu, \dfrac{\sigma^2}{n}\right)$, **quelle que soit la loi de départ**.
- L'erreur type $\dfrac{\sigma}{\sqrt{n}}$ mesure la précision d'une moyenne.
- Intervalle de confiance à 95 % pour une espérance : $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ ; pour une proportion à $\pm\,e$ près, il faut environ $n = \left(\dfrac{1{,}96}{e}\right)^2 \times 0{,}25$.
- La loi normale est partout parce que beaucoup de grandeurs sont des sommes de petits effets indépendants. Mais vérifiez : effets multiplicatifs, dépendances et queues épaisses font exception.

## Réponses

**Questions de rappel.**

1. Elle se rapproche de l'espérance $\mu$ quand $n$ grandit.
2. 95 %.
3. $Z = \dfrac{X - \mu}{\sigma}$.

**À vous (1).** La durée totale a pour moyenne $100 \times 2 = 200$ s et pour écart-type $\sqrt{100} \times 2 = 20$ s. 230 s est à $\dfrac{30}{20} = 1{,}5$ écart-type : $P(Z > 1{,}5) \approx 0{,}067$.

**À vous (2).** $\left(\dfrac{1{,}96}{0{,}01}\right)^2 \times 0{,}25 \approx 9\,604$ : diviser la marge par deux demande quatre fois plus de personnes.
