## TP — Compresser une image et réduire des données avec la SVD

**Objectif :** mettre en œuvre les valeurs propres et la SVD sur deux vrais usages : la compression d'une image, et l'analyse en composantes principales d'un jeu de données de chiffres manuscrits.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-06.ipynb` dans votre dépôt.
2. **La méthode de la puissance.** Écrivez une fonction qui part d'un vecteur au hasard et le multiplie encore et encore par une matrice $A$, en le renormalisant à chaque étape (cours 2). Prédisez vers quoi il converge pour $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$, puis comparez avec `np.linalg.eig`.
3. **Une chaîne de Markov.** Construisez la matrice de transition d'un petit réseau de 5 pages de votre choix et calculez leur PageRank de deux façons : avec le vecteur propre de valeur propre 1, et avec 100 itérations.
4. **Charger une image.** Chargez une photo en niveaux de gris (par exemple `skimage.data.camera()`, ou votre propre image convertie en gris). Affichez-la, ainsi que la courbe de ses valeurs singulières en échelle logarithmique. Prédisez combien de valeurs singulières « comptent ».
5. **Compresser.** Affichez les approximations de rang 1, 5, 20, 50 et 100, avec pour chacune la place mémoire et l'erreur relative (cours 5). À partir de quel rang l'image vous semble-t-elle correcte ?
6. **ACP sur des chiffres manuscrits.** Chargez `sklearn.datasets.load_digits()` : 1 797 images de $8 \times 8$ pixels, soit 64 variables. Centrez les données et calculez la SVD. Prédisez combien de composantes il faut pour expliquer 90 % de la variance, puis tracez la variance expliquée cumulée.
7. **Visualiser.** Projetez les chiffres sur les deux premières composantes et faites un nuage de points coloré par le chiffre (0 à 9). Quels chiffres se séparent bien, lesquels se mélangent ? Vérifiez que `sklearn.decomposition.PCA(2)` donne le même nuage, au signe près.
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La méthode de la puissance converge vers la direction de $(1, 1)$, le vecteur propre de la plus grande valeur propre (5).
- Les deux calculs du PageRank donnent le même vecteur, dont les composantes somment à 1.
- Les valeurs singulières d'une photo décroissent vite au début, puis lentement ; vers le rang 50, l'image est déjà très lisible pour une fraction de la place.
- Pour les chiffres, une vingtaine de composantes suffisent pour 90 % de la variance, au lieu de 64.
- Sur le nuage en deux dimensions, des chiffres comme 0, 4 ou 6 forment des groupes nets, d'autres (comme 3, 5, 8) se chevauchent ; le nuage de scikit-learn est identique au signe près.
