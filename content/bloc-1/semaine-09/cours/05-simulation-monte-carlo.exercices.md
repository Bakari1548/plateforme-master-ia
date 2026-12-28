## Exercice 1 — Le pari du chevalier de Méré (guidé)

Au XVIIe siècle, le chevalier de Méré pariait qu'il obtiendrait au moins un 6 en lançant 4 fois un dé.

1. Calculez la probabilité exacte de gagner ce pari (passez par le contraire).
2. Estimez-la par une simulation de 100 000 parties : tirez un tableau de taille `(100_000, 4)`.
3. Donnez la marge à deux écarts-types. La valeur exacte est-elle dans l'intervalle ?

### Correction

1. Le contraire est « aucun 6 en 4 lancers », de probabilité $\left(\dfrac{5}{6}\right)^4$. Donc $P = 1 - \left(\dfrac{5}{6}\right)^4 \approx 0{,}518$ : le pari est légèrement favorable.
2. Par exemple :

```python
import numpy as np

rng = np.random.default_rng(0)
des = rng.integers(1, 7, size=(100_000, 4))
p = (des == 6).any(axis=1).mean()
print(p, 2 * np.sqrt(p * (1 - p) / 100_000))   # ≈ 0.517 ± 0.003
```

3. L'intervalle va d'environ $0{,}514$ à $0{,}520$ : il contient bien $0{,}518$.

## Exercice 2 — Calculer une aire par le hasard (à compléter)

L'intégrale $I = \displaystyle\int_0^1 e^{-x^2}\,dx$ n'a pas de primitive simple. Or si $U$ est un nombre tiré uniformément entre 0 et 1, alors $E\left[e^{-U^2}\right] = I$.

1. Complétez le code :

```python
u = rng.random(...)
valeurs = ...
estimation = valeurs.mean()
marge = 2 * valeurs.std() / np.sqrt(...)
```

2. Donnez l'estimation et sa marge pour $N = 100\,000$.
3. Comparez avec la valeur donnée par `scipy.integrate.quad`, environ $0{,}746824$.

### Correction

1. `u = rng.random(100_000)`, `valeurs = np.exp(-u ** 2)`, et `np.sqrt(100_000)` (ou `np.sqrt(len(u))`) pour la marge.
2. Avec la graine 0 : environ $0{,}7468 \pm 0{,}0013$.
3. La valeur exacte est dans l'intervalle. Pour une intégrale d'une seule variable, `quad` est bien plus précis ; mais pour une intégrale sur 100 dimensions, Monte-Carlo reste utilisable quand les autres méthodes deviennent impossibles.

## Exercice 3 — Vérifier Bayes par simulation (libre)

On reprend le test de dépistage du cours 1 : 2 % de malades, sensibilité 90 %, 5 % de faux positifs. Une personne fait deux tests indépendants, tous deux positifs.

1. Simulez un million de personnes, avec leur état et les résultats de leurs deux tests.
2. Parmi les personnes dont les deux tests sont positifs, quelle part est malade ? Comparez avec les 87 % du cours 1.
3. Sur combien de personnes repose réellement cette estimation ? Donnez la marge.

### Correction

1. Par exemple :

```python
n = 1_000_000
malade = rng.random(n) < 0.02
test1 = np.where(malade, rng.random(n) < 0.90, rng.random(n) < 0.05)
test2 = np.where(malade, rng.random(n) < 0.90, rng.random(n) < 0.05)
deux_positifs = test1 & test2
print(deux_positifs.sum(), malade[deux_positifs].mean())
```

2. On obtient environ $0{,}868$, très proche des $0{,}869$ calculés avec Bayes.
3. L'estimation ne repose que sur les personnes doublement positives, environ 18 800 sur un million. La marge vaut $2\sqrt{\dfrac{0{,}87 \times 0{,}13}{18\,800}} \approx 0{,}005$. C'est un point important : quand on conditionne sur un événement rare, il ne reste que peu de tirages utiles, et la précision baisse.
