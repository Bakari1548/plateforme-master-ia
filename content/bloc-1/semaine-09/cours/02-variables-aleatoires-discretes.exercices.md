## Exercice 1 — Trois lancers de pièce (guidé)

On lance trois fois une pièce équilibrée, et on note $X$ le nombre de « pile ».

1. Énumérez les 8 résultats possibles, et donnez la loi de $X$.
2. Calculez $P(X \geq 2)$.
3. Donnez la fonction de répartition $F(k)$ pour $k = 0, 1, 2, 3$.

### Correction

1. Les 8 résultats (FFF, FFP, FPF, PFF, FPP, PFP, PPF, PPP) sont équiprobables. $P(X = 0) = \dfrac{1}{8}$, $P(X = 1) = \dfrac{3}{8}$, $P(X = 2) = \dfrac{3}{8}$, $P(X = 3) = \dfrac{1}{8}$.
2. $P(X \geq 2) = \dfrac{3}{8} + \dfrac{1}{8} = \dfrac{1}{2}$.
3. $F(0) = \dfrac{1}{8}$, $F(1) = \dfrac{4}{8}$, $F(2) = \dfrac{7}{8}$, $F(3) = 1$.

## Exercice 2 — Réviser et réussir (à compléter)

Pour les étudiants d'un cours, on note $X$ le nombre d'heures de révision par jour (1 ou 2) et $Y$ la réussite à l'examen (0 pour un échec, 1 pour une réussite). La loi jointe est :

|         | $Y = 0$ | $Y = 1$ |
| ------- | ------- | ------- |
| $X = 1$ | 0,30    | 0,20    |
| $X = 2$ | 0,10    | 0,40    |

1. Complétez les lois marginales : $P(X = 1) = \ldots$, $P(X = 2) = \ldots$, $P(Y = 1) = \ldots$
2. $X$ et $Y$ sont-elles indépendantes ?
3. Calculez $P(Y = 1 \mid X = 1)$ et $P(Y = 1 \mid X = 2)$.

### Correction

1. $P(X = 1) = 0{,}5$, $P(X = 2) = 0{,}5$, $P(Y = 1) = 0{,}2 + 0{,}4 = 0{,}6$ (et $P(Y = 0) = 0{,}4$).
2. $P(X = 2 \text{ et } Y = 1) = 0{,}4$, alors que $P(X = 2) \times P(Y = 1) = 0{,}5 \times 0{,}6 = 0{,}3$ : elles ne sont pas indépendantes.
3. $P(Y = 1 \mid X = 1) = \dfrac{0{,}2}{0{,}5} = 0{,}4$ et $P(Y = 1 \mid X = 2) = \dfrac{0{,}4}{0{,}5} = 0{,}8$. Attention : ces données montrent une association, pas une cause ; les étudiants qui révisent plus diffèrent peut-être aussi d'autres façons.

## Exercice 3 — Tirer le mot suivant (libre)

Un modèle de langage a calculé la loi du mot suivant : « le » avec probabilité $0{,}5$, « un » avec $0{,}3$, « ce » avec $0{,}2$.

1. Tirez 10 000 mots selon cette loi avec `rng.choice(["le", "un", "ce"], size=10_000, p=[0.5, 0.3, 0.2])`, et comparez les fréquences obtenues avec la loi.
2. Les modèles de langage utilisent une **température** $T$ : on élève chaque probabilité à la puissance $\dfrac{1}{T}$, puis on divise par la somme pour retrouver une loi. Calculez la nouvelle loi pour $T = 0{,}5$, puis pour $T = 2$.
3. Que fait une température basse ? Une température haute ?

### Correction

1. Avec `rng = np.random.default_rng(0)`, on obtient des fréquences proches de $0{,}5$ ; $0{,}3$ et $0{,}2$, à environ $0{,}01$ près.
2. Pour $T = 0{,}5$, on élève au carré : $0{,}25$ ; $0{,}09$ ; $0{,}04$, de somme $0{,}38$, d'où la loi $(0{,}658;\ 0{,}237;\ 0{,}105)$. Pour $T = 2$, on prend la racine carrée : $0{,}707$ ; $0{,}548$ ; $0{,}447$, de somme $1{,}702$, d'où $(0{,}415;\ 0{,}322;\ 0{,}263)$.
3. Une température basse renforce le mot le plus probable : le texte devient plus prévisible. Une température haute rapproche les probabilités les unes des autres : le texte devient plus varié, et plus risqué. La loi change, mais c'est toujours la loi d'une variable aléatoire discrète.
