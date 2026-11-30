import { z } from 'zod';

/**
 * Messages de validation en français par défaut, dans l'API comme dans l'interface.
 * Les schémas gardent des messages explicites pour les champs qu'un utilisateur remplit :
 * ceux de la locale ne servent que de filet.
 */
z.config(z.locales.fr());
