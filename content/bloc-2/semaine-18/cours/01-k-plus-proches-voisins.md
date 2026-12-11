# Les k plus proches voisins

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Quelle est la distance euclidienne entre les points $(1, 2)$ et $(4, 6)$ (semaine 5) ?
2. Pourquoi standardise-t-on les variables avant une régression Ridge (semaine 16) ?
3. Un modèle a 100 % d'exactitude sur l'entraînement et 80 % sur le test : de quoi souffre-t-il (semaine 15) ?

## Objectifs du cours

- Comprendre le principe des **k plus proches voisins** (en anglais _k-nearest neighbors_, kNN) pour la classification et la régression.
- Mesurer l'effet de $k$ sur le compromis biais-variance, et choisir $k$ par validation croisée.
- Savoir pourquoi la **standardisation** est indispensable.
- Connaître les limites de la méthode : coût de prédiction et **fléau de la dimension**.

## Pourquoi c'est utile en IA

Les k plus proches voisins sont l'idée la plus simple de l'apprentissage : pour décider, on regarde les exemples qui ressemblent le plus. Le modèle n'a aucun paramètre à apprendre, mais il dépend entièrement de la façon de mesurer la ressemblance, c'est-à-dire de la distance. Cette idée est partout dans l'IA moderne : un moteur de recommandation propose les films aimés par des utilisateurs proches de vous ; la recherche d'images, de documents ou de passages pour un LLM (bloc 5) cherche les plus proches voisins d'une requête dans un espace de vecteurs. Comprendre ses forces et ses limites, c'est comprendre pourquoi la représentation des données compte tant.

## Le principe

Pour classer un nouvel exemple :

1. on calcule sa distance à **tous** les exemples d'entraînement ;
2. on garde les $k$ plus proches ;
3. on prédit la classe **majoritaire** parmi ces $k$ voisins (pour une régression, la **moyenne** de leurs valeurs).

Il n'y a pas d'entraînement au sens habituel : `fit` se contente de mémoriser les données. Tout le travail se fait au moment de la prédiction. On dit que c'est une méthode **paresseuse** ou **à base d'exemples**.

**Exemple.** Six points d'entraînement, et un point à classer $q = (3, 2)$ :

| Point          | A      | B      | C      | D      | E      | F      |
| -------------- | ------ | ------ | ------ | ------ | ------ | ------ |
| Coordonnées    | (1, 1) | (2, 1) | (4, 3) | (5, 4) | (1, 3) | (4, 2) |
| Classe         | 0      | 0      | 1      | 1      | 0      | 1      |
| Distance à $q$ | 2,236  | 1,414  | 1,414  | 2,828  | 2,236  | 1      |

- Avec $k = 1$ : le plus proche est F, de classe 1. On prédit 1.
- Avec $k = 3$ : F, B et C, soit deux voix pour la classe 1 contre une. On prédit 1.
- Avec $k = 5$ : F, B, C, A et E, soit trois voix pour la classe 0 contre deux. On prédit 0.

La prédiction dépend de $k$ : c'est l'hyperparamètre principal de la méthode.

> **À vous (1).** Vérifiez la distance de $q$ à D. Que prédirait le modèle avec $k = 6$ ?

![Trois graphiques côte à côte, montrant les vins dans le plan de deux variables standardisées (alcool et flavonoïdes), colorés selon leur cépage, avec les zones de décision des k plus proches voisins en fond. Avec k égal à 1, la frontière est très découpée, avec des îlots autour de points isolés. Avec k égal à 15, elle est plus lisse. Avec k égal à 60, elle est très lisse et certains points sont du mauvais côté.](images/knn-frontieres.svg 'Petit k : une frontière très découpée qui suit chaque point (variance). Grand k : une frontière lisse qui ignore les détails (biais).')

## Le choix de k

$k$ règle le compromis biais-variance (semaine 15) :

- **$k = 1$** : le modèle recopie l'étiquette du voisin le plus proche. Il a toujours 100 % d'exactitude sur l'entraînement (chaque point est son propre voisin), et sa frontière suit chaque exemple, bruit compris : forte variance.
- **$k$ grand** : la frontière se lisse. À l'extrême, avec $k = n$, le modèle prédit toujours la classe majoritaire : fort biais.

