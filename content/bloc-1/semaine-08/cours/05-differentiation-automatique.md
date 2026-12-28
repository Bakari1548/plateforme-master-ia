# La différentiation automatique

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Combien d'évaluations de la fonction demande un gradient numérique centré à $n$ paramètres (semaine 7, cours 5) ?
2. Dans la rétropropagation, que fait-on pendant la passe avant, et pendant la passe arrière (cours 2) ?
3. Quand une variable influence le résultat par deux chemins, comment combine-t-on les deux contributions (cours 2) ?

## Objectifs du cours

- Comparer les trois façons de calculer une dérivée sur ordinateur : symbolique, numérique, automatique.
- Comprendre le **mode arrière** de la différentiation automatique, et pourquoi il coûte à peu près le prix d'une seule évaluation de la fonction.
- Connaître la règle de chaque opération élémentaire dans la passe arrière.
- Écrire un **mini-moteur de gradient** en Python, et l'utiliser sur le petit réseau du cours 2.

## Pourquoi c'est utile en IA

C'est l'objectif de la semaine : préparer la rétropropagation et coder un mini-moteur de gradient. Quand vous écrivez `loss.backward()` en PyTorch, une centaine de lignes comme celles de ce cours se mettent en marche : chaque opération a été enregistrée dans un graphe, et le moteur le parcourt à l'envers. Comprendre ce mécanisme vous permettra de lire les messages d'erreur, de savoir pourquoi il faut remettre les gradients à zéro, et de ne plus voir l'apprentissage profond comme une boîte noire.

## Trois façons de dériver sur ordinateur

**La dérivation symbolique.** Un logiciel de calcul formel, comme SymPy, applique les règles de dérivation à la formule et rend une nouvelle formule. C'est exact, mais les formules **gonflent** : la dérivée d'une composition de 50 fonctions, développée, peut devenir énorme et répéter mille fois les mêmes sous-calculs. Et elle ne s'applique pas à un programme avec des boucles et des `if`.

**La dérivation numérique.** Les petites différences de la semaine 7 : simples, mais approchées, et coûteuses, avec $2n$ évaluations pour $n$ paramètres.

**La différentiation automatique.** On découpe le calcul en **opérations élémentaires** (addition, multiplication, exponentielle…) dont on connaît la dérivée, et on applique la règle de la chaîne **sur des nombres**, au fil du calcul, au lieu de manipuler des formules. Le résultat est exact (aux arrondis près), ne gonfle pas, et marche sur n'importe quel programme. C'est ce que font PyTorch, TensorFlow et JAX.

## Le mode arrière

La règle de la chaîne peut se parcourir dans deux sens.

- **Mode avant** : on part d'une entrée, et on propage vers l'avant, avec chaque valeur, sa dérivée par rapport à cette entrée. Une passe donne les dérivées par rapport à **une** entrée : pour $n$ paramètres, il faut $n$ passes.
- **Mode arrière** : on fait une passe avant normale en mémorisant le graphe, puis on part de la sortie et on remonte, en calculant la dérivée de la sortie par rapport à **chaque** nœud. Une passe arrière donne d'un coup les dérivées par rapport à **toutes** les entrées.

