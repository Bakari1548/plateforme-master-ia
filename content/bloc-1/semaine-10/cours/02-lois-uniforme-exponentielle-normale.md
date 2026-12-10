# Lois uniforme, exponentielle et normale

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Comment calcule-t-on $P(a \leq X \leq b)$ à partir de la densité ? Et à partir de la fonction de répartition (cours 1) ?
2. Une boîte reçoit en moyenne 3 messages par heure : quelle loi suit le nombre de messages en une heure (semaine 9, cours 3) ?
3. Que vaut $\text{Var}(aX + b)$ (semaine 9, cours 4) ?

## Objectifs du cours

- Connaître trois lois continues incontournables : **uniforme**, **exponentielle** et **normale**.
- Calculer leurs probabilités, espérances et variances, à la main et avec `scipy.stats`.
- **Standardiser** une variable normale et utiliser la règle des 68-95-99,7.
- Savoir quand utiliser chacune.

## Pourquoi c'est utile en IA

Ces trois lois sont partout dans l'apprentissage automatique. Les poids d'un réseau de neurones sont initialisés au hasard selon une loi uniforme ou normale. Les modèles de diffusion, qui génèrent des images, partent d'un bruit normal qu'ils transforment petit à petit. Les temps entre deux requêtes sur un serveur suivent souvent une loi exponentielle. Et la loi normale est l'hypothèse cachée derrière l'erreur quadratique moyenne de la régression, comme vous le verrez en semaine 11.

## La loi uniforme : aucune valeur n'est favorisée

Une variable suit la **loi uniforme** sur $[a, b]$, notée $\mathcal{U}(a, b)$, si toutes les positions de l'intervalle sont également probables. Sa densité est constante :

$$
f(x) = \frac{1}{b - a} \quad \text{pour } a \leq x \leq b, \qquad E[X] = \frac{a + b}{2}, \qquad \text{Var}(X) = \frac{(b - a)^2}{12}
$$

La probabilité d'un sous-intervalle est simplement sa longueur divisée par $b - a$.

**Exemple résolu.** Un bus passe toutes les 10 minutes ; on arrive à l'arrêt sans connaître l'horaire. Le temps d'attente suit $\mathcal{U}(0, 10)$.

1. $P(\text{attente} > 7) = \dfrac{10 - 7}{10} = 0{,}3$.
2. Attente moyenne : $\dfrac{0 + 10}{2} = 5$ minutes, avec un écart-type de $\dfrac{10}{\sqrt{12}} \approx 2{,}9$ minutes.

C'est la loi de `rng.random()` (sur $[0, 1]$), à la base de toutes les simulations : la méthode de l'inverse du cours 1 transforme des nombres uniformes en n'importe quelle autre loi.

> **À vous (1).** $X$ suit $\mathcal{U}(2, 6)$. Calculez $P(X \leq 3)$, $E[X]$ et $\text{Var}(X)$.

## La loi exponentielle : le temps d'attente

Des messages arrivent au hasard, en moyenne $\lambda$ par heure (la loi de Poisson de la semaine 9). Le **temps d'attente** jusqu'au prochain message suit la **loi exponentielle** de paramètre $\lambda$, notée $\mathcal{E}(\lambda)$ :

$$
f(x) = \lambda e^{-\lambda x}, \qquad F(x) = 1 - e^{-\lambda x} \quad (x \geq 0), \qquad E[X] = \frac{1}{\lambda}, \qquad \text{Var}(X) = \frac{1}{\lambda^2}
$$

Le lien avec Poisson est direct : attendre plus de $t$ heures, c'est n'avoir reçu **aucun** message pendant $t$ heures, ce qui arrive avec probabilité $e^{-\lambda t}$ (Poisson de paramètre $\lambda t$ en 0). Donc $P(X > t) = e^{-\lambda t}$.

**Exemple résolu.** 3 messages par heure en moyenne, donc $\lambda = 3$ par heure.

1. Temps d'attente moyen : $\dfrac{1}{3}$ d'heure, soit 20 minutes.
2. $P(\text{attente} > 30 \text{ min}) = e^{-3 \times 0{,}5} = e^{-1{,}5} \approx 0{,}223$.

**Une propriété étonnante : l'absence de mémoire.** Si l'on attend déjà depuis 30 minutes, la probabilité d'attendre encore 30 minutes est toujours $0{,}223$ : $P(X > s + t \mid X > s) = P(X > t)$. Le temps déjà écoulé ne rend pas l'arrivée plus proche. C'est vrai pour des événements vraiment aléatoires, comme la désintégration d'un atome, mais pas pour un bus qui suit un horaire.

## La loi normale : la courbe en cloche

Une variable suit la **loi normale** (ou loi de Gauss) de moyenne $\mu$ et d'écart-type $\sigma$, notée $\mathcal{N}(\mu, \sigma^2)$, si sa densité est :

$$
f(x) = \frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x - \mu)^2}{2\sigma^2}}
$$

C'est une **cloche** symétrique autour de $\mu$, d'autant plus étalée que $\sigma$ est grand. Sa fonction de répartition n'a pas de formule simple : on la calcule avec un logiciel. On la note souvent $\Phi$ (la lettre grecque phi) pour la loi $\mathcal{N}(0, 1)$, dite **centrée réduite**.

