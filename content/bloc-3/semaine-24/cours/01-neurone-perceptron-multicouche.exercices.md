## Exercice 1 — Un neurone à la main (guidé)

Un neurone a pour poids $w = (2 ;\ -1)$, pour biais $b = -0{,}5$ et pour activation la sigmoïde.

1. Calculez sa sortie pour $x = (1 ;\ 1)$ et pour $x = (0 ;\ 1)$.
2. Quelle est sa frontière de décision au seuil 0,5 ? Tracez-la dans le plan.
3. Quel modèle du bloc 2 ce neurone représente-t-il ?

### Correction

1. Pour $(1 ;\ 1)$ : $z = 2 - 1 - 0{,}5 = 0{,}5$, $\sigma(0{,}5) \approx 0{,}622$. Pour $(0 ;\ 1)$ : $z = -1 - 0{,}5 = -1{,}5$, $\sigma(-1{,}5) \approx 0{,}182$.
2. La sortie dépasse 0,5 quand $z > 0$ : la frontière est la droite $2x_1 - x_2 - 0{,}5 = 0$, soit $x_2 = 2x_1 - 0{,}5$. Les points sous cette droite sont classés positifs.
3. Une régression logistique (semaine 17) : un neurone sigmoïde est un classifieur linéaire.

## Exercice 2 — Compter les paramètres (à compléter)

Complétez la fonction qui compte les paramètres d'un perceptron multicouche décrit par la liste de ses largeurs, puis appliquez-la.

```python
def nombre_parametres(largeurs):
    """largeurs = [entrées, cachée 1, ..., sorties]"""
    total = 0
    for n_entree, n_sortie in zip(largeurs[:-1], largeurs[1:]):
        total += ...          # poids + biais de la couche
    return total

print(nombre_parametres([64, 32, 10]))
print(nombre_parametres([784, 256, 128, 10]))
```

1. Complétez la ligne manquante.
2. Combien de paramètres pour une image $28 \times 28$ (784 pixels), deux couches cachées de 256 et 128 neurones, et 10 classes ?
3. Quelle couche concentre la plupart des paramètres ? Qu'en déduire pour des images plus grandes ?

### Correction

1. `total += n_entree * n_sortie + n_sortie`.
2. $784 \times 256 + 256 = 200\,960$ ; $256 \times 128 + 128 = 32\,896$ ; $128 \times 10 + 10 = 1\,290$. Total : $235\,146$. Le premier appel donne $2\,410$.
3. La première couche : 85 % des paramètres. Le nombre de poids de la première couche croît comme le nombre de pixels : pour une photo de $224 \times 224$ en couleur (150 528 valeurs) et 256 neurones, elle compterait déjà plus de 38 millions de poids. C'est une des raisons des réseaux convolutifs (semaine 27), qui partagent les poids entre les positions de l'image.

## Exercice 3 — Un réseau pour une autre fonction (libre)

1. Construisez à la main un réseau à une couche cachée ReLU qui calcule exactement $|x|$ pour un réel $x$. Indice : $|x| = \text{ReLU}(x) + \text{ReLU}(-x)$.
2. Construisez un réseau à deux neurones cachés ReLU qui calcule le ET logique de deux entrées binaires, puis un réseau à un seul neurone. Lequel suffit ?
3. Montrez que deux couches linéaires sans activation, $\hat{y} = W_2(W_1x + b_1) + b_2$, équivalent à une seule couche linéaire. Donnez sa matrice et son biais.

### Correction

1. Couche cachée : $h_1 = \text{ReLU}(x)$, $h_2 = \text{ReLU}(-x)$ (poids $1$ et $-1$, biais nuls) ; sortie $\hat{y} = h_1 + h_2$. Pour $x = -3$ : $h = (0 ;\ 3)$, $\hat{y} = 3$ ✓.
2. Un seul neurone suffit, car le ET est linéairement séparable : $\hat{y} = \text{ReLU}(x_1 + x_2 - 1)$ vaut $0, 0, 0, 1$ sur $(0, 0), (0, 1), (1, 0), (1, 1)$. Un réseau à deux neurones marche aussi, mais il est inutilement grand.
3. $\hat{y} = (W_2W_1)x + (W_2b_1 + b_2)$ : une couche de matrice $W_2W_1$ et de biais $W_2b_1 + b_2$. Sans non-linéarité, la profondeur n'ajoute aucune capacité.
