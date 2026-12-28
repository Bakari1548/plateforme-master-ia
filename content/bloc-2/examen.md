Seuil : 70
Durée : 60
Délai : 48
Tirage : Fondamentaux = 3
Tirage : Régression = 3
Tirage : Classification et évaluation = 3
Tirage : Autres classifieurs = 3
Tirage : Arbres et ensembles = 3
Tirage : Non supervisé = 3
Tirage : Préparation et interprétation = 3
Tirage : Projet = 3

## Question 1

Type : choix unique
Thème : Fondamentaux
Difficulté : facile
Semaine : 15

Un modèle a une erreur de 2 % sur l'entraînement et de 25 % en validation. Quel diagnostic ?

- [ ] Sous-apprentissage : biais fort.
- [x] Surapprentissage : variance forte.
- [ ] Le modèle est bien réglé.
- [ ] Les données de validation sont mal étiquetées.

### Explication

Un grand écart entre l'erreur d'entraînement (très basse) et l'erreur de validation (élevée) signale un modèle qui a appris les particularités de l'échantillon : variance forte.

## Question 2

Type : vrai ou faux
Thème : Fondamentaux
Difficulté : facile
Semaine : 15
Réponse : faux

On peut choisir les hyperparamètres d'un modèle en regardant sa performance sur le jeu de test, puis annoncer cette même performance.

### Explication

Le jeu de test sert à mesurer la performance finale une seule fois. S'il sert aussi à régler, la performance annoncée est optimiste. On règle par validation croisée sur l'entraînement.

## Question 3

Type : numérique
Thème : Fondamentaux
Difficulté : moyen
Semaine : 15
Réponse : 50
Tolérance : 0

On compare 10 valeurs d'un hyperparamètre par validation croisée à 5 plis. Combien de modèles ajuste-t-on pendant la validation croisée (sans compter le réentraînement final) ?

### Explication

Chaque valeur est évaluée sur 5 plis : $10 \times 5 = 50$ ajustements.

## Question 4

Type : choix multiples
Thème : Fondamentaux
Difficulté : moyen
Semaine : 15

Lesquelles de ces pratiques créent une fuite de données ?

- [x] Imputer les valeurs manquantes avec la moyenne de toutes les données, avant de découper.
- [x] Utiliser une variable relevée après l'événement à prédire.
- [ ] Ajuster la standardisation sur l'entraînement seulement, dans un pipeline.
- [x] Mettre des mesures d'un même patient à la fois dans l'entraînement et dans le test, quand le modèle servira pour de nouveaux patients.

### Explication

Les trois premières erreurs laissent passer de l'information du test ou du futur vers l'entraînement. Ajuster la standardisation dans un pipeline, sur l'entraînement seulement, est la bonne pratique.

## Question 5

Type : choix unique
Thème : Fondamentaux
Difficulté : moyen
Semaine : 15

Quand on augmente la complexité d'un modèle (par exemple le degré d'un polynôme), que font en général le biais et la variance ?

- [ ] Le biais augmente, la variance diminue.
- [x] Le biais diminue, la variance augmente.
- [ ] Les deux diminuent.
- [ ] Les deux augmentent.

### Explication

Un modèle plus souple s'ajuste mieux en moyenne (moins de biais) mais dépend davantage de l'échantillon (plus de variance). L'erreur de généralisation passe par un minimum entre les deux extrêmes.

## Question 6

Type : choix unique
Thème : Fondamentaux
Difficulté : difficile
Semaine : 15

Que mesure la dimension de Vapnik-Chervonenkis (VC) d'une famille de classifieurs ?

- [ ] Le nombre de paramètres du modèle.
- [x] Le plus grand nombre de points que la famille peut séparer de toutes les façons possibles.
- [ ] L'erreur minimale atteignable sur les données d'entraînement.
- [ ] Le nombre d'exemples nécessaires pour atteindre 95 % d'exactitude.

### Explication

Une famille « pulvérise » un ensemble de points si elle réalise tous les étiquetages possibles. La dimension VC est la taille du plus grand ensemble pulvérisé ; elle intervient dans les bornes de généralisation. Elle n'est pas toujours égale au nombre de paramètres.

## Question 7

Type : choix unique
Thème : Régression
Difficulté : facile
Semaine : 16

