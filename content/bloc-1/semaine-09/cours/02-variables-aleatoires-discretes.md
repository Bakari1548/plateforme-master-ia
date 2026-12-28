# Variables aléatoires discrètes

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Combien y a-t-il de résultats possibles quand on lance deux dés distincts (semaine 1, cours 7) ?
2. Quelle est la probabilité d'obtenir une somme égale à 7 avec deux dés ?
3. Comment calcule-t-on $P(A \mid B)$ (cours 1) ?

## Objectifs du cours

- Définir une **variable aléatoire** et décrire sa **loi** par un tableau.
- Calculer des probabilités d'événements comme $X \geq 10$, et tracer la **fonction de répartition**.
- Décrire deux variables à la fois avec une **loi jointe**, en tirer les lois **marginales**, et tester l'**indépendance**.
- Reconnaître dans la sortie d'un classifieur la loi d'une variable aléatoire.

## Pourquoi c'est utile en IA

En IA, on ne manipule pas des événements isolés mais des **quantités** incertaines : le nombre de clics sur une publicité, l'étiquette d'une image, le mot suivant d'une phrase. Une variable aléatoire est l'outil qui transforme le hasard en nombres sur lesquels on peut calculer. Quand un modèle de langage choisit le mot suivant, il produit précisément la loi d'une variable aléatoire discrète : une probabilité pour chaque mot de son vocabulaire.

## Une variable aléatoire, c'est un nombre qui dépend du hasard

On lance deux dés et on s'intéresse à leur **somme** $S$. Avant le lancer, on ne connaît pas sa valeur ; on sait seulement qu'elle sera un entier entre 2 et 12, avec certaines probabilités. $S$ est une **variable aléatoire** : une règle qui associe un nombre à chaque résultat de l'expérience. Le résultat $(3, 5)$ donne $S = 8$, le résultat $(6, 6)$ donne $S = 12$.

On dit qu'elle est **discrète** parce qu'elle prend des valeurs isolées, qu'on peut énumérer : 2, 3, …, 12. Les variables continues, comme une taille ou un temps d'attente, sont l'objet de la semaine 10.

On note les variables aléatoires par des majuscules ($X$, $S$) et leurs valeurs possibles par des minuscules ($x$, $k$).

## La loi d'une variable aléatoire

La **loi** de $X$ est la liste de ses valeurs possibles avec leurs probabilités $P(X = x)$. Deux conditions sont toujours vérifiées : chaque probabilité est entre 0 et 1, et leur somme vaut 1.

**Exemple résolu : la somme de deux dés.** Parmi les 36 résultats équiprobables, on compte ceux qui donnent chaque somme.

| Somme $k$     | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  | 11  | 12  |
| ------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nombre de cas | 1   | 2   | 3   | 4   | 5   | 6   | 5   | 4   | 3   | 2   | 1   |

On obtient $P(S = k)$ en divisant le nombre de cas par 36. La somme 7 est la plus probable ($\dfrac{6}{36}$), les sommes 2 et 12 les plus rares ($\dfrac{1}{36}$). Le total vaut $\dfrac{36}{36} = 1$.

**Des événements sur la variable.** Avec la loi, on calcule la probabilité de n'importe quel événement qui porte sur $S$, en additionnant les valeurs concernées :

$$
P(S \geq 10) = \frac{3 + 2 + 1}{36} = \frac{6}{36} = \frac{1}{6}
$$

## La fonction de répartition

La **fonction de répartition** de $X$ est $F(x) = P(X \leq x)$ : la probabilité que $X$ ne dépasse pas $x$. Pour une variable discrète, on l'obtient en cumulant les probabilités, et son graphique est un **escalier** qui monte de 0 à 1, avec une marche à chaque valeur possible.

Pour la somme de deux dés : $F(4) = \dfrac{1 + 2 + 3}{36} = \dfrac{6}{36}$, $F(7) = \dfrac{21}{36}$, $F(12) = 1$.

![À gauche, un diagramme en bâtons de la loi de la somme de deux dés : les bâtons montent de 1/36 en 2 jusqu'à 6/36 en 7, puis redescendent jusqu'à 1/36 en 12. À droite, la fonction de répartition : un escalier qui monte de 0 à 1, avec la plus haute marche en 7.](images/loi-deux-des.svg 'La loi dit combien pèse chaque valeur ; la fonction de répartition cumule ces poids de gauche à droite.')

La fonction de répartition sert à calculer des probabilités d'intervalles : $P(5 \leq S \leq 8) = F(8) - F(4) = \dfrac{26 - 6}{36} = \dfrac{20}{36}$.

> **À vous (1).** On note $M$ le plus grand des deux dés. Montrez que $P(M = k) = \dfrac{2k - 1}{36}$ pour $k = 1, \ldots, 6$, et calculez $P(M = 6)$.

## Deux variables à la fois : la loi jointe

Souvent, on observe plusieurs variables en même temps. Un vendeur de glaces note chaque jour le temps $X$ (soleil ou pluie) et ses ventes $Y$ (faibles, moyennes, fortes). La **loi jointe** donne la probabilité de chaque combinaison :

|        | faibles | moyennes | fortes | total |
| ------ | ------- | -------- | ------ | ----- |
| soleil | 0,06    | 0,24     | 0,30   | 0,60  |
| pluie  | 0,20    | 0,16     | 0,04   | 0,40  |
| total  | 0,26    | 0,40     | 0,34   | 1     |

