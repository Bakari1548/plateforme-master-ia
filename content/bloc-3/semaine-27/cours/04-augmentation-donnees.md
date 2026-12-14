# L’augmentation de données

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Dans l'expérience de la semaine 26 sur 200 images, qu'est-ce qui améliorait le plus le résultat : les régularisations ou plus de données ?
2. Que devenait l'exactitude du CNN du cours 2 quand on décalait les images de test de 3 pixels ?
3. Pourquoi ne faut-il pas appliquer de transformation aléatoire aux données de validation et de test (semaine 25) ?

## Objectifs du cours

- Comprendre l'**augmentation de données** : créer, à chaque époque, des variantes plausibles des images d'entraînement.
- Choisir des transformations qui **ne changent pas l'étiquette** (et repérer celles qui la changent).
- Coder une augmentation en PyTorch, avec `torchvision.transforms` ou directement sur des tenseurs.
- Mesurer son effet sur l'exactitude et sur la **robustesse**, sur plusieurs graines.

## Pourquoi c'est utile en IA

Plus de données est le remède le plus efficace contre le surapprentissage (semaine 26), mais étiqueter coûte cher : des heures de travail d'experts pour des images médicales, des missions de terrain pour des images de cultures. L'augmentation de données en fabrique gratuitement, à partir de ce qu'on a. C'est une composante standard de presque tous les entraînements en vision, d'AlexNet (2012) aux modèles actuels, et ses principes s'appliquent au son et au texte.

## L'idée

Un chiffre « 7 » légèrement décalé, tourné de quelques degrés ou un peu plus épais reste un 7. Si le modèle doit reconnaître ces variantes à l'usage, autant les lui montrer pendant l'entraînement. L'augmentation de données applique, **à chaque époque et à chaque image**, une transformation aléatoire différente : le modèle ne voit jamais deux fois exactement la même image.

Ce n'est pas tricher : on injecte dans les données une connaissance qu'on a sur le problème (la classe ne dépend pas de la position exacte, ni d'une petite rotation). C'est une forme de **régularisation** : le modèle ne peut plus apprendre par cœur les pixels exacts de chaque image.

## Les transformations courantes

| Transformation                           | Exemple                                 | Attention                                                               |
| ---------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| Décalage (translation)                   | quelques pixels dans chaque direction   | ne pas faire sortir l'objet de l'image                                  |
| Rotation                                 | quelques degrés                         | un 6 tourné de 180° devient un 9                                        |
| Symétrie horizontale                     | photos d'animaux, de paysages           | interdite pour les chiffres et le texte (un 2 retourné n'est plus un 2) |
| Recadrage aléatoire et redimensionnement | photos d'objets                         | garder l'objet dans le cadre                                            |
| Luminosité, contraste, couleurs          | photos prises en extérieur              | sans effet sur une image en niveaux de gris                             |
| Bruit, flou                              | images de capteurs, photos de téléphone | pas au point d'effacer les détails utiles                               |
| Effacement aléatoire (_cutout_)          | masquer un petit rectangle              | ne pas masquer tout l'objet                                             |

