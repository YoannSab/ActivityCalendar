import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Activity, ActivityCategory, ActivityStatus, Notification, NotificationType, User, Idea } from './types';

export class FirebaseDataService {
  private currentUser: User | null = null;
  private lastUpdateCheck: number = 0;
  private readonly UPDATE_INTERVAL = 30 * 1000; // 30 secondes en millisecondes pour le debug

  // Collections
  private usersCollection = collection(db, 'users');
  private activitiesCollection = collection(db, 'activities');
  private ideasCollection = collection(db, 'ideas');
  private notificationsCollection = collection(db, 'notifications');

  // Users
  async getUsers(): Promise<User[]> {
    const snapshot = await getDocs(this.usersCollection);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  }

  async getCurrentUser(): Promise<User | null> {
    return this.currentUser;
  }

  async setCurrentUser(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        this.currentUser = { id: userDoc.id, ...userDoc.data() } as User;
        return this.currentUser;
      }
      return null;
    } catch (error) {
      console.error('Error setting current user:', error);
      return null;
    }
  }

  async logout(): Promise<void> {
    this.currentUser = null;
  }

  // Méthode pour vérifier et mettre à jour les activités passées
  private async updatePastActivitiesStatus(): Promise<void> {
    // Ne pas exécuter la vérification trop souvent
    const now = Date.now();
    if (now - this.lastUpdateCheck < this.UPDATE_INTERVAL) {
      console.log('Skipping update check - too recent');
      return;
    }
    this.lastUpdateCheck = now;
    console.log('Starting updatePastActivitiesStatus check...');

    try {
      const currentDate = new Date();
      const today = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD format
      const currentTime = currentDate.getHours() * 60 + currentDate.getMinutes(); // Minutes depuis minuit
      
      // Récupérer toutes les activités
      const activitiesSnapshot = await getDocs(this.activitiesCollection);
      const batch = writeBatch(db);
      let hasUpdates = false;
      
      for (const activityDoc of activitiesSnapshot.docs) {
        const activity = { id: activityDoc.id, ...activityDoc.data() } as Activity;
        const activityDate = activity.date;
        const [hours, minutes] = activity.time.split(':').map(Number);
        const activityTime = hours * 60 + minutes;
        
        // Vérifier si l'activité est passée
        const isPast = activityDate < today || (activityDate === today && activityTime < currentTime);
        console.log(`Activity ${activity.title}: ${activityDate} ${activity.time} - isPast: ${isPast}, status: ${activity.status}, autoUpdated: ${activity.autoUpdated}`);
        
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
            const activityRef = doc(db, 'activities', activity.id);
            batch.update(activityRef, {
              status: newStatus,
              modifiedAt: Timestamp.now(),
              lastModifiedBy: 'system',
              autoUpdated: true // Marquer que cette activité a été mise à jour automatiquement
            });
            hasUpdates = true;
            
            // Créer une notification seulement si l'activité n'a pas déjà été mise à jour automatiquement
            if (notificationType && !activity.autoUpdated) {
              // Vérifier qu'il n'existe pas déjà une notification automatique pour cette activité
              const existingNotifications = await getDocs(
                query(
                  this.notificationsCollection,
                  where('activityId', '==', activity.id),
                  where('createdBy', '==', 'system'),
                  where('type', '==', notificationType)
                )
              );
              
              // Ne créer la notification que s'il n'en existe pas déjà une
              if (existingNotifications.empty) {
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
      }
      
      // Appliquer les mises à jour en batch
      if (hasUpdates) {
        await batch.commit();
      }
    } catch (error) {
      console.error('Error updating past activities status:', error);
    }
  }

  // Méthode publique pour forcer la vérification des activités passées
  async forceUpdatePastActivitiesStatus(): Promise<void> {
    this.lastUpdateCheck = 0; // Reset le cache
    await this.updatePastActivitiesStatus();
  }

  // Initialize default users if they don't exist
  async initializeUsers(): Promise<void> {
    const users = await this.getUsers();
    if (users.length === 0) {
      await addDoc(this.usersCollection, { name: 'Charline' });
      await addDoc(this.usersCollection, { name: 'Yoann' });
    }
  }

  // Ideas
  async getIdeas(): Promise<Idea[]> {
    const q = query(this.ideasCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      modifiedAt: doc.data().modifiedAt?.toDate?.()?.toISOString() || doc.data().modifiedAt
    } as Idea));
  }

  async addIdea(idea: Omit<Idea, 'id' | 'createdAt'>): Promise<Idea> {
    const newIdea = {
      ...idea,
      comment: idea.comment || '',
      createdAt: Timestamp.now()
    };
    
    const docRef = await addDoc(this.ideasCollection, newIdea);
    
    // Créer une notification pour l'autre utilisateur
    const users = await this.getUsers();
    const creatorName = users.find(u => u.id === idea.createdBy)?.name || 'Quelqu\'un';
    await this.addNotification({
      type: NotificationType.IDEA_ADDED,
      activityId: docRef.id, // On utilise le même champ pour les idées
      message: `${creatorName} a ajouté une nouvelle idée: ${idea.title}`,
      createdBy: idea.createdBy
    });
    
    return {
      id: docRef.id,
      ...idea,
      comment: idea.comment || '',
      modifiedAt: '',
      createdAt: new Date().toISOString()
    };
  }

  async updateIdea(id: string, updates: Partial<Omit<Idea, 'id' | 'createdAt' | 'createdBy'>>): Promise<Idea | null> {
    try {
      const ideaRef = doc(db, 'ideas', id);
      
      // Récupérer l'idée actuelle pour les notifications
      const currentIdeaDoc = await getDoc(ideaRef);
      if (!currentIdeaDoc.exists()) return null;
      
      const currentIdea = { id: currentIdeaDoc.id, ...currentIdeaDoc.data() } as Idea;
      
      const updateData = {
        ...updates,
        comment: updates.comment || '',
        modifiedAt: Timestamp.now()
      };
      
      await updateDoc(ideaRef, updateData);
      
      // Créer une notification de modification
      await this.addNotification({
        type: NotificationType.IDEA_MODIFIED,
        activityId: id, // On utilise le même champ pour les idées
        message: `Idée modifiée: ${currentIdea.title}`,
        createdBy: this.currentUser?.id || 'unknown'
      });
      
      const updatedDoc = await getDoc(ideaRef);
      if (updatedDoc.exists()) {
        return {
          id: updatedDoc.id,
          ...updatedDoc.data(),
          createdAt: updatedDoc.data().createdAt?.toDate?.()?.toISOString() || updatedDoc.data().createdAt,
          modifiedAt: updatedDoc.data().modifiedAt?.toDate?.()?.toISOString() || updatedDoc.data().modifiedAt
        } as Idea;
      }
      return null;
    } catch (error) {
      console.error('Error updating idea:', error);
      return null;
    }
  }

  async deleteIdea(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(db, 'ideas', id));
      return true;
    } catch (error) {
      console.error('Error deleting idea:', error);
      return false;
    }
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    const q = query(this.activitiesCollection, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      modifiedAt: doc.data().modifiedAt?.toDate?.()?.toISOString() || doc.data().modifiedAt
    } as Activity));
  }

  async getActivityById(id: string): Promise<Activity | undefined> {
    try {
      const activityDoc = await getDoc(doc(db, 'activities', id));
      if (activityDoc.exists()) {
        return {
          id: activityDoc.id,
          ...activityDoc.data(),
          createdAt: activityDoc.data().createdAt?.toDate?.()?.toISOString() || activityDoc.data().createdAt,
          modifiedAt: activityDoc.data().modifiedAt?.toDate?.()?.toISOString() || activityDoc.data().modifiedAt
        } as Activity;
      }
      return undefined;
    } catch (error) {
      console.error('Error getting activity:', error);
      return undefined;
    }
  }

  async addActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
    const newActivity = {
      ...activity,
      comment: activity.comment || '',
      lastModifiedBy: activity.lastModifiedBy || '',
      modifiedAt: activity.modifiedAt || '',
      createdAt: Timestamp.now()
    };
    
    const docRef = await addDoc(this.activitiesCollection, newActivity);
    
    // Créer une notification pour l'autre utilisateur
    const users = await this.getUsers();
    const creatorName = users.find(u => u.id === activity.createdBy)?.name || 'Quelqu\'un';
    await this.addNotification({
      type: NotificationType.ACTIVITY_ADDED,
      activityId: docRef.id,
      message: `${creatorName} a proposé une nouvelle activité: ${activity.title}`,
      createdBy: activity.createdBy
    });
    
    return {
      id: docRef.id,
      ...activity,
      comment: activity.comment || '',
      lastModifiedBy: activity.lastModifiedBy || '',
      modifiedAt: '',
      createdAt: new Date().toISOString()
    };
  }

  async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | null> {
    try {
      const activityRef = doc(db, 'activities', id);
      
      // Récupérer l'activité actuelle pour les notifications
      const currentActivity = await this.getActivityById(id);
      if (!currentActivity) return null;

      const updateData = {
        ...updates,
        comment: updates.comment || '',
        lastModifiedBy: updates.lastModifiedBy || '',
        modifiedAt: Timestamp.now(),
        // Automatiquement remettre le statut à PENDING lors d'une modification
        // sauf si on met explicitement ACCEPTED ou REJECTED
        status: updates.status || ActivityStatus.PENDING
      };
      
      await updateDoc(activityRef, updateData);
      
      // Créer une notification de modification
      let notificationType = NotificationType.ACTIVITY_MODIFIED;
      let notificationMessage = `Activité modifiée: ${currentActivity.title}`;

      // Messages spécialisés selon le type de modification
      if (updates.status === ActivityStatus.ACCEPTED) {
        notificationType = NotificationType.ACTIVITY_ACCEPTED;
        notificationMessage = `Activité acceptée: ${currentActivity.title}`;
      } else if (updates.status === ActivityStatus.REJECTED) {
        notificationType = NotificationType.ACTIVITY_REJECTED;
        notificationMessage = `Activité rejetée: ${currentActivity.title}`;
      }

      await this.addNotification({
        type: notificationType,
        activityId: id,
        message: notificationMessage,
        createdBy: this.currentUser?.id || 'unknown'
      });
      
      const updatedDoc = await getDoc(activityRef);
      if (updatedDoc.exists()) {
        return {
          id: updatedDoc.id,
          ...updatedDoc.data(),
          createdAt: updatedDoc.data().createdAt?.toDate?.()?.toISOString() || updatedDoc.data().createdAt,
          modifiedAt: updatedDoc.data().modifiedAt?.toDate?.()?.toISOString() || updatedDoc.data().modifiedAt
        } as Activity;
      }
      return null;
    } catch (error) {
      console.error('Error updating activity:', error);
      return null;
    }
  }

  async acceptActivity(id: string): Promise<Activity | null> {
    return this.updateActivity(id, { status: ActivityStatus.ACCEPTED });
  }

  async rejectActivity(id: string): Promise<Activity | null> {
    return this.updateActivity(id, { status: ActivityStatus.REJECTED });
  }

  async deleteActivity(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(db, 'activities', id));
      return true;
    } catch (error) {
      console.error('Error deleting activity:', error);
      return false;
    }
  }

  async getUpcomingActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    const now = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const q = query(
      this.activitiesCollection, 
      where('date', '>=', now),
      orderBy('date', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      modifiedAt: doc.data().modifiedAt?.toDate?.()?.toISOString() || doc.data().modifiedAt
    } as Activity));
  }

  async getPastActivities(): Promise<Activity[]> {
    await this.updatePastActivitiesStatus();
    const now = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const q = query(
      this.activitiesCollection, 
      where('date', '<', now),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      modifiedAt: doc.data().modifiedAt?.toDate?.()?.toISOString() || doc.data().modifiedAt
    } as Activity));
  }

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    // Récupérer toutes les notifications et filtrer côté client pour éviter l'index composite
    const currentUserId = this.currentUser?.id;
    if (!currentUserId) return [];
    
    const q = query(this.notificationsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const allNotifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt
    } as Notification));
    
    // Filtrer les notifications pour exclure celles créées par l'utilisateur actuel
    return allNotifications.filter(notification => notification.createdBy !== currentUserId);
  }

  async addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification> {
    const newNotification = {
      ...notification,
      read: false,
      createdAt: Timestamp.now()
    };

    const docRef = await addDoc(this.notificationsCollection, newNotification);
    return {
      id: docRef.id,
      ...notification,
      read: false,
      createdAt: new Date().toISOString()
    };
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    try {
      const notificationRef = doc(db, 'notifications', id);
      const notificationDoc = await getDoc(notificationRef);
      
      if (!notificationDoc.exists()) return false;
      
      const notification = notificationDoc.data() as Notification;
      
      // Vérifier que l'utilisateur actuel n'est pas celui qui a créé la notification
      const currentUserId = this.currentUser?.id;
      if (!currentUserId || notification.createdBy === currentUserId) {
        return false;
      }
      
      await updateDoc(notificationRef, { read: true });
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }

  async getUnreadNotificationsCount(): Promise<number> {
    // Récupérer toutes les notifications non lues et filtrer côté client
    const currentUserId = this.currentUser?.id;
    if (!currentUserId) return 0;
    
    const q = query(this.notificationsCollection, where('read', '==', false));
    const snapshot = await getDocs(q);
    const unreadNotifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Notification));
    
    // Filtrer pour exclure les notifications créées par l'utilisateur actuel
    return unreadNotifications.filter(n => n.createdBy !== currentUserId).length;
  }

  // Statistics
  async getStatistics() {
    const allActivities = await this.getActivities();
    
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
