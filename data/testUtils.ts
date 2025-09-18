import { ActivityStatus } from './types';

// Fonction utilitaire pour créer une activité de test avec une date passée
export const createTestPastActivity = () => ({
  id: 'test-past-activity',
  title: 'Test Activité Passée',
  category: 'restaurant' as any,
  date: '2025-09-10', // Hier
  time: '19:00',
  comment: 'Test d\'une activité passée qui devrait devenir DONE',
  status: ActivityStatus.ACCEPTED,
  createdBy: 'charline',
  createdAt: new Date().toISOString()
});

// Fonction utilitaire pour créer une activité rejetée passée
export const createTestRejectedPastActivity = () => ({
  id: 'test-rejected-past-activity',
  title: 'Test Activité Rejetée Passée',
  category: 'cinema' as any,
  date: '2025-09-10', // Hier
  time: '14:00',
  comment: 'Test d\'une activité rejetée qui devrait devenir CANCELLED',
  status: ActivityStatus.REJECTED,
  createdBy: 'yoann',
  createdAt: new Date().toISOString()
});
