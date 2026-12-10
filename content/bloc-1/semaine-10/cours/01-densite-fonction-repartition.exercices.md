## Exercice 1 — Trouver la constante (guidé)

On pose $f(x) = c\,x^2$ pour $0 \leq x \leq 3$, et $f(x) = 0$ ailleurs.

1. Trouvez la constante $c$ pour que $f$ soit une densité.
2. Calculez la fonction de répartition $F(x)$ sur $[0, 3]$, puis $P(X \leq 1)$.
3. Calculez la médiane et l'espérance de $X$.

### Correction

1. $\displaystyle\int_0^3 c\,x^2\,dx = c\left[\frac{x^3}{3}\right]_0^3 = 9c = 1$, donc $c = \dfrac{1}{9}$.
2. $F(x) = \displaystyle\int_0^x \frac{t^2}{9}\,dt = \frac{x^3}{27}$, et $P(X \leq 1) = \dfrac{1}{27} \approx 0{,}037$.
3. Médiane : $\dfrac{x^3}{27} = 0{,}5$, soit $x = \sqrt[3]{13{,}5} \approx 2{,}38$. Espérance : $\displaystyle\int_0^3 x \times \frac{x^2}{9}\,dx = \left[\frac{x^4}{36}\right]_0^3 = \frac{81}{36} = 2{,}25$.

## Exercice 2 — Simuler par la méthode de l'inverse (à compléter)

Soit la densité $f(x) = 3(1 - x)^2$ sur $[0, 1]$.

1. Vérifiez que $F(x) = 1 - (1 - x)^3$ sur $[0, 1]$, en dérivant.
2. Complétez : $P(X \leq 0{,}5) = \ldots$ et la médiane vaut $\ldots$
3. Inversez $F$ : si $U = F(X)$, alors $X = \ldots$ Simulez 100 000 valeurs et vérifiez vos réponses de la question 2.

### Correction

1. $F'(x) = -3(1 - x)^2 \times (-1) = 3(1 - x)^2 = f(x)$, et $F(0) = 0$, $F(1) = 1$.
2. $P(X \leq 0{,}5) = 1 - 0{,}5^3 = 0{,}875$. Médiane : $(1 - x)^3 = 0{,}5$, soit $x = 1 - \sqrt[3]{0{,}5} \approx 0{,}206$.
3. $U = 1 - (1 - X)^3$ donne $X = 1 - (1 - U)^{1/3}$. Avec `X = 1 - (1 - rng.random(100_000)) ** (1 / 3)`, on trouve $(X \leq 0{,}5)$ en proportion d'environ $0{,}877$ et une médiane d'environ $0{,}206$.

## Exercice 3 — Le temps de réponse d'un serveur (libre)

Le temps de réponse d'un serveur, en secondes, a pour densité $f(x) = x\,e^{-x}$ pour $x \geq 0$.

1. Vérifiez avec `scipy.integrate.quad` que l'aire totale vaut 1 (utilisez `np.inf` comme borne).
2. Calculez l'espérance et l'écart-type du temps de réponse.
3. On considère qu'un temps de plus de 3 secondes est trop long. Quelle est la proportion de réponses trop lentes ? (Indice : $F(x) = 1 - (1 + x)e^{-x}$.)

### Correction

1. `quad(lambda x: x * np.exp(-x), 0, np.inf)` donne 1.
2. $E[X] = \displaystyle\int_0^\infty x^2 e^{-x}\,dx = 2$ secondes. $E[X^2] = \displaystyle\int_0^\infty x^3 e^{-x}\,dx = 6$, donc $\text{Var}(X) = 6 - 4 = 2$ et $\sigma = \sqrt{2} \approx 1{,}41$ seconde.
3. $P(X > 3) = 1 - F(3) = 4e^{-3} \approx 0{,}199$ : environ une réponse sur cinq est trop lente. Cette loi est un cas particulier de la loi gamma, fréquente pour des durées.
