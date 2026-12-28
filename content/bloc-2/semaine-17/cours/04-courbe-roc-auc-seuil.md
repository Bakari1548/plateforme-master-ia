# Courbe ROC, AUC et choix du seuil

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Définissez le rappel et la précision (cours 3).
2. Avec quel seuil `predict` transforme-t-il une probabilité en classe (cours 1) ?
3. Pourquoi ne faut-il pas choisir un hyperparamètre en regardant le test (semaine 15) ?

## Objectifs du cours

- Comprendre que le **seuil de décision** est un choix, et observer son effet sur la précision et le rappel.
- Tracer et lire une **courbe ROC**, et interpréter l'**AUC**.
- Connaître la **courbe précision-rappel**, adaptée aux classes rares.
- **Choisir un seuil** à partir du coût des erreurs, sans fuite.

## Pourquoi c'est utile en IA

Un classifieur probabiliste ne décide rien tout seul : il donne une probabilité, et c'est nous qui fixons à partir de quelle probabilité on agit. Le seuil de 0,5 n'a rien de sacré ; pour un dépistage, on préférera alerter dès 10 % de risque. Choisir le seuil, c'est traduire une décision métier (combien coûte une fausse alerte, combien coûte un cas manqué) en réglage du modèle. La courbe ROC et l'AUC, elles, évaluent le modèle **indépendamment** du seuil : ce sont les métriques les plus utilisées pour comparer des classifieurs binaires.

## Le seuil est un choix

Par défaut, un classifieur prédit la classe positive quand $\hat{p} \geq 0{,}5$. Mais on peut choisir n'importe quel seuil $t$ entre 0 et 1 :

- **un seuil bas** : on alerte souvent ; on détecte plus de positifs (rappel élevé), au prix de plus de fausses alertes (précision plus faible) ;
- **un seuil haut** : on n'alerte que si l'on est très sûr ; peu de fausses alertes, mais plus de cas manqués.

**Exemple.** On reprend la régression logistique à deux variables du cours 1 (rayon et texture des tumeurs, classe positive = maligne). Sur les 143 tumeurs de test, dont 53 malignes :

| Seuil | VP  | FP  | FN  | VN  | Rappel | Précision | Taux de fausses alertes |
| ----- | --- | --- | --- | --- | ------ | --------- | ----------------------- |
| 0,9   | 32  | 0   | 21  | 90  | 0,604  | 1,000     | 0,000                   |
| 0,7   | 39  | 1   | 14  | 89  | 0,736  | 0,975     | 0,011                   |
| 0,5   | 45  | 3   | 8   | 87  | 0,849  | 0,938     | 0,033                   |
| 0,3   | 48  | 7   | 5   | 83  | 0,906  | 0,873     | 0,078                   |
| 0,1   | 52  | 31  | 1   | 59  | 0,981  | 0,627     | 0,344                   |

Le même modèle, avec le seuil 0,1, ne rate plus qu'une tumeur maligne sur 53 ; avec le seuil 0,9, il n'a aucune fausse alerte mais en rate 21. Le **taux de fausses alertes** est la proportion de négatifs signalés à tort : $\dfrac{\text{FP}}{\text{FP} + \text{VN}}$.

Dans scikit-learn, on applique un seuil à la main : `(modele.predict_proba(X)[:, 1] >= t).astype(int)`.

> **À vous (1).** D'après le tableau, combien de tumeurs malignes le seuil 0,3 rate-t-il de moins que le seuil 0,5 ? Combien de fausses alertes en plus ?

## La courbe ROC

En faisant varier le seuil de 1 à 0, on obtient tous les compromis possibles. La **courbe ROC** (_receiver operating characteristic_, un terme venu des radars) les représente :

- en abscisse, le **taux de fausses alertes** $\dfrac{\text{FP}}{\text{FP} + \text{VN}}$ ;
- en ordonnée, le **taux de vrais positifs**, c'est-à-dire le rappel $\dfrac{\text{VP}}{\text{VP} + \text{FN}}$.

Chaque seuil donne un point. Le seuil 1 donne $(0, 0)$ : on n'alerte jamais. Le seuil 0 donne $(1, 1)$ : on alerte toujours. Entre les deux, la courbe monte :

- un modèle **parfait** passe par le coin $(0, 1)$ : tous les positifs détectés, aucune fausse alerte ;
- un modèle **au hasard** suit la diagonale : il détecte des positifs exactement au même rythme qu'il déclenche des fausses alertes ;
- plus la courbe est proche du coin en haut à gauche, meilleur est le modèle.

