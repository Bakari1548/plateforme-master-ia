# La régression logistique

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que vaut la sigmoïde $\sigma(s) = \dfrac{1}{1 + e^{-s}}$ en $s = 0$ ? Vers quoi tend-elle quand $s \to +\infty$ (semaine 7) ?
2. Quelle perte minimise-t-on pour entraîner une régression logistique (semaines 11 et 14) ?
3. Que fait la régularisation sur les coefficients d'un modèle linéaire (semaine 16) ?

## Objectifs du cours

- Utiliser la régression logistique de scikit-learn pour une classification **binaire**.
- Passer d'un **score** à une **probabilité**, puis à une **décision**.
- Interpréter les coefficients en **cotes** (en anglais _odds_) et en rapports de cotes.
- Comprendre la **frontière de décision** et le réglage de la régularisation `C`.

## Pourquoi c'est utile en IA

La régression logistique est au classement ce que la régression linéaire est à la prédiction d'un nombre : le premier modèle à essayer, et la référence à battre. Elle est rapide, robuste, interprétable, et elle donne des **probabilités**, pas seulement des étiquettes, ce qui est indispensable pour choisir un seuil de décision (cours 4) ou traiter des données déséquilibrées (cours 5). Elle est utilisée partout : scores de crédit, diagnostic médical, détection de spam. Et c'est exactement la dernière couche d'un réseau de neurones de classification (bloc 3).

## Du score à la décision

Vous connaissez déjà la théorie (semaines 11 et 14). Le modèle procède en trois temps :

1. un **score** linéaire, comme en régression : $s = w_0 + w_1 x_1 + \cdots + w_d x_d$ ;
2. une **probabilité**, en passant le score dans la sigmoïde : $\hat{p} = \sigma(s) = \dfrac{1}{1 + e^{-s}}$, toujours entre 0 et 1 ;
3. une **décision** : on prédit la classe 1 si $\hat{p} \geq 0{,}5$, c'est-à-dire si $s \geq 0$.

L'entraînement minimise l'entropie croisée, ce qui revient à maximiser la vraisemblance (semaines 11 et 14). Il n'y a pas de formule exacte : scikit-learn utilise un algorithme d'optimisation (semaine 13).

Dans scikit-learn :

- `predict_proba(X)` renvoie les probabilités des deux classes, une colonne par classe ;
- `decision_function(X)` renvoie le score $s$ ;
- `predict(X)` renvoie la classe, avec le seuil 0,5.

## Un exemple : diagnostiquer une tumeur

On reprend les tumeurs du sein, avec deux variables seulement pour pouvoir tout dessiner : le rayon moyen des cellules (en mm) et leur texture (un écart-type de niveaux de gris). On code la classe **1 = maligne** : c'est la classe qu'on cherche à détecter, qu'on appelle la classe **positive**. Après avoir gardé 25 % des tumeurs pour le test, le modèle appris est :

$$
s = -18{,}49 + 1{,}014 \times \text{rayon} + 0{,}181 \times \text{texture}
$$

**Exemple résolu.** Pour une tumeur de rayon 13 mm et de texture 20 :

1. Score : $s = -18{,}49 + 1{,}014 \times 13 + 0{,}181 \times 20 \approx -18{,}49 + 13{,}18 + 3{,}62 = -1{,}69$.
2. Probabilité d'être maligne : $\sigma(-1{,}69) = \dfrac{1}{1 + e^{1{,}69}} \approx 0{,}156$.
3. Décision : $0{,}156 < 0{,}5$, le modèle prédit « bénigne ».

Pour une tumeur de rayon 17 mm et de texture 22, le score vaut $2{,}73$, la probabilité $0{,}939$ : le modèle prédit « maligne ».

Sur le test, ce modèle à deux variables classe correctement 92,3 % des tumeurs. Avec les 30 variables standardisées, on atteint 98,6 %.

> **À vous (1).** Calculez le score et la probabilité pour une tumeur de rayon 15 mm et de texture 15. Quelle classe le modèle prédit-il ?

## Interpréter les coefficients : les cotes

Le coefficient de la régression logistique ne s'interprète pas directement comme une variation de probabilité, car la sigmoïde n'est pas une droite. On passe par les **cotes** (comme aux courses : « 3 contre 1 ») :

$$
\text{cote} = \frac{\hat{p}}{1 - \hat{p}}
$$

Une probabilité de 0,75 correspond à une cote de 3 : l'événement est trois fois plus probable que son contraire. Le score est exactement le **logarithme de la cote** : $s = \ln\dfrac{\hat{p}}{1 - \hat{p}}$ (c'est la réciproque de la sigmoïde, appelée fonction _logit_).

Conséquence : quand une variable augmente d'une unité, le score augmente de son coefficient $w_j$, donc la cote est **multipliée** par $e^{w_j}$. Ce facteur s'appelle le **rapport de cotes** (_odds ratio_).

- Rayon : $e^{1{,}014} \approx 2{,}76$. À texture égale, chaque millimètre de rayon en plus multiplie la cote de malignité par 2,76.
- Texture : $e^{0{,}181} \approx 1{,}20$. Chaque point de texture multiplie la cote par 1,20, soit +20 %.

