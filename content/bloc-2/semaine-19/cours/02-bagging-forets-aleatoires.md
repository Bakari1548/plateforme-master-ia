# Bagging et forêts aléatoires

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Si $X_1, \dots, X_n$ sont indépendantes, de même variance $\sigma^2$, que vaut la variance de leur moyenne (semaine 10) ?
2. Qu'est-ce qu'un échantillon bootstrap (semaine 12) ?
3. Quel est le principal défaut d'un arbre de décision profond (cours 1) ?

## Objectifs du cours

- Comprendre pourquoi **moyenner** des modèles instables réduit la variance.
- Connaître le **bagging** : des arbres entraînés sur des échantillons bootstrap, puis moyennés.
- Comprendre ce qu'ajoutent les **forêts aléatoires** : le tirage aléatoire des variables à chaque nœud.
- Utiliser l'**erreur hors sac** et l'**importance des variables**, et régler une forêt.

## Pourquoi c'est utile en IA

La forêt aléatoire est probablement le modèle le plus fiable « sans réglage » sur des données tabulaires : avec les paramètres par défaut, elle donne presque toujours un résultat honnête, sans standardisation ni préparation compliquée. C'est un excellent premier modèle sérieux, et une référence difficile à battre. Son principe, combiner de nombreux modèles imparfaits pour obtenir un modèle meilleur que chacun, s'appelle l'**apprentissage d'ensemble**, et on le retrouve partout, jusque dans les grands modèles de langage (mélanges d'experts, votes entre plusieurs réponses).

## La sagesse des foules

Un arbre profond a un faible biais mais une forte variance : il change beaucoup d'un échantillon d'entraînement à l'autre (cours 1). Or moyenner réduit la variance. Si l'on disposait de $B$ modèles **indépendants**, de même variance $\sigma^2$, la variance de leur moyenne serait $\dfrac{\sigma^2}{B}$.

En pratique, les modèles ne sont pas indépendants, puisqu'ils apprennent sur les mêmes données. S'ils ont une corrélation moyenne $\rho$, la variance de leur moyenne vaut :

$$\rho\,\sigma^2 + \frac{1 - \rho}{B}\,\sigma^2$$

Quand $B$ grandit, le second terme disparaît, mais le premier reste : la corrélation entre les modèles fixe une limite. Pour bien moyenner, il faut des modèles **nombreux** et **peu corrélés**.

> **À vous (1).** Avec $\sigma^2 = 1$ et $\rho = 0{,}8$, que vaut la variance de la moyenne pour $B = 10$, puis pour $B = 1\,000$ ? Et avec $\rho = 0{,}3$ ?

## Le bagging

Comment obtenir plusieurs modèles différents à partir d'un seul jeu de données ? Le **bagging** (_bootstrap aggregating_, Breiman, 1996) utilise le bootstrap (semaine 12) :

1. on tire $B$ échantillons bootstrap : $n$ exemples tirés **avec remise** parmi les $n$ exemples d'entraînement ;
2. on entraîne un arbre profond sur chacun ;
3. on combine : vote majoritaire (ou moyenne des probabilités) en classification, moyenne en régression.

Chaque échantillon bootstrap contient environ 63 % d'exemples distincts : la probabilité qu'un exemple ne soit jamais tiré est $\left(1 - \tfrac{1}{n}\right)^n \approx e^{-1} \approx 0{,}37$. Sur les 426 tumeurs d'entraînement, un tirage en contient 65 % de distincts. Les arbres voient donc des données un peu différentes, et diffèrent.

## Les forêts aléatoires

Le bagging a une limite : si une variable est très informative, presque tous les arbres la choisissent à la racine, et ils restent très corrélés. La **forêt aléatoire** (Breiman, 2001) ajoute une seconde source de hasard : **à chaque nœud**, l'arbre ne cherche le meilleur découpage que parmi un sous-ensemble de variables tiré au hasard, de taille $m$ :

- en classification, par défaut, $m = \sqrt{d}$ (5 variables sur 30 pour les tumeurs) ;
- en régression, scikit-learn utilise par défaut toutes les variables ($m = d$, c'est-à-dire du bagging), mais $m = d/3$ est un choix classique.

Les arbres individuels sont un peu moins bons, mais beaucoup plus variés : la moyenne y gagne. Sur les tumeurs, la corrélation moyenne entre les probabilités prédites par deux arbres passe de 0,82 avec le bagging à 0,80 avec la forêt ; chaque arbre de la forêt n'obtient en moyenne que 91,8 % sur le test, mais la forêt entière atteint 95,8 %.

**Exemple.** Sur les tumeurs du sein (exactitude de validation croisée à 5 plis sur l'entraînement) :

| Modèle                        | Validation croisée | Test  |
| ----------------------------- | ------------------ | ----- |
| Un arbre profond              | 0,918              | 0,944 |
| Bagging de 200 arbres         | 0,948              | 0,958 |
| Forêt aléatoire de 200 arbres | 0,958              | 0,958 |

Le test ne compte que 143 tumeurs : un écart d'une ou deux tumeurs n'y est pas significatif. La validation croisée montre un gain net de l'ensemble sur l'arbre seul.

![Trois graphiques des mêmes données en deux dimensions, avec les zones de décision : un arbre seul, en rectangles anguleux avec des îlots ; un bagging, plus régulier ; une forêt aléatoire, avec une frontière plus lisse qui suit mieux la forme des classes.](images/foret-frontieres.svg 'Un arbre seul découpe l’espace de façon anguleuse et instable ; la moyenne de centaines d’arbres variés donne une frontière plus lisse et plus fiable.')

## L'erreur hors sac

Chaque arbre n'a vu qu'environ 63 % des exemples. Les 37 % restants, dits **hors sac** (_out-of-bag_), sont pour lui des données inédites. Pour chaque exemple, on peut donc faire voter uniquement les arbres qui ne l'ont pas vu : on obtient une estimation de l'erreur de généralisation **gratuite**, sans validation croisée ni jeu de validation (`oob_score=True`). Sur les tumeurs, l'exactitude hors sac vaut 0,958, en accord avec la validation croisée.

## Régler une forêt

Une forêt a peu d'hyperparamètres sensibles :

- **`n_estimators`**, le nombre d'arbres : plus il y en a, mieux c'est, mais le gain s'arrête vite. Ajouter des arbres ne fait **pas** surapprendre : cela réduit seulement le second terme de la variance. Sur les tumeurs, l'exactitude de test vaut 0,895 avec 1 arbre, 0,937 avec 5, et se stabilise vers 0,958 à partir de 100 arbres. On prend quelques centaines d'arbres, selon le temps disponible.
- **`max_features`** ($m$) : le réglage principal. Petit, il rend les arbres plus variés ; grand, chaque arbre est meilleur mais plus semblable aux autres. Sur les tumeurs, l'exactitude hors sac vaut 0,960 avec $m = 1$, 0,958 avec $\sqrt{30}$, 0,953 avec la moitié des variables et 0,941 avec toutes (le bagging).
- **`min_samples_leaf`** ou **`max_depth`** : on laisse en général les arbres profonds ; limiter un peu leur taille aide sur des données très bruitées.

Les forêts se parallélisent facilement (`n_jobs=-1`), puisque les arbres sont indépendants.

## L'importance des variables

La forêt calcule, pour chaque variable, la baisse d'impureté totale qu'elle apporte, moyennée sur tous les arbres. Sur les tumeurs, les cinq premières sont les concavités moyennes (13,4 %), le périmètre maximal (12,1 %), le rayon maximal (12,0 %), les concavités maximales (11,7 %) et l'aire maximale (8,7 %). Contrairement à l'arbre seul (77 % pour une seule variable), l'importance se répartit entre des variables corrélées, que les arbres utilisent tour à tour.

Deux précautions : cette importance favorise les variables qui offrent beaucoup de seuils possibles (variables continues, catégories nombreuses), et elle est calculée sur l'entraînement. L'**importance par permutation** (`sklearn.inspection.permutation_importance`), qui mesure la baisse du score sur des données de test quand on mélange une variable, est plus fiable. Et dans les deux cas, importance ne veut pas dire causalité.

> **À vous (2).** Pourquoi ajouter des arbres à une forêt ne la fait-il pas surapprendre, alors qu'augmenter la profondeur d'un arbre le fait ?

## Ce que les forêts ne font pas

Les forêts ne gagnent pas toujours. Sur le jeu du diabète (442 patients, 10 variables, une relation presque linéaire), une régression linéaire obtient un $R^2$ de test de 0,359, contre 0,247 pour une forêt de 300 arbres. Avec peu de données et une structure simple, un modèle simple fait mieux. Et comme les arbres, les forêts n'extrapolent pas.

## En Python

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import BaggingClassifier, RandomForestClassifier
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.tree import DecisionTreeClassifier

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

modeles = {
    "arbre": DecisionTreeClassifier(random_state=0),
    "bagging": BaggingClassifier(DecisionTreeClassifier(), n_estimators=200, random_state=0),
    "forêt": RandomForestClassifier(n_estimators=200, random_state=0),
}
for nom, modele in modeles.items():
    print(nom, round(cross_val_score(modele, X_tr, y_tr, cv=5).mean(), 3))      # 0.918, 0.948, 0.958

foret = RandomForestClassifier(n_estimators=200, oob_score=True, random_state=0, n_jobs=-1).fit(X_tr, y_tr)
print(round(foret.oob_score_, 3), round(foret.score(X_te, y_te), 3))             # 0.958 0.958
```

## À retenir

- Moyenner des modèles instables réduit la variance, d'autant plus qu'ils sont nombreux et peu corrélés.
- Le bagging entraîne des arbres profonds sur des échantillons bootstrap et les fait voter.
- La forêt aléatoire tire en plus un sous-ensemble de variables à chaque nœud, ce qui décorrèle les arbres.
- L'erreur hors sac estime la généralisation sans jeu de validation.
- Plus d'arbres ne fait pas surapprendre ; le réglage principal est `max_features`. Préférez l'importance par permutation à l'importance par impureté.

## Réponses

**Questions de rappel.**

1. $\dfrac{\sigma^2}{n}$.
2. Un échantillon de même taille que les données, tiré avec remise parmi elles : certains exemples y apparaissent plusieurs fois, d'autres pas du tout.
3. Une forte variance : il colle aux données d'entraînement et change beaucoup d'un échantillon à l'autre.

**À vous (1).** Avec $\rho = 0{,}8$ : $0{,}8 + \dfrac{0{,}2}{10} = 0{,}82$ pour $B = 10$, et $0{,}8 + 0{,}0002 \approx 0{,}80$ pour $B = 1\,000$ : on ne descend jamais sous 0,8. Avec $\rho = 0{,}3$ : $0{,}3 + 0{,}07 = 0{,}37$, puis $0{,}3007 \approx 0{,}30$. Réduire la corrélation est bien plus efficace qu'ajouter des arbres.

**À vous (2).** Chaque arbre ajouté est entraîné indépendamment des autres et la forêt fait leur moyenne : ajouter des arbres rend cette moyenne plus stable (le terme $\tfrac{1 - \rho}{B}\sigma^2$ diminue), sans rendre le modèle plus complexe vis-à-vis des données. Approfondir un arbre, au contraire, lui permet de suivre de plus en plus finement les exemples d'entraînement, bruit compris.
