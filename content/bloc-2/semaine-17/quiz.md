Seuil : 70

## Question 1

Type : numérique
Thème : La régression logistique
Difficulté : facile
Réponse : 0,5
Tolérance : 0,01

Une régression logistique calcule $z = 2 - 0{,}5 \times x$. Quelle probabilité prédit-elle pour $x = 4$ ?

### Explication

$z = 2 - 2 = 0$ et $\sigma(0) = 0{,}5$.

## Question 2

Type : choix unique
Thème : La régression logistique
Difficulté : moyen

Dans une régression logistique, une variable a un coefficient de 0,7. Que signifie-t-il, à autres variables fixées ?

- [ ] La probabilité augmente de 0,7 quand la variable augmente de 1.
- [x] La cote est multipliée par $e^{0{,}7} \approx 2$ quand la variable augmente de 1.
- [ ] La probabilité est multipliée par 0,7 quand la variable augmente de 1.
- [ ] La variable explique 70 % de la classe.

### Explication

Le coefficient agit sur le logarithme de la cote : augmenter la variable de 1 multiplie la cote par $e^{0{,}7} \approx 2{,}01$. L'effet sur la probabilité dépend du point de départ.

## Question 3

Type : vrai ou faux
Thème : La régression logistique
Difficulté : moyen
Réponse : faux

Dans `LogisticRegression` de scikit-learn, augmenter le paramètre `C` renforce la régularisation.

### Explication

`C` est l'inverse de la force de régularisation : un grand `C` régularise peu, un petit `C` régularise fort.

## Question 4

Type : choix unique
Thème : Softmax et plusieurs classes
Difficulté : facile

Que garantit la fonction softmax appliquée à un vecteur de scores ?

- [ ] Que le plus grand score vaut 1 et les autres 0.
- [x] Des valeurs positives dont la somme vaut 1, rangées dans le même ordre que les scores.
- [ ] Des valeurs entre $-1$ et 1.
- [ ] Que chaque classe reçoive au moins 10 %.

### Explication

$\text{softmax}(z)_k = \dfrac{e^{z_k}}{\sum_j e^{z_j}}$ : chaque valeur est positive, la somme vaut 1, et l'exponentielle conserve l'ordre des scores.

## Question 5

Type : numérique
Thème : Softmax et plusieurs classes
Difficulté : moyen
Réponse : 0,5
Tolérance : 0,01

Les scores de trois classes valent $(\ln 2,\ \ln 1,\ \ln 1)$. Quelle probabilité la softmax donne-t-elle à la première classe ?

### Explication

Les exponentielles valent 2, 1 et 1 ; la première probabilité est $\dfrac{2}{2 + 1 + 1} = 0{,}5$.

## Question 6

Type : choix unique
Thème : Matrice de confusion, précision, rappel et F1
Difficulté : facile

Un modèle signale 40 transactions, dont 30 sont réellement frauduleuses ; il y avait 50 fraudes en tout. Quels sont sa précision et son rappel ?

- [x] Précision 0,75 ; rappel 0,6
- [ ] Précision 0,6 ; rappel 0,75
- [ ] Précision 0,8 ; rappel 0,6
- [ ] Précision 0,75 ; rappel 0,8

### Explication

Précision : $\dfrac{30}{40} = 0{,}75$ (part des alertes justifiées). Rappel : $\dfrac{30}{50} = 0{,}6$ (part des fraudes détectées).

## Question 7

Type : numérique
Thème : Matrice de confusion, précision, rappel et F1
Difficulté : moyen
Réponse : 0,667
Tolérance : 0,005

Un modèle a une précision de 0,5 et un rappel de 1. Que vaut son F1 ?

### Explication

$F_1 = \dfrac{2 \times 0{,}5 \times 1}{0{,}5 + 1} = \dfrac{1}{1{,}5} \approx 0{,}667$. Moyenne harmonique, le F1 est tiré vers la plus faible des deux valeurs.

## Question 8

Type : choix unique
Thème : Matrice de confusion, précision, rappel et F1
Difficulté : moyen

Pour un dépistage du cancer suivi d'un examen de confirmation, quelle métrique faut-il surtout surveiller ?

- [ ] L'exactitude
- [ ] La précision
- [x] Le rappel
- [ ] Le temps d'entraînement

### Explication

Un cancer manqué (faux négatif) est bien plus grave qu'un examen de confirmation inutile (faux positif) : on veut détecter le plus de malades possible, donc un rappel élevé.

## Question 9

Type : choix unique
Thème : Courbe ROC, AUC et choix du seuil
Difficulté : moyen

Que se passe-t-il, en général, quand on abaisse le seuil de décision d'un classifieur binaire ?

- [x] Le rappel augmente (ou reste stable) et la précision a tendance à baisser.
- [ ] La précision augmente et le rappel baisse.
- [ ] L'AUC augmente.
- [ ] Le modèle doit être réentraîné.

### Explication

Un seuil plus bas fait alerter plus souvent : on détecte plus de positifs, mais avec plus de fausses alertes. L'AUC ne dépend pas du seuil, et changer le seuil ne demande aucun réentraînement.

## Question 10

Type : vrai ou faux
Thème : Courbe ROC, AUC et choix du seuil
Difficulté : moyen
Réponse : vrai

Une AUC de 0,9 signifie qu'un positif tiré au hasard reçoit un score plus élevé qu'un négatif tiré au hasard dans 90 % des cas.

### Explication

C'est l'interprétation de l'AUC : elle mesure la qualité du classement des exemples, indépendamment du seuil.

## Question 11

Type : choix unique
Thème : Courbe ROC, AUC et choix du seuil
Difficulté : difficile

Comment choisir le seuil de décision sans fuite ?

- [ ] En prenant le seuil qui minimise le coût sur le test.
- [x] En prenant le seuil qui minimise le coût sur des probabilités de validation croisée calculées sur l'entraînement.
- [ ] En gardant toujours 0,5.
- [ ] En prenant la proportion de positifs du test.

### Explication

Le seuil est un hyperparamètre : on le règle sur l'entraînement, avec des prédictions hors échantillon (`cross_val_predict`), puis on mesure le test une seule fois.

## Question 12

Type : choix unique
Thème : Les données déséquilibrées
Difficulté : facile

Sur des données avec 1 % de positifs, un modèle obtient 99 % d'exactitude. Que peut-on en conclure ?

- [ ] Le modèle est excellent.
- [x] Rien : un modèle qui prédit toujours « négatif » obtient le même score.
- [ ] Le modèle détecte 99 % des positifs.
- [ ] Le modèle a surappris.

### Explication

Avec des classes déséquilibrées, l'exactitude est dominée par la classe majoritaire. Il faut comparer au modèle idiot et regarder le rappel, la précision et la précision moyenne.

## Question 13

Type : choix unique
Thème : Les données déséquilibrées
Difficulté : difficile

On veut suréchantillonner la classe rare. À quel moment faut-il le faire ?

- [ ] Avant de découper les données en entraînement et test.
- [x] Après le découpage, uniquement sur l'entraînement (et dans chaque pli en validation croisée).
- [ ] Sur le test uniquement.
- [ ] Sur l'entraînement et sur le test, pour que les deux soient équilibrés.

### Explication

Suréchantillonner avant le découpage place des copies des mêmes exemples dans l'entraînement et le test : le modèle les reconnaît par cœur et le score devient trompeur. Le test doit garder la proportion réelle des classes.
