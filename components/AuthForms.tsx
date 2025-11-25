import React, { useState } from 'react';
import { Button } from './Button';
import { Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

interface AuthFormsProps {
  onLogin: (email: string, name: string) => void; // Simplifié pour la démo
}

export const AuthForms: React.FC<AuthFormsProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulation d'un délai réseau
    setTimeout(() => {
      setLoading(false);
      // Dans une vraie app, on vérifierait le password ici
      // Si c'est un login, on utiliserait le nom stocké (simulé ici par l'utilisateur qui re-rentre son nom s'il s'inscrit)
      const finalName = name || email.split('@')[0]; 
      onLogin(email, finalName);
    }, 1000);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-500">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {isLogin ? 'Bon retour parmi nous !' : 'Créer un compte'}
        </h2>
        <p className="text-slate-500 text-sm">
          {isLogin 
            ? 'Connectez-vous pour accéder à vos groupes.' 
            : 'Rejoignez Planif\'Potes pour organiser vos événements.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="relative">
            <UserIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Votre Prénom"
              required={!isLogin}
              className="w-full pl-10 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="relative">
          <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
          <input
            type="email"
            placeholder="Adresse Email"
            required
            className="w-full pl-10 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
          <input
            type="password"
            placeholder="Mot de passe"
            required
            className="w-full pl-10 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button 
          type="submit" 
          className="w-full rounded-xl py-3 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2" 
          size="lg"
          isLoading={loading}
        >
          {isLogin ? 'Se connecter' : "S'inscrire gratuitement"}
          {!loading && <ArrowRight className="w-5 h-5" />}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-600">
          {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 font-bold text-primary hover:underline focus:outline-none"
          >
            {isLogin ? "Créer un compte" : "Se connecter"}
          </button>
        </p>
      </div>
    </div>
  );
};