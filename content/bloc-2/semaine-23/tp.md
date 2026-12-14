## TP — Projet du bloc, seconde partie : analyser, rapporter, présenter

**Objectif :** terminer le projet des points d'eau de la Sierra Leone. À la fin de la semaine, votre dépôt `bloc-2/projet/` contient l'analyse des erreurs du modèle retenu, un rapport technique complet avec sa fiche de modèle, et l'enregistrement de votre présentation. C'est le livrable du bloc.

Comme en semaine 22, chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans le `README` ou dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. **Les prédictions hors pli.** Dans `src/analyser.py`, calculez avec `cross_val_predict` les scores hors pli du modèle retenu en semaine 22, avec votre schéma principal (par chefferie), et enregistrez-les dans `results/scores_hors_pli.csv`. Prédisez : la PR-AUC calculée sur toutes les prédictions réunies sera-t-elle plus haute ou plus basse que la moyenne des plis ?
2. **Les erreurs par district.** Simulez la visite des 20 % de points aux scores les plus élevés. Pour chaque district, calculez la part de pannes, la panne prédite moyenne, la ROC-AUC, la part des points visités et la part des pannes trouvées. Prédisez d'abord le district où le modèle sera le moins bon.
3. **Les pannes manquées.** Comparez les pannes trouvées et les pannes manquées selon la technologie, le gestionnaire, la source et le milieu (cours 1, exercice 2). Écrivez trois lignes sur ce qui distingue les pannes manquées.
4. **L'interprétation.** Calculez l'importance par permutation sur un pli (PR-AUC, 10 répétitions), puis l'importance du groupe des variables de position, permutées ensemble. Retirez les variables qui servent à mémoriser et réévaluez le modèle. Prédisez si la PR-AUC par chefferie va monter ou baisser.
5. **L'équité.** Comparez la règle nationale (20 % des points du pays) et la règle par district (20 % des points de chaque district) : pannes trouvées au total, précision, part des pannes trouvées dans le district le moins bien servi. Faites la figure à deux panneaux du cours 1.
6. **Le jeu synthétique.** Exécutez `generer()` (cours 1) et retrouvez les quatre estimations de l'effet de l'eau améliorée. Ajoutez l'erreur de mesure sur la richesse (cours 1, exercice 3). Gardez ce travail dans un notebook séparé, intitulé « Jeu SYNTHÉTIQUE », et ne le mélangez jamais aux données réelles.
7. **Le rapport.** Rédigez `rapport.md` avec le plan du cours 2 : résumé pour décideur (une demi-page), question, données (avec la section « Provenance et licence »), méthode, résultats avec incertitude, limites et risques, recommandations, annexes. Ajoutez la fiche de modèle (cours 2, exercice 2), recalculée pour votre modèle final. Faites relire le résumé par quelqu'un qui n'a pas suivi le cours.
8. **La reproductibilité.** Un camarade (ou vous-même, dans un dossier vide) clone le dépôt, télécharge le fichier HDX en suivant le `README`, lance les scripts dans l'ordre et retrouve les chiffres du rapport. Notez les écarts éventuels et corrigez-les.
9. **La présentation.** Préparez six diapositives (cours 3), répétez deux fois chronomètre en main, puis enregistrez une présentation de dix minutes. Faites-vous poser au moins cinq questions de la liste du cours 3, sans notes, et enregistrez aussi vos réponses.

**Variante sénégalaise.** Si vous avez suivi la variante des prix alimentaires, menez les étapes 1 à 5 et 7 à 9 sur votre modèle de prévision : erreurs par marché et par région, mois où la prévision échoue le plus (soudure, chocs de prix), comparaison à la prévision naïve, et la licence CC BY-IGO dans la section « Provenance et licence ». Les résultats attendus ci-dessous concernent le projet principal.

### Résultat attendu

- Pour la logistique avec toutes les variables, la PR-AUC calculée sur les 18 014 prédictions hors pli vaut 0,395 (moyenne des plis : 0,409). En visitant 3 603 points, le modèle trouve 31,7 % des pannes (1 557 sur 4 906). Par district, la ROC-AUC va de 0,511 (Kailahun) à 0,699 (Bo) ; le modèle visite 45,6 % des points de Kambia et 4,8 % de ceux de Kono.
- Les pannes manquées sont surtout des pompes India Mark (49 %) et des points en gestion communautaire (61 %) ; les pannes trouvées, plus souvent des pompes non précisées et des points sans gestionnaire (34 %).
- La source d'eau et le gestionnaire sont les variables les plus importantes par permutation ; la chefferie a une importance nulle, et permuter ensemble les variables de position améliore la PR-AUC de 0,010. Sans latitude, longitude ni chefferie, la logistique passe à 0,421 de PR-AUC par chefferie (plis de 0,383 à 0,456) et trouve 34,4 % des pannes, avec 46,8 % de visites utiles.
- Règle nationale : 34,4 % des pannes trouvées, mais seulement 12,0 % à Tonkolili. Règle par district : 31,0 % au total, 42,2 % de visites utiles, et au moins 21,7 % des pannes trouvées dans chaque district.
- Jeu synthétique : −16,0 points (brut), −13,9 (sans la richesse), −4,0 avec un intervalle bootstrap d'environ $[-6{,}7 ; -1{,}6]$ (avec la richesse), pour un effet vrai de −3,6 ; avec la richesse bruitée, environ −8,4.
- Test externe du modèle final : sur le relevé d'Inter Aide (Bombali, 2020), PR-AUC 0,549 pour 27,3 % de pannes et 40,7 % des pannes trouvées en visitant 20 % des points ; sur celui de GOAL (Kenema, 2010), 20,1 % des pannes trouvées, soit le hasard.
