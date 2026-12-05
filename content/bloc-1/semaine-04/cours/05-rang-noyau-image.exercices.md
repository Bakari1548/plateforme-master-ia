## Exercice 1 — Image, noyau et rang d'une matrice 2 × 2 (guidé)

Soit $A = \begin{pmatrix} 1 & 3 \\ 2 & 6 \end{pmatrix}$.

1. Les colonnes sont-elles indépendantes ? Déduisez-en le rang et décrivez l'image.
2. Trouvez le noyau en résolvant $A\vec{x} = \vec{0}$.
3. Vérifiez le théorème du rang.

### Correction

1. $(3, 6) = 3 \times (1, 2)$ : les colonnes sont colinéaires, le rang vaut 1. L'image est la droite de direction $(1, 2)$, d'équation $y = 2x$.
2. $x + 3y = 0$ (la deuxième équation, $2x + 6y = 0$, en est le double). Donc $x = -3y$ ; avec $y = t$, le noyau est la droite des vecteurs $t\,(-3, 1)$. Vérification : $A\,(-3, 1) = (-3 + 3,\ -6 + 6) = (0, 0)$ ✓.
3. $\mathrm{rang} + \dim\mathrm{Ker} = 1 + 1 = 2$, le nombre de colonnes ✓.

## Exercice 2 — Une matrice rectangulaire (à compléter)

Soit $B = \begin{pmatrix} 1 & 0 & -1 \\ 0 & 1 & 2 \end{pmatrix}$, de taille $2 \times 3$ : elle envoie $\mathbb{R}^3$ dans $\mathbb{R}^2$.

1. Les deux premières colonnes sont $\vec{e}_1$ et $\vec{e}_2$. Complétez : le rang de $B$ vaut $\ldots$ et son image est $\ldots$
2. Le théorème du rang annonce un noyau de dimension $\ldots$
3. Résolvez $B\vec{x} = \vec{0}$ en posant $z = t$, et donnez une base du noyau.
4. Vérifiez avec NumPy.

### Correction

1. Les colonnes $\vec{e}_1$ et $\vec{e}_2$ sont libres et engendrent déjà tout $\mathbb{R}^2$ : le rang vaut 2 et l'image est $\mathbb{R}^2$ tout entier (on ne peut pas dépasser 2 dans $\mathbb{R}^2$).
2. $3 - 2 = 1$ : le noyau est une droite.
3. Les équations sont $x - z = 0$ et $y + 2z = 0$. Avec $z = t$ : $x = t$ et $y = -2t$. Le noyau est formé des vecteurs $t\,(1, -2, 1)$ ; une base est $(1, -2, 1)$.
4. En code :

```python
B = np.array([[1, 0, -1], [0, 1, 2]])
print(np.linalg.matrix_rank(B))      # 2
print(B @ np.array([1, -2, 1]))      # [0 0]
```

## Exercice 3 — Toutes les solutions d'un système (libre)

Soit $A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$, dont le noyau est la droite dirigée par $(-2, 1)$.

1. Le système $A\vec{x} = (4, 8)$ a-t-il une solution ? Si oui, trouvez-en une simple, puis écrivez toutes les solutions.
2. Même question pour $A\vec{x} = (1, 0)$.
3. Pourquoi ne peut-on jamais avoir une solution unique avec cette matrice ?

### Correction

1. $(4, 8)$ vérifie $y = 2x$ : il est dans l'image, il y a donc des solutions. Une solution simple est $\vec{x}_0 = (4, 0)$, puisque $A\,(4, 0) = (4, 8)$. Toutes les solutions : $(4, 0) + t\,(-2, 1) = (4 - 2t,\ t)$. Par exemple, $t = 2$ donne $(0, 2)$, et en effet $A\,(0, 2) = (4, 8)$.
2. $(1, 0)$ ne vérifie pas $y = 2x$ : il n'est pas dans l'image, le système n'a **aucune** solution.
3. Le noyau n'est pas réduit à $\{\vec{0}\}$ : dès qu'il existe une solution, on peut lui ajouter n'importe quel vecteur du noyau. Il y a donc soit aucune solution, soit une infinité ; c'est le cas de toute matrice carrée de déterminant nul.
