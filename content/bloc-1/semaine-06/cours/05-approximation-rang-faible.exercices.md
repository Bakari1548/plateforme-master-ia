## Exercice 1 — Approcher une matrice par le rang 1 (guidé)

Soit $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, de valeurs singulières $\sqrt{45}$ et $\sqrt{5}$, avec $\vec{u}_1 = \tfrac{1}{\sqrt{10}}(1, 3)$ et $\vec{v}_1 = \tfrac{1}{\sqrt{2}}(1, 1)$ (cours 4).

1. Calculez $A_1 = \sigma_1\vec{u}_1\vec{v}_1^T$.
2. Calculez l'erreur $\|A - A_1\|$ de deux façons : avec la formule d'Eckart-Young, et en calculant la matrice $A - A_1$.
3. Quelle part de l'« énergie » de $A$ le rang 1 conserve-t-il ?

### Correction

1. $\sigma_1\vec{u}_1\vec{v}_1^T = \sqrt{45} \times \tfrac{1}{\sqrt{20}}\begin{pmatrix} 1 & 1 \\ 3 & 3 \end{pmatrix} = 1{,}5\begin{pmatrix} 1 & 1 \\ 3 & 3 \end{pmatrix} = \begin{pmatrix} 1{,}5 & 1{,}5 \\ 4{,}5 & 4{,}5 \end{pmatrix}$, car $\sqrt{45/20} = \sqrt{2{,}25} = 1{,}5$.
2. Eckart-Young : l'erreur vaut $\sigma_2 = \sqrt{5} \approx 2{,}24$. Directement : $A - A_1 = \begin{pmatrix} 1{,}5 & -1{,}5 \\ -0{,}5 & 0{,}5 \end{pmatrix}$, et $\sqrt{2{,}25 + 2{,}25 + 0{,}25 + 0{,}25} = \sqrt{5}$ ✓.
3. $\dfrac{45}{45 + 5} = 90\,\%$.

## Exercice 2 — Compresser une image (à compléter)

On compresse une image de $200 \times 300$ pixels.

1. Complétez : l'image d'origine contient $\ldots$ nombres ; au rang $k$, on en stocke $k \times (\ldots + \ldots + 1)$.
2. À partir de quel rang la compression ne fait-elle plus gagner de place ?
3. Écrivez une fonction `compresser(image, k)` avec `np.linalg.svd`, testez-la sur une image en niveaux de gris de votre choix (par exemple `plt.imread` sur une photo, convertie en gris), et affichez l'erreur relative pour $k = 5, 20, 50$.

### Correction

1. $200 \times 300 = 60\,000$ nombres ; au rang $k$, $k \times (200 + 300 + 1) = 501\,k$.
2. Il faut $501\,k < 60\,000$, soit $k < 119{,}8$ : au-delà du rang 119, on ne gagne plus de place.
3. ```python
   def compresser(image, k):
       U, s, Vt = np.linalg.svd(image, full_matrices=False)
       return U[:, :k] @ np.diag(s[:k]) @ Vt[:k]

   for k in (5, 20, 50):
       erreur = np.linalg.norm(image - compresser(image, k)) / np.linalg.norm(image)
       print(k, round(erreur, 3))
   ```
   L'erreur diminue quand $k$ augmente ; une photo réelle demande en général un rang plus élevé que le paysage simple du cours.

## Exercice 3 — Une ACP sur des notes (libre)

Six élèves ont des notes sur 20 en mathématiques, physique et français :

| Élève | Maths | Physique | Français |
| ----- | ----- | -------- | -------- |
| 1     | 15    | 14       | 10       |
| 2     | 12    | 13       | 11       |
| 3     | 8     | 9        | 14       |
| 4     | 17    | 16       | 9        |
| 5     | 10    | 10       | 13       |
| 6     | 13    | 12       | 12       |

1. Centrez les colonnes, calculez la SVD, et donnez la part de variance expliquée par chaque composante.
2. Interprétez la première composante principale.
3. Combien de composantes faut-il pour expliquer au moins 90 % de la variance ? Projetez les élèves sur ces composantes.

### Correction

1. La part de variance expliquée vaut environ $[0{,}984;\ 0{,}015;\ 0{,}001]$.
2. La première composante vaut environ $\pm(0{,}72;\ 0{,}57;\ -0{,}41)$ : les maths et la physique dans un sens, le français dans l'autre. Elle oppose les profils « scientifiques » aux profils « littéraires ».
3. Une seule composante suffit (98 %). Les coordonnées des élèves sur cette composante classent les élèves du plus littéraire au plus scientifique (au signe près) : l'élève 4 et l'élève 3 sont aux deux extrêmes.
