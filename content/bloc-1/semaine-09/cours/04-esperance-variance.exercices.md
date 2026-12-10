## Exercice 1 — Une loterie (guidé)

Un billet de loterie coûte 1 000 francs CFA. Il rapporte 100 000 francs avec probabilité $0{,}005$, 10 000 francs avec probabilité $0{,}02$, et rien sinon.

1. Calculez l'espérance de ce que rapporte un billet.
2. Quelle est l'espérance du gain net, une fois le prix du billet déduit ?
3. Calculez l'écart-type de ce que rapporte un billet.

### Correction

1. $E[R] = 100\,000 \times 0{,}005 + 10\,000 \times 0{,}02 + 0 = 500 + 200 = 700$ francs.
2. $E[R - 1\,000] = 700 - 1\,000 = -300$ francs, par linéarité : en moyenne, on perd 300 francs par billet.
3. $E[R^2] = 10^{10} \times 0{,}005 + 10^8 \times 0{,}02 = 5 \times 10^7 + 2 \times 10^6 = 5{,}2 \times 10^7$. $\text{Var}(R) = 5{,}2 \times 10^7 - 700^2 = 51\,510\,000$, et $\sigma \approx 7\,177$ francs : dix fois l'espérance. La loterie attire par sa dispersion, pas par son espérance.

## Exercice 2 — La loi de Bernoulli (à compléter)

Soit $X$ de loi de Bernoulli de paramètre $p$.

1. Complétez : $E[X] = 1 \times \ldots + 0 \times \ldots = \ldots$
2. Remarquez que $X^2 = X$ (car $0^2 = 0$ et $1^2 = 1$). Déduisez-en $E[X^2]$, puis $\text{Var}(X)$.
3. Pour quelle valeur de $p$ la variance est-elle la plus grande ? Interprétez.

### Correction

1. $E[X] = 1 \times p + 0 \times (1 - p) = p$.
2. $E[X^2] = E[X] = p$, donc $\text{Var}(X) = p - p^2 = p(1 - p)$.
3. $p(1 - p)$ est une parabole tournée vers le bas, maximale en $p = 0{,}5$, où elle vaut $0{,}25$. L'issue est la plus incertaine quand les deux résultats sont également probables ; elle est certaine, et la variance nulle, pour $p = 0$ ou $p = 1$.

## Exercice 3 — Un ensemble de cinq modèles (libre)

Cinq modèles prédisent la même grandeur. L'erreur de chacun a pour espérance 0 et pour écart-type 2. On prend comme prédiction la moyenne des cinq.

1. Si les erreurs des cinq modèles sont indépendantes, quelle est la variance de l'erreur de la moyenne ?
2. Vérifiez par simulation avec `rng.normal(size=(1_000_000, 5)) * 2`.
3. En réalité, les modèles ont été entraînés sur les mêmes données et se trompent souvent ensemble. Simulez des erreurs qui partagent une part commune : $\varepsilon_i = 2\left(\sqrt{0{,}5}\,Z + \sqrt{0{,}5}\,Z_i\right)$, où $Z$ est commune aux cinq modèles et les $Z_i$ propres à chacun, toutes de loi normale centrée réduite. Que devient la variance de la moyenne ?

### Correction

1. Chaque erreur a pour variance 4. La moyenne de 5 variables indépendantes a une variance divisée par 5 : $\dfrac{4}{5} = 0{,}8$.
2. La simulation donne environ $0{,}80$.
3. Chaque $\varepsilon_i$ a toujours une variance de 4, mais la simulation donne une variance d'environ $2{,}4$ pour la moyenne : la part commune $Z$ ne se moyenne pas. Seules les erreurs indépendantes s'annulent entre elles. C'est pourquoi les forêts aléatoires (bloc 2) cherchent à rendre leurs arbres aussi différents que possible. Le calcul exact passe par la **covariance**, que vous verrez en semaine 10.
