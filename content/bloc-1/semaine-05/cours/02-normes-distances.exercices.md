## Exercice 1 — Trois normes, trois distances (guidé)

Soit $\vec{p} = (2, 7)$ et $\vec{q} = (5, 3)$.

1. Calculez la différence $\vec{p} - \vec{q}$.
2. Calculez les distances L1, L2 et L∞ entre $\vec{p}$ et $\vec{q}$.
3. Vérifiez que $d_\infty \leq d_2 \leq d_1$.
4. Normalisez le vecteur $\vec{p} - \vec{q}$ et vérifiez que sa norme L2 vaut 1.

### Correction

1. $\vec{p} - \vec{q} = (-3, 4)$.
2. $d_1 = 3 + 4 = 7$ ; $d_2 = \sqrt{9 + 16} = 5$ ; $d_\infty = 4$.
3. $4 \leq 5 \leq 7$ ✓.
4. $\dfrac{(-3, 4)}{5} = (-0{,}6;\ 0{,}8)$, et $\sqrt{0{,}36 + 0{,}64} = 1$ ✓.

## Exercice 2 — Le plus proche voisin (à compléter)

On veut classer un nouveau fruit $N$ de 8 cm de diamètre et 150 g, d'après trois fruits connus.

| Fruit | Diamètre (cm) | Masse (g) | Espèce       |
| ----- | ------------- | --------- | ------------ |
| $F_1$ | 7             | 160       | orange       |
| $F_2$ | 9             | 140       | pamplemousse |
| $F_3$ | 8             | 120       | orange       |

1. Complétez les distances L1 : $d_1(N, F_1) = |8 - 7| + |150 - \ldots| = \ldots$, puis $d_1(N, F_2)$ et $d_1(N, F_3)$.
2. Quel est le plus proche voisin de $N$ en distance L1 ? Quelle espèce prédit-on ?
3. Quelle colonne domine le calcul ? Pourquoi est-ce un problème ?

### Correction

1. $d_1(N, F_1) = |8 - 7| + |150 - 160| = 1 + 10 = 11$ ; $d_1(N, F_2) = 1 + 10 = 11$ ; $d_1(N, F_3) = 0 + 30 = 30$.
2. Égalité entre $F_1$ et $F_2$ : la distance ne permet pas de trancher entre orange et pamplemousse.
3. La masse, exprimée en grammes, a des écarts dix fois plus grands que le diamètre : elle décide presque seule. Il faudrait standardiser les deux colonnes avant de calculer les distances, pour que le diamètre compte autant que la masse.

## Exercice 3 — L1 contre L2 (libre)

Les erreurs d'un premier modèle sont $(2, 2, 2, 2)$, celles d'un second $(0, 0, 0, 8)$.

1. Calculez la MAE et la RMSE de chaque modèle.
2. Quel modèle préfère la MAE ? Et la RMSE ?
3. Pour prévoir la quantité de médicaments à livrer à un dispensaire, où une seule grosse erreur peut provoquer une rupture de stock, quelle mesure choisiriez-vous ?

### Correction

1. Premier modèle : MAE $= 2$, RMSE $= \sqrt{(4 + 4 + 4 + 4)/4} = 2$. Second modèle : MAE $= 8/4 = 2$, RMSE $= \sqrt{64/4} = 4$.
2. La MAE ne les départage pas (2 et 2). La RMSE préfère nettement le premier (2 contre 4), car elle pénalise fortement la grosse erreur de 8.
3. La RMSE, ou toute mesure de type L2 : elle signale les modèles qui font de rares mais grosses erreurs, ici les plus dangereuses.
