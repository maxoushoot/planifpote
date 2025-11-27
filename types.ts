
export type SubscriptionTier = 'STANDARD' | 'PREMIUM';

export interface UserStats {
  eventsCreated: number;
  votesCast: number;
  commentsPosted: number;
  groupsJoined: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // Emoji
  color: string; // Tailwind color class
  condition: (stats: UserStats) => boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarEmoji?: string; // Nouvel avatar
  avatarColor?: string; // Couleur de fond de l'avatar
  bio?: string; // Description
  tier: SubscriptionTier;
  createdAt: number;
  stats: UserStats; // Statistiques pour la gamification
  unlockedAchievements: string[]; // IDs des succès débloqués
}

export interface Availability {
  userId: string;
  userName: string;
  dateStr: string; // ISO date string YYYY-MM-DD
  status: 'available' | 'maybe' | 'unavailable';
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
}

export interface Task {
  id: string;
  label: string;
  assignedToUserId?: string; // Si null, la tâche est libre
  assignedToUserName?: string;
  category: 'FOOD' | 'DRINK' | 'TRANSPORT' | 'OTHER';
}

export type BudgetLevel = 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface PlanEvent {
  id: string;
  groupId: string;
  title: string;
  description: string;
  location?: string;
  link?: string; // Lien externe (menu, réservation)
  time?: string; // Heure de l'événement
  budget?: BudgetLevel; // Niveau de budget
  proposedDates: string[];
  availabilities: Availability[];
  comments: Comment[];
  tasks: Task[]; // Nouveau champ pour la logistique
  createdAt: number;
  createdBy: string; // User Name
  createdById: string; // User ID
  status: 'VOTING' | 'CONFIRMED' | 'CANCELLED';
  finalDate?: string;
}

export interface Group {
  id: string;
  inviteCode: string;
  name: string;
  description: string;
  type: 'Friends' | 'Family' | 'Work' | 'Couple' | 'Other';
  ownerId: string;
  members: User[];
  events: PlanEvent[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'INVITE' | 'VOTE' | 'COMMENT' | 'CONFIRMATION' | 'ACHIEVEMENT';
  message: string;
  read: boolean;
  timestamp: number;
  linkGroupId?: string;
  linkEventId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'achievement';
  message: string;
}

export type ViewState = 'LANDING' | 'DASHBOARD' | 'GROUP_DETAILS' | 'EVENT_DETAILS' | 'PROFILE';

export interface AIEventSuggestion {
  title: string;
  description: string;
  locationIdea: string;
}
