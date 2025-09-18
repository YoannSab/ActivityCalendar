import { ActivityStatus } from '../data/types';
import { COLORS } from '../constants/Colors';

/**
 * Obtient le libellé français pour un statut d'activité
 */
export const getStatusLabel = (status: ActivityStatus): string => {
  switch (status) {
    case ActivityStatus.PENDING:
      return 'En attente';
    case ActivityStatus.ACCEPTED:
      return 'Acceptée';
    case ActivityStatus.REJECTED:
      return 'Rejetée';
    case ActivityStatus.DONE:
      return 'Terminée';
    case ActivityStatus.CANCELLED:
      return 'Annulée';
    default:
      return 'Inconnu';
  }
};

/**
 * Obtient la couleur associée à un statut d'activité
 */
export const getStatusColor = (status: ActivityStatus): string => {
  switch (status) {
    case ActivityStatus.PENDING:
      return COLORS.warning;
    case ActivityStatus.ACCEPTED:
      return COLORS.success;
    case ActivityStatus.REJECTED:
      return COLORS.danger;
    case ActivityStatus.DONE:
      return COLORS.primary;
    case ActivityStatus.CANCELLED:
      return COLORS.muted;
    default:
      return COLORS.muted;
  }
};

/**
 * Formate une date au format français court (ex: "lun. 12 sept.")
 */
export const formatDateShort = (date: string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
};

/**
 * Formate une date au format français complet (ex: "lundi 12 septembre 2025")
 */
export const formatDateLong = (date: string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Formate une date pour l'affichage dans les modales (ex: "12 septembre 2025")
 */
export const formatDateForDisplay = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Formate une date et heure pour les notifications (ex: "12/09/2025 à 14:30")
 */
export const formatDateTimeForNotification = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Formate une date en temps relatif (ex: "il y a 2h", "il y a 3 jours")
 */
export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInHours * 60);
    return `il y a ${diffInMinutes} min`;
  } else if (diffInHours < 24) {
    return `il y a ${Math.floor(diffInHours)}h`;
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    return `il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;
  }
};
