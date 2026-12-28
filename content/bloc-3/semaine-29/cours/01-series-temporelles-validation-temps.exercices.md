## Exercice 1 — Les références à la main (guidé)

Voici le prix d'un produit sur 8 mois (FCFA/kg) : 200, 210, 205, 230, 240, 235, 250, 245. On prévoit les mois 5 à 8 à partir des mois précédents.

1. Calculez la prévision naïve des mois 5 à 8 et sa MAE.
2. Calculez la prévision « moyenne du passé » des mois 5 à 8 et sa MAE.
3. Laquelle est la meilleure ? Pourquoi la moyenne du passé est-elle mauvaise ici ?

### Correction

1. Prévisions : 230, 240, 235, 250. Erreurs absolues : $|240 - 230| = 10$, $|235 - 240| = 5$, $|250 - 235| = 15$, $|245 - 250| = 5$. MAE $= 35/4 = 8{,}75$.
2. Moyennes du passé : mois 5 : $(200 + 210 + 205 + 230)/4 = 211{,}25$ ; mois 6 : $1\,085/5 = 217$ ; mois 7 : $1\,320/6 = 220$ ; mois 8 : $1\,570/7 \approx 224{,}3$. Erreurs : 28,75 ; 18 ; 30 ; 20,7. MAE $\approx 24{,}4$.
3. La naïve. La série a une tendance à la hausse : la moyenne du passé reste en retard, parce qu'elle donne autant de poids aux vieux prix, plus bas.

## Exercice 2 — Une validation croisée en avançant (à compléter)

```python
from sklearn.model_selection import TimeSeriesSplit

y = serie.to_numpy()                       # le prix du mil à Kaolack (cours)
tscv = TimeSeriesSplit(n_splits=5)
for pli, (entr, val) in enumerate(tscv.split(y[:202])):
    print(pli, entr.min(), entr.max(), val.min(), val.max())
    prevision = y[val - 1]                 # prévision naïve
    print("  MAE naïve :", round(np.abs(y[val] - ...).mean(), 1))
```

1. Complétez le calcul de la MAE.
2. Décrivez comment évoluent les indices d'entraînement et de validation d'un pli à l'autre.
3. La MAE naïve varie-t-elle beaucoup d'un pli à l'autre ? Que dit cette variation ?

### Correction

1. `np.abs(y[val] - prevision).mean()`.
2. Avec 202 mois et 5 plis, chaque bloc de validation compte 33 mois. Le pli 0 entraîne sur les mois 0 à 36 et valide sur les mois 37 à 69 ; le pli suivant entraîne sur 0 à 69 et valide sur 70 à 102 ; et ainsi de suite jusqu'au pli 4, qui valide sur les mois 169 à 201. L'entraînement grandit, et la validation est toujours le bloc qui le suit.
3. À mesurer. La MAE dépend fortement de la période : elle est bien plus élevée sur un pli qui contient de fortes hausses (comme 2008 ou la période qui précède la flambée de 2022) que sur une période calme. Cette variation rappelle qu'une seule période de test donne une estimation incertaine : on rapporte la moyenne et la dispersion sur les plis.

## Exercice 3 — Une fuite cachée (libre)

Un camarade veut prévoir le prix du mil du mois suivant. Il crée une variable « moyenne mobile centrée sur 3 mois » ($\frac{y_{t-1} + y_t + y_{t+1}}{3}$), standardise toutes les variables sur toute la série, puis entraîne un modèle avec une validation croisée aléatoire. Il obtient une MAE de 4 FCFA/kg.

1. Trouvez les trois fuites.
2. Corrigez sa démarche.
3. Quelle MAE vous attendez-vous à obtenir après correction, et à quoi la comparerez-vous ?

### Correction

1. (a) La moyenne mobile centrée contient $y_{t+1}$, le prix qu'on cherche à prévoir. (b) La standardisation sur toute la série utilise la moyenne et l'écart-type du futur. (c) La validation croisée aléatoire entraîne sur des mois postérieurs aux mois validés.
2. N'utiliser que des variables connues au moment de la prévision (moyennes mobiles **passées**, $\frac{y_{t-2} + y_{t-1} + y_t}{3}$ pour prévoir $y_{t+1}$) ; ajuster la standardisation sur l'entraînement seulement, dans un pipeline ; valider avec `TimeSeriesSplit` et tester sur la période la plus récente.
3. Une MAE de l'ordre de la prévision naïve, autour de 18 FCFA/kg sur la période de test du cours ; c'est à elle qu'il faut comparer. Une MAE de 4 FCFA/kg, quatre fois meilleure que la naïve sur une série aussi persistante, devait éveiller le soupçon.
