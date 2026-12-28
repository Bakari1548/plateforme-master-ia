# SVM et marge maximale

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Quelle est la distance du point $(x_0, y_0)$ à la droite d'équation $ax + by + c = 0$ (semaine 5) ?
2. Que fait un multiplicateur de Lagrange dans un problème d'optimisation sous contrainte (semaine 13) ?
3. Quelle est la frontière de décision d'une régression logistique : une droite, une courbe, une zone (semaine 17) ?

## Objectifs du cours

- Comprendre l'idée de **marge maximale** et le rôle des **vecteurs de support**.
- Passer de la marge **dure** à la marge **souple**, réglée par l'hyperparamètre `C`.
- Relier la SVM à la **perte charnière** et la comparer à la régression logistique.
- Entraîner et régler une SVM linéaire avec scikit-learn.

## Pourquoi c'est utile en IA

Les machines à vecteurs de support (SVM, pour _support vector machines_) ont dominé l'apprentissage automatique des années 1995 à 2010, avant l'essor des réseaux de neurones. Elles restent un excellent choix pour des jeux de taille petite ou moyenne, en particulier quand il y a beaucoup de variables (textes, données biologiques). Leur idée, choisir la frontière qui laisse le plus de place aux deux classes, est un bel exemple d'optimisation sous contrainte (semaine 13) au service de la généralisation. Et leur extension par les noyaux (cours 4) a introduit une idée qui traverse tout le domaine : travailler dans un espace de grande dimension sans jamais le construire.

## La marge maximale

Quand deux classes sont séparables par une droite, il existe une infinité de droites qui les séparent. Laquelle choisir ? La SVM choisit celle qui passe **le plus loin possible** des points les plus proches de chaque classe. La distance entre la frontière et ces points s'appelle la **marge**.

Intuitivement, une frontière qui frôle un point est fragile : un nouvel exemple un peu différent tombera du mauvais côté. Une frontière éloignée de toutes les données tolère mieux les petites variations. Maximiser la marge, c'est chercher la frontière la plus robuste.

![À gauche, deux nuages de points séparables, avec trois droites qui les séparent toutes, dont deux frôlent des points. À droite, les mêmes points avec la frontière de la SVM, entourée de deux droites parallèles en pointillé qui touchent les points les plus proches de chaque classe ; ces points, entourés, sont les vecteurs de support, et la bande entre les pointillés est la marge.](images/marge-maximale.svg 'Parmi toutes les frontières possibles, la SVM choisit celle qui laisse la bande la plus large entre les deux classes ; seuls les points au bord de la bande la déterminent.')

## La formulation

La frontière est un hyperplan $\vec{w} \cdot \vec{x} + b = 0$ (une droite en dimension 2). On code les classes $y_i = -1$ et $y_i = +1$, et l'on prédit le signe de $\vec{w} \cdot \vec{x} + b$.

On impose que tous les points soient du bon côté, avec un score d'au moins 1 en valeur absolue :

$$y_i(\vec{w} \cdot \vec{x}_i + b) \geq 1 \quad \text{pour tout } i$$

Les deux droites $\vec{w} \cdot \vec{x} + b = \pm 1$ bordent la bande vide autour de la frontière. La largeur de cette bande vaut $\dfrac{2}{\|\vec{w}\|}$ (c'est la formule de la distance d'un point à une droite). Maximiser la marge revient donc à minimiser $\|\vec{w}\|$ :

$$\min_{\vec{w}, b} \ \frac{1}{2}\|\vec{w}\|^2 \quad \text{sous les contraintes} \quad y_i(\vec{w} \cdot \vec{x}_i + b) \geq 1$$

C'est un problème d'optimisation convexe sous contraintes, qui se résout avec des multiplicateurs de Lagrange (semaine 13). Sa solution a une propriété remarquable : $\vec{w}$ ne dépend que des points situés **exactement sur le bord** de la bande. Ce sont les **vecteurs de support**. Les autres points peuvent bouger, ou disparaître, sans changer la frontière.

