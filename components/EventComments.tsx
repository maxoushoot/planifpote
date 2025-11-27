
import React, { useState, useRef, useEffect } from 'react';
import { Comment, User } from '../types';
import { Send, MessageSquare, Smile, Lock, Crown } from 'lucide-react';
import { Button } from './Button';

interface EventCommentsProps {
  comments: Comment[];
  currentUser: User;
  onAddComment: (text: string) => void;
  onOpenPricing: () => void; // Trigger pour l'upsell
}

const FREE_STICKERS = ['👍', '👋', '🎉', '😂', '❤️', '🔥', '🍕', '🍻'];
const PREMIUM_STICKERS = ['🚀', '💎', '🦁', '🦄', '🧘‍♀️', '🎰', '🚁', '🏝️', '🍾', '👑', '💸', '🏎️'];

export const EventComments: React.FC<EventCommentsProps> = ({ comments, currentUser, onAddComment, onOpenPricing }) => {
  const [text, setText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isPremium = currentUser.tier === 'PREMIUM';

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments, showStickers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(text);
    setText('');
    setShowStickers(false);
  };

  const handleStickerClick = (sticker: string, isLocked: boolean) => {
    if (isLocked) {
      onOpenPricing();
    } else {
      onAddComment(sticker); // Envoi direct du sticker comme message
      setShowStickers(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[550px] relative overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/80 backdrop-blur-sm z-10">
        <MessageSquare className="w-5 h-5 text-indigo-500" />
        <h3 className="font-bold text-slate-800">Discussion</h3>
        <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
            {comments.length}
        </span>
      </div>
      
      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30" onClick={() => setShowStickers(false)}>
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3">
               <MessageSquare className="w-8 h-8 opacity-20" />
            </div>
            <p>Lancez la discussion !</p>
          </div>
        ) : (
          comments.map((comment) => {
            const isMe = comment.userId === currentUser.id;
            // Check if comment is a single sticker (simple heuristic: generic emoji regex or just length check for demo)
            const isSticker = comment.text.length <= 4 && /\p{Extended_Pictographic}/u.test(comment.text);

            return (
              <div key={comment.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                <div className={`max-w-[85%] ${isSticker ? 'bg-transparent' : isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'} rounded-2xl px-4 py-3 shadow-sm`}>
                  {!isMe && !isSticker && <div className="text-[10px] font-bold mb-1 opacity-60 uppercase tracking-wide">{comment.userName}</div>}
                  
                  {isSticker ? (
                    <div className="text-6xl drop-shadow-md transform hover:scale-110 transition-transform cursor-pointer" title={new Date(comment.timestamp).toLocaleTimeString()}>
                      {comment.text}
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed">{comment.text}</p>
                  )}
                  
                  {!isSticker && (
                    <div className={`text-[9px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-300'}`}>
                      {new Date(comment.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Sticker Drawer */}
      <div className={`bg-white border-t border-slate-100 transition-all duration-300 overflow-hidden ${showStickers ? 'h-48' : 'h-0'}`}>
         <div className="p-2 overflow-y-auto h-full pb-8">
            <p className="text-xs font-bold text-slate-400 uppercase mb-2 px-2">Gratuits</p>
            <div className="grid grid-cols-8 gap-2 mb-4 px-2">
               {FREE_STICKERS.map(s => (
                  <button key={s} onClick={() => handleStickerClick(s, false)} className="text-2xl hover:bg-slate-100 rounded-lg p-1 transition-colors">{s}</button>
               ))}
            </div>
            
            <div className="flex items-center justify-between px-2 mb-2">
               <p className="text-xs font-bold text-indigo-500 uppercase flex items-center gap-1">
                  <Crown className="w-3 h-3" /> Premium
               </p>
               {!isPremium && <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Verrouillé</span>}
            </div>
            <div className="grid grid-cols-8 gap-2 px-2 relative">
               {PREMIUM_STICKERS.map(s => (
                  <button 
                    key={s} 
                    onClick={() => handleStickerClick(s, !isPremium)} 
                    className={`text-2xl rounded-lg p-1 transition-all relative ${!isPremium ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:bg-indigo-50 cursor-pointer'}`}
                  >
                    {s}
                    {!isPremium && (
                       <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                          <Lock className="w-3 h-3 text-slate-400" />
                       </div>
                    )}
                  </button>
               ))}
            </div>
         </div>
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
        <button 
          type="button"
          onClick={() => setShowStickers(!showStickers)}
          className={`p-2 rounded-full transition-colors ${showStickers ? 'bg-indigo-100 text-primary' : 'text-slate-400 hover:bg-slate-100'}`}
        >
           <Smile className="w-6 h-6" />
        </button>
        
        <input 
          type="text" 
          className="flex-1 bg-slate-100 border-0 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          placeholder="Message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setShowStickers(false)}
        />
        
        <Button 
          size="sm" 
          type="submit" 
          disabled={!text.trim()} 
          className={`rounded-full w-11 h-11 p-0 flex items-center justify-center transition-all ${text.trim() ? 'scale-100 opacity-100' : 'scale-90 opacity-50'}`}
        >
          <Send className="w-5 h-5 ml-0.5" />
        </Button>
      </form>
    </div>
  );
};
