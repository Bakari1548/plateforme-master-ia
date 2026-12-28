## Exercice 1 — Une softmax à la main (guidé)

Un classifieur à trois classes (chat, chien, oiseau) produit les scores $(2 \,;\, 0{,}5 \,;\, -1)$ pour une image dont la vraie classe est « chien ».

1. Calculez les exponentielles des scores et leur somme.
2. Calculez les probabilités. Quelle classe est prédite ?
3. Calculez la perte d'entropie croisée de cette image et le gradient de la perte par rapport aux scores (semaine 14). Comment la descente de gradient va-t-elle modifier les scores ?

### Correction

1. $e^2 \approx 7{,}389$, $e^{0{,}5} \approx 1{,}649$, $e^{-1} \approx 0{,}368$ ; somme $\approx 9{,}406$.
2. $(0{,}786 \,;\, 0{,}175 \,;\, 0{,}039)$. Le modèle prédit « chat » : il se trompe.
3. Perte : $-\ln 0{,}175 \approx 1{,}74$. Gradient : $\hat{p} - p = (0{,}786 \,;\, 0{,}175 - 1 \,;\, 0{,}039) = (0{,}786 \,;\, -0{,}825 \,;\, 0{,}039)$. La descente de gradient diminue fortement le score du chat, augmente fortement celui du chien, et diminue un peu celui de l'oiseau.

## Exercice 2 — Lire les coefficients des iris (à compléter)

1. Complétez le code, qui entraîne une régression logistique multinomiale sur les 150 iris (sans standardisation, pour garder les unités en cm) :

```python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)          # longueur et largeur des sépales, puis des pétales
modele = ...                                # une régression logistique, max_iter=1000
print(modele.coef_.shape)
print(np.round(modele.coef_, 2))
print(np.round(modele.predict_proba([[6.0, 2.9, 4.5, 1.5]]), 3))
```

2. Quelle est la taille de `coef_` ? Que représente chaque ligne ?
3. Quel est le signe du coefficient de la longueur des pétales pour les setosa (classe 0) et pour les virginica (classe 2) ? Interprétez.
4. Quelle espèce le modèle prédit-il pour la fleur $(6{,}0 \,;\, 2{,}9 \,;\, 4{,}5 \,;\, 1{,}5)$, et avec quelle assurance ?

### Correction

1. `modele = LogisticRegression(max_iter=1000).fit(X, y)`.
2. $3 \times 4$ : une ligne de 4 coefficients par espèce, qui sert à calculer le score de cette espèce.
3. Environ $-2{,}52$ pour les setosa, $+2{,}72$ pour les virginica. De longs pétales diminuent le score des setosa et augmentent celui des virginica : les setosa ont de petits pétales, les virginica de grands.
4. Probabilités environ $(0{,}005 \,;\, 0{,}813 \,;\, 0{,}181)$ : le modèle prédit versicolor, avec un doute réel en faveur de virginica (ces deux espèces se chevauchent, semaine 15).

## Exercice 3 — Exactitude dans les k premiers et incertitude (libre)

Sur les chiffres (`load_digits`, test de 30 % stratifié, `random_state=0`, régression logistique standardisée avec `max_iter=3000`) :

1. Calculez l'exactitude dans les 1, 2 et 3 premiers avec `sklearn.metrics.top_k_accuracy_score`.
2. Calculez l'entropie (en bits) de chaque loi prédite. Parmi les 20 images les plus incertaines, combien sont mal classées ? Combien d'erreurs y a-t-il en tout sur le test ?
3. Si un humain vérifie ces 20 images, quelle proportion des erreurs rattrape-t-il, pour quelle charge de travail ?

### Correction

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import top_k_accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
modele = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000)).fit(X_tr, y_tr)
P = modele.predict_proba(X_te)
for k in [1, 2, 3]:
    print(k, round(top_k_accuracy_score(y_te, P, k=k), 3))
H = -(P * np.log2(np.clip(P, 1e-15, 1))).sum(axis=1)
incertaines = np.argsort(-H)[:20]
erreurs = modele.predict(X_te) != y_te
print(erreurs[incertaines].sum(), erreurs.sum())
```

1. Environ 0,972 ; 0,998 ; 1,0.
2. 6 des 20 images les plus incertaines sont mal classées, sur 15 erreurs au total.
3. En vérifiant 20 images sur 540 (moins de 4 %), on rattrape 6 erreurs sur 15, soit 40 %. Vérifier au hasard 20 images n'en rattraperait en moyenne que $20 \times \dfrac{15}{540} \approx 0{,}6$.