**La règle des 68-95-99,7.** Pour toute loi normale :

- 68 % des valeurs sont à moins d'un écart-type de la moyenne ;
- 95 % à moins de deux écarts-types (plus précisément $1{,}96\,\sigma$) ;
- 99,7 % à moins de trois écarts-types.

Une valeur à plus de trois écarts-types de la moyenne est donc rare : environ 3 cas sur 1 000.

![À gauche, trois densités sur un même graphique : la loi uniforme entre 0 et 4, un rectangle de hauteur 0,25 ; la loi exponentielle de paramètre 1, qui part de 1 en 0 et décroît ; et la loi normale centrée en 2, une cloche. À droite, la cloche de la loi normale centrée réduite, avec les bandes à 1, 2 et 3 écarts-types coloriées et étiquetées 68 %, 95 % et 99,7 %.](images/trois-densites.svg 'Uniforme : rien n’est favorisé ; exponentielle : les attentes courtes dominent ; normale : une cloche qui concentre 95 % des valeurs à moins de deux écarts-types.')

**Standardiser.** Si $X$ suit $\mathcal{N}(\mu, \sigma^2)$, alors $Z = \dfrac{X - \mu}{\sigma}$ suit $\mathcal{N}(0, 1)$. On ramène tout calcul à la loi centrée réduite. La valeur $z$ s'appelle le **score $z$** : elle dit à combien d'écarts-types de la moyenne se trouve une observation.

**Exemple résolu.** Dans une population, la taille des adultes suit $\mathcal{N}(170, 7^2)$, en centimètres.

1. Une personne de 180 cm a un score $z = \dfrac{180 - 170}{7} \approx 1{,}43$.
2. $P(X > 180) = P(Z > 1{,}43) = 1 - \Phi(1{,}43) \approx 0{,}077$ : environ 7,7 % de la population.
3. Par symétrie, $P(X < 160) \approx 0{,}077$ aussi.
4. 90 % de la population mesure moins de $170 + 1{,}28 \times 7 \approx 179$ cm, car $\Phi(1{,}28) \approx 0{,}9$.

**Une stabilité précieuse.** Une somme de variables normales indépendantes est encore normale, et $aX + b$ est normale si $X$ l'est. Le cours 5 expliquera pourquoi tant de grandeurs réelles sont approximativement normales.

> **À vous (2).** Avec les mêmes tailles, quelle proportion de la population mesure entre 163 et 177 cm ?

## En Python

```python
import numpy as np
from scipy.stats import uniform, expon, norm

# Attention aux paramètres de scipy : loc (décalage) et scale (échelle)
bus = uniform(loc=0, scale=10)                 # U(0, 10)
print(round(bus.sf(7), 2), bus.mean())         # 0.3 5.0     (sf = P(X > x))

attente = expon(scale=1 / 3)                   # E(λ = 3) : scale = 1/λ, pas λ !
print(round(attente.mean(), 3), round(attente.sf(0.5), 3))   # 0.333 0.223

taille = norm(loc=170, scale=7)                # N(170, 7²) : scale = σ, pas σ²
print(round(taille.sf(180), 3), round(taille.ppf(0.9), 1))  # 0.077 179.0
print(round(norm.cdf(1) - norm.cdf(-1), 3),
      round(norm.cdf(2) - norm.cdf(-2), 3))    # 0.683 0.954

# Absence de mémoire, vérifiée par simulation
rng = np.random.default_rng(0)
X = rng.exponential(scale=1 / 3, size=1_000_000)
print(round((X > 1).mean() / (X > 0.5).mean(), 3), round(np.exp(-1.5), 3))   # ≈ 0.223 0.223
```

Le piège le plus fréquent : `expon(scale=...)` attend $\dfrac{1}{\lambda}$, et `norm(scale=...)` attend l'écart-type $\sigma$, pas la variance.

## À retenir

- Uniforme $\mathcal{U}(a, b)$ : densité constante, moyenne $\dfrac{a + b}{2}$, variance $\dfrac{(b - a)^2}{12}$.
- Exponentielle $\mathcal{E}(\lambda)$ : temps d'attente entre événements de Poisson ; $P(X > t) = e^{-\lambda t}$, moyenne $\dfrac{1}{\lambda}$ ; sans mémoire.
- Normale $\mathcal{N}(\mu, \sigma^2)$ : cloche symétrique ; 68 % à $\pm 1\sigma$, 95 % à $\pm 2\sigma$, 99,7 % à $\pm 3\sigma$.
- Standardiser : $Z = \dfrac{X - \mu}{\sigma}$ suit $\mathcal{N}(0, 1)$.
- Dans `scipy.stats`, vérifiez toujours le sens de `loc` et `scale`.

## Réponses

**Questions de rappel.**

1. $P(a \leq X \leq b) = \displaystyle\int_a^b f(x)\,dx = F(b) - F(a)$.
2. La loi de Poisson de paramètre 3.
3. $a^2\,\text{Var}(X)$.

**À vous (1).** $P(X \leq 3) = \dfrac{3 - 2}{6 - 2} = 0{,}25$ ; $E[X] = 4$ ; $\text{Var}(X) = \dfrac{16}{12} \approx 1{,}33$.

**À vous (2).** 163 et 177 sont à un écart-type de la moyenne : environ 68 % de la population.
