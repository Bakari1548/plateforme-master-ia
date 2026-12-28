## Exercice 1 — Reconnaître la méthode (guidé)

Pour chaque situation, dites quelle notion du bloc s'applique et ce qu'il faut faire. Indiquez la semaine.

1. Un modèle a 99 % d'exactitude sur l'entraînement et 71 % en validation croisée.
2. On veut prédire le prix d'un logement avec 300 variables, dont beaucoup sont probablement inutiles.
3. Un détecteur de fraude a 98 % d'exactitude ; 1 % des transactions sont frauduleuses.
4. On standardise toutes les données, puis on fait une validation croisée.
5. Une carte t-SNE montre deux groupes très éloignés ; un collègue en conclut qu'ils sont « très différents ».
6. On veut un modèle sur données tabulaires, performant, sans trop de réglages.

### Correction

1. Surapprentissage (semaine 15) : régulariser, simplifier le modèle ou ajouter des données ; vérifier l'écart avec une courbe d'apprentissage.
2. Régularisation Lasso (semaine 16), qui met des coefficients à zéro ; régler $\lambda$ par validation croisée, après standardisation.
3. Données déséquilibrées (semaine 17) : le modèle « jamais de fraude » fait 99 %. Regarder le rappel, la précision et la PR-AUC ; ajuster le seuil au coût des erreurs.
4. Fuite (semaines 15 et 21) : la standardisation voit les données de validation. Mettre la standardisation dans un pipeline, ajusté dans chaque pli.
5. Piège de t-SNE (semaine 20) : les distances entre groupes d'une carte t-SNE ne sont pas interprétables. Vérifier avec les données d'origine (distances, ACP).
6. Gradient boosting, par exemple LightGBM ou `HistGradientBoostingClassifier` (semaine 19), avec arrêt précoce ; comparer à une régression logistique et à une référence.

## Exercice 2 — Les six diapositives (à compléter)

Complétez le titre-message de chaque diapositive de la présentation du projet des points d'eau. Chaque titre doit être une phrase qui énonce une conclusion, avec un chiffre si possible.

1. La décision : « … »
2. Les données : « … »
3. L'évaluation : « … »
4. Le résultat : « … »
5. Les erreurs et les limites : « … »
6. La recommandation : « … »

### Correction

Une proposition (d'autres formulations conviennent) :

1. « Un point d'eau sur quatre est en panne, et les équipes ne peuvent en visiter qu'un sur cinq. »
2. « 18 014 points de l'inventaire 2016 ; quatre variables qui trahissaient la panne ont été retirées. »
3. « Le modèle est jugé sur des chefferies qu'il n'a jamais vues, comme lors d'un déploiement. »
4. « En visitant 20 % des points, on trouve un tiers des pannes : 1,7 fois plus qu'au hasard. »
5. « Le modèle manque les pannes des pompes ordinaires et ne sert à rien à Kailahun. »
6. « Ordonner les visites avec le modèle, choisir la répartition par district, et collecter les dates d'entretien. »

## Exercice 3 — S'entraîner aux questions (libre)

Choisissez quatre questions de la liste du cours. Pour chacune, enregistrez-vous (téléphone ou ordinateur) en répondant en trente secondes au plus, sans notes. Réécoutez-vous, puis notez chaque réponse sur 3 points : 1 point si elle commence par la réponse, 1 point si elle donne un chiffre ou un fait précis, 1 point si elle reconnaît une limite quand il y en a une. Recommencez les réponses notées moins de 2.

### Correction

Pas de correction unique : comparez vos réponses à ces éléments, tirés du projet.

- **Métrique** : 27 % de pannes ; un modèle « tout fonctionne » aurait 73 % d'exactitude et ne trouverait aucune panne. La décision est de visiter une part fixée des points : on mesure les pannes trouvées à ce budget, et la PR-AUC pour l'ensemble du classement.
- **Schéma de validation** : le modèle doit servir dans des chefferies nouvelles ; la validation aléatoire faisait passer la forêt de 0,41 à 0,60 de PR-AUC en récompensant la mémorisation des voisins.
- **Règle simple** : le taux du district donne 0,32 de PR-AUC, le modèle 0,42, le hasard 0,28 ; le modèle bat la règle dans chacun des cinq plis, de 0,05 à 0,13.
- **Choix du modèle** : par chefferie, logistique et boosting font jeu égal (différences de signe variable) ; on garde le plus simple et le plus lisible.
- **Changement des données** : sur le relevé de Bombali en 2020, le modèle reste utile ; sur celui de Kenema en 2010, il ne fait pas mieux que le hasard. Il faudrait le réévaluer sur chaque nouvel inventaire.
- **Causalité** : non ; c'est une association, qui peut venir d'autres facteurs. Il faudrait une expérience, ou une étude causale bien conçue.