**Exemple.** Trois points de classe $-1$ : $(0, 0)$, $(1, 0)$, $(1, 1)$ ; trois points de classe $+1$ : $(3, 3)$, $(4, 4)$, $(5, 3)$. La SVM trouve $\vec{w} = (0{,}5 ; 0{,}5)$ et $b = -2$ : la frontière est la droite $x_1 + x_2 = 4$. Les vecteurs de support sont $(1, 1)$ et $(3, 3)$, où le score vaut exactement $-1$ et $+1$. La marge vaut $\dfrac{2}{\|\vec{w}\|} = \dfrac{2}{\sqrt{0{,}5}} \approx 2{,}83$ : c'est la distance entre ces deux points.

> **À vous (1).** Calculez le score $\vec{w} \cdot \vec{x} + b$ des points $(1, 0)$ et $(5, 3)$. Sont-ils des vecteurs de support ?

## La marge souple

La marge dure a deux défauts. Si les classes ne sont pas séparables, le problème n'a pas de solution. Et elle est très sensible aux points aberrants : dans l'exemple, ajouter un seul point de classe $-1$ en $(2{,}5 ; 2{,}5)$, tout près de la classe $+1$, fait tomber la marge de 2,83 à 0,71.

La **marge souple** autorise des points dans la bande, voire du mauvais côté, moyennant une pénalité. Pour chaque point, on introduit un écart $\xi_i \geq 0$ :

$$\min_{\vec{w}, b, \xi} \ \frac{1}{2}\|\vec{w}\|^2 + C\sum_i \xi_i \quad \text{sous} \quad y_i(\vec{w} \cdot \vec{x}_i + b) \geq 1 - \xi_i$$

L'hyperparamètre $C$ règle le compromis :

- **$C$ petit** : on accepte beaucoup de violations pour une marge large. Beaucoup de points sont des vecteurs de support ; le modèle est simple (biais).
- **$C$ grand** : on pénalise fortement chaque violation ; la marge se resserre pour classer correctement presque tous les points d'entraînement (variance).

**Exemple.** Sur 80 points en deux nuages qui se chevauchent un peu :

| $C$                       | 0,01  | 0,1   | 1     | 100   |
| ------------------------- | ----- | ----- | ----- | ----- |
| Vecteurs de support       | 45    | 20    | 11    | 7     |
| Largeur de la marge       | 4,10  | 2,15  | 0,98  | 0,89  |
| Exactitude d'entraînement | 0,950 | 0,988 | 0,988 | 0,988 |

Comme pour la régression logistique, $C$ est l'**inverse** d'une force de régularisation, et il se choisit par validation croisée.

![Quatre graphiques des mêmes 80 points en deux nuages, avec la frontière de la SVM linéaire, les deux bords de la marge en pointillé et les vecteurs de support entourés, pour C égal à 0,01, 0,1, 1 et 100. La bande est très large avec beaucoup de points entourés pour le plus petit C, et étroite avec peu de points entourés pour le plus grand.](images/svm-c.svg 'Un petit C donne une marge large, tolérante, appuyée sur beaucoup de points ; un grand C resserre la marge autour des points difficiles.')

## La perte charnière

