# Rédiger un rapport technique

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Pourquoi faut-il indiquer la licence et la provenance des données d'un projet (semaine 22) ?
2. Qu'est-ce qu'un intervalle de confiance bootstrap, et que dit-il de plus qu'une moyenne (semaine 12) ?
3. Quelles informations faut-il noter pour qu'une expérience soit reproductible (semaine 21) ?

## Objectifs du cours

- Construire un rapport technique dans un ordre qui sert le lecteur : la conclusion d'abord, les détails ensuite.
- Rédiger un **résumé pour décideur** court, chiffré et honnête.
- Présenter des résultats avec leur **incertitude** et leurs **limites**, sans les gonfler.
- Documenter les données et le modèle (fiche de données, fiche de modèle) et respecter la licence.

## Pourquoi c'est utile en IA

Un modèle que personne ne comprend n'est pas utilisé ; un modèle mal compris est mal utilisé. Le rapport est souvent le seul livrable que lisent les décideurs, et la seule trace qui reste quand l'équipe change. Dans les entreprises, les administrations comme dans la recherche, savoir écrire un rapport clair, qui dit ce que le modèle sait faire et ce qu'il ne sait pas faire, compte autant que savoir l'entraîner.

## Écrire pour plusieurs lecteurs

Un rapport technique a au moins trois lecteurs :

