import { Group, User, Notification } from '../types';

// Clés de stockage
const KEYS = {
  USERS: 'planif_users_db',
  GROUPS: 'planif_groups',
  NOTIFS: 'planif_notifications',
  CURRENT_USER: 'planif_current_user'
};

// Helpers pour simuler un délai réseau (optionnel, pour l'effet "pro")
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const StorageService = {
  // Users
  getUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  },
  saveUsers: (users: User[]) => {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },
  saveCurrentUser: (user: User | null) => {
    if (user) localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(KEYS.CURRENT_USER);
  },

  // Groups
  getGroups: (): Group[] => {
    return JSON.parse(localStorage.getItem(KEYS.GROUPS) || '[]');
  },
  saveGroups: (groups: Group[]) => {
    localStorage.setItem(KEYS.GROUPS, JSON.stringify(groups));
  },

  // Notifications
  getNotifications: (): Notification[] => {
    return JSON.parse(localStorage.getItem(KEYS.NOTIFS) || '[]');
  },
  saveNotifications: (notifs: Notification[]) => {
    localStorage.setItem(KEYS.NOTIFS, JSON.stringify(notifs));
  }
};