# La divergence de Kullback-Leibler

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Que valent $H(p)$ et $H(p, q)$ pour la météo $p = \left(\dfrac{1}{2}, \dfrac{1}{4}, \dfrac{1}{8}, \dfrac{1}{8}\right)$ et la loi uniforme $q$ (cours 2) ?
2. Que vaut $\ln\dfrac{a}{b}$ en fonction de $\ln a$ et $\ln b$ ?
3. Qu'est-ce qu'une distance doit vérifier (semaine 5) ?

## Objectifs du cours

- Définir la **divergence de Kullback-Leibler** $D_{\text{KL}}(p \,\|\, q)$ et la calculer.
- Connaître ses propriétés : positive, nulle seulement si $p = q$, **non symétrique**.
- Comprendre pourquoi minimiser l'entropie croisée revient à minimiser la divergence KL.
- Connaître ses usages en apprentissage automatique, et la différence entre ses deux sens.

## Pourquoi c'est utile en IA

La divergence de Kullback-Leibler mesure à quel point une loi modèle s'écarte d'une loi de référence. Elle apparaît dès qu'on compare des lois de probabilité : l'entraînement de tout classifieur la minimise sans le dire, les auto-encodeurs variationnels (bloc 5) l'utilisent pour organiser leur espace latent, la **distillation** l'emploie pour qu'un petit modèle imite un grand, et l'ajustement des grands modèles de langage par retours humains ajoute une pénalité KL pour que le modèle ajusté ne s'éloigne pas trop du modèle de départ.

## Le coût en trop

Au cours 2, coder la météo $p$ avec la loi uniforme $q$ coûtait $H(p, q) = 2$ bits par message, contre $H(p) = 1{,}75$ bit avec le code adapté. Les 0,25 bit en trop sont le prix de l'erreur de modèle. C'est la **divergence de Kullback-Leibler** :

$$
D_{\text{KL}}(p \,\|\, q) = H(p, q) - H(p) = \sum_x p(x)\,\log\frac{p(x)}{q(x)}
$$

On la lit « divergence de $q$ par rapport à $p$ » : $p$ est la référence (la réalité), $q$ le modèle. C'est la moyenne, sous $p$, du logarithme du rapport des probabilités.

**Exemple résolu : la météo.** Avec $q$ uniforme ($\dfrac{1}{4}$ partout) :

$$
D_{\text{KL}} = \frac{1}{2}\log_2\frac{1/2}{1/4} + \frac{1}{4}\log_2\frac{1/4}{1/4} + 2 \times \frac{1}{8}\log_2\frac{1/8}{1/4} = \frac{1}{2} + 0 - \frac{1}{4} = 0{,}25 \text{ bit}
$$

On retrouve bien $2 - 1{,}75$.

> **À vous (1).** Calculez $D_{\text{KL}}(p \,\|\, q)$ en bits pour $p = (0{,}5 \,;\, 0{,}5)$ et $q = (0{,}25 \,;\, 0{,}75)$.

## Les propriétés

1. **Toujours positive ou nulle** : $D_{\text{KL}}(p \,\|\, q) \geq 0$. C'est l'inégalité de Gibbs du cours 2.
2. **Nulle si et seulement si $p = q$.** Elle mesure donc bien un écart entre deux lois.
3. **Non symétrique** : en général, $D_{\text{KL}}(p \,\|\, q) \neq D_{\text{KL}}(q \,\|\, p)$. Pour deux lois de Bernoulli, en nats : $D_{\text{KL}}(\mathcal{B}(0{,}5) \,\|\, \mathcal{B}(0{,}9)) \approx 0{,}511$, mais $D_{\text{KL}}(\mathcal{B}(0{,}9) \,\|\, \mathcal{B}(0{,}5)) \approx 0{,}368$. Ce n'est donc **pas une distance** au sens de la semaine 5, d'où le nom de « divergence ».
4. **Elle peut être infinie** : si le modèle donne une probabilité nulle à un événement qui arrive ($q(x) = 0$ alors que $p(x) > 0$), le terme $p(x)\log\dfrac{p(x)}{0}$ est infini. Un modèle ne doit jamais déclarer impossible ce qui peut arriver : c'est une autre raison d'utiliser le lissage de Laplace (semaine 11).

## Minimiser l'entropie croisée, c'est minimiser la divergence KL

Quand on entraîne un modèle $q_\theta$ sur des données de loi $p$, on minimise l'entropie croisée :

$$
H(p, q_\theta) = H(p) + D_{\text{KL}}(p \,\|\, q_\theta)
$$

L'entropie $H(p)$ des données ne dépend pas des paramètres $\theta$ : c'est une constante. **Minimiser l'entropie croisée revient donc exactement à minimiser la divergence KL** entre les données et le modèle, c'est-à-dire à rapprocher le modèle de la réalité.

On a ainsi trois descriptions du même entraînement : maximiser la vraisemblance (semaine 11), minimiser l'entropie croisée (cours 2), minimiser la divergence KL. La perte d'entropie croisée ne descend jamais sous $H(p)$ : si les étiquettes elles-mêmes sont bruitées ou ambiguës, il reste une perte incompressible.

## Les deux sens de la divergence

