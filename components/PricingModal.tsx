
import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Check, Star, Zap, Shield, Smile } from 'lucide-react';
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
    <Modal isOpen={isOpen} onClose={onClose} title="Passez Premium 👑">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-block p-3 bg-indigo-50 rounded-full mb-2">
             <Star className="w-8 h-8 text-indigo-500 fill-indigo-500 animate-[spin_3s_linear_infinite]" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Débloquez tout le potentiel</h2>
          <p className="text-slate-500 text-sm">Une expérience sans limites pour organiser vos meilleures soirées.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* FREE PLAN */}
          <div className="border border-slate-200 rounded-2xl p-6 relative opacity-70 grayscale-[0.5] hover:grayscale-0 transition-all">
            <h3 className="font-bold text-xl text-slate-700">Standard</h3>
            <p className="text-3xl font-extrabold text-slate-900 my-4">Gratuit</p>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <Check className="w-4 h-4 text-slate-400" /> Jusqu'à 3 groupes
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-600">
                <Check className="w-4 h-4 text-slate-400" /> Sondages basiques
              </li>
            </ul>
            {isPremium ? (
              <Button variant="outline" className="w-full" onClick={onClose}>Plan actuel</Button>
            ) : (
              <Button variant="outline" className="w-full" disabled>Votre plan</Button>
            )}
          </div>

          {/* PREMIUM PLAN */}
          <div className="border-2 border-primary rounded-2xl p-6 relative bg-gradient-to-b from-white to-indigo-50/50 shadow-xl shadow-indigo-100 overflow-hidden transform scale-105">
            <div className="absolute top-0 right-0 bg-gradient-to-r from-primary to-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider shadow-sm">
              Meilleure Offre
            </div>
            <h3 className="font-bold text-xl text-primary flex items-center gap-2">
              Premium
            </h3>
            <p className="text-3xl font-extrabold text-slate-900 my-4">4.99€ <span className="text-sm font-normal text-slate-500">/ mois</span></p>
            
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-3 text-sm text-slate-800 font-medium">
                <div className="p-1 bg-indigo-100 rounded-full"><Check className="w-3 h-3 text-primary" /></div>
                Groupes illimités
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-800 font-medium">
                <div className="p-1 bg-indigo-100 rounded-full"><Check className="w-3 h-3 text-primary" /></div>
                Export Calendrier (.ics)
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-800 font-medium">
                <div className="p-1 bg-indigo-100 rounded-full"><Smile className="w-3 h-3 text-primary" /></div>
                Stickers & Emotes Exclusifs
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-800 font-medium">
                <div className="p-1 bg-indigo-100 rounded-full"><Check className="w-3 h-3 text-primary" /></div>
                Badge Pro sur votre profil
              </li>
            </ul>

            {isPremium ? (
               <div className="w-full bg-green-100 text-green-700 font-bold py-3 rounded-xl text-center flex items-center justify-center gap-2 shadow-inner">
                 <Shield className="w-5 h-5" /> Abonnement Actif
               </div>
            ) : (
              <Button 
                className="w-full shadow-lg shadow-indigo-300 py-4 text-lg bg-gradient-to-r from-primary to-indigo-600 hover:to-indigo-700 transform active:scale-95 transition-all" 
                onClick={() => { onUpgrade(); onClose(); }}
              >
                <Zap className="w-5 h-5 mr-2 fill-white" /> Devenir Premium
              </Button>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-slate-400">Paiement sécurisé. Annulable à tout moment.</p>
      </div>
    </Modal>
  );
};