![À gauche, deux courbes ROC sur le même graphique : celle du modèle rayon et texture, qui monte très vite près de l'axe vertical puis longe le haut du carré ; celle d'un modèle n'utilisant que la texture, plus proche de la diagonale ; et la diagonale en pointillé, celle du hasard. Trois points marquent les seuils 0,9, 0,5 et 0,1 sur la première courbe. À droite, les courbes précision-rappel des deux mêmes modèles.](images/roc-precision-rappel.svg 'La courbe ROC montre tous les compromis entre détections et fausses alertes ; plus elle est proche du coin en haut à gauche, meilleur est le modèle.')

## L'AUC

L'**AUC** (_area under the curve_) est l'aire sous la courbe ROC. Elle résume la qualité du modèle en un nombre, **indépendamment du seuil** :

- AUC = 1 : modèle parfait ;
- AUC = 0,5 : pas mieux que le hasard ;
- AUC < 0,5 : pire que le hasard (on inverse alors les prédictions).

Pour les tumeurs, le modèle rayon et texture a une AUC de **0,969** ; un modèle qui n'utilise que la texture, de 0,815.

L'AUC a une interprétation très parlante : c'est la **probabilité qu'un positif tiré au hasard reçoive une probabilité plus élevée qu'un négatif tiré au hasard**. Sur les tumeurs de test, si l'on compare chaque tumeur maligne à chaque tumeur bénigne, la maligne a la plus forte probabilité dans 96,9 % des paires. L'AUC mesure donc la capacité du modèle à **classer** les exemples dans le bon ordre.

## La courbe précision-rappel

Quand la classe positive est **rare** (1 % de fraudes), la courbe ROC peut être trompeuse : le taux de fausses alertes reste petit même avec beaucoup de fausses alertes, car il est divisé par l'énorme nombre de négatifs. On trace alors la **courbe précision-rappel** : le rappel en abscisse, la précision en ordonnée, pour tous les seuils. Son aire s'appelle la **précision moyenne** (_average precision_, `average_precision_score`) ; ici, 0,96. Pour un modèle au hasard, la précision vaut la proportion de positifs, quel que soit le rappel. Le cours 5 revient sur ce cas.

## Choisir le seuil

Le bon seuil dépend des **coûts** des erreurs. Supposons qu'un faux négatif (un cancer manqué) coûte 10 fois plus cher qu'un faux positif (un examen complémentaire inutile). On cherche le seuil qui minimise le coût total $10 \times \text{FN} + 1 \times \text{FP}$.

Attention à la fuite (semaine 15) : choisir le seuil en regardant le test, c'est régler un hyperparamètre sur le test. On le choisit donc sur l'**entraînement**, avec des probabilités obtenues par validation croisée (`cross_val_predict(..., method="predict_proba")`), qui sont des prédictions « hors échantillon » pour chaque exemple d'entraînement.

**Exemple.** Sur l'entraînement des tumeurs, le coût est minimal pour un seuil de **0,14**. Sur le test, ce seuil donne VP = 52, FP = 23, FN = 1, VN = 67, soit un coût de $10 \times 1 + 23 = 33$, contre $10 \times 8 + 3 = 83$ avec le seuil 0,5. Le modèle est le même ; seul le seuil a changé, et le coût est divisé par 2,5.

Sans coûts explicites, on peut aussi viser un rappel minimal (« détecter au moins 95 % des cancers »), ou maximiser le F1. scikit-learn propose `TunedThresholdClassifierCV`, qui choisit le seuil par validation croisée selon la métrique voulue.

> **À vous (2).** Si une fausse alerte coûtait au contraire 10 fois plus cher qu'un cas manqué, le seuil optimal serait-il plus haut ou plus bas que 0,5 ?

## En Python

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, roc_auc_score, roc_curve
from sklearn.model_selection import cross_val_predict, train_test_split

donnees = load_breast_cancer(as_frame=True)
X, y = donnees.data[["mean radius", "mean texture"]], 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modele = LogisticRegression().fit(X_tr, y_tr)
p_test = modele.predict_proba(X_te)[:, 1]
print(round(roc_auc_score(y_te, p_test), 3))                     # 0.969
taux_fa, taux_vp, seuils = roc_curve(y_te, p_test)               # les points de la courbe ROC

# Choisir le seuil sur l'entraînement, par validation croisée (coût : FN = 10, FP = 1)
p_cv = cross_val_predict(LogisticRegression(), X_tr, y_tr, cv=5, method="predict_proba")[:, 1]
candidats = np.linspace(0.05, 0.95, 91)
couts = [10 * np.sum((p_cv < t) & (y_tr == 1)) + np.sum((p_cv >= t) & (y_tr == 0)) for t in candidats]
seuil = candidats[np.argmin(couts)]
print(round(seuil, 2))                                           # 0.14

# Le test, une fois, avec ce seuil
vn, fp, fn, vp = confusion_matrix(y_te, (p_test >= seuil).astype(int)).ravel()
print(vp, fp, fn, vn, 10 * fn + fp)                              # 52 23 1 67 33
```

## À retenir

- Le seuil de décision est un choix : plus bas, plus de détections et plus de fausses alertes ; plus haut, l'inverse.
- La courbe ROC trace le taux de vrais positifs contre le taux de fausses alertes, pour tous les seuils.
- L'AUC résume le modèle indépendamment du seuil : la probabilité qu'un positif soit mieux classé qu'un négatif.
- Pour des positifs rares, on préfère la courbe précision-rappel et la précision moyenne.
- On choisit le seuil selon le coût des erreurs, sur des prédictions de validation croisée, jamais sur le test.

## Réponses

**Questions de rappel.**

1. Rappel : la part des vrais positifs que le modèle détecte, $\dfrac{\text{VP}}{\text{VP} + \text{FN}}$. Précision : la part des alertes justifiées, $\dfrac{\text{VP}}{\text{VP} + \text{FP}}$.
2. 0,5.
3. Parce que le test servirait alors à un choix : son score deviendrait optimiste et ne mesurerait plus la généralisation.

**À vous (1).** Le seuil 0,3 rate 5 tumeurs malignes contre 8, soit 3 de moins, pour 7 fausses alertes au lieu de 3, soit 4 de plus.

**À vous (2).** Plus haut : on n'alerterait que quand on est très sûr, pour éviter les fausses alertes coûteuses.
