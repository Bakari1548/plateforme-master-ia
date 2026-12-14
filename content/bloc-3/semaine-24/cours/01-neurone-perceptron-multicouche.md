# Du neurone au perceptron multicouche

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment la régression logistique calcule-t-elle la probabilité de la classe positive (semaine 17) ?
2. Qu'est-ce qu'un produit matrice-vecteur, et quelle est la taille du résultat quand on multiplie une matrice $3 \times 4$ par un vecteur de taille 4 (semaine 4) ?
3. Pourquoi l'astuce du noyau permet-elle à un SVM de tracer des frontières non linéaires (semaine 18) ?

## Objectifs du cours

- Décrire un **neurone artificiel** comme une combinaison linéaire suivie d'une fonction non linéaire.
- Comprendre pourquoi un seul neurone ne peut pas tout représenter, avec l'exemple du **XOR**.
- Construire un **perceptron multicouche** (MLP), compter ses paramètres et lire sa structure.
- Situer les réseaux de neurones par rapport aux modèles du bloc 2.

## Pourquoi c'est utile en IA

Tous les modèles du bloc 3, des réseaux convolutifs aux Transformers, et tous les grands modèles de langage, sont construits avec la même brique : une couche linéaire suivie d'une non-linéarité, répétée et empilée. Comprendre un petit perceptron multicouche, c'est comprendre l'essentiel de ce qui se passe dans un modèle de milliards de paramètres. Cette semaine, on le construit entièrement en NumPy, sans boîte noire ; la semaine prochaine, on passera à PyTorch.

## Le neurone artificiel

Un neurone reçoit un vecteur d'entrées $x = (x_1, \dots, x_d)$ et calcule deux choses :

1. une **combinaison linéaire** : $z = w_1x_1 + \dots + w_dx_d + b = w \cdot x + b$, avec des **poids** $w$ et un **biais** $b$ ;
2. une **activation** : $a = f(z)$, où $f$ est une fonction non linéaire.

Avec $f = \sigma$, la sigmoïde $\sigma(z) = 1/(1 + e^{-z})$, on retrouve exactement la **régression logistique** de la semaine 17 : un neurone sigmoïde est un classifieur linéaire. Sa frontière de décision, $w \cdot x + b = 0$, est un hyperplan.

Le nom vient d'une analogie lointaine avec le neurone biologique, qui « s'active » quand la somme de ses signaux d'entrée dépasse un seuil. L'analogie s'arrête là : un réseau de neurones artificiels est une fonction mathématique, pas une simulation du cerveau.

## Le perceptron et sa limite : le XOR

Le **perceptron** de Rosenblatt (1958) est un neurone dont l'activation est un seuil : il répond 1 si $z > 0$, et 0 sinon. Il apprend une frontière linéaire.

Prenons la fonction **XOR** (« ou exclusif ») : elle vaut 1 quand exactement une de ses deux entrées vaut 1.

| $x_1$ | $x_2$ | XOR |
| ----- | ----- | --- |
| 0     | 0     | 0   |
| 0     | 1     | 1   |
| 1     | 0     | 1   |
| 1     | 1     | 0   |

Aucune droite ne sépare les points $(0, 1)$ et $(1, 0)$ des points $(0, 0)$ et $(1, 1)$ : les deux classes sont en diagonale. Une régression logistique entraînée sur ces quatre points n'en classe correctement que deux, soit 50 %, pas mieux que le hasard. Ce résultat, popularisé par Minsky et Papert en 1969, a longtemps freiné la recherche sur les réseaux de neurones.

> **À vous (1).** Montrez qu'aucune droite ne convient : supposez que $w_1x_1 + w_2x_2 + b$ est positif en $(0, 1)$ et $(1, 0)$, négatif en $(0, 0)$ et $(1, 1)$, et additionnez les inégalités.

## La solution : une couche cachée

Ajoutons une **couche cachée** de deux neurones entre l'entrée et la sortie, avec l'activation ReLU, $\text{ReLU}(z) = \max(0, z)$ :

