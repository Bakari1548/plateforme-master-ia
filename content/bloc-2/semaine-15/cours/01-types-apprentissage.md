# Les types d’apprentissage

Durée : 70 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une fonction de perte, et que fait-on d'elle pendant l'entraînement (semaine 11) ?
2. Quelle méthode du bloc 1 permet de minimiser une perte sans formule (semaine 13) ?
3. Que contient une ligne d'une matrice de données $X$ de taille $n \times d$ (semaine 4) ?

## Objectifs du cours

- Définir l'**apprentissage automatique** : apprendre une règle à partir d'exemples plutôt que de la programmer.
- Distinguer l'apprentissage **supervisé** (régression, classification), **non supervisé**, **auto-supervisé** et **par renforcement**.
- Connaître le vocabulaire de base : variables, cible, modèle, entraînement, prédiction.
- Utiliser l'interface commune de scikit-learn : `fit`, `predict`.

## Pourquoi c'est utile en IA

Le bloc 1 a posé les outils mathématiques. Le bloc 2 les met au travail : pendant neuf semaines, vous allez construire, évaluer et améliorer des modèles d'apprentissage automatique sur des données réelles. Avant de choisir un algorithme, il faut savoir **quel type de problème** on résout : prédire un prix n'est pas classer des e-mails, et regrouper des clients sans étiquette n'est ni l'un ni l'autre. Ce premier cours donne la carte du territoire, et le vocabulaire que vous utiliserez jusqu'à la fin du parcours.

## Programmer une règle ou l'apprendre

Pour filtrer les spams, on pourrait écrire des règles à la main : « si le message contient _gratuit_ et _gagnez_, c'est un spam ». Très vite, les règles se multiplient, se contredisent, et les spammeurs les contournent.

L'**apprentissage automatique** inverse la démarche : on montre à un algorithme des milliers d'e-mails déjà étiquetés « spam » ou « normal », et il **apprend** lui-même la règle qui les sépare. Formellement, on cherche une fonction $f$ qui associe à une **entrée** $x$ une **sortie** $y$, en choisissant $f$ parmi une famille de fonctions (le **modèle**) de façon à minimiser une perte sur les exemples (semaine 11).

Le vocabulaire :

- une **observation** (ou exemple) : une ligne des données, par exemple un e-mail, un patient, un logement ;
- les **variables** (ou caractéristiques, en anglais _features_) : les colonnes qui décrivent chaque observation, rangées dans une matrice $X$ de taille $n \times d$ ;
- la **cible** (ou étiquette, _label_) : ce qu'on veut prédire, rangé dans un vecteur $y$ ;
- l'**entraînement** : ajuster les paramètres du modèle sur des exemples ;
- la **prédiction** (ou inférence) : appliquer le modèle entraîné à de nouvelles entrées.

## L'apprentissage supervisé

On dispose d'exemples **avec leur réponse** : des couples $(x_i, y_i)$. Le modèle apprend à prédire $y$ à partir de $x$. C'est la situation la plus courante en pratique, et le cœur de ce bloc (semaines 16 à 19).

Selon la nature de la cible :

- **Régression** : $y$ est un nombre. Prédire le prix d'un logement, la consommation électrique de demain, la progression d'une maladie.
- **Classification** : $y$ est une catégorie. Spam ou non (classification **binaire**), le chiffre écrit sur une image (10 classes, classification **multiclasse**), le diagnostic d'une tumeur.

**Exemple : les iris.** Le jeu de données des iris décrit 150 fleurs par 4 mesures (longueur et largeur des sépales et des pétales, en cm) et leur espèce (setosa, versicolor ou virginica). C'est une classification à trois classes : $X$ a 150 lignes et 4 colonnes, $y$ contient 150 étiquettes valant 0, 1 ou 2. La première fleur mesure $(5{,}1 \,;\, 3{,}5 \,;\, 1{,}4 \,;\, 0{,}2)$ et c'est une setosa.

> **À vous (1).** Régression ou classification ? (a) Prédire la note sur 5 étoiles qu'un client donnera à un film. (b) Prédire le nombre de minutes de retard d'un train. (c) Prédire si un client résiliera son abonnement le mois prochain.

## L'apprentissage non supervisé

On dispose seulement des entrées $x_i$, **sans réponse**. Le but est de découvrir une structure cachée dans les données. C'est le sujet de la semaine 20.

- **Partitionnement** (en anglais _clustering_) : regrouper les observations qui se ressemblent. Segmenter des clients selon leurs achats, regrouper des articles de presse par sujet.
- **Réduction de dimension** : résumer de nombreuses variables par quelques-unes. Vous connaissez déjà l'ACP (semaine 6).
- **Détection d'anomalies** : repérer les observations qui ne ressemblent à aucune autre, comme une transaction bancaire frauduleuse.

**Exemple.** Si l'on donne les 150 iris à l'algorithme des $k$-moyennes **sans leurs espèces**, en lui demandant 3 groupes, il retrouve parfaitement les 50 setosa, mais il mélange en partie les deux autres espèces, qui se ressemblent davantage : 14 virginica sont rangées avec les versicolor. Sans étiquettes, l'algorithme ne peut pas savoir quelles différences comptent pour un botaniste.

