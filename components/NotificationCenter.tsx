import React from 'react';
import { Notification } from '../types';
import { Bell, Check, MessageSquare, Calendar } from 'lucide-react';

interface NotificationCenterProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onRead: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, isOpen, onClose, onRead }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose}></div>
      <div className="absolute top-16 right-4 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
          {notifications.length > 0 && (
            <button onClick={onRead} className="text-xs text-primary hover:underline">
              Tout marquer comme lu
            </button>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
              <p className="text-xs">Aucune nouvelle notification</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div key={notif.id} className={`p-3 border-b border-slate-50 flex gap-3 hover:bg-slate-50 transition-colors ${!notif.read ? 'bg-indigo-50/50' : ''}`}>
                <div className={`w-8 h-8 min-w-[32px] rounded-full flex items-center justify-center text-white text-xs shadow-sm
                  ${notif.type === 'INVITE' ? 'bg-blue-500' : 
                    notif.type === 'CONFIRMATION' ? 'bg-green-500' : 
                    notif.type === 'COMMENT' ? 'bg-yellow-500' : 'bg-slate-400'}`}>
                   {notif.type === 'INVITE' && <UserIcon className="w-4 h-4" />}
                   {notif.type === 'CONFIRMATION' && <Calendar className="w-4 h-4" />}
                   {notif.type === 'COMMENT' && <MessageSquare className="w-4 h-4" />}
                   {notif.type === 'VOTE' && <Check className="w-4 h-4" />}
                </div>
                <div>
                   <p className="text-sm text-slate-700 leading-tight">{notif.message}</p>
                   <span className="text-[10px] text-slate-400 mt-1 block">
                     {new Date(notif.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                   </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

const UserIcon = ({className}: {className?: string}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="25" y2="8"/><line x1="22" y1="5" x2="22" y2="11"/></svg>
);
