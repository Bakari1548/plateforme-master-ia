## Exercice 1 — La règle de la chaîne pas à pas (guidé)

Pour chaque fonction, repérez la fonction extérieure et la fonction intérieure, puis dérivez. Donnez enfin la valeur de la dérivée en $x = 1$.

1. $f(x) = (x^2 + 1)^4$
2. $g(x) = \ln(1 + x^2)$
3. $k(x) = e^{3x - 2}$

Vérifiez vos trois valeurs en Python avec une petite différence : `(f(1 + 1e-6) - f(1 - 1e-6)) / 2e-6`.

### Correction

1. Extérieur $u^4$ (dérivée $4u^3$), intérieur $u = x^2 + 1$ (dérivée $2x$) : $f'(x) = 4(x^2 + 1)^3 \times 2x = 8x(x^2 + 1)^3$. En $x = 1$ : $8 \times 1 \times 2^3 = 64$.
2. Extérieur $\ln u$ (dérivée $\dfrac{1}{u}$), intérieur $u = 1 + x^2$ (dérivée $2x$) : $g'(x) = \dfrac{2x}{1 + x^2}$. En $x = 1$ : $\dfrac{2}{2} = 1$.
3. Extérieur $e^u$, intérieur $u = 3x - 2$ (dérivée 3) : $k'(x) = 3e^{3x - 2}$. En $x = 1$ : $3e \approx 8{,}155$.

Python donne $64{,}000$, $1{,}000$ et $8{,}155$.

## Exercice 2 — Le développement de $\ln(1 + x)$ (à compléter)

On pose $f(x) = \ln(1 + x)$, et on cherche son développement autour de $a = 0$.

1. Complétez : $f(0) = \ldots$, $f'(x) = \dfrac{1}{1 + x}$ donc $f'(0) = \ldots$, $f''(x) = \ldots$ donc $f''(0) = \ldots$.
2. Écrivez l'approximation d'ordre 2 de $\ln(1 + x)$.
3. Utilisez-la pour approcher $\ln(1{,}2)$, et comparez avec `math.log(1.2)`.
4. Sachant que $f'''(0) = 2$, ajoutez le terme d'ordre 3. L'approximation s'améliore-t-elle ?

### Correction

1. $f(0) = \ln 1 = 0$ ; $f'(0) = 1$ ; $f''(x) = -\dfrac{1}{(1 + x)^2}$ (règle de la chaîne sur $(1 + x)^{-1}$), donc $f''(0) = -1$.
2. $\ln(1 + x) \approx 0 + 1 \times x + \dfrac{-1}{2}x^2 = x - \dfrac{x^2}{2}$.
3. Avec $x = 0{,}2$ : $0{,}2 - 0{,}02 = 0{,}18$. La vraie valeur est $0{,}18232$ : erreur d'environ $0{,}0023$.
4. Le terme d'ordre 3 vaut $\dfrac{2}{3!}x^3 = \dfrac{x^3}{3} \approx 0{,}00267$, d'où $0{,}18267$ : l'erreur tombe à environ $0{,}0003$. Le développement complet est $x - \dfrac{x^2}{2} + \dfrac{x^3}{3} - \dfrac{x^4}{4} + \cdots$.

## Exercice 3 — Choisir le pas d'apprentissage (libre)

On veut minimiser $f(x) = 2x^2$ par descente : $x \leftarrow x - \eta f'(x)$, en partant de $x = 1$.

1. Calculez la position après un pas, puis la valeur de $f$, pour $\eta = 0{,}1$ ; $0{,}25$ ; $0{,}4$ ; $0{,}5$ et $0{,}6$.
2. Pour quelles valeurs de $\eta$ la fonction baisse-t-elle ?
3. Quel pas atteint le minimum en un seul coup ? Reliez-le à la dérivée seconde.

### Correction

1. $f'(x) = 4x$, donc $f'(1) = 4$ et la nouvelle position est $1 - 4\eta$.

| $\eta$ | nouvelle position | $f$ après le pas    |
| ------ | ----------------- | ------------------- |
| 0,1    | 0,6               | 0,72                |
| 0,25   | 0                 | 0                   |
| 0,4    | −0,6              | 0,72                |
| 0,5    | −1                | 2 (comme au départ) |
| 0,6    | −1,4              | 3,92                |

2. $f$ baisse quand $|1 - 4\eta| < 1$, c'est-à-dire pour $0 < \eta < 0{,}5$. Avec $\eta = 0{,}4$, on saute par-dessus le minimum mais on retombe plus bas ; à partir de $0{,}5$, on remonte, et l'algorithme diverge si on répète le pas.
3. $\eta = 0{,}25$ : on arrive directement en 0. Or $f''(x) = 4$, et $0{,}25 = \dfrac{1}{f''}$. L'ordre 2 de Taylor explique pourquoi : pour une parabole, le pas qui va au fond est $h = -\dfrac{f'(x)}{f''(x)}$. C'est la **méthode de Newton**, qui utilise la courbure pour choisir le pas.