Quelle est la principale différence pratique entre Ridge et Lasso ?

- [ ] Ridge ne s'applique qu'à une seule variable.
- [x] Lasso peut mettre des coefficients exactement à zéro, et sélectionne donc des variables.
- [ ] Ridge n'a pas d'hyperparamètre.
- [ ] Lasso ne pénalise pas les grands coefficients.

### Explication

La pénalité $\lambda\sum|\beta_j|$ du Lasso a des « coins » qui annulent des coefficients ; la pénalité $\lambda\sum\beta_j^2$ de Ridge les rétrécit sans les annuler.

## Question 8

Type : numérique
Thème : Régression
Difficulté : moyen
Semaine : 16
Réponse : 0,75
Tolérance : 0,01

Pour des données centrées à une variable, l'estimateur Ridge sans constante vaut $\hat{\beta} = \dfrac{\sum x_i y_i}{\sum x_i^2 + \lambda}$. Avec $\sum x_i y_i = 6$, $\sum x_i^2 = 4$ et $\lambda = 4$, que vaut $\hat{\beta}$ ?

### Explication

$6 / (4 + 4) = 0{,}75$, contre $6/4 = 1{,}5$ sans pénalité : Ridge rétrécit le coefficient vers 0.

## Question 9

Type : vrai ou faux
Thème : Régression
Difficulté : facile
Semaine : 16
Réponse : vrai

Avant une régression Ridge ou Lasso, il faut en général standardiser les variables.

### Explication

La pénalité traite tous les coefficients de la même façon, alors que leur taille dépend de l'unité de chaque variable. Sans standardisation, le choix des unités changerait le modèle.

## Question 10

Type : numérique
Thème : Régression
Difficulté : moyen
Semaine : 16
Réponse : 0,8
Tolérance : 0,01

Un modèle de régression a une somme des carrés des résidus de 20 ; la somme des carrés des écarts de $y$ à sa moyenne vaut 100. Que vaut le coefficient de détermination $R^2$ ?

### Explication

$R^2 = 1 - 20/100 = 0{,}8$ : le modèle explique 80 % de la variance de $y$.

## Question 11

Type : choix unique
Thème : Régression
Difficulté : moyen
Semaine : 16

Une régression polynomiale de degré 15 sur 20 points a une erreur d'entraînement presque nulle. Quelle modification réduit le plus sûrement le surapprentissage, sans changer de données ?

- [ ] Passer au degré 20.
- [x] Ajouter une pénalité Ridge et régler $\lambda$ par validation croisée.
- [ ] Retirer la standardisation.
- [ ] Évaluer le modèle sur les données d'entraînement.

### Explication

La pénalité limite la taille des coefficients et donc la souplesse du modèle ; on choisit sa force par validation croisée. Baisser le degré serait une autre bonne réponse, non proposée ici.

## Question 12

Type : choix multiples
Thème : Régression
Difficulté : difficile
Semaine : 16

Quelles affirmations sur Elastic Net sont justes ?

- [x] Sa pénalité combine celles de Ridge et du Lasso.
- [x] Avec des variables très corrélées, il tend à les garder ensemble plutôt qu'à n'en choisir qu'une au hasard.
- [ ] Il ne peut jamais mettre un coefficient à zéro.
- [x] Il a deux hyperparamètres : la force de la pénalité et la part de pénalité Lasso.

### Explication

Elastic Net mélange les pénalités $\ell_1$ et $\ell_2$ : il peut annuler des coefficients comme le Lasso, tout en partageant le poids entre variables corrélées comme Ridge. On règle la force totale et le mélange.

## Question 13

Type : numérique
Thème : Classification et évaluation
Difficulté : facile
Semaine : 17
Réponse : 0,8
Tolérance : 0,01

Un classifieur produit 40 vrais positifs et 10 faux négatifs. Quel est son rappel ?

### Explication

Rappel $= \text{VP}/(\text{VP} + \text{FN}) = 40/50 = 0{,}8$.

## Question 14

Type : numérique
Thème : Classification et évaluation
Difficulté : moyen
Semaine : 17
Réponse : 0,444
Tolérance : 0,005

Avec 40 vrais positifs, 90 faux positifs et 10 faux négatifs, que vaut le score $F_1$ ? Donnez trois décimales.

