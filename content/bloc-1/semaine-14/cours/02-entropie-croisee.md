# L'entropie croisée

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est l'entropie de la loi météo $\left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$ (cours 1) ?
2. Quelle perte obtient-on en écrivant le maximum de vraisemblance d'une sortie de Bernoulli (semaine 11, cours 3) ?
3. Que vaut la dérivée de la sigmoïde $\sigma$ (semaine 7) ?

## Objectifs du cours

- Définir l'**entropie croisée** $H(p, q)$ entre une vraie loi $p$ et une loi modèle $q$.
- Comprendre pourquoi $H(p, q) \geq H(p)$.
- Reconnaître dans l'entropie croisée la perte des **classifieurs**, et la relier au maximum de vraisemblance.
- Calculer la perte et son gradient pour une sortie **softmax**.

## Pourquoi c'est utile en IA

Presque tous les classifieurs modernes, de la régression logistique aux grands modèles de langage, sont entraînés en minimisant la même perte : l'**entropie croisée**. Dans PyTorch, elle s'appelle `CrossEntropyLoss` ; dans scikit-learn, `log_loss`. Vous l'avez déjà rencontrée à la semaine 11, comme conséquence du maximum de vraisemblance. Ce cours lui donne une seconde interprétation, en termes d'information : c'est le coût de décrire la réalité avec un modèle imparfait.

## Coder avec la mauvaise loi

Reprenons la station météo du cours 1, de vraie loi $p = \left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$. Un ingénieur qui ne connaît pas cette loi suppose que les quatre temps sont également probables : il utilise la loi $q = \left(\dfrac{1}{4}, \dfrac{1}{4}, \dfrac{1}{4}, \dfrac{1}{4}\right)$, et donc des codes de $-\log_2 \dfrac{1}{4} = 2$ bits pour chaque message.

En moyenne, sur les vrais messages, il dépense :

$$
H(p, q) = -\sum_x p(x)\,\log_2 q(x)
$$

Ici, $H(p, q) = 2$ bits, contre $H(p) = 1{,}75$ bit avec le code adapté. C'est l'**entropie croisée** de $q$ par rapport à $p$ : le nombre moyen de bits dépensés quand les données suivent $p$, mais qu'on les code comme si elles suivaient $q$.

Avec une loi modèle plus proche de la vérité, $q' = (0{,}4 \,;\, 0{,}3 \,;\, 0{,}2 \,;\, 0{,}1)$, on obtient $H(p, q') \approx 1{,}80$ bit : mieux que la loi uniforme, mais toujours plus que 1,75.

**L'inégalité fondamentale (de Gibbs) :**

$$
H(p, q) \geq H(p), \quad \text{avec égalité si et seulement si } q = p
$$

On ne peut jamais faire mieux que coder avec la vraie loi. Plus le modèle $q$ s'éloigne de $p$, plus l'entropie croisée est grande. L'écart $H(p, q) - H(p)$ est la divergence de Kullback-Leibler, sujet du cours 3.

> **À vous (1).** Lequel est le plus coûteux pour coder la météo : la loi uniforme $q$, ou une loi $q'' = \left(\dfrac{1}{8}, \dfrac{1}{8}, \dfrac{1}{4}, \dfrac{1}{2}\right)$ qui inverse les probabilités ? Calculez $H(p, q'')$.

## L'entropie croisée comme perte de classification

Un classifieur d'images à trois classes (chat, chien, oiseau) produit, pour chaque image, une loi $q = (q_1, q_2, q_3)$. La « vraie loi » d'une image dont l'étiquette est « chien » est certaine : $p = (0, 1, 0)$, un vecteur **one-hot**. L'entropie croisée se réduit alors à un seul terme :

$$
H(p, q) = -\sum_k p_k \ln q_k = -\ln q_{\text{vraie classe}}
$$

La perte d'une image est donc **moins le logarithme de la probabilité donnée à la bonne classe** (en apprentissage automatique, on utilise $\ln$, donc des nats).

| Probabilité de la bonne classe | Perte $-\ln q$ |
| ------------------------------ | -------------- |
| 0,99                           | 0,01           |
| 0,7                            | 0,36           |
| 0,1                            | 2,30           |
| 0,01                           | 4,61           |

La perte est presque nulle quand le modèle est confiant et a raison. Elle devient énorme quand il est confiant et a **tort** : donner 1 % à la bonne classe coûte 460 fois plus que lui donner 99 %. C'est voulu : l'entropie croisée punit sévèrement l'excès de confiance.

