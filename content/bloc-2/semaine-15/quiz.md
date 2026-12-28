Seuil : 70

## Question 1

Type : choix unique
Thème : Les types d’apprentissage
Difficulté : facile

Prédire le nombre de minutes de retard d'un vol à partir de la météo et du trafic est un problème de :

- [ ] classification
- [x] régression
- [ ] partitionnement
- [ ] apprentissage par renforcement

### Explication

La cible est un nombre : c'est un apprentissage supervisé de régression.

## Question 2

Type : choix multiples
Thème : Les types d’apprentissage
Difficulté : moyen

Quelles tâches relèvent de l'apprentissage non supervisé ?

- [x] Regrouper des clients selon leurs habitudes d'achat, sans catégories prédéfinies.
- [ ] Prédire si un e-mail est un spam à partir d'e-mails étiquetés.
- [x] Réduire 100 variables à 3 composantes principales.
- [x] Repérer des transactions anormales sans exemples de fraude étiquetés.

### Explication

Le partitionnement, la réduction de dimension et la détection d'anomalies travaillent sur des entrées seules. Le filtrage de spams à partir d'exemples étiquetés est supervisé.

## Question 3

Type : vrai ou faux
Thème : Les types d’apprentissage
Difficulté : facile
Réponse : faux

Le nombre de voisins d'un classifieur des k plus proches voisins est un paramètre appris pendant l'appel à `fit`.

### Explication

C'est un hyperparamètre : on le choisit avant l'entraînement, par exemple par validation croisée.

## Question 4

Type : choix unique
Thème : Généralisation, sur- et sous-apprentissage
Difficulté : facile

Un modèle obtient 99 % de bonnes réponses sur l'entraînement et 72 % sur le test. Il :

- [ ] sous-apprend
- [x] surapprend
- [ ] généralise bien
- [ ] souffre d'une fuite de données

### Explication

Un écart important entre l'entraînement et le test est le symptôme du surapprentissage : le modèle a appris des particularités de ses exemples qui ne se retrouvent pas ailleurs.

## Question 5

Type : choix unique
Thème : Généralisation, sur- et sous-apprentissage
Difficulté : moyen

Quand on augmente le degré d'un polynôme ajusté par moindres carrés, l'erreur d'entraînement :

- [x] diminue toujours (ou reste égale)
- [ ] augmente toujours
- [ ] diminue puis augmente
- [ ] ne change pas

### Explication

Un polynôme de degré plus élevé contient tous ceux de degré plus faible : il peut toujours coller au moins aussi bien aux points d'entraînement. C'est l'erreur de test qui diminue puis remonte.

## Question 6

Type : choix unique
Thème : Le compromis biais-variance
Difficulté : moyen

Un modèle a un biais² de 0,04, une variance de 0,30, et l'erreur irréductible vaut 0,10. Que vaut son erreur de prédiction attendue ?

- [ ] 0,30
- [x] 0,44
- [ ] 0,34
- [ ] 0,20

### Explication

Erreur attendue = biais² + variance + erreur irréductible = 0,04 + 0,30 + 0,10 = 0,44. La variance domine.

## Question 7

Type : choix multiples
Thème : Le compromis biais-variance
Difficulté : moyen

Quelles actions réduisent en général la variance d'un modèle ?

- [x] Ajouter des données d'entraînement.
- [x] Moyenner les prédictions de plusieurs modèles.
- [ ] Augmenter la profondeur d'un arbre de décision.
- [x] Renforcer la régularisation.

### Explication

Plus de données, la moyenne de plusieurs modèles et une régularisation plus forte stabilisent le modèle. Un arbre plus profond est plus complexe : sa variance augmente.

## Question 8

Type : numérique
Thème : Le compromis biais-variance
Difficulté : difficile
Réponse : 0,09
Tolérance : 0,005

Un régresseur à 1 plus proche voisin prédit la valeur d'un seul point d'entraînement. Si la vraie fonction varie peu et que le bruit a un écart-type de 0,3, quelle est environ la variance de ses prédictions ?

### Explication

La prédiction est une seule valeur bruitée : sa variance est celle du bruit, $0{,}3^2 = 0{,}09$.

## Question 9

Type : choix unique
Thème : Découper les données et éviter les fuites
Difficulté : moyen

Pour prévoir les ventes de la semaine prochaine, comment découper les données d'historique ?

- [ ] Au hasard, avec 20 % de test.
- [ ] Au hasard, en stratifiant sur les ventes.
- [x] Dans le temps : l'entraînement sur le passé, le test sur la période la plus récente.
- [ ] Peu importe, si l'on utilise la validation croisée.

### Explication

Le test doit ressembler à l'usage réel : prédire le futur à partir du passé. Un découpage au hasard laisse le modèle utiliser des jours postérieurs à ceux qu'il doit prédire.

## Question 10

Type : choix multiples
Thème : Découper les données et éviter les fuites
Difficulté : moyen

Lesquelles de ces pratiques provoquent une fuite de données ?

- [x] Standardiser toutes les données avant de les découper.
- [x] Utiliser une variable connue seulement après l'événement à prédire.
- [ ] Ajuster la préparation sur l'entraînement et l'appliquer au test.
- [x] Choisir le meilleur de 100 réglages d'après le score de test.

### Explication

Dans les trois cas, une information du test ou du futur influence le modèle ou son évaluation. Ajuster la préparation sur l'entraînement seulement est la bonne pratique.

## Question 11

Type : numérique
Thème : Validation croisée et flux scikit-learn
Difficulté : facile
Réponse : 800
Tolérance : 0

Avec 1 000 exemples et une validation croisée à 5 plis, sur combien d'exemples chaque modèle est-il entraîné ?

### Explication

Chaque modèle s'entraîne sur 4 plis de 200 exemples, soit 800 exemples, et se valide sur le pli restant.

## Question 12

Type : choix unique
Thème : Validation croisée et flux scikit-learn
Difficulté : moyen

Pourquoi place-t-on le `StandardScaler` dans un pipeline avec le modèle, plutôt que de standardiser les données avant `cross_val_score` ?

- [ ] Pour que le calcul soit plus rapide.
- [x] Pour que la standardisation soit réapprise sur l'entraînement de chaque pli, sans voir le pli de validation.
- [ ] Parce que `cross_val_score` refuse les données standardisées.
- [ ] Pour standardiser aussi la cible.

### Explication

Le pipeline entier est réentraîné sur chaque pli : la préparation ne profite jamais des données de validation, ce qui évite les fuites.

## Question 13

Type : choix unique
Thème : Théorie de l’apprentissage : ERM, PAC et dimension VC
Difficulté : moyen

Avec une classe finie de modèles, comment évolue l'écart garanti entre risque réel et risque empirique quand on multiplie par 4 le nombre d'exemples d'entraînement ?

- [ ] Il est divisé par 4.
- [x] Il est divisé par 2.
- [ ] Il ne change pas.
- [ ] Il est multiplié par 2.

### Explication

La borne vaut $\sqrt{\ln(2|\mathcal{H}|/\delta)/(2n)}$ : elle décroît comme $1/\sqrt{n}$.

## Question 14

Type : numérique
Thème : Théorie de l’apprentissage : ERM, PAC et dimension VC
Difficulté : moyen
Réponse : 4
Tolérance : 0

Quelle est la dimension VC des classifieurs linéaires (un hyperplan et un biais) dans $\mathbb{R}^3$ ?

### Explication

Dans $\mathbb{R}^d$, les classifieurs linéaires pulvérisent $d + 1$ points en position générale, mais jamais $d + 2$ : ici $3 + 1 = 4$, autant que de paramètres.
