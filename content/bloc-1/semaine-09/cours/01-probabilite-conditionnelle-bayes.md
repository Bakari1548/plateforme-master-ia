# Probabilité conditionnelle et théorème de Bayes

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Comment calcule-t-on $P(A \mid B)$ à partir de $P(A \text{ et } B)$ et $P(B)$ (semaine 1, cours 7) ?
2. Deux événements $A$ et $B$ sont indépendants : que vaut $P(A \text{ et } B)$ ?
3. Quelle est la probabilité de l'événement contraire de $A$ ?

## Objectifs du cours

- Calculer la probabilité de deux événements successifs avec la **formule des probabilités composées** et un **arbre**.
- Calculer une probabilité en découpant selon les cas : la **formule des probabilités totales**.
- **Renverser** une probabilité conditionnelle avec le **théorème de Bayes**.
- Raisonner avec des **fréquences naturelles** pour éviter le piège le plus courant : oublier la proportion de départ.

## Pourquoi c'est utile en IA

Un modèle d'IA ne voit jamais la cause directement : il voit des indices (des mots, des pixels, des résultats d'analyse) et doit remonter à la cause la plus probable. Le théorème de Bayes est exactement l'outil qui fait ce renversement : passer de « si c'est un spam, on voit souvent ce mot » à « je vois ce mot, est-ce un spam ? ». Il est au cœur du classifieur bayésien naïf (bloc 2), de l'apprentissage bayésien, et de toute la manière de raisonner quand on met à jour une croyance avec de nouvelles données.

## Deux événements à la suite

La définition de la semaine 1, $P(A \mid B) = \dfrac{P(A \text{ et } B)}{P(B)}$, peut se retourner. On obtient la **formule des probabilités composées** :

$$
P(A \text{ et } B) = P(B) \times P(A \mid B)
$$

Pour que $A$ et $B$ arrivent tous deux, il faut d'abord $B$, puis $A$ sachant $B$.

**Un test de dépistage.** Une maladie touche 2 % d'une population. Un test la détecte chez 90 % des malades (on dit que sa **sensibilité** est de 90 %), mais il est aussi positif chez 5 % des personnes saines : ce sont les **faux positifs**. On choisit une personne au hasard et on la teste.

On représente la situation par un **arbre** : la première branche dit si la personne est malade, la seconde si le test est positif. Le long d'une branche, on multiplie les probabilités.

| Chemin dans l'arbre  | Calcul                 | Probabilité |
| -------------------- | ---------------------- | ----------- |
| malade, puis positif | $0{,}02 \times 0{,}90$ | $0{,}018$   |
| malade, puis négatif | $0{,}02 \times 0{,}10$ | $0{,}002$   |
| sain, puis positif   | $0{,}98 \times 0{,}05$ | $0{,}049$   |
| sain, puis négatif   | $0{,}98 \times 0{,}95$ | $0{,}931$   |

Les quatre chemins couvrent tous les cas : leur somme vaut 1.

## La formule des probabilités totales

Quelle est la probabilité qu'un test soit positif ? Un test positif peut venir de deux chemins : un malade détecté, ou une personne saine qui donne un faux positif. On additionne :

$$
P(+) = P(M)\,P(+ \mid M) + P(S)\,P(+ \mid S) = 0{,}018 + 0{,}049 = 0{,}067
$$

C'est la **formule des probabilités totales** : quand les cas $B_1, B_2, \ldots$ couvrent toutes les possibilités sans se chevaucher,

$$
P(A) = \sum_i P(B_i)\,P(A \mid B_i)
$$

## Le théorème de Bayes

La vraie question d'un patient est l'inverse : **mon test est positif ; quelle est la probabilité que je sois malade ?** On connaît $P(+ \mid M) = 0{,}9$, mais on cherche $P(M \mid +)$. On écrit la probabilité de « malade et positif » de deux façons :

$$
P(M) \times P(+ \mid M) = P(+) \times P(M \mid +)
$$

D'où le **théorème de Bayes** :

$$
P(M \mid +) = \frac{P(M)\,P(+ \mid M)}{P(+)}
$$

Le dénominateur se calcule avec les probabilités totales. Dans notre exemple :

$$
P(M \mid +) = \frac{0{,}018}{0{,}067} \approx 0{,}269
$$

Avec un test positif, la probabilité d'être malade n'est que d'environ **27 %**. Le test est pourtant bon : il détecte 90 % des malades. Mais la maladie est rare, et les 5 % de faux positifs s'appliquent à une population immense de personnes saines.

**Le vocabulaire.** $P(M)$ est la probabilité **a priori**, avant le test. $P(+ \mid M)$ est la **vraisemblance** : à quel point l'indice est probable si l'hypothèse est vraie. $P(M \mid +)$ est la probabilité **a posteriori**, après le test. Bayes dit comment l'indice transforme l'a priori en a posteriori.

## Penser en fréquences naturelles

Les pourcentages trompent ; les effectifs beaucoup moins. Imaginons 1 000 personnes testées.

1. 2 % sont malades : 20 malades et 980 personnes saines.
2. Parmi les 20 malades, 90 % sont positifs : 18 positifs.
3. Parmi les 980 personnes saines, 5 % sont positives : 49 faux positifs.
4. Au total, $18 + 49 = 67$ positifs, dont 18 vrais malades : $\dfrac{18}{67} \approx 27\,\%$.

