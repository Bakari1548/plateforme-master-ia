## Exercice 1 — Le momentum à la main (guidé)

Soit $f(w) = w^2$, de gradient $2w$. On applique le momentum avec $\eta = 0{,}1$, $\beta = 0{,}5$, $w_0 = 5$ et $v_0 = 0$.

1. Calculez $v_1$, $w_1$, puis $v_2$, $w_2$, puis $v_3$, $w_3$.
2. Comparez avec la descente simple au même taux ($w_t = 5 \times 0{,}8^t$). Lequel est le plus proche de 0 après trois étapes ?
3. Pourquoi $v_2$ est-il plus grand que $v_1$, alors que $w_1 < w_0$ ?

### Correction

1. $v_1 = 0 + 2 \times 5 = 10$, $w_1 = 5 - 0{,}1 \times 10 = 4$. $v_2 = 0{,}5 \times 10 + 8 = 13$, $w_2 = 4 - 1{,}3 = 2{,}7$. $v_3 = 6{,}5 + 5{,}4 = 11{,}9$, $w_3 = 2{,}7 - 1{,}19 = 1{,}51$.
2. Descente simple : $w_3 = 5 \times 0{,}8^3 = 2{,}56$. Le momentum est bien plus proche de 0 (1,51).
3. La vitesse garde la mémoire des gradients passés : $v_2$ additionne le nouveau gradient (8) et la moitié de l'ancienne vitesse (5). Tant que la pente garde le même sens, l'élan s'accumule.

## Exercice 2 — Les premières étapes d'Adam (à compléter)

Un modèle a deux paramètres. Leurs gradients sont d'échelles très différentes et restent constants : $g = (0{,}001 \,;\, 1\,000)$.

1. Calculez à la main $m_1$, $s_1$, $\hat{m}_1$ et $\hat{s}_1$ pour chaque paramètre, avec les réglages par défaut. De combien chaque paramètre bouge-t-il à la première étape, avec $\eta = 0{,}001$ ?
2. Complétez le code pour suivre les déplacements sur 5 étapes :

```python
import numpy as np

g = np.array([0.001, 1000.0])
b1, b2, eta = 0.9, 0.999, 0.001
m = s = np.zeros(2)
for t in range(1, 6):
    m = b1 * m + (1 - b1) * g
    s = ...                                        # moyenne glissante des carrés
    pas = eta * (m / (1 - b1 ** t)) / (np.sqrt(s / (1 - b2 ** t)) + 1e-8)
    print(t, pas)
```

3. Que ferait la descente de gradient simple avec le même taux ?

### Correction

1. $m_1 = 0{,}1\,g$ et $s_1 = 0{,}001\,g^2$ ; après correction, $\hat{m}_1 = g$ et $\hat{s}_1 = g^2$. Le rapport vaut 1 pour les deux paramètres : chacun bouge de $0{,}001$.
2. `s = b2 * s + (1 - b2) * g ** 2`. Les deux pas restent égaux à $0{,}001$ à chaque étape : la correction de biais compense exactement le démarrage à zéro (le premier paramètre est très légèrement en dessous, à cause de $\varepsilon$).
3. Elle déplacerait le premier paramètre de $10^{-6}$ et le second de 1 : un rapport d'un milliard entre les deux. Soit le second explose, soit le premier ne bouge pas.

## Exercice 3 — La vallée de Rosenbrock (libre)

La fonction de Rosenbrock, $f(x, y) = (1 - x)^2 + 100\,(y - x^2)^2$, est un test classique : son minimum, en $(1, 1)$, est au fond d'une vallée étroite et courbée en forme de banane.

1. Calculez son gradient.
2. Depuis $(-1{,}5 \,;\, 2)$, comptez les étapes nécessaires pour atteindre $f < 10^{-4}$ (au plus 50 000) avec la descente simple, le momentum ($\beta = 0{,}9$) et Adam, pour plusieurs taux.
3. Quel est le meilleur résultat de chaque méthode ? Que constatez-vous sur leur sensibilité au taux ?

### Correction

1. $\dfrac{\partial f}{\partial x} = -2(1 - x) - 400x(y - x^2)$ et $\dfrac{\partial f}{\partial y} = 200(y - x^2)$.
2. On obtient par exemple :

| Méthode         | Taux                            | Étapes                           |
| --------------- | ------------------------------- | -------------------------------- |
| Descente simple | 0,0005 / 0,001 / 0,002 / 0,0025 | 19 915 / 9 952 / 1 517 / diverge |
| Momentum        | 0,0002 / 0,0005 / 0,001         | 4 930 / 1 939 / 934              |
| Adam            | 0,001 / 0,01 / 0,1              | 9 349 / 2 763 / 765              |

3. Les trois méthodes finissent par arriver, mais la descente simple n'a qu'une étroite fenêtre de bons taux, juste sous la divergence. Le momentum va plus vite à taux égal. Adam est le plus robuste : il ne diverge pour aucun des taux essayés, et il est le plus rapide avec $\eta = 0{,}1$. Sa normalisation rend le choix du taux beaucoup moins critique.
