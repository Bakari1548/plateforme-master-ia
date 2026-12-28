# La recherche d’hyperparamètres

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est la différence entre un paramètre et un hyperparamètre ? Donnez un exemple de chaque pour un gradient boosting (semaine 19).
2. Que fait `GridSearchCV`, et pourquoi évalue-t-on ensuite le modèle retenu sur un test mis de côté (semaine 15) ?
3. Quels sont les effets du taux d'apprentissage et du nombre d'arbres dans un gradient boosting (semaine 19) ?

## Objectifs du cours

- Comparer la **recherche en grille**, la **recherche aléatoire**, les **divisions successives** et l'**optimisation bayésienne**.
- Définir un espace de recherche : quels hyperparamètres, quelles plages, quelle échelle.
- Savoir que le meilleur score de validation est **optimiste**, et l'estimer honnêtement par **validation croisée imbriquée**.
- Régler un modèle avec un budget de calcul raisonnable.

## Pourquoi c'est utile en IA

Presque tous les modèles ont des hyperparamètres : la régularisation d'une régression, la profondeur d'un arbre, le taux d'apprentissage d'un boosting ou d'un réseau de neurones. Les régler fait souvent gagner quelques pour cent, parfois beaucoup plus. Mais chaque essai coûte un entraînement complet, et en deep learning, un entraînement peut durer des heures : chercher intelligemment devient indispensable. Les outils de ce cours (recherche aléatoire, Optuna) sont exactement ceux qu'on utilisera pour les réseaux de neurones au bloc 3.

## Le problème

On reprend les annonces de location du cours 1 et le modèle de gradient boosting : quartier encodé par la cible, cible en logarithme, 300 arbres. On met 25 % des annonces de côté pour le test (`random_state=0`), et l'on règle quatre hyperparamètres sur les 2 250 annonces restantes, par validation croisée à 5 plis (erreur absolue moyenne, en FCFA) :

- `learning_rate`, le taux d'apprentissage ;
- `max_leaf_nodes`, le nombre maximal de feuilles par arbre (la taille des arbres) ;
- `min_samples_leaf`, le nombre minimal d'annonces par feuille ;
- `l2_regularization`, la pénalité L2 sur les valeurs des feuilles.

Avec les réglages par défaut (0,1 ; 31 ; 20 ; 0), l'erreur de validation croisée vaut 27 736 FCFA.

## La recherche en grille

`GridSearchCV` essaie toutes les combinaisons d'une grille. Avec trois valeurs pour chacun de trois hyperparamètres (taux 0,03, 0,1, 0,3 ; feuilles 7, 31, 63 ; minimum par feuille 5, 20, 80), cela fait $3^3 = 27$ combinaisons, soit 135 entraînements avec 5 plis. Le meilleur réglage (taux 0,1 ; 7 feuilles ; 80 par feuille) donne **25 384 FCFA**.

La grille a deux défauts. Son coût est **exponentiel** : avec 5 valeurs pour 6 hyperparamètres, $5^6 = 15\,625$ combinaisons. Et elle **gaspille** des essais : si un hyperparamètre ne compte presque pas, les trois essais qui ne diffèrent que par lui donnent presque le même résultat, et chaque hyperparamètre important n'est essayé qu'à trois valeurs.

## La recherche aléatoire

`RandomizedSearchCV` tire au hasard chaque combinaison dans des **lois** choisies pour chaque hyperparamètre. Bergstra et Bengio (2012) ont montré pourquoi c'est souvent plus efficace : en général, seuls un ou deux hyperparamètres comptent vraiment. Avec 27 essais aléatoires, chacun d'eux est essayé à 27 valeurs différentes, contre 3 dans une grille.

