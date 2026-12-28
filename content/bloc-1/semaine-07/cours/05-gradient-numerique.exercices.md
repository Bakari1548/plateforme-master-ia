## Exercice 1 — Avant ou centrée ? (guidé)

On estime la dérivée de $f(x) = e^x$ en $a = 0$, où la vraie valeur est $f'(0) = 1$, avec $h = 0{,}1$.

1. Calculez la différence avant et son erreur.
2. Calculez la différence centrée et son erreur.
3. Comparez avec les erreurs prévues par Taylor : $\dfrac{f''(0)}{2}h$ et $\dfrac{f'''(0)}{6}h^2$.

### Correction

1. $\dfrac{e^{0{,}1} - 1}{0{,}1} \approx \dfrac{0{,}105171}{0{,}1} = 1{,}05171$ : erreur d'environ $0{,}052$.
2. $\dfrac{e^{0{,}1} - e^{-0{,}1}}{0{,}2} \approx \dfrac{1{,}105171 - 0{,}904837}{0{,}2} = 1{,}00167$ : erreur d'environ $0{,}0017$.
3. Toutes les dérivées de $e^x$ valent 1 en 0. Prévisions : $\dfrac{0{,}1}{2} = 0{,}05$ et $\dfrac{0{,}01}{6} \approx 0{,}0017$. Les prévisions sont très proches des erreurs observées ; le petit écart pour la différence avant vient des termes suivants du développement.

## Exercice 2 — Écrire et tester le gradient numérique (à compléter)

Complétez la fonction suivante, puis testez-la sur $f(x, y) = x^3 + 2xy^2$ au point $(1, 2)$, dont le gradient exact a été calculé au cours 2.

```python
import numpy as np

def gradient_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in range(...):
        e = np.zeros_like(a)
        e[i] = ...
        grad[i] = ...
    return grad

f = lambda p: p[0] ** 3 + 2 * p[0] * p[1] ** 2
print(gradient_numerique(f, [1, 2]))
```

### Correction

```python
def gradient_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in range(a.size):
        e = np.zeros_like(a)
        e[i] = h
        grad[i] = (f(a + e) - f(a - e)) / (2 * h)
    return grad
```

Le programme affiche environ `[11. 8.]`, le gradient exact $(3x^2 + 2y^2,\ 4xy) = (11, 8)$. La fonction marche pour n'importe quel nombre de variables : `a.size` vaut 2 ici, mais pourrait valoir 1 000.

## Exercice 3 — Contrôler le gradient d'une erreur de classification (libre)

Un classifieur prédit la probabilité $\sigma(wx + b)$ qu'un exemple soit positif, avec la sigmoïde du cours 1. Pour un exemple positif ($x = 2$), son erreur est $L(w, b) = -\ln \sigma(2w + b)$ : elle est proche de 0 quand la probabilité prédite est proche de 1.

1. Avec la règle de la chaîne et $\sigma' = \sigma(1 - \sigma)$, montrez que $\dfrac{\partial L}{\partial w} = 2\big(\sigma(2w + b) - 1\big)$ et $\dfrac{\partial L}{\partial b} = \sigma(2w + b) - 1$.
2. Calculez ce gradient en $w = 0{,}5$, $b = 0$.
3. Faites le contrôle de gradient en Python. Concluez.

### Correction

1. Posons $z = 2w + b$. $L = -\ln \sigma(z)$, donc $\dfrac{dL}{dz} = -\dfrac{\sigma'(z)}{\sigma(z)} = -\dfrac{\sigma(z)(1 - \sigma(z))}{\sigma(z)} = \sigma(z) - 1$. Puis $\dfrac{\partial z}{\partial w} = 2$ et $\dfrac{\partial z}{\partial b} = 1$, d'où les deux formules.
2. $z = 1$ et $\sigma(1) \approx 0{,}7311$. Donc $\nabla L \approx (2 \times (-0{,}2689),\ -0{,}2689) = (-0{,}5379;\ -0{,}2689)$. Les deux composantes sont négatives : augmenter $w$ ou $b$ rapproche la prédiction de 1 et diminue l'erreur.
3. Le gradient numérique donne $(-0{,}5379;\ -0{,}2689)$, et l'erreur relative est d'environ $10^{-11}$, très en dessous de $10^{-7}$ : la formule est juste. Cette formule, $\sigma - y$ multiplié par l'entrée, est celle de la régression logistique du bloc 2.
