import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Check, Star, Zap, Shield } from 'lucide-react';
import { User } from '../types';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpgrade: () => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, currentUser, onUpgrade }) => {
  const isPremium = currentUser.tier === 'PREMIUM';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nos Offres">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">Passez à la vitesse supérieure</h2>
          <p className="text-slate-500">Choisissez le plan qui correspond à vos besoins d'organisation.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* FREE PLAN */}
          <div className="border border-slate-200 rounded-2xl p-6 relative">
            <h3 className="font-bold text-xl text-slate-700">Standard</h3>
            <p className="text-3xl font-extrabold text-slate-900 my-4">0€ <span className="text-sm font-normal text-slate-500">/ mois</span></p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <Check className="w-4 h-4 text-green-500" /> Jusqu'à 3 groupes
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <Check className="w-4 h-4 text-green-500" /> Sondages illimités
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                 <span className="w-4 h-4 block" /> Pas d'assistant IA
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                 <span className="w-4 h-4 block" /> Pas d'export Agenda
              </li>
            </ul>
            {isPremium ? (
              <Button variant="outline" className="w-full" onClick={onClose}>Plan actuel</Button>
            ) : (
              <Button variant="outline" className="w-full" onClick={onClose}>Votre plan actuel</Button>
            )}
          </div>

          {/* PREMIUM PLAN */}
          <div className="border-2 border-primary rounded-2xl p-6 relative bg-indigo-50/30 overflow-hidden">
            <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              Populaire
            </div>
            <h3 className="font-bold text-xl text-primary flex items-center gap-2">
              Premium <Star className="w-5 h-5 fill-current" />
            </h3>
            <p className="text-3xl font-extrabold text-slate-900 my-4">4.99€ <span className="text-sm font-normal text-slate-500">/ mois</span></p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm text-slate-800 font-medium">
                <Check className="w-4 h-4 text-primary" /> Groupes illimités
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-800 font-medium">
                <Check className="w-4 h-4 text-primary" /> Assistant IA (Gemini)
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-800 font-medium">
                <Check className="w-4 h-4 text-primary" /> Export Calendrier (.ics)
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-800 font-medium">
                <Check className="w-4 h-4 text-primary" /> Badge Pro
              </li>
            </ul>
            {isPremium ? (
               <div className="w-full bg-green-100 text-green-700 font-bold py-2 rounded-lg text-center flex items-center justify-center gap-2">
                 <Shield className="w-4 h-4" /> Actif
               </div>
            ) : (
              <Button 
                className="w-full shadow-lg shadow-indigo-200" 
                onClick={() => { onUpgrade(); onClose(); }}
              >
                <Zap className="w-4 h-4 mr-2" /> Devenir Premium
              </Button>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-slate-400">Paiement sécurisé (Simulation). Annulable à tout moment.</p>
      </div>
    </Modal>
  );
};