**Les lois marginales.** En additionnant une ligne, on obtient la loi de $X$ seule : $P(\text{soleil}) = 0{,}6$. En additionnant une colonne, celle de $Y$ seule : $P(\text{fortes}) = 0{,}34$. On les appelle **marginales** parce qu'on les écrit dans les marges du tableau.

**L'indépendance.** Deux variables sont **indépendantes** si, pour toutes les valeurs, $P(X = x \text{ et } Y = y) = P(X = x) \times P(Y = y)$ : connaître l'une ne change rien sur l'autre. Ici, $P(\text{soleil et fortes}) = 0{,}30$, alors que $0{,}6 \times 0{,}34 = 0{,}204$ : $X$ et $Y$ ne sont **pas** indépendantes. D'ailleurs, $P(\text{fortes} \mid \text{soleil}) = \dfrac{0{,}30}{0{,}60} = 0{,}5$, mais $P(\text{fortes} \mid \text{pluie}) = \dfrac{0{,}04}{0{,}40} = 0{,}1$.

En revanche, les valeurs des deux dés d'un même lancer sont indépendantes : chacun des 36 couples a la probabilité $\dfrac{1}{6} \times \dfrac{1}{6}$.

> **À vous (2).** Dans le tableau du vendeur de glaces, quelle est la loi de $Y$ sachant qu'il pleut ?

## Le lien avec l'IA : la sortie d'un classifieur

Un classifieur d'images qui reconnaît trois classes ne répond pas « c'est un chat » : il produit un vecteur de probabilités, par exemple $(0{,}7;\ 0{,}2;\ 0{,}1)$ pour (chat, chien, oiseau). C'est la loi d'une variable aléatoire discrète $Y$, l'étiquette de l'image, selon le modèle : chaque nombre est entre 0 et 1 et leur somme vaut 1. La fonction **softmax**, que vous rencontrerez au bloc 3, sert précisément à transformer des scores quelconques en une telle loi.

Un modèle de langage fait la même chose avec des dizaines de milliers de valeurs possibles : une probabilité pour chaque mot de son vocabulaire. Générer du texte, c'est tirer au hasard selon cette loi, mot après mot.

## En Python

```python
import numpy as np

# Loi exacte de la somme de deux dés : on énumère les 36 couples
faces = np.arange(1, 7)
sommes = (faces[:, None] + faces[None, :]).ravel()
valeurs, effectifs = np.unique(sommes, return_counts=True)
loi = effectifs / 36
print(valeurs)                     # [ 2  3  4  5  6  7  8  9 10 11 12]
print(effectifs)                   # [1 2 3 4 5 6 5 4 3 2 1]
print(loi[valeurs >= 10].sum())    # 0.1666... = P(S ≥ 10)

# Fonction de répartition : la somme cumulée
F = np.cumsum(loi)
print(round(F[valeurs == 4][0] * 36))   # 6 : F(4) = 6/36

# Vérification par simulation : un million de lancers
rng = np.random.default_rng(0)
S = rng.integers(1, 7, size=1_000_000) + rng.integers(1, 7, size=1_000_000)
_, compte = np.unique(S, return_counts=True)
print(np.abs(compte / 1_000_000 - loi).max() < 0.002)   # True : les fréquences collent à la loi

# Loi jointe, marginales et indépendance
jointe = np.array([[0.06, 0.24, 0.30],
                   [0.20, 0.16, 0.04]])
loi_X, loi_Y = jointe.sum(axis=1), jointe.sum(axis=0)
print(loi_X, loi_Y)                                      # [0.6 0.4] [0.26 0.4  0.34]
print(np.allclose(jointe, np.outer(loi_X, loi_Y)))       # False : pas indépendantes
```

Le test d'indépendance compare la loi jointe au **produit extérieur** des marginales (semaine 8) : ce produit est la loi jointe qu'on aurait si les deux variables étaient indépendantes.

## À retenir

- Une variable aléatoire associe un nombre à chaque résultat d'une expérience ; elle est discrète si ses valeurs s'énumèrent.
- Sa loi donne $P(X = x)$ pour chaque valeur ; ces nombres sont entre 0 et 1 et leur somme vaut 1.
- La fonction de répartition $F(x) = P(X \leq x)$ est un escalier de 0 à 1, et $P(a < X \leq b) = F(b) - F(a)$.
- Une loi jointe décrit deux variables ; on obtient les marginales en sommant lignes ou colonnes. Indépendance : la loi jointe est le produit des marginales.

## Réponses

**Questions de rappel.**

1. $6 \times 6 = 36$.
2. $\dfrac{6}{36} = \dfrac{1}{6}$.
3. $P(A \mid B) = \dfrac{P(A \text{ et } B)}{P(B)}$.

**À vous (1).** $M = k$ quand l'un des dés vaut $k$ et l'autre au plus $k$. Il y a $k \times k$ couples dont les deux dés valent au plus $k$, et $(k - 1)^2$ dont les deux valent au plus $k - 1$ ; la différence, $k^2 - (k - 1)^2 = 2k - 1$, compte les couples de maximum $k$. Donc $P(M = k) = \dfrac{2k - 1}{36}$, et $P(M = 6) = \dfrac{11}{36} \approx 0{,}31$.

**À vous (2).** On divise la ligne « pluie » par $0{,}4$ : faibles $0{,}5$, moyennes $0{,}4$, fortes $0{,}1$. La somme vaut bien 1.
