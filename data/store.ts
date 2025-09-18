import AsyncStorage from '@react-native-async-storage/async-storage';
import { Activity, ActivityCategory, ActivityStatus, Notification, NotificationType, User, Idea } from './types';
import { DataServiceInterface } from './dataServiceInterface';

// Clés pour AsyncStorage
const STORAGE_KEYS = {
  CURRENT_USER: 'current_user',
  ACTIVITIES: 'activities',
  IDEAS: 'ideas',
  NOTIFICATIONS: 'notifications'
};

// Store local avec AsyncStorage
class LocalDataService implements DataServiceInterface {
  private currentUser: User | null = null;
  
  private users: User[] = [
    { id: 'charline', name: 'Charline' },
    { id: 'yoann', name: 'Yoann' }
  ];

  private ideas: Idea[] = [];

  private activities: Activity[] = [
    
  ];

  private notifications: Notification[] = [];

  // Helper methods for AsyncStorage
  private async loadFromStorage<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error(`Erreur lors du chargement de ${key}:`, error);
      return defaultValue;
    }
  }

  private async saveToStorage<T>(key: string, data: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Erreur lors de la sauvegarde de ${key}:`, error);
    }
  }

  // Méthode pour vérifier et mettre à jour les activités passées
  private async updatePastActivitiesStatus(): Promise<void> {
    const now = new Date();
    const today = now.toISOString().split('T')[0]; // YYYY-MM-DD format
    const currentTime = now.getHours() * 60 + now.getMinutes(); // Minutes depuis minuit
    
    let hasUpdates = false;
    
    for (const activity of this.activities) {
      const activityDate = activity.date;
      const [hours, minutes] = activity.time.split(':').map(Number);
      const activityTime = hours * 60 + minutes;
      
      // Vérifier si l'activité est passée
      const isPast = activityDate < today || (activityDate === today && activityTime < currentTime);
      
      if (isPast) {
        let newStatus: ActivityStatus | null = null;
        let notificationType: NotificationType | null = null;
        
        // Si l'activité était ACCEPTED ou PENDING, elle devient DONE
        if (activity.status === ActivityStatus.ACCEPTED || activity.status === ActivityStatus.PENDING) {
          newStatus = ActivityStatus.DONE;
          notificationType = NotificationType.ACTIVITY_COMPLETED;
        }
        // Si l'activité était REJECTED, elle devient CANCELLED
        else if (activity.status === ActivityStatus.REJECTED) {
          newStatus = ActivityStatus.CANCELLED;
          notificationType = NotificationType.ACTIVITY_CANCELLED;
        }
        
        // Mettre à jour le statut si nécessaire
        if (newStatus && activity.status !== newStatus) {
          activity.status = newStatus;
          activity.modifiedAt = new Date().toISOString();
          activity.lastModifiedBy = 'system';
          hasUpdates = true;
          
          // Créer une notification
          if (notificationType) {
            const statusLabel = newStatus === ActivityStatus.DONE ? 'terminée' : 'annulée';
            await this.addNotification({
              type: notificationType,
              activityId: activity.id,
              message: `L'activité "${activity.title}" a été automatiquement marquée comme ${statusLabel}`,
              createdBy: 'system'
            });
          }
        }
      }
    }
    
    // Sauvegarder si il y a eu des changements
    if (hasUpdates) {
      await this.saveToStorage(STORAGE_KEYS.ACTIVITIES, this.activities);
    }
  }

  // Initialiser les données depuis AsyncStorage
  private async initialize(): Promise<void> {
    try {
      const [storedUser, storedActivities, storedIdeas, storedNotifications] = await Promise.all([
        this.loadFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null),
        this.loadFromStorage<Activity[]>(STORAGE_KEYS.ACTIVITIES, this.activities),
        this.loadFromStorage<Idea[]>(STORAGE_KEYS.IDEAS, []),
        this.loadFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, [])
      ]);

      this.currentUser = storedUser;
      this.activities = storedActivities;
      this.ideas = storedIdeas;
      this.notifications = storedNotifications;
    } catch (error) {
      console.error('Erreur lors de l\'initialisation du store:', error);
    }
  }

  constructor() {
    this.initialize();
  }

  // Users
  async getUsers(): Promise<User[]> {
    return [...this.users];
  }

  async getCurrentUser(): Promise<User | null> {
    if (!this.currentUser) {
      this.currentUser = await this.loadFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
    }
    return this.currentUser;
  }

  async setCurrentUser(userId: string): Promise<User | null> {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      this.currentUser = user;
      await this.saveToStorage(STORAGE_KEYS.CURRENT_USER, user);
    }
    return user || null;
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }

  // Ideas
  async getIdeas(): Promise<Idea[]> {
    return [...this.ideas];
  }

  async addIdea(idea: Omit<Idea, 'id' | 'createdAt'>): Promise<Idea> {
    const newIdea: Idea = {
      ...idea,
      comment: idea.comment || '',
      modifiedAt: '',
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    this.ideas.push(newIdea);
    await this.saveToStorage(STORAGE_KEYS.IDEAS, this.ideas);
    return newIdea;
  }

  async updateIdea(id: string, updates: Partial<Omit<Idea, 'id' | 'createdAt' | 'createdBy'>>): Promise<Idea | null> {
    const index = this.ideas.findIndex(idea => idea.id === id);
    if (index === -1) return null;

    const updatedIdea = {
      ...this.ideas[index],
      ...updates,
      comment: updates.comment || this.ideas[index].comment || '',
      modifiedAt: new Date().toISOString()
    };

    this.ideas[index] = updatedIdea;
    await this.saveToStorage(STORAGE_KEYS.IDEAS, this.ideas);
    return updatedIdea;
  }

  async deleteIdea(id: string): Promise<boolean> {
    const index = this.ideas.findIndex(idea => idea.id === id);
    if (index === -1) return false;

    this.ideas.splice(index, 1);
    await this.saveToStorage(STORAGE_KEYS.IDEAS, this.ideas);
    return true;
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    return [...this.activities];
  }

  async getActivityById(id: string): Promise<Activity | undefined> {
    return this.activities.find(activity => activity.id === id);
  }

  async addActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
    const newActivity: Activity = {
      ...activity,
      comment: activity.comment || '',
      lastModifiedBy: activity.lastModifiedBy || '',
      modifiedAt: '',
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    this.activities.push(newActivity);
    await this.saveToStorage(STORAGE_KEYS.ACTIVITIES, this.activities);
    
    // Créer une notification pour l'autre utilisateur
    const creatorName = this.users.find(u => u.id === activity.createdBy)?.name || 'Quelqu\'un';
    await this.addNotification({
      type: NotificationType.ACTIVITY_ADDED,
      activityId: newActivity.id,
      message: `${creatorName} a proposé une nouvelle activité: ${newActivity.title}`,
      createdBy: activity.createdBy
    });
    
    return newActivity;
  }

  async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | null> {
    const index = this.activities.findIndex(activity => activity.id === id);
    if (index === -1) return null;

    // Automatiquement remettre le statut à PENDING lors d'une modification
    // sauf si on met explicitement ACCEPTED ou REJECTED
    const finalUpdates = {
      ...updates,
      comment: updates.comment || this.activities[index].comment || '',
      lastModifiedBy: updates.lastModifiedBy || this.currentUser?.id || '',
      modifiedAt: new Date().toISOString(),
      status: updates.status || ActivityStatus.PENDING
    };

    const updatedActivity = {
      ...this.activities[index],
      ...finalUpdates
    };

    this.activities[index] = updatedActivity;
    await this.saveToStorage(STORAGE_KEYS.ACTIVITIES, this.activities);

    // Créer une notification de modification
    await this.addNotification({
      type: NotificationType.ACTIVITY_MODIFIED,
      activityId: id,
      message: `Activité modifiée: ${updatedActivity.title}`,
      createdBy: this.currentUser?.id || 'unknown'
    });

    return updatedActivity;
  }

  async acceptActivity(id: string): Promise<Activity | null> {
    return this.updateActivity(id, { status: ActivityStatus.ACCEPTED });
  }

  async rejectActivity(id: string): Promise<Activity | null> {
    return this.updateActivity(id, { status: ActivityStatus.REJECTED });
  }

  async deleteActivity(id: string): Promise<boolean> {
    const index = this.activities.findIndex(activity => activity.id === id);
    if (index === -1) return false;

    this.activities.splice(index, 1);
    await this.saveToStorage(STORAGE_KEYS.ACTIVITIES, this.activities);
    return true;
  }

  async getUpcomingActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    const now = new Date();
    return this.activities
      .filter(activity => {
        const activityDate = new Date(activity.date);
        return activityDate >= now;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getPastActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    const now = new Date();
    return this.activities
      .filter(activity => {
        const activityDate = new Date(activity.date);
        return activityDate < now;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    // Filtrer les notifications pour exclure celles créées par l'utilisateur actuel
    const currentUserId = this.currentUser?.id;
    if (!currentUserId) return [];
    
    return [...this.notifications]
      .filter(notification => notification.createdBy !== currentUserId)
      .sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  async addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification> {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      read: false,
      createdAt: new Date().toISOString()
    };

    this.notifications.push(newNotification);
    await this.saveToStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const notification = this.notifications.find(n => n.id === id);
    if (!notification) return false;
    
    // Vérifier que l'utilisateur actuel n'est pas celui qui a créé la notification
    const currentUserId = this.currentUser?.id;
    if (!currentUserId || notification.createdBy === currentUserId) {
      return false;
    }

    notification.read = true;
    await this.saveToStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    return true;
  }

  async getUnreadNotificationsCount(): Promise<number> {
    // Compter uniquement les notifications non lues qui ne sont pas créées par l'utilisateur actuel
    const currentUserId = this.currentUser?.id;
    if (!currentUserId) return 0;
    
    return this.notifications.filter(n => 
      !n.read && n.createdBy !== currentUserId
    ).length;
  }

  // Statistics
  async getStatistics() {
    const allActivities = await this.getActivities();
    const pastActivities = await this.getPastActivities();
    
    const stats = {
      totalActivities: allActivities.length,
      pendingActivities: allActivities.filter(a => a.status === ActivityStatus.PENDING).length,
      acceptedActivities: allActivities.filter(a => a.status === ActivityStatus.ACCEPTED).length,
      rejectedActivities: allActivities.filter(a => a.status === ActivityStatus.REJECTED).length,
      doneActivities: allActivities.filter(a => a.status === ActivityStatus.DONE).length,
      cancelledActivities: allActivities.filter(a => a.status === ActivityStatus.CANCELLED).length,
      categoryStats: {} as Record<ActivityCategory, number>,
      monthlyStats: {} as Record<string, number>,
      statusStats: {
        pending: allActivities.filter(a => a.status === ActivityStatus.PENDING).length,
        accepted: allActivities.filter(a => a.status === ActivityStatus.ACCEPTED).length,
        rejected: allActivities.filter(a => a.status === ActivityStatus.REJECTED).length,
        done: allActivities.filter(a => a.status === ActivityStatus.DONE).length,
        cancelled: allActivities.filter(a => a.status === ActivityStatus.CANCELLED).length
      }
    };

    // Statistiques par catégorie
    Object.values(ActivityCategory).forEach(category => {
      stats.categoryStats[category] = allActivities.filter(a => a.category === category).length;
    });

    // Statistiques mensuelles
    allActivities.forEach(activity => {
      const month = activity.date.substring(0, 7); // YYYY-MM
      stats.monthlyStats[month] = (stats.monthlyStats[month] || 0) + 1;
    });

    return stats;
  }
}

export const localDataService = new LocalDataService();
