# La régression linéaire

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelles équations donnent la solution des moindres carrés de $A\vec{\theta} \approx \vec{y}$ (semaine 5) ?
2. Quelle hypothèse sur le bruit justifie l'erreur quadratique (semaine 11) ?
3. Pourquoi évalue-t-on un modèle sur un ensemble de test (semaine 15) ?

## Objectifs du cours

- Écrire un modèle de **régression linéaire multiple** et l'entraîner avec scikit-learn.
- **Interpréter** ses coefficients, et connaître les limites de cette interprétation.
- Évaluer un modèle de régression avec la **RMSE**, la **MAE** et le **$R^2$**.
- Lire les **résidus** pour vérifier que le modèle est adapté.

## Pourquoi c'est utile en IA

La régression linéaire est le premier modèle à essayer pour prédire un nombre : un prix, une durée, une consommation. Elle est rapide, difficile à faire surapprendre quand les variables sont peu nombreuses, et surtout **interprétable** : chaque coefficient dit comment la prédiction change avec une variable. Même quand on finit par utiliser un modèle plus puissant, elle sert de **référence** : un modèle complexe qui ne fait pas mieux qu'une régression linéaire ne vaut pas sa complexité. Les métriques de ce cours servent pour tous les modèles de régression.

## Le modèle

On prédit une cible $y$ à partir de $d$ variables $x_1, \ldots, x_d$ par une combinaison linéaire :

$$
\hat{y} = w_0 + w_1 x_1 + w_2 x_2 + \cdots + w_d x_d
$$

- $w_0$ est l'**ordonnée à l'origine** (en anglais _intercept_) : la prédiction quand toutes les variables valent 0 ;
- $w_1, \ldots, w_d$ sont les **coefficients**.

L'entraînement choisit les coefficients qui minimisent l'erreur quadratique moyenne sur l'entraînement, $\dfrac{1}{n}\sum_i (y_i - \hat{y}_i)^2$. Vous savez déjà le faire de deux façons : par les équations normales $X^\top X\vec{w} = X^\top\vec{y}$ (semaine 5), ou par descente de gradient (semaine 13). Ce choix de perte correspond à un bruit normal (semaine 11). Dans scikit-learn, c'est `LinearRegression`.

## Un exemple : le prix des logements

On dispose de 500 ventes de logements, décrites par la surface (m²), la distance au centre-ville (km) et l'étage, et de leur prix (en milliers d'euros). Après avoir mis 20 % des ventes de côté, on entraîne le modèle sur les 400 autres :

$$
\widehat{\text{prix}} = 49{,}8 + 3{,}00 \times \text{surface} - 4{,}00 \times \text{distance} + 2{,}55 \times \text{étage}
$$

**Prédiction.** Pour un appartement de 70 m², à 5 km du centre, au 3ᵉ étage :

$$
49{,}8 + 3{,}00 \times 70 - 4{,}00 \times 5 + 2{,}55 \times 3 \approx 247{,}2 \text{ k€}
$$

(le calcul exact, avec tous les chiffres des coefficients, donne aussi 247,2).

## Interpréter les coefficients

Le coefficient d'une variable est la variation de la prédiction quand cette variable augmente d'une unité, **les autres variables restant fixes**.

- **Surface : $+3{,}00$.** À distance et étage égaux, chaque mètre carré supplémentaire ajoute 3 000 € au prix prédit.
- **Distance : $-4{,}00$.** À surface et étage égaux, chaque kilomètre d'éloignement du centre retire 4 000 €.
- **Étage : $+2{,}55$.** Chaque étage ajoute environ 2 550 €.

Trois précautions :

1. **Les unités comptent.** Un coefficient dépend de l'unité de sa variable : en centimètres carrés, celui de la surface serait 10 000 fois plus petit. Pour comparer l'importance des variables, on compare des coefficients de variables **standardisées** (cours 3).
2. **« Les autres restant fixes ».** Si deux variables sont fortement corrélées (la surface et le nombre de pièces), le modèle peine à séparer leurs effets : leurs coefficients deviennent instables, voire de signe surprenant. C'est la **colinéarité**, que la régularisation corrige (cours 3).
3. **Une association n'est pas une cause.** Un coefficient décrit une relation dans les données, pas l'effet d'une intervention. Les ventes de glaces prédisent bien les noyades, parce que les deux augmentent l'été.

> **À vous (1).** Selon le modèle, de combien diffèrent les prix prédits de deux logements identiques, sauf que l'un est à 2 km du centre et l'autre à 7 km ?

## Mesurer l'erreur

Sur les 100 ventes de test, on compare les prix prédits $\hat{y}_i$ aux vrais prix $y_i$.

**L'erreur quadratique moyenne (MSE) et sa racine (RMSE).**

$$
\text{MSE} = \frac{1}{n}\sum_i (y_i - \hat{y}_i)^2, \qquad \text{RMSE} = \sqrt{\text{MSE}}
$$

La RMSE s'exprime dans l'unité de la cible : ici, **28,7 k€**. Elle pénalise fortement les grosses erreurs, à cause du carré.

**L'erreur absolue moyenne (MAE).**

$$
\text{MAE} = \frac{1}{n}\sum_i |y_i - \hat{y}_i|
$$

Ici, **24,0 k€** : en moyenne, la prédiction se trompe de 24 000 €. La MAE est moins sensible aux erreurs extrêmes (semaine 11 : erreur absolue et médiane). Elle est toujours inférieure ou égale à la RMSE.

**Le coefficient de détermination $R^2$.**

