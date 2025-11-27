
import React from 'react';
import { PlanEvent, User, BudgetLevel } from '../types';
import { Check, X, HelpCircle, Star, CalendarCheck, Clock, Banknote, ExternalLink } from 'lucide-react';

interface AvailabilityGridProps {
  event: PlanEvent;
  currentUser: User;
  onVote: (dateStr: string, status: 'available' | 'maybe' | 'unavailable') => void;
  onFinalizeDate?: (dateStr: string) => void;
  isCreator: boolean;
}

// Utilisation de React.memo pour optimiser les performances de rendu
export const AvailabilityGrid: React.FC<AvailabilityGridProps> = React.memo(({ 
  event, 
  currentUser, 
  onVote, 
  onFinalizeDate, 
  isCreator 
}) => {
  
  const uniqueUserIds: string[] = Array.from(new Set(event.availabilities.map(a => a.userId)));
  if (!uniqueUserIds.includes(currentUser.id)) {
    uniqueUserIds.push(currentUser.id);
  }

  const getVote = (userId: string, dateStr: string) => {
    return event.availabilities.find(a => a.userId === userId && a.dateStr === dateStr)?.status;
  };

  const statusIcons = {
    available: <Check className="w-5 h-5 text-green-600" />,
    unavailable: <X className="w-5 h-5 text-slate-300" />,
    maybe: <HelpCircle className="w-5 h-5 text-yellow-500" />,
    none: <span className="w-5 h-5 block rounded-full border-2 border-slate-200"></span>
  };

  const getScore = (dateStr: string) => {
    return event.availabilities.filter(a => a.dateStr === dateStr && a.status === 'available').length;
  };

  const maxScore = Math.max(...event.proposedDates.map(d => getScore(d)), 0);
  const isEventActive = event.status === 'VOTING';
  
  const renderBudget = (level?: BudgetLevel) => {
    if (!level) return null;
    const levels = {
      'FREE': { label: 'Gratuit', color: 'text-green-600 bg-green-50' },
      'LOW': { label: '€ Éco', color: 'text-blue-600 bg-blue-50' },
      'MEDIUM': { label: '€€ Moyen', color: 'text-orange-600 bg-orange-50' },
      'HIGH': { label: '€€€ Élevé', color: 'text-purple-600 bg-purple-50' }
    };
    const info = levels[level];
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-bold ${info.color} flex items-center gap-1`}>
        <Banknote className="w-3 h-3" /> {info.label}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Event Meta Data Row */}
      <div className="flex flex-wrap gap-3 items-center text-sm">
         {event.time && (
           <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
             <Clock className="w-4 h-4 text-slate-400" />
             <span className="font-medium">{event.time}</span>
           </div>
         )}
         {event.budget && renderBudget(event.budget)}
         {event.link && (
           <a href={event.link} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-primary hover:bg-indigo-100 transition-colors">
             <ExternalLink className="w-4 h-4" />
             <span className="font-medium">Voir le lien</span>
           </a>
         )}
      </div>

      <div className="overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="overflow-x-auto pb-2 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-4 border-b border-r border-slate-200 bg-slate-50 min-w-[160px] font-semibold text-slate-700 sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                  Participants
                </th>
                {event.proposedDates.map(date => {
                  const score = getScore(date);
                  const isBest = score > 0 && score === maxScore && event.status === 'VOTING';
                  const isFinal = event.finalDate === date;
                  const isConfirmed = event.status === 'CONFIRMED';
                  const opacityClass = (isConfirmed && !isFinal) || event.status === 'CANCELLED' ? 'opacity-40 grayscale' : '';

                  return (
                    <th key={date} className={`p-4 border-b border-slate-200 bg-slate-50 text-center min-w-[120px] relative ${opacityClass}`}>
                      {isFinal && (
                        <div className="absolute top-0 left-0 w-full bg-green-500 text-white text-[10px] uppercase font-bold py-0.5 tracking-wider">
                          Retenu
                        </div>
                      )}
                      {isBest && (
                        <div className="absolute top-0 left-0 w-full flex justify-center -mt-3">
                          <span className="bg-yellow-100 text-yellow-700 text-[10px] px-2 py-0.5 rounded-b-lg font-bold border border-yellow-200 shadow-sm flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> Top
                          </span>
                        </div>
                      )}
                      
                      <div className="flex flex-col items-center mt-2">
                        <span className={`text-sm font-semibold capitalize ${isFinal ? 'text-green-700' : 'text-slate-700'}`}>
                          {new Date(date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </span>
                        <span className="text-xs text-slate-500 font-normal mt-1 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                          {score} <span className="hidden sm:inline">dispo(s)</span>
                        </span>

                        {/* Finalize Button for Creator */}
                        {isCreator && isEventActive && onFinalizeDate && (
                          <button 
                            onClick={() => onFinalizeDate(date)}
                            className="mt-2 text-xs bg-white border border-slate-300 hover:border-green-500 hover:text-green-600 text-slate-500 px-2 py-1 rounded transition-colors flex items-center gap-1 shadow-sm"
                            title="Choisir cette date définitivement"
                          >
                            <CalendarCheck className="w-3 h-3" /> Choisir
                          </button>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {uniqueUserIds.map((userId) => {
                const isCurrentUser = userId === currentUser.id;
                const userName = isCurrentUser ? currentUser.name : (event.availabilities.find(a => a.userId === userId)?.userName || 'Inconnu');
                
                return (
                  <tr key={userId} className={`${isCurrentUser ? "bg-indigo-50/30" : "hover:bg-slate-50/50"} border-b border-slate-50 last:border-0`}>
                    <td className="p-4 border-r border-slate-200 font-medium text-slate-700 flex items-center gap-2 sticky left-0 bg-inherit z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs text-white font-bold shadow-sm ${isCurrentUser ? 'bg-primary' : 'bg-slate-400'}`}>
                          {userName.charAt(0).toUpperCase()}
                      </div>
                      <span className="truncate max-w-[120px]" title={userName}>{userName}</span>
                    </td>
                    {event.proposedDates.map(date => {
                      const status = getVote(userId, date);
                      const isConfirmed = event.status === 'CONFIRMED';
                      const isFinal = event.finalDate === date;

                      if ((isConfirmed && !isFinal) || event.status === 'CANCELLED') {
                        return <td key={date} className="p-4 text-center bg-slate-50/50"></td>;
                      }

                      return (
                        <td key={date} className={`p-2 text-center ${isFinal ? 'bg-green-50' : ''}`}>
                          {isCurrentUser && isEventActive ? (
                            <div className="flex justify-center gap-1">
                              <button 
                                onClick={() => onVote(date, 'available')}
                                className={`p-1.5 rounded-lg transition-all ${status === 'available' ? 'bg-green-500 text-white shadow-md shadow-green-200 scale-110' : 'text-slate-300 hover:bg-slate-100'}`}
                              >
                                <Check className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => onVote(date, 'maybe')}
                                className={`p-1.5 rounded-lg transition-all ${status === 'maybe' ? 'bg-yellow-500 text-white shadow-md shadow-yellow-200 scale-110' : 'text-slate-300 hover:bg-slate-100'}`}
                              >
                                <HelpCircle className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => onVote(date, 'unavailable')}
                                className={`p-1.5 rounded-lg transition-all ${status === 'unavailable' ? 'bg-red-500 text-white shadow-md shadow-red-200 scale-110' : 'text-slate-300 hover:bg-slate-100'}`}
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-center items-center opacity-90">
                              {statusIcons[status || 'none']}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!isCreator && isEventActive && (
          <div className="p-3 bg-slate-50 text-xs text-center text-slate-500 border-t border-slate-100">
            En attente de la décision de l'organisateur ({event.createdBy})
          </div>
        )}
      </div>
    </div>
  );
});
