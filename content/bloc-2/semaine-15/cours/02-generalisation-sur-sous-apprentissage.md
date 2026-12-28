# Généralisation, sur- et sous-apprentissage

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Comment ajuste-t-on un polynôme de degré $d$ par moindres carrés (semaine 5) ?
2. Que vaut l'écart-type du bruit si $y = f(x) + \varepsilon$ avec $\varepsilon \sim \mathcal{N}(0 \,;\, 0{,}3^2)$ ?
3. Pourquoi un score mesuré sur les données d'entraînement ne suffit-il pas (cours 1) ?

## Objectifs du cours

- Définir la **généralisation** : bien prédire sur des données jamais vues.
- Distinguer l'**erreur d'entraînement** et l'**erreur de test**.
- Reconnaître le **sous-apprentissage** et le **surapprentissage**, et leurs symptômes.
- Comprendre l'effet de la **complexité** du modèle et de la **quantité de données**.

## Pourquoi c'est utile en IA

Un modèle ne sert à rien s'il ne marche que sur les exemples qu'il a vus : un détecteur de fraude doit repérer les fraudes de demain, pas celles de l'an dernier. La capacité à **généraliser** est le seul but de l'apprentissage. Or un modèle assez souple peut apprendre ses données par cœur, bruit compris, et obtenir un score parfait à l'entraînement tout en se trompant ailleurs. Reconnaître cette situation, le surapprentissage, est la compétence la plus importante de ce bloc.

## Erreur d'entraînement et erreur de test

On distingue deux erreurs :

- l'**erreur d'entraînement**, mesurée sur les exemples qui ont servi à ajuster le modèle ;
- l'**erreur de test** (ou de généralisation), mesurée sur des exemples **nouveaux**, tirés de la même source, que le modèle n'a jamais vus.

C'est la seconde qui compte. La première est presque toujours plus optimiste : le modèle a été choisi pour bien coller à ces exemples-là. L'écart entre les deux s'appelle l'**écart de généralisation**.

Pour estimer l'erreur de test, le principe est simple : **mettre de côté** une partie des données avant l'entraînement, et ne s'en servir que pour l'évaluation finale. Le cours 4 détaille comment le faire correctement.

## Un exemple : quel degré de polynôme ?

On observe 15 points d'une courbe inconnue, $y = \sin(2\pi x)$, mesurée avec un bruit d'écart-type 0,3. On ajuste des polynômes de degrés croissants, et l'on mesure la racine de l'erreur quadratique moyenne (RMSE) sur les 15 points d'entraînement et sur 1 000 nouveaux points.

| Degré | RMSE d'entraînement | RMSE de test | Diagnostic         |
| ----- | ------------------- | ------------ | ------------------ |
| 1     | 0,410               | 0,668        | sous-apprentissage |
| 3     | 0,195               | 0,316        | bon compromis      |
| 9     | 0,165               | 0,801        | surapprentissage   |
| 12    | 0,162               | 1,068        | surapprentissage   |

L'erreur d'entraînement **baisse toujours** quand le degré augmente : un polynôme plus souple peut toujours coller au moins aussi bien aux points. L'erreur de test, elle, baisse puis **remonte**. Le meilleur modèle n'est ni le plus simple, ni le plus complexe.

Remarquez aussi que la meilleure erreur de test (0,316) est proche de 0,3, l'écart-type du bruit : aucun modèle ne peut prédire le bruit, qui est par nature imprévisible. C'est l'**erreur irréductible**.

![À gauche, trois panneaux montrent les 15 points d'entraînement, la vraie courbe sinusoïdale en pointillé et le polynôme ajusté : de degré 1, une droite qui ignore la forme de la courbe ; de degré 3, une courbe proche de la sinusoïde ; de degré 9, une courbe qui passe près de chaque point mais ondule violemment entre eux. À droite, les erreurs d'entraînement et de test en fonction du degré : l'erreur d'entraînement descend régulièrement, l'erreur de test descend jusqu'au degré 3 puis remonte.](images/sur-sous-apprentissage.svg 'Trop simple, le modèle ignore la forme des données ; trop complexe, il apprend le bruit. L’erreur de test, seule à compter, est minimale entre les deux.')

## Sous-apprentissage et surapprentissage

**Le sous-apprentissage** (en anglais _underfitting_) : le modèle est trop simple pour capturer la structure des données. Une droite ne peut pas suivre une sinusoïde.

- Symptômes : erreur d'entraînement **élevée**, et erreur de test du même ordre.
- Remèdes : un modèle plus souple, de meilleures variables, moins de régularisation.

**Le surapprentissage** (_overfitting_) : le modèle est assez souple pour apprendre le bruit des exemples, comme un élève qui apprend les réponses d'un examen blanc par cœur sans comprendre la méthode.

- Symptômes : erreur d'entraînement **faible**, mais erreur de test **bien plus élevée**.
- Remèdes : un modèle plus simple, plus de données, de la régularisation (semaine 16).

> **À vous (1).** Un modèle obtient 99 % de bonnes réponses sur son jeu d'entraînement et 71 % sur un jeu de test. Un autre obtient 74 % et 73 %. Diagnostiquez chacun.

