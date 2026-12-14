## Exercice 1 — Lire une analyse d'erreurs par groupe (guidé)

Un modèle classe 1 000 points d'eau répartis dans deux districts ; on visite les 200 points aux scores les plus élevés.

| District | Points | Pannes | Points visités | Pannes trouvées |
| -------- | ------ | ------ | -------------- | --------------- |
| Nord     | 400    | 160    | 150            | 90              |
| Sud      | 600    | 120    | 50             | 15              |

1. Calculez, pour l'ensemble, le rappel et la précision des visites.
2. Calculez-les pour chaque district. Quelle part des points de chaque district est visitée ?
3. On décide de visiter 20 % des points de chaque district (80 au Nord, 120 au Sud). On suppose qu'au Nord, les 80 meilleurs scores contiennent 55 pannes, et qu'au Sud, les 120 meilleurs en contiennent 33. Recalculez le rappel global et la précision. Commentez.

### Correction

1. Pannes : $160 + 120 = 280$ ; trouvées : $90 + 15 = 105$. Rappel $105/280 = 37{,}5$ %, précision $105/200 = 52{,}5$ %.
2. Nord : rappel $90/160 = 56{,}3$ %, précision $90/150 = 60$ %, part visitée $150/400 = 37{,}5$ %. Sud : rappel $15/120 = 12{,}5$ %, précision $15/50 = 30$ %, part visitée $50/600 = 8{,}3$ %.
3. Trouvées : $55 + 33 = 88$. Rappel global $88/280 = 31{,}4$ %, précision $88/200 = 44$ %. Le rappel au Nord tombe à $55/160 = 34{,}4$ %, celui du Sud monte à $33/120 = 27{,}5$ %. On trouve moins de pannes au total, mais les deux districts sont servis de façon comparable. C'est l'arbitrage entre efficacité et équité vu dans le cours, et c'est aux décideurs de trancher, chiffres en main.

## Exercice 2 — Analyser les pannes manquées (à compléter)

On reprend les prédictions hors pli du modèle final (régression logistique sans variables de position, validation par chefferie) dans un tableau `donnees` qui contient `en_panne`, `score` et les variables de l'inventaire.

1. Complétez le code pour marquer les 20 % de points visités, puis séparer les pannes trouvées et les pannes manquées.

```python
import numpy as np
import pandas as pd

k = int(round(0.2 * len(donnees)))
ordre = np.argsort(-donnees["score"].to_numpy(), kind="stable")
donnees["visite"] = False
donnees.iloc[ordre[:...], donnees.columns.get_loc("visite")] = True

trouvees = donnees[(donnees["en_panne"] == 1) & ...]
manquees = donnees[(donnees["en_panne"] == 1) & ...]
print(len(trouvees), len(manquees))
```

2. Comparez la répartition de `water_tech_clean` et de `management_clean` dans les deux groupes (`value_counts(normalize=True)`). Que remarquez-vous ?
3. Quelle information, absente de l'inventaire, aiderait le plus à trouver les pannes manquées ? Proposez-en deux.

### Correction

1. Les trous : `ordre[:k]`, puis `donnees["visite"]` et `~donnees["visite"]`. Avec le modèle du cours, on obtient 1 687 pannes trouvées et 3 219 manquées (34,4 % de rappel sur 4 906 pannes).

```python
donnees.iloc[ordre[:k], donnees.columns.get_loc("visite")] = True
trouvees = donnees[(donnees["en_panne"] == 1) & donnees["visite"]]
manquees = donnees[(donnees["en_panne"] == 1) & ~donnees["visite"]]
pd.concat([manquees["management_clean"].value_counts(normalize=True).rename("manquées"),
           trouvees["management_clean"].value_counts(normalize=True).rename("trouvées")], axis=1)
```

2. Les pannes manquées sont surtout des pompes ordinaires (India Mark, en gestion communautaire), les catégories les plus fréquentes ; les pannes trouvées tombent plus souvent dans des catégories à risque (pompes non précisées, points sans gestionnaire). Le modèle repère les profils atypiques, pas les pannes « ordinaires ».
3. Par exemple : la date de la dernière réparation ou du dernier entretien ; l'existence d'une caisse d'entretien ou d'un artisan réparateur proche ; la profondeur du forage ou la saisonnalité de la nappe ; le nombre d'utilisateurs par jour. Ces informations décrivent l'état et l'usage du point, que l'inventaire ignore.

## Exercice 3 — Retrouver un effet connu (libre)

Avec la fonction `generer()` du cours, qui produit un jeu **SYNTHÉTIQUE** de 6 000 ménages dont l'effet vrai de l'eau améliorée sur le retard de croissance vaut −3,6 points :

1. Estimez l'effet par comparaison brute, puis par régression logistique avec standardisation, d'abord sans la richesse, puis avec.
2. Calculez un intervalle de confiance bootstrap à 95 % de l'estimation ajustée (200 rééchantillonnages suffisent).
3. Modifiez `generer()` pour que la richesse soit mesurée avec erreur : remplacez, dans le tableau renvoyé, `richesse` par `richesse + bruit`, où `bruit` suit une loi normale d'écart-type 1. Refaites l'estimation ajustée. Que se passe-t-il, et pourquoi ?

### Correction

1. On trouve −16,0 points (brut), −13,9 (sans richesse) et −4,0 (avec richesse), pour un effet vrai de −3,6.

```python
from sklearn.linear_model import LogisticRegression

d = generer()
def effet(colonnes, d=d):
    m = LogisticRegression(C=1e6, max_iter=2000).fit(d[colonnes], d["retard_croissance"])
    z = d[colonnes]
    return (m.predict_proba(z.assign(eau_amelioree=1))[:, 1].mean()
            - m.predict_proba(z.assign(eau_amelioree=0))[:, 1].mean())

brut = d.groupby("eau_amelioree")["retard_croissance"].mean()
print(brut[1] - brut[0])
print(effet(["rural", "eau_amelioree", "taille_menage"]))
print(effet(["rural", "richesse", "eau_amelioree", "taille_menage"]))
```

`C=1e6` désactive presque la régularisation : on veut ici des coefficients non rétrécis.

2. On tire 200 échantillons avec remise (`d.sample(len(d), replace=True)`), on recalcule `effet` sur chacun, et l'on prend les centiles 2,5 et 97,5 : environ $[-6{,}7 ; -1{,}6]$ points.
3. Avec la graine `np.random.default_rng(5)` pour le bruit, l'estimation ajustée passe à environ −8,4 points : elle s'éloigne de −3,6 et se rapproche de l'estimation brute, car une richesse mesurée avec erreur n'ajuste qu'en partie la confusion (on parle de confusion résiduelle). C'est la situation ordinaire avec de vraies données : un facteur de confusion mal mesuré laisse un biais, que l'ajustement ne fait pas disparaître.
