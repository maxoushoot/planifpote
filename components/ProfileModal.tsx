
import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { User, Achievement } from '../types';
import { Input } from './Input';
import { Crown, Star, Calendar, MessageSquare, CheckCircle, Lock, Edit3, Trophy, Zap, Palette, User as UserIcon, Camera, Download } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdateUser: (updatedUser: User) => void;
  achievementsList: Achievement[];
  installApp?: () => void;
}

const EMOJI_OPTIONS = ['😀', '😎', '🥳', '🤠', '👽', '👻', '🤖', '🐱', '🐶', '🦄', '🥑', '🍕', '🍻', '⚽', '🎨', '🚀', '🦊', '🦁', '🐼', '🐯'];
const COLOR_OPTIONS = [
  'bg-slate-200', 'bg-red-200', 'bg-orange-200', 'bg-yellow-200', 
  'bg-green-200', 'bg-emerald-200', 'bg-teal-200', 'bg-cyan-200', 
  'bg-blue-200', 'bg-indigo-200', 'bg-violet-200', 'bg-purple-200', 
  'bg-fuchsia-200', 'bg-pink-200', 'bg-rose-200'
];

export const ProfileModal: React.FC<ProfileModalProps> = ({ 
  isOpen, 
  onClose, 
  currentUser, 
  onUpdateUser,
  achievementsList,
  installApp
}) => {
  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [selectedEmoji, setSelectedEmoji] = useState(currentUser.avatarEmoji || '😀');
  const [selectedColor, setSelectedColor] = useState(currentUser.avatarColor || 'bg-indigo-200');
  const [isEditing, setIsEditing] = useState(false);
  const [editTab, setEditTab] = useState<'VISUAL' | 'INFO'>('VISUAL');

  const handleSave = () => {
    onUpdateUser({
      ...currentUser,
      name,
      bio,
      avatarEmoji: selectedEmoji,
      avatarColor: selectedColor
    });
    setIsEditing(false);
  };

  // Gamification Logic
  const unlockedCount = currentUser.unlockedAchievements.length;
  const totalAchievements = achievementsList.length;
  
  // Level Calculation: 1 level every 2 achievements roughly + base level 1
  const currentLevel = 1 + Math.floor(unlockedCount / 2);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="">
      <div className="relative -mx-6 -mt-6 mb-16">
         {/* Cover Banner */}
         <div className={`h-32 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden`}>
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            {isEditing && (
               <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <span className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                     <Edit3 className="w-4 h-4" /> Mode Édition
                  </span>
               </div>
            )}
         </div>

         {/* Avatar Container */}
         <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="relative group">
               <div className={`w-28 h-28 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-6xl transition-all ${selectedColor} ${isEditing ? 'cursor-pointer hover:scale-105' : ''}`}>
                  {selectedEmoji}
                  
                  {/* Edit Overlay on Avatar */}
                  {isEditing && (
                     <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setEditTab('VISUAL')}>
                        <Camera className="w-8 h-8 text-white" />
                     </div>
                  )}
               </div>
               {/* Level Badge */}
               <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-sm flex items-center gap-1">
                  <span className="text-yellow-400">⚡</span> Lvl {currentLevel}
               </div>
            </div>
         </div>
      </div>

      {isEditing ? (
         <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {/* Edit Tabs */}
            <div className="flex p-1 bg-slate-100 rounded-lg mx-auto max-w-xs">
               <button 
                  onClick={() => setEditTab('VISUAL')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${editTab === 'VISUAL' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
               >
                  Apparence
               </button>
               <button 
                   onClick={() => setEditTab('INFO')}
                   className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${editTab === 'INFO' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
               >
                  Infos Perso
               </button>
            </div>

            {editTab === 'VISUAL' ? (
               <div className="space-y-4">
                  <div>
                     <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Couleur de fond</label>
                     <div className="flex flex-wrap justify-center gap-2">
                        {COLOR_OPTIONS.map(color => (
                           <button 
                              key={color} 
                              className={`w-8 h-8 rounded-full ${color} ring-2 transition-all ${selectedColor === color ? 'ring-slate-800 scale-110' : 'ring-transparent hover:ring-slate-300'}`}
                              onClick={() => setSelectedColor(color)}
                           />
                        ))}
                     </div>
                  </div>
                  <div>
                     <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Avatar</label>
                     <div className="flex flex-wrap justify-center gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-100 custom-scrollbar">
                        {EMOJI_OPTIONS.map(emoji => (
                           <button 
                              key={emoji} 
                              className={`w-10 h-10 flex items-center justify-center text-2xl rounded-lg transition-all ${selectedEmoji === emoji ? 'bg-white shadow-md scale-110' : 'hover:bg-slate-200'}`}
                              onClick={() => setSelectedEmoji(emoji)}
                           >
                              {emoji}
                           </button>
                        ))}
                     </div>
                  </div>
               </div>
            ) : (
               <div className="space-y-4">
                  <Input label="Pseudo" value={name} onChange={(e) => setName(e.target.value)} icon={UserIcon} />
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Bio</label>
                     <textarea 
                        className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                        placeholder="Une petite phrase sur vous..."
                        rows={3}
                        value={bio} 
                        onChange={(e) => setBio(e.target.value)} 
                        maxLength={80}
                     />
                     <div className="text-right text-xs text-slate-400 mt-1">{bio.length}/80</div>
                  </div>
               </div>
            )}

            <div className="flex gap-3 pt-2">
               <Button variant="ghost" className="flex-1" onClick={() => { setIsEditing(false); setName(currentUser.name); setBio(currentUser.bio || ''); }}>Annuler</Button>
               <Button className="flex-1 shadow-lg shadow-indigo-200" onClick={handleSave}>Sauvegarder</Button>
            </div>
         </div>
      ) : (
         <div className="space-y-6 text-center">
            {/* User Info */}
            <div>
               <h2 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
                  {currentUser.name}
                  {currentUser.tier === 'PREMIUM' && (
                     <span className="bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-800 text-[10px] px-1.5 py-0.5 rounded-md shadow-sm border border-yellow-300">
                        PRO
                     </span>
                  )}
               </h2>
               <p className="text-slate-500 font-medium mt-1 text-sm max-w-xs mx-auto">
                  {currentUser.bio || "Pas de bio pour l'instant."}
               </p>
               <button onClick={() => setIsEditing(true)} className="text-xs text-indigo-500 font-bold hover:underline mt-2">
                  Modifier le profil
               </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
               <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center justify-center hover:bg-white hover:shadow-md transition-all">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-1">
                     <Calendar className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-800">{currentUser.stats.eventsCreated}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Events</span>
               </div>
               <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center justify-center hover:bg-white hover:shadow-md transition-all">
                  <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-1">
                     <CheckCircle className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-800">{currentUser.stats.votesCast}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Votes</span>
               </div>
               <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center justify-center hover:bg-white hover:shadow-md transition-all">
                  <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mb-1">
                     <MessageSquare className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-800">{currentUser.stats.commentsPosted}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Coms</span>
               </div>
            </div>

            {/* Install App Button if available */}
            {installApp && (
               <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <h4 className="font-bold text-indigo-900 text-sm mb-2">Installez l'application</h4>
                  <p className="text-xs text-indigo-600 mb-3">Ajoutez Planif'Potes à votre écran d'accueil pour un accès plus rapide.</p>
                  <Button onClick={installApp} className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200">
                     <Download className="w-4 h-4 mr-2" /> Installer
                  </Button>
               </div>
            )}

            {/* Level & Progress */}
            <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl shadow-slate-200 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-3 opacity-10">
                  <Trophy className="w-24 h-24 rotate-12" />
               </div>
               <div className="relative z-10">
                  <div className="flex justify-between items-end mb-2">
                     <div className="text-left">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Niveau Actuel</span>
                        <div className="text-3xl font-black text-white leading-none flex items-center gap-2">
                           {currentLevel} <span className="text-sm font-normal text-slate-500">/ {currentLevel + 1}</span>
                        </div>
                     </div>
                     <div className="text-right">
                        <span className="text-xs font-bold text-yellow-400">{unlockedCount} Succès</span>
                     </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                     <div 
                        className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-1000 ease-out relative"
                        style={{ width: `${(unlockedCount / totalAchievements) * 100}%` }}
                     >
                        <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]"></div>
                     </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 text-left">
                     Débloquez encore {2 - (unlockedCount % 2)} succès pour atteindre le niveau {currentLevel + 1} !
                  </p>
               </div>
            </div>

            {/* Achievements List */}
            <div className="text-left">
               <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-primary" /> Collection ({unlockedCount}/{totalAchievements})
               </h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[240px] overflow-y-auto pr-1 custom-scrollbar">
                  {achievementsList.map(ach => {
                     const isUnlocked = currentUser.unlockedAchievements.includes(ach.id);
                     return (
                        <div 
                           key={ach.id} 
                           className={`p-3 rounded-xl border flex items-center gap-3 transition-all relative overflow-hidden group
                              ${isUnlocked 
                                 ? 'bg-white border-indigo-100 shadow-sm' 
                                 : 'bg-slate-50 border-slate-100 opacity-60'
                              }`}
                        >
                           <div className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-xl shadow-inner ${isUnlocked ? ach.color : 'bg-slate-200 grayscale'}`}>
                              {isUnlocked ? ach.icon : <Lock className="w-4 h-4 text-slate-400" />}
                           </div>
                           <div className="min-w-0">
                              <h4 className={`font-bold text-xs truncate ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>{ach.title}</h4>
                              <p className="text-[10px] text-slate-500 truncate">{ach.description}</p>
                           </div>
                           {isUnlocked && (
                              <div className="absolute top-2 right-2">
                                 <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                              </div>
                           )}
                        </div>
                     );
                  })}
               </div>
            </div>
         </div>
      )}
    </Modal>
  );
};
