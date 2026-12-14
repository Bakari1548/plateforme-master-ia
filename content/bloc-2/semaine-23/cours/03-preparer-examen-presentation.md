# Préparer l’examen et la présentation

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Citez, sans regarder vos notes, trois façons d'éviter qu'un modèle surapprenne.
2. Pourquoi l'exactitude est-elle une mauvaise métrique quand 5 % des exemples sont positifs (semaine 17) ?
3. Dans le projet, pourquoi la validation par chefferie a-t-elle remplacé la validation croisée aléatoire (semaine 22) ?

## Objectifs du cours

- Avoir une vue d'ensemble des neuf semaines du bloc 2 et de leurs liens.
- Connaître le déroulement de l'**examen du bloc** et de la **présentation du projet**.
- Organiser ses révisions : **se tester**, **espacer**, **mélanger**, comme pour le bloc 1.
- Préparer une présentation de dix minutes et la défendre **sans notes**.

## Pourquoi c'est utile en IA

Les blocs suivants (réseaux de neurones, modèles de langage, apprentissage par renforcement) réutilisent tout ce bloc : le découpage des données, la validation, les métriques, la régularisation, le réglage des hyperparamètres, l'interprétation. Un réseau de neurones mal évalué n'est pas meilleur qu'une régression logistique mal évaluée. Et présenter clairement un travail, puis répondre aux questions sans notes, est ce que demandent un entretien d'embauche, une soutenance ou une réunion avec un client.

## Le bloc en une page

Le bloc 2 tient en une idée : **un modèle ne vaut que par la façon honnête dont on l'évalue pour l'usage prévu**.

| Semaine | Thème                         | Ce qu'il faut savoir faire                                                                                                  |
| ------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 15      | Fondamentaux                  | types d'apprentissage ; sur- et sous-apprentissage ; biais-variance ; découpage, fuites ; validation croisée ; ERM, PAC, VC |
| 16      | Régression                    | moindres carrés ; régression polynomiale ; Ridge, Lasso, Elastic Net ; choisir la régularisation par validation croisée     |
| 17      | Classification et évaluation  | logistique, softmax ; matrice de confusion, précision, rappel, F1 ; ROC, AUC, PR-AUC, seuil ; données déséquilibrées        |
| 18      | Autres classifieurs           | k plus proches voisins ; bayésien naïf ; SVM et marge ; noyaux, RKHS, théorème du représentant                              |
| 19      | Arbres et ensembles           | arbres, impureté ; bagging et forêts ; boosting ; XGBoost et LightGBM, arrêt précoce                                        |
| 20      | Non supervisé                 | k-means, hiérarchique, DBSCAN ; mélanges gaussiens et EM ; ACP ; t-SNE et UMAP                                              |
| 21      | Préparation et interprétation | encodage et pipelines ; recherche d'hyperparamètres ; permutation, dépendance partielle, causalité ; reproductibilité       |
| 22-23   | Projet                        | cadrer, explorer, chasser les fuites ; références ; schéma d'évaluation de l'usage ; analyser les erreurs ; rapport         |

Un fil rouge relie tout : on **cadre** la décision (semaine 22), on **découpe** les données sans fuite (semaine 15), on choisit une **métrique** qui reflète la décision (semaine 17), on compare des modèles **régularisés** (semaines 16, 18, 19) dans un **pipeline** réglé par validation croisée (semaine 21), on **interprète** sans confondre association et cause (semaine 21), et on **rapporte** avec l'incertitude (semaine 23).