En IA, il y a une sortie (l'erreur) et des millions d'entrées (les paramètres) : le mode arrière est le bon choix. Une passe avant plus une passe arrière coûtent environ deux à trois fois une seule évaluation de l'erreur, que le réseau ait mille ou un milliard de paramètres. Comparé aux deux millions d'évaluations du gradient numérique pour un million de paramètres, le gain est gigantesque. Le mode arrière appliqué aux réseaux de neurones, c'est la rétropropagation du cours 2.

## Les règles locales de la passe arrière

Dans la passe arrière, chaque nœud reçoit le gradient de la sortie par rapport à lui, qu'on note $\bar{v}$ (« v barre »), et doit le transmettre à ses entrées. Il suffit de connaître sa dérivée locale :

| Opération        | Ce que reçoit chaque entrée                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| $v = a + b$      | $\bar{a} \mathrel{+}= \bar{v}$ et $\bar{b} \mathrel{+}= \bar{v}$ : l'addition **distribue** le gradient tel quel               |
| $v = a \times b$ | $\bar{a} \mathrel{+}= \bar{v} \times b$ et $\bar{b} \mathrel{+}= \bar{v} \times a$ : la multiplication **échange** les valeurs |
| $v = f(a)$       | $\bar{a} \mathrel{+}= \bar{v} \times f'(a)$                                                                                    |

Le signe $\mathrel{+}=$ est essentiel : quand une valeur sert plusieurs fois, ses gradients venant des différents chemins **s'additionnent** (cours 2).

**Exemple résolu.** $f(x, y) = (x + y) \times x$, en $x = 2$, $y = 3$.

1. Passe avant : $a = x + y = 5$, puis $f = a \times x = 10$.
2. Passe arrière : on part de $\bar{f} = 1$.
3. Nœud $f = a \times x$ (multiplication) : $\bar{a} \mathrel{+}= 1 \times x = 2$ et $\bar{x} \mathrel{+}= 1 \times a = 5$.
4. Nœud $a = x + y$ (addition) : $\bar{x} \mathrel{+}= \bar{a} = 2$, donc $\bar{x} = 5 + 2 = 7$ ; et $\bar{y} \mathrel{+}= 2$, donc $\bar{y} = 2$.

Vérification : $f = x^2 + xy$, donc $\dfrac{\partial f}{\partial x} = 2x + y = 7$ et $\dfrac{\partial f}{\partial y} = x = 2$. Sans le $\mathrel{+}=$, on aurait oublié l'un des deux chemins de $x$ et trouvé 5 ou 2.

![Le graphe de calcul de f = (x + y) × x. La valeur x = 2 part vers deux nœuds : l'addition (avec y = 3), qui donne a = 5, et la multiplication finale, qui donne f = 10. En orange, les gradients reviennent : 1 sur f, 2 vers a, 5 directement vers x, 2 de l'addition vers x et vers y. Sur x, les deux contributions s'additionnent : 5 + 2 = 7.](images/graphe-autodiff.svg 'Quand une valeur sert deux fois, les gradients des deux chemins s’additionnent : 5 + 2 = 7.')

> **À vous (1).** Faites la passe arrière de $g(x, y) = x \times y + y$ en $x = 4$, $y = -1$. Vérifiez avec les dérivées partielles.

## Un mini-moteur de gradient

Écrivons le moteur. Chaque nombre du calcul devient un objet `Valeur`, qui retient sa valeur (`donnee`), son gradient (`grad`), les valeurs dont il est issu (`parents`), et une petite fonction qui sait transmettre son gradient à ses parents (`_retour`). Les méthodes spéciales de Python comme `__add__` et `__mul__` permettent d'écrire `a + b` et `a * b` avec ces objets : c'est la **surcharge d'opérateurs**.

```python
import math

class Valeur:
    def __init__(self, donnee, parents=()):
        self.donnee = donnee
        self.grad = 0.0
        self.parents = parents
        self._retour = lambda: None        # rien à transmettre pour une feuille

    def __add__(self, autre):
        autre = autre if isinstance(autre, Valeur) else Valeur(autre)
        sortie = Valeur(self.donnee + autre.donnee, (self, autre))
        def _retour():                     # l'addition distribue
            self.grad += sortie.grad
            autre.grad += sortie.grad
        sortie._retour = _retour
        return sortie

    def __mul__(self, autre):
        autre = autre if isinstance(autre, Valeur) else Valeur(autre)
        sortie = Valeur(self.donnee * autre.donnee, (self, autre))
        def _retour():                     # la multiplication échange
            self.grad += sortie.grad * autre.donnee
            autre.grad += sortie.grad * self.donnee
        sortie._retour = _retour
        return sortie

    def __pow__(self, n):                  # n est un nombre ordinaire
        sortie = Valeur(self.donnee ** n, (self,))
        def _retour():
            self.grad += sortie.grad * n * self.donnee ** (n - 1)
        sortie._retour = _retour
        return sortie

    def exp(self):
        sortie = Valeur(math.exp(self.donnee), (self,))
        def _retour():                     # la dérivée de exp est exp
            self.grad += sortie.grad * sortie.donnee
        sortie._retour = _retour
        return sortie

    # Les autres opérations se déduisent des précédentes
    def __neg__(self): return self * -1
    def __sub__(self, autre): return self + (-autre)
    def __truediv__(self, autre): return self * autre ** -1
    def __radd__(self, autre): return self + autre
    def __rmul__(self, autre): return self * autre
    def __rsub__(self, autre): return Valeur(autre) - self

    def sigmoide(self):
        return 1 / (1 + (-self).exp())

    def __rtruediv__(self, autre): return Valeur(autre) / self

    def retropropager(self):
        # 1. Ranger les nœuds pour que chacun vienne après ses parents (tri topologique)
        ordre, vus = [], set()
        def visiter(v):
            if v not in vus:
                vus.add(v)
                for p in v.parents:
                    visiter(p)
                ordre.append(v)
        visiter(self)
        # 2. Partir de la sortie, et remonter dans l'ordre inverse
        self.grad = 1.0
        for v in reversed(ordre):
            v._retour()
```

La méthode `retropropager` fait deux choses. D'abord, elle range les nœuds de façon que chacun apparaisse **après** ceux dont il dépend : c'est un **tri topologique**. Ensuite, elle parcourt cette liste à l'envers : quand un nœud transmet son gradient, il a déjà reçu toutes les contributions de ceux qui l'utilisent.

**Premier test : l'exemple résolu.**

```python
x, y = Valeur(2.0), Valeur(3.0)
f = (x + y) * x
f.retropropager()
print(f.donnee, x.grad, y.grad)            # 10.0 7.0 2.0
```

**Deuxième test : le petit réseau du cours 2.**

```python
x, y = Valeur(1.0), Valeur(1.0)
w1, w2 = Valeur(0.5), Valeur(2.0)
L = (w2 * (w1 * x).sigmoide() - y) ** 2
L.retropropager()
print(round(L.donnee, 4), round(w1.grad, 4), round(w2.grad, 4))   # 0.06 0.2302 0.3049
```

Le moteur retrouve exactement les nombres calculés à la main au cours 2, sans qu'on ait écrit la moindre dérivée du réseau : il n'a utilisé que les règles locales de l'addition, de la multiplication, de la puissance et de l'exponentielle. La sigmoïde elle-même a été décomposée en opérations élémentaires.

> **À vous (2).** Pourquoi faut-il remettre `grad` à zéro avant de rappeler `retropropager()` sur un nouveau calcul ?

## Entraîner avec le moteur

Une fois les gradients calculés, un pas de descente modifie les paramètres. Voici un neurone qui apprend à transformer $x$ en $2x + 1$ :

```python
donnees = [(0.0, 1.0), (1.0, 3.0), (2.0, 5.0), (3.0, 7.0)]
w, b = Valeur(0.0), Valeur(0.0)
for etape in range(200):
    L = sum((w * x + b - y) ** 2 for x, y in donnees) * (1 / len(donnees))
    w.grad, b.grad = 0.0, 0.0              # remise à zéro avant chaque passe arrière
    L.retropropager()
    w.donnee -= 0.1 * w.grad
    b.donnee -= 0.1 * b.grad
print(round(w.donnee, 3), round(b.donnee, 3), round(L.donnee, 6))   # 2.0 1.0 0.0
```

Le même moteur, avec des neurones rangés en couches, peut entraîner un vrai petit réseau : c'est ce que vous ferez dans le TP.

## La même chose en PyTorch

PyTorch fonctionne exactement ainsi, avec des tableaux à la place des nombres et des centaines d'opérations déjà écrites. Pour information (PyTorch sera installé au bloc 3) :

```python
import torch

x = torch.tensor(2.0, requires_grad=True)
y = torch.tensor(3.0, requires_grad=True)
f = (x + y) * x
f.backward()                 # l'équivalent de retropropager()
print(x.grad, y.grad)        # tensor(7.) tensor(2.)
```

Dans une boucle d'entraînement PyTorch, on appelle `optimizer.zero_grad()` avant chaque `backward()` : c'est la remise à zéro de notre moteur, nécessaire pour la même raison.

## À retenir

- Dérivation symbolique : exacte mais formules qui gonflent ; numérique : simple mais approchée et lente ; automatique : exacte et rapide, sur n'importe quel programme.
- Le mode arrière donne le gradient d'une sortie par rapport à toutes les entrées en une passe arrière, pour environ deux à trois fois le coût du calcul : c'est la rétropropagation.
- Règles locales : l'addition distribue le gradient, la multiplication échange les valeurs, une fonction multiplie par sa dérivée ; les contributions s'additionnent ($\mathrel{+}=$).
- Un moteur de gradient = des objets qui enregistrent le graphe pendant le calcul, un tri topologique, et un parcours à l'envers. Il faut remettre les gradients à zéro entre deux passes.

## Réponses

**Questions de rappel.**

1. $2n$ évaluations.
2. Passe avant : on calcule les valeurs de chaque nœud et on les garde en mémoire. Passe arrière : on part de la sortie et on multiplie, nœud par nœud, le gradient reçu par la dérivée locale.
3. On les additionne.

**À vous (1).** Passe avant : $p = x \times y = -4$, puis $g = p + y = -5$. Passe arrière : $\bar{g} = 1$ ; l'addition donne $\bar{p} = 1$ et $\bar{y} \mathrel{+}= 1$ ; la multiplication donne $\bar{x} \mathrel{+}= 1 \times y = -1$ et $\bar{y} \mathrel{+}= 1 \times x = 4$. Donc $\bar{x} = -1$ et $\bar{y} = 1 + 4 = 5$. Vérification : $\dfrac{\partial g}{\partial x} = y = -1$ et $\dfrac{\partial g}{\partial y} = x + 1 = 5$.

**À vous (2).** Parce que les gradients s'ajoutent avec `+=` : sans remise à zéro, les gradients de la nouvelle passe s'ajouteraient à ceux de la précédente, et le pas de descente serait faux.
