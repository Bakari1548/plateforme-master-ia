# Les arbres de décision

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que vaut l'entropie d'une pièce équilibrée, en bits (semaine 14) ?
2. Un modèle a une très faible erreur d'entraînement et une forte erreur de test : biais ou variance (semaine 15) ?
3. Pourquoi a-t-il fallu standardiser les variables pour les k plus proches voisins et les SVM (semaine 18) ?

## Objectifs du cours

- Comprendre comment un **arbre de décision** découpe l'espace par une suite de questions simples.
- Calculer l'**impureté de Gini** et le gain d'un découpage.
- Contrôler la complexité d'un arbre (profondeur, taille des feuilles, élagage).
- Connaître les forces et les faiblesses des arbres, qui motivent les méthodes d'ensemble des cours suivants.

## Pourquoi c'est utile en IA

Un arbre de décision ressemble à la façon dont un expert explique une décision : « si le taux d'endettement dépasse 35 %, et si le contrat n'est pas un CDI, alors refuser ». Il est lisible, il ne demande aucune standardisation, il traite naturellement les interactions entre variables et les relations non linéaires. Seul, il est souvent instable et peu précis. Mais il est la brique de base des modèles les plus performants sur données tabulaires (forêts aléatoires, XGBoost, LightGBM), qui gagnent la plupart des compétitions sur des tableaux de données et sont omniprésents dans l'industrie : banque, assurance, marketing, maintenance.

## Un arbre, c'est une suite de questions

Un arbre de décision pose des questions de la forme « la variable $x_j$ est-elle inférieure ou égale au seuil $s$ ? ». Chaque réponse envoie l'exemple dans une branche, jusqu'à une **feuille** qui donne la prédiction : la classe majoritaire des exemples d'entraînement de cette feuille (ou leur moyenne, pour une régression).

**Exemple.** Sur les tumeurs du sein (même découpage qu'en semaine 17, classe 1 = maligne), un arbre de profondeur 2 apprend :

```
concavités moyennes ≤ 0,0489 ?
├── oui : rayon maximal ≤ 16,83 ?
│         ├── oui : bénigne   (243 bénignes, 4 malignes)
│         └── non : maligne   (7 bénignes, 11 malignes)
└── non : concavité maximale ≤ 0,2242 ?
          ├── oui : bénigne   (9 bénignes, 2 malignes)
          └── non : maligne   (8 bénignes, 142 malignes)
```

Avec quatre feuilles et trois questions, il classe correctement 92,3 % des tumeurs de test. On peut lire chaque décision, et l'expliquer à un médecin.

Géométriquement, chaque question coupe l'espace par un **plan parallèle aux axes** : un arbre découpe l'espace en rectangles (en pavés, en dimension supérieure), et attribue une prédiction constante à chacun.

![À gauche, un arbre de profondeur 2 dessiné comme un organigramme. À droite, les tumeurs dans le plan de deux variables, découpé en rectangles colorés par une suite de coupures verticales et horizontales, chaque rectangle correspondant à une feuille de l'arbre.](images/arbre-decoupage.svg 'Un arbre pose une suite de questions sur une variable à la fois : il découpe l’espace en rectangles, avec une prédiction constante dans chacun.')

## Choisir la meilleure question

L'arbre se construit de haut en bas, de façon **gloutonne** : à chaque nœud, on essaie toutes les variables et tous les seuils possibles, et l'on garde le découpage qui rend les deux groupes les plus **purs**, c'est-à-dire les plus homogènes en classes.

On mesure l'impureté d'un groupe par l'**indice de Gini** :

$$G = 1 - \sum_k p_k^2$$

où $p_k$ est la proportion de la classe $k$ dans le groupe. Il vaut 0 si le groupe ne contient qu'une classe, et 0,5 au maximum pour deux classes à parts égales. C'est la probabilité de se tromper en étiquetant un exemple du groupe au hasard, selon les proportions du groupe. L'**entropie** (semaine 14) est une alternative courante (`criterion="entropy"`), qui donne en pratique des arbres très proches.

Le **gain** d'un découpage est la baisse d'impureté, en pondérant chaque groupe par sa taille :

$$\text{gain} = G_{\text{parent}} - \left(\frac{n_g}{n}G_g + \frac{n_d}{n}G_d\right)$$

**Exemple.** À la racine, il y a 426 tumeurs, dont 159 malignes : $G = 1 - \left(\tfrac{267}{426}\right)^2 - \left(\tfrac{159}{426}\right)^2 \approx 0{,}468$. La question « concavités moyennes ≤ 0,0489 » envoie 265 tumeurs à gauche (15 malignes) et 161 à droite (144 malignes) :

- à gauche : $G_g = 2 \times \tfrac{15}{265} \times \tfrac{250}{265} \approx 0{,}107$ ;
- à droite : $G_d = 2 \times \tfrac{144}{161} \times \tfrac{17}{161} \approx 0{,}189$ ;
- moyenne pondérée : $\tfrac{265}{426} \times 0{,}107 + \tfrac{161}{426} \times 0{,}189 \approx 0{,}138$.

Le gain vaut $0{,}468 - 0{,}138 = 0{,}330$ : c'est le meilleur parmi toutes les variables et tous les seuils.

> **À vous (1).** Pour deux classes, retrouvez la formule $G = 2p(1 - p)$ à partir de la définition. Pour quelle valeur de $p$ est-elle maximale ?

Pour une **régression**, on remplace l'impureté par la **variance** (l'erreur quadratique) dans chaque groupe, et chaque feuille prédit la moyenne de ses exemples. Le modèle obtenu est une fonction en escalier.

## Contrôler la complexité

Sans limite, l'arbre continue de découper jusqu'à ce que chaque feuille soit pure : il apprend l'entraînement par cœur. Sur les tumeurs :

| Profondeur maximale       | 1     | 2     | 3     | 5     | illimitée (6) |
| ------------------------- | ----- | ----- | ----- | ----- | ------------- |
| Feuilles                  | 2     | 4     | 8     | 16    | 18            |
| Exactitude d'entraînement | 0,925 | 0,951 | 0,974 | 0,995 | 1,000         |
| Validation croisée        | 0,901 | 0,920 | 0,930 | 0,920 | 0,918         |

On retrouve le compromis biais-variance : un arbre trop court sous-apprend, un arbre trop profond surapprend. Les hyperparamètres principaux sont :

- `max_depth` : la profondeur maximale ;
- `min_samples_leaf` : le nombre minimal d'exemples par feuille ;
- `ccp_alpha` : l'**élagage** par coût-complexité, qui fait pousser l'arbre en entier puis coupe les branches dont le gain ne justifie pas la complexité.

Une recherche sur grille par validation croisée retient ici une profondeur de 3 (0,930 en validation croisée, 95,8 % sur le test). L'élagage choisit un arbre de 6 feuilles, avec les mêmes scores.

## Forces et faiblesses

**Forces.**

- **Lisible** : un petit arbre s'explique en quelques règles.
- **Aucune préparation** : les seuils ne dépendent pas des unités, donc pas besoin de standardiser ; les variables inutiles sont simplement ignorées.
- **Non linéaire** et capable de capter les **interactions** : la question posée dans une branche peut dépendre des réponses précédentes.
- L'**importance des variables** : la somme des gains apportés par chaque variable. Pour l'arbre de profondeur 3, les concavités moyennes représentent 77 % de l'importance, et seules 7 variables sur 30 sont utilisées.

**Faiblesses.**

- **Instable** : un petit changement des données peut changer tout l'arbre. Sur cinq rééchantillonnages de l'entraînement, la variable de la racine change dans deux cas sur cinq (concavités maximales ou périmètre maximal au lieu des concavités moyennes), et l'exactitude de test varie de 0,909 à 0,951.
- **Peu précis** : la frontière en escalier approche mal une frontière oblique ou lisse.
- **Pas d'extrapolation** : en régression, hors de la zone des données, l'arbre prédit la valeur de la dernière feuille.

L'instabilité est une forte **variance**. C'est exactement ce que les méthodes d'ensemble vont corriger, en combinant de nombreux arbres.

> **À vous (2).** Pourquoi un arbre de décision n'a-t-il pas besoin de standardisation ? Pensez à l'effet d'un changement d'unité sur la question « $x_j \leq s$ ? ».

## En Python

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

petit = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X_tr, y_tr)
print(export_text(petit, feature_names=list(donnees.feature_names), decimals=4))
print(round(petit.score(X_te, y_te), 3))                                   # 0.923