Un coefficient positif augmente la probabilité de la classe 1, un coefficient négatif la diminue, un coefficient nul n'a aucun effet. Les précautions du cours 1 de la semaine 16 restent valables : unités, colinéarité, et pas de causalité.

## La frontière de décision

Le modèle prédit « maligne » quand $s \geq 0$. La **frontière de décision** est l'ensemble des points où $s = 0$ :

$$
-18{,}49 + 1{,}014 \times \text{rayon} + 0{,}181 \times \text{texture} = 0
$$

C'est une **droite** dans le plan (rayon, texture) ; avec $d$ variables, un hyperplan (semaine 5). Par exemple, pour une texture de 20, la frontière passe à un rayon d'environ 14,67 mm. Une régression logistique ne sait séparer les classes que par une frontière **linéaire** ; pour des frontières courbes, on ajoute des variables polynomiales (semaine 16) ou l'on change de modèle (semaines 18 et 19).

![Les tumeurs de test dans le plan rayon moyen, texture moyenne : les bénignes en bleu, plutôt à gauche, les malignes en orange, plutôt à droite. Le fond est coloré selon la probabilité prédite d'être maligne, du bleu clair au orange clair, et une droite inclinée marque la frontière où cette probabilité vaut 0,5. Quelques points de chaque couleur sont du mauvais côté de la droite.](images/frontiere-logistique.svg 'La régression logistique sépare les classes par une droite : la probabilité vaut 0,5 sur la frontière, et augmente quand on s’en éloigne vers la classe positive.')

## La régularisation : le paramètre C

Par défaut, `LogisticRegression` est **régularisée** par une pénalité L2, comme Ridge (semaine 16). Mais son hyperparamètre `C` est l'**inverse** de la force de régularisation : un petit `C` régularise fortement, un grand `C` peu.

Sur les 30 variables standardisées des tumeurs, en validation croisée :

| `C`                           | 0,001 | 0,01  | 0,1   | 1         | 10    | 100   |
| ----------------------------- | ----- | ----- | ----- | --------- | ----- | ----- |
| Score (5 plis)                | 0,873 | 0,941 | 0,974 | **0,981** | 0,969 | 0,965 |
| Somme des $\lvert w_j \rvert$ | 1,4   | 3,9   | 8,7   | 17,2      | 40,6  | 115,8 |

On retrouve la courbe du compromis biais-variance : trop de régularisation (petit `C`), le modèle sous-apprend ; trop peu (grand `C`), ses coefficients grossissent et il surapprend. On choisit `C` par validation croisée (`LogisticRegressionCV`, ou `GridSearchCV`), et l'on standardise les variables avant, pour les mêmes raisons qu'avec Ridge. L'option `penalty="l1"` (avec `solver="liblinear"` ou `"saga"`) donne une régression logistique de type Lasso, qui sélectionne des variables.

> **À vous (2).** Un modèle obtient 100 % sur l'entraînement et 93 % en validation avec `C = 1000`. Dans quel sens faut-il modifier `C` ?

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

donnees = load_breast_cancer(as_frame=True)
X = donnees.data[["mean radius", "mean texture"]]
y = 1 - donnees.target                           # 1 = maligne (la classe à détecter)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

modele = LogisticRegression().fit(X_tr, y_tr)
print(np.round(modele.intercept_, 2), np.round(modele.coef_, 3))    # [-18.49] [[1.014 0.181]]
print(np.round(np.exp(modele.coef_), 2))                           # rapports de cotes : [[2.76 1.2 ]]
print(round(modele.score(X_te, y_te), 3))                          # 0.923

nouvelles = pd.DataFrame([[13.0, 20.0], [17.0, 22.0]], columns=X.columns)
print(np.round(modele.decision_function(nouvelles), 2))            # scores : [-1.69  2.73]
print(np.round(modele.predict_proba(nouvelles)[:, 1], 3))          # P(maligne) : [0.156 0.939]
print(modele.predict(nouvelles))                                   # [0 1]
```

## À retenir

- Score linéaire, puis probabilité par la sigmoïde, puis décision (classe 1 si $\hat{p} \geq 0{,}5$).
- Le score est le logarithme de la cote ; une unité de plus d'une variable multiplie la cote par $e^{w_j}$, le rapport de cotes.
- La frontière de décision est un hyperplan : la régression logistique est un classifieur linéaire.
- `C` est l'inverse de la force de régularisation : on le choisit par validation croisée, après standardisation.
- `predict_proba` donne les probabilités, indispensables pour choisir un seuil.

## Réponses

**Questions de rappel.**

1. $\sigma(0) = 0{,}5$ ; elle tend vers 1.
2. L'entropie croisée (binaire), c'est-à-dire l'opposé de la log-vraisemblance.
3. Elle les rétrécit vers 0, ce qui réduit la variance du modèle.

**À vous (1).** $s = -18{,}49 + 15{,}21 + 2{,}715 \approx -0{,}57$ ; $\hat{p} = \sigma(-0{,}57) \approx 0{,}36$. Le modèle prédit « bénigne », sans grande assurance.

**À vous (2).** L'écart entre entraînement et validation signale du surapprentissage : il faut régulariser davantage, donc **diminuer** `C`.
