Seuil : 70

## Question 1

Type : choix unique
Thème : Analyser les erreurs et interpréter
Difficulté : facile

Pourquoi analyser les erreurs d'un modèle par sous-groupes (districts, technologies…) plutôt que de se contenter du score global ?

- [ ] Parce que le score global est toujours faux.
- [x] Parce qu'un bon score global peut cacher des groupes où le modèle est inutile ou peu servi.
- [ ] Parce que cela augmente la PR-AUC.
- [ ] Parce que la validation croisée l'exige.

### Explication

Dans le projet, la ROC-AUC du modèle va de 0,51 à Kailahun (le hasard) à 0,70 à Bo, et la part des points visités de 4 % à près de 50 % selon le district. Le score global ne montre rien de cela.

## Question 2

Type : numérique
Thème : Analyser les erreurs et interpréter
Difficulté : facile
Réponse : 3349
Tolérance : 0

Sur 4 906 points en panne, le modèle en place 1 557 parmi les points visités. Combien de pannes manque-t-il ?

### Explication

$4\,906 - 1\,557 = 3\,349$ pannes manquées, soit plus des deux tiers. Les décrire est souvent plus instructif que de décrire les réussites.

## Question 3

Type : vrai ou faux
Thème : Analyser les erreurs et interpréter
Difficulté : moyen
Réponse : faux

Si l'importance par permutation d'une variable est nulle sur des chefferies non vues, c'est que cette variable n'a aucun lien avec les pannes.

### Explication

La chefferie a une importance nulle parce que, dans une chefferie nouvelle, sa modalité est inconnue du modèle : il ne peut rien en tirer. Cela ne dit pas que les pannes ne varient pas d'une chefferie à l'autre. L'importance par permutation mesure ce que la variable apporte **au modèle** sur ces données, pas l'existence d'un lien.

## Question 4

Type : numérique
Thème : Analyser les erreurs et interpréter
Difficulté : moyen
Réponse : 4,4
Tolérance : 0,1

Sur le jeu synthétique, l'eau améliorée réduit le retard de croissance de 3,6 points (effet vrai). La comparaison brute donne −16,0 points. Par combien la comparaison brute multiplie-t-elle l'effet vrai ? Donnez une décimale.

### Explication

$16{,}0 / 3{,}6 \approx 4{,}4$. La richesse, facteur de confusion, augmente l'accès à l'eau et réduit le retard de croissance : la comparaison brute lui attribue une grande partie de l'écart.

## Question 5

Type : choix multiples
Thème : Analyser les erreurs et interpréter
Difficulté : moyen

Dans le jeu synthétique, quelles affirmations sont justes ?

- [x] Ajuster sur le milieu et la taille du ménage, sans la richesse, laisse l'estimation très biaisée.
- [x] Ajuster sur la richesse rapproche l'estimation de l'effet vrai.
- [ ] Ajuster sur la richesse garantit toujours l'effet causal exact, quelles que soient les données.
- [x] Si la richesse est mesurée avec erreur, l'ajustement ne corrige qu'une partie de la confusion.

### Explication

Sans la richesse, on obtient −13,9 points ; avec, −4,0, pour un effet vrai de −3,6. L'ajustement n'est juste que si tous les facteurs de confusion sont mesurés correctement : avec une richesse bruitée, l'estimation retombe vers −8,4.

## Question 6

Type : choix unique
Thème : Analyser les erreurs et interpréter
Difficulté : difficile

Visiter 20 % des points de chaque district, au lieu de 20 % des points du pays, fait passer les pannes trouvées de 34,4 % à 31,0 %. Comment présenter ce choix dans le rapport ?

- [ ] Recommander la règle nationale, puisqu'elle trouve plus de pannes.
- [ ] Recommander la règle par district, puisqu'elle est plus juste.
- [x] Présenter les deux règles, chiffres à l'appui, comme un arbitrage entre efficacité et équité qui revient aux décideurs.
- [ ] Ne pas en parler : c'est une question politique, pas technique.

### Explication

Le choix dépend de valeurs (faut-il servir tous les districts ?) que l'analyste ne peut pas trancher seul. Son rôle est de rendre l'arbitrage visible et chiffré : 3,4 points de pannes trouvées en moins, contre aucun district sous 21,7 %.

## Question 7

Type : choix unique
Thème : Rédiger un rapport technique
Difficulté : facile

Dans quel ordre un rapport technique doit-il présenter ses parties ?

- [ ] Données, méthode, résultats, puis conclusion à la fin.
- [x] Résumé pour décideur d'abord, puis question, données, méthode, résultats, limites, recommandations, annexes.
- [ ] Annexes d'abord, pour que le lecteur puisse tout vérifier.
- [ ] L'ordre chronologique du travail.

### Explication

La pyramide inversée : du plus lu au plus détaillé. Le décideur s'arrête après le résumé, le technicien lit la méthode et les résultats, et les annexes servent à reproduire.