![La courbe de la perte −ln q en fonction de la probabilité q donnée à la bonne classe, entre 0 et 1 : elle part de très haut près de q = 0, descend rapidement, et s'annule en q = 1. Quatre points sont marqués : q = 0,01 (4,61), q = 0,1 (2,30), q = 0,7 (0,36) et q = 0,99 (0,01).](images/perte-entropie-croisee.svg 'La perte d’entropie croisée : presque nulle quand la bonne classe reçoit une forte probabilité, très grande quand le modèle se trompe avec assurance.')

Sur un jeu de données, on prend la **moyenne** des pertes. C'est exactement l'opposé de la log-vraisemblance moyenne du modèle (semaine 11) : **minimiser l'entropie croisée, c'est maximiser la vraisemblance**. Pour deux classes, on retrouve la perte de la régression logistique :

$$
-\big[\,y\ln\hat{p} + (1 - y)\ln(1 - \hat{p})\,\big]
$$

> **À vous (2).** Un modèle donne la probabilité 0,5 à la bonne classe pour toutes les images. Quelle est son entropie croisée moyenne ? Que vaut-elle pour un modèle à 10 classes qui répond toujours la loi uniforme ?

## Avec une sortie softmax

Un réseau de classification calcule d'abord des **scores** (ou _logits_) $z_1, \ldots, z_K$, des nombres quelconques, puis les transforme en probabilités avec la fonction **softmax** :

$$
q_k = \frac{e^{z_k}}{\sum_j e^{z_j}}
$$

Les exponentielles rendent tout positif ; la division fait sommer à 1.

**Exemple résolu.** Scores $z = (2 \,;\, 1 \,;\, 0{,}1)$, vraie classe : la première.

1. $e^2 \approx 7{,}389$, $e^1 \approx 2{,}718$, $e^{0{,}1} \approx 1{,}105$, de somme $11{,}212$.
2. $q \approx (0{,}659 \,;\, 0{,}242 \,;\, 0{,}099)$.
3. Perte : $-\ln 0{,}659 \approx 0{,}417$.

**Le gradient est remarquablement simple.** La dérivée de la perte par rapport aux scores vaut :

$$
\frac{\partial L}{\partial z_k} = q_k - p_k
$$

c'est-à-dire « probabilités prédites moins vraie loi ». Ici : $(0{,}659 - 1 \,;\, 0{,}242 \,;\, 0{,}099) = (-0{,}341 \,;\, 0{,}242 \,;\, 0{,}099)$. La descente de gradient augmente le score de la bonne classe et diminue les autres, proportionnellement à leur probabilité. C'est la même forme $\hat{p} - y$ que pour la régression logistique (semaine 11).

## Pourquoi pas l'erreur quadratique ?

On pourrait entraîner un classifieur en minimisant $(\hat{p} - y)^2$. Mais avec une sortie sigmoïde, quand le modèle se trompe lourdement, le gradient **s'évanouit**. Pour un exemple positif avec un score $s = -4$ ($\hat{p} \approx 0{,}018$) :

- gradient de l'entropie croisée par rapport à $s$ : $\hat{p} - 1 \approx -0{,}98$, un signal fort ;
- gradient de l'erreur quadratique : $2(\hat{p} - 1)\,\hat{p}(1 - \hat{p}) \approx -0{,}035$, presque rien.

Avec l'erreur quadratique, un modèle très faux apprend très lentement : c'est le terme $\hat{p}(1 - \hat{p})$ de la dérivée de la sigmoïde qui écrase tout. Le logarithme de l'entropie croisée l'annule exactement. De plus, l'entropie croisée est convexe pour la régression logistique, alors que l'erreur quadratique composée avec la sigmoïde ne l'est pas.

## En Python

```python
import numpy as np
from sklearn.metrics import log_loss

# Entropie croisée de deux lois (en bits)
p = np.array([1 / 2, 1 / 4, 1 / 8, 1 / 8])
q = np.array([1 / 4] * 4)
print(-np.sum(p * np.log2(q)))                       # 2.0

# Softmax et perte d'un exemple
z = np.array([2.0, 1.0, 0.1])
q = np.exp(z) / np.exp(z).sum()
print(np.round(q, 3), round(-np.log(q[0]), 3))       # [0.659 0.242 0.099] 0.417
print(np.round(q - np.array([1, 0, 0]), 3))          # le gradient : [-0.341  0.242  0.099]

# Perte moyenne sur un petit jeu de données
y = [0, 2, 1, 0]
P = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8], [0.3, 0.4, 0.3], [0.9, 0.05, 0.05]])
print(round(log_loss(y, P), 4))                      # 0.4004
```

Dans PyTorch, `nn.CrossEntropyLoss` prend directement les **scores** (et non les probabilités) : elle applique la softmax et le logarithme en une seule opération, plus stable numériquement.

## À retenir

- L'entropie croisée $H(p, q) = -\sum p(x)\log q(x)$ est le coût moyen de coder des données de loi $p$ avec le modèle $q$.
- $H(p, q) \geq H(p)$, avec égalité si et seulement si $q = p$.
- Pour une étiquette certaine, la perte vaut $-\ln q_{\text{vraie classe}}$ ; elle punit sévèrement les erreurs commises avec assurance.
- Minimiser l'entropie croisée moyenne, c'est maximiser la vraisemblance.
- Avec une softmax, le gradient par rapport aux scores vaut $q - p$ ; il ne s'évanouit pas, contrairement à l'erreur quadratique.

## Réponses

**Questions de rappel.**

1. 1,75 bit.
2. L'entropie croisée : $-\sum [y_i\ln\hat{p}_i + (1 - y_i)\ln(1 - \hat{p}_i)]$.
3. $\sigma'(s) = \sigma(s)(1 - \sigma(s))$.

**À vous (1).** $H(p, q'') = \dfrac{1}{2} \times 3 + \dfrac{1}{4} \times 3 + \dfrac{1}{8} \times 2 + \dfrac{1}{8} \times 1 = 2{,}625$ bits : pire que la loi uniforme (2 bits). Un modèle qui se trompe avec assurance coûte plus cher qu'un modèle qui avoue son ignorance.

**À vous (2).** $-\ln 0{,}5 \approx 0{,}693$. Pour 10 classes et la loi uniforme, $-\ln 0{,}1 \approx 2{,}303$ : c'est la perte typique d'un réseau au tout début de l'entraînement, une bonne vérification que tout est bien branché.
