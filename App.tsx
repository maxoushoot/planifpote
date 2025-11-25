import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Group, PlanEvent, User, ViewState, AIEventSuggestion, Comment, Notification, BudgetLevel } from './types';
import { StorageService } from './services/storage';
import { Button } from './components/Button';
import { AvailabilityGrid } from './components/AvailabilityGrid';
import { AICreator } from './components/AICreator';
import { Modal } from './components/Modal';
import { ConfirmModal } from './components/ConfirmModal';
import { EventComments } from './components/EventComments';
import { AuthForms } from './components/AuthForms';
import { PricingModal } from './components/PricingModal';
import { NotificationCenter } from './components/NotificationCenter';
import { ToastContainer, useToast } from './components/Toast';
import { Input } from './components/Input';
import { 
  Calendar, Users, MapPin, Plus, ArrowLeft, LogOut, ChevronRight, X, 
  Hash, Copy, CheckCircle, Clock, CalendarCheck, Star, Bell, Download, Crown, 
  Settings, Trash2, UserMinus, AlertTriangle, Link, Banknote
} from 'lucide-react';

// --- ID Helper ---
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
  // --- Hooks ---
  const { toasts, addToast, removeToast } = useToast();

  // --- State ---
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
  
  // Confirmation Modal State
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
  
  // Validation Errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // --- Effects ---
  useEffect(() => {
    // Load data from Storage Service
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
    }
  }, []);

  useEffect(() => {
    if (groups.length > 0) StorageService.saveGroups(groups);
  }, [groups]);

  useEffect(() => {
    if (users.length > 0) StorageService.saveUsers(users);
  }, [users]);

  useEffect(() => {
     StorageService.saveNotifications(notifications);
  }, [notifications]);

  // --- Logic Helpers ---

  const handleLogin = (email: string, name: string) => {
    let user = users.find(u => u.email === email);
    
    if (!user) {
      user = { 
        id: uuidv4(), 
        email, 
        name, 
        tier: 'STANDARD', 
        createdAt: Date.now() 
      };
      const newUsersDB = [...users, user];
      setUsers(newUsersDB);
      addToast('success', 'Compte créé avec succès !');
    } else {
      addToast('success', `Ravi de vous revoir, ${name} !`);
    }

    setCurrentUser(user);
    StorageService.saveCurrentUser(user);
    setView('DASHBOARD');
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
    setCurrentUser(updatedUser);
    StorageService.saveCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    addToast('success', 'Félicitations ! Vous êtes maintenant membre Premium.');
  };

  const openConfirmation = (config: ConfirmationState) => {
    setConfirmState(config);
  };

  // --- Core Features ---

  const createGroup = () => {
    if (!currentUser) return;

    // Validation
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
    setNewGroupName('');
    setFormErrors({});
    setShowCreateGroupModal(false);
    addToast('success', `Le groupe "${newGroupName}" a été créé !`);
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
      message: "Cette action est irréversible. Tout l'historique et les événements seront perdus.",
      isDangerous: true,
      confirmText: "Supprimer définitivement",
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
    if (userId === currentUser.id) {
       addToast('error', "Vous ne pouvez pas vous exclure. Quittez le groupe si nécessaire.");
       return;
    }

    openConfirmation({
      title: "Retirer ce membre ?",
      message: "Voulez-vous vraiment retirer cette personne du groupe ?",
      isDangerous: true,
      confirmText: "Retirer",
      onConfirm: () => {
        const updatedGroup = {
          ...currentGroup,
          members: currentGroup.members.filter(m => m.id !== userId)
        };
        setGroups(groups.map(g => g.id === currentGroup.id ? updatedGroup : g));
        setCurrentGroup(updatedGroup);
        addToast('success', 'Membre retiré du groupe.');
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

    // Validation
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
    setShowCreateEventModal(false);
    
    currentGroup.members.forEach(m => {
      addNotification(m.id, 'VOTE', `${currentUser.name} a proposé "${newEventTitle}" dans ${currentGroup.name}`);
    });

    // Reset Form
    setNewEventTitle('');
    setNewEventDesc('');
    setNewEventLocation('');
    setNewEventLink('');
    setNewEventTime('');
    setNewEventBudget('');
    setNewEventDates([]);
    setFormErrors({});
    
    addToast('success', 'Événement créé avec succès !');
  };

  const handleCancelEventClick = () => {
    if (!currentEvent || !currentGroup || !currentUser) return;
    openConfirmation({
      title: "Annuler l'événement ?",
      message: "Les participants seront notifiés de l'annulation.",
      isDangerous: true,
      confirmText: "Annuler l'événement",
      onConfirm: () => {
        const updatedEvent: PlanEvent = { ...currentEvent, status: 'CANCELLED' };
        updateEventState(updatedEvent);
        addToast('info', 'Événement annulé.');
      }
    });
  };

  const handleAISelection = (suggestion: AIEventSuggestion) => {
    setNewEventTitle(suggestion.title);
    setNewEventDesc(suggestion.description);
    setNewEventLocation(suggestion.locationIdea);
    setFormErrors({});
  };

  const handleVote = (dateStr: string, status: 'available' | 'maybe' | 'unavailable') => {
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
    }

    const updatedEvent = { ...currentEvent, availabilities: newAvailabilities };
    updateEventState(updatedEvent);
  };

  const handleFinalizeDate = (dateStr: string) => {
    if (!currentEvent || !currentUser || !currentGroup) return;
    if (currentEvent.createdById !== currentUser.id) return;

    openConfirmation({
      title: "Confirmer cette date ?",
      message: `Cela clôturera les votes et fixera l'événement au ${new Date(dateStr).toLocaleDateString('fr-FR')}.`,
      isDangerous: false,
      confirmText: "Valider la date",
      onConfirm: () => {
        const updatedEvent: PlanEvent = {
          ...currentEvent,
          status: 'CONFIRMED',
          finalDate: dateStr
        };
        updateEventState(updatedEvent);

        const participants = new Set(currentEvent.availabilities.map(a => a.userId));
        participants.forEach(uid => {
          addNotification(uid, 'CONFIRMATION', `C'est validé ! "${currentEvent.title}" aura lieu le ${new Date(dateStr).toLocaleDateString('fr-FR')}`);
        });
        addToast('success', 'Date confirmée !');
      }
    });
  };

  const handleAddComment = (text: string) => {
    if (!currentEvent || !currentUser) return;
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
    
    if (currentUser.id !== currentEvent.createdById) {
       addNotification(currentEvent.createdById, 'COMMENT', `${currentUser.name} a commenté "${currentEvent.title}"`);
    }
  };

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
    
    const icsContent: string = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//PlanifPotes//FR
BEGIN:VEVENT
UID:${currentEvent.id}@planifpotes.app
DTSTAMP:${new Date().toISOString().replace(/-|:|\.\d+/g, "")}
DTSTART;VALUE=DATE:${dateStr}
SUMMARY:${currentEvent.title}
DESCRIPTION:${currentEvent.description}
LOCATION:${currentEvent.location || ''}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${currentEvent.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Calendrier téléchargé.');
  };

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    addToast('success', 'Code copié dans le presse-papier !');
  };

  // --- Views ---

  const Header = () => {
    const myNotifs = currentUser ? notifications.filter(n => n.userId === currentUser.id) : [];
    const unreadCount = myNotifs.filter(n => !n.read).length;

    return (
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => { if(currentUser) {setView('DASHBOARD'); setCurrentGroup(null); } }}>
            <div className="bg-gradient-to-br from-primary to-indigo-600 text-white p-2 rounded-lg group-hover:shadow-lg transition-all duration-300">
               <Calendar className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-slate-800 tracking-tight">Planif'Potes</span>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-3 sm:gap-6">
              <div className="relative">
                <button 
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors relative"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                   <Bell className="w-5 h-5" />
                   {unreadCount > 0 && (
                     <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white animate-pulse"></span>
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

              <div className="flex items-center gap-3">
                 <div className="hidden md:flex flex-col items-end">
                    <span className="text-sm font-bold text-slate-700">{currentUser.name}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                      {currentUser.tier === 'PREMIUM' && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                      {currentUser.tier}
                    </span>
                 </div>
                 <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shadow-md border-2 border-white cursor-pointer hover:scale-105 transition-transform
                    ${currentUser.tier === 'PREMIUM' ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}
                    onClick={() => setShowPricingModal(true)}
                 >
                    {currentUser.tier === 'PREMIUM' ? <Crown className="w-4 h-4"/> : currentUser.name.charAt(0).toUpperCase()}
                 </div>
                 <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors bg-slate-100 hover:bg-red-50 p-2 rounded-full" title="Se déconnecter">
                    <LogOut className="w-4 h-4" />
                 </button>
              </div>
            </div>
          )}
        </div>
      </header>
    );
  };

  if (view === 'LANDING' || !currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans relative overflow-hidden">
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        {/* Background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-pink-200/40 rounded-full blur-[100px] pointer-events-none"></div>

        <Header />
        <div className="max-w-6xl mx-auto px-4 py-12 lg:py-20 flex flex-col md:flex-row items-center gap-12 relative z-10">
           <div className="flex-1 space-y-8 animate-in slide-in-from-left-4 duration-700">
              <span className="inline-block bg-indigo-100 text-primary px-4 py-1.5 rounded-full font-bold text-xs tracking-wide shadow-sm">
                 NOUVEAU : L'INTELLIGENCE ARTIFICIELLE
              </span>
              <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight">
                 Organisez vos événements <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500">sans effort</span>.
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed max-w-lg">
                 Créez un groupe, proposez des activités, et laissez vos potes voter. 
                 Planif'Potes synchronise tout le monde en un clin d'œil.
              </p>
              <div className="flex flex-wrap gap-4 text-sm font-bold text-slate-500">
                 <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-slate-100">
                    <CheckCircle className="w-5 h-5 text-green-500" /> Gratuit
                 </div>
                 <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-slate-100">
                    <CheckCircle className="w-5 h-5 text-green-500" /> Illimité
                 </div>
              </div>
           </div>

           <div className="flex-1 w-full max-w-md">
              <AuthForms onLogin={handleLogin} />
           </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm py-16 border-t border-slate-200">
           <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
              <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all">
                 <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                    <Calendar className="w-6 h-6 text-primary" />
                 </div>
                 <h3 className="font-bold text-lg mb-2 text-slate-800">Sondages Intelligents</h3>
                 <p className="text-slate-500 text-sm">Visibilité claire sur les dispos de chacun. Trouvez la date parfaite en un coup d'œil.</p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all">
                 <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center mb-4">
                    <Users className="w-6 h-6 text-secondary" />
                 </div>
                 <h3 className="font-bold text-lg mb-2 text-slate-800">Groupes Dédiés</h3>
                 <p className="text-slate-500 text-sm">Créez des espaces pour votre famille, vos collègues ou votre club de sport.</p>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all">
                 <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center mb-4">
                    <Crown className="w-6 h-6 text-yellow-500" />
                 </div>
                 <h3 className="font-bold text-lg mb-2 text-slate-800">Fonctions Premium</h3>
                 <p className="text-slate-500 text-sm">Exportez vers votre agenda, utilisez l'IA pour trouver des idées de sorties.</p>
              </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* DASHBOARD VIEW */}
        {view === 'DASHBOARD' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            
            {currentUser.tier === 'STANDARD' && (
               <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-xl p-4 md:p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl shadow-indigo-200/50">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                        <Crown className="w-8 h-8 text-yellow-400" />
                     </div>
                     <div>
                        <h3 className="font-bold text-lg">Passez Premium</h3>
                        <p className="text-indigo-200 text-sm">Créez plus de groupes et débloquez l'IA.</p>
                     </div>
                  </div>
                  <Button onClick={() => setShowPricingModal(true)} className="bg-white text-indigo-900 hover:bg-indigo-50 border-0 shadow-lg">
                     Voir les offres
                  </Button>
               </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Tableau de bord</h2>
                <p className="text-slate-500 mt-1 text-sm">Gère tes groupes et tes événements à venir.</p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                 <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setShowJoinGroupModal(true)}>
                   <Hash className="w-4 h-4 mr-2" /> Rejoindre
                 </Button>
                 <Button className="flex-1 sm:flex-none shadow-lg shadow-indigo-100" onClick={() => setShowCreateGroupModal(true)}>
                   <Plus className="w-4 h-4 mr-2" /> Créer un groupe
                 </Button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-700 mb-4 px-1 flex items-center justify-between">
                <span>Mes Groupes</span>
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
                   {groups.length} / {currentUser.tier === 'PREMIUM' ? '∞' : '3'}
                </span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.length === 0 ? (
                  <div className="col-span-full text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200 hover:border-slate-300 transition-colors">
                    <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-800">Aucun groupe pour l'instant</h3>
                    <p className="text-slate-500 max-w-xs mx-auto mt-2 mb-6 text-sm">Rejoins un groupe avec un code ou crée le tien pour commencer à planifier.</p>
                    <Button onClick={() => setShowCreateGroupModal(true)}>Créer mon premier groupe</Button>
                  </div>
                ) : (
                  groups.map(group => (
                    <div 
                      key={group.id} 
                      onClick={() => openGroup(group)}
                      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:shadow-indigo-100/50 border border-slate-200 p-6 cursor-pointer transition-all hover:-translate-y-1 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                        <Users className="w-32 h-32 transform rotate-12" />
                      </div>
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-4">
                          <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wide">
                            {group.type === 'Friends' ? 'Amis' : group.type}
                          </span>
                          {group.events.some(e => e.status === 'VOTING') && (
                             <span className="flex h-3 w-3" title="Vote en cours">
                                <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                              </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-1 truncate">{group.name}</h3>
                        <p className="text-slate-500 text-sm mb-6 flex items-center gap-2">
                           <Users className="w-4 h-4"/> {group.members.length} membre(s)
                        </p>
                        
                        <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                          <span className="text-xs font-medium text-slate-400">
                             {group.events.filter(e => e.status !== 'CANCELLED').length} événements
                          </span>
                          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <ChevronRight className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* GROUP DETAILS VIEW */}
        {view === 'GROUP_DETAILS' && currentGroup && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            
            <button className="flex items-center gap-2 text-slate-500 mb-2 hover:text-primary transition-colors w-fit group" onClick={() => setView('DASHBOARD')}>
              <div className="p-1 rounded-full bg-white border border-slate-200 group-hover:border-primary transition-colors">
                 <ArrowLeft className="w-4 h-4" />
              </div>
              <span className="font-medium text-sm">Retour au tableau de bord</span>
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 md:p-8 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                       <h1 className="text-3xl font-extrabold text-slate-800">{currentGroup.name}</h1>
                       <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-md font-medium uppercase tracking-wider">{currentGroup.type}</span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1 bg-white border border-slate-200 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-slate-50 active:scale-95 transition-all shadow-sm group" 
                           onClick={() => copyInviteCode(currentGroup.inviteCode)}>
                         <Hash className="w-3 h-3 text-slate-400 group-hover:text-primary" /> 
                         Code: <span className="font-mono font-bold text-slate-700">{currentGroup.inviteCode}</span>
                         <Copy className="w-3 h-3 ml-1 text-slate-400" />
                      </div>
                    </div>
                  </div>
                  
                  <Button onClick={() => setShowCreateEventModal(true)} className="shadow-lg shadow-indigo-100">
                    <Plus className="w-5 h-5 mr-1" /> Proposer un événement
                  </Button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-200 px-6 overflow-x-auto">
                 <button 
                  onClick={() => setGroupTab('EVENTS')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${groupTab === 'EVENTS' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                 >
                   Événements
                 </button>
                 <button 
                  onClick={() => setGroupTab('MEMBERS')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${groupTab === 'MEMBERS' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                 >
                   Membres <span className="ml-1 bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full text-xs">{currentGroup.members.length}</span>
                 </button>
                 <button 
                  onClick={() => setGroupTab('SETTINGS')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${groupTab === 'SETTINGS' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                 >
                   Paramètres
                 </button>
              </div>

              <div className="p-6 min-h-[300px]">
                {groupTab === 'MEMBERS' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-in fade-in">
                     {currentGroup.members.map(member => (
                       <div key={member.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors group">
                          <div className="flex items-center gap-3">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${member.tier === 'PREMIUM' ? 'bg-gradient-to-br from-yellow-300 to-orange-400 text-white' : 'bg-slate-200 text-slate-600'}`}>
                                {member.name.charAt(0).toUpperCase()}
                             </div>
                             <div>
                               <p className="font-medium text-slate-800 flex items-center gap-1">
                                  {member.name}
                                  {member.tier === 'PREMIUM' && <Star className="w-3 h-3 text-yellow-500 fill-current" />}
                                  {member.id === currentGroup.ownerId && <Crown className="w-3 h-3 text-indigo-500" />}
                               </p>
                               <p className="text-xs text-slate-400">{member.email === currentUser?.email ? 'Vous' : 'Membre'}</p>
                             </div>
                          </div>
                          {currentUser.id === currentGroup.ownerId && member.id !== currentUser.id && (
                             <button 
                              onClick={() => handleRemoveMemberClick(member.id)}
                              className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2"
                              title="Retirer du groupe"
                             >
                                <UserMinus className="w-4 h-4" />
                             </button>
                          )}
                       </div>
                     ))}
                  </div>
                )}

                {groupTab === 'SETTINGS' && (
                  <div className="animate-in fade-in max-w-2xl">
                     <h3 className="font-bold text-slate-800 mb-4">Gestion du groupe</h3>
                     
                     {currentUser.id === currentGroup.ownerId ? (
                        <div className="bg-red-50 border border-red-100 rounded-xl p-5">
                           <h4 className="font-bold text-red-800 flex items-center gap-2 text-sm mb-2">
                              <AlertTriangle className="w-4 h-4" /> Zone de danger
                           </h4>
                           <p className="text-sm text-red-600/80 mb-4">La suppression du groupe est irréversible. Tous les événements et l'historique seront perdus.</p>
                           <Button onClick={handleDeleteGroupClick} className="bg-red-600 hover:bg-red-700 text-white border-none">
                              <Trash2 className="w-4 h-4 mr-2" /> Supprimer le groupe
                           </Button>
                        </div>
                     ) : (
                        <div className="text-center py-10 text-slate-500">
                           <Settings className="w-10 h-10 mx-auto mb-3 opacity-20" />
                           <p>Seul l'administrateur ({currentGroup.members.find(m => m.id === currentGroup.ownerId)?.name}) peut modifier les paramètres.</p>
                        </div>
                     )}
                  </div>
                )}

                {groupTab === 'EVENTS' && (
                   <div className="grid gap-4">
                   {currentGroup.events.length === 0 ? (
                     <div className="text-center py-12">
                        <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                           <Calendar className="w-8 h-8 text-primary" />
                        </div>
                        <p className="text-slate-600 font-medium">Aucun événement prévu.</p>
                        <p className="text-slate-400 text-sm mb-4">Sois le premier à proposer une sortie !</p>
                        <Button variant="outline" size="sm" onClick={() => setShowCreateEventModal(true)}>Créer un événement</Button>
                     </div>
                   ) : (
                     currentGroup.events.slice().sort((a,b) => b.createdAt - a.createdAt).map(event => (
                       <div 
                         key={event.id} 
                         onClick={() => openEvent(event)}
                         className={`flex flex-col md:flex-row md:items-center justify-between p-5 rounded-xl border bg-white transition-all cursor-pointer group relative overflow-hidden
                           ${event.status === 'CANCELLED' ? 'border-slate-100 opacity-60 grayscale-[0.5]' : 'border-slate-200 hover:border-indigo-300 hover:shadow-md'}
                         `}
                       >
                         {event.status === 'CANCELLED' && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 z-10 pointer-events-none">
                               <span className="bg-slate-200 text-slate-600 font-bold px-3 py-1 rounded text-sm uppercase transform -rotate-12 border border-slate-300">Annulé</span>
                            </div>
                         )}

                         <div className="flex-1">
                           <div className="flex items-center gap-2 mb-1">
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
                             <span className="text-xs text-slate-400">• Créé par {event.createdBy}</span>
                           </div>
                           <h4 className="font-bold text-lg text-slate-800 group-hover:text-primary transition-colors">{event.title}</h4>
                           <div className="text-slate-500 text-sm mb-2 flex flex-wrap gap-3">
                             {event.description && <span className="line-clamp-1">{event.description}</span>}
                             {event.time && <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {event.time}</span>}
                           </div>
                           
                           {event.status === 'CONFIRMED' && event.finalDate && (
                              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-md border border-green-100">
                                 <CalendarCheck className="w-4 h-4" />
                                 {new Date(event.finalDate).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'})}
                              </div>
                           )}
                         </div>
                         <div className="mt-4 md:mt-0 md:pl-6 flex items-center gap-4">
                             <div className="flex -space-x-2 overflow-hidden">
                                {Array.from(new Set(event.availabilities.map(a => a.userName))).slice(0, 3).map((name: string, i) => (
                                   <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600" title={name}>
                                      {name.charAt(0)}
                                   </div>
                                ))}
                                {Array.from(new Set(event.availabilities.map(a => a.userId))).length > 3 && (
                                   <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                      +
                                   </div>
                                )}
                             </div>
                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary" />
                         </div>
                       </div>
                     ))
                   )}
                 </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* EVENT DETAILS VIEW */}
        {view === 'EVENT_DETAILS' && currentEvent && currentGroup && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
             <div className="flex items-center justify-between">
                <button className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors w-fit group" onClick={() => { setView('GROUP_DETAILS'); setCurrentEvent(null); }}>
                   <div className="p-1 rounded-full bg-white border border-slate-200 group-hover:border-primary transition-colors">
                      <ArrowLeft className="w-4 h-4" />
                   </div>
                   <span className="font-medium text-sm">Retour au groupe</span>
                </button>
                
                <div className="flex gap-2">
                   {currentEvent.createdById === currentUser.id && currentEvent.status !== 'CANCELLED' && (
                      <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleCancelEventClick}>
                         Annuler
                      </Button>
                   )}
                   {currentEvent.status === 'CONFIRMED' && currentUser.tier === 'PREMIUM' && (
                      <Button size="sm" variant="outline" onClick={downloadICS} className="flex items-center gap-2">
                         <Download className="w-4 h-4" /> Export .ICS
                      </Button>
                   )}
                </div>
             </div>

            <div className="grid lg:grid-cols-3 gap-6">
               {/* Left Column: Info & Grid */}
               <div className="lg:col-span-2 space-y-6">
                  <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative ${currentEvent.status === 'CANCELLED' ? 'grayscale opacity-75' : ''}`}>
                    {currentEvent.status === 'CANCELLED' && (
                       <div className="absolute top-4 right-4 z-20 bg-red-100 text-red-600 border border-red-200 px-3 py-1 rounded font-bold uppercase text-xs">
                          Annulé
                       </div>
                    )}
                    <div className="bg-gradient-to-r from-primary to-indigo-700 p-8 text-white relative overflow-hidden">
                      <div className="relative z-10">
                         <div className="flex items-center gap-2 mb-3 opacity-90">
                            <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wider backdrop-blur-sm border border-white/10">
                               {currentEvent.status === 'CONFIRMED' ? 'Confirmé' : currentEvent.status === 'CANCELLED' ? 'Annulé' : 'Sondage en cours'}
                            </span>
                            {currentEvent.location && (
                               <a 
                                 href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentEvent.location)}`} 
                                 target="_blank" 
                                 rel="noreferrer"
                                 className="flex items-center gap-1 text-xs font-medium bg-white/10 px-2 py-0.5 rounded backdrop-blur-sm hover:bg-white/20 transition-colors border border-white/10"
                                >
                                  <MapPin className="w-3 h-3" /> {currentEvent.location}
                               </a>
                            )}
                         </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold mb-3 leading-tight break-words">{currentEvent.title}</h1>
                        <p className="text-indigo-100 text-lg leading-relaxed">{currentEvent.description}</p>
                        
                        {currentUser.tier === 'STANDARD' && currentEvent.status === 'CONFIRMED' && (
                           <div className="mt-4 bg-black/20 backdrop-blur-sm p-2 rounded-lg inline-flex items-center gap-2 text-xs border border-white/10">
                              <Crown className="w-4 h-4 text-yellow-400" />
                              <span>Passez Premium pour ajouter cet événement à votre calendrier Outlook/Google.</span>
                           </div>
                        )}
                      </div>
                      <div className="absolute right-0 top-0 p-8 opacity-10">
                         <Calendar className="w-48 h-48 transform -rotate-12 translate-x-12 -translate-y-12" />
                      </div>
                    </div>

                    <div className="p-6 md:p-8">
                      <div className="flex justify-between items-end mb-4">
                         <h3 className="text-xl font-bold text-slate-800">Disponibilités</h3>
                         {currentEvent.status === 'VOTING' && (
                           <div className="text-sm text-slate-500 hidden sm:block">
                              Cliquez pour voter
                           </div>
                         )}
                      </div>
                      
                      <AvailabilityGrid 
                        event={currentEvent} 
                        currentUser={currentUser} 
                        onVote={handleVote} 
                        isCreator={currentEvent.createdById === currentUser.id}
                        onFinalizeDate={handleFinalizeDate}
                      />
                    </div>
                  </div>
               </div>

               {/* Right Column: Discussion */}
               <div className="lg:col-span-1">
                  <EventComments 
                    comments={currentEvent.comments} 
                    currentUser={currentUser}
                    onAddComment={handleAddComment}
                  />
               </div>
            </div>
          </div>
        )}

      </main>

      {/* --- MODALS --- */}

      {/* Confirmation Modal */}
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

      {/* Pricing Modal */}
      {currentUser && (
        <PricingModal 
          isOpen={showPricingModal} 
          onClose={() => setShowPricingModal(false)} 
          currentUser={currentUser}
          onUpgrade={handleUpgrade}
        />
      )}

      {/* Create Group Modal */}
      <Modal 
        isOpen={showCreateGroupModal} 
        onClose={() => setShowCreateGroupModal(false)} 
        title="Créer un nouveau groupe"
      >
         <div className="space-y-4">
            <Input 
              label="Nom du groupe"
              placeholder="Ex: Les Sportifs du Dimanche"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              error={formErrors.groupName}
            />
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type de groupe</label>
              <div className="grid grid-cols-2 gap-2">
                {['Friends', 'Family', 'Work', 'Couple', 'Other'].map(type => (
                  <button
                    key={type}
                    className={`p-2 rounded-lg border text-sm font-medium transition-all ${newGroupType === type ? 'border-primary bg-indigo-50 text-primary ring-1 ring-primary' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                    onClick={() => setNewGroupType(type)}
                  >
                    {type === 'Friends' ? 'Amis' : type === 'Family' ? 'Famille' : type === 'Work' ? 'Collègues' : type === 'Couple' ? 'Couple' : 'Autre'}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3">
               <Button variant="ghost" onClick={() => setShowCreateGroupModal(false)}>Annuler</Button>
               <Button onClick={createGroup}>Créer</Button>
            </div>
         </div>
      </Modal>

      {/* Join Group Modal */}
      <Modal 
        isOpen={showJoinGroupModal} 
        onClose={() => setShowJoinGroupModal(false)} 
        title="Rejoindre un groupe"
      >
         <div className="space-y-4">
            <p className="text-sm text-slate-600">Entrez le code d'invitation fourni par l'administrateur du groupe.</p>
            <Input 
              label="Code d'invitation"
              icon={Hash}
              placeholder="CODE"
              maxLength={5}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="uppercase font-mono"
              error={formErrors.joinCode}
            />
            <div className="pt-4 flex justify-end gap-3">
               <Button variant="ghost" onClick={() => setShowJoinGroupModal(false)}>Annuler</Button>
               <Button onClick={joinGroup}>Rejoindre</Button>
            </div>
         </div>
      </Modal>

      {/* Create Event Modal */}
      <Modal 
        isOpen={showCreateEventModal} 
        onClose={() => setShowCreateEventModal(false)} 
        title="Nouvel Événement"
      >
         <div className="space-y-6">
            {currentGroup && currentUser && (
               <AICreator 
                  groupType={currentGroup.type} 
                  onSelectSuggestion={handleAISelection} 
                  isPremium={currentUser.tier === 'PREMIUM'}
                  onUpgradeClick={() => {
                    setShowCreateEventModal(false);
                    setShowPricingModal(true);
                  }}
               />
            )}
            
            <div className="space-y-4">
              <Input 
                label="Titre"
                placeholder="Ex: Soirée Burger"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                error={formErrors.title}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <Input 
                    label="Lieu (Optionnel)"
                    icon={MapPin}
                    placeholder="Chez Marco..."
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                 />
                 <Input 
                    label="Heure (Optionnel)"
                    type="time"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                 />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <Input 
                    label="Lien (Menu, Résa...)"
                    icon={Link}
                    placeholder="https://..."
                    value={newEventLink}
                    onChange={(e) => setNewEventLink(e.target.value)}
                 />
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Budget</label>
                    <select 
                      className="w-full border border-slate-300 rounded-lg p-2.5 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                      value={newEventBudget}
                      onChange={(e) => setNewEventBudget(e.target.value as BudgetLevel)}
                    >
                       <option value="">Non spécifié</option>
                       <option value="FREE">Gratuit</option>
                       <option value="LOW">€ Économique</option>
                       <option value="MEDIUM">€€ Moyen</option>
                       <option value="HIGH">€€€ Élevé</option>
                    </select>
                 </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea 
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  rows={2}
                  placeholder="Détails, liens, infos pratiques..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                />
              </div>
              
              <div className={`bg-slate-50 p-4 rounded-lg border ${formErrors.dates ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'}`}>
                <label className="block text-sm font-bold text-slate-700 mb-2">Proposer des dates <span className="text-red-500">*</span></label>
                <div className="flex gap-2 mb-3">
                  <input 
                    type="date"
                    className="border border-slate-300 rounded-lg p-2 flex-1 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    value={dateInput}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDateInput(e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={addDateToNewEvent} disabled={!dateInput}>Ajouter</Button>
                </div>
                {formErrors.dates && <p className="text-xs text-red-500 mb-2">{formErrors.dates}</p>}
                
                <div className="flex flex-wrap gap-2 min-h-[40px]">
                  {newEventDates.length === 0 && <span className="text-xs text-slate-400 italic py-1">Aucune date ajoutée</span>}
                  {newEventDates.map(d => (
                    <span key={d} className="bg-white border border-indigo-200 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-sm animate-in zoom-in-50">
                      {new Date(d).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'})}
                      <button onClick={() => setNewEventDates(newEventDates.filter(x => x !== d))} className="hover:text-red-500 rounded-full hover:bg-red-50 p-0.5 transition-colors"><X className="w-3 h-3"/></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
               <Button variant="ghost" onClick={() => setShowCreateEventModal(false)}>Annuler</Button>
               <Button onClick={createEvent}>Lancer le sondage</Button>
            </div>
         </div>
      </Modal>
    </div>
  );
};

export default App;