Comme la divergence n'est pas symétrique, le choix du sens change le résultat. Ajustons une seule loi normale $q$ à une loi $p$ à **deux bosses** (un mélange de deux normales centrées en $-2{,}5$ et $2{,}5$, d'écart-type 0,8).

- **Sens direct** $D_{\text{KL}}(p \,\|\, q)$ : la moyenne est prise sous $p$. Le modèle est très pénalisé s'il donne une probabilité faible là où $p$ est forte. Il s'étale pour **couvrir les deux bosses** : on obtient une normale centrée en 0, d'écart-type 2,62, qui met beaucoup de probabilité au milieu, là où $p$ n'en a presque pas.
- **Sens inverse** $D_{\text{KL}}(q \,\|\, p)$ : la moyenne est prise sous $q$. Le modèle est très pénalisé s'il met de la probabilité là où $p$ n'en a pas. Il se loge **dans une seule bosse** : on obtient une normale centrée en 2,5, d'écart-type 0,81.

![Une loi à deux bosses, en gris, centrées en −2,5 et 2,5. En bleu, la normale ajustée par la divergence directe : une large cloche centrée en 0, qui couvre les deux bosses mais aussi le creux entre elles. En orange, la normale ajustée par la divergence inverse : une cloche étroite posée exactement sur la bosse de droite.](images/kl-deux-sens.svg 'La divergence directe couvre toutes les bosses de la loi ; la divergence inverse en choisit une seule.')

Le sens direct est celui du maximum de vraisemblance et de l'entraînement des classifieurs. Le sens inverse apparaît dans l'inférence variationnelle (bloc 5) et dans la pénalité des grands modèles de langage.

> **À vous (2).** Un modèle génératif d'images, entraîné avec la divergence inverse, produit des images très nettes, mais toujours du même genre. Lequel des deux comportements ci-dessus cela rappelle-t-il ?

## La divergence KL en IA

- **Distillation** : un petit modèle (l'élève) apprend à reproduire les lois de probabilité d'un grand modèle (le maître), en minimisant $D_{\text{KL}}(q_{\text{maître}} \,\|\, q_{\text{élève}})$. Les probabilités du maître, plus riches qu'une étiquette one-hot, transmettent aussi ses « hésitations ».
- **Ajustement des modèles de langage** : quand on ajuste un modèle avec des retours humains, on ajoute à l'objectif une pénalité $\beta \, D_{\text{KL}}(q_{\text{ajusté}} \,\|\, q_{\text{référence}})$, pour qu'il reste proche du modèle de départ et ne dérive pas vers des réponses étranges.
- **Auto-encodeurs variationnels** (bloc 5) : un terme KL rapproche la loi de l'espace latent d'une loi normale standard.
- **Surveillance des données** : comparer la loi d'une variable aujourd'hui à sa loi lors de l'entraînement permet de détecter une **dérive des données**.

## En Python

```python
import numpy as np
from scipy.stats import entropy

p = np.array([1 / 2, 1 / 4, 1 / 8, 1 / 8])
q = np.array([1 / 4] * 4)
# scipy.stats.entropy(p, q) calcule la divergence KL D(p || q)
print(round(entropy(p, q, base=2), 3))                  # 0.25
print(np.sum(p * np.log2(p / q)))                       # 0.25 : la même chose à la main

# L'asymétrie, en nats
b1, b2 = np.array([0.5, 0.5]), np.array([0.9, 0.1])
print(round(entropy(b1, b2), 3), round(entropy(b2, b1), 3))   # 0.511 0.368

# Une probabilité nulle dans le modèle rend la divergence infinie
print(entropy([0.5, 0.5], [1.0, 0.0]))                  # inf
```

## À retenir

- $D_{\text{KL}}(p \,\|\, q) = \sum p(x)\log\dfrac{p(x)}{q(x)} = H(p, q) - H(p)$ : le coût en trop de coder $p$ avec le modèle $q$.
- Elle est positive, nulle seulement si $p = q$, mais **non symétrique** : ce n'est pas une distance.
- Elle est infinie si le modèle déclare impossible un événement qui peut arriver.
- Minimiser l'entropie croisée = minimiser $D_{\text{KL}}(p \,\|\, q_\theta)$ = maximiser la vraisemblance.
- Le sens direct couvre toutes les bosses de la loi ; le sens inverse se concentre sur une seule.

## Réponses

**Questions de rappel.**

1. $H(p) = 1{,}75$ bit et $H(p, q) = 2$ bits.
2. $\ln\dfrac{a}{b} = \ln a - \ln b$.
3. Être positive, nulle seulement entre un point et lui-même, symétrique, et vérifier l'inégalité triangulaire.

**À vous (1).** $0{,}5\log_2\dfrac{0{,}5}{0{,}25} + 0{,}5\log_2\dfrac{0{,}5}{0{,}75} = 0{,}5 \times 1 + 0{,}5 \times (-0{,}585) \approx 0{,}208$ bit.

**À vous (2).** Le sens inverse : le modèle se concentre sur une seule « bosse » de la vraie loi (un seul genre d'images) et la reproduit très bien, en ignorant les autres. On parle d'**effondrement de modes**.
