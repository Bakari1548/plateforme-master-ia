## Exercice 1 — Une courbe ROC à la main (guidé)

Un modèle donne les probabilités suivantes à six exemples :

| Exemple       | a   | b   | c   | d   | e   | f   |
| ------------- | --- | --- | --- | --- | --- | --- |
| Classe réelle | 1   | 1   | 0   | 1   | 0   | 0   |
| Probabilité   | 0,9 | 0,8 | 0,7 | 0,6 | 0,4 | 0,2 |

1. Pour chaque seuil 0,9 ; 0,8 ; 0,7 ; 0,6 ; 0,4 ; 0,2 (on prédit 1 si $\hat{p} \geq$ seuil), calculez le taux de vrais positifs et le taux de fausses alertes.
2. Placez les points, ajoutez $(0, 0)$, et tracez la courbe ROC. Calculez l'aire sous la courbe.
3. Vérifiez l'interprétation de l'AUC : formez les 9 paires (un positif, un négatif) et comptez celles où le positif a la plus forte probabilité.

### Correction

1. Il y a 3 positifs et 3 négatifs.

| Seuil | VP  | FP  | Taux de vrais positifs | Taux de fausses alertes |
| ----- | --- | --- | ---------------------- | ----------------------- |
| 0,9   | 1   | 0   | 1/3                    | 0                       |
| 0,8   | 2   | 0   | 2/3                    | 0                       |
| 0,7   | 2   | 1   | 2/3                    | 1/3                     |
| 0,6   | 3   | 1   | 1                      | 1/3                     |
| 0,4   | 3   | 2   | 1                      | 2/3                     |
| 0,2   | 3   | 3   | 1                      | 1                       |

2. La courbe monte de $(0, 0)$ à $(0, 2/3)$, va à $(1/3, 2/3)$, monte à $(1/3, 1)$, puis longe le haut jusqu'à $(1, 1)$. Aire : un rectangle de largeur 1/3 et de hauteur 2/3, plus un rectangle de largeur 2/3 et de hauteur 1, soit $\dfrac{2}{9} + \dfrac{6}{9} = \dfrac{8}{9} \approx 0{,}889$. `roc_auc_score` donne la même valeur.
3. Le positif a gagné 3 paires (0,9 bat 0,7, 0,4 et 0,2), le positif b aussi 3, le positif d seulement 2 (0,6 perd contre 0,7). Total : 8 paires sur 9, soit $\dfrac{8}{9}$ : c'est bien l'AUC. Le seul défaut de classement est l'exemple c, un négatif placé au-dessus du positif d.

## Exercice 2 — Choisir le seuil automatiquement (à compléter)

`TunedThresholdClassifierCV` choisit le seuil qui maximise une métrique, par validation croisée sur l'entraînement.

1. Complétez le code pour choisir le seuil qui maximise le F1 :

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import TunedThresholdClassifierCV, train_test_split

donnees = load_breast_cancer(as_frame=True)
X, y = donnees.data[["mean radius", "mean texture"]], 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

regle = TunedThresholdClassifierCV(LogisticRegression(), scoring=..., cv=5).fit(X_tr, y_tr)
print(round(regle.best_threshold_, 3))
print(round(f1_score(y_te, regle.predict(X_te)), 3))
print(round(f1_score(y_te, LogisticRegression().fit(X_tr, y_tr).predict(X_te)), 3))
```

2. Quel seuil est retenu ? Le F1 sur le test s'améliore-t-il beaucoup par rapport au seuil 0,5 ?
3. Pourquoi le seuil qui maximise le F1 est-il si différent du seuil 0,14 du cours ?

### Correction

1. `scoring="f1"`.
2. Le seuil retenu vaut environ 0,424. Le F1 sur le test passe de 0,891 à 0,893 : presque rien. Pour cette métrique, 0,5 était déjà un bon choix.
3. Le F1 donne autant d'importance à la précision qu'au rappel. Le seuil 0,14 du cours venait d'un coût qui pénalise 10 fois plus un cancer manqué qu'une fausse alerte : il pousse le seuil beaucoup plus bas. Le bon seuil dépend de ce que l'on cherche à optimiser, pas seulement du modèle.

## Exercice 3 — Garantir un rappel (libre)

Un service de radiologie exige de détecter **au moins 95 %** des tumeurs malignes.

1. Sur les tumeurs (rayon et texture, même découpage que le cours), calculez des probabilités par validation croisée sur l'entraînement, puis trouvez le seuil **le plus haut** dont le rappel atteint 95 % (testez les seuils de 0,95 à 0,05 par pas de 0,01).
2. Appliquez ce seuil au test. Le rappel exigé est-il respecté ? Quelle précision obtient-on ?
3. Expliquez à la responsable du service ce que signifie cette précision en pratique.

### Correction

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import cross_val_predict, train_test_split

donnees = load_breast_cancer(as_frame=True)
X, y = donnees.data[["mean radius", "mean texture"]], 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

p_cv = cross_val_predict(LogisticRegression(), X_tr, y_tr, cv=5, method="predict_proba")[:, 1]
for seuil in np.round(np.linspace(0.95, 0.05, 91), 2):
    if recall_score(y_tr, (p_cv >= seuil).astype(int)) >= 0.95:
        break
print(seuil)                                                  # 0.14

p_test = LogisticRegression().fit(X_tr, y_tr).predict_proba(X_te)[:, 1]
pred = (p_test >= seuil).astype(int)
print(round(recall_score(y_te, pred), 3), round(precision_score(y_te, pred), 3))  # 0.981 0.693
```

1. Le seuil trouvé est 0,14 (le même que celui du coût 10 contre 1, par coïncidence).
2. Sur le test, le rappel vaut 0,981 : 52 tumeurs malignes sur 53 sont détectées, l'exigence est respectée. La précision tombe à 0,693.
3. Sur 10 alertes, environ 7 sont de vrais cancers et 3 sont des tumeurs bénignes qui passeront un examen complémentaire inutile. C'est le prix à payer pour ne manquer qu'environ 2 % des cancers. Rien ne garantit exactement 95 % sur de nouveaux patients : le seuil a été estimé sur l'entraînement, il faut surveiller le rappel une fois le modèle en service.
