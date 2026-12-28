## TP — Mesurer l'incertitude d'un résultat

**Objectif :** vérifier par simulation quand les intervalles de confiance sont fiables, comparer honnêtement deux modèles sur un vrai jeu de données, mesurer le coût du coup d'œil dans un test A/B, puis suivre un test A/B bayésien jour après jour.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-12.ipynb` dans votre dépôt.
2. **La couverture de l'intervalle d'une proportion.** Pour $n \in \{20, 50, 200, 1000\}$ et $p \in \{0{,}5 \,;\, 0{,}95\}$, simulez 100 000 proportions observées avec `rng.binomial(n, p, 100_000) / n`, calculez pour chacune l'intervalle $\hat{p} \pm 1{,}96\sqrt{\hat{p}(1 - \hat{p})/n}$, et mesurez la proportion d'intervalles qui contiennent $p$. Présentez les résultats dans un tableau. Prédisez la case la plus mauvaise.
3. **Deux modèles, un jeu de test.** Chargez `load_breast_cancer`, séparez 30 % de test (`train_test_split(..., test_size=0.3, random_state=0, stratify=y)`). Entraînez une régression logistique (avec `StandardScaler`, dans un `make_pipeline`) et un arbre de décision (`DecisionTreeClassifier(random_state=0)`). Calculez la précision de chacun sur le test, puis, par bootstrap apparié (10 000 rééchantillonnages des exemples de test), l'intervalle à 95 % de la différence. Prédisez si l'écart sera significatif.
4. **Le coût du coup d'œil.** Simulez 2 000 tests A/A (deux versions à 5 %, 10 000 visiteurs chacune). Comparez la proportion de « gagnants » déclarés si l'on regarde seulement à la fin, tous les 1 000 visiteurs, tous les 500 et tous les 100. Tracez cette proportion en fonction du nombre de coups d'œil. Prédisez la valeur pour 100 coups d'œil.
5. **Un test A/B bayésien au jour le jour.** Simulez 30 jours de test : chaque jour, 500 visiteurs par version, avec de vrais taux de 5 % pour A et 6 % pour B. Chaque soir, mettez à jour les lois a posteriori (a priori uniformes) et estimez $P(p_B > p_A)$ par 50 000 tirages. Tracez cette probabilité jour après jour. Prédisez au bout de combien de jours elle dépassera durablement 95 %.
6. Publiez le notebook dans votre dépôt.

### Résultat attendu

- Pour $p = 0{,}5$, la couverture est proche de 95 % dès $n = 20$. Pour $p = 0{,}95$ et $n = 20$, elle s'effondre à environ 64 % : avec si peu de données et une proportion proche de 1, l'intervalle « normal » est faux (quand on observe 20 succès sur 20, il se réduit à un point). Elle remonte vers 92 % pour $n = 50$ et 94 % pour $n = 1\,000$.
- Sur 171 exemples de test, la régression logistique atteint environ 95,9 % de précision et l'arbre 90,6 %. Les deux modèles ne diffèrent que sur 11 exemples, dont 10 en faveur de la régression logistique. L'intervalle bootstrap de la différence, environ $[1{,}8 \,;\, 9{,}4]$ points, ne contient pas 0 : la régression logistique est significativement meilleure sur ce jeu.
- Regarder seulement à la fin donne environ 4 à 5 % de faux gagnants ; tous les 500 visiteurs, environ 23 % ; tous les 100 visiteurs, environ 35 %. La courbe monte rapidement puis ralentit.
- La probabilité $P(p_B > p_A)$ fluctue beaucoup les premiers jours (elle peut dépasser 95 % dès le premier jour, puis redescendre vers 84 % au cinquième), puis se stabilise au-dessus de 99 % à partir d'une dizaine de jours. Même en bayésien, arrêter au premier passage au-dessus de 95 % serait imprudent.
