# Lasso et Elastic Net

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle loi a priori correspond à la pénalité $\lambda\|w\|_1$ (semaine 11) ?
2. Que vaut la norme L1 du vecteur $(3, -4, 0)$ (semaine 5) ?
3. Quel effet Ridge a-t-il sur les coefficients de deux variables très corrélées (cours 3) ?

## Objectifs du cours

- Écrire la perte du **Lasso** et comprendre pourquoi elle met des coefficients **exactement à zéro**.
- Utiliser le Lasso pour **sélectionner des variables**, et choisir sa force par validation croisée.
- Savoir quand préférer Ridge ou Lasso.
- Combiner les deux avec **Elastic Net**, utile pour les groupes de variables corrélées.

## Pourquoi c'est utile en IA

Dans beaucoup de problèmes, on mesure des centaines de variables, mais seules quelques-unes comptent vraiment : quelques gènes parmi des milliers, quelques mots parmi tout un vocabulaire. Ridge garde toutes les variables, en les rétrécissant. Le Lasso fait un tri : il en élimine la plupart, et produit un modèle **creux**, plus simple à comprendre et à déployer. C'est aussi une méthode de **sélection de variables** intégrée à l'entraînement, plus fiable que la sélection manuelle, qui provoque si facilement des fuites (semaine 15).

## La perte du Lasso

Le Lasso (_least absolute shrinkage and selection operator_) remplace la pénalité L2 de Ridge par une pénalité **L1**, la somme des **valeurs absolues** des coefficients :

$$
L(\vec{w}) = \frac{1}{2n}\sum_{i=1}^{n}(y_i - \hat{y}_i)^2 + \alpha \sum_{j=1}^{d} |w_j|
$$

(scikit-learn divise l'erreur par $2n$ ; cela change seulement l'échelle de $\alpha$ par rapport à Ridge). Comme pour Ridge, on standardise les variables d'abord, l'ordonnée à l'origine n'est pas pénalisée, $\alpha = 0$ redonne les moindres carrés, et un très grand $\alpha$ met tous les coefficients à 0.

La différence est dans la forme de la pénalité, et elle change tout.

## Pourquoi des zéros exacts

**L'argument géométrique (semaine 11).** Minimiser la perte avec pénalité revient à minimiser l'erreur sous une contrainte sur la taille des coefficients (semaine 13). Pour Ridge, la contrainte $w_1^2 + w_2^2 \leq t$ est un **disque** ; pour le Lasso, $|w_1| + |w_2| \leq t$ est un **losange**, avec des pointes sur les axes. Les lignes de niveau elliptiques de l'erreur touchent le disque en un point quelconque, mais touchent très souvent le losange en une **pointe**, là où un coefficient est exactement nul.

**L'argument de la pente.** La pénalité $w^2$ a une pente $2w$ qui s'annule près de 0 : la poussée vers 0 faiblit à mesure que le coefficient diminue, et il n'y arrive jamais tout à fait. La pénalité $|w|$ a une pente constante, $\pm 1$ : elle pousse aussi fort près de 0 que loin. Si le gain d'un coefficient sur l'erreur est plus faible que cette poussée, il tombe à 0 et y reste.