## La complexité d'un modèle

Le degré du polynôme règle la **complexité** (ou capacité) du modèle : sa liberté pour s'ajuster aux données. Chaque famille de modèles a ses propres réglages de complexité :

- le nombre de voisins $k$ d'un $k$ plus proches voisins (moins de voisins = plus complexe) ;
- la profondeur d'un arbre de décision (plus profond = plus complexe) ;
- la force de la régularisation (plus forte = plus simple) ;
- le nombre de couches et de neurones d'un réseau.

Ce sont des **hyperparamètres** : on ne peut pas les apprendre en minimisant l'erreur d'entraînement, puisque celle-ci préférerait toujours le modèle le plus complexe. Il faut les choisir avec des données mises de côté (cours 5).

**Exemple : les plus proches voisins.** Sur les tumeurs du sein, avec 30 % des données mises de côté, le classifieur à 1 voisin obtient 100 % sur l'entraînement (chaque point est son propre plus proche voisin !) et 94,7 % sur le test ; avec 150 voisins, 91 % et 88,9 %. Le premier surapprend, le second sous-apprend.

## Plus de données, moins de surapprentissage

Le surapprentissage dépend aussi de la quantité de données. Reprenons le polynôme de degré 9, avec de plus en plus de points d'entraînement :

| Points d'entraînement | RMSE d'entraînement | RMSE de test |
| --------------------- | ------------------- | ------------ |
| 15                    | 0,253               | 0,989        |
| 30                    | 0,255               | 0,372        |
| 100                   | 0,307               | 0,313        |
| 1 000                 | 0,297               | 0,300        |

Avec 15 points, 10 coefficients ont beaucoup de liberté pour suivre le bruit. Avec 1 000 points, le bruit se compense, et le même modèle généralise très bien : les deux erreurs convergent vers l'erreur irréductible, 0,3. Tracer ces deux erreurs en fonction de la taille de l'échantillon donne une **courbe d'apprentissage** : si les deux courbes sont encore éloignées, ajouter des données aidera ; si elles se sont rejointes à un niveau élevé, le modèle est trop simple, et plus de données ne servira à rien.

> **À vous (2).** Sur une courbe d'apprentissage, l'erreur d'entraînement et l'erreur de test se rejoignent à 0,45, alors que l'erreur irréductible est d'environ 0,1. Que faut-il faire : chercher plus de données, ou un modèle plus complexe ?

## En Python

```python
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error

rng = np.random.default_rng(0)
x = rng.uniform(0, 1, 15)
y = np.sin(2 * np.pi * x) + rng.normal(0, 0.3, 15)
x_test = rng.uniform(0, 1, 1000)
y_test = np.sin(2 * np.pi * x_test) + rng.normal(0, 0.3, 1000)

for degre in [1, 3, 9, 12]:
    modele = make_pipeline(PolynomialFeatures(degre), LinearRegression())
    modele.fit(x.reshape(-1, 1), y)
    e_train = root_mean_squared_error(y, modele.predict(x.reshape(-1, 1)))
    e_test = root_mean_squared_error(y_test, modele.predict(x_test.reshape(-1, 1)))
    print(degre, round(e_train, 3), round(e_test, 3))
# 1 0.41 0.668
# 3 0.195 0.316
# 9 0.165 0.801
# 12 0.162 1.068
```

`PolynomialFeatures(d)` ajoute les colonnes $x^2, \ldots, x^d$, et `make_pipeline` enchaîne cette transformation et la régression en un seul modèle (cours 5).

## À retenir

- Généraliser, c'est bien prédire sur des données jamais vues : seule l'erreur de test compte.
- L'erreur d'entraînement baisse toujours avec la complexité ; l'erreur de test baisse puis remonte.
- **Sous-apprentissage** : erreurs d'entraînement et de test toutes deux élevées. **Surapprentissage** : erreur d'entraînement faible, erreur de test bien plus élevée.
- La complexité se règle par des hyperparamètres (degré, nombre de voisins, profondeur, régularisation), qu'on choisit sur des données mises de côté.
- Plus de données réduit le surapprentissage ; aucun modèle ne descend sous l'erreur irréductible.

## Réponses

**Questions de rappel.**

1. On construit la matrice dont les colonnes sont $1, x, x^2, \ldots, x^d$, et l'on résout les équations normales $A^\top A\hat{\theta} = A^\top y$.
2. 0,3.
3. Parce que le modèle a été ajusté sur ces données : son score y est optimiste et ne dit rien de ses performances sur de nouvelles données.

**À vous (1).** Le premier surapprend : 28 points d'écart entre entraînement et test. Le second sous-apprend probablement : ses deux scores sont proches mais modestes ; un modèle plus souple pourrait faire mieux (à comparer avec la meilleure performance atteignable sur ce problème).

**À vous (2).** Les deux erreurs se sont rejointes : plus de données n'aidera pas. Elles restent bien au-dessus de l'erreur irréductible : le modèle est trop simple. Il faut un modèle plus complexe ou de meilleures variables.
