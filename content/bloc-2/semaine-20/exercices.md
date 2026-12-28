## Exercice 1 — Série mélangée : quelle méthode pour quel problème ?

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 6, 11, 15 et 18.

Pour chaque situation, proposez une méthode de la semaine et justifiez en une phrase.

1. Regrouper 2 millions de clients en une dizaine de segments à peu près sphériques, chaque nuit.
2. Trouver des zones de forte activité sur une carte de positions GPS de taxis, de formes irrégulières, avec beaucoup de positions isolées sans intérêt.
3. Regrouper 300 gènes et montrer à des biologistes comment les groupes s'emboîtent à plusieurs échelles.
4. Segmenter des patients et donner, pour chacun, la probabilité d'appartenir à chaque segment.
5. Montrer à une équipe produit une image de 50 000 avis clients, représentés par des plongements de dimension 384, pour repérer des thèmes.

### Correction

1. Les **K-means** (éventuellement en version par mini-lots, `MiniBatchKMeans`) : leur coût est linéaire en $n$, et les groupes recherchés sont ronds.
2. **DBSCAN** (ou HDBSCAN) : il suit des formes quelconques et classe les positions isolées comme du bruit, sans fixer le nombre de zones.
3. Le **clustering hiérarchique** : le dendrogramme montre les regroupements à toutes les échelles, et 300 points restent un petit problème.
4. Un **mélange gaussien** : ses responsabilités sont précisément ces probabilités d'appartenance.
5. Une **ACP** à une cinquantaine de composantes, puis **UMAP** (ou t-SNE) en deux dimensions : la carte montrera des îlots d'avis semblables. Il faudra ensuite lire des avis de chaque îlot, et ne pas interpréter les tailles ni les distances entre îlots.

## Exercice 2 — Série mélangée : la distance dépend des unités

Trois clients sont décrits par leur nombre de transactions par mois et leur montant moyen (en FCFA) : A (20 ; 15 000), B (25 ; 16 000) et C (60 ; 15 000).

1. Calculez les distances euclidiennes $d(A, B)$ et $d(A, C)$ sur les données brutes. Quel client est le plus proche de A ?
2. Sur l'ensemble des clients, l'écart-type des transactions vaut 20 et celui des montants 10 000. Recalculez les deux distances après standardisation (les moyennes s'éliminent dans les différences).
3. Lequel des deux résultats correspond à l'intuition ? Quelles méthodes vues depuis la semaine 18 sont sensibles à ce problème ?

### Correction

1. $d(A, B) = \sqrt{5^2 + 1\,000^2} \approx 1\,000$ et $d(A, C) = \sqrt{40^2 + 0^2} = 40$ : sur les données brutes, C est vingt-cinq fois plus proche de A que B.
2. $d(A, B) = \sqrt{(5/20)^2 + (1\,000/10\,000)^2} = \sqrt{0{,}0625 + 0{,}01} \approx 0{,}27$ et $d(A, C) = 40/20 = 2$.
3. Le second : A et B se ressemblent sur les deux variables, alors que C fait trois fois plus de transactions. Sur les données brutes, un écart de 1 000 FCFA, banal, pèse plus qu'un triplement de l'activité. Toutes les méthodes fondées sur des distances ou des variances y sont sensibles : les $k$ plus proches voisins et les SVM à noyau gaussien (semaine 18), les K-means, le clustering hiérarchique, DBSCAN, l'ACP, t-SNE et UMAP. Les arbres (semaine 19), eux, ne le sont pas.

## Exercice 3 — Série mélangée : EM avec une seule composante

On applique l'algorithme EM à un « mélange » d'une seule gaussienne, sur les quatre valeurs 2, 4, 6, 8, en partant de $\mu = 0$ et $\sigma = 1$.

1. Que valent les responsabilités à l'étape E ?
2. Que donnent les formules de l'étape M ? Combien d'itérations faut-il pour converger ?
3. Comparez avec l'estimateur du maximum de vraisemblance de la semaine 11. Pourquoi la variance obtenue diffère-t-elle de la variance « corrigée » calculée par `np.var(x, ddof=1)` ?

### Correction

1. Avec une seule composante, chaque point vient forcément d'elle : toutes les responsabilités valent 1, quels que soient les paramètres.
2. $\mu = \tfrac{2 + 4 + 6 + 8}{4} = 5$ et $\sigma^2 = \tfrac{9 + 1 + 1 + 9}{4} = 5$. Une seule itération suffit : la suivante redonne les mêmes valeurs.
3. Ce sont exactement les estimateurs du maximum de vraisemblance d'une loi normale : la moyenne empirique et la variance divisée par $n$. La variance corrigée divise par $n - 1$ : $\tfrac{20}{3} \approx 6{,}67$. L'estimateur du maximum de vraisemblance est biaisé (il sous-estime la variance en moyenne), mais l'écart disparaît quand $n$ grandit. EM généralise donc le maximum de vraisemblance au cas où une partie de l'information (le groupe) manque.

## Exercice 4 — Série mélangée : de la SVD à la variance expliquée

Une matrice de données centrée $X$ compte $n = 101$ exemples et 3 variables. Ses valeurs singulières sont 30, 20 et 10.

1. Les variances des composantes principales valent $\lambda_k = \dfrac{s_k^2}{n - 1}$ (semaine 6). Calculez-les, ainsi que la variance totale.
2. Calculez la part de variance expliquée par chaque composante, puis la part cumulée.
3. On projette les données sur les deux premières composantes. Que vaut l'erreur de reconstruction moyenne ? Pourquoi une carte t-SNE de ces données n'apporterait-elle sans doute pas grand-chose de plus qu'un plan principal ?

### Correction

1. $\lambda_1 = \tfrac{900}{100} = 9$, $\lambda_2 = \tfrac{400}{100} = 4$, $\lambda_3 = \tfrac{100}{100} = 1$ ; variance totale : 14.
2. Parts : $\tfrac{9}{14} \approx 64{,}3$ %, $\tfrac{4}{14} \approx 28{,}6$ %, $\tfrac{1}{14} \approx 7{,}1$ % ; cumulées : 64,3 %, 92,9 % et 100 %.
3. L'erreur de reconstruction moyenne vaut la variance jetée, $\lambda_3 = 1$, soit 7,1 % de la variance totale (en divisant par $n - 1$, comme les $\lambda_k$). Avec seulement 3 variables, dont 93 % de la variance tient dans un plan, le plan principal montre déjà presque tout ; t-SNE et UMAP servent surtout en grande dimension, quand la structure est non linéaire et répartie sur beaucoup de directions. Ils pourraient même créer des îlots artificiels.
