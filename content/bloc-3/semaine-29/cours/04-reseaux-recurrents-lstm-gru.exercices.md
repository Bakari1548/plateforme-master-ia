## Exercice 1 — Un RNN à la main (guidé)

Un RNN à une entrée et un état caché de dimension 1 a pour poids $w_x = 1$, $w_h = 0{,}5$, $b = 0$, et l'activation tanh. L'état initial vaut $h_0 = 0$.

1. Calculez $h_1$, $h_2$, $h_3$ pour la séquence $x = (1 ;\ 0 ;\ 0)$.
2. Que devient l'influence de $x_1$ sur $h_t$ quand $t$ grandit ?
3. Avec $w_h = 0{,}5$, combien vaut approximativement $\partial h_{10} / \partial h_1$ si l'on néglige la dérivée de tanh (proche de 1 près de 0) ? Et avec $w_h = 1{,}5$ ?

### Correction

1. $h_1 = \tanh(1) \approx 0{,}762$ ; $h_2 = \tanh(0{,}5 \times 0{,}762) = \tanh(0{,}381) \approx 0{,}364$ ; $h_3 = \tanh(0{,}182) \approx 0{,}180$.
2. Elle est divisée par environ 2 à chaque pas : elle s'efface rapidement.
3. Environ $0{,}5^{9} \approx 0{,}002$ : le gradient s'évanouit. Avec $w_h = 1{,}5$ : $1{,}5^{9} \approx 38$, il explose (tanh finit par saturer, ce qui limite les valeurs mais rend la dérivée presque nulle). C'est le dilemme du RNN simple.

## Exercice 2 — Fenêtres et formes (à compléter)

On veut entraîner un LSTM à prévoir la variation du mois suivant à partir des 12 dernières variations.

```python
import numpy as np
import torch

variations = np.diff(np.log(y))                  # y : le prix du mil (cours 1)
W = 12
X = np.array([variations[t - W:t] for t in range(W, len(variations))])
cible = variations[W:]
X_t = torch.tensor(X, dtype=torch.float32).unsqueeze(...)
print(X_t.shape)                                 # forme attendue : (…, 12, 1)
```

1. Complétez l'`unsqueeze` pour obtenir la forme (fenêtres, pas, variables).
2. Combien de fenêtres obtient-on avec les 238 mois ?
3. Pourquoi travailler sur les variations du logarithme plutôt que sur les prix eux-mêmes ?

### Correction

1. `unsqueeze(-1)`.
2. 238 prix donnent 237 variations ; on obtient $237 - 12 = 225$ fenêtres.
3. Les prix ne sont pas stationnaires (cours 2) : leur niveau a beaucoup changé (de 128 à 475 FCFA/kg), et un réseau entraîné sur les anciens niveaux généralise mal aux nouveaux. Les variations relatives ont une échelle stable dans le temps (de l'ordre de quelques pour cent par mois), et l'on retrouve le prix prévu par $\hat{y}_{t+1} = y_t\,e^{\hat{v}}$.

## Exercice 3 — Un LSTM honnête (libre)

1. Reprenez le LSTM du cours (8 neurones cachés). Entraînez-le avec et sans arrêt précoce (validation sur les 24 derniers mois d'entraînement), sur 5 graines.
2. Évaluez chaque version sur les 36 mois de test, et comparez à la naïve et à l'AR(1).
3. Ajoutez une variable d'entrée : le mois de l'année (codé par $\sin$ et $\cos$ de $2\pi m/12$). Le LSTM s'améliore-t-il ? Concluez sur l'usage des réseaux récurrents pour cette série.

### Correction

1. et 2. Attendu : sans arrêt précoce, le LSTM surapprend et fait moins bien que la naïve (dans le cours, 26,1 FCFA/kg avec 16 neurones et 150 époques) ; avec arrêt précoce, il la rejoint (18,4 contre 18,1), sans la battre.
2. À mesurer, sur plusieurs graines. La saisonnalité du mil est faible devant les chocs et la persistance : un gain, s'il existe, sera petit et à confirmer par des différences appariées. Pour une série courte et persistante, un modèle simple (naïve, AR(1)) est le bon choix ; un réseau récurrent se justifie avec beaucoup de séries (tous les marchés et tous les produits ensemble, par exemple) et des dépendances plus riches.
