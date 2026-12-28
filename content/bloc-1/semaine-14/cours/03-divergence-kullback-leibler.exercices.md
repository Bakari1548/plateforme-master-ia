## Exercice 1 — Un dé pipé (guidé)

Un dé équilibré a la loi $f = \left(\dfrac{1}{6}, \ldots, \dfrac{1}{6}\right)$. Un dé pipé a la loi $l = (0{,}1 \,;\, 0{,}1 \,;\, 0{,}1 \,;\, 0{,}1 \,;\, 0{,}1 \,;\, 0{,}5)$.

1. Écrivez $D_{\text{KL}}(f \,\|\, l)$ comme une somme de six termes, puis calculez-la en bits.
2. Calculez $D_{\text{KL}}(l \,\|\, f)$. Les deux valeurs sont-elles égales ?
3. Interprétez $D_{\text{KL}}(f \,\|\, l)$ en termes de codage.

### Correction

1. $D_{\text{KL}}(f \,\|\, l) = 5 \times \dfrac{1}{6}\log_2\dfrac{1/6}{0{,}1} + \dfrac{1}{6}\log_2\dfrac{1/6}{0{,}5} \approx 5 \times 0{,}1228 - 0{,}2642 \approx 0{,}350$ bit.
2. $D_{\text{KL}}(l \,\|\, f) = 5 \times 0{,}1\log_2\dfrac{0{,}1}{1/6} + 0{,}5\log_2\dfrac{0{,}5}{1/6} \approx -0{,}368 + 0{,}792 \approx 0{,}424$ bit. Les deux valeurs diffèrent : la divergence n'est pas symétrique.
3. Si les lancers viennent du dé équilibré mais qu'on les code avec un code optimisé pour le dé pipé (un code court pour le 6), on dépense en moyenne 0,35 bit de trop par lancer.

## Exercice 2 — La divergence entre deux lois normales (à compléter)

Pour deux lois normales, la divergence a une formule :

$$
D_{\text{KL}}\big(\mathcal{N}(\mu_1, \sigma_1^2) \,\|\, \mathcal{N}(\mu_2, \sigma_2^2)\big) = \ln\frac{\sigma_2}{\sigma_1} + \frac{\sigma_1^2 + (\mu_1 - \mu_2)^2}{2\sigma_2^2} - \frac{1}{2}
$$

1. Calculez-la à la main pour $\mathcal{N}(0, 1)$ et $\mathcal{N}(1, 2^2)$.
2. Complétez le code, qui calcule la même divergence par une somme sur une grille fine (une approximation de l'intégrale $\int p\ln\dfrac{p}{q}$) :

```python
import numpy as np
from scipy.stats import norm

x = np.linspace(-10, 12, 20001)
dx = x[1] - x[0]
p, q = norm.pdf(x, 0, 1), norm.pdf(x, 1, 2)
numerique = ...                                         # somme de p ln(p / q) dx
formule = np.log(2) + (1 + 1) / (2 * 4) - 0.5
print(round(numerique, 4), round(formule, 4))
```

3. Que vaut la divergence entre deux lois normales de même écart-type $\sigma$, de moyennes $\mu_1$ et $\mu_2$ ?

### Correction

1. $\ln 2 + \dfrac{1 + 1}{8} - \dfrac{1}{2} \approx 0{,}693 + 0{,}25 - 0{,}5 = 0{,}443$ nat.
2. `numerique = np.sum(p * np.log(p / q)) * dx`. Les deux affichent 0,4431.
3. Avec $\sigma_1 = \sigma_2 = \sigma$ : $\dfrac{(\mu_1 - \mu_2)^2}{2\sigma^2}$. C'est un carré de distance, divisé par la variance : ici, la divergence est symétrique, ce qui est un cas particulier.

## Exercice 3 — Détecter une dérive des données (libre)

Un modèle a été entraîné sur une variable de loi $\mathcal{N}(0, 1)$. En production, la loi de cette variable glisse peu à peu.

1. Simulez 10 000 valeurs de référence $\mathcal{N}(0, 1)$, puis 10 000 nouvelles valeurs $\mathcal{N}(d, 1)$ pour $d \in \{0 \,;\, 0{,}1 \,;\, 0{,}5 \,;\, 1\}$ (graine `default_rng(0)`).
2. Construisez les histogrammes des deux échantillons sur les mêmes intervalles (`np.linspace(-5, 6, 23)`), ajoutez 1 à chaque effectif pour éviter les zéros, et calculez la divergence $D_{\text{KL}}(\text{nouveau} \,\|\, \text{référence})$ avec `scipy.stats.entropy`.
3. Comparez avec la formule de l'exercice 2. À partir de quel décalage déclencheriez-vous une alerte ?

### Correction

```python
import numpy as np
from scipy.stats import entropy

rng = np.random.default_rng(0)
ref = rng.normal(0, 1, 10_000)
bins = np.linspace(-5, 6, 23)
p_ref = np.histogram(ref, bins)[0] + 1
for d in [0.0, 0.1, 0.5, 1.0]:
    p_new = np.histogram(rng.normal(d, 1, 10_000), bins)[0] + 1
    print(d, round(entropy(p_new, p_ref), 4))
# 0.0 0.0006   0.1 0.0072   0.5 0.1173   1.0 0.4848
```

1. et 2. La divergence vaut presque 0 sans décalage (0,0006, le bruit d'échantillonnage), puis 0,007, 0,117 et 0,485.
2. La formule donne $\dfrac{d^2}{2}$ : 0, 0,005, 0,125 et 0,5 ; les histogrammes donnent des valeurs proches. Le seuil se règle selon le bruit observé sans décalage : ici, une alerte au-delà de 0,05 environ détecterait un décalage d'un tiers d'écart-type, sans fausse alerte.
