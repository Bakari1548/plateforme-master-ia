## Exercice 1 — Markov et Tchebychev sur des temps de réponse (guidé)

Le temps de réponse d'un service de prédiction est une variable positive $X$, de moyenne 200 ms et d'écart-type 100 ms. On ne connaît pas sa loi.

1. Avec l'inégalité de Markov, majorez $P(X \geq 1\,000)$.
2. Avec Bienaymé-Tchebychev, majorez la même probabilité (remarquez que $X \geq 1\,000$ implique $|X - 200| \geq 800$).
3. Laquelle des deux bornes est la meilleure, et pourquoi ?

### Correction

1. $P(X \geq 1\,000) \leq \dfrac{200}{1\,000} = 0{,}2$.
2. $P(X \geq 1\,000) \leq P(|X - 200| \geq 800) \leq \dfrac{100^2}{800^2} = \dfrac{1}{64} \approx 0{,}016$.
3. Tchebychev, plus de dix fois meilleure : elle utilise une information de plus, la variance. Markov n'utilise que la moyenne et la positivité. Plus on connaît de choses sur la loi, plus la borne peut être fine.

## Exercice 2 — Hoeffding face à la simulation (à compléter)

Un classifieur a une exactitude réelle de 90 %. On l'évalue sur $n = 500$ exemples de test, et l'on recommence 100 000 fois avec des jeux de test différents.

1. Complétez le code pour estimer la probabilité que l'exactitude mesurée s'écarte de 0,9 d'au moins $\varepsilon$, et la comparer à la borne de Hoeffding :

```python
import numpy as np

rng = np.random.default_rng(0)
mesures = rng.binomial(500, 0.9, 100_000) / 500
for eps in [0.03, 0.05]:
    frequence = np.mean(np.abs(mesures - 0.9) >= eps - 1e-12)
    borne = 2 * np.exp(...)
    print(eps, round(frequence, 4), round(borne, 4))
```

2. La borne est-elle respectée ? Est-elle utile pour $\varepsilon = 0{,}03$ ?
3. Pourquoi Hoeffding est-elle si large ici ? Quelle information n'utilise-t-elle pas ?

### Correction

1. `borne = 2 * np.exp(-2 * 500 * eps**2)`.

| $\varepsilon$ | Fréquence simulée | Borne de Hoeffding |
| ------------- | ----------------- | ------------------ |
| 0,03          | 0,0295            | 0,813              |
| 0,05          | 0,0004            | 0,164              |

2. Oui, la borne est toujours au-dessus. Mais pour $\varepsilon = 0{,}03$, une borne de 0,81 ne dit presque rien.
3. Hoeffding ne connaît que l'intervalle $[0, 1]$ : elle se place dans le pire cas, une exactitude de 50 %, où la variance $p(1 - p) = 0{,}25$ est maximale. Ici la variance vaut $0{,}9 \times 0{,}1 = 0{,}09$, presque trois fois moins. Des inégalités plus fines, comme celle de **Bernstein**, utilisent aussi la variance et donnent de bien meilleures bornes pour des exactitudes proches de 0 ou de 1.

## Exercice 3 — La malédiction du vainqueur (libre)

Cinquante modèles ont tous la même exactitude réelle de 80 %. On les évalue chacun sur le même nombre d'exemples de test, $n = 200$ (indépendants d'un modèle à l'autre, pour simplifier), et l'on garde celui qui obtient le meilleur score.

1. Simulez 10 000 fois cette expérience. Quelle est, en moyenne, l'exactitude mesurée du modèle choisi ? Avec quelle probabilité dépasse-t-elle 85 % ? Comparez avec un seul modèle.
2. Avec Hoeffding et la borne de l'union, calculez l'écart $\varepsilon$ tel que, avec probabilité au moins 95 %, **toutes** les exactitudes mesurées soient à $\pm \varepsilon$ de la vraie valeur. Comparez avec l'écart pour un seul modèle.
3. Quelle leçon pour la sélection de modèles ?

### Correction

```python
import numpy as np

rng = np.random.default_rng(0)
mesures = rng.binomial(200, 0.8, (10_000, 50)) / 200
meilleure = mesures.max(axis=1)
print(round(meilleure.mean(), 3), round(np.mean(meilleure >= 0.85), 3))     # 0.861 0.888
print(round(np.mean(mesures[:, 0] >= 0.85), 3))                               # 0.046

print(np.sqrt(np.log(2 * 50 / 0.05) / (2 * 200)))     # environ 0.138 : 50 modèles
print(np.sqrt(np.log(2 / 0.05) / (2 * 200)))          # environ 0.096 : un seul modèle
```

1. Le modèle choisi affiche en moyenne 86,1 %, six points de plus que sa vraie valeur, et dépasse 85 % dans 89 % des cas. Un modèle pris seul ne dépasse 85 % que dans moins de 5 % des cas. Choisir le meilleur score, c'est choisir celui que le hasard a le plus favorisé.
2. $\varepsilon = \sqrt{\dfrac{\ln(2K/\delta)}{2n}}$ : environ 0,138 pour 50 modèles, contre 0,096 pour un seul. Avec 200 exemples, ces garanties sont larges, mais elles disent bien que l'incertitude augmente avec le nombre de modèles comparés.
3. Le score du modèle retenu sur le jeu qui a servi à le choisir est optimiste. Il faut une mesure finale sur des données qui n'ont servi à aucun choix (le jeu de test de la semaine 15), et d'autant plus d'exemples de validation que l'on compare de modèles.
