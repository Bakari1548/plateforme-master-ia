## Exercice 1 — L'entropie croisée binaire à la main (guidé)

Un détecteur de spam renvoie, pour quatre e-mails, les probabilités de spam $\hat{p} = 0{,}9 \,;\, 0{,}2 \,;\, 0{,}6 \,;\, 0{,}4$. Les vraies étiquettes sont $y = 1 \,;\, 0 \,;\, 1 \,;\, 1$.

1. Pour chaque e-mail, quelle probabilité le modèle donne-t-il à la **bonne** réponse ?
2. Calculez la perte $-\ln(\cdot)$ de chaque e-mail, puis la perte moyenne.
3. Quel e-mail coûte le plus cher ? Que faudrait-il changer pour réduire la perte ?

### Correction

1. 0,9 ; 0,8 (car $1 - 0{,}2$) ; 0,6 ; 0,4.
2. $-\ln 0{,}9 \approx 0{,}105$ ; $-\ln 0{,}8 \approx 0{,}223$ ; $-\ln 0{,}6 \approx 0{,}511$ ; $-\ln 0{,}4 \approx 0{,}916$. Moyenne : environ 0,439.
3. Le quatrième, un spam auquel le modèle ne donne que 40 % : c'est une erreur (au seuil 0,5) et la plus grosse perte. Il faudrait augmenter la probabilité de spam de cet e-mail ; le gradient de la perte par rapport à son score vaut $\hat{p} - y = -0{,}6$, le plus grand en valeur absolue.

## Exercice 2 — Vérifier le gradient de la softmax (à compléter)

On a vu que le gradient de $-\ln q_k$ par rapport aux scores vaut $q - p$, où $p$ est le vecteur one-hot de la classe $k$. On va le vérifier numériquement, comme à la semaine 7.

1. Pour $z = (0{,}5 \,;\, -1 \,;\, 2)$ et la vraie classe $k = 0$, calculez $q$, la perte et le gradient $q - p$.
2. Complétez le code, qui compare ce gradient au gradient numérique par différences centrées :

```python
import numpy as np

def perte(z, k):
    q = np.exp(z - z.max())
    q /= q.sum()
    return -np.log(q[k])

z = np.array([0.5, -1.0, 2.0])
k = 0
q = np.exp(z) / np.exp(z).sum()
gradient = ...                                      # q moins le vecteur one-hot
h = 1e-5
numerique = [(perte(z + e, k) - perte(z - e, k)) / (2 * h) for e in np.eye(3) * h]
print(np.round(gradient, 3), np.round(numerique, 3))
```

3. La vraie classe a un score plus faible que la troisième. Comment la descente de gradient va-t-elle modifier les trois scores ?

### Correction

1. $q \approx (0{,}175 \,;\, 0{,}039 \,;\, 0{,}786)$, perte $-\ln 0{,}175 \approx 1{,}741$, gradient $(-0{,}825 \,;\, 0{,}039 \,;\, 0{,}786)$.
2. `gradient = q - np.eye(3)[k]`. Les deux affichages coïncident : `[-0.825  0.039  0.786]`.
3. On retire $\eta$ fois le gradient : le score de la vraie classe augmente fortement, celui de la troisième classe (qui « vole » la probabilité) diminue fortement, celui de la deuxième diminue un peu.

## Exercice 3 — La softmax stable (libre)

1. Calculez en Python la softmax de $z = (1\,000 \,;\, 1\,001)$ avec la formule directe. Que se passe-t-il ?
2. Montrez que soustraire la même constante $c$ à tous les scores ne change pas la softmax.
3. Calculez à nouveau la softmax en soustrayant le score maximal. Vérifiez le résultat avec $\sigma(1)$.
4. Pourquoi les bibliothèques préfèrent-elles calculer directement $-\ln q_k = -z_k + \ln\sum_j e^{z_j}$ plutôt que la softmax, puis son logarithme ?

### Correction

1. `np.exp(1000)` dépasse le plus grand nombre représentable : on obtient `inf / inf`, donc `[nan nan]`.
2. $\dfrac{e^{z_k - c}}{\sum_j e^{z_j - c}} = \dfrac{e^{-c}\,e^{z_k}}{e^{-c}\sum_j e^{z_j}} = \dfrac{e^{z_k}}{\sum_j e^{z_j}}$.
3. Avec $z - \max(z) = (-1 \,;\, 0)$, on obtient $(0{,}269 \,;\, 0{,}731)$. Et $\sigma(1) = \dfrac{1}{1 + e^{-1}} \approx 0{,}731$ : pour deux classes, la softmax est une sigmoïde de la différence des scores.
4. Si une probabilité est minuscule (par exemple $10^{-50}$), elle peut être arrondie à 0, et $\ln 0 = -\infty$. La formule $-z_k + \ln\sum_j e^{z_j}$ (calculée avec la même astuce du maximum, sous le nom de _log-sum-exp_) évite ce passage par une probabilité trop petite. C'est pourquoi `CrossEntropyLoss` attend des scores, pas des probabilités.