La règle d'or : **une transformation est permise si un humain donnerait la même étiquette à l'image transformée**, et si l'image transformée pourrait réellement se présenter à l'usage. Sur des images satellites, toutes les rotations sont permises (il n'y a pas de « haut ») ; sur des radiographies du thorax, une symétrie gauche-droite inverserait la position du cœur.

> **À vous (1).** Pour chaque tâche, dites si la symétrie horizontale est une bonne augmentation : reconnaître des espèces d'oiseaux ; lire des plaques d'immatriculation ; détecter des maladies sur des feuilles de manioc ; classer des radiographies du thorax.

## L'expérience

On reprend le CNN du cours 2, mais avec seulement **500 images** d'entraînement (50 par chiffre), 30 époques, 3 graines. L'augmentation applique à chaque image un décalage aléatoire de $-2$ à $2$ pixels dans chaque direction et une rotation aléatoire de $-10°$ à $10°$. On mesure l'exactitude sur les 1 500 images de test, puis sur les mêmes images décalées de 2 et de 3 pixels :

| Entraînement                  | Test             | Test décalé de 2 pixels | Test décalé de 3 pixels |
| ----------------------------- | ---------------- | ----------------------- | ----------------------- |
| 500 images, sans augmentation | 89,4 % ± 1,0     | 73,4 % ± 5,3            | 49,3 % ± 7,2            |
| 500 images, avec augmentation | **93,5 % ± 0,1** | **92,0 % ± 0,8**        | **85,5 % ± 2,0**        |

L'augmentation fait gagner 4 points sur le test ordinaire, avec la même quantité d'images, et transforme la robustesse : à 3 pixels de décalage, l'exactitude passe de 49 % à 86 %. Elle rend aussi les résultats bien plus **stables** d'une graine à l'autre (écart-type de 0,1 point au lieu de 1,0). Remarquez la perte d'entraînement : elle reste plus haute avec l'augmentation (environ 0,08 au lieu de 0,02), puisque les images changent à chaque époque ; c'est le signe que le modèle n'apprend plus par cœur.

Avec les 3 500 images d'entraînement (graine 0, 15 époques), l'augmentation fait passer le test de 96,1 % à 97,1 %, et le test décalé de 3 pixels de 61,1 % à 93,9 %.

![Trois rangées d'images de chiffres. En haut, cinq images originales de la base MNIST. En dessous, pour chacune, deux variantes obtenues par un décalage aléatoire de quelques pixels et une petite rotation : les chiffres restent lisibles et gardent leur classe. À droite, un graphique de l'exactitude de test en fonction du décalage appliqué aux images de test, de 0 à 4 pixels, pour un CNN entraîné sur 500 images sans augmentation et avec augmentation : sans augmentation, l'exactitude s'effondre ; avec, elle reste au-dessus de 80 % jusqu'à 3 pixels.](images/augmentation.svg 'Des variantes plausibles des images d’entraînement rendent le modèle à la fois plus exact et plus robuste.')

## En Python

Avec `torchvision`, les transformations se composent et s'appliquent dans le `__getitem__` d'un `Dataset` (semaine 25) :

```python
from torchvision.transforms import v2

augmentation = v2.Compose([
    v2.RandomAffine(degrees=10, translate=(2 / 28, 2 / 28)),   # rotation ±10°, décalage ±2 pixels
])

class ChiffresAugmentes(torch.utils.data.Dataset):
    def __init__(self, X, y, transformation=None):
        self.X, self.y, self.transformation = X, y, transformation

    def __len__(self):
        return len(self.y)

    def __getitem__(self, i):
        image = self.X[i]                                        # (1, 28, 28)
        if self.transformation is not None:
            image = self.transformation(image)                   # tirée au hasard à chaque appel
        return image, self.y[i]

entrainement = ChiffresAugmentes(X_train_t, y_train_t, augmentation)
test = ChiffresAugmentes(X_test_t, y_test_t)                     # jamais d'augmentation en test
```

Pour des images en couleur, on ajoute couramment `v2.RandomResizedCrop`, `v2.RandomHorizontalFlip` (si c'est permis) et `v2.ColorJitter`. Deux vérifications avant d'entraîner :

- **affichez** une vingtaine d'images augmentées : si vous ne reconnaissez plus la classe, la transformation est trop forte ;
- vérifiez que la validation et le test n'utilisent **aucune** transformation aléatoire.

> **À vous (2).** Un camarade applique, par erreur, l'augmentation aussi aux images de test. Que se passe-t-il ?

## Aller plus loin

- **Augmentation au moment du test** (_test-time augmentation_) : on prédit sur l'image et sur quelques variantes, et l'on moyenne les probabilités. Plus coûteux, souvent un peu plus exact.
- **Mixup** et **CutMix** : on mélange deux images (et leurs étiquettes en proportion). Utilisés dans les entraînements de grands réseaux de vision.
- **Données synthétiques** : quand les vraies données manquent, on peut générer des images (rendus 3D, modèles génératifs). Elles aident si elles ressemblent assez aux vraies ; il faut toujours évaluer sur des données réelles.
- **Augmentation automatique** : des méthodes comme RandAugment choisissent les transformations et leur force ; elles restent des hyperparamètres à valider.

## À retenir

- L'augmentation de données applique, à chaque époque, des transformations aléatoires qui ne changent pas l'étiquette : décalages, rotations, recadrages, couleurs, bruit.
- Une transformation est permise si un humain garderait la même étiquette et si l'image transformée est plausible à l'usage ; certaines sont interdites selon la tâche (symétrie pour le texte, grandes rotations pour 6 et 9).
- Sur 500 images MNIST, elle fait passer le test de 89,4 % à 93,5 %, et le test décalé de 3 pixels de 49,3 % à 85,5 %.
- On ne l'applique qu'à l'entraînement ; on affiche les images augmentées avant d'entraîner.
- C'est la façon la moins chère d'obtenir « plus de données » ; elle complète, sans les remplacer, de vraies données variées.

## Réponses

**Questions de rappel.**

1. Plus de données : 98,3 % avec les 1 257 images, contre 93,8 % au mieux avec les régularisations sur 200 images.
2. Elle passait de 96,1 % à 61,1 % (graine 0).
3. Parce qu'on veut mesurer la performance sur les données telles qu'elles se présenteront à l'usage, de façon stable et comparable d'une époque à l'autre.

**À vous (1).** Oiseaux : oui, un oiseau vu dans l'autre sens reste de la même espèce. Plaques d'immatriculation : non, le texte retourné n'existe pas à l'usage et les caractères changent de sens. Feuilles de manioc : oui, une feuille retournée garde les mêmes symptômes. Radiographies du thorax : non en général, car l'anatomie n'est pas symétrique (le cœur est à gauche) et les images réelles ont une orientation standard.

**À vous (2).** La mesure de test devient aléatoire : elle change d'une évaluation à l'autre et ne correspond plus aux images réelles. Elle sous-estime en général la performance (les images transformées sont un peu plus difficiles), et deux modèles ne sont plus comparables sur les mêmes images.
