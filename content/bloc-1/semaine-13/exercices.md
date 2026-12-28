## Exercice 1 — Série mélangée : la perte logistique est convexe

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 7, 8, 10 et 11.

Pour un exemple positif, la perte de la régression logistique en fonction du score $s = wx + b$ vaut $\ell(s) = -\ln \sigma(s) = \ln(1 + e^{-s})$.

1. Montrez que $\ell'(s) = \sigma(s) - 1$, en utilisant $\sigma'(s) = \sigma(s)(1 - \sigma(s))$ (semaine 8).
2. Calculez $\ell''(s)$. Concluez sur la convexité de $\ell$.
3. Que vaut la courbure maximale de $\ell$ ? Quel pas maximal en déduire pour une descente de gradient sur $s$ ?

### Correction

1. $\ell(s) = -\ln \sigma(s)$, donc $\ell'(s) = -\dfrac{\sigma'(s)}{\sigma(s)} = -(1 - \sigma(s)) = \sigma(s) - 1$.
2. $\ell''(s) = \sigma'(s) = \sigma(s)(1 - \sigma(s)) > 0$ : $\ell$ est strictement convexe. Comme $s$ dépend linéairement de $(w, b)$, la perte totale de la régression logistique est convexe en $(w, b)$ : la descente de gradient ne peut pas se faire piéger par un minimum local.
3. $\sigma(1 - \sigma)$ est maximal pour $\sigma = 0{,}5$, où il vaut $0{,}25$. Avec $L = 0{,}25$, le pas peut aller jusqu'à $\dfrac{2}{0{,}25} = 8$.

## Exercice 2 — Série mélangée : le bon diagnostic

Pour chaque courbe de perte décrite, donnez la cause la plus probable et un remède.

1. La perte vaut 2,3 à l'étape 0, 15 à l'étape 10, puis `nan` à l'étape 20.
2. La perte baisse régulièrement, mais elle est encore à 80 % de sa valeur initiale après 10 000 étapes ; les variables sont un âge (de 18 à 90) et un revenu en euros.
3. La perte baisse vite, puis oscille autour de 0,42 avec des sauts de $\pm 0{,}05$ d'un mini-lot à l'autre.
4. Deux entraînements du même réseau, partis de poids aléatoires différents, finissent avec des poids très différents mais presque la même perte.

### Correction

1. Le taux d'apprentissage est trop grand : on saute par-dessus le minimum et la perte explose. On le divise par 10.
2. Mauvaise mise à l'échelle : le revenu impose un pas minuscule (cours 2). On standardise les variables.
3. Le bruit des mini-lots empêche de descendre plus bas (cours 3). On fait décroître le taux d'apprentissage, ou l'on augmente la taille des lots.
4. C'est normal : la perte d'un réseau n'est pas convexe (cours 1), et elle possède de nombreux minimums de qualité comparable.

## Exercice 3 — Série mélangée : mini-lots et loi des grands nombres

Un jeu de données compte 50 000 exemples. On entraîne avec des lots de 64 pendant 20 époques.

1. Combien de pas de gradient fait-on ?
2. On passe à des lots de 256. Par combien l'erreur typique du gradient est-elle divisée ? Combien de pas fait-on désormais en 20 époques ?
3. Quel théorème de la semaine 10 justifie la réponse à la question 2 ?
4. Avec Adam, pourquoi n'est-il pas nécessaire de multiplier le taux par 4 quand les gradients deviennent plus précis ?

### Correction

1. $\dfrac{50\,000}{64} \approx 782$ pas par époque, soit environ 15 640 pas.
2. Le lot est 4 fois plus grand : l'erreur est divisée par $\sqrt{4} = 2$. On fait $\dfrac{50\,000}{256} \approx 196$ pas par époque, soit environ 3 920 pas.
3. La loi des grands nombres, et plus précisément l'écart-type d'une moyenne, $\dfrac{\sigma}{\sqrt{B}}$ ; le théorème central limite décrit en plus la forme, normale, de l'erreur.
4. Adam normalise chaque composante par l'ordre de grandeur de ses gradients : chaque paramètre bouge d'environ $\eta$ par étape, que les gradients soient bruités ou précis. En pratique, on réajuste quand même un peu le taux quand on change beaucoup la taille des lots.

## Exercice 4 — Série mélangée : la loi de probabilité la plus « étalée »

On cherche une loi $(p_1, p_2)$ sur deux issues ($p_1 + p_2 = 1$) qui maximise l'entropie $H = -p_1 \ln p_1 - p_2 \ln p_2$.

1. Remplacez $p_2 = 1 - p_1$ et trouvez le maximum en annulant la dérivée (semaine 7).
2. Retrouvez le résultat avec la méthode de Lagrange.
3. Calculez $H$ au maximum. Quelle valeur prend $H$ pour une loi certaine, $(1, 0)$ (avec la convention $0 \ln 0 = 0$) ?

### Correction

1. $H(p) = -p\ln p - (1 - p)\ln(1 - p)$, de dérivée $-\ln p + \ln(1 - p)$, nulle pour $p = 1 - p$, soit $p_1 = p_2 = 0{,}5$.
2. $-\ln p_i - 1 = \lambda$ pour $i = 1, 2$ : les deux probabilités ont le même logarithme, donc sont égales, et valent $0{,}5$.
3. $H = -2 \times 0{,}5\ln 0{,}5 = \ln 2 \approx 0{,}693$. Pour une loi certaine, $H = 0$. L'entropie mesure l'incertitude : c'est le sujet de la semaine 14.
