# Le gradient numérique

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Écrivez la définition de la dérivée $f'(a)$ comme une limite (cours 1).
2. Écrivez le développement de Taylor de $f(a + h)$ à l'ordre 2 (cours 1).
3. Quel est le gradient de l'erreur quadratique des salaires au point $m = 1$, $c = 0$ (cours 2) ?

## Objectifs du cours

- Estimer une dérivée, puis un gradient, avec de **petites différences**, sans aucune formule.
- Comparer la différence avant et la différence centrée, et expliquer leur précision avec Taylor.
- Choisir le pas $h$ en tenant compte des erreurs d'arrondi de l'ordinateur.
- Vérifier un gradient calculé à la main : le **contrôle de gradient**.

## Pourquoi c'est utile en IA

Les formules de gradient écrites à la main sont une source d'erreurs fréquente : un facteur 2 oublié, un signe inversé. Et une erreur de gradient ne fait pas planter le programme : le modèle apprend mal, sans message d'erreur. Le gradient numérique ne demande que de savoir **calculer** la fonction. Il est trop lent pour entraîner un vrai réseau, mais c'est l'outil standard pour vérifier qu'un gradient est juste. Les bibliothèques d'apprentissage profond l'utilisent pour tester leurs propres dérivées.

## La différence avant

La dérivée est la limite du taux d'accroissement. Au lieu de passer à la limite, on prend simplement un $h$ petit :

$$
f'(a) \approx \frac{f(a + h) - f(a)}{h}
$$

C'est la **différence avant**. Elle coûte deux évaluations de la fonction.

**Exemple résolu.** $f(x) = x^3$ en $a = 2$, où la vraie dérivée vaut $f'(2) = 3 \times 4 = 12$.

1. Avec $h = 0{,}1$ : $\dfrac{2{,}1^3 - 2^3}{0{,}1} = \dfrac{9{,}261 - 8}{0{,}1} = 12{,}61$. Erreur : $0{,}61$.
2. Avec $h = 0{,}01$ : $\dfrac{2{,}01^3 - 8}{0{,}01} = 12{,}0601$. Erreur : $0{,}0601$.

L'erreur est divisée par 10 quand $h$ est divisé par 10 : elle est **proportionnelle à $h$**.

**L'explication par Taylor.** $f(a + h) = f(a) + f'(a)\,h + \dfrac{f''(a)}{2}h^2 + \ldots$, donc

$$
\frac{f(a + h) - f(a)}{h} = f'(a) + \frac{f''(a)}{2}\,h + \ldots
$$

L'erreur vaut environ $\dfrac{f''(a)}{2}h$. Ici $f''(2) = 12$, d'où une erreur de $6h$ : $0{,}6$ pour $h = 0{,}1$, ce que l'on a trouvé.

## La différence centrée

On fait mieux en regardant des deux côtés du point :

$$
f'(a) \approx \frac{f(a + h) - f(a - h)}{2h}
$$

**Reprenons $x^3$ en 2.** Avec $h = 0{,}1$ : $\dfrac{9{,}261 - 6{,}859}{0{,}2} = \dfrac{2{,}402}{0{,}2} = 12{,}01$. Erreur : $0{,}01$, soixante fois moins que la différence avant, pour le même nombre d'évaluations. Avec $h = 0{,}01$, l'erreur tombe à $0{,}0001$.

**L'explication par Taylor.** En écrivant les développements de $f(a + h)$ et de $f(a - h)$ et en les soustrayant, les termes en $h^2$ s'annulent (ils ont le même signe des deux côtés) :

$$
\frac{f(a + h) - f(a - h)}{2h} = f'(a) + \frac{f'''(a)}{6}\,h^2 + \ldots
$$

L'erreur est **proportionnelle à $h^2$** : diviser $h$ par 10 la divise par 100. Ici $f''' = 6$, donc l'erreur vaut $h^2$ : $0{,}01$ pour $h = 0{,}1$.