![À gauche, deux graphiques côte à côte : la contrainte de Ridge, un disque, et celle du Lasso, un losange dont les pointes sont sur les axes ; dans chacun, des ellipses de niveau de l'erreur touchent la contrainte, en un point quelconque du disque, et en une pointe du losange où w₂ = 0. À droite, le chemin du Lasso sur le diabète : les dix coefficients en fonction de alpha ; à mesure que alpha augmente, ils tombent l'un après l'autre exactement à zéro, et seuls bmi et s5 restent pour les grandes valeurs.](images/lasso.svg 'La contrainte en losange du Lasso touche souvent l’erreur en une pointe, où un coefficient est nul : quand alpha augmente, les variables sortent du modèle une à une.')

## Le Lasso sélectionne des variables

Sur le diabète (10 variables standardisées), voici les variables qui gardent un coefficient non nul selon $\alpha$ :

| $\alpha$ | Variables gardées                          | Nombre |
| -------- | ------------------------------------------ | ------ |
| 0,1      | toutes sauf `s3`                           | 9      |
| 1        | `sex`, `bmi`, `bp`, `s1`, `s3`, `s5`, `s6` | 7      |
| 5        | `sex`, `bmi`, `bp`, `s3`, `s5`             | 5      |
| 10       | `bmi`, `bp`, `s3`, `s5`                    | 4      |
| 40       | `bmi`, `s5`                                | 2      |

Les variables « survivantes » sont les plus utiles : l'IMC (`bmi`) et `s5` (une mesure liée aux triglycérides) résistent le plus longtemps ; vous les aviez retrouvées dans le TP de la semaine 11. Un modèle à 5 variables ($\alpha = 5$) obtient un $R^2$ de validation croisée de 0,466, presque autant que les 10 variables (0,482) : la moitié des mesures suffit presque.

Remarquez au passage qu'avec $\alpha = 1$, `s3` est gardée alors qu'elle était éliminée pour $\alpha = 0{,}1$ : avec des variables corrélées, les chemins du Lasso ne sont pas toujours monotones.

`LassoCV` choisit $\alpha$ par validation croisée : ici $\alpha \approx 0{,}079$, avec 9 variables et un $R^2$ de 0,482. La validation croisée privilégie la précision ; si l'on veut un modèle plus simple, on accepte un $\alpha$ un peu plus grand pour une perte de précision minime.

> **À vous (1).** Un modèle Lasso a 200 variables ; avec l'$\alpha$ choisi, 12 coefficients sont non nuls. Combien de variables faut-il mesurer pour utiliser ce modèle en production ? Et pour un modèle Ridge ?

## Ridge ou Lasso ?

Tout dépend de la structure du problème.

**Quand peu de variables comptent**, le Lasso gagne nettement. On simule 40 exemples et 100 variables, dont seules 5 ont un effet. Sur un test de 1 000 exemples :

- Ridge, au mieux, obtient un $R^2$ d'environ 0,33 : il répartit l'effet sur les 100 variables, bruit compris ;
- `LassoCV` obtient 0,90, en gardant 17 variables, dont les 5 vraies.

**Quand beaucoup de variables comptent un peu** (exercice 3 du cours 3 : 100 petits effets), c'est l'inverse : Ridge obtenait 0,40 et le Lasso seulement 0,15, car il élimine à tort des variables utiles.

On ne connaît en général pas la structure à l'avance : on compare les deux par validation croisée. Le Lasso a aussi un défaut avec les **variables corrélées**.

## Le problème des variables corrélées

Prenons trois variables presque identiques (corrélées à environ 0,99), qui ont toutes trois un effet de 1 sur la cible. Le Lasso, qui cherche à économiser des coefficients, en garde souvent **une ou deux** et met l'autre à zéro ; et lesquelles, cela change d'un échantillon à l'autre. Sur trois rééchantillonnages bootstrap (semaine 12), le Lasso donne par exemple $(0{,}48 \,;\, 0 \,;\, 2{,}42)$, $(1{,}21 \,;\, 0 \,;\, 1{,}60)$, $(1{,}13 \,;\, 0{,}07 \,;\, 1{,}66)$ : la sélection est instable, et l'interprétation (« la variable 2 est inutile ») trompeuse.

## Elastic Net

**Elastic Net** combine les deux pénalités :

$$
L(\vec{w}) = \frac{1}{2n}\sum_i(y_i - \hat{y}_i)^2 + \alpha\left(\rho\sum_j |w_j| + \frac{1 - \rho}{2}\sum_j w_j^2\right)
$$

Le paramètre $\rho$ (`l1_ratio` dans scikit-learn) dose le mélange : $\rho = 1$ donne le Lasso, $\rho = 0$ une forme de Ridge.

Elastic Net hérite des deux qualités : la partie L1 met à zéro les variables inutiles, la partie L2 répartit l'effet entre variables corrélées au lieu d'en choisir une au hasard. Sur les trois variables corrélées, avec $\rho = 0{,}5$, il donne $(0{,}96 \,;\, 0{,}82 \,;\, 1{,}12)$, et des valeurs voisines sur les rééchantillonnages : les trois variables sont gardées ensemble, de façon stable, et les variables de bruit restent à zéro.

`ElasticNetCV` choisit à la fois $\alpha$ et $\rho$ par validation croisée (on lui donne une liste de valeurs de `l1_ratio`, par exemple `[0.1, 0.5, 0.9, 1]`).

> **À vous (2).** Dans un jeu de données médical, plusieurs dizaines de mesures sanguines sont fortement corrélées entre elles, et l'on veut un modèle creux et stable. Quelle méthode choisir ?

## En Python

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Lasso, LassoCV, RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# La sélection de variables sur le diabète
donnees = load_diabetes(as_frame=True)
X, y = donnees.data, donnees.target
X_std = StandardScaler().fit_transform(X)
for alpha in [1, 5, 10, 40]:
    coef = Lasso(alpha=alpha).fit(X_std, y).coef_
    print(alpha, list(X.columns[coef != 0]))
# 1 ['sex', 'bmi', 'bp', 's1', 's3', 's5', 's6']
# 5 ['sex', 'bmi', 'bp', 's3', 's5']
# 10 ['bmi', 'bp', 's3', 's5']
# 40 ['bmi', 's5']

# Peu de variables utiles parmi beaucoup : Ridge contre Lasso
rng = np.random.default_rng(1)
n, d = 40, 100
X = rng.normal(size=(n, d))
w = np.zeros(d)
w[:5] = [3, -2, 2, 1.5, -1]                                   # 5 variables utiles sur 100
y = X @ w + rng.normal(0, 1, n)
X_test = rng.normal(size=(1000, d))
y_test = X_test @ w + rng.normal(0, 1, 1000)
ridge = RidgeCV(alphas=np.logspace(-2, 3, 30)).fit(X, y)
lasso = LassoCV(cv=5, random_state=0).fit(X, y)
print(round(ridge.score(X_test, y_test), 2), round(lasso.score(X_test, y_test), 2), (lasso.coef_ != 0).sum())
# 0.32 0.9 17
```

## À retenir

- Le Lasso pénalise la somme des valeurs absolues des coefficients : il en met beaucoup **exactement à zéro**.
- C'est une méthode de sélection de variables intégrée à l'entraînement ; $\alpha$ se choisit par validation croisée (`LassoCV`).
- Le Lasso gagne quand peu de variables comptent ; Ridge quand beaucoup comptent un peu ; on compare par validation croisée.
- Avec des variables corrélées, le Lasso en choisit une de façon instable.
- Elastic Net mélange L1 et L2 (`l1_ratio`) : modèle creux et stable pour les groupes de variables corrélées.

## Réponses

**Questions de rappel.**

1. Une loi de Laplace centrée.
2. $|3| + |-4| + |0| = 7$.
3. Ridge calme leurs coefficients et répartit l'effet entre elles, au lieu de les opposer.

**À vous (1).** Seulement les 12 variables de coefficient non nul. Un modèle Ridge utilise toutes les variables, même avec des coefficients très petits : il faudrait mesurer les 200.

**À vous (2).** Elastic Net : la partie L1 produit un modèle creux, la partie L2 garde ensemble les mesures corrélées au lieu d'en sélectionner une au hasard.
