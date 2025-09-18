/**
 * Constantes communes pour l'application ActivityCalendar
 */

export const TIME_CONSTANTS = {
  DEFAULT_HOUR: 18,
  DEFAULT_MINUTE: 0,
} as const;

export const NOTIFICATION_MESSAGES = {
  ACTIVITY_CREATED: 'Activité créée avec succès !',
  ACTIVITY_UPDATED: 'Activité modifiée avec succès !',
  ACTIVITY_DELETED: 'Activité supprimée avec succès !',
  ERROR_TITLE_REQUIRED: 'Veuillez saisir un titre pour l\'activité',
  ERROR_CATEGORY_REQUIRED: 'Veuillez choisir une catégorie',
  ERROR_LOADING: 'Erreur lors du chargement',
  ERROR_SAVING: 'Erreur lors de la sauvegarde',
  CONFIRM_DELETE: 'Confirmer la suppression',
  CONFIRM_DELETE_MESSAGE: 'Êtes-vous sûr de vouloir supprimer cette activité ?',
} as const;

export const LOCALE_CONFIG = {
  LOCALE: 'fr-FR',
  FIRST_DAY_OF_WEEK: 1, // Lundi
} as const;
