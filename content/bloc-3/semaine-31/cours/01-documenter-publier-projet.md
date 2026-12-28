# Documenter et publier un projet de deep learning

Durée : 150 min

## Pour commencer : trois questions de rappel

1. Pourquoi faut-il fixer les graines et répéter une expérience sur plusieurs graines (semaine 26) ?
2. Que doit contenir la section « limites » d'un rapport technique (semaine 23) ?
3. Qu'est-ce que le F1 macro, et quand le préférer à l'exactitude (semaine 17) ?

## Objectifs du cours

- Savoir ce qui rend un projet de deep learning **vérifiable** et **réutilisable** : code, données, résultats, limites.
- Rédiger une **fiche de modèle** (_model card_) et une **fiche de données** (_datasheet_).
- Présenter des résultats honnêtes : références, plusieurs graines, ce que l'expérience ne montre pas.
- Publier : un dépôt GitHub propre, et éventuellement un modèle et une démonstration sur Hugging Face.

## Pourquoi c'est utile en IA

Un modèle que personne ne peut vérifier ni réutiliser n'existe pas vraiment. Les recruteurs, les jurys de master et les relecteurs d'articles regardent d'abord un dépôt : un README clair, un tableau de résultats avec ses références, une fiche de modèle qui dit ce que le modèle ne sait pas faire. C'est aussi une question de responsabilité : un modèle d'intentions bancaires mal documenté peut être déployé là où il échoue, par exemple sur des formulations ou des langues qu'il n'a jamais vues.

## Le mini-projet du bloc

Le fil de ce cours est le mini-projet de la semaine (voir le TP) : reconnaître l'**intention** d'un client à partir d'une phrase en **wolof**, parmi 77 intentions bancaires (« ma carte a été avalée », « virement en attente »…). Les données viennent de **WolBanking77** (Kandji et al., NeurIPS 2025, licence CC BY 4.0) : des phrases du jeu anglais Banking77, traduites en français et en wolof par des linguistes du Centre de Linguistique Appliquée de Dakar.

