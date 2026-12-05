# Rappel : intégrer une fonction

Durée : 40 min

## Objectifs du cours

- Comprendre une intégrale comme une aire sous une courbe.
- Calculer une intégrale simple avec une primitive.

## L'intuition : une aire

L'**intégrale** de $f$ entre $a$ et $b$, notée $\displaystyle \int_a^b f(x)\,dx$, est l'aire comprise entre la courbe de $f$ et l'axe horizontal, de $x = a$ à $x = b$ (une aire sous l'axe compte négativement).

Pourquoi en parler en IA ? Parce qu'en **probabilités**, l'aire sous une courbe de densité donne une probabilité : la probabilité qu'une valeur tombe entre $a$ et $b$ est l'intégrale de la densité entre $a$ et $b$. Vous le verrez au bloc 1.

![Aire colorée sous la courbe y = x² entre 0 et 2, approchée par 8 rectangles.](images/aire.svg "L'intégrale de x² entre 0 et 2 vaut l'aire colorée, 8/3 ; les rectangles en donnent une valeur approchée.")

## Calculer avec une primitive

Une **primitive** de $f$ est une fonction $F$ dont la dérivée est $f$ : c'est le chemin inverse de la dérivation. Par exemple, $F(x) = \dfrac{x^3}{3}$ est une primitive de $f(x) = x^2$, car $F'(x) = x^2$.

L'intégrale se calcule alors en faisant la différence des valeurs de la primitive aux bornes :

$$
\int_a^b f(x)\,dx = F(b) - F(a), \quad \text{que l'on note } \big[F(x)\big]_a^b
$$

| Fonction $f(x)$               | Une primitive $F(x)$   |
| ----------------------------- | ---------------------- |
| $x^n$ (pour $n \neq -1$)      | $\dfrac{x^{n+1}}{n+1}$ |
| $e^x$                         | $e^x$                  |
| $\dfrac{1}{x}$ (pour $x > 0$) | $\ln x$                |
| $\cos x$                      | $\sin x$               |
| $\sin x$                      | $-\cos x$              |

**Exemple résolu.** $\displaystyle \int_0^2 x^2\,dx = \left[\frac{x^3}{3}\right]_0^2 = \frac{8}{3} - 0 = \frac{8}{3} \approx 2{,}67$.

## Vérifier avec Python

On peut approcher l'aire en la découpant en rectangles très fins :

```python
import numpy as np

x = np.linspace(0, 2, 100_001)
largeur = x[1] - x[0]
aire = (x[:-1] ** 2 * largeur).sum()   # somme des aires des rectangles
print(aire)                             # ≈ 2.6666
```

## À retenir

- $\int_a^b f(x)\,dx$ est l'aire sous la courbe de $f$ entre $a$ et $b$.
- Si $F' = f$, alors $\int_a^b f(x)\,dx = F(b) - F(a)$.
- En probabilités, une aire sous une courbe de densité est une probabilité.
