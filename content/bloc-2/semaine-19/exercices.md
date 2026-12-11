## Exercice 1 — Série mélangée : Gini ou entropie ?

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 12, 14, 15, 17 et 18.

On reprend les huit crédits de l'exercice 1 du cours 1 : 4 défauts sur 8. La question « revenu ≤ 1,9 » sépare 3 clients (tous en défaut) de 5 clients (1 défaut) ; la question « CDI ? » sépare deux groupes de 4 clients, avec 1 et 3 défauts.

1. Calculez l'entropie (en bits, semaine 14) de la racine.
2. Calculez le gain d'information (la baisse d'entropie pondérée) de chacune des deux questions.
3. L'entropie choisit-elle la même question que l'indice de Gini ?

### Correction

1. $H = -0{,}5\log_2 0{,}5 - 0{,}5\log_2 0{,}5 = 1$ bit.
2. « Revenu ≤ 1,9 » : à gauche $H = 0$ ; à droite $H(0{,}2) = -0{,}2\log_2 0{,}2 - 0{,}8\log_2 0{,}8 \approx 0{,}722$. Moyenne pondérée : $\tfrac{5}{8} \times 0{,}722 \approx 0{,}451$, gain $\approx 0{,}549$ bit. « CDI ? » : deux groupes d'entropie $H(0{,}25) \approx 0{,}811$, gain $\approx 0{,}189$ bit.
3. Oui : le revenu l'emporte nettement, comme avec Gini (0,3 contre 0,125). Les deux critères donnent presque toujours les mêmes arbres ; Gini est un peu plus rapide à calculer (pas de logarithme).

## Exercice 2 — Série mélangée : diagnostiquer et corriger

Pour chaque situation, dites s'il s'agit plutôt de biais ou de variance, et proposez un réglage.

1. Un arbre de décision obtient 100 % d'exactitude sur l'entraînement et 82 % en validation croisée.
2. Une forêt de 500 arbres obtient 90 % hors sac ; un collègue propose de passer à 5 000 arbres pour gagner en précision.
3. Un gradient boosting avec un taux d'apprentissage de 0,3 et des arbres de profondeur 10 voit sa perte de validation remonter après 15 arbres.
4. Un gradient boosting de souches (profondeur 1) obtient la même erreur, médiocre, sur l'entraînement et sur la validation, même avec 2 000 arbres.
5. Une forêt aléatoire de régression prédit des prix de logements : elle n'a jamais prédit plus de 900 000 €, alors que le marché a augmenté et que de nouveaux biens dépassent ce prix.

### Correction

1. Variance : limiter la profondeur ou la taille minimale des feuilles, élaguer, ou, mieux, passer à une forêt.
2. Ajouter des arbres ne fait pas surapprendre, mais le gain au-delà de quelques centaines est négligeable : on paie dix fois plus de calcul pour rien. Mieux vaut régler `max_features` ou travailler les variables.
3. Variance : baisser le taux d'apprentissage (0,05), réduire la profondeur (3 à 6), ajouter du sous-échantillonnage, et garder l'arrêt précoce.
4. Biais : des souches ne captent aucune interaction entre variables. Augmenter la profondeur (3 à 6), ou ajouter des variables plus informatives.
5. Ni l'un ni l'autre : les arbres ne savent pas extrapoler, chaque feuille prédit une moyenne de prix déjà vus. Il faut modéliser la tendance autrement (prédire un prix au mètre carré, corriger de l'inflation, ou combiner avec un modèle linéaire).

## Exercice 3 — Série mélangée : à quel score se fier ?

Une équipe rapporte quatre chiffres pour le même projet de détection de fraude (semaine 17). Pour chacun, dites s'il est une estimation honnête de la performance future, et pourquoi.

1. L'AUC hors sac d'une forêt aléatoire : 0,91.
2. L'AUC du meilleur modèle XGBoost sur le jeu de validation qui a servi à l'arrêt précoce et à choisir la profondeur : 0,93.
3. L'AUC de ce même modèle sur un test tiré au hasard parmi des transactions de la même période que l'entraînement, alors que plusieurs transactions d'un même fraudeur figurent dans les deux : 0,95.
4. L'AUC sur les transactions du mois suivant, jamais utilisées : 0,88.

### Correction

1. Plutôt honnête : chaque exemple est évalué par les arbres qui ne l'ont pas vu, comme en validation croisée. Mais si l'on s'en sert pour choisir des réglages, elle devient légèrement optimiste.
2. Optimiste : ce jeu a servi à choisir le nombre d'arbres et la profondeur. C'est un score de sélection, pas de généralisation.
3. Trompeuse : c'est une fuite (semaine 15). Le modèle reconnaît les habitudes d'un fraudeur déjà vu, au lieu de détecter un fraudeur nouveau. Il faudrait découper par client (`GroupKFold`) et dans le temps.
4. La plus honnête : des données futures, jamais utilisées, comme en production. C'est le chiffre à annoncer.

## Exercice 4 — Série mélangée : un boosting robuste

On remplace l'erreur quadratique par l'erreur absolue $L = |y - F|$, moins sensible aux valeurs aberrantes.

1. Que vaut la dérivée de $L$ par rapport à $F$ (pour $y \neq F$) ? En déduire les pseudo-résidus.
2. Quelle constante $F_0$ minimise $\sum_i |y_i - F_0|$ ? Calculez-la pour $y = 2, 3, 3, 4, 50$, et comparez avec la moyenne.
3. Calculez les pseudo-résidus de ces cinq valeurs avec ce $F_0$. Quelle est l'influence de la valeur 50 sur le premier arbre, comparée à celle qu'elle aurait avec l'erreur quadratique ?

### Correction

1. $\dfrac{\partial L}{\partial F} = -\text{signe}(y - F)$ : les pseudo-résidus valent $\text{signe}(y_i - F(\vec{x}_i))$, soit $+1$ ou $-1$.
2. La **médiane** : elle minimise la somme des écarts absolus. Ici, la médiane vaut 3, la moyenne 12,4, tirée vers le haut par la valeur aberrante.
3. Avec $F_0 = 3$ : $-1, 0, 0, +1, +1$ (en prenant 0 pour $y = F$). La valeur 50 compte comme n'importe quel exemple au-dessus de la prédiction. Avec l'erreur quadratique et $F_0 = 12{,}4$, les résidus vaudraient $-10{,}4 ;\ -9{,}4 ;\ -9{,}4 ;\ -8{,}4 ;\ +37{,}6$ : la valeur aberrante dominerait le premier arbre. C'est l'intérêt des pertes robustes (`loss="absolute_error"` ou `"huber"` dans scikit-learn).