$$
R^2 = 1 - \frac{\sum_i (y_i - \hat{y}_i)^2}{\sum_i (y_i - \bar{y})^2}
$$

Il compare l'erreur du modèle à celle d'une prédiction **constante**, égale à la moyenne $\bar{y}$. Ici, $R^2 = 0{,}933$ : le modèle explique environ 93 % de la variance des prix.

- $R^2 = 1$ : prédictions parfaites ;
- $R^2 = 0$ : pas mieux que prédire la moyenne ;
- $R^2 < 0$ : pire que la moyenne (c'est possible sur un test, comme au cours 4 de la semaine 15).

Aucune métrique ne suffit seule : un $R^2$ élevé peut cacher des erreurs de 50 000 € sur les logements chers. On rapporte en général la RMSE ou la MAE (parlantes, dans l'unité de la cible) et le $R^2$ (comparable entre problèmes).

> **À vous (2).** Sur un autre jeu de test, un modèle obtient une MSE de 400 alors que la variance de la cible vaut 1 600. Que valent sa RMSE et son $R^2$ ?

## Lire les résidus

Les **résidus** $e_i = y_i - \hat{y}_i$ sont les erreurs du modèle. Si le modèle est adapté, ils doivent ressembler à du bruit : centrés sur 0, sans structure. On les trace en fonction des prédictions, ou de chaque variable.

- **Des résidus en forme de courbe** (positifs aux extrémités, négatifs au milieu, par exemple) indiquent une relation **non linéaire** que le modèle manque. Le cours 2 montre comment la capturer.
- **Des résidus de plus en plus dispersés** quand la prédiction augmente indiquent que l'erreur grandit avec la cible ; on modélise alors souvent le **logarithme** de la cible.
- **Quelques résidus énormes** signalent des valeurs aberrantes, à examiner (erreur de saisie ? cas particulier ?).

![À gauche, le prix prédit en abscisse et le vrai prix en ordonnée pour les 100 logements de test : les points se répartissent autour de la diagonale. À droite, les résidus en fonction du prix prédit : un nuage horizontal centré sur 0, sans forme particulière, entre environ −80 et +60 k€.](images/regression-lineaire-residus.svg 'Un modèle adapté : les prédictions suivent la diagonale et les résidus ressemblent à du bruit, sans structure.')

## Les variables catégorielles

Une régression linéaire ne prend que des nombres. Une variable catégorielle, comme le quartier (nord, centre, sud), est transformée en colonnes de 0 et de 1 par `OneHotEncoder` (semaine 15). Pour éviter une colonne redondante (les trois colonnes somment toujours à 1, comme la colonne de l'ordonnée à l'origine), on en supprime souvent une (`drop="first"`). Le coefficient de chaque colonne restante s'interprète alors comme l'**écart** de prix par rapport à la modalité supprimée, toutes choses égales par ailleurs.

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 500
logements = pd.DataFrame({
    "surface": rng.uniform(20, 150, n).round(),            # m²
    "distance": rng.uniform(0, 20, n).round(1),            # km du centre
    "etage": rng.integers(0, 8, n),
})
prix = 50 + 3 * logements["surface"] - 4 * logements["distance"] + 2 * logements["etage"] + rng.normal(0, 25, n)

X_tr, X_te, y_tr, y_te = train_test_split(logements, prix, test_size=0.2, random_state=0)
reg = LinearRegression().fit(X_tr, y_tr)
print(round(reg.intercept_, 1), np.round(reg.coef_, 2))          # 49.8 [ 3.   -4.    2.55]

pred = reg.predict(X_te)
print(round(root_mean_squared_error(y_te, pred), 1),               # 28.7
      round(mean_absolute_error(y_te, pred), 1),                   # 24.0
      round(r2_score(y_te, pred), 3))                              # 0.933

nouveau = pd.DataFrame({"surface": [70], "distance": [5], "etage": [3]})
print(np.round(reg.predict(nouveau), 1))                           # [247.2]
```

Les données ont été simulées avec les coefficients 3, $-4$ et 2 et un bruit d'écart-type 25 : le modèle retrouve les deux premiers presque exactement, le troisième avec un peu d'imprécision, et sa RMSE (28,7) est proche de l'écart-type du bruit.

## À retenir

- Régression linéaire : $\hat{y} = w_0 + \sum_j w_j x_j$, ajustée en minimisant l'erreur quadratique.
- Un coefficient est la variation de la prédiction pour une unité de plus de la variable, les autres restant fixes ; il dépend des unités, et ne prouve pas une cause.
- RMSE et MAE mesurent l'erreur dans l'unité de la cible ; le $R^2$ compare le modèle à la prédiction constante.
- Les résidus doivent ressembler à du bruit : une structure révèle une non-linéarité, une variance qui change ou des valeurs aberrantes.
- Les variables catégorielles sont encodées en colonnes de 0 et de 1.

## Réponses

**Questions de rappel.**

1. Les équations normales $A^\top A\hat{\theta} = A^\top\vec{y}$.
2. Un bruit de loi normale : maximiser la vraisemblance revient alors à minimiser la somme des carrés des écarts.
3. Parce que l'erreur d'entraînement est optimiste ; seule l'erreur sur des données jamais vues mesure la généralisation.

**À vous (1).** $5 \text{ km} \times 4{,}00 = 20$ k€ : le logement à 7 km est prédit 20 000 € moins cher.

**À vous (2).** $\text{RMSE} = \sqrt{400} = 20$ ; $R^2 = 1 - \dfrac{400}{1\,600} = 0{,}75$.
