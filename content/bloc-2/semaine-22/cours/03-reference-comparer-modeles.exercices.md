## Exercice 1 — Lire une comparaison appariée (guidé)

Voici, pli par pli, la différence de PR-AUC « forêt moins logistique » sur les points d'eau, dans les deux schémas de validation :

| Pli           | 0      | 1      | 2      | 3      | 4      |
| ------------- | ------ | ------ | ------ | ------ | ------ |
| Aléatoire     | +0,118 | +0,114 | +0,112 | +0,123 | +0,126 |
| Par chefferie | +0,001 | −0,011 | −0,035 | +0,012 | +0,025 |

1. Pour chaque schéma, calculez la moyenne des différences et comptez combien de fois la forêt gagne.
2. L'écart-type des différences vaut 0,0059 en validation aléatoire et 0,0229 par chefferie. Calculez la statistique $t = \bar{d} / (s_d / \sqrt{5})$ dans chaque cas.
3. Concluez pour chaque schéma. Pourquoi les différences sont-elles beaucoup plus dispersées par chefferie ?

### Correction

1. Aléatoire : moyenne $+0{,}119$, la forêt gagne 5 fois sur 5. Par chefferie : moyenne $-0{,}002$, la forêt gagne 3 fois sur 5.
2. Aléatoire : $t = 0{,}1186 / (0{,}0059 / \sqrt{5}) \approx 45$. Par chefferie : $t = -0{,}0016 / (0{,}0229 / \sqrt{5}) \approx -0{,}16$.
3. En validation aléatoire, la forêt est nettement et régulièrement meilleure. Par chefferie, aucune différence détectable : les deux modèles se valent. Les plis par chefferie contiennent des chefferies entières, très différentes d'un pli à l'autre (certaines ont beaucoup de pannes, d'autres peu) ; selon les chefferies tirées, l'un ou l'autre modèle s'en sort mieux. Les plis aléatoires, eux, mélangent tout le pays et se ressemblent.

## Exercice 2 — Valider par district (à compléter)

Un service veut utiliser le modèle dans un **district** entier qui n'a pas servi à l'apprentissage (la Sierra Leone en compte 14 dans ces données).

1. Complétez le code du cours pour évaluer les modèles avec une validation par district, à 5 plis.

```python
from sklearn.model_selection import GroupKFold

par_district = evaluer(GroupKFold(n_splits=...), donnees[...])
print(par_district.groupby("modele")[["pr_auc", "roc_auc", "rappel_20", "precision_20"]].mean().round(3))
```

2. Comparez à la validation par chefferie. Que devient la règle du « taux du district » ? Pourquoi ?
3. Quel schéma choisiriez-vous pour le rapport final, et pourquoi ?

### Correction

1. `n_splits=5` et `donnees["clean_adm2"]`.

| Modèle            | PR-AUC | ROC-AUC | Rappel à 20 % | Précision à 20 % |
| ----------------- | ------ | ------- | ------------- | ---------------- |
| Hasard            | 0,279  | 0,506   | 0,211         | 0,285            |
| Taux du district  | 0,272  | 0,500   | 0,090         | 0,141            |
| Logistique        | 0,386  | 0,616   | 0,305         | 0,411            |
| Forêt aléatoire   | 0,374  | 0,597   | 0,293         | 0,392            |
| Gradient boosting | 0,391  | 0,630   | 0,300         | 0,401            |

2. Tous les modèles baissent encore un peu (la logistique passe de 0,409 à 0,386), et la règle du district s'effondre au niveau du hasard (ROC-AUC 0,500) : dans un district jamais vu, elle n'a aucun taux à appliquer et donne le même score à tous les points. Son rappel à 20 % (0,090) est même inférieur au hasard : à scores égaux, l'ordre de visite suit l'ordre du fichier, qui n'est pas aléatoire.
3. Le schéma qui correspond à l'usage annoncé dans la fiche de cadrage : par chefferie si le service visite de nouvelles chefferies dans des districts déjà couverts, par district s'il s'étend à de nouveaux districts. Le plus prudent est de rapporter les deux, en disant lequel correspond à quel usage.

## Exercice 3 — Les variables qui mémorisent (libre)

La forêt et le boosting semblent mémoriser le voisinage grâce à la latitude, la longitude et la chefferie.

1. Retirez ces trois variables (gardez le district) et refaites l'évaluation, aléatoire puis par chefferie.
2. Comparez aux résultats du cours. Qu'observez-vous ?
3. Quelle leçon en tirez-vous pour le choix des variables ?

### Correction

1. Avec `numeriques` sans `lat_deg` ni `lon_deg`, et `categorielles` sans `clean_adm3`, on reconstruit `X`, les pipelines et `indices_cat`, puis on relance `evaluer`.
2. Par chefferie, les modèles **s'améliorent** : la logistique passe de 0,409 à 0,421 de PR-AUC, le boosting de 0,407 à 0,432 (rappel à 20 % de 0,332, précision de 0,453), la forêt reste à 0,400. En validation aléatoire, la forêt garde 0,600 et la logistique baisse à 0,457 : les variables retirées aidaient surtout à reconnaître des voisins.
3. Une variable qui aide en validation aléatoire peut **nuire** dans le schéma de l'usage, en poussant le modèle à mémoriser au lieu de généraliser. Le choix des variables doit, lui aussi, être validé avec le schéma qui imite l'usage. Le boosting sans position devient le meilleur candidat par chefferie : c'est une piste à confirmer en semaine 23, en vérifiant que l'écart (0,011 avec la logistique) dépasse la variabilité entre plis.