On peut réécrire la marge souple sans contraintes. Pour un point, notons $m_i = y_i(\vec{w} \cdot \vec{x}_i + b)$ sa marge signée (positive s'il est bien classé). L'écart minimal vaut $\xi_i = \max(0, 1 - m_i)$, et le problème devient :

$$\min_{\vec{w}, b} \ \sum_i \max(0, 1 - m_i) + \frac{1}{2C}\|\vec{w}\|^2$$

La fonction $\max(0, 1 - m)$ est la **perte charnière** (_hinge loss_) : elle vaut 0 pour un point bien classé hors de la bande ($m \geq 1$), puis croît linéairement : 0,5 pour $m = 0{,}5$, 1 sur la frontière, 2 pour $m = -1$.

On retrouve la structure de toute la semaine 16 : une perte sur les données plus une pénalité L2. La régression logistique utilise la perte logistique $\ln(1 + e^{-m})$, qui ressemble beaucoup à la perte charnière mais ne s'annule jamais : tous les points comptent un peu. Avec la perte charnière, les points bien classés et loin de la frontière ne comptent **pas du tout** : c'est l'origine des vecteurs de support.

En pratique, les deux modèles donnent souvent des frontières voisines. La régression logistique fournit des probabilités ; la SVM fournit seulement un score (`decision_function`). L'option `probability=True` de `SVC` ajoute un calibrage par validation croisée, plus lent.

> **À vous (2).** Un point a une marge signée $m = 0{,}3$. Est-il bien classé ? Que vaut sa perte charnière ? Est-il un vecteur de support ?

## En pratique

- **Standardiser** les variables d'unités différentes : la marge est une distance, donc sensible aux unités, comme les k plus proches voisins.
- **Régler $C$** par validation croisée, sur une grille de valeurs très espacées.
- **Plusieurs classes** : `SVC` entraîne une SVM pour chaque paire de classes (« un contre un ») et fait voter.
- `LinearSVC` est une implémentation plus rapide pour le cas linéaire sur de gros jeux de données.

**Exemple.** Sur les tumeurs du sein (30 variables, même découpage qu'en semaine 17), la validation croisée donne 0,927 pour $C = 0{,}001$, 0,967 pour $0{,}01$, 0,979 pour $0{,}1$, 0,977 pour $1$, puis 0,965 et 0,953 pour $10$ et $100$. Avec $C = 0{,}1$, la SVM linéaire obtient 98,6 % sur le test, comme la régression logistique, et ne s'appuie que sur **49** vecteurs de support parmi les 426 tumeurs d'entraînement.

## En Python

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

# L'exemple à la main
X = np.array([[0, 0], [1, 0], [1, 1], [3, 3], [4, 4], [5, 3]])
y = np.array([-1, -1, -1, 1, 1, 1])
svm = SVC(kernel="linear", C=1e6).fit(X, y)                 # C énorme : marge (presque) dure
print(svm.coef_, svm.intercept_, svm.support_vectors_)      # [[0.5 0.5]] [-2.] [[1. 1.] [3. 3.]]

# Les tumeurs du sein
donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modele = make_pipeline(StandardScaler(), SVC(kernel="linear"))
recherche = GridSearchCV(modele, {"svc__C": [0.001, 0.01, 0.1, 1, 10, 100]}, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.score(X_te, y_te), 3))      # {'svc__C': 0.1} 0.986
print(recherche.best_estimator_[-1].n_support_.sum())                     # 49
```

## À retenir

- La SVM choisit la frontière qui maximise la marge, la distance aux points les plus proches de chaque classe.
- Maximiser la marge revient à minimiser $\|\vec{w}\|^2$ sous contraintes ; la solution ne dépend que des vecteurs de support.
- La marge souple tolère des violations ; $C$ règle le compromis : petit $C$, marge large et biais ; grand $C$, marge étroite et variance.
- La SVM minimise la perte charnière plus une pénalité L2 ; elle donne un score, pas une probabilité.
- On standardise les variables d'unités différentes, et l'on choisit $C$ par validation croisée.

## Réponses

**Questions de rappel.**

1. $\dfrac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$.
2. Il transforme le problème sous contrainte en un problème sans contrainte, en ajoutant la contrainte à la fonction à optimiser, pondérée par un coefficient. À l'optimum, le gradient de la fonction est proportionnel à celui de la contrainte.
3. Une droite (un hyperplan en dimension quelconque) : la frontière est l'ensemble des points où le score linéaire vaut 0.

**À vous (1).** $(1, 0)$ : $0{,}5 - 2 = -1{,}5$. $(5, 3)$ : $4 - 2 = 2$. Leurs scores dépassent 1 en valeur absolue : ils sont strictement en dehors de la bande, ce ne sont pas des vecteurs de support. On pourrait les déplacer (sans entrer dans la bande) sans changer la frontière.

**À vous (2).** Oui, il est bien classé ($m > 0$), mais il est dans la bande ($m < 1$). Sa perte charnière vaut $1 - 0{,}3 = 0{,}7$. Il est un vecteur de support : tous les points dans la bande, ou au bord, en sont.
