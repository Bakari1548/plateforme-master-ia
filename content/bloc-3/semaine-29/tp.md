## TP — Prévoir le prix du mil, puis lire des textes

**Objectif :** prévoir le prix mensuel du mil à Kaolack avec des références naïves, des modèles ARIMA et un LSTM, en validant sans jamais utiliser le futur ; puis entraîner des embeddings de mots sur les textes du parcours et les explorer. Vous réutilisez la boucle d'entraînement de la semaine 25 et l'arrêt précoce de la semaine 26.

Méthode **PRIMM** : avant chaque exécution, écrivez votre prédiction dans le notebook.

### Étapes

1. **Les données.** Téléchargez le fichier « Senegal - Food Prices » du PAM sur Humanitarian Data Exchange. Supprimez la ligne d'étiquettes HXL (`#date`, …), gardez le mil au détail sur le marché de Kaolack, faites la moyenne par mois et interpolez les mois manquants (dites lesquels). Tracez la série et le profil saisonnier moyen (écart de chaque mois à la moyenne de son année).
2. **Prédire, puis exécuter : les références.** Sur les 36 derniers mois, prévus un par un à partir du passé seulement, laquelle des quatre références gagnera : naïve, naïve saisonnière, moyenne du passé, régression linéaire sur 12 retards ? Calculez leurs MAE.
3. **Investiguer : la validation.** Sur les 202 premiers mois, comparez la MAE de la régression à 12 retards estimée par `KFold` mélangé et par `TimeSeriesSplit` (5 plis) au test final. Laquelle est la plus honnête ?
4. **Investiguer : la stationnarité.** Test ADF sur les prix et sur leurs variations ; ACF et PACF des deux, retards 1 à 24.
5. **Modifier : ARIMA.** En prévision glissante sur les 36 derniers mois (le modèle réestimé chaque mois, ou ajusté une fois puis mis à jour avec `append`), comparez AR(1), AR(2), ARIMA(1,1,0), ARIMA(1,1,1) et SARIMA(1,1,0)(1,0,0)₁₂ à la naïve.
6. **Modifier : un LSTM.** Prévoyez la variation relative du mois suivant à partir des 12 précédentes, avec un LSTM de 8 neurones ; entraînez-le avec et sans arrêt précoce (validation sur les 24 derniers mois d'entraînement), sur 5 graines. Comparez à la naïve.
7. **Créer : des embeddings.** Construisez un corpus avec les cours des semaines 1 à 27 (retirez code, formules et liens ; découpez en phrases). Entraînez word2vec (skip-gram, dimension 100, fenêtre 5, `min_count=5`, 20 époques, `seed=0`, `workers=1`). Cherchez les voisins de cinq mots, cinq similarités et une analogie ; projetez 40 mots par ACP.
8. **Créer : la synthèse.** En une demi-page : quel modèle de prévision recommandez-vous pour le mil, et pourquoi ? Que faudrait-il pour qu'un réseau récurrent devienne intéressant ?

### Résultat attendu

- 238 mois, de janvier 2007 à octobre 2026 ; avril et mai 2026 interpolés. Moyenne de 214 FCFA/kg, maximum de 475 en septembre 2022 ; soudure : septembre environ 9 % au-dessus de la moyenne annuelle, février 10 % en dessous.
- MAE sur les 36 derniers mois : naïve 18,1 ; régression à 12 retards 19,8 ; moyenne du passé 35,9 ; naïve saisonnière 67,6 FCFA/kg.
- Validation de la régression : `KFold` mélangé 15,2, `TimeSeriesSplit` 18,2, test 19,8 : la validation mélangée est trop optimiste.
- ADF : $p \approx 0{,}50$ sur les prix, $p < 0{,}001$ sur les variations. ACF des prix : 0,92 au retard 1 ; PACF : 0,93 puis presque nulle.
- MAE glissante : AR(1) 17,9 ; AR(2) 18,4 ; ARIMA(1,1,0) 19,1 ; ARIMA(1,1,1) 19,4 ; SARIMA 18,4 ; naïve 18,1.
- LSTM : sans arrêt précoce, nettement moins bon que la naïve (26,1 avec 16 neurones et 150 époques dans le cours) ; avec arrêt précoce, environ 18,4, au niveau de la naïve sans la battre.
- Embeddings : vocabulaire d'environ 2 700 mots ; similarités ridge/lasso 0,76, ligne/colonne 0,70, précision/rappel 0,65 ; les mots se regroupent par thème sur la carte.
