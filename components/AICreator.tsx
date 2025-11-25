import React, { useState } from 'react';
import { generateEventIdeas } from '../services/geminiService';
import { AIEventSuggestion } from '../types';
import { Button } from './Button';
import { Sparkles, ArrowRight, Lightbulb, Lock } from 'lucide-react';

interface AICreatorProps {
  groupType: string;
  onSelectSuggestion: (suggestion: AIEventSuggestion) => void;
  isPremium: boolean;
  onUpgradeClick: () => void;
}

export const AICreator: React.FC<AICreatorProps> = ({ groupType, onSelectSuggestion, isPremium, onUpgradeClick }) => {
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AIEventSuggestion[]>([]);

  const handleGenerate = async () => {
    if (!context.trim()) return;
    setLoading(true);
    const results = await generateEventIdeas(groupType, context);
    setSuggestions(results);
    setLoading(false);
  };

  if (!isPremium) {
    return (
      <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-5 rounded-xl border border-slate-300 mb-4 relative overflow-hidden group">
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center text-center p-4">
           <div className="bg-white p-3 rounded-full shadow-lg mb-2">
              <Lock className="w-5 h-5 text-slate-700" />
           </div>
           <h3 className="font-bold text-slate-800">Assistant IA Premium</h3>
           <p className="text-xs text-slate-600 mb-3 max-w-[200px]">Laissez l'IA organiser vos sorties. Disponible uniquement sur le plan Premium.</p>
           <Button size="sm" onClick={onUpgradeClick} className="shadow-lg">Débloquer</Button>
        </div>
        {/* Fake UI behind blur */}
        <div className="opacity-30 pointer-events-none filter blur-sm">
           <div className="flex items-center gap-2 mb-2">
             <Sparkles className="w-4 h-4 text-primary" />
             <h3 className="font-bold text-slate-800 text-sm">Assistant Créatif</h3>
           </div>
           <div className="flex gap-2">
             <input type="text" className="flex-1 border rounded px-3 py-2" placeholder="Idées..." disabled />
             <Button disabled>Générer</Button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-xl border border-indigo-100 mb-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Sparkles className="w-32 h-32" />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="bg-white p-1.5 rounded-lg shadow-sm">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">Assistant Créatif (IA)</h3>
        </div>
        
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            className="flex-1 border border-slate-300 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-400"
            placeholder="Ex: Soirée détendue, budget serré..."
            value={context}
            onChange={(e) => setContext(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <Button onClick={handleGenerate} isLoading={loading} size="sm" className="shadow-md shadow-indigo-200">
            Générer
          </Button>
        </div>

        {suggestions.length > 0 && (
          <div className="grid grid-cols-1 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500 max-h-[200px] overflow-y-auto pr-1">
            {suggestions.map((s, idx) => (
              <div 
                key={idx} 
                className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-slate-100 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer flex justify-between items-center group"
                onClick={() => onSelectSuggestion(s)}
              >
                <div className="flex-1 min-w-0 mr-3">
                  <h4 className="font-bold text-slate-800 text-sm truncate">{s.title}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                     <Lightbulb className="w-3 h-3 text-yellow-500" />
                     <p className="text-xs text-slate-500 truncate">{s.description}</p>
                  </div>
                </div>
                <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};