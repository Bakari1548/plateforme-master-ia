## Exercice 1 — Une jacobienne 3 × 2 (guidé)

Soit $\vec{f}(x, y) = (x + y,\ xy,\ x^2)$.

1. Combien la jacobienne a-t-elle de lignes et de colonnes ?
2. Calculez-la, ligne par ligne, puis au point $(1, 2)$.
3. Prédisez $\vec{f}(1{,}1;\ 2)$ avec la jacobienne, puis comparez avec la valeur exacte.

### Correction

1. Trois sorties, deux entrées : 3 lignes et 2 colonnes.
2. Ligne de $x + y$ : $(1, 1)$. Ligne de $xy$ : $(y, x)$. Ligne de $x^2$ : $(2x, 0)$. Au point $(1, 2)$ : $J = \begin{pmatrix} 1 & 1 \\ 2 & 1 \\ 2 & 0 \end{pmatrix}$.
3. $\vec{f}(1, 2) = (3, 2, 1)$ et $J\,(0{,}1;\ 0) = (0{,}1;\ 0{,}2;\ 0{,}2)$, d'où la prédiction $(3{,}1;\ 2{,}2;\ 1{,}2)$. Valeur exacte : $(3{,}1;\ 2{,}2;\ 1{,}21)$. Seule la composante $x^2$, courbe, s'écarte un peu.

## Exercice 2 — Une transformation qui tourne et agrandit (à compléter)

Soit $\vec{f}(x, y) = (e^x\cos y,\ e^x\sin y)$.

1. Complétez la jacobienne : $J = \begin{pmatrix} \ldots & -e^x\sin y \\ e^x\sin y & \ldots \end{pmatrix}$.
2. Calculez $\det J$. Pour quelles valeurs de $x$ les aires sont-elles agrandies ?
3. Calculez $J$ au point $(\ln 2,\ \pi/2)$. Quelle transformation du plan reconnaissez-vous (semaine 4) ?

### Correction

1. $J = \begin{pmatrix} e^x\cos y & -e^x\sin y \\ e^x\sin y & e^x\cos y \end{pmatrix}$.
2. $\det J = e^{2x}\cos^2 y + e^{2x}\sin^2 y = e^{2x}$. Les aires sont agrandies quand $e^{2x} > 1$, c'est-à-dire pour $x > 0$.
3. $e^{\ln 2} = 2$, $\cos(\pi/2) = 0$ et $\sin(\pi/2) = 1$ : $J = \begin{pmatrix} 0 & -2 \\ 2 & 0 \end{pmatrix}$. C'est une rotation d'un quart de tour, suivie d'un agrandissement de facteur 2 ; son déterminant vaut bien $4 = e^{2\ln 2}$.

## Exercice 3 — Un neurone éteint (libre)

Une couche calcule $\vec{a} = \text{ReLU}(W\vec{x})$, avec $W = \begin{pmatrix} 2 & -1 \\ 1 & 1 \\ -1 & 3 \end{pmatrix}$ et la fonction $\text{ReLU}(z) = \max(0, z)$ appliquée à chaque composante. Sa dérivée vaut 0 pour $z < 0$ et 1 pour $z > 0$.

1. Calculez $\vec{z} = W\vec{x}$ et $\vec{a}$ pour $\vec{x} = (1, 3)$.
2. Écrivez la jacobienne de l'activation, puis celle de toute la couche, $\text{diag}(\text{ReLU}'(\vec{z}))\,W$.
3. Que signifie la ligne de zéros ? Vérifiez votre réponse avec une jacobienne numérique.

### Correction

1. $\vec{z} = (2 - 3,\ 1 + 3,\ -1 + 9) = (-1, 4, 8)$ et $\vec{a} = (0, 4, 8)$.
2. Jacobienne de l'activation : $\text{diag}(0, 1, 1)$. Jacobienne de la couche : $\begin{pmatrix} 0 & 0 \\ 1 & 1 \\ -1 & 3 \end{pmatrix}$ : on garde les lignes de $W$ des neurones actifs, et on annule celle du neurone éteint.
3. Le premier neurone ne réagit pas du tout à un petit changement des entrées : sa sortie reste à 0. Aucun signal ne le traverse, et nous verrons au cours 2 qu'aucun gradient ne le traversera non plus pendant l'apprentissage. La jacobienne numérique du cours donne la même matrice.
