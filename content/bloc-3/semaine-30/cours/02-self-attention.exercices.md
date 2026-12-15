## Exercice 1 — Les formes des tenseurs (guidé)

Un lot de 8 phrases de 20 mots, en dimension $d = 64$, passe dans une self-attention avec $W_Q$, $W_K$, $W_V$ de taille $64 \times 64$.

1. Quelles sont les formes de $X$, de $Q$, de $QK^\top$ et de la sortie $Z$ ?
2. Combien de scores sont calculés pour tout le lot ?
3. Combien de paramètres ont $W_Q$, $W_K$ et $W_V$ ensemble (sans biais) ?

### Correction

1. $X$ : $(8, 20, 64)$ ; $Q$ : $(8, 20, 64)$ ; $QK^\top$ : $(8, 20, 20)$ ; $Z$ : $(8, 20, 64)$.
2. $8 \times 20 \times 20 = 3\,200$.
3. $3 \times 64 \times 64 = 12\,288$. Ce nombre ne dépend pas de la longueur de la phrase.

## Exercice 2 — Le masque causal (à compléter)

```python
import torch

T = 4
scores = torch.zeros(T, T)                     # tous les scores égaux
futur = torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=...)
poids = scores.masked_fill(futur, ...).softmax(dim=-1)
print(poids)
```

1. Complétez les deux trous.
2. Quelle matrice de poids obtenez-vous ? Interprétez chaque ligne.
3. Pourquoi met-on $-\infty$ et pas 0 dans les cases masquées ?

### Correction

1. `diagonal=1` ; `float("-inf")`.
2. Ligne 1 : $(1 ;\ 0 ;\ 0 ;\ 0)$ ; ligne 2 : $(0{,}5 ;\ 0{,}5 ;\ 0 ;\ 0)$ ; ligne 3 : $(\tfrac13 ;\ \tfrac13 ;\ \tfrac13 ;\ 0)$ ; ligne 4 : $(0{,}25 ;\ 0{,}25 ;\ 0{,}25 ;\ 0{,}25)$. Chaque position répartit son attention sur elle-même et les positions précédentes, jamais sur les suivantes.
3. Un score de 0 donne encore $e^0 = 1$ : la position masquée recevrait du poids. Avec $-\infty$, $e^{-\infty} = 0$ : son poids est exactement nul.

## Exercice 3 — Mesurer le coût (libre)

1. Avec `F.scaled_dot_product_attention`, mesurez le temps d'une self-attention (lot de 1, une tête, $d = 64$) pour $T = 256$, $512$, $1\,024$, $2\,048$ (`time.perf_counter`, moyenne de 10 appels).
2. Tracez le temps en fonction de $T$ sur des axes logarithmiques. Quelle pente attendez-vous ?
3. Un modèle a un contexte de 8 192 tokens, 32 têtes et 32 couches. Combien de scores sont calculés pour une seule séquence de longueur maximale ?

### Correction

1. et 2. À mesurer sur votre machine. Attendu : une pente proche de 2 en échelle log-log (doubler $T$ multiplie le temps par environ 4), sauf pour les petites tailles, où les frais fixes dominent.
2. $8\,192^2 \times 32 \times 32 \approx 6{,}9 \times 10^{10}$ scores (69 milliards). C'est pourquoi les implémentations optimisées ne gardent jamais toutes les matrices en mémoire en même temps.
