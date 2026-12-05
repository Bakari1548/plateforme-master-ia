## Exercice 1 — Calculer dans les deux ordres (guidé)

Soit $A = \begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix}$ (étirement horizontal) et $C = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ (cisaillement).

1. Calculez $AC$ colonne par colonne : la colonne $j$ de $AC$ est $A$ fois la colonne $j$ de $C$.
2. Calculez $CA$.
3. Les deux produits sont-ils égaux ? Décrivez avec une phrase la transformation $AC$ (laquelle agit en premier ?).

### Correction

1. Colonnes de $C$ : $(1, 0)$ et $(1, 1)$. $A(1, 0) = (2, 0)$ et $A(1, 1) = (2, 1)$. Donc $AC = \begin{pmatrix} 2 & 2 \\ 0 & 1 \end{pmatrix}$.
2. Colonnes de $A$ : $(2, 0)$ et $(0, 1)$. $C(2, 0) = (2, 0)$ et $C(0, 1) = (1, 1)$. Donc $CA = \begin{pmatrix} 2 & 1 \\ 0 & 1 \end{pmatrix}$.
3. Non : $AC \neq CA$. Dans $AC$, on lit de droite à gauche : on cisaille d'abord, puis on étire horizontalement, ce qui étire aussi le décalage créé par le cisaillement (d'où le 2 en haut à droite).

## Exercice 2 — Rotations enchaînées (à compléter)

Soit $R_\theta = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$.

1. Écrivez $R_{90°}$ et $R_{180°}$ en remplaçant les cosinus et sinus par leurs valeurs.
2. Calculez $R_{90°}R_{90°}$ et vérifiez qu'on obtient $R_{180°}$.
3. Complétez la phrase : « tourner de $\alpha$ puis de $\beta$ revient à tourner de $\ldots$ », donc $R_\beta R_\alpha = R_{\ldots}$.
4. Vérifiez avec NumPy pour $\alpha = 30°$ et $\beta = 45°$ (pensez à `np.radians`).

### Correction

1. $\cos 90° = 0$, $\sin 90° = 1$ : $R_{90°} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. $\cos 180° = -1$, $\sin 180° = 0$ : $R_{180°} = \begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$.
2. $R_{90°}R_{90°} = \begin{pmatrix} 0 \times 0 + (-1) \times 1 & 0 \times (-1) + (-1) \times 0 \\ 1 \times 0 + 0 \times 1 & 1 \times (-1) + 0 \times 0 \end{pmatrix} = \begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix} = R_{180°}$.
3. « … revient à tourner de $\alpha + \beta$ », donc $R_\beta R_\alpha = R_{\alpha + \beta}$. Ici, l'ordre ne compte pas : deux rotations du plan commutent.
4. En code :

```python
def rotation(degres):
    t = np.radians(degres)
    return np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])

print(np.allclose(rotation(45) @ rotation(30), rotation(75)))   # True
```

## Exercice 3 — Les tailles d'un petit réseau (libre)

Un réseau reçoit des lots de 64 exemples décrits par 20 caractéristiques. Il a deux couches de poids : $W_1$ de taille $20 \times 16$ et $W_2$ de taille $16 \times 3$.

1. Quelle est la taille du lot d'entrée $X$ ? De $XW_1$ ? De $(XW_1)W_2$ ?
2. Un camarade propose $W_2$ de taille $3 \times 16$. Que se passe-t-il ?
3. Sans fonction d'activation, par quelle matrice unique pourrait-on remplacer les deux couches ? Quelle est sa taille ?

### Correction

1. $X$ est de taille $64 \times 20$ (une ligne par exemple). $XW_1$ : $(64 \times 20)(20 \times 16) = 64 \times 16$. $(XW_1)W_2$ : $(64 \times 16)(16 \times 3) = 64 \times 3$, soit 3 sorties par exemple (par exemple les scores de 3 classes).
2. Le produit $(64 \times 16)(3 \times 16)$ est impossible : 16 colonnes contre 3 lignes. NumPy lève une erreur de dimensions. C'est l'erreur la plus fréquente en deep learning, d'où l'intérêt de vérifier les tailles à chaque étape avec `.shape`.
3. Par $W = W_1W_2$, de taille $(20 \times 16)(16 \times 3) = 20 \times 3$, puisque $(XW_1)W_2 = X(W_1W_2)$. Les deux couches linéaires ne valent qu'une couche : il faut une activation non linéaire entre elles pour gagner en puissance.
