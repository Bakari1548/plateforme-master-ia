# Cadrer un problème et choisir une métrique

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Pourquoi l'exactitude est-elle trompeuse quand une classe est rare (semaine 17) ?
2. Que mesurent la précision et le rappel, et pourquoi ne peut-on pas, en général, augmenter les deux à la fois (semaine 17) ?
3. Quelle est la différence entre l'aire sous la courbe ROC et l'aire sous la courbe précision-rappel (semaine 17) ?

## Objectifs du cours

- Passer d'une question vague à un **problème d'apprentissage** précis : la décision servie, l'unité, la cible, le moment de la prédiction, les informations disponibles.
- Choisir une **métrique** qui reflète la décision, et non l'habitude.
- Prévoir dès le départ une **évaluation qui imite l'usage réel** du modèle.
- Vérifier la **provenance** et la **licence** des données avant de s'en servir.

## Pourquoi c'est utile en IA

La plupart des projets d'apprentissage automatique échouent avant la première ligne de modèle : on prédit une cible mal définie, on optimise une métrique qui ne sert pas la décision, ou l'on évalue le modèle dans des conditions qui ne ressemblent pas à son usage. Un bon cadrage prend une heure et évite des semaines de travail inutile. Cette semaine et la suivante, vous menez un projet complet sur des données réelles ; ce premier cours en pose les fondations.

## Le projet : des points d'eau en panne

En Afrique de l'Ouest comme ailleurs, une part importante des forages, puits et bornes-fontaines ne fonctionne pas à un moment donné : pompe cassée, source tarie, réseau coupé. Les services de l'hydraulique et les ONG doivent décider **quels points visiter en priorité** pour les réparer, avec un budget limité.

Le **Water Point Data Exchange** (WPdx) rassemble et harmonise les inventaires de points d'eau produits par les gouvernements et les ONG. Nous utilisons ses données de la **Sierra Leone**, l'un des pays où elles sont les plus complètes : l'inventaire national réalisé en 2016 par le ministère des Ressources en eau, complété par des relevés d'ONG.

- **Source** : Water Point Data Exchange, jeu « Water Point Data Exchange (SLE) », fichier `wpdx_enhanced.csv`, publié sur la plateforme HDX (data.humdata.org) du Bureau de la coordination des affaires humanitaires des Nations unies.
- **Licence** : Creative Commons Attribution – Partage dans les mêmes conditions (CC BY-SA). On peut copier, transformer et publier ces données et nos résultats, à condition de **citer la source** et de publier les données dérivées **sous la même licence**.
- **Téléchargement** : libre, sans compte. Le fichier est mis à jour régulièrement ; la version utilisée dans ces cours compte 29 614 points d'eau (après la ligne d'en-tête), et son empreinte SHA-256 commence par `7473d5b1ae62`. L'inventaire de 2016, sur lequel porte le projet, ne change plus.

Pourquoi la Sierra Leone et pas le Sénégal ? Les grandes enquêtes sénégalaises (EDS, EHCVM) sont gratuites, mais leurs conditions interdisent de les redistribuer ; nous avons choisi un jeu réel, ouest-africain et réellement ouvert. Pour un projet entièrement sénégalais, une variante sur les **prix alimentaires du Sénégal** (Programme alimentaire mondial, licence CC BY-IGO) est proposée dans le TP.

> Une habitude à prendre : avant toute analyse, notez la provenance, la licence, la date de téléchargement et l'empreinte du fichier (semaine 21). Une section « Provenance et licence » fera partie de votre rapport final.

## De la question au problème

« Utiliser l'IA pour l'eau en Sierra Leone » n'est pas un problème d'apprentissage. Il faut répondre à six questions.

1. **Quelle décision ?** Un service dispose d'équipes pour visiter **20 % des points d'eau** d'une zone ce mois-ci. Lesquels visiter pour trouver le plus de points en panne ?
2. **Quelle unité ?** Le point d'eau : une ligne du fichier.
3. **Quelle cible ?** La colonne `status_id` dit si de l'eau était disponible le jour du relevé (`Yes`, `No` ou `Unknown`). On prédit `en_panne = 1` si `status_id` vaut `No`. Les statuts `Unknown` ne peuvent servir ni à apprendre ni à évaluer : on les écarte (6 183 points, dont 6 017 viennent d'un seul relevé, celui des écoles en 2019, où le statut n'a jamais été noté).
4. **À quel moment prédit-on ?** **Avant** la visite. On ne peut donc utiliser que ce que l'inventaire connaît déjà : la position, le type de point, la technologie, le gestionnaire, l'année d'installation, la population alentour. Tout ce qui est noté **pendant** la visite (la qualité de l'eau, le paiement) est exclu. Le cours 2 montre que c'est ici que se cachent les pièges.
5. **Sur quelles données ?** L'inventaire national de 2016 : 18 014 points dont le statut est connu, relevés par la même méthode. Les autres relevés (ONG, autres années) serviront à tester le modèle hors de ses conditions d'apprentissage.
6. **Qu'est-ce qu'un succès ?** Trouver nettement plus de points en panne qu'en visitant au hasard, avec le même nombre de visites.

