# L'information mutuelle

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Comment obtient-on les lois marginales à partir d'une loi jointe (semaine 9) ?
2. Quand deux variables discrètes sont-elles indépendantes (semaine 9) ?
3. Une corrélation nulle signifie-t-elle que deux variables sont indépendantes (semaine 10) ?

## Objectifs du cours

- Définir l'**entropie conditionnelle** $H(X \mid Y)$ : l'incertitude qui reste sur $X$ quand on connaît $Y$.
- Définir l'**information mutuelle** $I(X ; Y)$ : ce que $Y$ nous apprend sur $X$.
- Calculer l'information mutuelle à partir d'une loi jointe.
- Utiliser l'information mutuelle pour mesurer une dépendance, même non linéaire, et pour **sélectionner des variables**.

## Pourquoi c'est utile en IA

Une question revient sans cesse en apprentissage automatique : cette variable aide-t-elle à prédire la cible ? La corrélation (semaine 10) ne détecte que les relations **linéaires**. L'information mutuelle détecte **toute** forme de dépendance. Elle sert à sélectionner les variables les plus utiles (`mutual_info_classif` dans scikit-learn), à choisir les questions d'un arbre de décision (le « gain d'information », bloc 3), et, dans les travaux récents, à apprendre des représentations sans étiquettes.

## L'entropie conditionnelle

Prenons deux variables : $X$, le temps qu'il fait (pluie ou sec), et $Y$, le fait qu'un passant porte un parapluie (oui ou non). Leur loi jointe :

|       | parapluie | pas de parapluie | total |
| ----- | --------- | ---------------- | ----- |
| pluie | 0,24      | 0,06             | 0,30  |
| sec   | 0,07      | 0,63             | 0,70  |
| total | 0,31      | 0,69             | 1     |

Sans rien observer, l'incertitude sur le temps vaut $H(X) = H(0{,}3 \,;\, 0{,}7) \approx 0{,}881$ bit.

Si l'on voit un parapluie, il pleut avec une probabilité $\dfrac{0{,}24}{0{,}31} \approx 0{,}77$ : l'incertitude diminue. Si l'on n'en voit pas, il fait sec avec une probabilité $\dfrac{0{,}63}{0{,}69} \approx 0{,}91$ : elle diminue encore plus.

L'**entropie conditionnelle** $H(X \mid Y)$ est l'incertitude **moyenne** qui reste sur $X$ quand on connaît $Y$ :

$$
H(X \mid Y) = \sum_y p(y)\, H(X \mid Y = y)
$$

Ici, $H(X \mid Y) \approx 0{,}31 \times 0{,}771 + 0{,}69 \times 0{,}426 \approx 0{,}533$ bit. Observer le parapluie a fait passer l'incertitude sur le temps de 0,881 à 0,533 bit.

Une règle utile relie ces quantités : $H(X, Y) = H(Y) + H(X \mid Y)$. L'incertitude sur le couple, c'est l'incertitude sur $Y$, plus ce qui reste sur $X$ une fois $Y$ connu.

## L'information mutuelle

L'**information mutuelle** est la réduction d'incertitude sur $X$ apportée par la connaissance de $Y$ :

$$
I(X ; Y) = H(X) - H(X \mid Y)
$$

Pour la météo : $I = 0{,}881 - 0{,}533 \approx 0{,}348$ bit. Voir le parapluie apporte environ 0,35 bit d'information sur le temps.

On peut aussi l'écrire directement avec la loi jointe :

$$
I(X ; Y) = \sum_{x, y} p(x, y)\,\log_2\frac{p(x, y)}{p(x)\,p(y)} = D_{\text{KL}}\big(p(x, y) \,\|\, p(x)\,p(y)\big)
$$

C'est la divergence KL (cours 3) entre la vraie loi jointe et ce qu'elle serait si les variables étaient indépendantes. D'où ses propriétés :

- $I(X ; Y) \geq 0$, et $I(X ; Y) = 0$ **si et seulement si** $X$ et $Y$ sont indépendantes ;
- elle est **symétrique** : $I(X ; Y) = I(Y ; X)$. Le parapluie renseigne autant sur la pluie que la pluie sur le parapluie ;
- elle est au plus égale à la plus petite des deux entropies : $I(X ; Y) \leq \min(H(X), H(Y))$. Une variable ne peut pas apprendre plus que ce qu'il y a à savoir.

![Deux disques qui se chevauchent : celui de gauche représente H(X), celui de droite H(Y). La partie commune, au centre, est l'information mutuelle I(X ; Y) ; la partie de gauche seule est H(X | Y), la partie de droite seule H(Y | X). L'ensemble des deux disques représente H(X, Y). Les valeurs de l'exemple de la météo sont indiquées.](images/information-mutuelle.svg 'L’information mutuelle est la partie commune des deux entropies : ce que chaque variable apprend sur l’autre.')

> **À vous (1).** Si $X$ et $Y$ sont indépendantes, que valent $H(X \mid Y)$ et $I(X ; Y)$ ? Et si $Y = X$ ?

## Une dépendance que la corrélation ne voit pas

On tire $x$ uniformément entre $-1$ et $1$, et l'on pose $y = x^2$ plus un petit bruit. La relation est parfaitement nette, mais **symétrique** : $y$ monte quand $x$ s'éloigne de 0, d'un côté comme de l'autre.

- La corrélation vaut environ $-0{,}01$ : elle ne voit rien (semaine 10).
- L'information mutuelle, estimée par scikit-learn, vaut environ 1,63 nat. Pour une variable sans rapport avec $y$, elle vaut environ 0,03 nat (le bruit de l'estimation).

L'information mutuelle détecte que connaître $x$ réduit fortement l'incertitude sur $y$, quelle que soit la forme de la relation.

## Sélectionner des variables

Sur les données de tumeurs du sein (`load_breast_cancer`), l'information mutuelle entre chacune des 30 variables et le diagnostic classe en tête les variables de taille des cellules les plus grosses : le pire périmètre (environ 0,47 nat), la pire aire (0,46), le pire rayon (0,45). En bas du classement, l'erreur sur la texture n'apporte presque rien (0,001 nat).

Deux limites :

- l'information mutuelle juge chaque variable **seule** : deux variables très informatives peuvent être redondantes (le périmètre et le rayon disent presque la même chose) ;
- pour des variables continues, elle doit être **estimée**, et l'estimation est bruitée avec peu de données.

## Le gain d'information des arbres de décision

Un arbre de décision (bloc 3) choisit à chaque étape la question qui sépare le mieux les classes. Le critère le plus classique est le **gain d'information** : l'information mutuelle entre la réponse à la question et la classe.

**Exemple.** Sur 10 e-mails, 4 sont des spams : $H = H(0{,}4 \,;\, 0{,}6) \approx 0{,}971$ bit. La question « contient le mot _gratuit_ ? » coupe en deux groupes : 4 e-mails avec le mot (3 spams), 6 sans (1 spam). Entropies des groupes : $H(0{,}75 \,;\, 0{,}25) \approx 0{,}811$ et $H\left(\dfrac{1}{6} \,;\, \dfrac{5}{6}\right) \approx 0{,}650$. Moyenne pondérée : $0{,}4 \times 0{,}811 + 0{,}6 \times 0{,}650 \approx 0{,}714$. Gain d'information : $0{,}971 - 0{,}714 \approx 0{,}26$ bit. L'arbre compare ce gain à celui des autres questions possibles, et garde la meilleure.

> **À vous (2).** Une question coupe les 10 e-mails en deux groupes qui contiennent chacun 40 % de spams. Quel est son gain d'information ?

## En Python

```python
import numpy as np
from sklearn.feature_selection import mutual_info_regression

# L'information mutuelle à partir d'une loi jointe (en bits)
J = np.array([[0.24, 0.06],
              [0.07, 0.63]])                  # lignes : pluie, sec ; colonnes : parapluie, pas de parapluie
px, py = J.sum(axis=1), J.sum(axis=0)
I = np.sum(J * np.log2(J / np.outer(px, py)))
print(round(I, 3))                            # 0.348

# Une dépendance non linéaire : la corrélation ne voit rien, l'information mutuelle si (en nats)
rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 2000)
y = x ** 2 + rng.normal(0, 0.05, 2000)
print(round(np.corrcoef(x, y)[0, 1], 3))                                  # -0.013
print(np.round(mutual_info_regression(x.reshape(-1, 1), y, random_state=0), 2))   # [1.63]
```

## À retenir

- L'entropie conditionnelle $H(X \mid Y)$ est l'incertitude moyenne qui reste sur $X$ quand on connaît $Y$.
- L'information mutuelle $I(X ; Y) = H(X) - H(X \mid Y)$ est ce que $Y$ apprend sur $X$ ; elle est symétrique.
- $I(X ; Y) = D_{\text{KL}}(p(x, y) \,\|\, p(x)p(y))$ : elle est nulle si et seulement si les variables sont indépendantes.
- Contrairement à la corrélation, elle détecte toutes les formes de dépendance.
- Elle sert à sélectionner des variables et à choisir les questions d'un arbre (gain d'information).

## Réponses

**Questions de rappel.**

1. En sommant la loi jointe sur les lignes ou sur les colonnes.
2. Quand la loi jointe est le produit des marginales : $P(X = x, Y = y) = P(X = x)\,P(Y = y)$ pour tous $x, y$.
3. Non : une corrélation nulle signifie seulement l'absence de relation linéaire.

**À vous (1).** Indépendantes : $H(X \mid Y) = H(X)$ et $I(X ; Y) = 0$. Si $Y = X$ : $H(X \mid Y) = 0$ (on sait tout) et $I(X ; Y) = H(X)$.

**À vous (2).** Chaque groupe a la même entropie que le départ, 0,971 bit : le gain est nul. La question ne sépare pas du tout les classes.
