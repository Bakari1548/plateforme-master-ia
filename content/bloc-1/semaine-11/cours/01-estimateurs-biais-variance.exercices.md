## Exercice 1 — Deux variances pour un échantillon (guidé)

On observe l'échantillon $2, 4, 4, 6, 9$.

1. Calculez la moyenne.
2. Calculez la variance en divisant par $n$, puis la variance corrigée en divisant par $n - 1$.
3. Laquelle utiliser pour estimer la variance de la population dont vient l'échantillon ? Vérifiez avec `np.var`.

### Correction

1. $\bar{x} = \dfrac{25}{5} = 5$.
2. Carrés des écarts : $9, 1, 1, 1, 16$, de somme 28. Divisé par $n$ : $5{,}6$ ; divisé par $n - 1$ : $7$.
3. La variance corrigée, 7, est l'estimateur sans biais. `np.var(x)` donne $5{,}6$ et `np.var(x, ddof=1)` donne $7$.

## Exercice 2 — Lisser une proportion (à compléter)

On estime une proportion $p$ à partir de $k$ succès sur $n$ essais. L'estimateur habituel est $\hat{p} = \dfrac{k}{n}$ ; l'estimateur **lissé** est $\tilde{p} = \dfrac{k + 1}{n + 2}$ (vous verrez au cours 4 d'où il vient).

1. Complétez : $\hat{p}$ a pour biais $\ldots$ et pour variance $\dfrac{p(1 - p)}{n}$.
2. Montrez que le biais de $\tilde{p}$ vaut $\dfrac{1 - 2p}{n + 2}$, et que sa variance vaut $\dfrac{n\,p(1 - p)}{(n + 2)^2}$.
3. Pour $p = 0{,}3$ et $n = 10$, comparez les erreurs quadratiques moyennes des deux estimateurs.

### Correction

1. Biais nul : $E[k] = np$.
2. $E[\tilde{p}] = \dfrac{np + 1}{n + 2}$, donc le biais vaut $\dfrac{np + 1 - (n + 2)p}{n + 2} = \dfrac{1 - 2p}{n + 2}$. Et $\text{Var}(\tilde{p}) = \dfrac{\text{Var}(k)}{(n + 2)^2} = \dfrac{np(1 - p)}{(n + 2)^2}$.
3. $\hat{p}$ : EQM $= \dfrac{0{,}21}{10} = 0{,}021$. $\tilde{p}$ : biais $\dfrac{0{,}4}{12} \approx 0{,}033$, variance $\dfrac{2{,}1}{144} \approx 0{,}0146$, EQM $\approx 0{,}0011 + 0{,}0146 = 0{,}0157$. L'estimateur lissé, pourtant biaisé, fait 25 % d'erreur en moins sur de petits échantillons. Il évite aussi les estimations absurdes de 0 ou 1 quand $k = 0$ ou $k = n$.

## Exercice 3 — Le problème des chars d'assaut (libre)

Pendant la Seconde Guerre mondiale, les Alliés estimaient le nombre de chars ennemis à partir des numéros de série des chars capturés. On modélise ainsi : les numéros observés sont uniformes entre 0 et $\theta$, et on veut estimer $\theta$. Prenons $\theta = 10$ et des échantillons de $n = 10$ observations.

On compare trois estimateurs : le plus grand numéro observé $M$ ; le maximum corrigé $\dfrac{n + 1}{n}M$ ; et deux fois la moyenne $2\bar{X}$.

1. Expliquez pourquoi $M$ sous-estime forcément $\theta$.
2. Par une simulation de 200 000 échantillons, estimez le biais, la variance et l'erreur quadratique moyenne de chaque estimateur.
3. Lequel choisir ?

### Correction

1. Le maximum observé ne peut jamais dépasser $\theta$, et il est presque toujours en dessous : en moyenne, $E[M] = \dfrac{n}{n + 1}\theta$.
2. Avec `X = rng.uniform(0, 10, size=(200_000, 10))` : $M$ a un biais d'environ $-0{,}91$, une variance de $0{,}69$ et une EQM de $1{,}51$. Le maximum corrigé est sans biais, de variance et d'EQM $0{,}83$. $2\bar{X}$ est sans biais aussi, mais de variance $3{,}33$.
3. Le maximum corrigé : à biais égal (nul), sa variance est quatre fois plus petite que celle de $2\bar{X}$. Deux estimateurs sans biais ne se valent pas : il faut comparer leurs variances. Historiquement, cette méthode a donné des estimations bien plus justes que les rapports des services de renseignement.
