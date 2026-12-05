# Rappel : les bases des probabilités

Durée : 50 min

## Objectifs du cours

- Calculer une probabilité simple en comptant les cas.
- Utiliser les règles du complémentaire et de la réunion.
- Comprendre la probabilité conditionnelle et l'indépendance.

## Pourquoi c'est utile en IA

Un modèle d'IA ne donne presque jamais une certitude : un filtre anti-spam dit « ce message est un spam à 97 % », un modèle de langage choisit le mot suivant parmi plusieurs avec des probabilités. Les probabilités sont le langage de l'**incertitude**, et vous les retrouverez à chaque bloc.

## Expérience, événement, probabilité

Une **expérience aléatoire** est une expérience dont on ne connaît pas le résultat à l'avance : lancer un dé, tirer une carte. L'ensemble de tous les résultats possibles s'appelle l'**univers** ; pour un dé, c'est $\{1, 2, 3, 4, 5, 6\}$. Un **événement** est un ensemble de résultats, par exemple « obtenir un nombre pair » $= \{2, 4, 6\}$.

Quand tous les résultats ont la même chance (on dit qu'ils sont **équiprobables**), la probabilité d'un événement $A$ se calcule en comptant :

$$
P(A) = \frac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}
$$

**Exemple résolu.** Avec un dé équilibré, $P(\text{pair}) = \dfrac{3}{6} = \dfrac{1}{2}$.

## Trois règles de calcul

1. Une probabilité est toujours comprise entre 0 (impossible) et 1 (certain).
2. **Le complémentaire.** La probabilité que $A$ ne se produise pas vaut $P(\text{non } A) = 1 - P(A)$. C'est souvent le chemin le plus court : « au moins un » se calcule comme $1 - P(\text{aucun})$.
3. **La réunion.** $P(A \text{ ou } B) = P(A) + P(B) - P(A \text{ et } B)$. On retire $P(A \text{ et } B)$ parce que les cas communs ont été comptés deux fois.

**Exemple résolu.** Avec un dé, $A$ = « pair » $= \{2, 4, 6\}$ et $B$ = « au moins 5 » $= \{5, 6\}$. Le seul cas commun est 6, donc :

$$
P(A \text{ ou } B) = \frac{3}{6} + \frac{2}{6} - \frac{1}{6} = \frac{4}{6} = \frac{2}{3}
$$

On vérifie en comptant : $A \text{ ou } B = \{2, 4, 5, 6\}$, soit 4 cas sur 6.

## La probabilité conditionnelle

La probabilité de $A$ **sachant** $B$, notée $P(A \mid B)$, est la probabilité de $A$ quand on sait déjà que $B$ s'est produit. On se restreint aux cas où $B$ est vrai :

$$
P(A \mid B) = \frac{P(A \text{ et } B)}{P(B)}
$$

**Exemple résolu : un filtre anti-spam.** Sur 100 e-mails reçus, 30 sont des spams. Parmi ces spams, 24 contiennent le mot « gratuit » ; parmi les 70 e-mails normaux, 7 le contiennent.

|        | contient « gratuit » | ne le contient pas | total |
| ------ | -------------------- | ------------------ | ----- |
| spam   | 24                   | 6                  | 30    |
| normal | 7                    | 63                 | 70    |
| total  | 31                   | 69                 | 100   |

![Grille de 100 cases : 30 spams en beige, 70 e-mails normaux en blanc ; 31 cases encadrées en bleu contiennent « gratuit », dont 24 spams.](images/spam-gratuit.svg "Savoir que l'e-mail contient « gratuit », c'est se restreindre aux 31 cases encadrées.")

Un nouvel e-mail contient « gratuit ». Quelle est la probabilité que ce soit un spam ? On se restreint à la colonne « contient gratuit » : 31 e-mails, dont 24 spams.

$$
P(\text{spam} \mid \text{gratuit}) = \frac{24}{31} \approx 0{,}77
$$

Sans information, un e-mail a 30 % de chances d'être un spam ; savoir qu'il contient « gratuit » fait monter ce chiffre à 77 %. C'est le principe du classifieur **bayésien naïf**, que vous coderez au bloc 2.

## L'indépendance

Deux événements sont **indépendants** quand savoir que l'un s'est produit ne change rien à la probabilité de l'autre. On a alors :

$$
P(A \text{ et } B) = P(A) \times P(B)
$$

**Exemple résolu.** On lance une pièce deux fois. Les deux lancers sont indépendants, donc $P(\text{pile puis pile}) = \dfrac{1}{2} \times \dfrac{1}{2} = \dfrac{1}{4}$.

Dans l'exemple du spam, « spam » et « contient gratuit » ne sont **pas** indépendants : $P(\text{spam} \mid \text{gratuit}) \approx 0{,}77$, alors que $P(\text{spam}) = 0{,}30$.

## Vérifier par simulation

Quand on hésite sur un calcul, on peut simuler l'expérience un grand nombre de fois et compter :

```python
import numpy as np

rng = np.random.default_rng(42)
des = rng.integers(1, 7, size=100_000)   # 100 000 lancers d'un dé (de 1 à 6)
print((des % 2 == 0).mean())             # ≈ 0.5 : fréquence des nombres pairs
```

Plus on fait de lancers, plus la fréquence observée se rapproche de la probabilité.

## À retenir

- Résultats équiprobables : $P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$.
- $P(\text{non } A) = 1 - P(A)$ ; $P(A \text{ ou } B) = P(A) + P(B) - P(A \text{ et } B)$.
- $P(A \mid B) = \dfrac{P(A \text{ et } B)}{P(B)}$ : on se restreint aux cas où $B$ est vrai.
- $A$ et $B$ indépendants : $P(A \text{ et } B) = P(A) \times P(B)$.
