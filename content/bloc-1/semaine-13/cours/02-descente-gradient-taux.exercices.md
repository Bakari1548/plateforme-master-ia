## Exercice 1 — Trois étapes à la main (guidé)

Soit $f(w) = (w - 3)^2 + 1$.

1. Calculez $f'(w)$ et le minimum de $f$.
2. Avec $\eta = 0{,}2$ et $w_0 = 0$, calculez $w_1$, $w_2$ et $w_3$.
3. Montrez que $w_{t+1} - 3 = 0{,}6\,(w_t - 3)$. Quel taux donnerait le minimum en une seule étape ? Au-delà de quel taux la descente diverge-t-elle ?

### Correction

1. $f'(w) = 2(w - 3)$ ; minimum en $w = 3$, où $f = 1$.
2. $w_1 = 0 - 0{,}2 \times (-6) = 1{,}2$ ; $w_2 = 1{,}2 - 0{,}2 \times (-3{,}6) = 1{,}92$ ; $w_3 = 1{,}92 - 0{,}2 \times (-2{,}16) = 2{,}352$.
3. $w_{t+1} - 3 = w_t - 3 - 0{,}4(w_t - 3) = 0{,}6\,(w_t - 3)$ : l'écart au minimum est multiplié par 0,6 à chaque étape. En général, le facteur vaut $1 - 2\eta$ : il est nul pour $\eta = 0{,}5$ (minimum en une étape) et sort de $]-1 \,;\, 1[$ pour $\eta > 1$, où la descente diverge. La courbure vaut $L = 2$, et l'on retrouve $\eta < \dfrac{2}{L}$.

## Exercice 2 — Le pas maximal d'une fonction de deux variables (à compléter)

Soit $f(x, y) = 2x^2 + \dfrac{1}{2}y^2$.

1. Calculez le gradient et la hessienne. Quelle est la courbure maximale $L$ ? Quel est le pas maximal ?
2. Quel est le conditionnement ? Dans quelle direction la descente sera-t-elle la plus lente ?
3. Complétez le code pour compter les étapes nécessaires, depuis $(1, 1)$, pour atteindre $f < 10^{-6}$ :

```python
import numpy as np

def etapes(eta):
    p = np.array([1.0, 1.0])
    for t in range(1, 100_000):
        g = ...                                  # le gradient en p
        p = p - eta * g
        if 2 * p[0] ** 2 + 0.5 * p[1] ** 2 < 1e-6:
            return t
    return None

for eta in [0.1, 0.3, 0.45, 0.55]:
    print(eta, etapes(eta))
```

### Correction

1. $\nabla f = (4x, y)$ ; hessienne $\begin{pmatrix} 4 & 0 \\ 0 & 1 \end{pmatrix}$ ; $L = 4$, donc $\eta < 0{,}5$.
2. Conditionnement $\dfrac{4}{1} = 4$. La direction $y$, de courbure 1, est la plus plate : l'écart y est multiplié par $1 - \eta$ à chaque étape, ce qui reste lent si $\eta$ est petit.
3. `g = np.array([4 * p[0], p[1]])`. On obtient 63 étapes pour $\eta = 0{,}1$, 19 pour $0{,}3$, mais 33 pour $0{,}45$, et `None` pour $0{,}55$ (la direction $x$ diverge ; NumPy affiche des avertissements de dépassement). Pour $0{,}45$, le facteur de la direction $x$ vaut $1 - 4 \times 0{,}45 = -0{,}8$ : on oscille d'un bord à l'autre en se rapprochant lentement. Le meilleur pas n'est pas le plus grand possible.

## Exercice 3 — Une régression logistique par descente de gradient (libre)

On reprend le TP de la semaine 11 : prédire si une tumeur est bénigne à partir du seul rayon moyen (`load_breast_cancer`, première colonne). Le gradient de l'entropie croisée moyenne par rapport à $(w, b)$ vaut $\left(\overline{(\hat{p} - y)\,z} \,;\, \overline{\hat{p} - y}\right)$.

1. Écrivez la descente de gradient sur la variable **standardisée** $z$, pendant 2 000 étapes, avec $\eta \in \{0{,}01 \,;\, 0{,}1 \,;\, 1\}$. Comparez les poids et la perte finale.
2. Recommencez sur la variable **brute** (rayon en millimètres, entre 7 et 28), avec $\eta = 0{,}01$. Que constatez-vous ?

### Correction

```python
import numpy as np
from sklearn.datasets import load_breast_cancer

X, y = load_breast_cancer(return_X_y=True)
x = X[:, 0]
z = (x - x.mean()) / x.std()

def entrainer(v, eta, etapes=2_000):
    w = b = 0.0
    for _ in range(etapes):
        p = 1 / (1 + np.exp(-(w * v + b)))
        w -= eta * np.mean((p - y) * v)
        b -= eta * np.mean(p - y)
    p = 1 / (1 + np.exp(-(w * v + b)))
    perte = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
    return round(float(w), 3), round(float(b), 3), round(float(perte), 3)

for eta in [0.01, 0.1, 1]:
    print(eta, entrainer(z, eta))
print("brut", entrainer(x, 0.01))
```

1. Avec $\eta = 0{,}01$, la descente n'a pas fini : $w \approx -2{,}18$ et une perte de 0,316. Avec $0{,}1$, on est presque arrivé ($w \approx -3{,}59$, perte 0,290). Avec $1$, on obtient exactement la solution du TP de la semaine 11 : $w \approx -3{,}64$, $b \approx 0{,}64$, perte 0,290.
2. Sur la variable brute, après 2 000 étapes, $w \approx -0{,}09$ et $b \approx 1{,}56$, pour une perte de 0,567 : la descente est encore très loin du but. Les valeurs du rayon, autour de 14, rendent la perte bien plus pointue dans la direction de $w$ que dans celle de $b$ : l'ordonnée à l'origine avance à peine.
