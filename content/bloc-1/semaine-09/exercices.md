## Exercice 1 — Série mélangée : supprimer ou garder ?

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 5 et 7.

Un filtre reçoit un e-mail qui contient le mot « gratuit ». 20 % des e-mails sont des spams ; « gratuit » apparaît dans 40 % des spams et dans 2 % des e-mails normaux.

1. Calculez $P(\text{spam} \mid \text{gratuit})$.
2. Supprimer un e-mail normal coûte cher (on perd un message important) : on compte un coût de 10. Laisser passer un spam est moins grave : coût 1. Calculez l'espérance du coût si l'on supprime l'e-mail, puis si on le garde.
3. Que doit faire le filtre ? À partir de quelle probabilité de spam faudrait-il supprimer ?

### Correction

1. $\dfrac{0{,}2 \times 0{,}4}{0{,}2 \times 0{,}4 + 0{,}8 \times 0{,}02} = \dfrac{0{,}08}{0{,}096} \approx 0{,}833$.
2. Si l'on supprime, on paie 10 quand l'e-mail est normal : $E = 10 \times 0{,}167 \approx 1{,}67$. Si on le garde, on paie 1 quand c'est un spam : $E = 1 \times 0{,}833 \approx 0{,}83$.
3. Il faut le **garder**, bien qu'il soit probablement un spam : l'erreur de suppression coûte trop cher. Supprimer devient préférable quand $10(1 - p) < p$, soit $p > \dfrac{10}{11} \approx 0{,}91$. Décider, ce n'est pas choisir l'hypothèse la plus probable, c'est minimiser l'espérance du coût. Vous retrouverez cette idée avec le choix du seuil d'un classifieur au bloc 2.

## Exercice 2 — Série mélangée : répondre au hasard

Un examen comporte 20 questions à 4 choix. Un étudiant répond complètement au hasard. Il faut 10 bonnes réponses pour réussir.

1. Quelle loi suit son nombre $X$ de bonnes réponses ? Donnez son espérance et son écart-type.
2. Calculez $P(X \geq 10)$ avec `scipy.stats`.
3. Vérifiez par une simulation d'un million d'examens, avec la marge.

### Correction

1. $X$ suit $\mathcal{B}(20;\ 0{,}25)$ : $E[X] = 5$ et $\sigma = \sqrt{20 \times 0{,}25 \times 0{,}75} \approx 1{,}94$.
2. `binom.sf(9, 20, 0.25)` donne environ $0{,}0139$ : un peu plus d'une chance sur cent.
3. `(rng.binomial(20, 0.25, size=1_000_000) >= 10).mean()` donne environ $0{,}014$, avec une marge de $2\sqrt{0{,}014 \times 0{,}986 / 10^6} \approx 0{,}0002$.

## Exercice 3 — Série mélangée : la valeur de λ la plus favorable

Pour une loi de Poisson de paramètre $\lambda$, on s'intéresse à la probabilité d'observer exactement 2 événements : $f(\lambda) = P(X = 2) = \dfrac{\lambda^2 e^{-\lambda}}{2}$.

1. Avec la règle du produit (semaine 7), calculez $f'(\lambda)$.
2. Pour quelle valeur de $\lambda$ la probabilité d'observer 2 événements est-elle la plus grande ? Vérifiez que c'est un maximum.
3. Interprétez ce résultat.

### Correction

1. $f'(\lambda) = \dfrac{1}{2}\left(2\lambda e^{-\lambda} - \lambda^2 e^{-\lambda}\right) = \dfrac{\lambda(2 - \lambda)e^{-\lambda}}{2}$.
2. Pour $\lambda > 0$, $f'(\lambda) = 0$ donne $\lambda = 2$. La dérivée est positive avant 2 et négative après : c'est un maximum, où $f(2) = 2e^{-2} \approx 0{,}27$.
3. Si l'on a observé 2 événements, la valeur de $\lambda$ qui rend cette observation la plus probable est $\lambda = 2$, le nombre observé. C'est le principe du **maximum de vraisemblance**, que vous étudierez en semaine 11.

## Exercice 4 — Série mélangée : la distance moyenne dans un carré

On tire deux points au hasard, uniformément, dans le carré $[0, 1] \times [0, 1]$.

1. Estimez par Monte-Carlo l'espérance de leur distance (la norme de la semaine 5), avec un million de paires.
2. Donnez la marge à deux écarts-types.
3. La valeur exacte est $\dfrac{2 + \sqrt{2} + 5\ln\!\left(1 + \sqrt{2}\right)}{15}$. Est-elle compatible avec votre estimation ?

### Correction

1. Par exemple :

```python
import numpy as np

rng = np.random.default_rng(0)
p = rng.random((1_000_000, 2))
q = rng.random((1_000_000, 2))
d = np.linalg.norm(p - q, axis=1)
print(d.mean(), 2 * d.std() / np.sqrt(len(d)))   # ≈ 0.5214 ± 0.0005
```

2. La marge est d'environ $0{,}0005$.
3. La valeur exacte vaut environ $0{,}52141$ : elle est bien dans l'intervalle. Le calcul exact demande une intégrale double délicate ; la simulation tient en cinq lignes.
