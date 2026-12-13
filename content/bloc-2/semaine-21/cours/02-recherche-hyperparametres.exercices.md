## Exercice 1 — Le coût d'une recherche (guidé)

Un entraînement du gradient boosting sur 2 700 annonces prend environ 0,3 seconde. On règle 4 hyperparamètres par validation croisée à 5 plis.

1. Combien d'entraînements demande une grille de 5 valeurs par hyperparamètre ? Combien de temps ?
2. Et une recherche aléatoire de 60 essais ?
3. On lance des divisions successives avec 81 candidats, un facteur 3 et 100 annonces au départ : 81 candidats sur 100 annonces, 27 sur 300, 9 sur 900, 3 sur 2 700. En supposant que le temps d'entraînement est proportionnel au nombre d'annonces, combien d'« annonces-entraînements » cela représente-t-il, par pli, comparé à 81 candidats évalués sur 2 700 annonces ?

### Correction

1. $5^4 = 625$ combinaisons, soit $625 \times 5 = 3\,125$ entraînements, environ $3\,125 \times 0{,}3 \approx 940$ secondes, plus d'un quart d'heure. Avec un sixième hyperparamètre, on passerait à $5^6 \times 5 = 78\,125$ entraînements, plus de six heures.
2. $60 \times 5 = 300$ entraînements, environ 90 secondes, quel que soit le nombre d'hyperparamètres.
3. $81 \times 100 + 27 \times 300 + 9 \times 900 + 3 \times 2\,700 = 8\,100 \times 4 = 32\,400$, contre $81 \times 2\,700 = 218\,700$ : près de sept fois moins de calcul pour évaluer 81 candidats. Chaque tour coûte autant que le précédent : le tournoi répartit le budget également entre les tours.

## Exercice 2 — Le taux d'apprentissage dépend de la taille des arbres (à compléter)

1. Complétez le code pour tracer l'erreur de validation croisée en fonction du taux d'apprentissage (0,01 ; 0,03 ; 0,1 ; 0,3 ; 1), d'abord avec les arbres par défaut (31 feuilles, 20 annonces par feuille), puis avec de petits arbres (4 feuilles, 40 annonces par feuille). `modele`, `X_tr`, `y_tr` et `cv` sont ceux du cours.

```python
taux = [0.01, 0.03, 0.1, 0.3, 1.0]
for feuilles, minimum in [(31, 20), (4, 40)]:
    erreurs = []
    for t in taux:
        modele.set_params(
            regressor__hgb__learning_rate=...,
            regressor__hgb__max_leaf_nodes=feuilles,
            regressor__hgb__min_samples_leaf=...,
        )
        erreurs.append(round(-cross_val_score(modele, X_tr, y_tr, cv=cv, scoring="neg_mean_absolute_error").mean()))
    print(feuilles, erreurs)
```

2. Quel est le meilleur taux pour chaque taille d'arbre ? Pourquoi les deux courbes ont-elles une forme en U ?
3. Qu'en concluez-vous sur le réglage des hyperparamètres un par un ?

### Correction

1. `learning_rate=t` et `min_samples_leaf=minimum`.

| Taux d'apprentissage | 0,01   | 0,03       | 0,1        | 0,3    | 1      |
| -------------------- | ------ | ---------- | ---------- | ------ | ------ |
| 31 feuilles          | 27 495 | **26 394** | 27 736     | 30 192 | 37 696 |
| 4 feuilles           | 32 907 | 27 156     | **25 278** | 25 870 | 29 261 |

2. Avec de grands arbres, le meilleur taux est 0,03 ; avec de petits arbres, 0,1. À gauche du U, le taux est trop petit pour 300 arbres : le modèle n'a pas fini d'apprendre (sous-apprentissage). À droite, chaque arbre corrige trop fort, et le modèle surapprend. Les grands arbres apprennent plus à chaque étape : il leur faut un taux plus petit.
3. Les hyperparamètres **interagissent** : le meilleur taux dépend de la taille des arbres (et du nombre d'arbres). Les régler un par un, en fixant les autres, peut manquer le bon couple. C'est l'intérêt des recherches conjointes (aléatoire, bayésienne). Remarquez que le couple « petits arbres, taux 0,1 » (25 278 FCFA) fait même un peu mieux que la recherche aléatoire du cours : une fois la bonne région connue, une recherche resserrée est utile.

## Exercice 3 — L'optimisme avec peu de données (libre)

1. Ne gardez que les 300 premières annonces d'entraînement. Lancez une recherche aléatoire de 40 essais (validation croisée à 5 plis, `random_state=0`) avec les lois du cours. Notez le meilleur score, puis l'erreur du modèle retenu sur les 750 annonces de test.
2. Estimez la performance de la procédure par validation croisée imbriquée (même recherche à l'intérieur, 5 plis externes avec `random_state=1`).
3. Comparez au modèle par défaut (validation croisée et test). Que vaut le réglage, avec si peu de données ?

### Correction

```python
X_petit, y_petit = X_tr.iloc[:300], y_tr.iloc[:300]
recherche = RandomizedSearchCV(modele, lois, n_iter=40, cv=KFold(5, shuffle=True, random_state=0),
                               scoring="neg_mean_absolute_error", random_state=0)
recherche.fit(X_petit, y_petit)
print(round(-recherche.best_score_), round(mean_absolute_error(y_te, recherche.predict(X_te))))
imbrique = cross_val_score(recherche, X_petit, y_petit, cv=KFold(5, shuffle=True, random_state=1),
                           scoring="neg_mean_absolute_error")
print(round(-imbrique.mean()), np.round(-imbrique))
```

1. Meilleur score de validation croisée : 32 437 FCFA ; test : 31 973.
2. Validation croisée imbriquée : 34 433 FCFA, avec des plis de 30 008 à 42 058. Elle est plus élevée que le meilleur score (l'optimisme de la sélection, environ 2 000 FCFA), et même que le test : dans la boucle imbriquée, chaque modèle n'apprend que sur 240 annonces, et le réglage est lui-même instable. Avec si peu de données, toutes ces estimations sont très bruitées.
3. Le modèle par défaut obtient 32 907 en validation croisée et 32 846 sur le test : le réglage ne fait gagner que 1,5 % en validation croisée et 2,7 % sur le test, des différences bien inférieures à l'écart entre plis. Avec peu de données, la recherche d'hyperparamètres rapporte peu et trompe facilement : mieux vaut s'en tenir à des réglages raisonnables, et investir dans les données et les variables (cours 1).
