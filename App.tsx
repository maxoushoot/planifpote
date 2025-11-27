
import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Group, PlanEvent, User, ViewState, Comment, Notification, BudgetLevel, Task, Achievement } from './types';
import { StorageService } from './services/storage';
import { Button } from './components/Button';
import { AvailabilityGrid } from './components/AvailabilityGrid';
import { Modal } from './components/Modal';
import { ConfirmModal } from './components/ConfirmModal';
import { EventComments } from './components/EventComments';
import { TaskBoard } from './components/TaskBoard';
import { AuthForms } from './components/AuthForms';
import { PricingModal } from './components/PricingModal';
import { NotificationCenter } from './components/NotificationCenter';
import { ProfileModal } from './components/ProfileModal';
import { ToastContainer, useToast } from './components/Toast';
import { Input } from './components/Input';
import { 
  Calendar, Users, MapPin, Plus, ArrowLeft, LogOut, ChevronRight, X, 
  Hash, Copy, CheckCircle, Clock, CalendarCheck, Star, Bell, Download, Crown, 
  Settings, Trash2, UserMinus, AlertTriangle, Link, Banknote, PartyPopper,
  Share2, ArrowUpRight, Sparkles, MessageCircle, ArrowRight, Home, User as UserIcon, List, BellRing, WifiOff
} from 'lucide-react';

// --- CONSTANTS ---
const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'first_group', title: 'Social Butterfly', description: 'Rejoindre ou créer son premier groupe.', icon: '🦋', color: 'bg-blue-100', condition: (s) => s.groupsJoined >= 1 },
  { id: 'first_event', title: 'Organisateur Né', description: 'Créer son premier événement.', icon: '📅', color: 'bg-green-100', condition: (s) => s.eventsCreated >= 1 },
  { id: 'voter_bronze', title: 'Le Décideur', description: 'Voter 5 fois.', icon: '🗳️', color: 'bg-orange-100', condition: (s) => s.votesCast >= 5 },
  { id: 'voter_silver', title: 'Pilier du Groupe', description: 'Voter 20 fois.', icon: '🏅', color: 'bg-slate-200', condition: (s) => s.votesCast >= 20 },
  { id: 'chatty', title: 'Pipelette', description: 'Poster 5 commentaires.', icon: '💬', color: 'bg-pink-100', condition: (s) => s.commentsPosted >= 5 },
  { id: 'expert', title: 'Expert Planif', description: 'Créer 5 événements.', icon: '🎩', color: 'bg-purple-100', condition: (s) => s.eventsCreated >= 5 },
];

const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

const generateShortCode = () => Math.random().toString(36).substring(2, 7).toUpperCase();

interface ConfirmationState {
  title: string;
  message: string;
  onConfirm: () => void;
  isDangerous: boolean;
  confirmText?: string;
}