![Chaîne de sept étapes reliées par des flèches, avec la semaine de chacune : cadrer la décision (22), découper sans fuite (15), choisir la métrique (17), comparer des modèles régularisés (16, 18, 19), régler dans un pipeline (21), interpréter sans confondre association et cause (21), rapporter avec l'incertitude (23). Une étape annexe, explorer sans étiquettes (20), alimente le découpage.](images/fil-rouge-bloc2.svg 'Les semaines du bloc 2 forment une seule chaîne, de la décision au rapport.')

> **À vous (1).** Pour chaque semaine du tableau, écrivez de mémoire l'erreur la plus grave que vous pourriez commettre sans elle. Par exemple, sans la semaine 15 : évaluer le modèle sur les données d'entraînement.

## L'examen du bloc

L'examen du bloc 2 se passe sur la plateforme, comme celui du bloc 1 :

- **24 questions**, tirées au hasard dans une banque de 48, réparties par thème : 3 questions pour chacun des 8 thèmes du tableau (les semaines 22 et 23 forment le thème « Projet »).
- **60 minutes**, en une seule fois.
- **Seuil de réussite : 70 %**, soit au moins 17 bonnes réponses sur 24.
- En cas d'échec, vous pouvez le **repasser après 48 heures** ; la plateforme indique les **semaines à revoir**.
- Le **bloc 3 s'ouvre** quand l'examen du bloc 2 est réussi.

Les questions portent sur la compréhension, la lecture de résultats et de petits calculs (précision, rappel, nombre de paramètres, effet d'un hyperparamètre), sans code à écrire. Une calculatrice simple suffit.

## La présentation du projet

Le bloc 2 se valide aussi par le **projet corrigé** : le rapport (TP de cette semaine) et une présentation.

**Le format.** Dix minutes de présentation, puis dix minutes de questions. Enregistrez-vous (une vidéo d'écran avec votre voix suffit) ou présentez à un camarade, un mentor, un groupe d'étude. Pendant les questions, **pas de notes** : vous devez connaître votre projet.

**Le plan.** Six diapositives suffisent ; une idée par diapositive, avec un titre qui énonce le message :

1. **La décision** : qui décide quoi, avec quel budget ; pourquoi un modèle peut aider.
2. **Les données** : source, licence, taille, cible ; ce qui a été retiré, et pourquoi (les fuites).
3. **L'évaluation** : le schéma qui imite l'usage, la métrique, les références.
4. **Le résultat** : un tableau, avec les références et l'incertitude ; le gain en une phrase.
5. **Les erreurs et les limites** : où le modèle échoue ; la question d'équité.
6. **La recommandation** : que faire, à quelles conditions ; la suite.

**Le temps.** Comptez environ une minute et demie par diapositive. Répétez au moins deux fois à voix haute, chronomètre en main : la première répétition dure presque toujours le double du temps prévu.

## Les questions qu'on vous posera

Préparez une réponse de trente secondes à chacune ; elles reviennent dans presque toutes les soutenances de projet d'apprentissage automatique.

- « Pourquoi cette métrique et pas l'exactitude ? »
- « Comment savez-vous qu'il n'y a pas de fuite ? »
- « Pourquoi ce schéma de validation ? Qu'est-ce que la validation aléatoire aurait donné ? »
- « Votre modèle fait-il mieux qu'une règle simple ? De combien, et avec quelle incertitude ? »
- « Pourquoi ce modèle plutôt qu'un gradient boosting ? »
- « Que se passe-t-il si les données changent (autre année, autre région) ? »
- « Peut-on dire que la gestion communautaire cause des pannes ? »
- « Si vous aviez trois mois de plus, que feriez-vous ? »

Une bonne réponse commence par la réponse (« Parce que… »), donne un chiffre ou un fait, et reconnaît la limite s'il y en a une. « Je ne sais pas, mais voici comment je le vérifierais » est une excellente réponse ; inventer ne l'est jamais.

> **À vous (2).** Répondez à voix haute, en trente secondes et sans notes, à la deuxième question pour le projet des points d'eau.

## Réviser efficacement

Les méthodes du bloc 1 restent les bonnes : **se tester** (refaire les quiz et les « À vous » sans regarder le cours), **espacer** (plusieurs séances courtes), **mélanger** (les séries mélangées), **expliquer** à voix haute. Un plan sur une semaine :

| Jour | Activité                                                                                          | Durée  |
| ---- | ------------------------------------------------------------------------------------------------- | ------ |
| 1    | Refaire les quiz des semaines 15 à 18 sans notes ; noter les questions manquées                   | 1 h    |
| 2    | Refaire les quiz des semaines 19 à 22 ; noter les questions manquées                              | 1 h    |
| 3    | Retravailler les notions manquées : relire la section, refaire les « À vous »                     | 1 h 30 |
| 4    | Construire sa fiche de synthèse de mémoire, puis la compléter                                     | 1 h    |
| 5    | Faire l'examen blanc corrigé (cours suivant) en 3 heures, sans notes ; se corriger avec le barème | 3 h 30 |
| 6    | Répéter la présentation deux fois, chronométrée ; s'entraîner aux questions                       | 1 h 30 |
| 7    | Repos léger, puis l'examen                                                                        | 1 h    |

## La fiche de synthèse

Écrivez-la de mémoire d'abord, puis complétez-la. Par exemple :

- **les formules** : $\hat{\beta} = (X^\top X + \lambda I)^{-1}X^\top y$ (Ridge) ; $\sigma(z) = 1/(1 + e^{-z})$ ; précision $= \text{VP}/(\text{VP} + \text{FP})$, rappel $= \text{VP}/(\text{VP} + \text{FN})$, $F_1 = 2PR/(P + R)$ ; impureté de Gini $1 - \sum_k p_k^2$ ; noyau gaussien $\exp(-\gamma\|x - x'\|^2)$ ; part de variance d'une composante principale $\lambda_j / \sum_k \lambda_k$ ;
- **les effets des hyperparamètres** : $\lambda$ grand → plus de biais, moins de variance ; $k$ grand (k plus proches voisins) → frontière plus lisse ; $C$ grand (SVM) → marge plus étroite, moins de régularisation ; profondeur grande → arbre plus variable ; taux d'apprentissage petit (boosting) → plus d'arbres nécessaires ;
- **les procédures** : découper avant tout prétraitement ; tout mettre dans un pipeline ; régler par validation croisée, évaluer sur un test jamais touché ; choisir le schéma de validation qui imite l'usage.

## Les pièges classiques

- Évaluer sur les données d'entraînement, ou régler les hyperparamètres sur le test (semaine 15).
- Standardiser ou imputer **avant** de découper : la moyenne du test fuit dans l'entraînement (semaines 15 et 21).
- Oublier de standardiser avant Ridge, Lasso, un SVM ou les k plus proches voisins (semaines 16 et 18).
- Juger un classifieur à l'exactitude sur des classes déséquilibrées (semaine 17).
- Lire l'importance d'une forêt (impureté) comme une importance fiable : elle favorise les variables à nombreuses modalités ; préférer la permutation sur des données de test (semaines 19 et 21).
- Interpréter les distances entre groupes d'une carte t-SNE (semaine 20).
- Lire un coefficient ou une dépendance partielle comme un effet causal (semaine 21).
- Valider au hasard quand l'usage porte sur des groupes nouveaux (semaine 22).

## À retenir

- Le bloc 2 tient en une idée : un modèle ne vaut que par la façon honnête dont on l'évalue pour l'usage prévu.
- L'examen : 24 questions (3 par thème), 60 minutes, seuil de 70 %, nouvelle tentative après 48 heures ; sa réussite ouvre le bloc 3.
- Le projet se valide par le rapport et une présentation de dix minutes, suivie de questions sans notes.
- Six diapositives, une idée chacune, un titre-message ; répétez à voix haute, chronomètre en main.
- Préparez les questions classiques ; « je ne sais pas, voici comment je le vérifierais » vaut mieux qu'une invention.

## Réponses

**Questions de rappel.**

1. Par exemple : régulariser (Ridge, Lasso, $C$ d'un SVM), réduire la complexité (degré, profondeur d'un arbre, nombre de voisins plus grand), ajouter des données, moyenner des modèles (bagging, forêts), arrêter tôt (boosting).
2. Un modèle qui prédit toujours la classe négative atteint 95 % d'exactitude tout en ne trouvant aucun positif. Il faut une métrique qui regarde la classe rare : rappel, précision, F1, PR-AUC.
3. Parce que le modèle doit servir dans des chefferies nouvelles. La validation aléatoire mettait des points d'une même chefferie dans l'entraînement et le test ; elle récompensait la mémorisation des voisins et surestimait la performance (la forêt passait de 0,603 à 0,407 de PR-AUC).

**À vous (2).** Exemple : « Parce que je les ai cherchées systématiquement. J'ai testé chaque variable seule : quatre d'entre elles, comme le paiement de l'eau ou la qualité perçue, prédisaient la panne presque parfaitement, avec une ROC-AUC au-dessus de 0,94, parce qu'elles sont relevées en même temps que le statut et en dépendent. Je les ai retirées. Ensuite, toute la préparation est dans un pipeline ajusté à l'intérieur de chaque pli, et le test externe sur un relevé de 2020 donne des résultats du même ordre. Je ne peux pas exclure une fuite plus subtile, mais rien ne l'indique. »
