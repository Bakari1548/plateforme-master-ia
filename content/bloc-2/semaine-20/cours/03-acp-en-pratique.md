# L’ACP en pratique

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que représentent les composantes principales d'un nuage de points, et comment les obtient-on à partir de la SVD (semaine 6) ?
2. Que mesure la part de variance expliquée par une composante (semaine 6) ?
3. Pourquoi faut-il ajuster un prétraitement sur les seules données d'entraînement (semaine 15) ?

## Objectifs du cours

- Choisir le nombre de composantes : part de variance, reconstruction, ou validation croisée sur la tâche finale.
- Décider s'il faut standardiser, et repérer les variables constantes.
- Utiliser l'ACP pour **compresser**, **débruiter** et **visualiser** des données.
- Placer l'ACP dans un pipeline avant un modèle supervisé ou un clustering, sans fuite, et savoir quand elle n'aide pas.

## Pourquoi c'est utile en IA

En semaine 6, on a vu d'où vient l'ACP : la SVD de la matrice centrée, la direction de variance maximale, la reconstruction de moindre erreur. Ce cours est son mode d'emploi. L'ACP est l'étape de prétraitement la plus courante quand les variables sont nombreuses et corrélées : pixels d'images, spectres, mesures de capteurs, expressions de gènes, plongements de mots. Elle accélère les modèles, réduit le bruit, rend possible un mélange gaussien (cours 2) en grande dimension, et fournit une première carte des données. Savoir quand elle aide, et quand elle nuit, évite bien des erreurs.

## Les données : des chiffres manuscrits

On travaille sur les 1 797 images de chiffres de scikit-learn (semaine 17) : des images de $8 \times 8$ pixels, soit $d = 64$ variables, chacune une intensité entre 0 et 16. On sépare 75 % pour l'entraînement (1 347 images) et 25 % pour le test, avec `random_state=0` et une stratification sur le chiffre.

## Combien de composantes ?

**Par la part de variance.** On ajuste l'ACP sur l'entraînement et on trace la part de variance cumulée. Sur les chiffres, les 2 premières composantes n'expliquent que 28,5 % de la variance, les 10 premières 73,9 %. Il en faut :

| Part de variance cumulée | 50 % | 80 % | 90 % | 95 % | 99 % |
| ------------------------ | ---- | ---- | ---- | ---- | ---- |
| Nombre de composantes    | 5    | 13   | 21   | 28   | 41   |

Le seuil de 90 % ou 95 % est une convention, pas une règle. scikit-learn l'accepte directement : `PCA(n_components=0.95)` garde le nombre de composantes nécessaire pour atteindre 95 % (ici 28).

**Par l'erreur de reconstruction.** On projette les images de test sur $k$ composantes, puis on reconstruit (`inverse_transform`). La racine de l'erreur quadratique moyenne par pixel vaut 3,68 avec 2 composantes, 2,25 avec 10, 1,45 avec 20 et 0,49 avec 40 (sur une échelle de 0 à 16). On peut aussi regarder les images reconstruites : avec 10 composantes, les chiffres sont déjà lisibles.

**Par la tâche finale.** Si l'ACP prépare un modèle supervisé, le meilleur $k$ est celui qui donne la meilleure validation croisée **du pipeline complet**, ACP comprise. C'est le critère le plus fiable : la variance expliquée ne dit pas quelles directions sont utiles pour prédire.

> **À vous (1).** Une image de chiffre compte 64 valeurs. Si l'on garde 21 composantes, combien de nombres faut-il stocker par image ? Et que faut-il stocker une fois pour toutes, pour pouvoir reconstruire les images ?

## Standardiser ou non ?

L'ACP maximise la variance : une variable mesurée avec de grands nombres attire les premières composantes. En semaine 6, sur les vins non standardisés, la proline (des valeurs autour de 1 000) captait à elle seule 99,8 % de la variance. Règle pratique :

