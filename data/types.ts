export interface Activity {
  id: string;
  title: string;
  category: ActivityCategory;
  date: string; // ISO string
  time: string; // HH:MM format
  comment: string;
  status: ActivityStatus;
  createdBy: string;
  lastModifiedBy: string;
  createdAt: string;
  modifiedAt: string;
  autoUpdated?: boolean; // Indique si l'activité a été mise à jour automatiquement par le système
}

export enum ActivityCategory {
  CINEMA = 'cinema',
  PARC_ATTRACTION = 'parc_attraction',
  THEATRE = 'theatre',
  CHILL = 'chill',
  RESTAURANT = 'restaurant',
  SPORT = 'sport',
  CULTURE = 'culture',
  SHOPPING = 'shopping',
  NATURE = 'nature',
  AUTRES = 'autres'
}

export enum ActivityStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  DONE = 'done',
  CANCELLED = 'cancelled'
}

export interface User {
  id: string;
  name: string;
  email?: string;
}

export interface Idea {
  id: string;
  title: string;
  category: ActivityCategory;
  comment: string;
  createdBy: string;
  createdAt: string;
  modifiedAt: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  activityId: string;
  message: string;
  read: boolean;
  createdAt: string;
  createdBy: string; // Utilisateur qui a généré la notification
  targetUserId?: string; // Utilisateur destinataire de la notification (optionnel pour les notifications globales)
}

export enum NotificationType {
  ACTIVITY_ADDED = 'activity_added',
  ACTIVITY_MODIFIED = 'activity_modified',
  ACTIVITY_ACCEPTED = 'activity_accepted',
  ACTIVITY_REJECTED = 'activity_rejected',
  ACTIVITY_COMPLETED = 'activity_completed',
  ACTIVITY_CANCELLED = 'activity_cancelled',
  IDEA_ADDED = 'idea_added',
  IDEA_MODIFIED = 'idea_modified'
}

export const ActivityCategoryLabels: Record<ActivityCategory, string> = {
  [ActivityCategory.CINEMA]: 'Cinéma',
  [ActivityCategory.PARC_ATTRACTION]: "Parc d'attraction",
  [ActivityCategory.THEATRE]: 'Théâtre',
  [ActivityCategory.CHILL]: 'Chill',
  [ActivityCategory.RESTAURANT]: 'Restaurant',
  [ActivityCategory.SPORT]: 'Sport',
  [ActivityCategory.CULTURE]: 'Culture',
  [ActivityCategory.SHOPPING]: 'Shopping',
  [ActivityCategory.NATURE]: 'Nature',
  [ActivityCategory.AUTRES]: 'Autres'
};

export const ActivityCategoryIcons: Record<ActivityCategory, string> = {
  [ActivityCategory.CINEMA]: 'movie',
  [ActivityCategory.PARC_ATTRACTION]: 'ferris-wheel',
  [ActivityCategory.THEATRE]: 'drama-masks',
  [ActivityCategory.CHILL]: 'sofa',
  [ActivityCategory.RESTAURANT]: 'food',
  [ActivityCategory.SPORT]: 'run',
  [ActivityCategory.CULTURE]: 'palette',
  [ActivityCategory.SHOPPING]: 'shopping',
  [ActivityCategory.NATURE]: 'tree',
  [ActivityCategory.AUTRES]: 'dots-horizontal'
};
