# Softmax et plusieurs classes

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Comment la fonction softmax transforme-t-elle des scores en probabilités (semaine 14) ?
2. Que vaut la perte d'entropie croisée pour une image dont le modèle donne la probabilité 0,7 à la bonne classe (semaine 14) ?
3. Dans une régression logistique binaire, comment passe-t-on du score à la probabilité (cours 1) ?

## Objectifs du cours

- Étendre la régression logistique à **plus de deux classes** avec la **softmax** (régression logistique multinomiale).
- Connaître l'alternative **un contre tous** (_one-vs-rest_).
- Lire les probabilités d'un classifieur multiclasse, et repérer ses hésitations.
- Mesurer l'exactitude d'un classifieur multiclasse, y compris l'exactitude « dans les $k$ premiers ».

## Pourquoi c'est utile en IA

Beaucoup de problèmes ont plus de deux classes : reconnaître un chiffre (10 classes), une espèce animale (des milliers), le mot suivant d'un texte (des dizaines de milliers). La couche finale de presque tous les réseaux de classification, y compris celle des modèles de langage qui choisissent le mot suivant, est exactement le modèle de ce cours : un score linéaire par classe, suivi d'une softmax. Comprendre ce modèle simple, c'est comprendre la sortie de modèles bien plus grands.

## Un score par classe

Avec $K$ classes, la régression logistique **multinomiale** calcule **un score par classe**, chacun avec ses propres coefficients :

$$
s_k = w_{k,0} + w_{k,1} x_1 + \cdots + w_{k,d} x_d \qquad (k = 1, \ldots, K)
$$

puis les transforme en probabilités avec la **softmax** (semaine 14) :

$$
\hat{p}_k = \frac{e^{s_k}}{\sum_{j=1}^{K} e^{s_j}}
$$

Les probabilités sont positives et somment à 1. La classe prédite est celle de plus grande probabilité, c'est-à-dire de plus grand score. Le modèle a $K \times (d + 1)$ paramètres, rangés dans une matrice : `coef_` est de taille $K \times d$ dans scikit-learn.

L'entraînement minimise l'entropie croisée moyenne : pour chaque exemple, $-\ln \hat{p}_{\text{vraie classe}}$ (semaine 14). Avec deux classes, ce modèle redonne exactement la régression logistique du cours 1 (une softmax à deux classes est une sigmoïde de la différence des scores).

C'est le comportement par défaut de `LogisticRegression` dès qu'il y a plus de deux classes.

## Un exemple : trois cépages

Le jeu des vins (`load_wine`) contient 178 vins de trois cépages, décrits par 13 mesures chimiques. On standardise les variables, on garde 25 % des vins pour le test, et l'on entraîne une régression logistique : `coef_` a 3 lignes (une par cépage) et 13 colonnes.

**Exemple résolu.** Pour le premier vin du test, les trois scores valent $(-2{,}12 \,;\, -2{,}29 \,;\, 4{,}41)$.

1. Exponentielles : $e^{-2{,}12} \approx 0{,}120$, $e^{-2{,}29} \approx 0{,}101$, $e^{4{,}41} \approx 82{,}3$ ; somme $\approx 82{,}5$.
2. Probabilités : $(0{,}001 \,;\, 0{,}001 \,;\, 0{,}997)$.
3. Décision : le cépage 2, avec une grande assurance. C'est bien son vrai cépage.

Pour le deuxième vin, les probabilités valent $(0{,}867 \,;\, 0{,}132 \,;\, 0{,}001)$ : le modèle choisit le cépage 0, mais garde un doute sur le cépage 1. Sur les 45 vins de test, le modèle ne se trompe sur aucun.

> **À vous (1).** Trois scores valent $(1 \,;\, 1 \,;\, 1)$. Quelles probabilités donne la softmax ? Et si on ajoute 10 à chaque score ?

## L'alternative : un contre tous

Une autre façon de traiter $K$ classes consiste à entraîner **$K$ classifieurs binaires** : le premier sépare la classe 1 de toutes les autres, le deuxième la classe 2 de toutes les autres, etc. Pour un nouvel exemple, on prédit la classe dont le classifieur est le plus confiant. C'est la stratégie **un contre tous** (`OneVsRestClassifier` dans scikit-learn).

- Elle permet d'utiliser n'importe quel classifieur binaire pour un problème multiclasse.
- Ses probabilités sont moins cohérentes : les $K$ classifieurs sont entraînés séparément, et leurs sorties doivent être renormalisées pour sommer à 1.