grille = {"max_depth": [2, 3, 4, 5, 6, 8, None], "min_samples_leaf": [1, 5, 10, 20]}
recherche = GridSearchCV(DecisionTreeClassifier(random_state=0), grille, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.score(X_te, y_te), 3))      # {'max_depth': 3, 'min_samples_leaf': 1} 0.958
```

`plot_tree` (dans `sklearn.tree`) dessine l'arbre avec matplotlib.

## À retenir

- Un arbre pose une suite de questions « $x_j \leq s$ ? » et découpe l'espace en pavés, avec une prédiction constante dans chaque feuille.
- Il se construit de façon gloutonne, en choisissant à chaque nœud le découpage qui réduit le plus l'impureté (Gini, entropie, ou variance en régression).
- Sa complexité se règle par la profondeur, la taille minimale des feuilles ou l'élagage, choisis par validation croisée.
- Il est lisible, sans préparation, non linéaire ; mais instable, peu précis et incapable d'extrapoler.

## Réponses

**Questions de rappel.**

1. 1 bit.
2. Variance (surapprentissage).
3. Parce que ces méthodes reposent sur des distances, qui additionnent les écarts de toutes les variables : une variable exprimée en grandes unités écraserait les autres.

**À vous (1).** Avec $p_1 = p$ et $p_2 = 1 - p$ : $G = 1 - p^2 - (1 - p)^2 = 1 - p^2 - 1 + 2p - p^2 = 2p - 2p^2 = 2p(1 - p)$. Elle est maximale en $p = 0{,}5$ (dérivée $2 - 4p$ nulle), où elle vaut 0,5.

**À vous (2).** Changer d'unité (multiplier une variable par une constante positive, ou lui ajouter une constante) déplace le seuil optimal de la même façon, sans changer quels exemples vont à gauche ou à droite. L'arbre obtenu fait exactement les mêmes prédictions. Les variables ne sont jamais combinées entre elles : chaque question ne regarde qu'une variable.