$$h_1 = \text{ReLU}(x_1 + x_2), \qquad h_2 = \text{ReLU}(x_1 + x_2 - 1), \qquad \hat{y} = h_1 - 2h_2.$$

| $x$    | $h_1$ | $h_2$ | $\hat{y}$ |
| ------ | ----- | ----- | --------- |
| (0, 0) | 0     | 0     | 0         |
| (0, 1) | 1     | 0     | 1         |
| (1, 0) | 1     | 0     | 1         |
| (1, 1) | 2     | 1     | 0         |

Le réseau calcule exactement le XOR. La couche cachée a **transformé l'espace** : dans le plan $(h_1, h_2)$, les points $(0, 1)$ et $(1, 0)$ tombent tous deux en $(1, 0)$, et les classes deviennent séparables par une droite. C'est l'idée centrale : les couches cachées apprennent une **représentation** des données dans laquelle le problème devient simple, comme le noyau d'un SVM, sauf qu'ici la transformation est **apprise** au lieu d'être choisie.

![À gauche, les quatre points du XOR dans le plan d'entrée, les deux classes en diagonale, impossibles à séparer par une droite. À droite, les mêmes points après la couche cachée, dans le plan des activations cachées : les deux points de classe 1 sont confondus en un seul, et une droite sépare les classes.](images/xor-couche-cachee.svg 'La couche cachée transforme l’espace : le XOR, impossible à séparer en entrée, devient séparable par une droite.')

Pourquoi la non-linéarité est indispensable : sans elle, $\hat{y} = W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)$, encore une fonction linéaire. Empiler des couches linéaires ne sert à rien ; c'est l'activation qui donne au réseau sa puissance.

## Le perceptron multicouche

Un **perceptron multicouche** (MLP, pour _multilayer perceptron_) empile plusieurs couches. Pour une couche cachée :

$$h = f(W_1x + b_1), \qquad \hat{y} = g(W_2h + b_2).$$

- $x \in \mathbb{R}^{d}$ est l'entrée, $h \in \mathbb{R}^{m}$ la couche cachée de $m$ neurones, $\hat{y} \in \mathbb{R}^{k}$ la sortie ;
- $W_1$ est une matrice $m \times d$ et $b_1$ un vecteur de taille $m$ ; $W_2$ est $k \times m$ et $b_2$ de taille $k$ ;
- $f$ est l'activation cachée (ReLU, le plus souvent) ; $g$ dépend de la tâche : l'identité pour une régression, la sigmoïde pour deux classes, la **softmax** pour plusieurs classes (semaine 17).

Les termes à connaître : la **largeur** est le nombre de neurones d'une couche ; la **profondeur** est le nombre de couches ; un réseau est **profond** quand il a plusieurs couches cachées, d'où le nom d'apprentissage profond (_deep learning_).

## Le fil rouge de la semaine : les chiffres manuscrits

On travaille cette semaine sur le jeu de chiffres manuscrits de scikit-learn, déjà vu en semaine 20 : 1 797 images de $8 \times 8$ pixels, soit 64 valeurs par image, en niveaux de gris de 0 à 16, et dix classes (les chiffres 0 à 9). On divise les pixels par 16 pour qu'ils soient entre 0 et 1, et l'on garde 30 % des images pour le test : 1 257 images d'entraînement, 540 de test.

Notre réseau aura 64 entrées, une couche cachée de 32 neurones ReLU et 10 sorties softmax. Nombre de paramètres :

- couche cachée : $64 \times 32$ poids $+ 32$ biais $= 2\,080$ ;
- couche de sortie : $32 \times 10$ poids $+ 10$ biais $= 330$ ;
- total : **2 410 paramètres**.

> **À vous (2).** Combien de paramètres aurait un réseau $64 \to 128 \to 64 \to 10$ ?

## Que peut représenter un MLP ?

Le **théorème d'approximation universelle** (Cybenko, 1989 ; Hornik, 1991) affirme qu'un réseau à **une seule** couche cachée, assez large, peut approcher d'aussi près qu'on veut n'importe quelle fonction continue sur un domaine borné. Trois précisions évitent de mal le lire :

