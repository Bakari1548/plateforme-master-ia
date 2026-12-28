## Exercice 1 — L'objet d'une newsletter (guidé)

Une newsletter est envoyée avec deux objets différents, chacun à 5 000 abonnés tirés au hasard. Objet A : 300 ouvertures avec clic. Objet B : 345.

1. Calculez les deux taux et le taux commun $\hat{p}$.
2. Calculez l'erreur standard de la différence sous $H_0$, puis $z$ et la p-valeur.
3. Calculez l'intervalle de confiance à 95 % de la différence. Que conseillez-vous à l'équipe ?

### Correction

1. $\hat{p}_A = 6{,}0\,\%$, $\hat{p}_B = 6{,}9\,\%$, $\hat{p} = \dfrac{645}{10\,000} = 6{,}45\,\%$.
2. $\text{ES} = \sqrt{0{,}0645 \times 0{,}9355 \times \dfrac{2}{5\,000}} \approx 0{,}00491$ ; $z = \dfrac{0{,}009}{0{,}00491} \approx 1{,}83$ ; $p \approx 0{,}067$.
3. $0{,}009 \pm 1{,}96 \times 0{,}00491 \approx [-0{,}06 \,;\, 1{,}86]$ points. La différence n'est pas significative au seuil de 5 % : l'intervalle contient 0. Mais il penche nettement du côté de B. Le bon conseil n'est pas « B ne sert à rien », c'est « on ne peut pas conclure avec 5 000 envois par objet ; recommencez avec un échantillon plus grand si l'enjeu le justifie ».

## Exercice 2 — Une fonction de taille d'échantillon (à compléter)

La formule exacte du nombre de visiteurs par groupe, pour détecter un passage du taux $p_1$ au taux $p_2$, est :

$$
n = \frac{\left(z_{1-\alpha/2}\sqrt{2\bar{p}(1 - \bar{p})} + z_{\text{puissance}}\sqrt{p_1(1 - p_1) + p_2(1 - p_2)}\right)^2}{(p_2 - p_1)^2}
$$

1. Complétez la fonction :

```python
import numpy as np
from scipy import stats

def taille(p1, p2, alpha=0.05, puissance=0.8):
    za = stats.norm.ppf(1 - alpha / 2)
    zb = ...   # quantile correspondant à la puissance
    pm = (p1 + p2) / 2
    n = ...    # la formule
    return int(np.ceil(n))

print(taille(0.05, 0.06), taille(0.05, 0.055), taille(0.05, 0.06, puissance=0.9))
```

2. Comparez les trois résultats. Que coûte une puissance de 90 % au lieu de 80 % ? Et un effet deux fois plus petit ?

### Correction

1. `zb = stats.norm.ppf(puissance)` et `n = (za * np.sqrt(2 * pm * (1 - pm)) + zb * np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2`. On obtient 8 158, 31 234 et 10 921.
2. Passer de 80 % à 90 % de puissance demande environ 34 % de visiteurs en plus. Un effet deux fois plus petit (+0,5 point) en demande environ quatre fois plus : la taille varie comme $\dfrac{1}{\delta^2}$.

## Exercice 3 — Le coût du coup d'œil (libre)

Simulez 2 000 tests A/A : deux versions identiques, de taux 5 %, avec 10 000 visiteurs chacune.

1. Pour chaque test, calculez la p-valeur à la fin seulement. Quelle proportion de tests est « significative » ?
2. Calculez maintenant la p-valeur tous les 500 visiteurs, et déclarez un gagnant dès qu'elle passe sous 0,05. Quelle proportion de tests déclare un gagnant ?
3. Que se passe-t-il si l'on regarde tous les 100 visiteurs ?

### Correction

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)

def p_valeur(ca, cb, m):
    pc = (ca + cb) / (2 * m)
    es = np.sqrt(pc * (1 - pc) * 2 / m)
    return 2 * stats.norm.sf(abs(cb - ca) / m / es)

faux_coup_oeil = faux_fin = 0
for _ in range(2_000):
    a = rng.random(10_000) < 0.05
    b = rng.random(10_000) < 0.05
    ca, cb = np.cumsum(a), np.cumsum(b)
    regards = range(500, 10_001, 500)
    faux_coup_oeil += any(p_valeur(ca[m - 1], cb[m - 1], m) < 0.05 for m in regards)
    faux_fin += p_valeur(ca[-1], cb[-1], 10_000) < 0.05
print(faux_coup_oeil / 2_000, faux_fin / 2_000)   # 0.231 0.0385
```

1. Environ 4 à 5 % : c'est le taux de faux positifs promis par $\alpha = 5\,\%$.
2. Environ 23 % : avec 20 coups d'œil, on trouve un « gagnant » dans près d'un test sur quatre, alors que les deux versions sont identiques.
3. En regardant tous les 100 visiteurs (100 coups d'œil), la proportion monte encore, au-delà de 30 % : plus on regarde, plus on finit par voir passer la p-valeur sous le seuil.