![À gauche, les 150 iris dans le plan longueur des pétales, largeur des pétales, colorés selon leur vraie espèce : trois nuages, un bien séparé en bas à gauche, deux autres voisins qui se touchent. À droite, les mêmes points colorés selon les trois groupes trouvés par les k-moyennes sans les étiquettes : le premier groupe coïncide avec le nuage isolé, la frontière entre les deux autres groupes ne suit pas exactement celle des espèces.](images/supervise-non-supervise.svg 'À gauche, les vraies espèces (ce qu’un modèle supervisé apprend à prédire) ; à droite, les groupes trouvés sans étiquettes.')

## Deux autres familles

**L'apprentissage auto-supervisé.** On fabrique les étiquettes à partir des données elles-mêmes. Un modèle de langage apprend à prédire le mot suivant d'un texte : la « réponse » est simplement le mot qui suit, présent dans le texte. Aucune annotation humaine n'est nécessaire, ce qui permet d'apprendre sur des milliards de phrases. C'est ainsi que sont pré-entraînés les grands modèles de langage (blocs 4 et 5).

**L'apprentissage par renforcement.** Un **agent** agit dans un **environnement**, reçoit des **récompenses**, et apprend une stratégie qui maximise la récompense totale : jouer aux échecs, piloter un robot, ajuster un modèle de langage avec des retours humains. Il n'y a pas de bonne réponse donnée pour chaque situation, seulement un signal de réussite, souvent tardif.

| Famille          | Données                             | But                          | Exemple                |
| ---------------- | ----------------------------------- | ---------------------------- | ---------------------- |
| Supervisé        | entrées et réponses                 | prédire la réponse           | diagnostic, prix       |
| Non supervisé    | entrées seules                      | découvrir une structure      | segments de clients    |
| Auto-supervisé   | entrées seules, réponses fabriquées | apprendre une représentation | mot suivant d'un texte |
| Par renforcement | actions et récompenses              | apprendre une stratégie      | jeu, robotique         |

> **À vous (2).** Une banque dispose de millions de transactions, dont quelques centaines seulement ont été vérifiées comme frauduleuses ou non. Quelles familles d'apprentissage peut-elle utiliser ?

## L'interface de scikit-learn

**scikit-learn** est la bibliothèque de référence pour l'apprentissage automatique classique en Python. Tous ses modèles partagent la même interface, ce qui permet d'en changer en une ligne :

1. on **crée** le modèle en choisissant ses réglages, appelés **hyperparamètres** (par exemple le nombre de voisins) ;
2. on l'**entraîne** avec `modele.fit(X, y)` ;
3. on **prédit** avec `modele.predict(X_nouveau)`.

Pour un modèle non supervisé, `fit` ne reçoit que `X`. Il faut bien distinguer les **paramètres**, appris pendant `fit` (les poids d'une régression), et les **hyperparamètres**, choisis avant (le degré d'un polynôme, la force d'une régularisation). Régler ces derniers correctement est l'objet des cours 4 et 5.

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.datasets import load_iris, load_diabetes
from sklearn.neighbors import KNeighborsClassifier
from sklearn.linear_model import LinearRegression
from sklearn.cluster import KMeans

# Classification supervisée : les iris
X, y = load_iris(return_X_y=True)
print(X.shape, X[0], y[0])                           # (150, 4) [5.1 3.5 1.4 0.2] 0
clf = KNeighborsClassifier(n_neighbors=5)            # 1. créer (hyperparamètre : 5 voisins)
clf.fit(X, y)                                        # 2. entraîner
print(clf.predict([[5.0, 3.4, 1.5, 0.2], [6.7, 3.0, 5.2, 2.3]]))   # 3. prédire : [0 2]

# Régression supervisée : la progression du diabète
Xd, yd = load_diabetes(return_X_y=True)
reg = LinearRegression().fit(Xd, yd)
print(np.round(reg.predict(Xd[:3]), 1), yd[:3])      # [206.1  68.1 176.9] [151.  75. 141.]

# Non supervisé : trois groupes d'iris, sans regarder y
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print(pd.crosstab(y, km.labels_))                    # espèces en lignes, groupes en colonnes
```

Remarquez que ces prédictions sont faites sur les données d'entraînement elles-mêmes : on ne sait donc rien de la qualité du modèle sur de **nouvelles** données. C'est la question centrale de cette semaine.

## À retenir

- L'apprentissage automatique apprend une fonction $f : x \mapsto y$ à partir d'exemples, en minimisant une perte.
- **Supervisé** : des exemples avec réponses ; **régression** si la cible est un nombre, **classification** si c'est une catégorie.
- **Non supervisé** : des entrées seules, pour regrouper, résumer ou détecter des anomalies.
- **Auto-supervisé** : les réponses sont fabriquées à partir des données ; **par renforcement** : un agent apprend par récompenses.
- Dans scikit-learn : on crée le modèle avec ses hyperparamètres, puis `fit`, puis `predict`.

## Réponses

**Questions de rappel.**

1. Une fonction qui mesure l'erreur du modèle sur les données ; l'entraînement consiste à la minimiser par rapport aux paramètres.
2. La descente de gradient (et ses variantes : mini-lots, momentum, Adam).
3. Les $d$ variables qui décrivent une observation.

**À vous (1).** (a) Les deux points de vue existent : une classification à 5 classes ordonnées, ou une régression dont on arrondit la prédiction ; on parle de régression ordinale. (b) Régression. (c) Classification binaire.

**À vous (2).** L'apprentissage supervisé sur les quelques centaines de transactions étiquetées, et l'apprentissage non supervisé (détection d'anomalies) sur les millions de transactions non étiquetées. Combiner les deux s'appelle l'apprentissage **semi-supervisé**.
