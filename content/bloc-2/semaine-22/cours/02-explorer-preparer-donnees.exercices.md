## Exercice 1 — Une fuite par les valeurs manquantes (guidé)

Dans l'inventaire de 2016, voici le croisement entre la présence de la colonne `pay_clean` (mode de paiement de l'eau) et l'état du point :

|                        | Fonctionne | En panne | Total  |
| ---------------------- | ---------- | -------- | ------ |
| `pay_clean` renseignée | 13 086     | 53       | 13 139 |
| `pay_clean` manquante  | 22         | 4 853    | 4 875  |

1. Calculez la part de points en panne quand `pay_clean` est renseignée, puis quand elle manque.
2. Une règle prédit « en panne » si et seulement si `pay_clean` manque. Calculez son rappel et sa précision.
3. Expliquez le mécanisme. Pourquoi une imputation par la modalité la plus fréquente ne règle-t-elle pas le problème ?

### Correction

1. Renseignée : $53 / 13\,139 \approx 0{,}4$ %. Manquante : $4\,853 / 4\,875 \approx 99{,}5$ %.
2. La règle prédit « en panne » pour les 4 875 points où la colonne manque. Rappel : $4\,853 / 4\,906 \approx 98{,}9$ % ; précision : $4\,853 / 4\,875 \approx 99{,}5$ %. Une règle d'une ligne fait presque aussi bien qu'un oracle.
3. L'enquêteur ne posait la question du paiement que si le point donnait de l'eau : la présence de la réponse **résulte** de l'état du point, constaté pendant la visite. Imputer par la modalité la plus fréquente (« No payment ») ne supprime pas la fuite si l'on ajoute un indicateur de manquant, et même sans indicateur, la colonne reste inconnue avant la visite. La seule correction est d'écarter la colonne.

## Exercice 2 — Le dépistage colonne par colonne (à compléter)

1. Complétez le code pour calculer, sur l'inventaire de 2016, la ROC-AUC de validation croisée d'un gradient boosting qui n'utilise qu'**une seule** colonne à la fois.

```python
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict

brut = pd.read_csv("wpdx_enhanced.csv", skiprows=[1], low_memory=False)
points = brut[(brut["dataset_title"] == "Ministry of Water Resources_Sierra Leone_2016")
              & brut["status_id"].isin(["Yes", "No"])].copy()
y = (points["status_id"] == "No").astype(int)
cv = StratifiedKFold(5, shuffle=True, random_state=0)

colonnes = ["pay_clean", "subjective_quality", "would_gain_access", "rehab_priority",
            "management_clean", "installer", "install_year", "local_population"]
for colonne in colonnes:
    X = points[[colonne]].copy()
    if X[colonne].dtype == object:
        X[colonne] = X[colonne].astype(...)
    modele = HistGradientBoostingClassifier(categorical_features="from_dtype", max_iter=100, random_state=0)
    proba = cross_val_predict(modele, X, y, cv=cv, method=...)[:, 1]
    print(f"{colonne:20s} {roc_auc_score(y, proba):.3f}  manquants : {X[colonne].isna().mean():.0%}")
```

2. Quelles colonnes dépassent 0,8 ? Lesquelles restent sous 0,65 ?
3. Une colonne qui obtient 0,60 seule peut-elle quand même être une fuite ? Et une colonne à 0,95 peut-elle être légitime ?

### Correction

1. `.astype("category")` et `method="predict_proba"`.
2. Au-dessus de 0,8 : `pay_clean` (0,993), `would_gain_access` (0,988), `subjective_quality` (0,951), `rehab_priority` (0,821). Sous 0,65 : `installer` (0,607), `management_clean` (0,596), `local_population` (0,555), `install_year` (0,550).
3. Oui dans les deux cas : le score seul ne tranche pas. Une fuite faible reste une fuite (les notes « Always water / Seasonal / Dry » n'obtiennent que 0,615, mais sont notées pendant la visite). Inversement, une variable connue à l'avance peut prédire très bien (dans un autre problème, l'âge d'une machine peut prédire fortement sa panne). Le dépistage désigne les colonnes à examiner ; c'est la question « est-ce connu au moment de la prédiction ? » qui décide.

## Exercice 3 — Faut-il joindre le fichier d'analyse administrative ? (libre)

Téléchargez aussi le fichier `adm_analysis.csv` du même jeu HDX (une ligne par chefferie). Chargez-le en sautant la ligne d'étiquettes HXL.

1. Combien de lignes compte-t-il ? Combien sont des copies exactes d'autres lignes ?
2. Joignez-le aux points de 2016 par le district et la chefferie (`NAME_2`, `NAME_3` contre `clean_adm2`, `clean_adm3`). Combien de lignes obtenez-vous ?
3. Calculez, par chefferie, la part de points en panne d'après ce fichier, et sa ROC-AUC pour prédire la panne de chaque point. Concluez.

### Correction

```python
adm = pd.read_csv("adm_analysis.csv", skiprows=[1])
print(len(adm), adm.duplicated().sum())                                   # 478 306
jointure = points.merge(adm, left_on=["clean_adm2", "clean_adm3"], right_on=["NAME_2", "NAME_3"], how="left")
print(len(jointure))                                                      # 54042
part = adm["non_func_waterpoints"] / (adm["non_func_waterpoints"] + adm["func_waterpoints"])
```

1. 478 lignes, dont 306 copies exactes : il ne reste que 172 lignes distinctes.
2. 54 042 lignes au lieu de 18 014 : chaque point est triplé. Une jointure se vérifie **toujours** en comptant les lignes avant et après.
3. Après dédoublonnage, la part de points en panne de la chefferie obtient une ROC-AUC de 0,627 : c'est un encodage par la cible déguisé, calculé sans ajustement croisé, et sur une autre base (104 040 points qui fonctionnent, bien plus que notre fichier). On ne le joint pas au modèle. Le fichier reste utile pour décrire les chefferies (population, accès à l'eau) dans le rapport, en précisant sa provenance.
