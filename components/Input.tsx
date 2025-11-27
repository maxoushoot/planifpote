
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, icon: Icon, error, className = '', ...props }) => {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">{label}</label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          className={`w-full border rounded-xl py-3.5 px-4 text-base ${Icon ? 'pl-11' : ''} outline-none transition-all
            ${error 
              ? 'border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500' 
              : 'border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary'
            } ${props.disabled ? 'opacity-60' : ''}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1.5 ml-1 animate-in slide-in-from-top-1">{error}</p>}
    </div>
  );
};