Dans l'inventaire de 2016, **4 906 points sur 18 014 sont en panne, soit 27,2 %**.

> **À vous (1).** Le fichier contient aussi une colonne `status_clean`, plus détaillée (« Functional », « Non-Functional », « Functional, not in use »…). Parmi les points notés `status_id = Yes`, 4 158 sont classés « Non-Functional » dans `status_clean`. Que vous dit cette incohérence sur le choix de la cible ?

## Choisir une métrique

**L'exactitude ne convient pas.** Un modèle qui répond toujours « fonctionne » a raison pour 72,8 % des points, et ne trouve aucun point en panne.

**La décision fixe la métrique.** On visite les 20 % de points que le modèle juge les plus à risque. Deux grandeurs comptent alors :

- le **rappel à 20 %** : la part des points en panne trouvés parmi tous les points en panne ;
- la **précision à 20 %** : la part de visites utiles, c'est-à-dire de points visités qui sont réellement en panne.

En visitant au hasard, on trouve 20 % des pannes, et 27,2 % des visites sont utiles. Un modèle utile doit faire nettement mieux. Ces deux nombres parlent aux décideurs : « avec le même budget, on répare tant de points de plus ».

**Pour comparer des modèles, une métrique globale.** Le budget peut changer (10 %, 30 %). L'**aire sous la courbe précision-rappel** (PR-AUC, `average_precision_score`) résume la qualité du classement à tous les seuils. Elle convient mieux que l'aire sous la courbe ROC quand la classe d'intérêt est minoritaire : un modèle au hasard a une PR-AUC égale à la proportion de positifs (ici 0,272), alors que son ROC-AUC vaut 0,5 quelle que soit cette proportion. On rapportera les deux, avec la PR-AUC comme métrique principale.

**Et la calibration ?** Si le service veut aussi estimer le **nombre** de points en panne dans une zone, les probabilités prédites doivent être justes en moyenne, pas seulement bien classées : un modèle est **calibré** si, parmi les points auxquels il donne 30 % de risque, environ 30 % sont réellement en panne. Ce n'est pas notre décision principale : on la vérifiera au passage.

La **courbe de gain** rend cette métrique visible : on classe les points du plus au moins risqué, et l'on trace la part des pannes trouvées en fonction de la part des points visités. Le hasard suit la diagonale ; plus la courbe d'un modèle s'en écarte vers le haut, plus il est utile. Le cours 3 construira ces modèles ; en voici déjà le résultat pour une régression logistique, évaluée par chefferie.

