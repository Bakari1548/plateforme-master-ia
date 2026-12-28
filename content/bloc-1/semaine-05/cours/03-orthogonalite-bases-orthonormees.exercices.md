## Exercice 1 — Coordonnées dans une base orthonormée (guidé)

Soit $\vec{u} = \tfrac{1}{\sqrt{10}}(3, 1)$ et $\vec{v} = \tfrac{1}{\sqrt{10}}(-1, 3)$, la base obtenue par Gram-Schmidt dans le cours.

1. Vérifiez que $(\vec{u}, \vec{v})$ est une base orthonormée.
2. Calculez les coordonnées de $\vec{x} = (2, 7)$ : $a = \vec{x} \cdot \vec{u}$ et $b = \vec{x} \cdot \vec{v}$.
3. Vérifiez que $a\vec{u} + b\vec{v} = \vec{x}$.
4. Vérifiez que $a^2 + b^2 = \|\vec{x}\|^2$. Pourquoi est-ce logique ?

### Correction

1. $\vec{u} \cdot \vec{v} = \tfrac{1}{10}(-3 + 3) = 0$ ; $\|\vec{u}\|^2 = \tfrac{1}{10}(9 + 1) = 1$ et $\|\vec{v}\|^2 = \tfrac{1}{10}(1 + 9) = 1$ ✓.
2. $a = \tfrac{1}{\sqrt{10}}(6 + 7) = \tfrac{13}{\sqrt{10}} \approx 4{,}11$ et $b = \tfrac{1}{\sqrt{10}}(-2 + 21) = \tfrac{19}{\sqrt{10}} \approx 6{,}01$.
3. $a\vec{u} + b\vec{v} = \tfrac{13}{10}(3, 1) + \tfrac{19}{10}(-1, 3) = \tfrac{1}{10}(39 - 19,\ 13 + 57) = (2, 7)$ ✓.
4. $a^2 + b^2 = \tfrac{169 + 361}{10} = 53$ et $\|\vec{x}\|^2 = 4 + 49 = 53$ ✓. Dans une base orthonormée, c'est le théorème de Pythagore : les coordonnées sont les côtés d'un triangle rectangle dont $\vec{x}$ est l'hypoténuse.

## Exercice 2 — Est-elle orthogonale ? (à compléter)

Soit $Q = \dfrac{1}{3}\begin{pmatrix} 2 & -2 & 1 \\ 1 & 2 & 2 \\ 2 & 1 & -2 \end{pmatrix}$.

1. Complétez : le produit scalaire des colonnes 1 et 2 vaut $\tfrac{1}{9}(2 \times (-2) + 1 \times \ldots + 2 \times \ldots) = \ldots$
2. Calculez la norme de la première colonne.
3. Vérifiez avec NumPy que $Q^TQ = I$. Que vaut $Q^{-1}$ ?
4. Calculez $\|Q\vec{x}\|$ pour $\vec{x} = (1, 2, 2)$, sans calculer $Q\vec{x}$ en détail.

### Correction

1. $\tfrac{1}{9}(2 \times (-2) + 1 \times 2 + 2 \times 1) = \tfrac{1}{9}(-4 + 2 + 2) = 0$.
2. $\tfrac{1}{3}\sqrt{4 + 1 + 4} = \tfrac{1}{3} \times 3 = 1$.
3. `np.allclose(Q.T @ Q, np.eye(3))` renvoie `True` : $Q$ est orthogonale, et $Q^{-1} = Q^T$.
4. Une matrice orthogonale conserve les longueurs : $\|Q\vec{x}\| = \|\vec{x}\| = \sqrt{1 + 4 + 4} = 3$.

## Exercice 3 — Gram-Schmidt en dimension 3 (libre)

Appliquez Gram-Schmidt aux vecteurs $\vec{a}_1 = (1, 1, 0)$, $\vec{a}_2 = (1, 0, 1)$ et $\vec{a}_3 = (0, 1, 1)$, puis comparez avec `np.linalg.qr`.

### Correction

1. $\vec{q}_1 = \tfrac{1}{\sqrt{2}}(1, 1, 0)$.
2. $\vec{a}_2 \cdot \vec{q}_1 = \tfrac{1}{\sqrt{2}}$, donc $\vec{a}_2' = (1, 0, 1) - \tfrac{1}{2}(1, 1, 0) = (\tfrac{1}{2}, -\tfrac{1}{2}, 1)$, de norme $\sqrt{\tfrac{1}{4} + \tfrac{1}{4} + 1} = \sqrt{\tfrac{3}{2}}$. D'où $\vec{q}_2 = \tfrac{1}{\sqrt{6}}(1, -1, 2)$.
3. $\vec{a}_3 \cdot \vec{q}_1 = \tfrac{1}{\sqrt{2}}$ et $\vec{a}_3 \cdot \vec{q}_2 = \tfrac{1}{\sqrt{6}}(0 - 1 + 2) = \tfrac{1}{\sqrt{6}}$. Donc $\vec{a}_3' = (0, 1, 1) - \tfrac{1}{2}(1, 1, 0) - \tfrac{1}{6}(1, -1, 2) = (-\tfrac{2}{3}, \tfrac{2}{3}, \tfrac{2}{3})$, de norme $\tfrac{2}{\sqrt{3}}$. D'où $\vec{q}_3 = \tfrac{1}{\sqrt{3}}(-1, 1, 1)$.
4. `np.linalg.qr` donne les mêmes trois directions, éventuellement avec des signes opposés. On vérifie que les trois produits scalaires deux à deux sont nuls.
