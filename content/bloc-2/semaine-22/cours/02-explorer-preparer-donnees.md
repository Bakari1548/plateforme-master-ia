# Explorer et préparer les données

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une fuite de données ? Donnez deux exemples (semaines 15 et 21).
2. Pourquoi faut-il se demander **pourquoi** une valeur manque avant de l'imputer (semaine 21) ?
3. Quel encodage choisir pour une variable catégorielle de 150 modalités, avec un modèle linéaire, puis avec un gradient boosting (semaine 21) ?

## Objectifs du cours

- Explorer un jeu réel méthodiquement : structure, sources, cible, valeurs manquantes, cardinalités, anomalies.
- **Chasser les fuites** de cible, en particulier les colonnes remplies pendant la visite et les colonnes calculées à partir de la cible.
- Juger un fichier complémentaire avant de le joindre.
- Produire un jeu préparé, documenté et reproductible.

## Pourquoi c'est utile en IA

Sur des données réelles, l'exploration n'est pas une formalité avant « le vrai travail » : c'est là qu'on découvre ce que les données peuvent dire, et surtout ce qu'elles ne peuvent pas dire honnêtement. Ce cours en donne un exemple frappant : sur les points d'eau de la Sierra Leone, plusieurs colonnes permettent de prédire la panne presque parfaitement… parce qu'elles ont été remplies **en constatant** la panne. Un modèle construit sans cette vigilance afficherait des résultats spectaculaires et ne servirait à rien.

## La structure du fichier

Le fichier `wpdx_enhanced.csv` compte 29 614 points d'eau et 54 colonnes. Sa **deuxième ligne** n'est pas un point d'eau : elle contient des étiquettes HXL (`#indicator+water_avail+bool`…), un standard des données humanitaires qui décrit le rôle de chaque colonne. On la saute au chargement (`skiprows=[1]`) ; sinon, toutes les colonnes numériques deviennent du texte.

Les colonnes se rangent en cinq familles :

- **identification et relevé** : `wpdx_id`, `source`, `dataset_title`, `report_date`, `created_timestamp` ;
- **position** : `lat_deg`, `lon_deg`, `clean_adm1` à `clean_adm3` (région, district, chefferie), `is_urban`, distances aux routes et aux villes ;
- **description du point** : `water_source_clean` (puits protégé, réseau, forage…), `water_tech_clean` (pompe India Mark, borne-fontaine…), `management_clean`, `installer`, `install_year`, `pay_clean`, `subjective_quality`, `notes` ;
- **statut** : `status_id` (la cible), `status_clean` ;
- **indicateurs calculés par WPdx** : population alentour, priorité de réhabilitation, criticité, et des colonnes de prédiction (`prediction_yes_0y`…) entièrement vides dans cette version.

## La chasse aux fuites

Une méthode simple pour repérer les colonnes suspectes : entraîner, pour **chaque colonne seule**, un petit gradient boosting par validation croisée, et regarder l'aire sous la courbe ROC. Une colonne isolée qui prédit trop bien mérite une enquête. Sur l'inventaire de 2016 (18 014 points) :

| Colonne              | ROC-AUC seule | Manquants | Diagnostic                                          |
| -------------------- | ------------- | --------- | --------------------------------------------------- |
| `pay_clean`          | **0,993**     | 27 %      | fuite : renseignée seulement si le point fonctionne |
| `would_gain_access`  | **0,988**     | 73 %      | fuite : calcul WPdx réservé aux points en panne     |
| `subjective_quality` | **0,951**     | 33 %      | fuite : on ne goûte pas l'eau d'un point à sec      |
| `status_clean`       | **0,947**     | 0 %       | fuite : l'état noté pendant la même visite          |
| `rehab_priority`     | **0,821**     | 82 %      | fuite : priorité calculée pour les points en panne  |
| `clean_adm3`         | 0,630         | 0 %       | plausible : la chefferie                            |
| `lat_deg`            | 0,616         | 0 %       | plausible : la position                             |
| `notes` (début)      | 0,615         | 0 %       | fuite : « Always water », « Seasonal », « Dry »     |
| `installer`          | 0,607         | 2 %       | plausible                                           |
| `management_clean`   | 0,596         | 4 %       | plausible                                           |

Regardons le mécanisme de la première. Parmi les 13 139 points où `pay_clean` est renseignée, 53 seulement sont en panne ; parmi les 4 875 où elle manque, 4 853 sont en panne. L'enquêteur ne demandait comment l'eau est payée que si le point fonctionnait. La **valeur manquante** est ici la réponse : une fuite par les manquants, invisible si l'on ne regarde que les valeurs. De même, `would_gain_access` (la population qui gagnerait l'accès si l'on réparait le point) n'existe que pour les points en panne : 4 800 points en panne sur 4 906 l'ont, aucun point qui fonctionne.