- il dit qu'un tel réseau **existe**, pas qu'on saura le trouver par entraînement ;
- il ne dit pas combien de neurones il faut : cela peut être énorme ;
- il ne dit rien de la **généralisation** : un réseau capable de tout représenter peut aussi apprendre le bruit (semaine 15).

En pratique, les réseaux **profonds** représentent beaucoup de fonctions utiles avec bien moins de paramètres que les réseaux larges et peu profonds, parce qu'ils composent des transformations simples : des traits, puis des formes, puis des objets.

## Réseaux de neurones et modèles du bloc 2

Un réseau de neurones n'est pas magique. Sur des données **tabulaires** de taille moyenne, un gradient boosting fait souvent aussi bien ou mieux, avec moins de réglages (semaine 19). Les réseaux de neurones dominent quand les données sont **non structurées** et abondantes (images, son, texte), parce qu'ils apprennent eux-mêmes les représentations qu'il faudrait sinon construire à la main.

Sur nos chiffres $8 \times 8$, vous verrez au cours 4 que le petit réseau atteint 97,0 % d'exactitude sur le test, exactement comme une régression logistique. Ce n'est pas un échec : le problème est presque linéairement séparable, et la référence simple était déjà très bonne. La leçon du bloc 2 reste vraie : **toujours comparer à une référence**.

## En Python

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16.0                                       # pixels entre 0 et 1
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, stratify=y, random_state=0)
print(X_train.shape, X_test.shape)                 # (1257, 64) (540, 64)

# Le réseau du XOR, écrit à la main
X_xor = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
W1 = np.array([[1, 1], [1, 1]], dtype=float)       # colonne j : poids du neurone caché j
b1 = np.array([0.0, -1.0])
w2 = np.array([1.0, -2.0])
h = np.maximum(X_xor @ W1 + b1, 0)                 # couche cachée ReLU
print(h @ w2)                                      # [0. 1. 1. 0.]
```

Remarque sur les conventions : en mathématiques, on écrit souvent $Wx$ avec $x$ en colonne ; en code, les exemples sont les **lignes** de `X`, et l'on écrit `X @ W` avec `W` de forme (entrées, sorties). C'est la même opération, transposée. Le cours 3 y revient.

## À retenir

- Un neurone calcule une combinaison linéaire de ses entrées, puis applique une activation non linéaire ; un neurone sigmoïde est une régression logistique.
- Un seul neurone trace une frontière linéaire : il ne peut pas apprendre le XOR.
- Une couche cachée transforme l'espace des données ; sans activation non linéaire, empiler des couches ne sert à rien.
- Un MLP de forme $64 \to 32 \to 10$ a $64 \times 32 + 32 + 32 \times 10 + 10 = 2\,410$ paramètres.
- L'approximation universelle dit qu'un réseau peut représenter une fonction, pas qu'on saura l'apprendre ni qu'il généralisera.

## Réponses

**Questions de rappel.**

1. Elle calcule un score linéaire $z = w \cdot x + b$, puis la probabilité $\sigma(z) = 1/(1 + e^{-z})$.
2. Chaque coefficient du résultat est le produit scalaire d'une ligne de la matrice avec le vecteur ; le résultat est un vecteur de taille 3.
3. Le noyau calcule des produits scalaires dans un espace de plus grande dimension où les données deviennent linéairement séparables ; une frontière linéaire dans cet espace est non linéaire dans l'espace d'origine.

**À vous (1).** On voudrait $w_2 + b > 0$ et $w_1 + b > 0$ (points de classe 1), $b < 0$ et $w_1 + w_2 + b < 0$ (points de classe 0). En additionnant les deux premières : $w_1 + w_2 + 2b > 0$. En additionnant les deux dernières : $w_1 + w_2 + 2b < 0$. Contradiction : aucune droite ne convient.

**À vous (2).** $64 \times 128 + 128 = 8\,320$ ; $128 \times 64 + 64 = 8\,256$ ; $64 \times 10 + 10 = 650$. Total : $17\,226$ paramètres.