### Explication

$F_1 = 2\,\text{VP}/(2\,\text{VP} + \text{FP} + \text{FN}) = 80/180 \approx 0{,}444$. La précision vaut $40/130 \approx 0{,}31$ et le rappel $0{,}8$.

## Question 15

Type : choix unique
Thème : Classification et évaluation
Difficulté : facile
Semaine : 17

Sur des données où 2 % des exemples sont positifs, quelle mesure est la moins adaptée pour juger un classifieur ?

- [x] L'exactitude.
- [ ] Le rappel.
- [ ] La précision.
- [ ] La PR-AUC.

### Explication

Un modèle qui prédit toujours « négatif » atteint 98 % d'exactitude sans trouver un seul positif. Les autres mesures regardent la classe rare.

## Question 16

Type : numérique
Thème : Classification et évaluation
Difficulté : moyen
Semaine : 17
Réponse : 0,73
Tolérance : 0,01

Une régression logistique a pour score $z = -1 + 2x$. Quelle probabilité prédit-elle pour $x = 1$ ? Donnez deux décimales.

### Explication

$z = 1$, $\sigma(1) = 1/(1 + e^{-1}) \approx 0{,}73$.

## Question 17

Type : choix unique
Thème : Classification et évaluation
Difficulté : moyen
Semaine : 17

Que se passe-t-il en général quand on abaisse le seuil de décision d'un classifieur ?

- [ ] Le rappel baisse et la précision augmente.
- [x] Le rappel augmente et la précision baisse en général.
- [ ] Les deux augmentent.
- [ ] Rien : le seuil n'influence que la ROC-AUC.

### Explication

Un seuil plus bas déclare davantage d'exemples positifs : on trouve plus de vrais positifs (rappel en hausse) mais aussi plus de faux positifs (précision en baisse, en général). La ROC-AUC, elle, ne dépend pas du seuil.

## Question 18

Type : choix unique
Thème : Classification et évaluation
Difficulté : difficile
Semaine : 17

Un faux négatif coûte 4 fois plus cher qu'un faux positif, et les probabilités sont bien calibrées. À partir de quelle probabilité faut-il déclarer « positif » ?

- [ ] 0,5
- [ ] 0,25
- [x] 0,2
- [ ] 0,8

### Explication

On déclare positif quand le coût attendu de « négatif », $4p$, dépasse celui de « positif », $1 - p$ : $4p > 1 - p$, soit $p > 1/5 = 0{,}2$.

## Question 19

Type : choix unique
Thème : Autres classifieurs
Difficulté : facile
Semaine : 18

Pour les k plus proches voisins, que se passe-t-il quand on augmente $k$ ?

- [ ] La frontière devient plus irrégulière et la variance augmente.
- [x] La frontière devient plus lisse : moins de variance, plus de biais.
- [ ] Le modèle devient plus rapide à prédire.
- [ ] Rien, si les données sont standardisées.

### Explication

Avec $k = 1$, chaque point d'entraînement impose sa classe autour de lui (variance forte). En moyennant sur plus de voisins, la frontière se lisse ; trop de voisins finissent par effacer la structure (biais fort).

## Question 20

Type : vrai ou faux
Thème : Autres classifieurs
Difficulté : facile
Semaine : 18
Réponse : vrai

Le classifieur bayésien naïf suppose que les variables sont indépendantes entre elles, une fois la classe connue.

### Explication

C'est l'hypothèse « naïve » : $P(x \mid y) = \prod_j P(x_j \mid y)$. Elle est rarement vraie, mais le classifieur reste souvent efficace, notamment sur du texte.

## Question 21

Type : choix unique
Thème : Autres classifieurs
Difficulté : moyen
Semaine : 18

Dans un SVM à marge souple, que se passe-t-il quand on augmente fortement le paramètre $C$ ?

- [ ] La marge s'élargit et le modèle tolère plus d'erreurs.
- [x] Le modèle pénalise davantage les erreurs d'entraînement : marge plus étroite, risque de surapprentissage.
- [ ] Le noyau devient linéaire.
- [ ] Le nombre de vecteurs de support augmente toujours.

### Explication

