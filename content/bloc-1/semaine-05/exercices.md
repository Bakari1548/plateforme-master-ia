## Exercice 1 — Série mélangée : un petit moteur de recherche

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et quelques rappels des semaines précédentes.

On décrit chaque texte par le nombre de fois qu'il contient les mots « mil », « pluie » et « marché ». La requête est $\vec{q} = (1, 1, 0)$ ; deux documents sont $\vec{d}_1 = (2, 2, 1)$ et $\vec{d}_2 = (0, 1, 3)$.

1. Calculez la similarité cosinus entre la requête et chaque document. Lequel faut-il afficher en premier ?
2. Un troisième document $\vec{d}_3 = (4, 4, 2)$ est la copie de $\vec{d}_1$ écrite deux fois. Que vaut sa similarité avec la requête ? Pourquoi ?
3. Aurait-on obtenu le même classement avec la distance euclidienne entre $\vec{q}$ et chaque document ?

### Correction

1. $\vec{q} \cdot \vec{d}_1 = 2 + 2 + 0 = 4$, $\|\vec{q}\| = \sqrt{2}$, $\|\vec{d}_1\| = 3$ : similarité $\dfrac{4}{3\sqrt{2}} \approx 0{,}943$. $\vec{q} \cdot \vec{d}_2 = 1$, $\|\vec{d}_2\| = \sqrt{10}$ : similarité $\dfrac{1}{\sqrt{20}} \approx 0{,}224$. On affiche $\vec{d}_1$ en premier.
2. Environ $0{,}943$ aussi : $\vec{d}_3 = 2\vec{d}_1$ a la même direction, donc le même angle avec la requête. La similarité cosinus ne dépend pas de la longueur du texte.
3. $\|\vec{q} - \vec{d}_1\| = \|(-1, -1, -1)\| = \sqrt{3} \approx 1{,}73$ et $\|\vec{q} - \vec{d}_2\| = \|(1, 0, -3)\| = \sqrt{10} \approx 3{,}16$ : même classement ici. Mais $\|\vec{q} - \vec{d}_3\| = \|(-3, -3, -2)\| = \sqrt{22} \approx 4{,}69$ : la distance jugerait $\vec{d}_3$ moins pertinent que $\vec{d}_2$, simplement parce qu'il est plus long. C'est pour cela qu'on préfère la similarité cosinus pour comparer des textes.

## Exercice 2 — Série mélangée : distance à une droite

1. Calculez la projection du point $\vec{b} = (3, 1)$ sur la droite portée par $\vec{a} = (1, 2)$, et la distance du point à la droite.
2. Normalisez $\vec{a}$ et trouvez un vecteur $\vec{v}$ de norme 1 qui lui est perpendiculaire. Donnez les coordonnées de $\vec{b}$ dans la base orthonormée obtenue.
3. Que remarquez-vous en comparant avec la question 1 ?

### Correction

1. $\vec{a} \cdot \vec{b} = 3 + 2 = 5$ et $\vec{a} \cdot \vec{a} = 5$, donc la projection vaut $(1, 2)$. Le reste $(2, -1)$ est perpendiculaire à $\vec{a}$, et la distance vaut $\sqrt{5} \approx 2{,}24$.
2. $\vec{u} = \tfrac{1}{\sqrt{5}}(1, 2)$ et $\vec{v} = \tfrac{1}{\sqrt{5}}(-2, 1)$ (ou son opposé). Coordonnées : $\vec{b} \cdot \vec{u} = \tfrac{5}{\sqrt{5}} = \sqrt{5}$ et $\vec{b} \cdot \vec{v} = \tfrac{-6 + 1}{\sqrt{5}} = -\sqrt{5}$.
3. La première coordonnée donne la longueur de la projection ($\|(1, 2)\| = \sqrt{5}$), et la seconde, au signe près, la distance à la droite. Dans une base orthonormée, une coordonnée est une projection.

## Exercice 3 — Série mélangée : une régression qui passe par l'origine

On cherche une droite **qui passe par l'origine**, $y = m\,x$, pour les points $(1, 2)$, $(2, 3)$ et $(3, 7)$.

1. Écrivez le problème sous la forme $A\,m = \vec{y}$ : quelle est la matrice $A$ ? Combien a-t-elle de colonnes ?
2. Montrez que les équations normales donnent $m = \dfrac{\sum x_i y_i}{\sum x_i^2}$, et calculez $m$.
3. Reconnaissez une formule du cours 4 : sur quelle droite, et dans quel espace, projette-t-on ?

### Correction

1. $A = \begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$, une seule colonne, et $\vec{y} = (2, 3, 7)$.
2. $A^TA = 1 + 4 + 9 = 14$ et $A^T\vec{y} = 2 + 6 + 21 = 29$, donc $m = \tfrac{29}{14} \approx 2{,}07$.
3. C'est $t = \dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}$, avec $\vec{a} = (1, 2, 3)$ et $\vec{b} = \vec{y}$ : on projette le vecteur des $y$ sur la droite de $\mathbb{R}^3$ portée par le vecteur des $x$. La régression est bien une projection.

## Exercice 4 — Série mélangée : quand les équations normales ont-elles une solution unique ?

1. Pour $A = \begin{pmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{pmatrix}$, calculez $A^TA$ et son déterminant.
2. Même question pour $B = \begin{pmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{pmatrix}$.
3. Reliez vos résultats à la famille formée par les colonnes de chaque matrice (semaine 3).

### Correction

1. $A^TA = \begin{pmatrix} 3 & 6 \\ 6 & 14 \end{pmatrix}$, de déterminant $3 \times 14 - 6 \times 6 = 6 \neq 0$ : inversible, la solution des moindres carrés est unique.
2. $B^TB = \begin{pmatrix} 14 & 28 \\ 28 & 56 \end{pmatrix}$, de déterminant $14 \times 56 - 28 \times 28 = 784 - 784 = 0$ : pas inversible.
3. Les colonnes de $A$ sont libres ; celles de $B$ sont liées, puisque la seconde vaut deux fois la première. $A^TA$ est inversible exactement quand les colonnes de $A$ sont libres : une caractéristique en double empêche de répartir l'effet entre les deux.
