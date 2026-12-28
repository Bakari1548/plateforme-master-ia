## Exercice 1 — Série mélangée : du modèle linéaire au réseau

Pour chaque modèle, dites s'il peut représenter exactement le XOR de deux entrées binaires, et justifiez.

1. Une régression logistique sur $(x_1, x_2)$.
2. Une régression logistique sur $(x_1, x_2, x_1x_2)$.
3. Un SVM à noyau gaussien.
4. Un réseau à une couche cachée de deux neurones, sans activation.
5. Un arbre de décision de profondeur 2.

### Correction

1. Non : la frontière est une droite, et les classes du XOR sont en diagonale (cours 1).
2. Oui : $\text{XOR} = x_1 + x_2 - 2x_1x_2$ ; avec la variable d'interaction, le problème devient linéaire. C'est l'idée d'ajouter des variables (semaine 16), faite à la main.
3. Oui : le noyau gaussien permet des frontières non linéaires (semaine 18).
4. Non : sans activation, deux couches linéaires équivalent à une seule (cours 1).
5. Oui : une première coupure sur $x_1$, puis une coupure sur $x_2$ dans chaque branche (semaine 19).

Les quatre méthodes non linéaires y arrivent ; la différence est que le réseau **apprend** la transformation utile, au lieu qu'on la choisisse (variable d'interaction, noyau).

## Exercice 2 — Série mélangée : déboguer un entraînement

Un camarade entraîne un MLP sur les chiffres. Pour chaque symptôme, proposez la cause la plus probable et une vérification.

1. La perte initiale vaut 0,00 et l'exactitude d'entraînement 10 %.
2. La perte initiale vaut 2,30, puis reste exactement à 2,30 pendant toutes les époques.
3. La perte descend, puis devient « nan » à la troisième époque.
4. L'exactitude d'entraînement atteint 100 %, celle de test 85 %.
5. Tous les neurones cachés ont, après entraînement, exactement les mêmes poids.

### Correction

1. La perte est mal calculée : probablement la softmax sur le mauvais axe, ou les probabilités indexées par la mauvaise classe. Vérifier que `P.sum(axis=1)` vaut 1 et que la perte initiale est proche de $\log 10$ (cours 2 et 3).
2. Les gradients sont nuls ou ne sont pas appliqués : mise à jour oubliée, taux d'apprentissage nul, ou poids initialisés à zéro avec ReLU (dérivée nulle partout). Vérifier les gradients par différences finies, et que les paramètres changent après un pas (cours 4).
3. Taux d'apprentissage trop grand, ou exponentielle qui déborde (softmax sans soustraction du maximum). Baisser le taux, stabiliser la softmax (cours 2).
4. Surapprentissage (semaine 15) : régulariser, arrêter plus tôt, réduire la taille du réseau, ou ajouter des données. On verra le dropout et la pénalité des poids en semaine 26.
5. Poids initiaux identiques (par exemple tous nuls ou tous égaux) : la symétrie n'a jamais été brisée. Initialiser aléatoirement (cours 3).

## Exercice 3 — Série mélangée : compter, propager, rétropropager

Un réseau $3 \to 4 \to 2$ (ReLU, puis softmax) traite un lot de 8 exemples.

1. Combien de paramètres a-t-il ?
2. Donnez la forme de $Z_1$, $H$, $Z_2$, et de chaque gradient $\delta_{W_1}$, $\delta_{b_1}$, $\delta_{W_2}$, $\delta_{b_2}$, $\delta_H$.
3. Combien d'opérations de multiplication coûte, à peu près, la propagation avant du lot ? Et la rétropropagation ?

### Correction

1. $3 \times 4 + 4 + 4 \times 2 + 2 = 26$.
2. $Z_1$ et $H$ : $(8, 4)$ ; $Z_2$ : $(8, 2)$. $\delta_{W_1}$ : $(3, 4)$, comme $W_1$ ; $\delta_{b_1}$ : $(4,)$ ; $\delta_{W_2}$ : $(4, 2)$ ; $\delta_{b_2}$ : $(2,)$ ; $\delta_H$ : $(8, 4)$, comme $H$.
3. Avant : $8 \times 3 \times 4 + 8 \times 4 \times 2 = 160$ multiplications pour les deux produits de matrices. Arrière : $\delta_{W_2} = H^\top\delta_{Z_2}$ (64), $\delta_H = \delta_{Z_2}W_2^\top$ (64), $\delta_{W_1} = X^\top\delta_{Z_1}$ (96) : 224, soit environ deux fois la propagation avant. C'est l'ordre de grandeur général : un pas d'entraînement coûte environ trois propagations avant.

## Exercice 4 — Série mélangée : un réseau pour une régression

On veut prédire la consommation d'électricité d'un foyer (en kWh) à partir de 12 variables, avec un MLP à une couche cachée de 16 neurones.

1. Quelle sortie et quelle perte choisir ?
2. Le gradient de sortie vaut-il encore $(P - Y)/n$ ? Que vaut-il pour la perte $L = \frac{1}{n}\sum_i (\hat{y}_i - y_i)^2$ ?
3. Pourquoi faut-il standardiser les 12 variables d'entrée, et pourquoi est-il utile de standardiser aussi la cible ?

### Correction

1. Un neurone de sortie linéaire (identité), et l'erreur quadratique moyenne (ou l'erreur absolue, plus robuste aux valeurs extrêmes).
2. Non, il dépend de la perte et de la sortie. Pour l'erreur quadratique avec une sortie linéaire : $\partial L/\partial \hat{y}_i = \frac{2}{n}(\hat{y}_i - y_i)$. Le reste de la rétropropagation ne change pas.
3. Des variables d'échelles très différentes rendent la descente de gradient lente et instable (semaine 13), et l'initialisation de He suppose des entrées d'échelle de l'ordre de 1. Une cible en milliers de kWh produirait des gradients énormes au début ; standardiser la cible (puis revenir à l'échelle d'origine pour prédire) garde des pertes et des gradients d'ordre 1.
