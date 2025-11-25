export type SubscriptionTier = 'STANDARD' | 'PREMIUM';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  tier: SubscriptionTier;
  createdAt: number;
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
  type: 'INVITE' | 'VOTE' | 'COMMENT' | 'CONFIRMATION';
  message: string;
  read: boolean;
  timestamp: number;
  linkGroupId?: string;
  linkEventId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type ViewState = 'LANDING' | 'DASHBOARD' | 'GROUP_DETAILS' | 'EVENT_DETAILS' | 'PROFILE';

export interface AIEventSuggestion {
  title: string;
  description: string;
  locationIdea: string;
}