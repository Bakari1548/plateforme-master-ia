## Exercice 1 — Une ACP à la main (guidé)

Faites ces trois exercices sans notes, comme à l'examen, puis corrigez-vous. Ils mélangent plusieurs semaines du bloc.

Deux variables centrées ont pour matrice de covariance $S = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$ (semaines 6 et 10).

1. Pourquoi $S$ a-t-elle des valeurs propres réelles et des vecteurs propres orthogonaux ?
2. Calculez ses valeurs propres avec la trace et le déterminant.
3. Trouvez un vecteur propre de la plus grande valeur propre. Quelle part de la variance la première composante principale explique-t-elle ?

### Correction

1. $S$ est symétrique : c'est le théorème spectral (semaine 6).
2. Trace 7, déterminant $10 - 4 = 6$ : les valeurs propres sont les racines de $\lambda^2 - 7\lambda + 6 = 0$, soit 6 et 1.
3. $(S - 6I)\vec{v} = \vec{0}$ donne $-v_1 + 2v_2 = 0$, d'où $\vec{v} = (2, 1)$, ou $\dfrac{1}{\sqrt{5}}(2, 1)$ normalisé. La première composante explique $\dfrac{6}{6 + 1} \approx 86\,\%$ de la variance.

## Exercice 2 — Un pas d'entraînement (à compléter)

Une régression logistique à deux variables, de poids $\vec{w} = (0, 0)$ et de biais $b = 0$, voit l'exemple $\vec{x} = (1, 2)$ d'étiquette $y = 1$ (semaines 8, 11, 13 et 14).

1. Calculez la probabilité prédite $\hat{p} = \sigma(\vec{w} \cdot \vec{x} + b)$ et la perte d'entropie croisée.
2. Le gradient de la perte vaut $(\hat{p} - y)\,\vec{x}$ pour $\vec{w}$, et $\hat{p} - y$ pour $b$. Calculez-le, puis faites un pas de descente avec $\eta = 0{,}5$.
3. Complétez le code pour vérifier, puis calculez la nouvelle perte :

```python
import numpy as np

sigma = lambda s: 1 / (1 + np.exp(-s))
x, y = np.array([1.0, 2.0]), 1
w, b, eta = np.zeros(2), 0.0, 0.5
p = sigma(w @ x + b)
print(p, -np.log(p))
w = ...                                    # un pas de descente sur w
b = ...                                    # un pas de descente sur b
p = sigma(w @ x + b)
print(w, b, round(p, 3), round(-np.log(p), 3))
```

### Correction

1. $\hat{p} = \sigma(0) = 0{,}5$, perte $-\ln 0{,}5 \approx 0{,}693$.
2. Gradient : $(0{,}5 - 1)(1, 2) = (-0{,}5 \,;\, -1)$ pour $\vec{w}$, et $-0{,}5$ pour $b$. Après le pas : $\vec{w} = (0{,}25 \,;\, 0{,}5)$ et $b = 0{,}25$.
3. `w = w - eta * (p - y) * x` et `b = b - eta * (p - y)`. Le nouveau score vaut $0{,}25 + 1 + 0{,}25 = 1{,}5$, d'où $\hat{p} \approx 0{,}818$ et une perte d'environ 0,201 : le pas a bien fait baisser la perte.

## Exercice 3 — Un mot qui trahit les spams (libre)

Dans une boîte mail, 20 % des messages sont des spams. Le mot « gratuit » apparaît dans 50 % des spams et dans 5 % des autres messages (semaines 9 et 14).

1. Quelle est la probabilité qu'un message contenant « gratuit » soit un spam ?
2. Calculez l'entropie (en bits) de la variable « spam ou non » avant de lire le message, puis après avoir vu le mot.
3. Calculez l'information mutuelle entre « contient gratuit » et « spam ». Commentez.

### Correction

1. Bayes : $\dfrac{0{,}2 \times 0{,}5}{0{,}2 \times 0{,}5 + 0{,}8 \times 0{,}05} = \dfrac{0{,}1}{0{,}14} \approx 0{,}714$.
2. Avant : $H(0{,}2 \,;\, 0{,}8) \approx 0{,}722$ bit. Après avoir vu le mot : $H(0{,}714 \,;\, 0{,}286) \approx 0{,}863$ bit. L'incertitude a **augmenté** : on est passé d'un « probablement pas un spam » assez sûr à un « probablement un spam » moins tranché.
3. Le mot apparaît dans 14 % des messages. S'il est absent, la probabilité de spam vaut $\dfrac{0{,}1}{0{,}86} \approx 0{,}116$, d'entropie environ 0,519 bit. $H(\text{spam} \mid \text{mot}) \approx 0{,}14 \times 0{,}863 + 0{,}86 \times 0{,}519 \approx 0{,}567$, d'où $I \approx 0{,}722 - 0{,}567 \approx 0{,}155$ bit. Observer un mot particulier peut augmenter l'incertitude, mais **en moyenne**, observer une variable ne peut que la diminuer : l'information mutuelle est toujours positive.