Pour les hyperparamètres qui varient sur plusieurs ordres de grandeur (taux d'apprentissage, régularisation), on tire selon une loi **log-uniforme** (`scipy.stats.loguniform(0.01, 0.5)`) : autant de chances entre 0,01 et 0,1 qu'entre 0,1 et 1. Une loi uniforme sur $[0{,}01 ; 0{,}5]$ ne tirerait presque jamais de petites valeurs.

Avec 27 tirages (taux log-uniforme entre 0,01 et 0,5 ; feuilles entre 4 et 127 ; minimum par feuille entre 2 et 149 ; L2 log-uniforme entre $10^{-4}$ et 10), la recherche aléatoire obtient **25 318 FCFA**, avec un 4ᵉ hyperparamètre en prime. Le meilleur réglage utilise des arbres minuscules (4 feuilles) : la relation simulée est presque additive, et de petits arbres suffisent.

> **À vous (1).** La région des « bons » réglages occupe 5 % de l'espace de recherche. Quelle est la probabilité qu'au moins un tirage sur 60 y tombe ?

## Les divisions successives

Beaucoup de réglages sont mauvais, et cela se voit vite. Les **divisions successives** (_successive halving_, `HalvingRandomSearchCV`) organisent un tournoi : on évalue beaucoup de candidats avec peu de ressources (ici, peu d'annonces), on garde le meilleur tiers, on triple les ressources, et ainsi de suite. Avec 27 candidats : 27 évalués sur 250 annonces, les 9 meilleurs sur 750, les 3 meilleurs sur les 2 250. Ici, le tournoi retient la même configuration que la recherche aléatoire, pour un coût de $27 \times 250 + 9 \times 750 + 3 \times 2\,250 = 20\,250$ annonces-entraînements, contre $27 \times 2\,250 = 60\,750$ : trois fois moins de calcul. Le risque : un réglage qui ne brille qu'avec beaucoup de données peut être éliminé trop tôt.

## L'optimisation bayésienne

La recherche aléatoire ignore les essais passés. L'**optimisation bayésienne** s'en sert : elle construit un modèle de la relation entre réglages et score, et choisit le prochain essai là où ce modèle promet le plus, en équilibrant l'exploitation (près des meilleurs essais) et l'exploration (là où l'on sait peu). La bibliothèque **Optuna** utilise par défaut l'estimateur TPE (_tree-structured Parzen estimator_), qui compare la densité des bons essais à celle des mauvais.

```python
import optuna

def objectif(essai):
    modele.set_params(
        regressor__hgb__learning_rate=essai.suggest_float("taux", 0.01, 0.5, log=True),
        regressor__hgb__max_leaf_nodes=essai.suggest_int("feuilles", 4, 128),
        regressor__hgb__min_samples_leaf=essai.suggest_int("min_feuille", 2, 150),
        regressor__hgb__l2_regularization=essai.suggest_float("l2", 1e-4, 10, log=True),
    )
    return -cross_val_score(modele, X_tr, y_tr, cv=cv, scoring="neg_mean_absolute_error").mean()

etude = optuna.create_study(direction="minimize", sampler=optuna.samplers.TPESampler(seed=0))
etude.optimize(objectif, n_trials=27)
```

Avec 27 essais, Optuna obtient 25 483 FCFA ; avec 60, 25 406. Sur ce problème, il ne fait pas mieux que la recherche aléatoire : le paysage est plat près de l'optimum, et beaucoup de réglages se valent. L'optimisation bayésienne prend l'avantage quand chaque essai coûte cher et que le budget est serré, ce qui est le cas des réseaux de neurones.

## Comparer les méthodes

| Méthode (27 évaluations sauf indication)       | Validation croisée | Test       |
| ---------------------------------------------- | ------------------ | ---------- |
| Réglages par défaut                            | 27 736             | 26 468     |
| Recherche en grille                            | 25 384             | 24 872     |
| Recherche aléatoire                            | **25 318**         | **24 752** |
| Divisions successives (3 fois moins de calcul) | 25 836             | 24 752     |
| Optuna (TPE)                                   | 25 483             | 25 043     |

Le réglage fait gagner environ 9 % sur les réglages par défaut. Les écarts entre méthodes, eux, sont bien plus petits que la variabilité d'un pli à l'autre (de 24 100 à 28 000 FCFA, voir plus bas) : sur ce problème, elles se valent. Le score des divisions successives n'est pas directement comparable : il est calculé lors du dernier tour, sur d'autres plis.

![Deux graphiques. À gauche, neuf essais en grille et neuf essais aléatoires dans un plan à deux hyperparamètres, dont un seul compte ; les projections sur l'axe important montrent que la grille n'en essaie que trois valeurs, la recherche aléatoire neuf. À droite, le meilleur score de validation croisée obtenu en fonction du nombre d'essais, pour la recherche aléatoire et pour Optuna, avec en repère les réglages par défaut et la meilleure grille : les deux courbes descendent vite sous 26 000 FCFA, puis s'aplatissent.](images/recherche-hyperparametres.svg 'À budget égal, la recherche aléatoire essaie plus de valeurs de chaque hyperparamètre important ; sur les annonces, quelques dizaines d’essais suffisent.')

## Le meilleur score est optimiste

Choisir le meilleur parmi des dizaines de réglages, c'est aussi choisir celui qui a eu de la chance sur ces plis. Le meilleur score de validation croisée est donc **biaisé vers le bas** (pour une erreur), d'autant plus qu'on a essayé de réglages et qu'on a peu de données. C'est pour cela qu'on garde un test, utilisé une seule fois (semaine 15).

Sans test séparé, ou pour estimer la performance de **toute la procédure**, réglage compris, on utilise la **validation croisée imbriquée** : une boucle externe découpe les données en plis d'évaluation ; pour chacun, une boucle interne règle les hyperparamètres sur le reste ; on évalue le réglage obtenu sur le pli externe. Dans scikit-learn, il suffit de passer l'objet de recherche à `cross_val_score` :

```python
recherche = RandomizedSearchCV(modele, lois, n_iter=15, cv=KFold(3, shuffle=True, random_state=1),
                               scoring="neg_mean_absolute_error", random_state=0)
scores = cross_val_score(recherche, X_tr, y_tr, cv=KFold(5, shuffle=True, random_state=2),
                         scoring="neg_mean_absolute_error")
```

Sur les annonces d'entraînement, l'estimation imbriquée vaut **25 923 FCFA** (de 24 100 à 27 983 selon le pli externe), contre 25 318 pour le meilleur score de la recherche aléatoire : l'optimisme est d'environ 600 FCFA. Le score de test (24 752) tombe dans la fourchette des plis : un seul découpage de test est lui aussi bruité.

## Conseils pratiques

- **Commencez par les réglages par défaut**, puis réglez les hyperparamètres qui comptent : pour un boosting, le taux d'apprentissage, la taille des arbres et la taille minimale des feuilles ; laissez le nombre d'arbres à l'**arrêt précoce** (semaine 19).
- **Tirez à l'échelle logarithmique** les hyperparamètres qui varient sur plusieurs ordres de grandeur.
- **Allez du large au fin** : une première recherche aléatoire sur de larges plages, puis une seconde, resserrée autour des meilleurs réglages. Si le meilleur réglage est au bord de la plage, élargissez-la.
- **Fixez les graines** (`random_state`) de la recherche et du modèle pour pouvoir reproduire le résultat (cours 4).
- **Ne réglez jamais sur le test.** Chaque coup d'œil au test pour ajuster un réglage le transforme en ensemble de validation.

> **À vous (2).** Après une recherche, le meilleur réglage a un taux d'apprentissage de 0,011, alors que la plage allait de 0,01 à 0,5. Que faire ?

## En Python

```python
from scipy.stats import loguniform, randint
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import KFold, RandomizedSearchCV

lois = {
    "regressor__hgb__learning_rate": loguniform(0.01, 0.5),
    "regressor__hgb__max_leaf_nodes": randint(4, 128),
    "regressor__hgb__min_samples_leaf": randint(2, 150),
    "regressor__hgb__l2_regularization": loguniform(1e-4, 10),
}
recherche = RandomizedSearchCV(modele, lois, n_iter=27, cv=KFold(5, shuffle=True, random_state=0),
                               scoring="neg_mean_absolute_error", random_state=0, n_jobs=-1)
recherche.fit(X_tr, y_tr)
print(round(-recherche.best_score_))                                  # 25318
print(recherche.best_params_)                                         # 4 feuilles, taux 0.165, 40 par feuille
print(round(mean_absolute_error(y_te, recherche.predict(X_te))))      # 24752
```

Ici, `modele` est le pipeline de gradient boosting du cours 1, enveloppé dans un `TransformedTargetRegressor` (d'où le préfixe `regressor__`), avec une étape nommée `hgb` et `max_iter=300`.

## À retenir

- La recherche en grille coûte exponentiellement cher et n'essaie que quelques valeurs de chaque hyperparamètre ; la recherche aléatoire fait mieux à budget égal.
- Tirez à l'échelle logarithmique ce qui varie sur plusieurs ordres de grandeur.
- Les divisions successives éliminent tôt les mauvais réglages ; l'optimisation bayésienne (Optuna) apprend des essais passés et brille quand chaque essai coûte cher.
- Le meilleur score de validation est optimiste ; la validation croisée imbriquée estime honnêtement la performance de toute la procédure.
- Le gain du réglage se compare à la variabilité entre plis : au-delà, les méthodes se valent souvent.

## Réponses

**Questions de rappel.**

1. Un paramètre est appris à l'entraînement (les seuils et les valeurs des feuilles de chaque arbre) ; un hyperparamètre est fixé avant (le taux d'apprentissage, la profondeur maximale, le nombre d'arbres).
2. Il évalue chaque combinaison d'une grille par validation croisée, garde la meilleure et réentraîne le modèle sur tout l'entraînement. Le meilleur score de validation a servi à choisir : il est un peu optimiste. Le test, jamais utilisé pour choisir, donne une estimation honnête.
3. Un petit taux d'apprentissage rend chaque arbre plus prudent : il faut plus d'arbres, mais le modèle généralise souvent mieux. Trop d'arbres finissent par surapprendre ; l'arrêt précoce choisit leur nombre sur une validation.

**À vous (1).** La probabilité qu'un tirage manque la région vaut 0,95 ; que les 60 la manquent, $0{,}95^{60} \approx 0{,}046$. Au moins un tirage y tombe donc avec une probabilité d'environ 95 %. C'est l'argument classique : une soixantaine de tirages aléatoires suffit pour atteindre les 5 % meilleurs réglages, quel que soit le nombre d'hyperparamètres.

**À vous (2).** Le meilleur réglage est au bord de la plage : le vrai optimum est peut-être en dessous. On relance une recherche avec une plage élargie vers le bas (par exemple de 0,001 à 0,1), en augmentant le nombre maximal d'arbres ou en utilisant l'arrêt précoce, car un petit taux demande beaucoup d'arbres.
