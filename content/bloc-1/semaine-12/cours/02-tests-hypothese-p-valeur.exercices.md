## Exercice 1 — Un dé pipé ? (guidé)

Un dé est lancé 600 fois ; le 6 sort 120 fois.

1. Formulez $H_0$ et $H_1$.
2. Sous $H_0$, calculez l'espérance et l'écart-type du nombre de 6. À combien d'écarts-types se trouve l'observation ?
3. Calculez la p-valeur avec `stats.binomtest`. Que concluez-vous au seuil de 5 % ? Au seuil de 1 % ?

### Correction

1. $H_0$ : le dé est équilibré, $p = \dfrac{1}{6}$. $H_1$ : $p \neq \dfrac{1}{6}$.
2. Espérance $600 \times \dfrac{1}{6} = 100$ ; écart-type $\sqrt{600 \times \dfrac{1}{6} \times \dfrac{5}{6}} \approx 9{,}13$. L'observation est à $\dfrac{20}{9{,}13} \approx 2{,}19$ écarts-types.
3. `stats.binomtest(120, 600, 1/6).pvalue` donne environ 0,032. Au seuil de 5 %, on rejette $H_0$ : le dé semble pipé. Au seuil de 1 %, on ne la rejette pas. La conclusion dépend du seuil, d'où l'importance de le fixer **avant** de regarder les données.

## Exercice 2 — La puissance d'un test (à compléter)

La pièce de votre ami est réellement truquée : $p = 0{,}6$. Vous la testez avec $n$ lancers au seuil de 5 %.

1. Pour $n = 100$, on rejette $H_0$ si l'on obtient au plus 40 ou au moins 60 faces. Que vaut, à l'œil, la probabilité de rejeter $H_0$ si $p = 0{,}6$ ?
2. Complétez le code pour calculer la puissance exacte pour $n = 100$, 200 et 400 :

```python
import numpy as np
from scipy import stats

for n in [100, 200, 400]:
    k = np.arange(n + 1)
    rejet = np.array([stats.binomtest(int(i), n, 0.5).pvalue < 0.05 for i in k])
    puissance = ...   # probabilité, si p = 0.6, de tomber dans la zone de rejet
    print(n, round(puissance, 2))
```

3. Combien de lancers faut-il environ pour détecter la triche 9 fois sur 10 ?

### Correction

1. Si $p = 0{,}6$, le nombre de faces est centré sur 60 : on dépasse 60 environ une fois sur deux. La puissance est proche de 0,5.
2. `puissance = stats.binom.pmf(k[rejet], n, 0.6).sum()` affiche 0,46, puis 0,79, puis 0,98.
3. Environ 270 lancers (la puissance dépasse alors 0,9). Avec 100 lancers, le test manque la triche plus d'une fois sur deux : ne pas rejeter $H_0$ ne prouvait rien.

## Exercice 3 — Chasser les faux positifs (libre)

Un analyste teste si 50 variables, toutes du pur bruit, sont corrélées à une cible, elle aussi du pur bruit, sur 100 individus.

1. Simulez la situation avec `stats.pearsonr` (la p-valeur teste l'absence de corrélation). Combien de variables sont « significatives » au seuil de 5 % ?
2. Combien en reste-t-il avec la correction de Bonferroni ?
3. Répétez 1 000 fois l'expérience : quelle proportion des expériences produit au moins une découverte sans correction ? Avec correction ?

### Correction

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(3)

def experience():
    y = rng.normal(size=100)
    X = rng.normal(size=(100, 50))
    return np.array([stats.pearsonr(X[:, j], y).pvalue for j in range(50)])

p = experience()
print((p < 0.05).sum(), (p < 0.05 / 50).sum())          # 4 0

resultats = [experience() for _ in range(1_000)]
print(np.mean([(p < 0.05).any() for p in resultats]))    # 0.916
print(np.mean([(p < 0.001).any() for p in resultats]))   # 0.053
```

1. Ici, 4 variables sortent « significatives » ; en moyenne, on en attend $50 \times 0{,}05 = 2{,}5$, alors qu'aucune n'a de lien réel avec la cible.
2. Avec le seuil $\dfrac{0{,}05}{50} = 0{,}001$, il n'en reste aucune.
3. Sans correction, environ 92 % des expériences ($1 - 0{,}95^{50}$) produisent au moins une fausse découverte ; avec Bonferroni, environ 5 %.