![Une grille de 1 000 points représentant 1 000 personnes. 20 points sont rouges (les malades), dont 18 entourés car leur test est positif. Parmi les 980 points gris (les personnes saines), 49 sont aussi entourés : ce sont les faux positifs. Sur les 67 points entourés, seuls 18 sont rouges.](images/frequences-bayes.svg 'Sur 1 000 personnes, 67 tests positifs : 18 malades et 49 faux positifs. Un test positif ne signifie « malade » qu’une fois sur quatre environ.')

Le piège qui consiste à confondre $P(+ \mid M) = 90\,\%$ et $P(M \mid +) = 27\,\%$ s'appelle l'**oubli de la fréquence de base** : on oublie que la maladie est rare. Il trompe aussi des médecins et des juges.

> **À vous (1).** Reprenez le calcul avec une maladie qui touche 20 % de la population, avec le même test. Que vaut $P(M \mid +)$ ?

## Mettre à jour sa croyance, plusieurs fois

Le patient fait un second test, indépendant du premier, qui revient aussi positif. On applique Bayes une seconde fois, en prenant comme **nouvel a priori** l'a posteriori du premier test, $\dfrac{18}{67} \approx 0{,}269$ :

$$
P(M \mid ++) = \frac{0{,}269 \times 0{,}9}{0{,}269 \times 0{,}9 + 0{,}731 \times 0{,}05} \approx \frac{0{,}242}{0{,}242 + 0{,}037} \approx 0{,}87
$$

Après deux tests positifs, la probabilité passe à 87 %. C'est la logique de l'apprentissage bayésien : chaque nouvelle donnée met à jour la croyance, et l'a posteriori d'aujourd'hui devient l'a priori de demain.

## Le lien avec l'IA : le filtre anti-spam

En semaine 1, vous avez calculé $P(\text{spam} \mid \text{« gratuit »})$ en comptant directement dans un tableau. En pratique, on ne dispose pas de ce tableau pour chaque mot, mais on connaît facilement les fréquences des mots **dans chaque classe**. Bayes permet de renverser.

**Exemple résolu.** 20 % des e-mails sont des spams. Le mot « gratuit » apparaît dans 40 % des spams et dans 2 % des e-mails normaux.

$$
P(\text{spam} \mid \text{gratuit}) = \frac{0{,}2 \times 0{,}4}{0{,}2 \times 0{,}4 + 0{,}8 \times 0{,}02} = \frac{0{,}08}{0{,}096} \approx 0{,}83
$$

Le **classifieur bayésien naïf** fait ce calcul avec tous les mots d'un e-mail à la fois, en supposant (naïvement) que leurs apparitions sont indépendantes ; vous le coderez au bloc 2.

> **À vous (2).** Le mot « réunion » apparaît dans 1 % des spams et dans 10 % des e-mails normaux. Toujours avec 20 % de spams, que vaut $P(\text{spam} \mid \text{réunion})$ ?

## En Python

```python
import numpy as np

def bayes(a_priori, vraisemblance, faux_positifs):
    """P(hypothèse | indice) quand l'indice apparaît avec ces deux probabilités."""
    numerateur = a_priori * vraisemblance
    return numerateur / (numerateur + (1 - a_priori) * faux_positifs)

p1 = bayes(0.02, 0.90, 0.05)
p2 = bayes(p1, 0.90, 0.05)              # l'a posteriori devient le nouvel a priori
print(round(p1, 3), round(p2, 3))       # 0.269 0.869

# Vérification par simulation sur un million de personnes
rng = np.random.default_rng(0)
n = 1_000_000
malade = rng.random(n) < 0.02
positif = np.where(malade, rng.random(n) < 0.90, rng.random(n) < 0.05)
print(round(malade[positif].mean(), 3))  # ≈ 0.269 : parmi les positifs, la part de malades

print(round(bayes(0.2, 0.4, 0.02), 3))   # 0.833 : le spam et le mot « gratuit »
```

La simulation ne connaît pas le théorème de Bayes : elle tire des personnes au hasard et compte. Qu'elle retrouve 27 % confirme le calcul. C'est l'idée de la simulation de Monte-Carlo, au cœur du cours 5.

## À retenir

- Probabilités composées : $P(A \text{ et } B) = P(B)\,P(A \mid B)$ ; dans un arbre, on multiplie le long des branches.
- Probabilités totales : $P(A) = \sum_i P(B_i)\,P(A \mid B_i)$ ; on additionne les chemins qui mènent à $A$.
- Bayes : $P(H \mid E) = \dfrac{P(H)\,P(E \mid H)}{P(E)}$ ; il transforme l'a priori en a posteriori grâce à la vraisemblance.
- $P(E \mid H)$ et $P(H \mid E)$ peuvent être très différents : quand l'hypothèse est rare, raisonnez sur 1 000 cas.

## Réponses

**Questions de rappel.**

1. $P(A \mid B) = \dfrac{P(A \text{ et } B)}{P(B)}$.
2. $P(A \text{ et } B) = P(A) \times P(B)$.
3. $1 - P(A)$.

**À vous (1).** Sur 1 000 personnes : 200 malades, dont 180 positifs ; 800 saines, dont 40 faux positifs. $P(M \mid +) = \dfrac{180}{220} \approx 0{,}82$. Le même test devient beaucoup plus fiable quand la maladie est fréquente.

**À vous (2).** $\dfrac{0{,}2 \times 0{,}01}{0{,}2 \times 0{,}01 + 0{,}8 \times 0{,}1} = \dfrac{0{,}002}{0{,}082} \approx 0{,}024$. Le mot « réunion » fait baisser la probabilité de spam, de 20 % à environ 2 %.
