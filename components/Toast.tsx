
import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X, Trophy } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 border shadow-xl rounded-lg p-4 min-w-[300px] max-w-sm animate-in slide-in-from-right-full fade-in duration-300
            ${toast.type === 'achievement' 
               ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' 
               : 'bg-white border-slate-100'}`}
        >
          {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />}
          {toast.type === 'achievement' && <Trophy className="w-6 h-6 text-yellow-500 flex-shrink-0 animate-bounce" />}
          
          <div className="flex-1">
             {toast.type === 'achievement' && <p className="text-xs font-bold text-yellow-600 uppercase tracking-wide mb-0.5">Succès débloqué !</p>}
             <p className={`text-sm font-medium ${toast.type === 'achievement' ? 'text-slate-800' : 'text-slate-700'}`}>{toast.message}</p>
          </div>
          
          <button 
            onClick={() => removeToast(toast.id)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const useToast = () => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage['type'], message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);

    // Auto remove (longer for achievements)
    const duration = type === 'achievement' ? 6000 : 4000;
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, addToast, removeToast };
};
