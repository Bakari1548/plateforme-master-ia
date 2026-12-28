## Exercice 1 — Deux détecteurs de fraude (guidé)

Sur 10 000 transactions, dont 100 frauduleuses, deux modèles sont comparés.

- Le modèle A signale 150 transactions, dont 80 frauduleuses.
- Le modèle B signale 60 transactions, dont 54 frauduleuses.

1. Construisez la matrice de confusion de chaque modèle.
2. Calculez l'exactitude, la précision, le rappel et le F1 de chacun.
3. Une banque peut faire vérifier toutes les alertes par un agent, et une fraude manquée lui coûte très cher. Quel modèle choisir ? Calculez le score $F_2 = \dfrac{5 \times \text{précision} \times \text{rappel}}{4 \times \text{précision} + \text{rappel}}$, qui favorise le rappel, pour confirmer.

### Correction

1. A : VP = 80, FP = 70, FN = 20, VN = 9 830. B : VP = 54, FP = 6, FN = 46, VN = 9 894.
2. A : exactitude 0,991, précision $\dfrac{80}{150} \approx 0{,}533$, rappel 0,80, F1 $\approx 0{,}640$. B : exactitude 0,9948, précision 0,90, rappel 0,54, F1 $\approx 0{,}675$. B gagne sur l'exactitude et le F1.
3. Le modèle A, qui détecte 80 % des fraudes contre 54 % : ses 70 fausses alertes seront écartées par les agents. Son $F_2$ vaut environ 0,727, contre 0,587 pour B. L'exactitude (99,1 % contre 99,5 %) était trompeuse : un modèle qui ne signale rien atteint déjà 99 %.

## Exercice 2 — Une matrice de confusion multiclasse (à compléter)

On classe les vins avec 5 plus proches voisins **sans standardisation** (ce qui dégrade le modèle, semaine 15), pour obtenir des erreurs à analyser.

1. Complétez le code :

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
pred = KNeighborsClassifier(n_neighbors=5).fit(X_tr, y_tr).predict(X_te)
print(confusion_matrix(y_te, pred))
print(np.round(precision_score(y_te, pred, average=None), 3))
print(np.round(recall_score(y_te, pred, average=None), 3))
print(round(f1_score(y_te, pred, average=...), 3), round(f1_score(y_te, pred, average="weighted"), 3))
```

2. Quelle classe est la mieux reconnue ? Laquelle est la plus souvent confondue, et avec quoi ?
3. Pourquoi la précision de la classe 0 n'est-elle que de 0,75, alors que son rappel vaut 1 ?

### Correction

1. `average="macro"`. Matrice : $\begin{pmatrix} 18 & 0 & 0 \\ 2 & 13 & 6 \\ 4 & 3 & 8 \end{pmatrix}$. Précisions $(0{,}75 \,;\, 0{,}812 \,;\, 0{,}571)$, rappels $(1 \,;\, 0{,}619 \,;\, 0{,}533)$, F1 macro 0,704, F1 pondéré 0,712, pour une exactitude de 0,722.
2. La classe 0 : ses 18 vins sont tous reconnus. La classe 2 est la moins bien reconnue (8 sur 15) ; et 6 vins de la classe 1 sont pris pour des vins de classe 2.
3. Le modèle prédit « classe 0 » pour 24 vins : les 18 vrais, plus 2 vins de classe 1 et 4 de classe 2. Il ne rate aucun vin de classe 0 (rappel 1), mais une prédiction « classe 0 » sur quatre est fausse (précision $\dfrac{18}{24} = 0{,}75$).

## Exercice 3 — Les métriques à la main (libre)

1. Écrivez une fonction `metriques(y_vrai, y_pred)` qui calcule, avec NumPy seulement, VP, FP, FN, VN, puis l'exactitude, la précision, le rappel et le F1 d'un classifieur binaire.
2. Vérifiez-la sur les prédictions de la régression logistique du cours (tumeurs du sein), en comparant avec `precision_score`, `recall_score` et `f1_score`.
3. Que doit renvoyer votre fonction si le modèle ne prédit aucun positif ? Comment scikit-learn gère-t-il ce cas ?

### Correction

```python
import numpy as np

def metriques(y_vrai, y_pred):
    y_vrai, y_pred = np.asarray(y_vrai), np.asarray(y_pred)
    vp = np.sum((y_vrai == 1) & (y_pred == 1))
    fp = np.sum((y_vrai == 0) & (y_pred == 1))
    fn = np.sum((y_vrai == 1) & (y_pred == 0))
    vn = np.sum((y_vrai == 0) & (y_pred == 0))
    exactitude = (vp + vn) / len(y_vrai)
    precision = vp / (vp + fp) if vp + fp > 0 else 0.0
    rappel = vp / (vp + fn) if vp + fn > 0 else 0.0
    f1 = 2 * precision * rappel / (precision + rappel) if precision + rappel > 0 else 0.0
    return vp, fp, fn, vn, exactitude, precision, rappel, f1
```

1. et 2. Sur les tumeurs, la fonction renvoie VP = 51, FP = 0, FN = 2, VN = 90, une exactitude de 0,986, une précision de 1,0, un rappel de 0,962 et un F1 de 0,981 : les mêmes valeurs que scikit-learn.
2. Sans aucun positif prédit, la précision est une division par 0, non définie. On choisit une convention, ici 0. scikit-learn renvoie aussi 0, avec un avertissement (`UndefinedMetricWarning`), et l'option `zero_division` permet de choisir la valeur.