En pratique, pour la régression logistique, les deux approches donnent souvent des exactitudes proches : sur les chiffres manuscrits, 92,0 % en validation croisée pour la multinomiale et 92,3 % pour un contre tous. On préfère la multinomiale, plus cohérente et plus naturelle quand on veut des probabilités. Une troisième stratégie, **un contre un**, entraîne un classifieur pour chaque paire de classes ; elle est utilisée par certaines SVM (semaine 18).

## Lire les hésitations

Les probabilités ne servent pas qu'à décider : elles disent à quel point le modèle est sûr de lui. Sur les chiffres manuscrits (`load_digits`, images de $8 \times 8$ pixels), une régression logistique classe correctement 97,2 % des 540 images de test. Les images où sa plus grande probabilité est la plus faible sont révélatrices : un 5 classé comme un 1 avec seulement 0,36 de probabilité, un 8 reconnu avec seulement 0,43, un 8 confondu avec un 5 avec 0,43. Ce sont des chiffres mal écrits, ambigus même pour un humain.

C'est une application directe de l'entropie (semaine 14) : on peut repérer les exemples incertains et les envoyer à un humain.

![Six chiffres manuscrits de 8 pixels sur 8 tirés du test, chacun avec un diagramme en barres des 10 probabilités prédites. Les trois premiers sont des chiffres nets, avec une barre presque égale à 1 sur la bonne classe. Les trois derniers sont des chiffres ambigus, où les probabilités se partagent entre deux ou trois classes, la plus haute ne dépassant pas 0,45.](images/softmax-chiffres.svg 'Les probabilités de la softmax : une barre dominante quand le chiffre est net, plusieurs barres moyennes quand il est ambigu.')

## Mesurer l'exactitude

L'**exactitude** (en anglais _accuracy_, souvent appelée « précision » dans le langage courant ; le cours 3 réserve ce mot à une autre métrique) est la proportion d'exemples bien classés, comme en binaire. Deux compléments sont utiles :

- **L'exactitude dans les $k$ premiers** (_top-k accuracy_) : la vraie classe est-elle parmi les $k$ classes les plus probables ? Sur les chiffres, l'exactitude « dans les 2 premiers » atteint 99,8 %. Pour un moteur de recherche d'images ou un clavier qui propose trois mots, c'est souvent la métrique pertinente.
- **La matrice de confusion** : elle détaille quelles classes sont confondues avec lesquelles. C'est l'objet du cours 3.

> **À vous (2).** Avec 1 000 classes équiprobables, quelle exactitude obtient un modèle qui répond au hasard ? Et quelle exactitude « dans les 5 premiers » ?

## En Python

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modele = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_tr, y_tr)
print(modele[-1].coef_.shape, round(modele.score(X_te, y_te), 3))      # (3, 13) 1.0

scores = modele.decision_function(X_te[:2])
print(np.round(scores, 2))                     # [[-2.12 -2.29  4.41] [ 2.84  0.96 -3.8 ]]
probas = modele.predict_proba(X_te[:2])
print(np.round(probas, 3))                     # [[0.001 0.001 0.997] [0.867 0.132 0.001]]

# La softmax à la main redonne predict_proba
e = np.exp(scores[0])
print(np.round(e / e.sum(), 3))                # [0.001 0.001 0.997]
```

## À retenir

- Régression logistique multinomiale : un score linéaire par classe, puis la softmax ; on prédit la classe de plus grand score.
- L'entraînement minimise l'entropie croisée ; avec deux classes, on retrouve la régression logistique binaire.
- Un contre tous : $K$ classifieurs binaires ; utile pour tout classifieur binaire, mais des probabilités moins cohérentes.
- Les probabilités révèlent les hésitations du modèle.
- Exactitude, exactitude dans les $k$ premiers, et matrice de confusion pour le détail.

## Réponses

**Questions de rappel.**

1. Elle prend l'exponentielle de chaque score et divise par la somme : $\hat{p}_k = \dfrac{e^{s_k}}{\sum_j e^{s_j}}$.
2. $-\ln 0{,}7 \approx 0{,}357$.
3. On applique la sigmoïde au score : $\hat{p} = \sigma(s)$.

**À vous (1).** $\left(\dfrac{1}{3}, \dfrac{1}{3}, \dfrac{1}{3}\right)$ dans les deux cas : ajouter la même constante à tous les scores ne change pas la softmax (semaine 14).

**À vous (2).** $\dfrac{1}{1\,000} = 0{,}1\,\%$, et $\dfrac{5}{1\,000} = 0{,}5\,\%$ dans les 5 premiers.