On choisit donc $k$ par **validation croisée**. Sur les vins (13 variables, 124 vins d'entraînement, 54 de test), après standardisation, l'exactitude de validation croisée vaut 0,920 pour $k = 1$, 0,944 pour $k = 5$, et atteint 0,976 pour $k = 22$, le meilleur choix. Sur le test, ce modèle obtient 98,1 %.

Pour éviter les égalités en binaire, on prend souvent $k$ impair. On peut aussi pondérer les voix par l'inverse de la distance (`weights="distance"`) : un voisin très proche compte plus qu'un voisin lointain.

## Standardiser les variables

La distance additionne les écarts de toutes les variables. Si une variable s'exprime dans une unité beaucoup plus grande, elle écrase les autres. Dans les vins, le taux d'alcool varie entre 11 et 14,8 ; la proline, entre 278 et 1 680. Sans standardisation, la distance entre deux vins est presque uniquement celle de leur proline : les 12 autres variables ne comptent pas.

| $k$ | Sans standardisation | Avec standardisation |
| --- | -------------------- | -------------------- |
| 5   | 0,722                | 0,963                |
| 15  | 0,667                | 0,981                |

L'exactitude passe de 72 % à 96 %, sans rien changer d'autre. Dès que les variables ont des unités ou des échelles différentes, on met donc un `StandardScaler` dans le pipeline (semaine 15). L'exception : des variables qui ont toutes la même unité et la même signification, comme les pixels d'une image ; le TP montre que standardiser peut alors nuire.

## Les limites

**Le coût de prédiction.** Pour chaque prédiction, il faut comparer le nouvel exemple à tous les exemples d'entraînement : avec un million d'exemples, c'est un million de distances. Des structures de données (arbres KD, arbres à boules) et des méthodes **approchées** accélèrent cette recherche ; ce sont elles qui permettent la recherche de voisins dans les bases de vecteurs.

**Le fléau de la dimension.** En grande dimension, les distances perdent leur sens : tous les points finissent à peu près à la même distance les uns des autres. Pour 1 000 points tirés au hasard dans un cube, le rapport entre la distance du plus proche voisin et celle du plus lointain vaut environ 0,007 en dimension 2, 0,22 en dimension 10, 0,72 en dimension 100 et 0,90 en dimension 1 000. Quand le plus proche est presque aussi loin que le plus lointain, « proche » ne veut plus rien dire. Les k plus proches voisins marchent donc bien avec peu de variables, ou sur une **représentation** de faible dimension où la distance a un sens (une ACP, semaine 20, ou les plongements d'un réseau de neurones, bloc 3).

**Les variables inutiles.** Chaque variable compte autant dans la distance, qu'elle soit utile ou non : des variables de bruit noient les variables informatives. Il faut les retirer.

> **À vous (2).** Pourquoi l'exactitude sur l'entraînement d'un 1-plus-proche-voisin ne dit-elle rien sur sa qualité ?

## En Python

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

brut = KNeighborsClassifier(n_neighbors=5).fit(X_tr, y_tr)
print(round(brut.score(X_te, y_te), 3))                          # 0.722

modele = make_pipeline(StandardScaler(), KNeighborsClassifier())
grille = {"kneighborsclassifier__n_neighbors": range(1, 31)}
recherche = GridSearchCV(modele, grille, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.best_score_, 3))   # {'kneighborsclassifier__n_neighbors': 22} 0.976
print(round(recherche.score(X_te, y_te), 3))                     # 0.981
```

Pour une régression, `KNeighborsRegressor` prédit la moyenne des valeurs des $k$ voisins.

## À retenir

- Les k plus proches voisins prédisent la classe majoritaire (ou la moyenne) des $k$ exemples les plus proches. `fit` ne fait que mémoriser.
- $k$ règle le compromis biais-variance : petit $k$, forte variance ; grand $k$, fort biais. On le choisit par validation croisée.
- La distance mélange toutes les variables : il faut standardiser les variables d'unités différentes et retirer les variables inutiles.
- La prédiction est coûteuse sur de gros jeux, et la méthode souffre du fléau de la dimension.

## Réponses

**Questions de rappel.**

1. $\sqrt{3^2 + 4^2} = 5$.
2. Parce que la pénalité dépend des unités : sans standardisation, les variables exprimées dans de petites unités seraient plus pénalisées que les autres.
3. De surapprentissage (variance) : il colle trop aux données d'entraînement.

**À vous (1).** $\sqrt{(5 - 3)^2 + (4 - 2)^2} = \sqrt{8} \approx 2{,}828$. Avec $k = 6$, tous les points votent : trois pour la classe 0, trois pour la classe 1. Il y a égalité, et scikit-learn départage en prenant la première classe, 0. C'est pourquoi on évite les $k$ pairs en binaire.

**À vous (2).** Chaque point d'entraînement est son propre plus proche voisin, à distance nulle : le modèle a toujours 100 % sur l'entraînement, quel que soit le bruit. Seule une évaluation sur des données qu'il n'a pas vues (validation croisée ou test) mesure sa capacité de généralisation.