- variables d'**unités différentes** (grammes, degrés, euros) : on standardise toujours ;
- variables de **même unité et d'échelle comparable** (les pixels d'une image, les fréquences d'un spectre) : on ne standardise pas, sinon on donne le même poids à des variables presque constantes, souvent du bruit.

Sur les chiffres, 4 pixels des bords sont constants sur l'entraînement : ils n'apportent rien. Standardiser grossirait les pixels du bord, rarement allumés, au niveau des pixels du centre : il faut alors 30 composantes pour atteindre 90 % de la variance, au lieu de 21.

## Compresser et débruiter

L'ACP garde les directions de grande variance et jette celles de faible variance. Quand le signal est concentré dans quelques directions et que le bruit se répartit dans toutes, jeter les dernières composantes enlève surtout du bruit. Ajoutons aux images de test un bruit gaussien d'écart-type 4 : l'erreur par pixel vaut alors 3,98. Projetons ces images bruitées sur les 13 composantes qui expliquent 80 % de la variance (apprises sur des images propres), puis reconstruisons : l'erreur descend à 2,65. Le même principe sert à compresser des signaux ou à « nettoyer » des mesures avant une analyse.

![Deux panneaux. À gauche, la part de variance expliquée cumulée en fonction du nombre de composantes, pour les chiffres manuscrits : la courbe monte vite, puis s'aplatit ; des repères indiquent 13 composantes pour 80 %, 21 pour 90 % et 28 pour 95 %. À droite, une grille d'images de chiffres : la ligne du haut montre des chiffres originaux, les suivantes leur reconstruction avec 2, 10 et 40 composantes, puis une version bruitée et sa version débruitée par l'ACP.](images/acp-chiffres.svg 'Quelques dizaines de composantes suffisent à reconstruire des chiffres lisibles ; projeter une image bruitée sur ces composantes en retire une bonne partie du bruit.')

## L'ACP avant un modèle supervisé

On place l'ACP **dans un pipeline**, pour qu'elle soit ajustée sur les seules données d'entraînement de chaque pli de validation croisée. L'ajuster sur toutes les données avant de découper serait une fuite (semaine 15) : légère pour une ACP, mais réelle.

**Exemple.** Exactitude de validation croisée à 5 plis sur l'entraînement :

| Composantes gardées                         | 10    | 20    | 30    | 40    | toutes (64) |
| ------------------------------------------- | ----- | ----- | ----- | ----- | ----------- |
| ACP puis 5 plus proches voisins             | 0,972 | 0,983 | 0,984 | 0,984 | 0,983       |
| Standardisation, ACP, régression logistique | 0,878 | 0,941 | 0,948 | 0,966 | 0,970       |

Pour les plus proches voisins, garder 20 à 40 composantes vaut autant que les 64 pixels : les distances sont calculées en dimension trois fois plus petite, sans perte. Pour la régression logistique, l'ACP **fait perdre** de l'exactitude, d'autant plus qu'on garde peu de composantes : une direction de faible variance peut être très utile pour distinguer deux chiffres, et l'ACP, qui ne regarde pas les étiquettes, la jette. L'ACP n'est pas un gain automatique : on la garde si la validation croisée le confirme, ou si la vitesse et la mémoire comptent.

## L'ACP avant un clustering

Les K-means souffrent des variables de bruit, qui brouillent les distances. Sur les chiffres (toutes les images, $K = 10$), l'indice de Rand ajusté vaut 0,666 sur les 64 pixels, 0,652 après une ACP à 10 composantes, 0,668 avec 20, mais 0,393 avec 2 seulement. Une ACP modérée accélère le calcul sans rien perdre ; une ACP trop forte écrase des groupes qui se séparent dans les directions jetées. Pour un mélange gaussien à covariances complètes, l'ACP est souvent indispensable (cours 2, À vous 2).

> **À vous (2).** Un collègue projette les chiffres sur leurs 2 premières composantes, n'y voit que des nuages qui se chevauchent, et conclut qu'il est impossible de séparer les chiffres. Qu'en pensez-vous ?

## Les grandes données

Pour $n$ grand ou $d$ grand, la SVD complète devient coûteuse. Deux variantes de scikit-learn :

- `PCA(svd_solver="randomized")`, choisi automatiquement pour les grandes matrices, calcule seulement les $k$ premières composantes par projections aléatoires, beaucoup plus vite ;
- `IncrementalPCA` traite les données par paquets, quand elles ne tiennent pas en mémoire.

Et quand la structure est non linéaire (des données posées sur une surface courbe), l'ACP linéaire montre ses limites : l'**ACP à noyau** (`KernelPCA`, semaine 18) ou les méthodes du cours 4 prennent le relais.

## En Python

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline

chiffres = load_digits()
X_tr, X_te, y_tr, y_te = train_test_split(
    chiffres.data, chiffres.target, test_size=0.25, random_state=0, stratify=chiffres.target
)

acp = PCA().fit(X_tr)
cumul = np.cumsum(acp.explained_variance_ratio_)
print(np.searchsorted(cumul, 0.90) + 1)                     # 21 composantes pour 90 %

acp13 = PCA(n_components=13).fit(X_tr)
bruit = X_te + np.random.default_rng(0).normal(0, 4, X_te.shape)
debruite = acp13.inverse_transform(acp13.transform(bruit))
print(round(np.sqrt(np.mean((debruite - X_te) ** 2)), 2))  # 2.65, contre 3.98 avant

pipeline = make_pipeline(PCA(random_state=0), KNeighborsClassifier())
grille = GridSearchCV(pipeline, {"pca__n_components": [5, 10, 20, 30, 40]}, cv=5).fit(X_tr, y_tr)
print(grille.best_params_, round(grille.score(X_te, y_te), 3))   # 40 (30 fait jeu égal), 0.98
```

## À retenir

- Choisissez le nombre de composantes selon l'usage : part de variance (80 à 95 %) pour décrire, erreur de reconstruction pour compresser, validation croisée du pipeline pour prédire.
- Standardisez les variables d'unités différentes ; pas des variables de même échelle, comme des pixels.
- Jeter les composantes de faible variance compresse et débruite.
- Placez l'ACP dans un pipeline ; elle ne regarde pas les étiquettes et peut jeter des directions utiles à la prédiction.
- Deux composantes suffisent rarement à juger de la séparabilité ; pour les grandes données, utilisez la version randomisée ou incrémentale.

## Réponses

**Questions de rappel.**

1. Ce sont les directions orthogonales de plus grande variance du nuage centré : la première capte le plus de variance, la deuxième le plus de variance restante, et ainsi de suite. Ce sont les vecteurs singuliers à droite de la matrice des données centrées, $X = U \Sigma V^\top$ (les colonnes de $V$).
2. La fraction de la variance totale du nuage portée par cette direction : la valeur propre correspondante de la matrice de covariance, divisée par la somme de toutes les valeurs propres.
3. Sinon, des informations sur les données de test (ou de validation) entrent dans le prétraitement : c'est une fuite, et le score mesuré devient trop optimiste.

**À vous (1).** 21 nombres par image (ses coordonnées sur les composantes) au lieu de 64, soit environ trois fois moins. Il faut stocker une fois pour toutes la moyenne des images (64 nombres) et les 21 composantes ($21 \times 64$ nombres) : la reconstruction vaut la moyenne plus la combinaison des composantes, pondérée par les coordonnées.

**À vous (2).** La conclusion est fausse. Les deux premières composantes ne gardent que 28,5 % de la variance : des chiffres qui se chevauchent dans ce plan peuvent être bien séparés dans les autres directions. La preuve : les plus proches voisins atteignent 98 % d'exactitude sur 20 composantes. Pour visualiser des groupes en deux dimensions, les méthodes non linéaires du cours 4 sont plus parlantes ; pour juger de la séparabilité, rien ne vaut un modèle et une validation croisée.
