## Exercice 1 — Produit scalaire et angle (guidé)

Soit $\vec{u} = (3, -1)$ et $\vec{v} = (1, 2)$.

1. Calculez $\vec{u} \cdot \vec{v}$.
2. Calculez $\|\vec{u}\|$ et $\|\vec{v}\|$.
3. Déduisez-en $\cos\theta$, puis une valeur approchée de l'angle $\theta$ avec `np.degrees(np.arccos(...))`.
4. L'angle est-il aigu, droit ou obtus ? Était-ce prévisible dès la question 1 ?

### Correction

1. $\vec{u} \cdot \vec{v} = 3 \times 1 + (-1) \times 2 = 3 - 2 = 1$.
2. $\|\vec{u}\| = \sqrt{9 + 1} = \sqrt{10}$ et $\|\vec{v}\| = \sqrt{1 + 4} = \sqrt{5}$.
3. $\cos\theta = \dfrac{1}{\sqrt{10}\sqrt{5}} = \dfrac{1}{\sqrt{50}} \approx 0{,}141$, donc $\theta \approx 81{,}9°$.
4. L'angle est aigu, de peu. C'était prévisible : le produit scalaire est positif, donc $\cos\theta > 0$.

## Exercice 2 — Trouver un vecteur perpendiculaire (à compléter)

On cherche les vecteurs $(x, y)$ perpendiculaires à $\vec{a} = (2, 5)$.

1. Complétez : $(2, 5) \cdot (x, y) = \ldots x + \ldots y$, et cette quantité doit valoir $\ldots$
2. Vérifiez que $(5, -2)$ convient. Proposez-en un autre.
3. Plus généralement, montrez que $(-b, a)$ est toujours perpendiculaire à $(a, b)$.
4. Pour quelle valeur de $k$ les vecteurs $(k, 3)$ et $(2, 5)$ sont-ils perpendiculaires ?

### Correction

1. $(2, 5) \cdot (x, y) = 2x + 5y$, qui doit valoir $0$.
2. $2 \times 5 + 5 \times (-2) = 10 - 10 = 0$ ✓. Tout multiple convient aussi, par exemple $(-5, 2)$ ou $(10, -4)$.
3. $(a, b) \cdot (-b, a) = -ab + ba = 0$. C'est d'ailleurs l'image de $(a, b)$ par la rotation de 90° : tourner d'un quart de tour donne un vecteur perpendiculaire.
4. $2k + 15 = 0$, donc $k = -7{,}5$.

## Exercice 3 — Recommander un film (libre)

Trois spectateurs ont noté quatre films de 0 à 5 (0 : pas vu) :

| Spectateur | Film A | Film B | Film C | Film D |
| ---------- | ------ | ------ | ------ | ------ |
| Awa        | 5      | 4      | 0      | 1      |
| Moussa     | 4      | 5      | 1      | 0      |
| Fatou      | 0      | 1      | 5      | 4      |

1. Calculez la similarité cosinus entre Awa et Moussa, puis entre Awa et Fatou (à la main ou avec NumPy).
2. Quel spectateur ressemble le plus à Awa ?
3. Fatou n'a pas vu le film A. Faut-il le lui recommander ? Justifiez avec vos calculs.

### Correction

1. Awa · Moussa $= 20 + 20 + 0 + 0 = 40$ ; $\|\text{Awa}\| = \sqrt{25 + 16 + 0 + 1} = \sqrt{42}$ et $\|\text{Moussa}\| = \sqrt{16 + 25 + 1 + 0} = \sqrt{42}$. Similarité : $40 / 42 \approx 0{,}952$.
   Awa · Fatou $= 0 + 4 + 0 + 4 = 8$ ; $\|\text{Fatou}\| = \sqrt{0 + 1 + 25 + 16} = \sqrt{42}$. Similarité : $8 / 42 \approx 0{,}190$.
2. Moussa : leurs goûts pointent presque dans la même direction.
3. Plutôt non. Les spectateurs qui ont aimé le film A, Awa et Moussa, ont des goûts très éloignés de ceux de Fatou (similarité d'environ 0,19 avec Awa, et de $10/42 \approx 0{,}238$ avec Moussa). Fatou aime C et D, que les deux autres n'ont pas aimés. C'est le principe du **filtrage collaboratif** : on recommande ce qu'aiment les personnes qui nous ressemblent.
