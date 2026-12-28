## Exercice 1 — Probabilités et cotes (guidé)

Un modèle de détection de fraude a pour score $s = -4 + 0{,}02 \times \text{montant (€)} + 1{,}5 \times \text{étranger}$, où « étranger » vaut 1 si la carte est utilisée à l'étranger, 0 sinon.

1. Calculez le score, la probabilité de fraude et la cote pour un achat de 100 € en France, puis de 100 € à l'étranger.
2. Par combien la cote est-elle multipliée quand l'achat a lieu à l'étranger ? Vérifiez avec vos résultats.
3. Quel montant, en France, donne une probabilité de fraude de 0,5 ?

### Correction

1. En France : $s = -4 + 2 = -2$, $\hat{p} = \sigma(-2) \approx 0{,}119$, cote $= e^{-2} \approx 0{,}135$. À l'étranger : $s = -0{,}5$, $\hat{p} \approx 0{,}378$, cote $= e^{-0{,}5} \approx 0{,}607$.
2. Par $e^{1{,}5} \approx 4{,}48$. En effet, $\dfrac{0{,}607}{0{,}135} \approx 4{,}48$. La probabilité, elle, n'est pas multipliée par 4,48 (elle passe de 0,119 à 0,378) : c'est la cote qui varie de façon multiplicative.
3. $\hat{p} = 0{,}5$ quand $s = 0$ : $-4 + 0{,}02 \times \text{montant} = 0$, soit un montant de 200 €.

## Exercice 2 — Une régression logistique creuse (à compléter)

Sur les 30 variables des tumeurs du sein (classe 1 = maligne), on veut un modèle qui n'utilise que quelques variables, grâce à une pénalité L1.

1. Complétez le code, qui compte les variables gardées et le score de validation croisée pour plusieurs valeurs de `C` :

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = load_breast_cancer(as_frame=True)
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
for C in [0.05, 0.1, 0.5, 1]:
    modele = make_pipeline(StandardScaler(), LogisticRegression(penalty=..., solver="liblinear", C=C))
    modele.fit(X_tr, y_tr)
    print(C, (modele[-1].coef_ != 0).sum(), round(cross_val_score(modele, X_tr, y_tr, cv=5).mean(), 3))
```

2. Pourquoi le nombre de variables gardées augmente-t-il avec `C` ?
3. Pour `C = 0.1`, affichez les variables gardées et leurs coefficients. Que constatez-vous sur leurs signes ?

### Correction

1. `penalty="l1"`. On obtient : `C = 0.05` : 6 variables, 0,962 ; `C = 0.1` : 7 variables, 0,974 ; `C = 0.5` : 11 variables, 0,972 ; `C = 1` : 15 variables, 0,972.
2. `C` est l'inverse de la force de régularisation : plus il est grand, plus la pénalité L1 est faible, et moins de coefficients sont mis à zéro.
3. Avec `C = 0.1`, le modèle garde `mean concave points`, `radius error`, `worst radius`, `worst texture`, `worst smoothness`, `worst concave points` et `worst symmetry`, avec des coefficients tous positifs (le plus grand, environ 1,96, pour `worst radius`). Des cellules plus grandes, plus irrégulières et plus concaves augmentent la probabilité de malignité. Avec 7 variables sur 30, le modèle obtient 95,8 % sur le test.

## Exercice 3 — La frontière de décision (libre)

On reprend le modèle du cours à deux variables (rayon et texture).

1. Écrivez l'équation de la frontière de décision sous la forme $\text{texture} = a \times \text{rayon} + b$.
2. Tracez les tumeurs de test et cette droite. Combien de tumeurs sont mal classées ?
3. Tracez aussi les droites où la probabilité vaut 0,1 et 0,9. Où se trouvent les tumeurs mal classées par rapport à ces droites ?

### Correction

1. $s = 0$ donne $\text{texture} = \dfrac{18{,}49 - 1{,}014 \times \text{rayon}}{0{,}181} \approx 102{,}2 - 5{,}60 \times \text{rayon}$.
2. Le score de test étant 0,923 sur 143 tumeurs, 11 tumeurs sont du mauvais côté de la droite.
3. $\hat{p} = 0{,}9$ quand $s = \ln 9 \approx 2{,}20$, et $\hat{p} = 0{,}1$ quand $s = -2{,}20$ : ce sont deux droites parallèles à la frontière, de part et d'autre. Exactement 11 tumeurs sont mal classées, et 10 d'entre elles sont entre ces deux droites, là où le modèle hésite : la probabilité indique bien l'incertitude du modèle.
