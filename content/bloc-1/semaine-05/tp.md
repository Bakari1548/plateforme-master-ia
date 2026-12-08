## TP — Similarités, projections et première régression

**Objectif :** coder les outils de la semaine (similarité cosinus, normes, Gram-Schmidt, projection), puis entraîner votre première régression linéaire par les moindres carrés et vérifier sa géométrie.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-1/semaine-05.ipynb` dans votre dépôt.
2. **Similarité cosinus.** Écrivez `similarite_cosinus(u, v)` (cours 1). Reprenez le tableau des notes de films de l'exercice 3 du cours 1, ajoutez deux spectateurs de votre choix, et affichez la matrice des similarités entre tous les spectateurs. Prédisez d'abord quels spectateurs se ressemblent le plus.
3. **Normes et échelles.** Tirez 200 clients au hasard avec `rng = np.random.default_rng(0)` : un âge entre 18 et 70 ans et un salaire entre 50 000 et 1 000 000 F. Pour un client donné, cherchez son plus proche voisin en distance L2, avant puis après standardisation des deux colonnes (cours 2). Prédisez si le voisin change.
4. **Gram-Schmidt.** Écrivez `gram_schmidt(A)`, qui renvoie une matrice $Q$ dont les colonnes sont orthonormées (cours 3). Testez-la sur une matrice $5 \times 3$ au hasard : vérifiez `np.allclose(Q.T @ Q, np.eye(3))`, puis comparez avec `np.linalg.qr` au signe près.
5. **Projection.** Écrivez `projeter(A, b)`, qui renvoie la projection de `b` sur l'image de `A` avec les équations normales (cours 4). Vérifiez sur trois exemples que le reste est orthogonal aux colonnes de `A`, et que projeter deux fois ne change rien.
6. **Première régression.** Générez 50 points selon $y = 3 + 2x + \text{bruit}$, avec $x$ entre 0 et 10 et un bruit `rng.normal(0, 2, 50)`. Prédisez les coefficients que vous allez trouver, puis calculez la droite des moindres carrés avec vos équations normales, avec `np.linalg.lstsq` et avec `np.polyfit` (cours 5). Tracez les points et la droite.
7. **Les résidus.** Calculez les résidus, vérifiez que leur somme est nulle et qu'ils sont orthogonaux à la colonne des $x$, puis tracez leur histogramme. Enfin, remplacez un point par une valeur aberrante ($y = 60$) et observez de combien la pente change.
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La matrice des similarités est symétrique, avec des 1 sur la diagonale ; Awa et Moussa sont très proches (environ 0,95).
- Sans standardisation, le plus proche voisin est choisi presque uniquement d'après le salaire ; après standardisation, l'âge compte aussi, et le voisin change dans la plupart des cas.
- `gram_schmidt` donne une matrice orthogonale, avec les mêmes colonnes que `np.linalg.qr` au signe près.
- Les trois méthodes de régression donnent la même droite, proche de $y = 3 + 2x$ sans être exactement elle, à cause du bruit.
- Les résidus somment à 0 (aux arrondis près) ; une seule valeur aberrante modifie nettement la pente.