![Courbe de gain : part des pannes trouvées en fonction de la part des points visités, du plus au moins risqué, sur l'inventaire de 2016. La diagonale du hasard va de 0 à 1. La courbe du taux du district est un peu au-dessus. La courbe de la régression logistique est nettement au-dessus : en visitant 20 % des points, elle trouve 32 % des pannes.](images/gain-visites.svg 'En visitant les 20 % de points jugés les plus à risque, une régression logistique trouve environ un tiers des pannes, contre 20 % au hasard.')

> **À vous (2).** Une zone compte 1 000 points d'eau, dont 272 en panne. On en visite 200. Un modèle place 110 points en panne parmi ces 200. Calculez le rappel et la précision à 20 %, et comparez au hasard.

## Une évaluation qui imite l'usage

La question la plus importante du cadrage est souvent oubliée : **sur quels points le modèle servira-t-il ?**

- S'il doit classer des points **de l'inventaire de 2016** dont on n'a pas encore vérifié le statut, dans des zones déjà couvertes, une validation croisée **aléatoire** imite cet usage.
- S'il doit servir dans une **chefferie** (le niveau administratif sous le district) que les données d'apprentissage ne couvrent pas, il faut une validation **par groupes** : tous les points d'une même chefferie dans le même pli (semaine 15).
- S'il doit servir sur un **autre relevé** (une autre année, une autre organisation), il faut un **test externe** sur ce relevé.

Les points d'eau voisins se ressemblent : même nappe, même équipe d'entretien, même enquêteur. Une validation aléatoire place des voisins de part et d'autre de la frontière entraînement-test, et peut flatter le modèle. Le cours 3 mesurera l'écart. Pour ce projet, le scénario retenu est le second : le service veut prioriser les visites **dans de nouvelles chefferies**. La validation par chefferie sera la référence ; l'aléatoire et le test externe serviront de comparaison.

## La fiche de cadrage

Le cadrage tient en une page, à écrire avant toute modélisation et à mettre au début du rapport :

| Rubrique                | Projet des points d'eau                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| Décision                | Choisir les 20 % de points à visiter en priorité                                                |
| Unité                   | Un point d'eau                                                                                  |
| Cible                   | `en_panne = 1` si `status_id = No` ; statuts `Unknown` écartés                                  |
| Moment de la prédiction | Avant la visite : seulement les informations de l'inventaire                                    |
| Données                 | Inventaire national 2016 (18 014 points, 27,2 % en panne) ; autres relevés pour le test externe |
| Métriques               | PR-AUC (principale), rappel et précision à 20 %, ROC-AUC, calibration                           |
| Évaluation              | Validation croisée à 5 plis **par chefferie** ; comparaison aléatoire ; test externe            |
| Référence à battre      | Visites au hasard (rappel 20 %, précision 27,2 %) et règle simple par district (cours 3)        |
| Provenance et licence   | WPdx via HDX, CC BY-SA ; fichier `wpdx_enhanced.csv`, empreinte `7473d5b1ae62…`                 |
| Limites prévues         | Statut relevé un seul jour ; inventaire de 2016 ; pas de données sur l'entretien                |

## En Python

```python
import numpy as np
import pandas as pd

# la deuxième ligne du fichier contient des étiquettes HXL (#indicator+...), pas des données
brut = pd.read_csv("wpdx_enhanced.csv", skiprows=[1], low_memory=False)
print(brut.shape)                                          # (29614, 54)
print(brut["status_id"].value_counts())                    # Yes 17340, Unknown 6183, No 6091

connus = brut[brut["status_id"].isin(["Yes", "No"])].copy()
connus["en_panne"] = (connus["status_id"] == "No").astype(int)
points = connus[connus["dataset_title"] == "Ministry of Water Resources_Sierra Leone_2016"].copy()
print(len(points), points["en_panne"].sum(), round(points["en_panne"].mean(), 3))   # 18014 4906 0.272

def rappel_precision_budget(y, score, part=0.2):
    """Rappel et précision quand on visite la part `part` des points de plus haut score."""
    y = np.asarray(y)
    k = int(round(part * len(y)))
    visites = np.argsort(-np.asarray(score), kind="stable")[:k]
    trouves = y[visites].sum()
    return trouves / y.sum(), trouves / k
```

## À retenir

- Un problème d'apprentissage se cadre en six réponses : décision, unité, cible, moment de la prédiction, données, critère de succès.
- On n'utilise que l'information disponible au moment de la prédiction.
- La métrique découle de la décision : ici le rappel et la précision à budget fixé, résumés par la PR-AUC ; l'exactitude est trompeuse quand la classe d'intérêt est rare.
- Le schéma d'évaluation doit imiter l'usage : aléatoire, par groupes ou test externe.
- Provenance et licence se vérifient avant toute analyse, et figurent dans le rapport.

## Réponses

**Questions de rappel.**

1. Parce qu'un modèle qui prédit toujours la classe majoritaire obtient une exactitude élevée sans rien détecter : avec 5 % de positifs, il a 95 % d'exactitude et un rappel nul.
2. La précision est la part de vrais positifs parmi les exemples prédits positifs ; le rappel, la part de positifs détectés. Abaisser le seuil de décision détecte plus de positifs (le rappel monte) mais ajoute des faux positifs (la précision baisse en général), et inversement.
3. La courbe ROC trace le taux de vrais positifs contre le taux de faux positifs ; son aire vaut 0,5 pour un modèle au hasard, quelle que soit la proportion de positifs. La courbe précision-rappel trace la précision contre le rappel ; son aire vaut la proportion de positifs pour un modèle au hasard, et elle réagit davantage aux erreurs sur la classe minoritaire.

**À vous (1).** Les deux colonnes ne racontent pas la même chose : `status_id` dit si l'eau était **disponible** ce jour-là, `status_clean` décrit l'**état** de l'installation selon d'autres règles de codage, parfois contradictoires. Il faut choisir une seule définition, la justifier dans le rapport, et s'y tenir. Nous prenons `status_id`, la plus directement liée à la décision (y a-t-il de l'eau pour la population ?). `status_clean` est notée lors de la même visite : elle ne peut pas non plus servir de variable explicative.

**À vous (2).** Rappel : $110 / 272 \approx 40{,}4$ %. Précision : $110 / 200 = 55$ %. Au hasard, on trouverait environ $0{,}2 \times 272 \approx 54$ pannes, soit un rappel de 20 % et une précision de 27,2 %. Le modèle double le nombre de pannes trouvées avec le même budget.
