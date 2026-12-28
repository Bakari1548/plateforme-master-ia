# Découper les données et éviter les fuites

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Pourquoi faut-il mesurer l'erreur d'un modèle sur des données qu'il n'a pas vues (cours 2) ?
2. Que fait la standardisation $z = \dfrac{x - \bar{x}}{s}$, et pourquoi est-elle utile (semaine 13) ?
3. Avec 20 tests au seuil de 5 % sur des données sans aucun effet, quelle est la probabilité d'au moins un faux positif (semaine 12) ?

## Objectifs du cours

- Découper les données en ensembles d'**entraînement**, de **validation** et de **test**, et savoir à quoi sert chacun.
- Utiliser la **stratification**, et adapter le découpage aux données **temporelles** et **groupées**.
- Reconnaître les **fuites de données**, qui rendent une évaluation trop optimiste.
- Appliquer la règle d'or : le test ne sert qu'une fois, à la fin.

## Pourquoi c'est utile en IA

Une évaluation trop optimiste est l'erreur la plus fréquente, et la plus coûteuse, de l'apprentissage automatique. Un modèle annoncé à 95 % qui tombe à 70 % une fois en production a souvent un défaut d'évaluation, pas d'algorithme : un découpage mal fait, ou une information du futur glissée dans les variables. Des études publiées ont dû être retirées pour cette raison. Ce cours vous apprend à construire une évaluation honnête, avant même de choisir un modèle.

## Trois ensembles, trois rôles

On découpe les données disponibles, **avant toute autre chose**, en trois ensembles :

- **l'entraînement** (par exemple 60 %) : pour ajuster les paramètres des modèles ;
- **la validation** (20 %) : pour **comparer** des modèles et **régler** leurs hyperparamètres (degré, nombre de voisins, profondeur…) ;
- **le test** (20 %) : pour **estimer**, une seule fois et à la fin, la performance du modèle retenu.

Pourquoi un ensemble de validation en plus du test ? Parce que choisir un hyperparamètre, c'est aussi apprendre quelque chose des données. Si l'on essaie 50 réglages et qu'on garde celui qui a le meilleur score de test, ce score est optimiste, exactement comme la meilleure de 50 p-valeurs (semaine 12). Le test doit rester **vierge** de toute décision.

Avec scikit-learn, on applique deux fois `train_test_split`. Sur les 569 tumeurs du sein : 20 % pour le test (114), puis 25 % du reste pour la validation (114), et il reste 341 tumeurs pour l'entraînement. Le cours 5 remplace l'ensemble de validation unique par la validation croisée, plus économe en données.

## La stratification

Le découpage se fait **au hasard**, pour que chaque ensemble ressemble aux données complètes. Mais avec peu d'exemples d'une classe, le hasard peut mal tomber. Sur 100 patients dont 10 malades, un test de 20 patients devrait contenir 2 malades ; selon le tirage, on en obtient 3, 0, 3, 2 ou 1. Avec 0 malade, impossible d'évaluer la détection de la maladie.

La **stratification** impose les mêmes proportions de classes dans chaque ensemble : `train_test_split(..., stratify=y)` donne exactement 2 malades dans le test. On stratifie presque toujours en classification.

On fixe aussi `random_state` pour que le découpage soit **reproductible** : sans cela, chaque exécution donnerait un découpage, et un score, différents.

> **À vous (1).** Un jeu contient 1 000 transactions, dont 15 frauduleuses. On garde 20 % pour le test, en stratifiant. Combien de fraudes y aura-t-il dans le test ? Pourquoi est-ce peu pour évaluer un détecteur de fraude ?

## Les données temporelles

Quand les données sont ordonnées dans le temps (ventes, cours de bourse, consommation électrique), un découpage au hasard est une erreur. Le modèle verrait des jours **postérieurs** aux jours de test, et pourrait « interpoler » au lieu de prédire.

**Exemple.** Une série de ventes dérive lentement sur 1 000 jours. On prédit les ventes d'un jour à partir de la date, avec les 5 plus proches voisins.

