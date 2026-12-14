## Exercice 1 — Rappel et précision à budget fixé (guidé)

Un modèle donne un score de risque à 10 points d'eau. Voici les scores, triés du plus élevé au plus faible, et l'état réel (1 = en panne) :

| Point | A    | B    | C    | D    | E    | F    | G    | H    | I    | J    |
| ----- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- |
| Score | 0,91 | 0,84 | 0,77 | 0,62 | 0,55 | 0,41 | 0,33 | 0,20 | 0,12 | 0,05 |
| Panne | 1    | 0    | 1    | 1    | 0    | 0    | 1    | 0    | 0    | 0    |

1. Quelle est la proportion de points en panne ? Quelle exactitude obtient un modèle qui prédit toujours « fonctionne » ?
2. On peut visiter 2 points, puis 4 points. Calculez dans chaque cas le rappel et la précision.
3. Quelle PR-AUC obtiendrait un classement au hasard ? Pourquoi est-ce la bonne référence ?

### Correction

1. 4 pannes sur 10, soit 40 %. Le modèle « toujours fonctionne » a une exactitude de 60 %, et un rappel nul.
2. Avec 2 visites (A, B) : 1 panne trouvée, rappel $1/4 = 25$ %, précision $1/2 = 50$ %. Avec 4 visites (A à D) : 3 pannes, rappel $3/4 = 75$ %, précision $3/4 = 75$ %. Au hasard, on attendrait un rappel égal à la part visitée (20 % puis 40 %) et une précision de 40 %.
3. Environ 0,4, la proportion de positifs : au hasard, la précision reste à ce niveau quel que soit le rappel. C'est la bonne référence parce qu'elle dépend de la rareté des pannes : une PR-AUC de 0,5 est excellente si 5 % des points sont en panne, médiocre s'il y en a 45 %. On compare donc toujours la PR-AUC à la proportion de positifs.

## Exercice 2 — Charger et cadrer les données (à compléter)

Téléchargez le fichier `wpdx_enhanced.csv` du jeu « Water Point Data Exchange (SLE) » sur HDX.

1. Complétez le code pour charger le fichier, garder les statuts connus et calculer, pour chaque relevé (`dataset_title`), le nombre de points et la part en panne.

```python
import pandas as pd

brut = pd.read_csv("wpdx_enhanced.csv", skiprows=[...], low_memory=False)
connus = brut[brut["status_id"].isin([..., ...])].copy()
connus["en_panne"] = (connus["status_id"] == ...).astype(int)
resume = connus.groupby("dataset_title")["en_panne"].agg(["size", "mean"]).sort_values("size", ascending=False)
print(resume.head(6).round(3))
```

2. Combien de points ont un statut `Unknown`, et de quels relevés viennent-ils ?
3. Pourquoi ne mélange-t-on pas tous les relevés pour apprendre et évaluer le modèle ?

### Correction

1. `skiprows=[1]`, `["Yes", "No"]` et `"No"`. Les six plus gros relevés :

| Relevé                                | Points | Part en panne |
| ------------------------------------- | ------ | ------------- |
| Ministère des Ressources en eau, 2016 | 18 014 | 0,272         |
| Water4, 2021-2022                     | 2 354  | 0,000         |
| Inter Aide, Bombali, 2020             | 1 533  | 0,273         |
| GOAL, Kenema, 2010                    | 952    | 0,791         |
| UNICEF, 2018                          | 249    | 0,000         |
| Réingestion WPdx                      | 121    | 0,099         |

2. 6 183 points : 6 017 du relevé des écoles du ministère de l'Éducation (2019), où aucun statut n'a été noté, 128 du relevé GOAL de 2010 et 38 du relevé Water4.
3. Les relevés n'ont ni les mêmes méthodes ni les mêmes populations de points : Water4 et UNICEF ne signalent aucune panne (sans doute des points récents ou suivis par leur propre programme), GOAL en signale 79 %. Mélangés, le modèle apprendrait surtout à reconnaître **le relevé** (par sa zone, sa date, ses codages), pas l'état du point. On apprend sur un relevé homogène (2016) et l'on teste les autres à part.

## Exercice 3 — Cadrer la variante sénégalaise (libre)

Le Programme alimentaire mondial publie sur HDX les prix des denrées sur les marchés du Sénégal (« Senegal - Food Prices », licence CC BY-IGO). La version utilisée ici compte 55 959 relevés mensuels de prix de détail en FCFA, de janvier 2000 à octobre 2026, sur 67 marchés de 14 régions et 30 produits (mil, riz importé, maïs, sorgho, niébé, arachide…).

Rédigez la fiche de cadrage d'un projet de **prévision du prix du mil sur chaque marché, un mois à l'avance**, pour aider une organisation à anticiper les hausses.

### Correction

Une fiche possible :

- **Décision** : déclencher une alerte ou préparer un appui quand une hausse du prix du mil est prévue sur un marché.
- **Unité** : un couple (marché, mois).
- **Cible** : le prix du mil (FCFA par kg) du mois suivant, ou son logarithme ; une variante en classification : « hausse de plus de 10 % ».
- **Moment de la prédiction** : la fin du mois $t$ ; on n'utilise que les prix connus jusqu'au mois $t$ (prix passés du mil, des autres céréales, du même marché et des marchés voisins), le mois de l'année, la région.
- **Données** : les relevés du mil ; attention, avant 2007, il n'y a que quelques dizaines de relevés par an.
- **Métriques** : l'erreur absolue moyenne en FCFA, ou en pourcentage (MAPE), plus parlante d'un produit à l'autre ; pour la variante en classification, le rappel des hausses.
- **Évaluation** : une validation **temporelle** (apprendre jusqu'à une date, tester après, puis avancer), jamais un découpage aléatoire, qui laisserait le modèle « voir l'avenir ».
- **Référence à battre** : prévoir que le prix du mois prochain est celui de ce mois (la prévision « naïve »), puis le prix du même mois l'année précédente, ajusté.
- **Provenance et licence** : PAM via HDX, CC BY-IGO, avec la date de téléchargement et l'empreinte du fichier.
- **Limites** : des marchés relevés irrégulièrement, des chocs (crise de 2008, pandémie) difficiles à prévoir.
