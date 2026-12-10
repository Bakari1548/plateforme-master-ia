## Exercice 1 — Deux machines (guidé)

Une usine fabrique des pièces sur deux machines. La machine A produit 60 % des pièces, dont 3 % sont défectueuses ; la machine B produit les 40 % restants, dont 5 % sont défectueuses.

1. Dessinez l'arbre et calculez la probabilité de chacun des quatre chemins.
2. Avec la formule des probabilités totales, calculez la probabilité qu'une pièce prise au hasard soit défectueuse.
3. Une pièce est défectueuse. Quelle est la probabilité qu'elle vienne de la machine A ?

### Correction

1. A et défectueuse : $0{,}6 \times 0{,}03 = 0{,}018$ ; A et bonne : $0{,}6 \times 0{,}97 = 0{,}582$ ; B et défectueuse : $0{,}4 \times 0{,}05 = 0{,}02$ ; B et bonne : $0{,}4 \times 0{,}95 = 0{,}38$. La somme vaut bien 1.
2. $P(D) = 0{,}018 + 0{,}02 = 0{,}038$, soit 3,8 %.
3. $P(A \mid D) = \dfrac{0{,}018}{0{,}038} \approx 0{,}474$. Bien que A produise plus de pièces, une pièce défectueuse vient un peu plus souvent de B, car B a un taux de défaut plus élevé.

## Exercice 2 — Positif ou négatif (à compléter)

Une infection touche 10 % d'une population. Un test rapide est positif chez 80 % des personnes infectées, et chez 10 % des personnes saines.

1. Complétez pour 1 000 personnes : $\ldots$ infectées, dont $\ldots$ positives ; $\ldots$ saines, dont $\ldots$ positives.
2. Calculez $P(\text{infecté} \mid +)$.
3. Calculez aussi $P(\text{infecté} \mid -)$, la probabilité d'être infecté malgré un test négatif.
4. Le test est-il plus utile pour confirmer une infection ou pour l'écarter ?

### Correction

1. 100 infectées, dont 80 positives ; 900 saines, dont 90 positives.
2. $P(\text{infecté} \mid +) = \dfrac{80}{80 + 90} = \dfrac{80}{170} \approx 0{,}47$.
3. Les négatifs sont $20 + 810 = 830$, dont 20 infectés : $P(\text{infecté} \mid -) = \dfrac{20}{830} \approx 0{,}024$.
4. Un test négatif fait passer la probabilité de 10 % à 2,4 % : il écarte bien l'infection. Un test positif ne la fait monter qu'à 47 % : il faut confirmer par un autre examen. C'est souvent le cas des tests rapides.

## Exercice 3 — Le problème de Monty Hall (libre)

Dans un jeu télévisé, une voiture est cachée derrière l'une de trois portes, au hasard. Vous choisissez la porte 1. L'animateur, qui sait où est la voiture, ouvre l'une des deux autres portes, toujours une porte sans voiture (s'il a le choix, il tire au hasard). Il ouvre la porte 3, et vous propose de changer pour la porte 2.

1. Avec le théorème de Bayes, calculez la probabilité que la voiture soit derrière la porte 2 sachant que l'animateur a ouvert la porte 3.
2. Vaut-il mieux changer ?
3. Vérifiez par une simulation de 100 000 parties.

### Correction

1. Notons $V_i$ « la voiture est derrière la porte $i$ », chacun de probabilité $\dfrac{1}{3}$, et $O_3$ « l'animateur ouvre la porte 3 ». Si la voiture est derrière la porte 1, il choisit entre 2 et 3 au hasard : $P(O_3 \mid V_1) = \dfrac{1}{2}$. Si elle est derrière la porte 2, il est obligé d'ouvrir la 3 : $P(O_3 \mid V_2) = 1$. Si elle est derrière la porte 3, il ne l'ouvre jamais : $P(O_3 \mid V_3) = 0$. Probabilités totales : $P(O_3) = \dfrac{1}{3}\left(\dfrac{1}{2} + 1 + 0\right) = \dfrac{1}{2}$. Donc $P(V_2 \mid O_3) = \dfrac{\frac{1}{3} \times 1}{\frac{1}{2}} = \dfrac{2}{3}$.
2. Oui : en changeant, on gagne avec probabilité $\dfrac{2}{3}$, contre $\dfrac{1}{3}$ en gardant la porte 1. L'information apportée par l'animateur n'est pas neutre, puisqu'il sait où est la voiture.
3. Par exemple :

```python
import numpy as np

rng = np.random.default_rng(0)
n = 100_000
voiture = rng.integers(1, 4, size=n)
choix = 1
# en changeant, on gagne exactement quand le premier choix était faux
print((voiture != choix).mean())     # ≈ 0.667
```
