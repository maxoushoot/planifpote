
import React, { useEffect, useRef, useState } from 'react';
import { X, ChevronDown } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setIsClosing(false);
        document.body.style.overflow = '';
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-end md:items-center justify-center pointer-events-none`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 pointer-events-auto
          ${isOpen && !isClosing ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Modal / Bottom Sheet Content */}
      <div 
        className={`bg-white w-full md:w-full md:max-w-lg md:rounded-2xl rounded-t-3xl shadow-[0_-4px_24px_rgba(0,0,0,0.1)] 
          flex flex-col max-h-[90vh] md:max-h-[85vh] pointer-events-auto transform transition-transform duration-300 ease-out
          ${isOpen && !isClosing ? 'translate-y-0 scale-100' : 'translate-y-full md:translate-y-10 md:opacity-0 md:scale-95'}
        `}
      >
        {/* Mobile Handle */}
        <div className="md:hidden flex justify-center pt-3 pb-1" onClick={onClose}>
           <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        <div className="px-6 py-4 md:py-5 border-b border-slate-50 flex justify-between items-center bg-white rounded-t-3xl md:rounded-t-2xl">
          <h3 className="font-bold text-xl text-slate-800">{title}</h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
          >
            {window.innerWidth < 768 ? <ChevronDown className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto custom-scrollbar pb-safe-bottom">
          {children}
        </div>
      </div>
    </div>
  );
};
