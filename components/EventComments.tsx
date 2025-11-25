import React, { useState, useRef, useEffect } from 'react';
import { Comment, User } from '../types';
import { Send, MessageSquare } from 'lucide-react';
import { Button } from './Button';

interface EventCommentsProps {
  comments: Comment[];
  currentUser: User;
  onAddComment: (text: string) => void;
}

export const EventComments: React.FC<EventCommentsProps> = ({ comments, currentUser, onAddComment }) => {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(text);
    setText('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
      <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50 rounded-t-xl">
        <MessageSquare className="w-5 h-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-800">Discussion</h3>
        <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">
            {comments.length}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
            <MessageSquare className="w-10 h-10 mb-2 opacity-20" />
            <p>Démarrez la conversation !</p>
          </div>
        ) : (
          comments.map((comment) => {
            const isMe = comment.userId === currentUser.id;
            return (
              <div key={comment.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'}`}>
                  {!isMe && <div className="text-xs font-bold mb-1 opacity-70">{comment.userName}</div>}
                  <p className="text-sm">{comment.text}</p>
                  <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {new Date(comment.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-100 bg-slate-50 rounded-b-xl flex gap-2">
        <input 
          type="text" 
          className="flex-1 border border-slate-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Écrire un message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button size="sm" type="submit" disabled={!text.trim()} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
          <Send className="w-4 h-4 ml-0.5" />
        </Button>
      </form>
    </div>
  );
};