> **À vous (1).** Estimez la dérivée de $\sqrt{x}$ en $x = 4$ avec la différence centrée et $h = 0{,}01$. Comparez avec la valeur exacte $\dfrac{1}{4}$.

## Trop petit, c'est mauvais aussi

On pourrait croire qu'il suffit de prendre $h$ minuscule. Mais l'ordinateur ne stocke qu'environ 16 chiffres significatifs (les nombres à virgule flottante en `float64`). Quand $h$ est très petit, $f(a + h)$ et $f(a)$ sont presque égaux, et leur différence ne garde que quelques chiffres justes : c'est l'**erreur d'arrondi**. On la divise ensuite par le tout petit $h$, ce qui l'amplifie.

Il y a donc deux erreurs qui tirent en sens contraire : l'erreur de Taylor diminue avec $h$, l'erreur d'arrondi augmente quand $h$ diminue.

![L'erreur sur la dérivée de x³ en 2, en fonction du pas h, sur des échelles logarithmiques. Les deux courbes ont la forme d'un V : l'erreur baisse quand h diminue, puis remonte. La différence avant est au plus bas vers h = 10⁻⁸, avec une erreur d'environ 10⁻⁷ ; la différence centrée vers h = 10⁻⁵, avec une erreur d'environ 10⁻¹⁰.](images/erreur-pas.svg 'À gauche (h grand), l’erreur de Taylor domine ; à droite (h minuscule), l’erreur d’arrondi. La différence centrée descend plus bas, avec un pas plus grand.')

En pratique :

- différence avant : $h \approx 10^{-8}$, environ 8 chiffres justes ;
- différence centrée : $h \approx 10^{-5}$, environ 10 chiffres justes.

La différence centrée avec $h = 10^{-5}$ est le choix habituel.

## Le gradient numérique

Pour une fonction de $n$ variables, on estime chaque dérivée partielle en bougeant **une seule** variable à la fois, avec le vecteur $\vec{e}_i$ qui vaut 1 en position $i$ et 0 ailleurs :

$$
\frac{\partial f}{\partial x_i}(\vec{a}) \approx \frac{f(\vec{a} + h\,\vec{e}_i) - f(\vec{a} - h\,\vec{e}_i)}{2h}
$$

```python
import numpy as np

def gradient_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in range(a.size):
        e = np.zeros_like(a)
        e[i] = h
        grad[i] = (f(a + e) - f(a - e)) / (2 * h)
    return grad
```

**Le coût.** Il faut $2n$ évaluations de la fonction. Pour les 2 paramètres d'une droite, c'est rien. Pour un réseau d'un million de paramètres, il faudrait deux millions de passages sur toutes les données **pour un seul pas** de descente : impossible. C'est pourquoi on calcule les gradients exactement, avec la **rétropropagation** ou la **différentiation automatique** (semaine 8), qui coûtent à peu près autant qu'une seule évaluation de la fonction.

> **À vous (2).** Combien d'évaluations de la fonction d'erreur faut-il pour un gradient numérique centré d'un modèle à 1 000 paramètres ?

## Le contrôle de gradient

Le bon usage du gradient numérique est de **vérifier** un gradient calculé avec une formule. On compare les deux vecteurs avec l'**erreur relative** :

$$
\text{erreur relative} = \frac{\|\vec{g}_{\text{formule}} - \vec{g}_{\text{numérique}}\|}{\|\vec{g}_{\text{formule}}\| + \|\vec{g}_{\text{numérique}}\|}
$$

On divise par la taille des gradients pour que le résultat ne dépende pas de leur ordre de grandeur. Avec la différence centrée et $h = 10^{-5}$ :

| Erreur relative              | Diagnostic                             |
| ---------------------------- | -------------------------------------- |
| moins de $10^{-7}$           | la formule est juste                   |
| entre $10^{-7}$ et $10^{-4}$ | à examiner                             |
| plus de $10^{-4}$            | la formule est presque sûrement fausse |

**Exemple résolu.** Le gradient de l'erreur des salaires (cours 2), au point $m = 1$, $c = 0$.

1. La formule du cours 2 donne $(-8{,}5;\ -3)$.
2. Le gradient numérique donne aussi $(-8{,}5;\ -3)$, à $10^{-10}$ près ; l'erreur relative est d'environ $6 \times 10^{-13}$ : la formule est juste.
3. Imaginons qu'on ait oublié le facteur 2 de la règle de la chaîne : la formule fausse donne $(-4{,}25;\ -1{,}5)$. L'erreur relative vaut alors $\dfrac{1}{3}$ : le contrôle détecte l'erreur immédiatement.

## En Python

```python
import numpy as np

x = np.array([1, 2, 3, 4])
y = np.array([2, 3, 5, 6])
erreur = lambda t: np.mean((t[1] + t[0] * x - y) ** 2)        # t = (m, c)

def gradient_formule(t):
    ecart = t[1] + t[0] * x - y
    return np.array([2 * np.mean(ecart * x), 2 * np.mean(ecart)])

def gradient_faux(t):                                          # le facteur 2 est oublié
    ecart = t[1] + t[0] * x - y
    return np.array([np.mean(ecart * x), np.mean(ecart)])

def gradient_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in range(a.size):
        e = np.zeros_like(a)
        e[i] = h
        grad[i] = (f(a + e) - f(a - e)) / (2 * h)
    return grad

def erreur_relative(g1, g2):
    return np.linalg.norm(g1 - g2) / (np.linalg.norm(g1) + np.linalg.norm(g2))

t = np.array([1.0, 0.0])
gn = gradient_numerique(erreur, t)
print(gn.round(6))                                       # [-8.5 -3. ]
print(erreur_relative(gradient_formule(t), gn) < 1e-7)   # True
print(erreur_relative(gradient_faux(t), gn).round(3))    # 0.333 : erreur détectée

# Une descente de gradient qui n'utilise que le gradient numérique
t = np.array([1.0, 0.0])
for _ in range(1000):
    t = t - 0.05 * gradient_numerique(erreur, t)
print(t.round(3), erreur(t).round(4))                    # [1.4 0.5] 0.05 : la droite des moindres carrés
```

## À retenir

- Différence avant : $\dfrac{f(a + h) - f(a)}{h}$, erreur proportionnelle à $h$. Différence centrée : $\dfrac{f(a + h) - f(a - h)}{2h}$, erreur proportionnelle à $h^2$.
- Un $h$ trop petit amplifie les erreurs d'arrondi ; pour la différence centrée, $h \approx 10^{-5}$ est un bon choix.
- Le gradient numérique estime chaque dérivée partielle en bougeant une variable à la fois : $2n$ évaluations, trop lent pour entraîner un réseau.
- Son rôle : le **contrôle de gradient**. Une erreur relative inférieure à $10^{-7}$ confirme une formule.

## Réponses

**Questions de rappel.**

1. $f'(a) = \lim\limits_{h \to 0} \dfrac{f(a + h) - f(a)}{h}$.
2. $f(a + h) \approx f(a) + f'(a)\,h + \dfrac{f''(a)}{2}h^2$.
3. $(-8{,}5;\ -3)$ : $-8{,}5$ pour la pente $m$, $-3$ pour l'ordonnée à l'origine $c$.

**À vous (1).** $\dfrac{\sqrt{4{,}01} - \sqrt{3{,}99}}{0{,}02} \approx 0{,}2500002$. L'erreur, environ $2 \times 10^{-7}$, est conforme à la formule $\dfrac{|f'''(4)|}{6}h^2$, puisque $f'''(4) = \dfrac{3}{8} \times 4^{-5/2} = \dfrac{3}{256}$ donne $\dfrac{3}{256 \times 6} \times 10^{-4} \approx 2 \times 10^{-7}$.

**À vous (2).** Deux évaluations par paramètre : $2 \times 1\,000 = 2\,000$ évaluations, pour un seul gradient.
