
import React, { useState } from 'react';
import { Button } from './Button';
import { Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

interface AuthFormsProps {
  onLogin: (email: string, name: string) => void;
}

export const AuthForms: React.FC<AuthFormsProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const finalName = name || email.split('@')[0]; 
      onLogin(email, finalName);
    }, 1000);
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    setSocialLoading(provider);
    setTimeout(() => {
      setSocialLoading(null);
      if (provider === 'google') {
        onLogin('user@gmail.com', 'Google User');
      } else {
        onLogin('user@icloud.com', 'Apple User');
      }
    }, 1500);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-500">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {isLogin ? 'Bon retour parmi nous !' : 'Créer un compte'}
        </h2>
        <p className="text-slate-500 text-sm">
          {isLogin 
            ? 'Connectez-vous pour accéder à vos groupes.' 
            : 'Rejoignez Planif\'Potes pour organiser vos événements.'}
        </p>
      </div>

      <div className="space-y-3 mb-6">
        <button 
          onClick={() => handleSocialLogin('google')}
          disabled={!!socialLoading}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors bg-white text-slate-700 font-medium relative overflow-hidden"
        >
          {socialLoading === 'google' ? (
            <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span>Continuer avec Google</span>
            </>
          )}
        </button>

        <button 
          onClick={() => handleSocialLogin('apple')}
          disabled={!!socialLoading}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-black text-white rounded-xl hover:bg-slate-800 transition-colors font-medium"
        >
          {socialLoading === 'apple' ? (
             <div className="w-5 h-5 border-2 border-slate-500 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.05 3.96-.95 1.25.06 2.48.56 3.33 1.48-2.67 1.8-2.14 5.92.56 7.29-.5 1.68-1.5 3.32-2.93 4.41zm-4.3-17.7c.65 0 1.6.35 2.17.92.74.83.68 2.38 0 3.2-.59.7-1.8.85-2.5.25-.74-.53-1.07-2.15 0-4.37h.33z"/>
              </svg>
              <span>Continuer avec Apple</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="h-px bg-slate-200 flex-1"></div>
        <span className="text-xs text-slate-400 font-medium uppercase">Ou par email</span>
        <div className="h-px bg-slate-200 flex-1"></div>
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