Les résultats que vous allez documenter (découpage « 5K » : 4 000 phrases d'entraînement, 1 000 de test ; F1 macro sur le test, moyenne de 3 graines pour les réseaux) :

| Modèle                                                        | Wolof      | Français   |
| ------------------------------------------------------------- | ---------- | ---------- |
| Toujours l'intention la plus fréquente                        | 0,1 %      | 0,1 %      |
| TF-IDF de mots et paires de mots, régression logistique       | 67,8 %     | 85,3 %     |
| TF-IDF de morceaux de 2 à 5 caractères, régression logistique | **74,5 %** | **87,6 %** |
| Sac d'embeddings de mots (moyenne, couche linéaire)           | 67,5 %     | 83,6 %     |
| Petit Transformer entraîné de zéro (2 blocs, 4 têtes)         | 51,1 %     | 69,5 %     |

![Diagramme en barres du F1 macro de test pour quatre modèles, en wolof et en français : TF-IDF de caractères (74,5 % et 87,6 %), TF-IDF de mots (67,8 % et 85,3 %), sac d'embeddings (67,5 % et 83,6 %), petit Transformer de zéro (51,1 % et 69,5 %). Des points montrent les trois graines des deux réseaux. Le français est au-dessus du wolof pour chaque modèle.](images/projet-resultats.svg 'Sur 4 000 phrases, la référence classique bat le Transformer entraîné de zéro.')

Deux leçons, à écrire telles quelles dans le rapport :

- **Le Transformer entraîné de zéro est le moins bon.** Avec 4 000 phrases, il n'a pas assez de données pour apprendre seul la langue ; c'est le pré-entraînement sur de grands corpus (semaine 28) qui rend les Transformers forts. Selon l'article de WolBanking77, un grand modèle multilingue pré-entraîné et affiné (AfroXLMR) atteint environ 79 % de F1 sur ce découpage : c'est la piste à explorer sur un GPU.
- **Le wolof est plus difficile que le français, avec les mêmes phrases.** Ce n'est pas une question de mots inconnus : 2,1 % des mots du test wolof n'apparaissent pas dans l'entraînement, contre 1,6 % en français. Une piste : l'orthographe et les traductions varient davantage (« kàrt » et « kart » ; « contactless » gardé en anglais ou traduit par une périphrase), ce qui disperse les exemples d'une même intention.

## Ce qu'un dépôt doit contenir

```text
wolbanking-intentions/
├── README.md              le projet en une page : problème, données, résultats, limites, comment reproduire
├── FICHE_MODELE.md        la fiche de modèle
├── requirements.txt       les versions exactes (pip freeze ou uv lock)
├── donnees/README.md      où télécharger les données, sous quelle licence ; pas les données elles-mêmes
├── src/                   le code réutilisable (préparation, modèles, entraînement, évaluation)
├── notebooks/             l'exploration, l'audit des données et l'analyse d'erreurs
└── resultats/             les tableaux et figures produits par le code, avec la graine et la date
```

Quelques règles :

- **Les chiffres du README sont produits par le code**, jamais recopiés à la main ; une commande les reproduit (`python -m src.evaluer --graines 0 1 2`).
- **Pas de données ni de secrets dans le dépôt** : un lien, la licence, et un script qui vérifie qu'on a les bons fichiers (nombre de lignes, colonnes).
- **Les graines et les versions** sont notées : un résultat sans graine ni version n'est pas reproductible.
- **Les références d'abord** : un tableau sans la ligne « TF-IDF » ne permet pas de juger le Transformer.

> **À vous (1).** Un camarade publie un README qui annonce « 89 % d'exactitude en wolof » sans autre précision. Listez cinq questions que vous lui posez avant d'y croire.

## La fiche de modèle

Proposée par Mitchell et al. (2019), la **fiche de modèle** est un court document, joint au modèle, qui dit à quoi il sert et où il échoue. Exemple pour notre référence wolof :

```markdown
# Fiche de modèle — intentions bancaires en wolof (TF-IDF et régression logistique)

**Usage prévu.** Classer une phrase écrite en wolof parmi les 77 intentions de Banking77,
pour orienter une demande vers le bon service. Démonstration pédagogique, pas un produit.
**Usages déconseillés.** Décider seul d'une action sur un compte ; traiter la parole ;
d'autres langues ou d'autres domaines que la banque.

**Données.** WolBanking77, découpage « 5K » (4 000 / 1 000 phrases), licence CC BY 4.0.
Le découpage « full » n'est pas utilisé : environ 1 950 étiquettes y sont fausses (audit du TP).

**Résultats (test, 1 000 phrases).** F1 macro 74,5 %, exactitude 75,5 %.
Références : TF-IDF de mots 67,8 % ; petit Transformer de zéro 51,1 % (3 graines).
Intentions les plus mal reconnues : « contactless not working » (0 sur 3), « top up failed »,
« pending transfer » (F1 0,29).

**Limites.** Phrases traduites de l'anglais, pas écrites par de vrais clients ; orthographe
du wolof variable ; 3 à 21 phrases de test par intention, donc des F1 par intention très incertains.
Non évalué sur le wolof écrit dans les messageries (abréviations, mélange avec le français).

**Reproduire.** `python -m src.evaluer --modele tfidf --langue wo` (scikit-learn 1.x, graine 0).
```

La **fiche de données** (Gebru et al., « Datasheets for Datasets ») joue le même rôle pour un jeu de données : qui l'a construit, comment, pour quoi, avec quels biais et quelle licence.

## Publier

- **GitHub** : le dépôt, avec une licence pour le code (MIT, Apache 2.0) et le rappel de la licence des données.
- **Hugging Face Hub** : le modèle entraîné et sa fiche (le README du modèle _est_ sa fiche) ; éventuellement une **démonstration** (un _Space_) avec Gradio :

```python
import gradio as gr
import joblib

modele = joblib.load("modele_tfidf_wo.joblib")


def predire(phrase):
    probas = modele.predict_proba([phrase])[0]
    meilleures = probas.argsort()[::-1][:3]
    return {modele.classes_[i]: float(probas[i]) for i in meilleures}


gr.Interface(fn=predire, inputs=gr.Textbox(label="Votre demande en wolof"),
             outputs=gr.Label(num_top_classes=3)).launch()
```

Afficher les **trois** intentions les plus probables, avec leurs probabilités, est plus honnête qu'une seule réponse : l'utilisateur voit quand le modèle hésite.

> **À vous (2).** Vous publiez la démonstration. Quels avertissements mettez-vous sur la page, et pourquoi ?

## À retenir

- Un projet publié contient : le code qui produit **tous** les chiffres, les versions, les graines, un lien vers les données et leur licence, une fiche de modèle.
- Un tableau de résultats montre toujours des **références** et la **variabilité** (plusieurs graines).
- Sur WolBanking77 (5K, wolof), la référence TF-IDF de caractères (74,5 %) bat un petit Transformer entraîné de zéro (51,1 %) : sans pré-entraînement, 4 000 phrases ne suffisent pas.
- La fiche de modèle dit l'usage prévu, les usages déconseillés, les données, les résultats par groupe et les limites.
- Une démonstration montre les incertitudes (plusieurs intentions, avec leurs probabilités) et ses avertissements.

## Réponses

**Questions de rappel.**

1. Le résultat d'un réseau dépend de l'initialisation et de l'ordre des données : sur une seule graine, on ne sait pas si un écart vient de la méthode ou du hasard. Plusieurs graines donnent une moyenne et une dispersion.
2. Ce que les résultats ne montrent pas : données non représentatives, incertitude des mesures, groupes mal servis, risques d'usage, ce qui n'a pas été testé.
3. La moyenne des F1 calculés classe par classe ; on le préfère quand les classes sont déséquilibrées, pour que les petites classes comptent autant que les grandes.

**À vous (1).** Par exemple : sur quelles données et quel découpage (5K ou full ? test officiel ?) ; exactitude ou F1 macro, et pourquoi pas les deux ; combien de graines, et quelle dispersion ; quelles références, sur le même test ; le test a-t-il servi à régler les hyperparamètres ; le code et les versions permettent-ils de reproduire le chiffre ? Un chiffre très au-dessus de l'état de l'art (environ 79 % de F1) doit faire chercher une fuite.

**À vous (2).** Que c'est une démonstration pédagogique et non un service bancaire ; que le modèle se trompe environ une fois sur quatre, plus souvent sur certaines intentions ; qu'il a été entraîné sur des phrases traduites, pas sur des messages réels ; qu'il ne faut pas saisir d'informations personnelles (numéro de carte, de compte) ; et la source des données avec leur licence. Ces avertissements évitent qu'on lui fasse confiance là où il n'a pas été évalué.
