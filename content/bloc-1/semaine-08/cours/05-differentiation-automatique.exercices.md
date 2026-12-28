## Exercice 1 — Une passe arrière à la main (guidé)

Soit $f(x, y) = (xy + 1)^2$, en $x = 1$, $y = 2$. On découpe le calcul en trois nœuds : $p = x \times y$, $q = p + 1$, $f = q^2$.

1. Faites la passe avant : calculez $p$, $q$ et $f$.
2. Faites la passe arrière, nœud par nœud, en partant de $\bar{f} = 1$.
3. Vérifiez avec les dérivées partielles, puis avec le moteur du cours.

### Correction

1. $p = 2$, $q = 3$, $f = 9$.
2. Nœud $f = q^2$ : $\bar{q} = \bar{f} \times 2q = 6$. Nœud $q = p + 1$ (addition) : $\bar{p} = \bar{q} = 6$. Nœud $p = x \times y$ (multiplication) : $\bar{x} = \bar{p} \times y = 12$ et $\bar{y} = \bar{p} \times x = 6$.
3. Par la règle de la chaîne : $\dfrac{\partial f}{\partial x} = 2(xy + 1)\,y = 12$ et $\dfrac{\partial f}{\partial y} = 2(xy + 1)\,x = 6$. Avec le moteur : `x, y = Valeur(1.0), Valeur(2.0)`, `f = (x * y + 1) ** 2`, `f.retropropager()` affiche bien `12.0` et `6.0`.

## Exercice 2 — Ajouter la tangente hyperbolique (à compléter)

La fonction $\tanh$ est une activation courante, dont la dérivée vaut $1 - \tanh^2$. Ajoutez-la au moteur en complétant la méthode :

```python
def tanh(self):
    t = math.tanh(self.donnee)
    sortie = Valeur(t, (self,))
    def _retour():
        self.grad += ...
    sortie._retour = _retour
    return sortie

Valeur.tanh = tanh        # on ajoute la méthode à la classe existante
```

Testez-la sur $\tanh(0{,}5)$, puis comparez avec un gradient numérique.

### Correction

```python
def _retour():
    self.grad += sortie.grad * (1 - t ** 2)
```

On multiplie le gradient reçu par la dérivée locale, comme pour toute fonction. Pour `a = Valeur(0.5)`, `s = a.tanh()`, `s.retropropager()` : `s.donnee` vaut $0{,}4621$ et `a.grad` vaut $0{,}7864$. Le gradient numérique $\dfrac{\tanh(0{,}5 + h) - \tanh(0{,}5 - h)}{2h}$ donne la même valeur.

## Exercice 3 — Enrichir le moteur et le contrôler (libre)

1. Ajoutez au moteur une méthode `log` (dérivée $\dfrac{1}{a}$) et une méthode `relu` (dérivée 1 si $a > 0$, 0 sinon).
2. Calculez avec le moteur la valeur et le gradient de $f(a, b) = \ln\big(1 + e^{ab}\big) + \text{ReLU}(a - b)$ en $a = 0{,}5$, $b = -1$.
3. Faites un contrôle de gradient avec la fonction `gradient_numerique` de la semaine 7.

### Correction

1. Par exemple :

```python
def log(self):
    sortie = Valeur(math.log(self.donnee), (self,))
    def _retour():
        self.grad += sortie.grad / self.donnee
    sortie._retour = _retour
    return sortie

def relu(self):
    sortie = Valeur(max(0.0, self.donnee), (self,))
    def _retour():
        self.grad += sortie.grad * (1.0 if self.donnee > 0 else 0.0)
    sortie._retour = _retour
    return sortie

Valeur.log, Valeur.relu = log, relu
```

2. Avec `f = (1 + (a * b).exp()).log() + (a - b).relu()` : $ab = -0{,}5$ et $\ln(1 + e^{-0{,}5}) \approx 0{,}4741$, plus $\text{ReLU}(1{,}5) = 1{,}5$, d'où $f \approx 1{,}9741$. La dérivée de $\ln(1 + e^u)$ par rapport à $u$ est $\sigma(u)$, soit $\sigma(-0{,}5) \approx 0{,}3775$. Donc $\dfrac{\partial f}{\partial a} = 0{,}3775 \times b + 1 \approx 0{,}6225$ et $\dfrac{\partial f}{\partial b} = 0{,}3775 \times a - 1 \approx -0{,}8112$.
3. Le gradient numérique donne $(0{,}6225;\ -0{,}8112)$ à $10^{-10}$ près. La fonction $\ln(1 + e^u)$, appelée _softplus_, apparaît dans l'erreur de la régression logistique (bloc 2).
