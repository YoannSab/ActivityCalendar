import { Activity, ActivityCategory, ActivityStatus, Notification, NotificationType, User, Idea } from './types';

export interface DataServiceInterface {
  // Users
  getUsers(): Promise<User[]>;
  getCurrentUser(): Promise<User | null>;
  setCurrentUser(userId: string): Promise<User | null>;
  logout(): Promise<void>;

  // Ideas
  getIdeas(): Promise<Idea[]>;
  addIdea(idea: Omit<Idea, 'id' | 'createdAt' | 'modifiedAt'>): Promise<Idea>;
  updateIdea(id: string, updates: Partial<Omit<Idea, 'id' | 'createdAt' | 'createdBy'>>): Promise<Idea | null>;
  deleteIdea(id: string): Promise<boolean>;

  // Activities
  getActivities(): Promise<Activity[]>;
  getActivityById(id: string): Promise<Activity | undefined>;
  addActivity(activity: Omit<Activity, 'id' | 'createdAt' | 'modifiedAt' | 'lastModifiedBy'>): Promise<Activity>;
  updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | null>;
  acceptActivity(id: string): Promise<Activity | null>;
  rejectActivity(id: string): Promise<Activity | null>;
  deleteActivity(id: string): Promise<boolean>;
  getUpcomingActivities(): Promise<Activity[]>;
  getPastActivities(): Promise<Activity[]>;

  // Notifications
  getNotifications(): Promise<Notification[]>;
  addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<boolean>;
  getUnreadNotificationsCount(): Promise<number>;

  // Statistics
  getStatistics(): Promise<any>;
}
