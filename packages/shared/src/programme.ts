/**
 * Plan de référence du parcours : 7 blocs, 50 semaines, les cours de chaque semaine et leur objectif.
 *
 * C'est la source unique du programme : le site vitrine l'affiche (page « Programme »), et chaque
 * semaine rédigée dans content/ doit en suivre le titre et la liste des cours (un test le vérifie).
 * Modifier le plan, c'est modifier ce fichier.
 */

export interface ProgrammeWeek {
  number: number;
  title: string;
  /** Ce que la semaine apporte dans le but global : apprendre l'IA. */
  objective: string;
  /** Titres des cours, dans l'ordre conseillé. */
  lessons: readonly string[];
}

export interface ProgrammeBlock {
  number: number;
  title: string;
  objective: string;
  /** Comment le bloc est validé. */
  validation: string;
  hasProject: boolean;
  weeks: readonly ProgrammeWeek[];
}

export const PROGRAMME: readonly ProgrammeBlock[] = [
  {
    number: 0,
    title: 'Diagnostic et Python scientifique',
    objective:
      'Savoir où vous en êtes en maths et être opérationnel avec les outils Python de l’IA.',
    validation: 'Test de diagnostic',
    hasProject: false,
    weeks: [
      {
        number: 1,
        title: 'Bien démarrer et faire le point en maths',
        objective:
          'Savoir précisément où l’on en est, et réactiver les bases des cinq domaines du test.',
        lessons: [
          'Le parcours et vos outils',
          'Le test de diagnostic',
          'Rappel : dériver une fonction',
          'Rappel : intégrer une fonction',
          'Premiers pas avec les matrices',
          'Rappel : fonctions de plusieurs variables',
          'Rappel : les bases des probabilités',
          'Rappel : résumer des données avec les statistiques',
        ],
      },
      {
        number: 2,
        title: 'Python scientifique pour développeur',
        objective: 'Être opérationnel avec les outils de calcul et d’analyse de données de l’IA.',
        lessons: [
          'Le tableau NumPy',
          'Calcul vectorisé et broadcasting',
          'Vecteurs, matrices et systèmes avec NumPy',
          'Explorer des données avec pandas',
          'Représenter les données et travailler proprement',
        ],
      },
    ],
  },
  {
    number: 1,
    title: 'Mathématiques pour l’IA',
    objective:
      'Maîtriser algèbre linéaire, analyse, probabilités et statistiques, optimisation, en codant chaque notion.',
    validation: 'Examen de bilan',
    hasProject: false,
    weeks: [
      {
        number: 3,
        title: 'Vecteurs et espaces vectoriels',
        objective:
          'Penser les données comme des vecteurs et comprendre les notions de direction et de dimension.',
        lessons: [
          'Les vecteurs et leurs opérations',
          'Combinaisons linéaires et espace engendré',
          'L’indépendance linéaire',
          'Base, coordonnées et dimension',
          'Les sous-espaces vectoriels',
        ],
      },
      {
        number: 4,
        title: 'Matrices et systèmes linéaires',
        objective:
          'Lire une couche de réseau comme une transformation linéaire et résoudre un système.',
        lessons: [
          'La matrice comme transformation',
          'Produit de matrices et composition',
          'Systèmes linéaires et pivot de Gauss',
          'Inverse et déterminant',
          'Rang, noyau et image',
        ],
      },
      {
        number: 5,
        title: 'Produit scalaire, normes et projections',
        objective: 'Mesurer similarités et distances, et obtenir la première régression linéaire.',
        lessons: [
          'Produit scalaire et angle',
          'Normes L1, L2 et distances',
          'Orthogonalité et bases orthonormées',
          'Projection orthogonale',
          'Les moindres carrés',
        ],
      },
      {
        number: 6,
        title: 'Valeurs propres et SVD',
        objective: 'Comprendre la compression et la réduction de dimension (ACP).',
        lessons: [
          'Valeurs et vecteurs propres',
          'Diagonalisation',
          'Matrices symétriques et formes quadratiques',
          'La décomposition en valeurs singulières',
          'Approximation de rang faible',
          'De la SVD à l’ACP',
        ],
      },
      {
        number: 7,
        title: 'Fonctions de plusieurs variables',
        objective: 'Savoir dans quelle direction une erreur diminue.',
        lessons: [
          'Dérivées et développement de Taylor',
          'Dérivées partielles et gradient',
          'Dérivée directionnelle et lignes de niveau',
          'Points critiques',
          'Le gradient numérique',
        ],
      },
      {
        number: 8,
        title: 'Calcul matriciel',
        objective: 'Préparer la rétropropagation et coder un mini-moteur de gradient.',
        lessons: [
          'La jacobienne',
          'La règle de la chaîne à plusieurs variables',
          'Gradients de fonctions vectorielles',
          'La hessienne',
          'La différentiation automatique',
        ],
      },
      {
        number: 9,
        title: 'Probabilités discrètes',
        objective: 'Raisonner sur l’incertitude et vérifier ses calculs par simulation.',
        lessons: [
          'Probabilité conditionnelle et théorème de Bayes',
          'Variables aléatoires discrètes',
          'Lois de Bernoulli, binomiale et de Poisson',
          'Espérance et variance',
          'La simulation de Monte-Carlo',
        ],
      },
      {
        number: 10,
        title: 'Variables continues et théorèmes limites',
        objective:
          'Modéliser des données réelles et comprendre pourquoi la loi normale est partout.',
        lessons: [
          'Densité et fonction de répartition',
          'Lois uniforme, exponentielle et normale',
          'Covariance, corrélation et loi normale multivariée',
          'La loi des grands nombres',
          'Le théorème central limite',
          'Les inégalités de concentration',
        ],
      },
      {
        number: 11,
        title: 'Estimation',
        objective: 'Comprendre d’où viennent les fonctions de perte des modèles.',
        lessons: [
          'Estimateurs, biais et variance',
          'Le maximum de vraisemblance',
          'Vraisemblance et fonctions de perte',
          'Estimation MAP et régularisation',
        ],
      },
      {
        number: 12,
        title: 'Tests et approche bayésienne',
        objective: 'Savoir si un résultat est significatif ou dû au hasard.',
        lessons: [
          'Intervalles de confiance',
          'Tests d’hypothèse et p-valeur',
          'Le test A/B',
          'Le bootstrap',
          'L’inférence bayésienne',
        ],
      },
      {
        number: 13,
        title: 'Optimisation',
        objective:
          'Comprendre comment un modèle apprend, et pourquoi l’entraînement échoue parfois.',
        lessons: [
          'Extremums et convexité',
          'Descente de gradient et taux d’apprentissage',
          'Gradient stochastique et mini-lots',
          'Momentum et Adam',
          'Contraintes et multiplicateurs de Lagrange',
          'Dualité et conditions KKT',
        ],
      },
      {
        number: 14,
        title: 'Théorie de l’information et bilan du bloc',
        objective: 'Relier les maths aux pertes de classification, puis valider le bloc.',
        lessons: [
          'L’entropie',
          'L’entropie croisée',
          'La divergence de Kullback-Leibler',
          'L’information mutuelle',
          'Préparer l’examen du bloc',
          'Examen blanc corrigé',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Apprentissage automatique',
    objective: 'Comprendre, coder et utiliser correctement les algorithmes classiques.',
    validation: 'Examen de bilan et projet corrigé',
    hasProject: true,
    weeks: [
      {
        number: 15,
        title: 'Fondamentaux de l’apprentissage',
        objective: 'Savoir évaluer honnêtement un modèle avant d’en construire.',
        lessons: [
          'Les types d’apprentissage',
          'Généralisation, sur- et sous-apprentissage',
          'Le compromis biais-variance',
          'Découper les données et éviter les fuites',
          'Validation croisée et flux scikit-learn',
          'Théorie de l’apprentissage : ERM, PAC et dimension VC',
        ],
      },
      {
        number: 16,
        title: 'Régression et régularisation',
        objective: 'Prédire une valeur et maîtriser le surapprentissage.',
        lessons: [
          'La régression linéaire',
          'La régression polynomiale',
          'La régression Ridge',
          'Lasso et Elastic Net',
        ],
      },
      {
        number: 17,
        title: 'Classification et évaluation',
        objective: 'Classer et choisir la bonne métrique selon le coût des erreurs.',
        lessons: [
          'La régression logistique',
          'Softmax et plusieurs classes',
          'Matrice de confusion, précision, rappel et F1',
          'Courbe ROC, AUC et choix du seuil',
          'Les données déséquilibrées',
        ],
      },
      {
        number: 18,
        title: 'SVM, noyaux et autres classifieurs',
        objective: 'Connaître les alternatives et traiter les frontières non linéaires.',
        lessons: [
          'Les k plus proches voisins',
          'Le classifieur bayésien naïf',
          'SVM et marge maximale',
          'L’astuce du noyau',
          'Noyaux, RKHS et théorème du représentant',
        ],
      },
      {
        number: 19,
        title: 'Arbres et méthodes d’ensemble',
        objective: 'Maîtriser les modèles les plus performants sur données tabulaires.',
        lessons: [
          'Les arbres de décision',
          'Bagging et forêts aléatoires',
          'Le boosting',
          'XGBoost et LightGBM en pratique',
        ],
      },
      {
        number: 20,
        title: 'Apprentissage non supervisé',
        objective: 'Trouver une structure dans des données sans étiquettes.',
        lessons: [
          'K-means, clustering hiérarchique et DBSCAN',
          'Mélanges gaussiens et algorithme EM',
          'L’ACP en pratique',
          't-SNE et UMAP',
        ],
      },
      {
        number: 21,
        title: 'Préparation, réglage, interprétation et reproductibilité',
        objective:
          'Passer d’un modèle qui marche à un modèle propre, réglé, explicable et reproductible.',
        lessons: [
          'Préparer les données : encodage, variables et pipelines',
          'La recherche d’hyperparamètres',
          'Interpréter un modèle et se méfier des causes',
          'Une expérience reproductible',
        ],
      },
      {
        number: 22,
        title: 'Projet ML (1/2)',
        objective:
          'Mener un projet réel sur des données africaines (Zindi, données ouvertes du Sénégal).',
        lessons: [
          'Cadrer un problème et choisir une métrique',
          'Explorer et préparer les données',
          'Établir une référence et comparer des modèles',
        ],
      },
      {
        number: 23,
        title: 'Projet ML (2/2) et bilan du bloc',
        objective: 'Livrer le projet du bloc et le défendre sans notes.',
        lessons: [
          'Analyser les erreurs et interpréter',
          'Rédiger un rapport technique',
          'Préparer l’examen et la présentation',
          'Examen blanc corrigé',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Deep learning',
    objective:
      'Comprendre les réseaux de neurones jusqu’aux Transformers et les entraîner avec PyTorch.',
    validation: 'Examen de bilan et mini-projet corrigé',
    hasProject: true,
    weeks: [
      {
        number: 24,
        title: 'Réseaux de neurones et rétropropagation',
        objective: 'Coder un réseau complet en NumPy et comprendre comment il apprend.',
        lessons: [
          'Du neurone au perceptron multicouche',
          'Fonctions d’activation et de perte',
          'La propagation avant',
          'La rétropropagation',
        ],
      },
      {
        number: 25,
        title: 'PyTorch',
        objective: 'Passer au framework utilisé en recherche et en industrie.',
        lessons: [
          'Tenseurs et GPU',
          'Autograd',
          'nn.Module et optimiseurs',
          'Dataset, DataLoader et boucle d’entraînement',
        ],
      },
      {
        number: 26,
        title: 'Bien entraîner un réseau',
        objective: 'Diagnostiquer et réussir un entraînement.',
        lessons: [
          'L’initialisation des poids',
          'Optimiseurs et planification du taux d’apprentissage',
          'Normalisation, dropout et weight decay',
          'Suivre ses expériences et fixer les graines',
        ],
      },
      {
        number: 27,
        title: 'Réseaux convolutifs',
        objective: 'Traiter des images.',
        lessons: [
          'La convolution',
          'Pooling et architecture d’un CNN',
          'De LeNet à ResNet',
          'L’augmentation de données',
        ],
      },
      {
        number: 28,
        title: 'Transfer learning',
        objective: 'Obtenir un bon modèle avec peu de données.',
        lessons: [
          'Les modèles pré-entraînés',
          'L’extraction de caractéristiques',
          'Le fine-tuning',
        ],
      },
      {
        number: 29,
        title: 'Séquences et séries temporelles',
        objective: 'Traiter des séries temporelles et du texte.',
        lessons: [
          'Séries temporelles et validation dans le temps',
          'Modèles autorégressifs et ARIMA',
          'Les embeddings de mots',
          'Réseaux récurrents, LSTM et GRU',
        ],
      },
      {
        number: 30,
        title: 'Attention et Transformers',
        objective: 'Comprendre l’architecture de tous les grands modèles actuels.',
        lessons: [
          'Le mécanisme d’attention',
          'La self-attention',
          'Multi-têtes, encodage positionnel et bloc Transformer',
          'Construire un mini-GPT',
        ],
      },
      {
        number: 31,
        title: 'Mini-projet et bilan du bloc',
        objective: 'Livrer un projet visible et valider le bloc.',
        lessons: [
          'Documenter et publier un projet de deep learning',
          'Réviser la rétropropagation et l’attention',
          'Examen blanc corrigé',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Raisonnement et modèles probabilistes',
    objective:
      'Résoudre des problèmes par la recherche et la logique, puis raisonner sous incertitude avec les modèles probabilistes.',
    validation: 'Examen de bilan',
    hasProject: false,
    weeks: [
      {
        number: 32,
        title: 'Recherche, jeux, contraintes et logique',
        objective:
          'Résoudre des problèmes par la recherche et savoir quand une méthode symbolique bat un modèle appris.',
        lessons: [
          'Recherche non informée et A*',
          'Jeux : minimax et élagage alpha-bêta',
          'Satisfaction de contraintes',
          'Logique propositionnelle et inférence',
        ],
      },
      {
        number: 33,
        title: 'Modèles graphiques probabilistes',
        objective: 'Représenter et raisonner sur des variables incertaines et dépendantes.',
        lessons: [
          'Les réseaux bayésiens',
          'Indépendances et inférence exacte',
          'Les chaînes de Markov cachées',
          'Variables latentes et algorithme EM',
        ],
      },
      {
        number: 34,
        title: 'Inférence bayésienne approchée',
        objective:
          'Approcher une loi a posteriori quand le calcul exact est impossible, et valider le bloc.',
        lessons: [
          'Échantillonner une loi a posteriori',
          'Metropolis-Hastings et Gibbs',
          'L’inférence variationnelle et l’ELBO',
          'Examen blanc corrigé',
        ],
      },
    ],
  },
  {
    number: 5,
    title: 'Modules avancés',
    objective:
      'Découvrir NLP et LLM, vision, graphes, apprentissage par renforcement et modèles génératifs, puis choisir sa spécialité.',
    validation: 'Examen de bilan et choix de spécialité',
    hasProject: false,
    weeks: [
      {
        number: 35,
        title: 'NLP moderne',
        objective: 'Adapter un modèle pré-entraîné à des textes en français.',
        lessons: [
          'La tokenisation',
          'Les embeddings contextuels',
          'Modèles de type BERT et GPT',
          'Fine-tuner avec Hugging Face',
        ],
      },
      {
        number: 36,
        title: 'Grands modèles de langage',
        objective: 'Comprendre et adapter un LLM open source.',
        lessons: [
          'Le pré-entraînement',
          'Fine-tuning par instructions et alignement',
          'LoRA',
          'Évaluer un LLM et ses limites',
        ],
      },
      {
        number: 37,
        title: 'RAG et agents',
        objective: 'Construire un assistant qui répond sur ses propres documents.',
        lessons: [
          'La recherche par embeddings',
          'La génération augmentée par la recherche',
          'L’appel d’outils',
          'Agents et évaluation',
        ],
      },
      {
        number: 38,
        title: 'Détection et segmentation',
        objective: 'Localiser des objets dans une image.',
        lessons: [
          'Les tâches de la vision',
          'La détection d’objets',
          'La segmentation',
          'Métriques et annotation',
        ],
      },
      {
        number: 39,
        title: 'Vision Transformers et multimodal',
        objective: 'Relier images et texte.',
        lessons: [
          'Le Vision Transformer',
          'CLIP et apprentissage contrastif',
          'Rechercher des images par le texte',
        ],
      },
      {
        number: 40,
        title: 'Apprentissage sur graphes',
        objective: 'Apprendre sur des données relationnelles : réseaux sociaux, molécules, routes.',
        lessons: [
          'Les graphes et leurs représentations',
          'Le passage de messages',
          'GCN et GAT',
          'Les graphes en pratique avec PyTorch Geometric',
        ],
      },
      {
        number: 41,
        title: 'Bases du renforcement',
        objective:
          'Formaliser un agent qui apprend par récompense, avec ou sans modèle de l’environnement.',
        lessons: [
          'Bandits et dilemme exploration-exploitation',
          'Processus de décision markovien et équations de Bellman',
          'La programmation dynamique',
          'Différences temporelles et Q-learning',
        ],
      },
      {
        number: 42,
        title: 'Renforcement profond',
        objective: 'Entraîner un agent sur un environnement réel, et aligner un modèle de langage.',
        lessons: [
          'Deep Q-Network',
          'Gradient de politique et acteur-critique',
          'PPO avec Stable-Baselines3',
          'Le RLHF : aligner un modèle de langage',
        ],
      },
      {
        number: 43,
        title: 'Autoencodeurs variationnels et GAN',
        objective: 'Générer de nouvelles données, en s’appuyant sur l’ELBO du bloc 4.',
        lessons: [
          'Les autoencodeurs',
          'Les autoencodeurs variationnels',
          'Les réseaux antagonistes génératifs',
          'Évaluer un modèle génératif',
        ],
      },
      {
        number: 44,
        title: 'Modèles de diffusion et bilan du bloc',
        objective:
          'Comprendre la génération d’images actuelle et choisir le sujet du projet final.',
        lessons: [
          'Le principe de la diffusion',
          'La génération guidée par le texte',
          'Choisir sa spécialité',
          'Examen blanc corrigé',
        ],
      },
    ],
  },
  {
    number: 6,
    title: 'MLOps, éthique et projet final',
    objective:
      'Mettre un modèle en production de façon responsable et réaliser un projet de type mémoire.',
    validation: 'Mémoire et soutenance',
    hasProject: true,
    weeks: [
      {
        number: 45,
        title: 'MLOps et recherche reproductible',
        objective:
          'Mettre un modèle en production, le maintenir et rendre ses résultats reproductibles.',
        lessons: [
          'Suivre ses expériences et versionner les données',
          'Une API de prédiction avec FastAPI',
          'Docker et intégration continue',
          'Surveillance et dérive des données',
        ],
      },
      {
        number: 46,
        title: 'IA responsable et réglementation',
        objective: 'Concevoir des systèmes justes, explicables et conformes au droit.',
        lessons: [
          'Biais et équité',
          'Données personnelles : loi sénégalaise et RGPD',
          'Le règlement européen sur l’IA',
          'Explicabilité et impact environnemental',
        ],
      },
      {
        number: 47,
        title: 'Projet final : cadrage et état de l’art',
        objective: 'Poser un sujet de recherche appliquée et rédiger sa revue de littérature.',
        lessons: [
          'Définir une problématique et un critère de réussite',
          'Trouver et lire des articles',
          'Rédiger une revue de littérature',
        ],
      },
      {
        number: 48,
        title: 'Projet final : expérimentations',
        objective: 'Expérimenter de façon rigoureuse et reproductible.',
        lessons: ['Modèle de référence et protocole', 'Mener et suivre les expériences'],
      },
      {
        number: 49,
        title: 'Projet final : amélioration et démonstration',
        objective: 'Améliorer et rendre le travail visible.',
        lessons: ['Analyser les erreurs', 'Publier une démonstration'],
      },
      {
        number: 50,
        title: 'Projet final : mémoire et soutenance',
        objective: 'Livrer un mémoire abouti et un portfolio pour candidater.',
        lessons: ['Rédiger le mémoire', 'Préparer la soutenance et le portfolio'],
      },
    ],
  },
];

/** Principes pédagogiques du parcours, affichés sur le site vitrine. */
export const PEDAGOGY_PRINCIPLES: readonly { title: string; text: string }[] = [
  {
    title: 'Un cours, une notion',
    text: 'Chaque semaine est découpée en cours courts : une intuition, une définition, un exemple résolu, une illustration et du code.',
  },
  {
    title: 'Se tester plutôt que relire',
    text: 'Des exercices corrigés à chercher avant d’ouvrir la correction, et un quiz chaque semaine : se tester est la technique d’apprentissage la mieux évaluée par la recherche.',
  },
  {
    title: 'Les maths, toujours codées',
    text: 'Chaque notion mathématique est aussitôt calculée en Python : le calcul ne reste jamais abstrait.',
  },
  {
    title: 'Avancer quand c’est acquis',
    text: 'Une semaine s’ouvre quand la précédente est terminée, un bloc après son examen : les bases sont solides avant d’aller plus loin.',
  },
  {
    title: 'Des projets réels',
    text: 'Trois projets corrigés, idéalement sur des données africaines, et un mémoire final : de quoi constituer un vrai portfolio.',
  },
];

/** Totaux affichés sur le site : nombre de semaines et de cours. */
export function programmeTotals() {
  const weeks = PROGRAMME.flatMap((block) => block.weeks);
  return {
    blocks: PROGRAMME.length,
    weeks: weeks.length,
    lessons: weeks.reduce((total, week) => total + week.lessons.length, 0),
  };
}