$C$ fixe le prix des points mal classés ou dans la marge. Un grand $C$ cherche à tout bien classer, quitte à réduire la marge : la régularisation diminue.

## Question 22

Type : numérique
Thème : Autres classifieurs
Difficulté : moyen
Semaine : 18
Réponse : 49
Tolérance : 0

Pour $x, x' \in \mathbb{R}^2$, le noyau $k(x, x') = (x \cdot x')^2$. Que vaut $k\big((1, 2), (1, 3)\big)$ ?

### Explication

$x \cdot x' = 1 + 6 = 7$, donc $k = 49$. C'est aussi le produit scalaire de $\varphi(x) = (x_1^2, \sqrt{2}x_1x_2, x_2^2)$ et $\varphi(x')$ : $1 + 2 \times 6 + 36 = 49$.

## Question 23

Type : choix unique
Thème : Autres classifieurs
Difficulté : moyen
Semaine : 18

Pourquoi faut-il standardiser les variables avant les k plus proches voisins ou un SVM à noyau gaussien ?

- [ ] Parce que ces modèles n'acceptent que des valeurs entre 0 et 1.
- [x] Parce qu'ils reposent sur des distances : une variable de grande échelle dominerait les autres.
- [ ] Pour rendre les classes équilibrées.
- [ ] Ce n'est pas nécessaire pour ces modèles.

### Explication

Une distance euclidienne additionne des écarts au carré : un revenu en francs CFA écraserait un âge en années. La standardisation met les variables sur la même échelle.

## Question 24

Type : choix multiples
Thème : Autres classifieurs
Difficulté : difficile
Semaine : 18

Que dit le théorème du représentant, pour un problème régularisé dans un espace de Hilbert à noyau reproduisant (RKHS) ?

- [x] La solution s'écrit comme une combinaison linéaire des $k(x_i, \cdot)$ des exemples d'entraînement.
- [x] On peut donc chercher $n$ coefficients, même si l'espace est de dimension infinie.
- [ ] La solution utilise toujours tous les exemples avec le même poids.
- [ ] Le théorème ne s'applique qu'au noyau linéaire.

### Explication

Le minimiseur de $\sum_i L(y_i, f(x_i)) + \lambda\|f\|^2$ s'écrit $f = \sum_i \alpha_i k(x_i, \cdot)$ : un problème en dimension infinie devient un problème en $n$ coefficients. Les poids $\alpha_i$ diffèrent d'un exemple à l'autre ; le théorème vaut pour tout noyau.

## Question 25

Type : numérique
Thème : Arbres et ensembles
Difficulté : facile
Semaine : 19
Réponse : 0,5
Tolérance : 0,01

Quelle est l'impureté de Gini d'un nœud qui contient 50 exemples positifs et 50 négatifs ?

### Explication

$1 - (0{,}5^2 + 0{,}5^2) = 0{,}5$, la valeur maximale pour deux classes.

## Question 26

Type : numérique
Thème : Arbres et ensembles
Difficulté : moyen
Semaine : 19
Réponse : 0,32
Tolérance : 0,01

Un nœud contient 80 exemples positifs et 20 négatifs. Quelle est son impureté de Gini ?

### Explication

$1 - (0{,}8^2 + 0{,}2^2) = 1 - 0{,}68 = 0{,}32$.

## Question 27

Type : choix unique
Thème : Arbres et ensembles
Difficulté : facile
Semaine : 19

Qu'est-ce qui distingue principalement une forêt aléatoire d'un simple bagging d'arbres ?

- [ ] La forêt utilise des arbres de profondeur 1.
- [x] À chaque coupure, la forêt ne considère qu'un sous-ensemble tiré au hasard des variables.
- [ ] La forêt entraîne les arbres les uns après les autres pour corriger les erreurs.
- [ ] La forêt n'utilise pas d'échantillons bootstrap.

### Explication

Le tirage des variables décorrèle les arbres : la moyenne de prédictions moins corrélées réduit davantage la variance. Corriger les erreurs séquentiellement, c'est le boosting.

## Question 28

Type : vrai ou faux
Thème : Arbres et ensembles
Difficulté : moyen
Semaine : 19
Réponse : vrai

Dans le gradient boosting, diminuer le taux d'apprentissage demande en général davantage d'arbres pour atteindre la même erreur.

### Explication

Chaque arbre corrige une plus petite part de l'erreur restante : il en faut plus. On combine souvent un petit taux d'apprentissage et l'arrêt précoce sur un jeu de validation.

## Question 29

Type : choix unique
Thème : Arbres et ensembles
Difficulté : moyen
Semaine : 19

À quoi sert l'arrêt précoce (early stopping) dans XGBoost ou LightGBM ?

- [ ] À accélérer chaque arbre.
- [x] À arrêter d'ajouter des arbres quand l'erreur de validation cesse de baisser, pour éviter le surapprentissage.
- [ ] À supprimer les variables inutiles.
- [ ] À équilibrer les classes.

### Explication

Au-delà d'un certain nombre d'arbres, le boosting commence à apprendre le bruit. On surveille l'erreur sur un jeu de validation et l'on garde le nombre d'arbres où elle est minimale.

## Question 30

Type : choix multiples
Thème : Arbres et ensembles
Difficulté : difficile
Semaine : 19

Quelles affirmations sur l'importance des variables « par impureté » d'une forêt aléatoire sont justes ?

- [x] Elle peut favoriser les variables qui ont beaucoup de valeurs distinctes.
- [x] Elle est calculée sur les données d'entraînement.
- [ ] Elle mesure l'effet causal de chaque variable.
- [x] L'importance par permutation sur des données de test est souvent plus fiable.

### Explication

Une variable à nombreuses modalités offre plus de coupures possibles et accumule de la réduction d'impureté, même sans lien réel avec la cible. Aucune importance ne mesure un effet causal.

## Question 31

Type : numérique
Thème : Non supervisé
Difficulté : facile
Semaine : 20
Réponse : 80
Tolérance : 0

Une ACP donne les valeurs propres 6, 2, 1 et 1. Quel pourcentage de la variance les deux premières composantes expliquent-elles ?

### Explication

$(6 + 2)/(6 + 2 + 1 + 1) = 8/10 = 80$ %.

## Question 32

Type : numérique
Thème : Non supervisé
Difficulté : moyen
Semaine : 20
Réponse : 11
Tolérance : 0,01

On applique les k-moyennes aux nombres 1, 2, 9 et 10, avec $k = 2$. Une fois l'algorithme convergé vers les groupes $\{1, 2\}$ et $\{9, 10\}$, que vaut la somme des deux centres ?

### Explication

Les centres sont les moyennes des groupes : $1{,}5$ et $9{,}5$, dont la somme vaut $11$.

## Question 33

Type : choix unique
Thème : Non supervisé
Difficulté : facile
Semaine : 20

Quel algorithme trouve des groupes de forme quelconque et marque certains points comme du bruit ?

- [ ] Les k-moyennes.
- [x] DBSCAN.
- [ ] L'ACP.
- [ ] Le mélange gaussien.

### Explication

DBSCAN regroupe les points situés dans des zones denses et laisse de côté les points isolés. Les k-moyennes supposent des groupes compacts et affectent tous les points.

## Question 34

Type : vrai ou faux
Thème : Non supervisé
Difficulté : moyen
Semaine : 20
Réponse : faux

Sur une carte t-SNE, la distance entre deux groupes indique fidèlement à quel point ils sont différents dans l'espace d'origine.

### Explication

t-SNE préserve surtout les voisinages locaux. Les distances entre groupes et la taille apparente des groupes dépendent de la perplexité et ne sont pas interprétables comme des distances réelles.

## Question 35

Type : choix unique
Thème : Non supervisé
Difficulté : moyen
Semaine : 20

Quel avantage un mélange gaussien a-t-il sur les k-moyennes ?

- [ ] Il n'a pas besoin du nombre de groupes.
- [x] Il donne une probabilité d'appartenance et accepte des groupes allongés ou de dispersions différentes.
- [ ] Il est toujours plus rapide.
- [ ] Il ne dépend pas de l'initialisation.

### Explication

Chaque groupe a sa moyenne et sa matrice de covariance ; l'algorithme EM calcule pour chaque point la probabilité d'appartenir à chaque groupe. Il faut toujours choisir le nombre de composantes (par exemple avec le BIC), et l'initialisation compte.

## Question 36

Type : choix multiples
Thème : Non supervisé
Difficulté : difficile
Semaine : 20

Quelles affirmations sur l'algorithme EM pour un mélange gaussien sont justes ?

- [x] L'étape E calcule, pour chaque point, la probabilité d'appartenir à chaque composante.
- [x] L'étape M met à jour les moyennes, covariances et poids à partir de ces probabilités.
- [x] La vraisemblance ne diminue jamais d'une itération à l'autre.
- [ ] L'algorithme trouve toujours le maximum global de la vraisemblance.

### Explication

EM alterne affectations souples (E) et réestimation des paramètres (M), et fait croître la vraisemblance à chaque itération. Mais il peut s'arrêter sur un maximum local : on le relance depuis plusieurs initialisations.

## Question 37

Type : choix unique
Thème : Préparation et interprétation
Difficulté : facile
Semaine : 21

Pourquoi mettre l'encodage et la standardisation dans un `Pipeline` scikit-learn ?

- [ ] Pour accélérer l'entraînement.
- [x] Pour qu'ils soient ajustés à l'intérieur de chaque pli de validation, sans fuite.
- [ ] Parce que scikit-learn refuse sinon les variables catégorielles.
- [ ] Pour éviter d'avoir à choisir des hyperparamètres.

### Explication

Dans un pipeline, `fit` n'apprend les moyennes, écarts-types et catégories que sur les données d'entraînement de chaque pli. Hors pipeline, on risque de les apprendre sur toutes les données.

## Question 38

Type : choix unique
Thème : Préparation et interprétation
Difficulté : moyen
Semaine : 21

Avec un budget de 60 essais et 4 hyperparamètres dont 2 seulement comptent vraiment, pourquoi une recherche aléatoire fait-elle souvent mieux qu'une grille ?

- [ ] Parce qu'elle essaie plus de combinaisons.
- [x] Parce qu'elle essaie plus de valeurs distinctes de chaque hyperparamètre, dont ceux qui comptent.
- [ ] Parce qu'elle n'a pas besoin de validation croisée.
- [ ] Parce qu'elle trouve toujours l'optimum.

### Explication

Une grille de 60 points répète les mêmes quelques valeurs de chaque hyperparamètre ; une recherche aléatoire en essaie 60 différentes pour chacun. C'est utile quand seuls quelques hyperparamètres comptent.

## Question 39

Type : vrai ou faux
Thème : Préparation et interprétation
Difficulté : facile
Semaine : 21
Réponse : faux

Si la dépendance partielle d'un modèle montre que le risque baisse quand une variable augmente, alors augmenter cette variable dans la réalité fera baisser le risque.

### Explication

La dépendance partielle décrit le comportement du **modèle**, qui a appris des associations. Elle ne dit rien de l'effet d'une intervention, qui demande une expérience ou une analyse causale.

## Question 40

Type : choix multiples
Thème : Préparation et interprétation
Difficulté : moyen
Semaine : 21

Que faut-il enregistrer pour qu'une expérience d'apprentissage soit reproductible ?

- [x] Les versions des bibliothèques.
- [x] Les graines aléatoires.
- [x] La source et la version des données.
- [ ] Le nom de l'ordinateur utilisé.

### Explication

Données, code, versions, graines et paramètres suffisent à refaire l'expérience. Le nom de la machine n'apporte rien.

## Question 41

Type : choix unique
Thème : Préparation et interprétation
Difficulté : moyen
Semaine : 21

Une variable catégorielle a 3 000 modalités (par exemple l'annonceur d'une annonce). Quel encodage est le plus adapté ?

- [ ] L'encodage ordinal 1, 2, 3…, pour un modèle linéaire.
- [ ] L'encodage one-hot sans regroupement des modalités rares.
- [x] L'encodage par la cible, calculé en validation croisée interne pour éviter la fuite.
- [ ] Supprimer la variable.

### Explication

Le one-hot créerait 3 000 colonnes souvent presque vides ; l'ordinal imposerait un ordre arbitraire. L'encodage par la cible remplace chaque modalité par la moyenne de la cible, calculée hors pli (`TargetEncoder` le fait en validation croisée interne).

## Question 42

Type : numérique
Thème : Préparation et interprétation
Difficulté : difficile
Semaine : 21
Réponse : 1,41
Tolérance : 0,02

On compare deux modèles sur les 5 mêmes plis. Les différences de score valent 0,02 ; −0,01 ; 0,03 ; 0,00 ; 0,01 (moyenne 0,01, écart-type 0,0158). Que vaut la statistique $t$ des différences appariées ? Donnez deux décimales.

### Explication

$t = \bar{d}/(s/\sqrt{n}) = 0{,}01/(0{,}0158/\sqrt{5}) \approx 1{,}41$, bien sous le seuil d'environ 2,78 pour 4 degrés de liberté : on ne peut pas départager les modèles.

## Question 43

Type : choix unique
Thème : Projet
Difficulté : facile
Semaine : 22

Un modèle de priorisation servira dans des chefferies où il n'a jamais été entraîné. Quel schéma de validation choisir ?

- [ ] Une validation croisée aléatoire.
- [x] Une validation groupée par chefferie.
- [ ] Une validation sur les données d'entraînement.
- [ ] Aucune : on teste directement sur le terrain.

### Explication

La validation doit imiter l'usage : chaque pli met de côté des chefferies entières. Une validation aléatoire récompenserait la mémorisation des voisins et surestimerait la performance.

## Question 44

Type : numérique
Thème : Projet
Difficulté : facile
Semaine : 22
Réponse : 0,15
Tolérance : 0,001

Dans un jeu de données, 15 % des exemples sont positifs. Quelle PR-AUC obtient en moyenne un classement au hasard ?

### Explication

Au hasard, la précision reste égale à la proportion de positifs quel que soit le rappel : la PR-AUC vaut environ 0,15. C'est la référence à laquelle comparer.

## Question 45

Type : choix unique
Thème : Projet
Difficulté : moyen
Semaine : 22

Une variable prédit à elle seule la cible avec une ROC-AUC de 0,99. Que faut-il faire d'abord ?

- [ ] La garder : c'est la meilleure variable.
- [x] Vérifier si elle est connue au moment de la décision, ou si elle est relevée en même temps que la cible ou après.
- [ ] La standardiser.
- [ ] Augmenter la régularisation.

### Explication

Une performance presque parfaite d'une seule variable signale souvent une fuite. Dans le projet, le paiement de l'eau (0,993) n'était relevé que sur les points qui fonctionnaient.

## Question 46

Type : numérique
Thème : Projet
Difficulté : moyen
Semaine : 23
Réponse : 1,5
Tolérance : 0,05

On visite 20 % des points ; le modèle y trouve 30 % des pannes. Combien de fois plus de pannes trouve-t-il qu'une visite au hasard ?

### Explication

Au hasard, on trouve en moyenne 20 % des pannes : $30/20 = 1{,}5$.

## Question 47

Type : choix multiples
Thème : Projet
Difficulté : moyen
Semaine : 23

Lesquelles de ces phrases ont leur place dans la section « Limites » d'un rapport ?

- [x] « Dans le district de Kailahun, le modèle ne classe pas mieux que le hasard ; ses scores ne doivent pas y être utilisés. »
- [ ] « Le modèle peut présenter certaines limites. »
- [x] « Le modèle a été évalué sur l'inventaire de 2016 ; il faut le réévaluer sur chaque nouvel inventaire. »
- [x] « Le modèle trouve surtout les pannes atypiques et manque les pompes ordinaires. »

### Explication

Une bonne limite est précise et dit quoi faire. Une phrase vague comme « certaines limites » n'apprend rien au lecteur.

## Question 48

Type : choix unique
Thème : Projet
Difficulté : difficile
Semaine : 23

Les élèves qui ont suivi un tutorat décrochent moins souvent. Quelle étude mesure le plus sûrement l'effet du tutorat ?

- [ ] Une régression logistique sur toutes les variables disponibles.
- [ ] Un gradient boosting avec l'importance par permutation.
- [x] Une expérience où le tutorat est proposé à des élèves tirés au sort.
- [ ] Une comparaison des taux de décrochage avec et sans tutorat.

### Explication

Le tirage au sort rend les deux groupes comparables sur tous les facteurs, mesurés ou non. Les autres approches mesurent des associations, que des facteurs de confusion (motivation, école) peuvent fausser.
