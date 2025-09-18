import { DataServiceInterface } from './dataServiceInterface';
import { localDataService } from './store';
import { FirebaseDataService } from './firebaseService';

// Déterminer le mode de stockage à partir des variables d'environnement
const STORAGE_MODE = process.env.EXPO_PUBLIC_STORAGE_MODE || 'local';

class DataService implements DataServiceInterface {
  private service: DataServiceInterface;

  constructor() {
    if (STORAGE_MODE === 'firebase') {
      this.service = new FirebaseDataService();
      console.log('🔥 Using Firebase Firestore');
    } else {
      this.service = localDataService;
      console.log('💾 Using Local Storage');
    }
  }

  // Users
  async getUsers() {
    return this.service.getUsers();
  }

  async getCurrentUser() {
    return this.service.getCurrentUser();
  }

  async setCurrentUser(userId: string) {
    return this.service.setCurrentUser(userId);
  }

  async logout() {
    return this.service.logout();
  }

  // Ideas
  async getIdeas() {
    return this.service.getIdeas();
  }

  async addIdea(idea: Parameters<DataServiceInterface['addIdea']>[0]) {
    return this.service.addIdea(idea);
  }

  async updateIdea(id: string, updates: Parameters<DataServiceInterface['updateIdea']>[1]) {
    return this.service.updateIdea(id, updates);
  }

  async deleteIdea(id: string) {
    return this.service.deleteIdea(id);
  }

  // Activities
  async getActivities() {
    return this.service.getActivities();
  }

  async getActivityById(id: string) {
    return this.service.getActivityById(id);
  }

  async addActivity(activity: Parameters<DataServiceInterface['addActivity']>[0]) {
    return this.service.addActivity(activity);
  }

  async updateActivity(id: string, updates: Parameters<DataServiceInterface['updateActivity']>[1]) {
    return this.service.updateActivity(id, updates);
  }

  async acceptActivity(id: string) {
    return this.service.acceptActivity(id);
  }

  async rejectActivity(id: string) {
    return this.service.rejectActivity(id);
  }

  async deleteActivity(id: string) {
    return this.service.deleteActivity(id);
  }

  async getUpcomingActivities() {
    return this.service.getUpcomingActivities();
  }

  async getPastActivities() {
    return this.service.getPastActivities();
  }

  // Notifications
  async getNotifications() {
    return this.service.getNotifications();
  }

  async addNotification(notification: Parameters<DataServiceInterface['addNotification']>[0]) {
    return this.service.addNotification(notification);
  }

  async markNotificationAsRead(id: string) {
    return this.service.markNotificationAsRead(id);
  }

  async getUnreadNotificationsCount() {
    return this.service.getUnreadNotificationsCount();
  }

  // Statistics
  async getStatistics() {
    return this.service.getStatistics();
  }

  // Initialize Firebase users if using Firebase
  async initialize() {
    if (STORAGE_MODE === 'firebase' && this.service instanceof FirebaseDataService) {
      await this.service.initializeUsers();
    }
  }
}

export const dataStore = new DataService();
