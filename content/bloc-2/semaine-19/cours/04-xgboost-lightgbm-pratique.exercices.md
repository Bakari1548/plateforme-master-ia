## Exercice 1 — Une feuille XGBoost à la main (guidé)

Classification binaire avec l'entropie croisée. Au départ, le score vaut $F = 0$ pour tous les exemples, donc $\hat{p} = 0{,}5$. Pour cette perte, le gradient vaut $g_i = \hat{p}_i - y_i$ et la dérivée seconde $h_i = \hat{p}_i(1 - \hat{p}_i)$.

Quatre exemples tombent dans une même feuille, de classes $y = 1, 1, 0, 1$. On prend $\lambda = 1$.

1. Calculez les $g_i$ et les $h_i$, puis la valeur de la feuille $w = -\dfrac{\sum g_i}{\sum h_i + \lambda}$. Quelle probabilité correspond au nouveau score $F = w$ ?
2. On envisage de couper la feuille en deux : les exemples 1, 2 et 4 d'un côté, l'exemple 3 de l'autre. Calculez la valeur de chaque nouvelle feuille.
3. Le gain du découpage vaut $\dfrac{1}{2}\left[\dfrac{G_g^2}{H_g + \lambda} + \dfrac{G_d^2}{H_d + \lambda} - \dfrac{G^2}{H + \lambda}\right] - \gamma$, où $G$ et $H$ sont les sommes des $g_i$ et des $h_i$. Calculez-le pour $\gamma = 0$, puis pour $\gamma = 0{,}5$. XGBoost garde-t-il le découpage ?
4. Quel est l'effet d'un $\lambda$ plus grand sur la valeur des feuilles ?

### Correction

1. $g = (-0{,}5 ;\ -0{,}5 ;\ 0{,}5 ;\ -0{,}5)$, $h = 0{,}25$ pour chacun. $\sum g = -1$, $\sum h = 1$, donc $w = -\dfrac{-1}{1 + 1} = 0{,}5$. Nouvelle probabilité : $\sigma(0{,}5) \approx 0{,}62$ (sans le taux d'apprentissage ; avec $\eta = 0{,}1$, le score n'avancerait que de 0,05). La vraie proportion de la feuille est 0,75 : $\lambda$ freine le pas.
2. Côté gauche : $G_g = -1{,}5$, $H_g = 0{,}75$, $w_g = \dfrac{1{,}5}{1{,}75} \approx 0{,}857$. Côté droit : $G_d = 0{,}5$, $H_d = 0{,}25$, $w_d = -\dfrac{0{,}5}{1{,}25} = -0{,}4$.
3. $\dfrac{1}{2}\left[\dfrac{2{,}25}{1{,}75} + \dfrac{0{,}25}{1{,}25} - \dfrac{1}{2}\right] = \dfrac{1}{2}(1{,}286 + 0{,}2 - 0{,}5) \approx 0{,}493$. Avec $\gamma = 0$, le gain est positif : on coupe. Avec $\gamma = 0{,}5$, il devient $-0{,}007$ : XGBoost renonce au découpage. $\gamma$ élague les découpages trop peu utiles.
4. Un $\lambda$ plus grand augmente le dénominateur : les valeurs des feuilles sont plus proches de 0, surtout pour les feuilles qui contiennent peu d'exemples (petit $\sum h$). C'est une régularisation L2 des feuilles, comme Ridge (semaine 16).

## Exercice 2 — La taille des arbres de LightGBM (à compléter)

1. Reprenez les données de crédit et les découpages du cours, puis complétez le code pour comparer plusieurs valeurs de `num_leaves` :

```python
for feuilles in [4, 15, 63, 255]:
    modele = lgb.LGBMClassifier(n_estimators=3000, learning_rate=0.05, num_leaves=..., random_state=0, verbose=-1)
    modele.fit(X_fit, y_fit, eval_set=[(X_val, y_val)], eval_metric="auc",
               callbacks=[lgb.early_stopping(50, verbose=False)])
    auc_test = roc_auc_score(y_te, modele.predict_proba(X_te)[:, 1])
    print(feuilles, modele.best_iteration_, round(modele.best_score_["valid_0"]["auc"], 4), round(auc_test, 4))
```

2. Comment le nombre d'arbres retenu par l'arrêt précoce évolue-t-il avec `num_leaves` ? Expliquez.
3. Quelle valeur choisiriez-vous, sur quel critère ? Que se passe-t-il avec 255 feuilles ?

### Correction

1. `num_leaves=feuilles`.

| `num_leaves`      | 4      | 15     | 63     | 255    |
| ----------------- | ------ | ------ | ------ | ------ |
| Arbres retenus    | 350    | 70     | 50     | 32     |
| AUC de validation | 0,8729 | 0,8743 | 0,8745 | 0,8626 |
| AUC de test       | 0,8453 | 0,8493 | 0,8475 | 0,8381 |

2. Plus les arbres sont grands, plus chacun apprend : il en faut beaucoup moins avant que la validation cesse de s'améliorer.
3. On choisit sur la **validation** (jamais sur le test) : 15 ou 63 feuilles (0,874). À score égal, on préfère le modèle le plus petit, 15 feuilles, souvent plus robuste. Avec 255 feuilles pour 19 200 exemples, chaque arbre isole de petits groupes de clients et apprend leur bruit dès les premières étapes : la validation plafonne plus bas.

## Exercice 3 — Expliquer une décision (libre)

Une cliente demande pourquoi son dossier a reçu une probabilité de défaut de 13 %. C'est le premier dossier du test : 25 ans, revenu de 1 299 €, crédit de 2 500 € sur 12 mois, aucun incident, 1,7 an d'ancienneté, en CDD, région R2.

1. Avec le modèle XGBoost du cours, calculez les contributions de chaque variable à son score : `modele_xgb.get_booster().predict(xgb.DMatrix(X_te.iloc[:1], enable_categorical=True), pred_contribs=True)`.
2. Vérifiez que la somme des contributions (dernière colonne comprise, le biais) redonne le score, et que la sigmoïde de ce score redonne la probabilité.
3. Expliquez à la cliente, en deux ou trois phrases, ce qui augmente et ce qui diminue son risque. Une contribution vous surprend-elle ?

### Correction

1. Contributions, en unités de score (logarithme de la cote) : montant $-1{,}571$, durée $+1{,}040$, incidents $-0{,}397$, revenu $+0{,}326$, ancienneté $+0{,}186$, contrat $+0{,}124$, région $-0{,}037$, âge $-0{,}014$, biais $-1{,}533$.
2. La somme vaut $-1{,}878$, et $\sigma(-1{,}878) \approx 0{,}133$, la probabilité prédite (environ 13 %). Les contributions décomposent exactement le score : ce sont des valeurs de Shapley, calculées de façon exacte pour les arbres.
3. Le petit montant emprunté est de loin le facteur le plus favorable, suivi de l'absence d'incidents. À l'inverse, la durée courte de 12 mois, un revenu modeste, une faible ancienneté et le CDD augmentent le risque. La contribution défavorable de la durée peut surprendre, mais elle est logique : à montant égal, une durée courte signifie une mensualité plus élevée, donc un taux d'endettement plus fort. Le modèle a appris l'interaction entre montant, durée et revenu. Ces explications décrivent le **modèle**, pas une relation causale.