Le texte des `notes` commence par « Always water », « Seasonal » ou « Dry » : une information sur la saisonnalité notée **pendant la visite**. Les points notés « Dry » sont en panne à 66 %. Ce n'est pas connu avant la visite : on l'écarte aussi.

La règle de tri découle du cadrage (cours 1) : **on garde ce que l'inventaire connaît avant la visite, on écarte ce qui est noté pendant ou calculé après.** Les indicateurs calculés par WPdx (`criticality`, `pressure`, `usage_cap`, `staleness`) ne prédisent pas fortement la cible, mais leur calcul n'est pas assez documenté pour savoir s'il utilise le statut : par prudence, on les écarte aussi. La date du relevé (`report_date`) est celle de la visite qu'on cherche à anticiper : elle reflète surtout l'ordre de passage des équipes, on l'écarte.

> **À vous (1).** Un modèle entraîné avec toutes les colonnes obtient une ROC-AUC de 1,00 en validation croisée. Rédigez les deux phrases que vous écririez dans le rapport pour expliquer pourquoi ce résultat est sans valeur.

## Les valeurs manquantes et les anomalies

Parmi les colonnes retenues :

- `local_population` et `assigned_population` manquent pour 33 % des points. La part de pannes vaut 28,9 % quand elles manquent, 26,4 % sinon : un écart modeste, mais un indicateur de manquant ne coûte rien ;
- `water_tech_clean` (3,2 %), `management_clean` (3,6 %) et `installer` (2,2 %) manquent un peu : on traite l'absence comme une modalité à part ;
- `install_year` est toujours renseignée, mais 49 points auraient été installés avant 1950 (jusqu'en 1930) et 6 **après** le relevé de 2016 : des erreurs de saisie probables. On les remplace par une valeur manquante plutôt que de les corriger au hasard.

## Ce que l'exploration montre

La part de points en panne varie nettement :

- selon le **district** : de 16,4 % à Tonkolili à 41,8 % à Kambia ;
- selon le **gestionnaire** : 16,5 % pour les opérateurs privés, 25,6 % en gestion communautaire, 34,9 % dans les écoles et 49,3 % sans gestionnaire ;
- selon la **technologie** : 17,2 % pour les pompes PB Mark II, 20,8 % pour les Kardia, 26,6 % pour les India Mark, 45,4 % pour les pompes à main de type non précisé ;
- selon l'**âge** du point : 21,5 % pour les points de deux ans ou moins, autour de 30 % au-delà de cinq ans.

Ces écarts sont des **associations** (semaine 21) : un point « sans gestionnaire » est plus souvent en panne, mais l'absence de gestionnaire peut être une conséquence de l'abandon autant qu'une cause. Pour notre décision (où chercher les pannes), une association suffit ; pour décider d'une politique (créer des comités de gestion), il faudrait bien plus.

Les **cardinalités** guident l'encodage : 14 districts, 151 chefferies, 43 installateurs, 18 technologies. Pour la régression logistique, un one-hot qui regroupe les modalités rares (`min_frequency=20`) ; pour le gradient boosting, les catégories natives.

![Quatre graphiques en barres horizontales de la part de points d'eau en panne dans l'inventaire de 2016. Par district, de 16 % à Tonkolili à 42 % à Kambia. Par gestionnaire, de 16 % pour les opérateurs privés à 49 % sans gestionnaire. Par technologie, de 17 % pour les pompes PB Mark II à 45 % pour les pompes à main non précisées. Par âge du point, de 22 % pour les points récents à environ 30 % au-delà de cinq ans. Une ligne verticale marque la moyenne de 27 %.](images/pannes-exploration.svg 'La part de points en panne varie selon le district, le gestionnaire, la technologie et l’âge : autant de pistes pour le modèle, et d’associations à ne pas lire comme des causes.')

## Le fichier d'analyse administrative

WPdx publie aussi un fichier `adm_analysis.csv` : une ligne par chefferie, avec sa population (totale, urbaine, rurale), le nombre de points qui fonctionnent, en panne ou de statut inconnu, et des scores d'accès à l'eau. Faut-il le joindre ? Trois constats répondent non :

1. **Des doublons** : il compte 478 lignes, dont 306 sont des copies exactes d'autres lignes ; chaque chefferie y apparaît en général trois fois. Une jointure naïve triplerait les points d'eau.
2. **Une fuite** : les nombres de points en panne par chefferie sont calculés à partir des statuts, c'est-à-dire de la cible. Les joindre revient à faire un encodage par la cible sans ajustement croisé (semaine 21). Sur l'inventaire de 2016, la part de points en panne de la chefferie prédit seule la panne avec une ROC-AUC de 0,627.
3. **Une autre base** : ces comptes totalisent 104 040 points qui fonctionnent, bien plus que notre fichier entier. Ils viennent d'une base plus large, avec d'autres règles : on ne peut pas les relier proprement à nos points.

Seules les populations des chefferies, après dédoublonnage, seraient utilisables ; nous avons déjà la population autour de chaque point. Le fichier sert surtout à **décrire** les chefferies dans le rapport, pas à nourrir le modèle.

## Le jeu préparé

On écrit la préparation dans un script, jamais à la main (semaine 21), et l'on enregistre le résultat avec sa description :

```python
import numpy as np
import pandas as pd

brut = pd.read_csv("wpdx_enhanced.csv", skiprows=[1], low_memory=False)
points = brut[(brut["dataset_title"] == "Ministry of Water Resources_Sierra Leone_2016")
              & brut["status_id"].isin(["Yes", "No"])].copy()
points["en_panne"] = (points["status_id"] == "No").astype(int)

# années d'installation impossibles : avant 1950 ou après le relevé de 2016
points.loc[(points["install_year"] < 1950) | (points["install_year"] > 2016), "install_year"] = np.nan

numeriques = ["lat_deg", "lon_deg", "install_year", "local_population", "assigned_population",
              "distance_to_primary", "distance_to_secondary", "distance_to_tertiary",
              "distance_to_city", "distance_to_town"]
categorielles = ["water_source_clean", "water_tech_clean", "management_clean", "installer",
                 "clean_adm1", "clean_adm2", "clean_adm3", "is_urban"]
prepare = points[["wpdx_id"] + numeriques + categorielles + ["en_panne"]]
prepare.to_csv("points_eau_2016.csv", index=False)
print(prepare.shape, round(prepare["en_panne"].mean(), 3))      # (18014, 20) 0.272
```

Écartées : les colonnes de fuite (`pay_clean`, `subjective_quality`, `status_clean`, `notes`, `would_gain_access`, `rehab_priority`), les indicateurs WPdx (`criticality`, `pressure`, `usage_cap`, `staleness`, `days_since_report`), les colonnes vides ou presque (prédictions, coliformes, réhabilitation), les identifiants de relevé (constants ici) et la date du relevé. Le jeu préparé est publié sous la même licence CC BY-SA, avec la mention de la source.

> **À vous (2).** Un collègue propose d'ajouter la variable « nombre de points en panne dans un rayon de 1 km », calculée sur tout l'inventaire. Est-ce une bonne idée ?

## À retenir

- Explorez par familles de colonnes, et demandez pour chacune : est-elle connue **avant** la prédiction ?
- Une colonne seule qui prédit trop bien est suspecte ; une fuite peut se cacher dans les valeurs manquantes.
- Écartez ce qui est noté pendant la visite, calculé à partir de la cible, ou trop peu documenté pour le savoir.
- Vérifiez un fichier complémentaire avant de le joindre : doublons, fuite, base différente.
- Écrivez la préparation dans un script et documentez chaque colonne écartée.

## Réponses

**Questions de rappel.**

1. C'est l'utilisation, pendant l'apprentissage ou l'évaluation, d'une information qui ne sera pas disponible au moment de la prédiction. Exemples : standardiser ou encoder par la cible sur toutes les données avant de les découper ; utiliser une variable mise à jour après l'événement à prédire (le nombre de relances envoyées après un impayé).
2. Parce que l'absence peut être liée à la cible : si une valeur manque surtout pour certains exemples, le fait qu'elle manque est une information, qu'une imputation simple efface, ou une fuite s'il s'agit d'une information postérieure à la prédiction.
3. Avec un modèle linéaire, un one-hot (en regroupant les modalités rares) ou un encodage par la cible avec ajustement croisé (`TargetEncoder`) ; avec un gradient boosting, les catégories natives ou l'encodage par la cible.

**À vous (1).** Par exemple : « Ce score vient de colonnes renseignées pendant la visite qui constate la panne (mode de paiement, qualité de l'eau, état détaillé), ou calculées par WPdx pour les seuls points en panne. Avant une visite, ces informations n'existent pas : le modèle ne pourrait pas s'en servir, et son score réel serait bien plus bas. »

**À vous (2).** Non, sous cette forme : c'est encore la cible des voisins, connue seulement après leur visite. Si les voisins de l'année précédente ont déjà été visités, leur état **passé** peut être une variable légitime (l'information existe avant la visite), à condition de la calculer avec des données antérieures. Calculée sur l'inventaire même qu'on cherche à prédire, c'est une fuite, et en validation croisée, les voisins d'un point du test seraient souvent dans l'entraînement.