## Question 8

Type : choix multiples
Thème : Rédiger un rapport technique
Difficulté : moyen

Que doit contenir le résumé pour décideur ?

- [x] La question et la décision à éclairer.
- [x] Le gain comparé à une référence, dans des mots compréhensibles sans formation.
- [ ] Le nom des algorithmes et leurs hyperparamètres.
- [x] La principale limite et une recommandation.

### Explication

Le résumé dit la question, le gain (par exemple « 1,7 fois plus de pannes pour le même nombre de visites »), les conditions de mesure, la limite principale et la décision à prendre. Les détails techniques vont dans la méthode.

## Question 9

Type : numérique
Thème : Rédiger un rapport technique
Difficulté : facile
Réponse : 1,7
Tolérance : 0,05

En visitant 20 % des points, le modèle trouve 34,4 % des pannes. Combien de fois plus de pannes trouve-t-il qu'une visite au hasard ? Donnez une décimale.

### Explication

Au hasard, on trouve en moyenne 20 % des pannes en visitant 20 % des points : $34{,}4 / 20 \approx 1{,}7$.

## Question 10

Type : vrai ou faux
Thème : Rédiger un rapport technique
Difficulté : moyen
Réponse : faux

« Le gradient boosting est meilleur que la logistique (0,432 contre 0,421) » est une phrase acceptable dans un rapport, puisque les deux chiffres sont exacts.

### Explication

L'écart (0,011 en moyenne) est plus petit que la variation d'un pli à l'autre, et les différences appariées changent de signe. La phrase juste : « les deux modèles font jeu égal ». Un chiffre exact peut soutenir une conclusion fausse.

## Question 11

Type : choix unique
Thème : Rédiger un rapport technique
Difficulté : moyen

Les données WPdx sont sous licence CC BY-SA. Que faut-il faire pour publier un fichier dérivé ?

- [ ] Rien : les données ouvertes sont libres de droits.
- [ ] Demander une autorisation écrite au ministère.
- [x] Citer la source, signaler les modifications et publier le fichier dérivé sous la même licence.
- [ ] Le publier sous la licence de son choix, à condition de citer la source.

### Explication

« BY » impose l'attribution, « SA » (partage dans les mêmes conditions) impose la même licence pour les œuvres dérivées. Souvent, le plus simple est de publier le script de préparation plutôt que le fichier.

## Question 12

Type : choix unique
Thème : Rédiger un rapport technique
Difficulté : difficile

Le ministère ne visite plus que les points aux scores les plus élevés, et le modèle est réentraîné chaque année sur les points visités. Quel risque le rapport doit-il signaler ?

- [ ] Le modèle va surapprendre les points visités, ce que la régularisation corrige.
- [x] Une boucle de rétroaction : les pannes des points à score faible ne seront plus observées, et le modèle ne saura plus les voir.
- [ ] La PR-AUC va augmenter mécaniquement.
- [ ] Aucun : le réentraînement suffit à maintenir le modèle à jour.

### Explication

Les décisions du modèle façonnent les données qui l'entraîneront. On garde une part de visites au hasard pour continuer à mesurer, et l'on suit les performances sur cet échantillon.

## Question 13

Type : choix unique
Thème : Préparer l’examen et la présentation
Difficulté : facile

Combien de questions faut-il réussir, au minimum, pour valider l'examen du bloc 2 (24 questions, seuil de 70 %) ?

- [ ] 15
- [ ] 16
- [x] 17
- [ ] 18

### Explication

$0{,}7 \times 24 = 16{,}8$ : il faut au moins 17 bonnes réponses.

## Question 14

Type : vrai ou faux
Thème : Préparer l’examen et la présentation
Difficulté : facile
Réponse : vrai

Pendant les questions qui suivent la présentation du projet, répondre « je ne sais pas, mais voici comment je le vérifierais » est une bonne réponse.

### Explication

Reconnaître une limite et proposer une méthode pour la lever montre qu'on maîtrise son projet. Inventer une réponse ne l'est jamais.

## Question 15

Type : choix multiples
Thème : Préparer l’examen et la présentation
Difficulté : moyen

Lesquelles de ces pratiques sont des erreurs classiques du bloc 2 ?

- [x] Standardiser toutes les données avant la validation croisée.
- [x] Interpréter les distances entre groupes d'une carte t-SNE.
- [ ] Choisir un schéma de validation qui imite l'usage prévu.
- [x] Juger un classifieur à l'exactitude sur des classes très déséquilibrées.

### Explication

Standardiser avant de découper fait fuir l'information du test ; les distances entre groupes d'une carte t-SNE ne sont pas fiables ; l'exactitude est trompeuse quand une classe est rare. Choisir le schéma de validation qui imite l'usage est, au contraire, la bonne pratique.