- Découpage au hasard : $R^2 = 0{,}994$ sur le test. Chaque jour de test est entouré de jours d'entraînement, la veille et le lendemain : il suffit de regarder les voisins.
- Découpage dans le temps (les 800 premiers jours pour l'entraînement, les 200 derniers pour le test) : $R^2 = -0{,}55$, pire qu'une prédiction constante. Le modèle est incapable de prévoir l'avenir, ce qui est la vraie question.

![En haut, une série de ventes sur 1 000 jours avec les jours de test, tirés au hasard, dispersés tout au long de la série : chaque point de test est entouré de points d'entraînement. En bas, la même série coupée au jour 800 : l'entraînement à gauche, le test à droite, dans le futur.](images/decoupage-temporel.svg 'Pour des données temporelles, le test doit être dans le futur de l’entraînement, comme en conditions réelles.')

La règle : **le test doit ressembler à l'usage réel**. Un modèle de prévision sera utilisé sur le futur ; on l'évalue donc sur une période postérieure à son entraînement (`TimeSeriesSplit` dans scikit-learn).

## Les données groupées

Si les données contiennent plusieurs observations d'une même entité (plusieurs radiographies d'un même patient, plusieurs phrases d'un même auteur), un découpage au hasard mettra le même patient dans l'entraînement et dans le test. Le modèle peut alors reconnaître **le patient** plutôt que la maladie. On découpe donc **par groupe** : tous les examens d'un patient vont du même côté (`GroupShuffleSplit`, `GroupKFold`). C'est la règle du bootstrap de la semaine 12 : on découpe selon l'unité tirée au hasard.

## Les fuites de données

Une **fuite** (en anglais _data leakage_) est toute information disponible pendant l'entraînement ou l'évaluation, mais qui ne le serait pas au moment d'une vraie prédiction. Elle rend l'évaluation trop optimiste. Les formes les plus courantes :

**1. Préparer les données avant de les découper.** Calculer la moyenne et l'écart-type pour standardiser, sélectionner les variables les plus corrélées à la cible, ou remplir les valeurs manquantes avec la moyenne **sur toutes les données**, puis découper : l'ensemble de test a influencé la préparation.

**Exemple spectaculaire.** 100 patients, 5 000 variables de **pur bruit**, et une cible tirée à pile ou face : aucun modèle ne peut faire mieux que 50 %. Si l'on sélectionne d'abord les 20 variables les plus liées à la cible **sur toutes les données**, puis qu'on évalue une régression logistique par validation croisée, on obtient **85 %** de bonnes réponses. Parmi 5 000 variables, certaines sont liées à la cible par hasard, sur ces 100 patients précis, y compris ceux du test. Si la sélection est refaite à l'intérieur de chaque découpage, on retombe à **48 %**, la vérité. Le cours 5 montre comment les pipelines de scikit-learn empêchent cette fuite.

**2. Une variable qui contient la réponse.** Pour prédire si un client va résilier, une variable « date de la dernière facture » qui s'arrête à la résiliation contient la réponse. Pour prédire une pneumonie, une variable « antibiotique prescrit » est connue **après** le diagnostic. La question à se poser pour chaque variable : **la connaîtrai-je au moment de prédire ?**

**3. Les doublons.** Si des observations identiques ou presque (la même image recadrée, le même texte copié) sont à la fois dans l'entraînement et dans le test, le modèle les reconnaît.

**4. Le futur dans le passé.** Un découpage au hasard de données temporelles, comme on l'a vu.

Un score étonnamment bon est souvent le premier signe d'une fuite. Avant de se réjouir d'un 99 %, on cherche ce qui pourrait l'expliquer trop facilement.

> **À vous (2).** Pour prédire le prix de vente d'un logement, un collègue utilise la variable « montant des frais de notaire ». Pourquoi est-ce une fuite ?

## La règle d'or

1. Découper **d'abord**, avant toute exploration poussée ou préparation.
2. Toute préparation (standardisation, remplissage, sélection) s'**apprend sur l'entraînement** et s'**applique** ensuite à la validation et au test.
3. Le test ne sert **qu'une fois**, à la fin. Si l'on revient en arrière après l'avoir regardé, il n'est plus un test.

## En Python

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline

# Entraînement, validation et test, stratifiés
X, y = load_breast_cancer(return_X_y=True)
X_reste, X_test, y_reste, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
X_tr, X_val, y_tr, y_val = train_test_split(X_reste, y_reste, test_size=0.25, random_state=0, stratify=y_reste)
print(len(y_tr), len(y_val), len(y_test))                       # 341 114 114

# Une fuite : sélectionner des variables avant de découper
rng = np.random.default_rng(0)
X_bruit = rng.normal(size=(100, 5000))
y_bruit = rng.integers(0, 2, 100)
X_sel = SelectKBest(f_classif, k=20).fit_transform(X_bruit, y_bruit)          # sur TOUTES les données
print(cross_val_score(LogisticRegression(), X_sel, y_bruit, cv=5).mean())       # 0.85 : faux

modele = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())      # sélection refaite à chaque découpage
print(cross_val_score(modele, X_bruit, y_bruit, cv=5).mean())                   # 0.48 : la vérité
```

## À retenir

- Entraînement pour ajuster, validation pour choisir, test pour estimer une seule fois à la fin.
- On stratifie en classification, et l'on fixe `random_state` pour la reproductibilité.
- Données temporelles : le test dans le futur ; données groupées : un groupe entier du même côté.
- Une fuite fait entrer dans l'entraînement une information indisponible au moment de prédire : préparation sur toutes les données, variable qui contient la réponse, doublons, futur.
- Toute préparation s'apprend sur l'entraînement seulement ; un score trop beau doit éveiller les soupçons.

## Réponses

**Questions de rappel.**

1. Parce que l'erreur d'entraînement est optimiste : le modèle a été ajusté sur ces données, et il peut les avoir apprises par cœur.
2. Elle ramène chaque variable à une moyenne nulle et un écart-type de 1 ; elle met les variables à la même échelle, ce qui accélère la descente de gradient.
3. $1 - 0{,}95^{20} \approx 0{,}64$.

**À vous (1).** $15 \times 0{,}2 = 3$ fraudes. Avec 3 exemples, le taux de détection ne peut valoir que 0, $\frac{1}{3}$, $\frac{2}{3}$ ou 1 : l'incertitude est énorme. Il faudrait plus de données, ou la validation croisée (cours 5), pour une évaluation fiable.

**À vous (2).** Les frais de notaire sont calculés à partir du prix de vente, et ne sont connus qu'**après** la vente. Le modèle les utiliserait pour retrouver le prix, mais ils ne seront jamais disponibles au moment de prédire le prix d'un logement à vendre.