- **le décideur** (ici, la direction de l'hydraulique) lit une page, parfois une demi-page : il veut savoir s'il peut utiliser le modèle, ce qu'il y gagne et ce qu'il risque ;
- **le technicien** (un autre analyste, un relecteur) lit la méthode et les résultats : il veut pouvoir juger et refaire ;
- **vous dans six mois**, qui aurez oublié pourquoi telle variable a été retirée.

D'où la règle : **la conclusion d'abord**. Le rapport suit une pyramide inversée, du plus important au plus détaillé ; chaque lecteur s'arrête quand il en sait assez.

## Le plan type

![Schéma en pyramide inversée des sections d'un rapport technique, de la plus lue à la plus détaillée : résumé pour décideur ; question et contexte ; données, provenance et licence ; méthode ; résultats avec incertitude ; limites et risques ; recommandations ; annexes et reproductibilité. À droite, le lecteur visé par chaque section : décideur, technicien, vous dans six mois.](images/plan-rapport.svg 'Le rapport suit une pyramide inversée : chaque lecteur s’arrête quand il en sait assez.')

1. **Résumé pour décideur** (une demi-page) : la question, la réponse, le gain chiffré, la principale limite, la recommandation.
2. **Question et contexte** : la décision à éclairer, ce qui se fait aujourd'hui, ce qu'un modèle peut changer. C'est la fiche de cadrage de la semaine 22, rédigée.
3. **Données** : source, date, couverture, nombre de lignes, cible, variables retirées et pourquoi (les fuites), et la section **Provenance et licence**.
4. **Méthode** : le schéma d'évaluation et sa justification, les références, les modèles comparés, les métriques.
5. **Résultats** : un tableau principal et une ou deux figures, chaque chiffre avec son incertitude.
6. **Limites et risques** : ce que le modèle ne sait pas faire, où il échoue, ce qui pourrait mal tourner.
7. **Recommandations** : que faire, à quelles conditions, et ce qu'il faudrait pour aller plus loin.
8. **Annexes** : détails, tableaux complets, et tout ce qu'il faut pour reproduire (version des bibliothèques, graines, commande à lancer).

## Le résumé pour décideur

C'est la partie la plus lue et la plus difficile. Voici celle du projet des points d'eau :

> **Où envoyer les équipes de réparation ?** — Résumé
>
> En 2016, 27 % des 18 014 points d'eau inventoriés en Sierra Leone ne donnaient pas d'eau. Nous avons entraîné un modèle qui classe les points selon leur risque de panne, à partir de l'inventaire (type de source, technologie, gestionnaire, installateur, population, distances).
>
> **Résultat.** En visitant les 20 % de points jugés les plus à risque, on trouve 34 % des pannes, contre 20 % au hasard : 1,7 fois plus de pannes pour le même nombre de visites. Ce résultat est mesuré sur des chefferies que le modèle n'avait pas vues, comme lors d'un déploiement dans une nouvelle zone.
>
> **Limites.** Le modèle trouve surtout les pannes atypiques ; les pompes ordinaires qui tombent en panne lui échappent. Il ne fait pas mieux que le hasard dans le district de Kailahun. Il a été testé sur un relevé de 2020 dans le district de Bombali, où il reste utile ; ses performances sur un relevé plus ancien sont proches du hasard. Il indique où chercher les pannes, pas pourquoi elles surviennent.
>
> **Recommandation.** L'utiliser pour ordonner les visites dans les districts où il a été validé, en choisissant explicitement entre une répartition nationale (plus de pannes trouvées) et une répartition par district (plus équitable, 31 % des pannes trouvées). Collecter la date du dernier entretien pour améliorer le modèle.

Remarquez ce qu'il **contient** : la question, un chiffre de gain comparé à une référence et compréhensible sans formation (1,7 fois plus de pannes), les conditions de mesure, les limites principales, une décision à prendre. Et ce qu'il **ne contient pas** : le nom des algorithmes, la PR-AUC, le jargon.

> **À vous (1).** Le résumé dit « 1,7 fois plus de pannes ». D'où vient ce chiffre ?

## Présenter les résultats

**Des chiffres avec leur incertitude.** « PR-AUC 0,421 » ne dit pas si 0,409 est vraiment moins bien. Donnez l'écart entre les plis, ou un intervalle : moyenne et écart-type sur les cinq plis, ou intervalle bootstrap. Pour comparer deux modèles, donnez les **différences appariées** par pli (semaine 21) : si elles changent de signe, dites que les modèles font jeu égal.

**Toujours une référence.** Un chiffre seul ne veut rien dire. Le tableau principal met côte à côte le hasard, la règle simple, et les modèles :

| Modèle (validation par chefferie, moyenne des 5 plis) | PR-AUC | Pannes trouvées (20 % visités) |
| ----------------------------------------------------- | ------ | ------------------------------ |
| Hasard                                                | 0,282  | 20 %                           |
| Taux de panne du district                             | 0,324  | —                              |
| Régression logistique, toutes variables               | 0,409  | 33,7 %                         |
| Régression logistique, sans position                  | 0,421  | 34,1 %                         |
| Gradient boosting, sans position                      | 0,432  | 33,2 %                         |

**Des chiffres arrondis à ce qu'ils valent.** Trois décimales sur une PR-AUC qui varie de 0,03 d'un pli à l'autre font croire à une précision qui n'existe pas. Dans le résumé, « un tiers des pannes » vaut mieux que « 34,37 % ».

**Des figures qui disent une chose.** Chaque figure a un titre qui énonce le message (« La répartition nationale concentre les visites sur trois districts ») plutôt qu'un titre qui décrit les axes (« Part visitée par district »). Une figure qu'on ne cite pas dans le texte est à retirer.

**Les bons verbes.** Le modèle « associe », « classe », « prédit » ; il ne « montre » pas que la gestion communautaire « cause » des pannes. Relisez chaque phrase qui contient « parce que », « entraîne », « explique » ou « effet » : est-elle justifiée par un plan d'expérience, ou seulement par une corrélation ?

## Les limites, sans fausse modestie

Une bonne section de limites est **précise** et **utile** : elle dit où le modèle échoue, de combien, et ce que l'utilisateur doit faire en conséquence. Comparez :

- vague : « Le modèle a des limites et doit être utilisé avec prudence » ;
- précis : « À Kailahun, le modèle ne classe pas mieux que le hasard (ROC-AUC 0,51) : n'utilisez pas ses scores pour choisir les points de ce district ».

Les limites typiques d'un projet comme celui-ci :

- **les données** : un seul inventaire (2016), un statut observé un jour donné, des variables qui décrivent le point et non son état d'entretien ;
- **la validité** : le modèle est évalué sur des chefferies non vues, mais toujours en 2016 ; le temps qui passe peut le dégrader (test externe de 2010 et de 2020) ;
- **l'usage** : une prédiction n'est pas une explication ; une règle de répartition des visites pose une question d'équité ;
- **les risques** : que se passe-t-il si l'on ne visite plus jamais les points à score faible ? Les pannes de ces points ne seront plus relevées, et le modèle, réentraîné, n'apprendra plus à les voir. Prévoyez une part de visites au hasard (par exemple 10 %) pour continuer à mesurer.

## Documenter les données et le modèle

Deux documents courts, devenus des standards, accompagnent le rapport.

**La fiche de données** (_datasheet_) : qui a collecté les données, quand, comment, pour quoi ; ce qu'elles couvrent et ce qu'elles ne couvrent pas ; les traitements appliqués ; la licence.

**La fiche de modèle** (_model card_) : à quoi sert le modèle et à quoi il ne doit pas servir ; sur quelles données il a été entraîné et évalué ; ses performances globales **et par sous-groupe** ; ses limites et les précautions d'usage.

## Provenance et licence

Les données WPdx de la Sierra Leone sont publiées sous licence **CC BY-SA** (attribution, partage dans les mêmes conditions). Concrètement :

- **citer la source** : « Water Point Data Exchange (WPdx), jeu « Water Point Data Exchange (SLE) », Humanitarian Data Exchange, consulté le [date] ; données d'origine : ministère des Ressources en eau de Sierra Leone, inventaire 2016 » ;
- **signaler les modifications** : filtrage sur l'inventaire 2016, statuts inconnus retirés, années d'installation aberrantes remplacées par des valeurs manquantes ;
- **partager à l'identique** : si vous publiez un jeu de données dérivé (le fichier `points_eau_2016.csv`, par exemple), il doit être sous la même licence. Le plus simple : ne pas redistribuer les données, mais publier le script qui les prépare à partir du fichier officiel.

Le jeu de ménages du cours 1 est **SYNTHÉTIQUE** : le rapport doit le dire partout où il apparaît, et préciser qu'il est seulement **calibré** sur des ordres de grandeur publiés par l'ANSD (EDS-Continue 2023), sans aucune donnée individuelle d'enquête.

> **À vous (2).** Un collègue propose de mettre le fichier `points_eau_2016.csv` sur un dépôt public, « pour que les autres puissent reproduire ». Est-ce permis ? Que conseillez-vous ?

## La reproductibilité en annexe

Le dépôt du projet (`bloc-2/projet/`) contient :

- un `README.md` qui dit d'où télécharger les données, avec la date de consultation ;
- les scripts, dans l'ordre : `preparer.py`, `evaluer.py`, `analyser.py` ;
- un fichier d'environnement avec les versions (Python, scikit-learn, pandas) ;
- les graines fixées, et le résultat attendu de chaque script (les chiffres du rapport).

Test simple : un camarade qui clone le dépôt et télécharge le fichier HDX doit retrouver les chiffres du rapport en une commande.

## Relire avant de rendre

- Le résumé tient en une demi-page, et un non-spécialiste le comprend.
- Chaque chiffre a une référence de comparaison, et chaque comparaison son incertitude.
- Chaque figure a un titre-message et est citée dans le texte.
- Aucune phrase causale n'est justifiée par une simple corrélation.
- Les limites sont précises et disent quoi faire.
- La provenance, la licence et les modifications des données sont indiquées.
- Un camarade a refait les calculs à partir du dépôt.

## À retenir

- Un rapport sert d'abord le décideur : la conclusion en premier, les détails ensuite.
- Le résumé pour décideur dit la question, le gain comparé à une référence, les limites, la décision à prendre ; sans jargon.
- Chaque chiffre vient avec sa référence et son incertitude, arrondi à ce qu'il vaut.
- Les limites sont précises et utiles ; les risques d'usage (boucle de rétroaction, équité) sont nommés.
- Fiche de données, fiche de modèle, licence et reproductibilité font partie du livrable.

## Réponses

**Questions de rappel.**

1. Pour savoir si l'on a le droit de les utiliser, de les modifier et de les redistribuer, et pour permettre à d'autres de vérifier d'où viennent les chiffres. Un projet construit sur des données dont la licence interdit l'usage ne peut pas être publié.
2. On rééchantillonne les données avec remise, on recalcule la statistique sur chaque échantillon, et l'on prend les centiles 2,5 et 97,5 de ces valeurs. Il dit à quel point la statistique varierait avec d'autres données du même type.
3. Les données (source, version, date), le code, les versions des bibliothèques, les graines aléatoires, les paramètres, et les résultats obtenus.

**À vous (1).** Avec 20 % des points visités, le hasard trouve 20 % des pannes, et le modèle 34,4 % : $34{,}4 / 20 \approx 1{,}7$. Avec la précision, on obtient le même rapport : 46,8 % de visites utiles contre 27,2 % au hasard, soit $46{,}8 / 27{,}2 \approx 1{,}7$.

**À vous (2).** La licence CC BY-SA le permet, à condition de citer la source, de signaler les modifications, et de publier le fichier dérivé sous la même licence. Mais c'est rarement la meilleure solution : le fichier peut devenir périmé, et l'on multiplie les copies. Mieux vaut publier le script de préparation, avec le lien vers le fichier officiel et la date de consultation (et l'empreinte du fichier, par exemple son SHA-256, pour vérifier qu'on part du même).