// --- Main App ---
const App: React.FC = () => {
  const { toasts, addToast, removeToast } = useToast();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [currentEvent, setCurrentEvent] = useState<PlanEvent | null>(null);
  const [view, setView] = useState<ViewState>('LANDING');
  const [groupTab, setGroupTab] = useState<'EVENTS' | 'MEMBERS' | 'SETTINGS'>('EVENTS');

  // UI States
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showJoinGroupModal, setShowJoinGroupModal] = useState(false);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  // App States (Offline/PWA)
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Easter Eggs & Fun
  const [showConfetti, setShowConfetti] = useState(false);
  const [konamiIndex, setKonamiIndex] = useState(0);
  const [isDiscoMode, setIsDiscoMode] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<{id: number, emoji: string, left: number}[]>([]);
  
  const [confirmState, setConfirmState] = useState<ConfirmationState | null>(null);

  // Forms Data
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupType, setNewGroupType] = useState('Friends');
  const [joinCode, setJoinCode] = useState('');
  
  // Event Form Data
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventLink, setNewEventLink] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventBudget, setNewEventBudget] = useState<BudgetLevel | ''>('');
  const [newEventDates, setNewEventDates] = useState<string[]>([]);
  const [dateInput, setDateInput] = useState('');
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadedUsers = StorageService.getUsers();
    const loadedGroups = StorageService.getGroups();
    const loadedNotifs = StorageService.getNotifications();
    const loadedCurrentUser = StorageService.getCurrentUser();

    setUsers(loadedUsers);
    setGroups(loadedGroups);
    setNotifications(loadedNotifs);
    
    if (loadedCurrentUser) {
      setCurrentUser(loadedCurrentUser);
      setView('DASHBOARD');
      requestNotificationPermission(); 
    }

    // Network Listeners
    const handleOnline = () => { setIsOnline(true); addToast('success', 'Connexion rétablie'); };
    const handleOffline = () => { setIsOnline(false); addToast('error', 'Mode hors-ligne activé'); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Install Prompt Listener
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => { if (groups.length > 0) StorageService.saveGroups(groups); }, [groups]);
  useEffect(() => { if (users.length > 0) StorageService.saveUsers(users); }, [users]);
  useEffect(() => { StorageService.saveNotifications(notifications); }, [notifications]);

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === KONAMI_CODE[konamiIndex]) {
        const nextIndex = konamiIndex + 1;
        setKonamiIndex(nextIndex);
        if (nextIndex === KONAMI_CODE.length) {
          activateDiscoMode();
          setKonamiIndex(0);
        }
      } else {
        setKonamiIndex(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [konamiIndex]);

  // --- Notification Logic ---
  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      try {
        await Notification.requestPermission();
      } catch (e: any) {
        console.log('Permission request failed', e);
      }
    }
  };

  const sendBrowserNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
      new Notification(title, { body, icon: '/favicon.ico' });
    }
  };

  const scheduleReminder = (eventTitle: string) => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          addToast('success', 'Rappel activé ! (Test dans 5s)');
          setTimeout(() => {
             new Notification(`Rappel : ${eventTitle}`, { body: "C'est l'heure de s'organiser !", icon: '/favicon.ico' });
          }, 5000);
        } else {
           addToast('error', 'Permissions refusées pour les rappels.');
        }
      });
    } else {
      addToast('success', 'Rappel activé ! (Test dans 5s)');
      setTimeout(() => {
         if (Notification.permission === 'granted') {
            new Notification(`Rappel : ${eventTitle}`, { body: "C'est l'heure de s'organiser !", icon: '/favicon.ico' });
         } else {
            addToast('info', `Rappel : ${eventTitle} - C'est l'heure !`);
         }
      }, 5000);
    }
  };

  const installApp = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      setInstallPrompt(null);
    });
  };

  const activateDiscoMode = () => {
    setIsDiscoMode(!isDiscoMode);
    addToast('info', isDiscoMode ? "Mode Disco désactivé 😢" : "🕺 MODE DISCO ACTIVÉ ! 💃");
    if (!isDiscoMode) triggerEmojiRain('🎵');
  };

  const triggerEmojiRain = (emoji: string) => {
    const newEmojis = Array.from({ length: 20 }).map((_, i) => ({
      id: Date.now() + i,
      emoji,
      left: Math.random() * 100
    }));
    setFloatingEmojis(prev => [...prev, ...newEmojis]);
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => e.id < Date.now()));
    }, 4000);
  };

  const handleLogin = (email: string, name: string) => {
    let user = users.find(u => u.email === email);
    
    if (!user) {
      user = { 
        id: uuidv4(), 
        email, 
        name, 
        tier: 'STANDARD', 
        createdAt: Date.now(),
        avatarEmoji: '🙂',
        avatarColor: 'bg-indigo-200',
        stats: { eventsCreated: 0, votesCast: 0, commentsPosted: 0, groupsJoined: 0 },
        unlockedAchievements: []
      };
      const newUsersDB = [...users, user];
      setUsers(newUsersDB);
      addToast('success', 'Compte créé avec succès !');
    } else {
      if (!user.stats) {
         user.stats = { eventsCreated: 0, votesCast: 0, commentsPosted: 0, groupsJoined: 0 };
         user.unlockedAchievements = [];
         user.avatarEmoji = '🙂';
         user.avatarColor = 'bg-slate-200';
      }
      addToast('success', `Ravi de vous revoir, ${name} !`);
    }

    setCurrentUser(user);
    StorageService.saveCurrentUser(user);
    setView('DASHBOARD');
    requestNotificationPermission();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    StorageService.saveCurrentUser(null);
    setView('LANDING');
    setCurrentGroup(null);
    setCurrentEvent(null);
    addToast('info', 'Vous avez été déconnecté.');
  };

  const handleUpgrade = () => {
    if (!currentUser) return;
    const updatedUser: User = { ...currentUser, tier: 'PREMIUM' };
    updateUserAndCheckAchievements(updatedUser);
    addToast('success', 'Félicitations ! Vous êtes maintenant membre Premium.');
    setShowPricingModal(false);
    triggerEmojiRain('👑');
  };

  const updateUserAndCheckAchievements = (user: User) => {
    const newUnlocked: string[] = [];
    ACHIEVEMENTS_LIST.forEach(ach => {
      if (!user.unlockedAchievements.includes(ach.id) && ach.condition(user.stats)) {
        newUnlocked.push(ach.id);
        addToast('achievement', ach.title);
        const notif: Notification = {
          id: uuidv4(),
          userId: user.id,
          type: 'ACHIEVEMENT',
          message: `Succès débloqué : ${ach.title} ${ach.icon}`,
          read: false,
          timestamp: Date.now()
        };
        setNotifications(prev => [notif, ...prev]);
        sendBrowserNotification("Nouveau Succès !", `Vous avez débloqué : ${ach.title}`);
      }
    });

    const finalUser = {
      ...user,
      unlockedAchievements: [...user.unlockedAchievements, ...newUnlocked]
    };

    setCurrentUser(finalUser);
    setUsers(prev => prev.map(u => u.id === finalUser.id ? finalUser : u));
    StorageService.saveCurrentUser(finalUser);
  };

  const openConfirmation = (config: ConfirmationState) => {
    setConfirmState(config);
  };

  const createGroup = () => {
    if (!currentUser) return;

    if (!newGroupName.trim()) {
      setFormErrors({...formErrors, groupName: 'Le nom du groupe est requis'});
      return;
    }

    const userGroups = groups.filter(g => g.ownerId === currentUser.id);
    if (currentUser.tier === 'STANDARD' && userGroups.length >= 3) {
      setShowCreateGroupModal(false);
      setShowPricingModal(true);
      return;
    }

    const newGroup: Group = {
      id: uuidv4(),
      inviteCode: generateShortCode(),
      name: newGroupName,
      description: `Groupe de type ${newGroupType}`,
      type: newGroupType as any,
      ownerId: currentUser.id,
      members: [currentUser],
      events: []
    };
    
    setGroups([...groups, newGroup]);
    
    const updatedUser = {
       ...currentUser,
       stats: { ...currentUser.stats, groupsJoined: currentUser.stats.groupsJoined + 1 }
    };
    updateUserAndCheckAchievements(updatedUser);

    setNewGroupName('');
    setFormErrors({});
    setShowCreateGroupModal(false);
    addToast('success', `Groupe "${newGroupName}" créé !`);
  };

  const joinGroup = () => {
    if (!currentUser) return;
    if (!joinCode.trim()) {
      setFormErrors({...formErrors, joinCode: 'Code requis'});
      return;
    }

    const group = groups.find(g => g.inviteCode === joinCode.toUpperCase());
    
    if (group) {
      if (group.members.some(m => m.id === currentUser.id)) {
        addToast('info', "Vous êtes déjà dans ce groupe !");
      } else {
        const updatedGroup = { ...group, members: [...group.members, currentUser] };
        setGroups(groups.map(g => g.id === group.id ? updatedGroup : g));
        
        const updatedUser = {
           ...currentUser,
           stats: { ...currentUser.stats, groupsJoined: currentUser.stats.groupsJoined + 1 }
        };
        updateUserAndCheckAchievements(updatedUser);

        setShowJoinGroupModal(false);
        setJoinCode('');
        setFormErrors({});
        
        addNotification(group.ownerId, 'INVITE', `${currentUser.name} a rejoint le groupe ${group.name}`);
        addToast('success', `Vous avez rejoint "${group.name}" !`);
        
        openGroup(updatedGroup);
      }
    } else {
      addToast('error', "Code d'invitation invalide.");
    }
  };

  const handleDeleteGroupClick = () => {
    if (!currentGroup) return;
    openConfirmation({
      title: "Supprimer le groupe ?",
      message: "Action irréversible. Tout l'historique sera perdu.",
      isDangerous: true,
      confirmText: "Supprimer",
      onConfirm: () => {
        setGroups(groups.filter(g => g.id !== currentGroup.id));
        setView('DASHBOARD');
        setCurrentGroup(null);
        addToast('info', 'Groupe supprimé.');
      }
    });
  };

  const handleRemoveMemberClick = (userId: string) => {
    if (!currentGroup || !currentUser) return;
    if (userId === currentUser.id) return;

    openConfirmation({
      title: "Retirer ce membre ?",
      message: "Voulez-vous vraiment retirer cette personne ?",
      isDangerous: true,
      confirmText: "Retirer",
      onConfirm: () => {
        const updatedGroup = {
          ...currentGroup,
          members: currentGroup.members.filter(m => m.id !== userId)
        };
        setGroups(groups.map(g => g.id === currentGroup.id ? updatedGroup : g));
        setCurrentGroup(updatedGroup);
        addToast('success', 'Membre retiré.');
      }
    });
  };

  const addNotification = (userId: string, type: Notification['type'], message: string) => {
    if (currentUser && userId === currentUser.id) return;

    const notif: Notification = {
      id: uuidv4(),
      userId,
      type,
      message,
      read: false,
      timestamp: Date.now()
    };
    setNotifications(prev => [notif, ...prev]);
    sendBrowserNotification("Planif'Potes", message);
  };

  const openGroup = (group: Group) => {
    setCurrentGroup(group);
    setView('GROUP_DETAILS');
    setGroupTab('EVENTS');
  };

  const openEvent = (event: PlanEvent) => {
    setCurrentEvent(event);
    setView('EVENT_DETAILS');
  };

  const addDateToNewEvent = () => {
    if (dateInput && !newEventDates.includes(dateInput)) {
      setNewEventDates([...newEventDates, dateInput].sort());
      setDateInput('');
      setFormErrors({...formErrors, dates: ''});
    }
  };

  const createEvent = () => {
    if (!currentGroup || !currentUser) return;

    const errors: Record<string, string> = {};
    if (!newEventTitle.trim()) errors.title = 'Titre requis';
    if (newEventDates.length === 0) errors.dates = 'Au moins une date requise';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    const newEvent: PlanEvent = {
      id: uuidv4(),
      groupId: currentGroup.id,
      title: newEventTitle,
      description: newEventDesc,
      location: newEventLocation,
      link: newEventLink,
      time: newEventTime,
      budget: newEventBudget as BudgetLevel || undefined,
      proposedDates: newEventDates,
      availabilities: [],
      comments: [],
      tasks: [], 
      createdAt: Date.now(),
      createdBy: currentUser.name,
      createdById: currentUser.id,
      status: 'VOTING'
    };

    const updatedGroup = {
      ...currentGroup,
      events: [newEvent, ...currentGroup.events]
    };

    const updatedGroups = groups.map(g => g.id === currentGroup.id ? updatedGroup : g);
    setGroups(updatedGroups);
    setCurrentGroup(updatedGroup);
    
    const updatedUser = {
       ...currentUser,
       stats: { ...currentUser.stats, eventsCreated: currentUser.stats.eventsCreated + 1 }
    };
    updateUserAndCheckAchievements(updatedUser);

    setShowCreateEventModal(false);
    
    currentGroup.members.forEach(m => {
      addNotification(m.id, 'VOTE', `${currentUser.name} a proposé "${newEventTitle}" dans ${currentGroup.name}`);
    });

    setNewEventTitle('');
    setNewEventDesc('');
    setNewEventLocation('');
    setNewEventLink('');
    setNewEventTime('');
    setNewEventBudget('');
    setNewEventDates([]);
    setFormErrors({});
    
    addToast('success', 'Événement créé !');
  };

  const handleCancelEventClick = () => {
    if (!currentEvent || !currentGroup || !currentUser) return;
    openConfirmation({
      title: "Annuler l'événement ?",
      message: "Les participants seront notifiés.",
      isDangerous: true,
      confirmText: "Annuler",
      onConfirm: () => {
        const updatedEvent: PlanEvent = { ...currentEvent, status: 'CANCELLED' };
        updateEventState(updatedEvent);
        addToast('info', 'Événement annulé.');
      }
    });
  };

  // Wrapped in useCallback for React.memo in children
  const handleVote = useCallback((dateStr: string, status: 'available' | 'maybe' | 'unavailable') => {
    if (!currentEvent || !currentUser || !currentGroup) return;

    const existingVoteIndex = currentEvent.availabilities.findIndex(
      a => a.userId === currentUser.id && a.dateStr === dateStr
    );

    let newAvailabilities = [...currentEvent.availabilities];

    if (existingVoteIndex >= 0) {
      newAvailabilities[existingVoteIndex] = {
        ...newAvailabilities[existingVoteIndex],
        status
      };
    } else {
      newAvailabilities.push({
        userId: currentUser.id,
        userName: currentUser.name,
        dateStr,
        status
      });
       const updatedUser = {
          ...currentUser,
          stats: { ...currentUser.stats, votesCast: currentUser.stats.votesCast + 1 }
       };
       updateUserAndCheckAchievements(updatedUser);
    }

    const updatedEvent = { ...currentEvent, availabilities: newAvailabilities };
    updateEventState(updatedEvent);
  }, [currentEvent, currentUser, currentGroup, groups]);

  const handleFinalizeDate = useCallback((dateStr: string) => {
    if (!currentEvent || !currentUser || !currentGroup) return;
    if (currentEvent.createdById !== currentUser.id) return;

    openConfirmation({
      title: "Confirmer cette date ?",
      message: `Cela clôturera les votes pour le ${new Date(dateStr).toLocaleDateString('fr-FR')}.`,
      isDangerous: false,
      confirmText: "Valider",
      onConfirm: () => {
        const updatedEvent: PlanEvent = {
          ...currentEvent,
          status: 'CONFIRMED',
          finalDate: dateStr
        };
        updateEventState(updatedEvent);
        setShowConfetti(true);

        const participants = new Set(currentEvent.availabilities.map(a => a.userId));
        participants.forEach(uid => {
          addNotification(uid, 'CONFIRMATION', `Validé ! "${currentEvent.title}" le ${new Date(dateStr).toLocaleDateString('fr-FR')}`);
        });
        addToast('success', 'Date confirmée !');
      }
    });
  }, [currentEvent, currentUser, currentGroup]);

  const handleAddComment = (text: string) => {
    if (!currentEvent || !currentUser) return;

    const lowerText = text.toLowerCase();
    if (lowerText.includes('pizza')) triggerEmojiRain('🍕');
    if (lowerText.includes('biere') || lowerText.includes('bière')) triggerEmojiRain('🍻');
    if (lowerText.includes('fete') || lowerText.includes('fête')) triggerEmojiRain('🎉');

    const newComment: Comment = {
      id: uuidv4(),
      userId: currentUser.id,
      userName: currentUser.name,
      text,
      timestamp: Date.now()
    };
    const updatedEvent = {
       ...currentEvent,
       comments: [...currentEvent.comments, newComment]
    };
    updateEventState(updatedEvent);
    
    const updatedUser = {
       ...currentUser,
       stats: { ...currentUser.stats, commentsPosted: currentUser.stats.commentsPosted + 1 }
    };
    updateUserAndCheckAchievements(updatedUser);
    
    if (currentUser.id !== currentEvent.createdById) {
       addNotification(currentEvent.createdById, 'COMMENT', `${currentUser.name} a commenté "${currentEvent.title}"`);
    }
  };

  const handleAddTask = (label: string, category: Task['category']) => {
    if (!currentEvent) return;
    const newTask: Task = { id: uuidv4(), label, category };
    const updatedEvent = { ...currentEvent, tasks: [...(currentEvent.tasks || []), newTask] };
    updateEventState(updatedEvent);
  };

  const handleAssignTask = (taskId: string) => {
    if (!currentEvent || !currentUser) return;
    const updatedEvent = {
      ...currentEvent,
      tasks: (currentEvent.tasks || []).map(t => 
        t.id === taskId ? { ...t, assignedToUserId: currentUser.id, assignedToUserName: currentUser.name } : t
      )
    };
    updateEventState(updatedEvent);
  };

  const handleUnassignTask = (taskId: string) => {
    if (!currentEvent) return;
    const updatedEvent = {
      ...currentEvent,
      tasks: (currentEvent.tasks || []).map(t => 
        t.id === taskId ? { ...t, assignedToUserId: undefined, assignedToUserName: undefined } : t
      )
    };
    updateEventState(updatedEvent);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!currentEvent) return;
    const updatedEvent = {
       ...currentEvent,
       tasks: (currentEvent.tasks || []).filter(t => t.id !== taskId)
    };
    updateEventState(updatedEvent);
  }

  const updateEventState = (updatedEvent: PlanEvent) => {
    if (!currentGroup) return;
    const updatedGroup = {
      ...currentGroup,
      events: currentGroup.events.map(e => e.id === updatedEvent.id ? updatedEvent : e)
    };
    setGroups(groups.map(g => g.id === currentGroup.id ? updatedGroup : g));
    setCurrentGroup(updatedGroup);
    setCurrentEvent(updatedEvent);
  };

  const downloadICS = () => {
    if (!currentEvent || !currentEvent.finalDate) return;
    const date = new Date(currentEvent.finalDate);
    const dateStr = date.toISOString().replace(/-|:|\.\d+/g, "").substring(0, 8); 
    const icsContent: string = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//PlanifPotes//FR\nBEGIN:VEVENT\nUID:${currentEvent.id}@planifpotes.app\nDTSTAMP:${new Date().toISOString().replace(/-|:|\.\d+/g, "")}\nDTSTART;VALUE=DATE:${dateStr}\nSUMMARY:${currentEvent.title}\nDESCRIPTION:${currentEvent.description}\nLOCATION:${currentEvent.location || ''}\nSTATUS:CONFIRMED\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${currentEvent.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Calendrier téléchargé.');
  };

  const shareGroup = async (group: Group) => {
    const text = `Rejoins "${group.name}" sur Planif'Potes ! Code : ${group.inviteCode}`;
    const url = window.location.href;
    const nav = window.navigator as any;
    if (nav.share) {
      try { 
        await nav.share({ title: `Rejoins ${group.name}`, text: text, url: url }); 
      } catch (error: any) { 
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.log('Share cancelled', errorMessage); 
      }
    } else {
      copyInviteCode(group.inviteCode);
    }
  };

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    addToast('success', 'Code copié !');
  };

  // --- Views Components ---

  const Header = () => {
    const myNotifs = currentUser ? notifications.filter(n => n.userId === currentUser.id) : [];
    const unreadCount = myNotifs.filter(n => !n.read).length;
    const isPremium = currentUser?.tier === 'PREMIUM';

    return (
      <header className={`backdrop-blur-md border-b sticky top-0 z-40 transition-all duration-300 
        ${isDiscoMode ? 'border-pink-500 bg-slate-900/90' : 
          isPremium ? 'bg-indigo-50/80 border-indigo-100' : 'bg-white/80 border-slate-200'}`}>
        <div className="max-w-3xl mx-auto px-4 h-14 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { if(currentUser) {setView('DASHBOARD'); setCurrentGroup(null); } }}>
            <div className={`text-white p-1.5 rounded-lg ${isDiscoMode ? 'animate-spin bg-gradient-to-r from-red-500 to-blue-500' : isPremium ? 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-md shadow-orange-200' : 'bg-gradient-to-br from-primary to-indigo-600'}`}>
               {isPremium ? <Crown className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            </div>
            <span className={`font-bold text-lg tracking-tight ${isDiscoMode ? 'text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-blue-500' : isPremium ? 'text-indigo-900' : 'text-slate-800'}`}>
               Planif'<span className={isPremium ? 'text-orange-500' : ''}>Potes</span>
            </span>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <button 
                  className={`p-2 rounded-full relative active:scale-95 transition-transform ${isPremium ? 'text-indigo-600 hover:bg-indigo-100' : 'text-slate-500 hover:bg-slate-100'}`}
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                   <Bell className="w-6 h-6" strokeWidth={1.5} />
                   {unreadCount > 0 && (
                     <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-white animate-pulse"></span>
                   )}
                </button>
                <NotificationCenter 
                  notifications={myNotifs}
                  isOpen={showNotifications}
                  onClose={() => setShowNotifications(false)}
                  onRead={() => {
                     const updatedNotifs = notifications.map(n => n.userId === currentUser.id ? {...n, read: true} : n);
                     setNotifications(updatedNotifs);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </header>
    );
  };

  const BottomNav = () => {
    if (!currentUser) return null;
    return (
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 pb-safe-bottom z-40 flex justify-around items-center h-16 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => { setView('DASHBOARD'); setCurrentGroup(null); }}
          className={`flex flex-col items-center gap-1 p-2 w-16 transition-colors ${view === 'DASHBOARD' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Home className="w-6 h-6" strokeWidth={view === 'DASHBOARD' ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Accueil</span>
        </button>
        
        {/* Floating Action Button placeholder in Nav layout */}
        <div className="w-16 relative -top-6">
           <button 
             onClick={() => view === 'GROUP_DETAILS' ? setShowCreateEventModal(true) : setShowCreateGroupModal(true)}
             className="absolute left-1/2 -translate-x-1/2 w-14 h-14 bg-gradient-to-b from-primary to-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-200 active:scale-90 transition-transform ring-4 ring-white"
           >
             <Plus className="w-7 h-7" />
           </button>
        </div>

        <button 
          onClick={() => setShowProfileModal(true)}
          className={`flex flex-col items-center gap-1 p-2 w-16 transition-colors ${showProfileModal ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${showProfileModal ? 'border-primary' : 'border-transparent'} ${currentUser.avatarColor || 'bg-slate-200'} text-slate-700`}>
             {currentUser.avatarEmoji || <UserIcon className="w-4 h-4" />}
          </div>
          <span className="text-[10px] font-medium">Profil</span>
        </button>
      </div>
    );
  };

  const Confetti = () => {
    if (!showConfetti) return null;
    return (
       <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
          {[...Array(30)].map((_, i) => (
             <div key={i} className="absolute animate-[fall_3s_ease-in-out_infinite]" 
                  style={{
                     left: `${Math.random() * 100}vw`, top: `-10vh`,
                     animationDelay: `${Math.random() * 2}s`,
                     backgroundColor: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'][Math.floor(Math.random() * 4)],
                     width: '10px', height: '10px', transform: `rotate(${Math.random() * 360}deg)`
                  }}
             ></div>
          ))}
          <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(720deg); } }`}</style>
       </div>
    );
  }

  const EmojiRain = () => {
    if (floatingEmojis.length === 0) return null;
    return (
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {floatingEmojis.map(item => (
           <div key={item.id} className="absolute text-4xl animate-[fall_4s_linear]" style={{ left: `${item.left}vw`, top: '-50px' }}>{item.emoji}</div>
        ))}
      </div>
    )
  }

  if (view === 'LANDING' || !currentUser) {
    return (
      <div className="h-full overflow-y-auto bg-slate-50 font-sans relative selection:bg-indigo-100">
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
           <div className="absolute top-[-10%] left-[-10%] w-[80vw] h-[80vw] bg-indigo-200/30 rounded-full blur-[80px]"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[80vw] h-[80vw] bg-pink-200/30 rounded-full blur-[80px]"></div>
        </div>

        <div className="relative z-10 min-h-full flex flex-col justify-center px-6 py-12">
           <div className="text-center mb-12 space-y-4">
              <div className="inline-flex bg-white p-3 rounded-2xl shadow-sm mb-4">
                 <Calendar className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                 Planif'<span className="text-primary">Potes</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-xs mx-auto">
                 L'app ultime pour s'organiser sans prise de tête.
              </p>
           </div>
           <AuthForms onLogin={handleLogin} />
           
           <div className="mt-12 grid grid-cols-3 gap-2 text-center text-xs text-slate-400 font-medium">
              <div className="flex flex-col items-center gap-1"><CheckCircle className="w-5 h-5 text-green-500"/>Gratuit</div>
              <div className="flex flex-col items-center gap-1"><Users className="w-5 h-5 text-blue-500"/>Collaboratif</div>
              <div className="flex flex-col items-center gap-1"><Star className="w-5 h-5 text-yellow-500"/>Fun</div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col font-sans transition-colors duration-500 ${isDiscoMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <Confetti />
      <EmojiRain />
      <Header />

      <main className="flex-1 overflow-y-auto custom-scrollbar pb-24 px-4 pt-4 max-w-3xl mx-auto w-full">
        
        {/* DASHBOARD VIEW */}
        {view === 'DASHBOARD' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Mes Groupes</h2>
               <Button variant="outline" size="sm" onClick={() => setShowJoinGroupModal(true)}>
                   <Hash className="w-4 h-4 mr-1" /> Rejoindre
               </Button>
            </div>

            <div className="space-y-4 pb-20">
              {groups.length === 0 ? (
                <div className="text-center py-16 px-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                  <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">C'est vide ici !</h3>
                  <p className="text-slate-500 text-sm mb-6">Créez un groupe pour commencer.</p>
                  <Button onClick={() => setShowCreateGroupModal(true)} className="shadow-lg shadow-indigo-100 w-full">
                     Créer un groupe
                  </Button>
                </div>
              ) : (
                groups.map(group => (
                  <div 
                    key={group.id} 
                    onClick={() => openGroup(group)}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 active:scale-[0.98] transition-transform relative overflow-hidden"
                  >
                    <div className="absolute right-0 top-0 p-4 opacity-[0.03]">
                      <Users className="w-24 h-24 rotate-12" />
                    </div>
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-2">
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wide">
                          {group.type === 'Friends' ? 'Amis' : group.type}
                        </span>
                        {group.events.some(e => e.status === 'VOTING') && (
                           <span className="flex h-2.5 w-2.5 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                            </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 mb-1 truncate pr-4">{group.name}</h3>
                      <p className="text-slate-500 text-xs mb-4 flex items-center gap-1">
                         <Users className="w-3 h-3"/> {group.members.length} membres
                      </p>
                      
                      <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                        <span>{group.events.filter(e => e.status !== 'CANCELLED').length} événements</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* GROUP DETAILS VIEW */}
        {view === 'GROUP_DETAILS' && currentGroup && (
          <div className="space-y-4 animate-in slide-in-from-right-8 duration-300 pb-20">
            
            {/* Context Header */}
            <div className="flex items-center justify-between mb-2">
               <button className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500" onClick={() => setView('DASHBOARD')}>
                  <ArrowLeft className="w-6 h-6" />
               </button>
               <h1 className="font-bold text-lg text-slate-800 truncate flex-1 text-center">{currentGroup.name}</h1>
               <button className="p-2 -mr-2 rounded-full hover:bg-slate-100 text-slate-500" onClick={() => shareGroup(currentGroup)}>
                  <Share2 className="w-5 h-5" />
               </button>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-white rounded-xl shadow-sm border border-slate-100 mb-4 sticky top-0 z-20">
               {['EVENTS', 'MEMBERS', 'SETTINGS'].map((tab) => (
                 <button
                   key={tab}
                   onClick={() => setGroupTab(tab as any)}
                   className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${groupTab === tab ? 'bg-indigo-50 text-primary shadow-sm' : 'text-slate-400'}`}
                 >
                   {tab === 'EVENTS' ? 'Événements' : tab === 'MEMBERS' ? 'Membres' : 'Infos'}
                 </button>
               ))}
            </div>

            {groupTab === 'MEMBERS' && (
              <div className="space-y-3">
                 <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                    <div>
                       <p className="text-xs text-slate-400 uppercase font-bold mb-1">Code d'invitation</p>
                       <p className="text-2xl font-mono font-bold text-slate-800 tracking-widest">{currentGroup.inviteCode}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => copyInviteCode(currentGroup.inviteCode)}>
                       <Copy className="w-4 h-4" />
                    </Button>
                 </div>
                 <div className="grid grid-cols-1 gap-3">
                    {currentGroup.members.map(member => (
                      <div key={member.id} className="flex items-center justify-between p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
                         <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base shadow-sm ${member.avatarColor || 'bg-slate-200'}`}>
                               {member.avatarEmoji || member.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 text-sm flex items-center gap-1">
                                 {member.name}
                                 {member.tier === 'PREMIUM' && <Crown className="w-3 h-3 text-orange-500 fill-current" />}
                                 {member.id === currentGroup.ownerId && <Crown className="w-3 h-3 text-yellow-500 fill-current" />}
                              </p>
                              <p className="text-[10px] text-slate-400">{member.email === currentUser?.email ? 'Vous' : 'Membre'}</p>
                            </div>
                         </div>
                         {currentUser.id === currentGroup.ownerId && member.id !== currentUser.id && (
                            <button onClick={() => handleRemoveMemberClick(member.id)} className="p-2 text-slate-300 hover:text-red-500">
                               <UserMinus className="w-4 h-4" />
                            </button>
                         )}
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {groupTab === 'SETTINGS' && (
               <div className="space-y-4">
                  {currentUser.id === currentGroup.ownerId ? (
                     <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
                        <h4 className="font-bold text-red-800 flex items-center gap-2 text-sm mb-2">
                           <AlertTriangle className="w-4 h-4" /> Zone de danger
                        </h4>
                        <p className="text-xs text-red-600/80 mb-4">Supprimer ce groupe effacera tout l'historique.</p>
                        <Button onClick={handleDeleteGroupClick} className="bg-red-600 hover:bg-red-700 text-white border-none w-full">
                           <Trash2 className="w-4 h-4 mr-2" /> Supprimer le groupe
                        </Button>
                     </div>
                  ) : (
                     <div className="text-center py-10 text-slate-400">
                        <Settings className="w-10 h-10 mx-auto mb-3 opacity-20" />
                        <p className="text-sm">Seul l'admin peut modifier le groupe.</p>
                     </div>
                  )}
               </div>
            )}

            {groupTab === 'EVENTS' && (
               <div className="space-y-4">
               {currentGroup.events.length === 0 ? (
                 <div className="text-center py-12 px-4">
                    <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                       <PartyPopper className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-slate-800 font-bold mb-2">Pas encore d'événement</h3>
                    <p className="text-slate-500 text-sm mb-6">Proposez une date pour un dîner, un ciné...</p>
                    <Button onClick={() => setShowCreateEventModal(true)} className="w-full">
                       <Plus className="w-4 h-4 mr-2" /> Créer un événement
                    </Button>
                 </div>
               ) : (
                 currentGroup.events.slice().sort((a,b) => b.createdAt - a.createdAt).map(event => (
                   <div 
                     key={event.id} 
                     onClick={() => openEvent(event)}
                     className={`p-4 rounded-2xl bg-white border shadow-sm transition-all active:scale-[0.98]
                       ${event.status === 'CANCELLED' ? 'border-slate-100 opacity-60 grayscale' : 'border-slate-100'}`}
                   >
                     <div className="flex justify-between items-start mb-2">
                       <div className="flex items-center gap-2">
                         {event.status === 'CONFIRMED' ? (
                           <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                             <CheckCircle className="w-3 h-3"/> Confirmé
                           </span>
                         ) : event.status === 'CANCELLED' ? (
                           <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                             <X className="w-3 h-3"/> Annulé
                           </span>
                         ) : (
                           <span className="bg-yellow-100 text-yellow-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                             <Clock className="w-3 h-3"/> Sondage
                           </span>
                         )}
                       </div>
                       <span className="text-[10px] text-slate-400">{new Date(event.createdAt).toLocaleDateString()}</span>
                     </div>
                     
                     <h4 className="font-bold text-lg text-slate-800 mb-1">{event.title}</h4>
                     
                     {event.status === 'CONFIRMED' && event.finalDate ? (
                        <div className="flex items-center gap-2 text-sm font-semibold text-green-700 mt-2 bg-green-50 p-2 rounded-lg">
                           <CalendarCheck className="w-4 h-4" />
                           {new Date(event.finalDate).toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'long'})}
                        </div>
                     ) : (
                       <div className="mt-3 flex items-center justify-between">
                          <div className="flex -space-x-2">
                            {Array.from(new Set(event.availabilities.map(a => a.userName))).slice(0, 3).map((name: string, i) => (
                               <div key={i} className="h-6 w-6 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                  {name.charAt(0)}
                               </div>
                            ))}
                          </div>
                          <span className="text-xs text-slate-400 font-medium">Voir détails &rarr;</span>
                       </div>
                     )}
                   </div>
                 ))
               )}
             </div>
            )}
          </div>
        )}

        {/* EVENT DETAILS VIEW */}
        {view === 'EVENT_DETAILS' && currentEvent && currentGroup && (
          <div className="space-y-6 animate-in slide-in-from-right-8 duration-300 pb-20">
             <div className="flex items-center justify-between">
                <button className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500" onClick={() => { setView('GROUP_DETAILS'); setCurrentEvent(null); }}>
                   <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex gap-2">
                   {/* REMINDER BUTTON */}
                   <button 
                      className="p-2 rounded-full bg-slate-50 text-indigo-600 hover:bg-indigo-50 transition-colors"
                      onClick={() => scheduleReminder(currentEvent.title)}
                      title="M'envoyer un rappel"
                   >
                      <BellRing className="w-5 h-5" />
                   </button>
                   
                   {currentEvent.createdById === currentUser.id && currentEvent.status !== 'CANCELLED' && (
                      <button className="p-2 rounded-full bg-red-50 text-red-500" onClick={handleCancelEventClick}>
                         <Trash2 className="w-5 h-5" />
                      </button>
                   )}
                   {currentEvent.status === 'CONFIRMED' && currentUser.tier === 'PREMIUM' && (
                      <button className="p-2 rounded-full bg-indigo-50 text-primary" onClick={downloadICS}>
                         <Download className="w-5 h-5" />
                      </button>
                   )}
                </div>
             </div>

             <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1.5 ${currentEvent.status === 'CONFIRMED' ? 'bg-green-500' : 'bg-primary'}`}></div>
                <h1 className="text-2xl font-extrabold text-slate-800 mb-2">{currentEvent.title}</h1>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">{currentEvent.description || "Aucune description"}</p>
                
                <div className="flex flex-wrap gap-2 text-xs">
                   {currentEvent.location && (
                      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentEvent.location)}`} target="_blank" className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
                         <MapPin className="w-3 h-3" /> {currentEvent.location}
                      </a>
                   )}
                   {currentEvent.link && (
                      <a href={currentEvent.link} target="_blank" className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-lg text-slate-700 font-medium truncate max-w-[150px]">
                         <Link className="w-3 h-3" /> Lien
                      </a>
                   )}
                </div>
             </div>

             {/* Sections (Vertical Stack for Mobile) */}
             <div className="space-y-6">
                <div>
                   <h3 className="font-bold text-slate-800 mb-3 px-1">Disponibilités</h3>
                   <AvailabilityGrid 
                     event={currentEvent} 
                     currentUser={currentUser} 
                     onVote={handleVote} 
                     isCreator={currentEvent.createdById === currentUser.id}
                     onFinalizeDate={handleFinalizeDate}
                   />
                </div>

                <div>
                   <h3 className="font-bold text-slate-800 mb-3 px-1">Logistique</h3>
                   <TaskBoard 
                     tasks={currentEvent.tasks || []} 
                     currentUser={currentUser}
                     onAddTask={handleAddTask}
                     onAssignTask={handleAssignTask}
                     onUnassignTask={handleUnassignTask}
                     onDeleteTask={handleDeleteTask}
                     isCreator={currentEvent.createdById === currentUser.id}
                   />
                </div>

                <div>
                   <h3 className="font-bold text-slate-800 mb-3 px-1">Discussion</h3>
                   <EventComments 
                     comments={currentEvent.comments} 
                     currentUser={currentUser}
                     onAddComment={handleAddComment}
                     onOpenPricing={() => setShowPricingModal(true)}
                   />
                </div>
             </div>
          </div>
        )}

      </main>

      {/* --- OFFLINE BANNER --- */}
      {!isOnline && (
         <div className="fixed bottom-20 left-4 right-4 bg-slate-800 text-white p-3 rounded-lg shadow-lg flex items-center justify-center gap-2 z-50 text-sm animate-in slide-in-from-bottom-5">
            <WifiOff className="w-4 h-4" />
            <span>Mode hors-ligne activé. Les modifications seront synchronisées.</span>
         </div>
      )}

      {/* --- BOTTOM NAV --- */}
      <BottomNav />

      {/* --- MODALS --- */}
      {currentUser && (
        <ProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          currentUser={currentUser}
          onUpdateUser={(updated) => {
             setCurrentUser(updated);
             StorageService.saveCurrentUser(updated);
             setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
          }}
          achievementsList={ACHIEVEMENTS_LIST}
          installApp={installPrompt ? installApp : undefined}
        />
      )}

      {confirmState && (
        <ConfirmModal 
          isOpen={true}
          onClose={() => setConfirmState(null)}
          onConfirm={confirmState.onConfirm}
          title={confirmState.title}
          message={confirmState.message}
          confirmText={confirmState.confirmText}
          isDangerous={confirmState.isDangerous}
        />
      )}

      {currentUser && (
        <PricingModal 
          isOpen={showPricingModal} 
          onClose={() => setShowPricingModal(false)} 
          currentUser={currentUser}
          onUpgrade={handleUpgrade}
        />
      )}

      <Modal 
        isOpen={showCreateGroupModal} 
        onClose={() => setShowCreateGroupModal(false)} 
        title="Nouveau Groupe"
      >
         <div className="space-y-5">
            <Input 
              label="Nom du groupe"
              placeholder="Ex: Les Sportifs du Dimanche"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              error={formErrors.groupName}
              autoFocus
            />
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 ml-1">Type de groupe</label>
              <div className="grid grid-cols-2 gap-3">
                {['Friends', 'Family', 'Work', 'Couple', 'Other'].map(type => (
                  <button
                    key={type}
                    className={`p-3 rounded-xl text-sm font-medium transition-all border
                      ${newGroupType === type 
                        ? 'border-primary bg-primary text-white shadow-md' 
                        : 'border-slate-200 bg-white text-slate-600 active:bg-slate-50'}`}
                    onClick={() => setNewGroupType(type)}
                  >
                    {type === 'Friends' ? 'Amis' : type === 'Family' ? 'Famille' : type === 'Work' ? 'Boulot' : type === 'Couple' ? 'Couple' : 'Autre'}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-2">
               <Button onClick={createGroup} className="w-full h-12 text-lg shadow-lg shadow-indigo-100">Créer le groupe</Button>
            </div>
         </div>
      </Modal>

      <Modal 
        isOpen={showJoinGroupModal} 
        onClose={() => setShowJoinGroupModal(false)} 
        title="Rejoindre"
      >
         <div className="space-y-5">
            <p className="text-sm text-slate-500 leading-relaxed bg-slate-50 p-4 rounded-xl">Demandez le code à l'administrateur du groupe pour participer.</p>
            <Input 
              label="Code d'invitation"
              icon={Hash}
              placeholder="CODE"
              maxLength={5}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="uppercase font-mono tracking-widest text-center text-xl"
              error={formErrors.joinCode}
            />
            <div className="pt-2">
               <Button onClick={joinGroup} className="w-full h-12 text-lg">Rejoindre</Button>
            </div>
         </div>
      </Modal>

      <Modal 
        isOpen={showCreateEventModal} 
        onClose={() => setShowCreateEventModal(false)} 
        title="Nouvel Événement"
      >
         <div className="space-y-5">
            <Input 
              label="Titre"
              placeholder="Ex: Soirée Burger"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              error={formErrors.title}
            />
            
            <div className="grid grid-cols-2 gap-4">
                 <Input 
                    label="Lieu"
                    icon={MapPin}
                    placeholder="Où ?"
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                 />
                 <Input 
                    label="Heure"
                    type="time"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                 />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 ml-1">Dates possibles</label>
              <div className={`bg-slate-50 p-4 rounded-2xl border ${formErrors.dates ? 'border-red-300' : 'border-slate-200'}`}>
                <div className="flex gap-2 mb-3">
                  <input 
                    type="date"
                    className="border border-slate-300 rounded-xl p-3 flex-1 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white h-12"
                    value={dateInput}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDateInput(e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={addDateToNewEvent} disabled={!dateInput} className="h-12 w-12 flex items-center justify-center p-0 rounded-xl">
                    <Plus className="w-6 h-6" />
                  </Button>
                </div>
                {formErrors.dates && <p className="text-xs text-red-500 mb-2">{formErrors.dates}</p>}
                
                <div className="flex flex-wrap gap-2">
                  {newEventDates.length === 0 && <span className="text-xs text-slate-400 italic py-1">Ajoutez au moins une date</span>}
                  {newEventDates.map(d => (
                    <span key={d} className="bg-white border border-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm">
                      {new Date(d).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'})}
                      <button onClick={() => setNewEventDates(newEventDates.filter(x => x !== d))} className="text-indigo-300 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Infos supp.</label>
                <textarea 
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none text-base"
                  rows={2}
                  placeholder="Description, liens..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                />
            </div>
            
            <div className="pt-2">
               <Button onClick={createEvent} className="w-full h-12 text-lg shadow-lg shadow-indigo-100">Lancer le vote</Button>
            </div>
         </div>
      </Modal>
    </div>
  );
};

export default App;
