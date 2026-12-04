## Exercice 1 — Deux dés

On lance deux dés équilibrés, un rouge et un bleu. Il y a $6 \times 6 = 36$ résultats possibles, tous équiprobables.

1. Quelle est la probabilité que la somme des deux dés soit égale à 7 ?
2. Quelle est la probabilité d'obtenir au moins un 6 ? (Indice : passez par le complémentaire.)
3. Vérifiez vos deux réponses par une simulation de 100 000 lancers avec NumPy.

### Correction

1. Les couples (rouge, bleu) de somme 7 sont $(1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)$ : 6 cas sur 36, donc $P = \dfrac{6}{36} = \dfrac{1}{6} \approx 0{,}167$.
2. Le contraire de « au moins un 6 » est « aucun 6 » : chaque dé a 5 chances sur 6 de ne pas faire 6, et les deux dés sont indépendants, donc $P(\text{aucun } 6) = \dfrac{5}{6} \times \dfrac{5}{6} = \dfrac{25}{36}$. Ainsi $P(\text{au moins un } 6) = 1 - \dfrac{25}{36} = \dfrac{11}{36} \approx 0{,}306$.
3. En code :

```python
rng = np.random.default_rng(0)
rouge = rng.integers(1, 7, size=100_000)
bleu = rng.integers(1, 7, size=100_000)
print((rouge + bleu == 7).mean())              # ≈ 0.167
print(((rouge == 6) | (bleu == 6)).mean())     # ≈ 0.306
```

## Exercice 2 — Une classe de 40 élèves

Dans une classe de 40 élèves, 25 suivent l'option maths, 15 l'option informatique, et 10 suivent les deux. On choisit un élève au hasard.

1. Quelle est la probabilité qu'il suive au moins une des deux options ?
2. Il suit l'option maths. Quelle est la probabilité qu'il suive aussi l'option informatique ?
3. Les événements « suit maths » et « suit informatique » sont-ils indépendants ?

### Correction

1. Par la règle de la réunion : $P(M \text{ ou } I) = \dfrac{25}{40} + \dfrac{15}{40} - \dfrac{10}{40} = \dfrac{30}{40} = 0{,}75$.
2. On se restreint aux 25 élèves qui suivent maths, dont 10 suivent aussi informatique : $P(I \mid M) = \dfrac{10}{25} = 0{,}4$.
3. $P(M) \times P(I) = \dfrac{25}{40} \times \dfrac{15}{40} = 0{,}625 \times 0{,}375 \approx 0{,}234$, alors que $P(M \text{ et } I) = \dfrac{10}{40} = 0{,}25$. Les deux nombres sont différents : les événements ne sont **pas** indépendants. On le voit aussi en comparant $P(I \mid M) = 0{,}4$ à $P(I) = 0{,}375$ : savoir qu'un élève suit maths change un peu la probabilité qu'il suive informatique.
