
import React, { useState } from 'react';
import { Task, User } from '../types';
import { Plus, ShoppingBag, Coffee, Car, Box, Check, X, User as UserIcon } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

interface TaskBoardProps {
  tasks: Task[];
  currentUser: User;
  onAddTask: (label: string, category: Task['category']) => void;
  onAssignTask: (taskId: string) => void;
  onUnassignTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  isCreator: boolean;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ 
  tasks, 
  currentUser, 
  onAddTask, 
  onAssignTask, 
  onUnassignTask, 
  onDeleteTask,
  isCreator 
}) => {
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newCategory, setNewCategory] = useState<Task['category']>('FOOD');
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = () => {
    if (!newTaskLabel.trim()) return;
    onAddTask(newTaskLabel, newCategory);
    setNewTaskLabel('');
    setShowAdd(false);
  };

  const categories = {
    'FOOD': { label: 'Nourriture', icon: ShoppingBag, color: 'text-orange-500 bg-orange-50' },
    'DRINK': { label: 'Boissons', icon: Coffee, color: 'text-blue-500 bg-blue-50' },
    'TRANSPORT': { label: 'Transport', icon: Car, color: 'text-purple-500 bg-purple-50' },
    'OTHER': { label: 'Autre', icon: Box, color: 'text-slate-500 bg-slate-50' },
  };

  // Sort: Unassigned first, then assigned
  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.assignedToUserId && b.assignedToUserId) return -1;
    if (a.assignedToUserId && !b.assignedToUserId) return 1;
    return 0;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full min-h-[400px]">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-800">Qui amène quoi ?</h3>
          <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">
            {tasks.filter(t => t.assignedToUserId).length}/{tasks.length}
          </span>
        </div>
        {!showAdd && (
          <Button size="sm" variant="ghost" onClick={() => setShowAdd(true)} className="text-primary hover:bg-indigo-50">
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {showAdd && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 animate-in fade-in slide-in-from-top-2">
            <Input 
              label="Quoi ?" 
              placeholder="Ex: 3 packs de bière, Chips..." 
              value={newTaskLabel}
              onChange={(e) => setNewTaskLabel(e.target.value)}
              autoFocus
            />
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {Object.entries(categories).map(([key, config]) => {
                const Icon = config.icon;
                const isSelected = newCategory === key;
                return (
                  <button
                    key={key}
                    onClick={() => setNewCategory(key as any)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all border
                      ${isSelected 
                        ? 'border-primary bg-primary text-white shadow-md' 
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    <Icon className="w-3 h-3" />
                    {config.label}
                  </button>
                )
              })}
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Annuler</Button>
              <Button size="sm" onClick={handleAdd} disabled={!newTaskLabel.trim()}>Ajouter</Button>
            </div>
          </div>
        )}

        {tasks.length === 0 && !showAdd ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm py-10">
            <ShoppingBag className="w-10 h-10 mb-2 opacity-20" />
            <p>Rien à apporter pour l'instant.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setShowAdd(true)}>
              Ajouter un élément
            </Button>
          </div>
        ) : (
          sortedTasks.map(task => {
            const CategoryIcon = categories[task.category].icon;
            const isAssignedToMe = task.assignedToUserId === currentUser.id;
            const isAssigned = !!task.assignedToUserId;

            return (
              <div 
                key={task.id} 
                className={`p-3 rounded-lg border transition-all group relative
                  ${isAssignedToMe 
                    ? 'bg-indigo-50 border-indigo-200' 
                    : isAssigned 
                      ? 'bg-slate-50 border-slate-200 opacity-75' 
                      : 'bg-white border-slate-200 hover:border-primary/50 hover:shadow-sm'
                  }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${categories[task.category].color}`}>
                      <CategoryIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${isAssigned && !isAssignedToMe ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-800'}`}>
                        {task.label}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                         {isAssigned ? (
                           <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 font-medium
                             ${isAssignedToMe ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-200 text-slate-600'}`}>
                             <UserIcon className="w-3 h-3" />
                             {isAssignedToMe ? 'Moi' : task.assignedToUserName}
                           </span>
                         ) : (
                           <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full font-medium">
                             Libre
                           </span>
                         )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {!isAssigned && (
                      <Button size="sm" onClick={() => onAssignTask(task.id)} className="h-7 text-xs px-2">
                        Je prends
                      </Button>
                    )}
                    {isAssignedToMe && (
                      <Button size="sm" variant="outline" onClick={() => onUnassignTask(task.id)} className="h-7 text-xs px-2 text-red-500 hover:bg-red-50 border-red-100">
                        Annuler
                      </Button>
                    )}
                    {/* Delete button only for creator or if unassigned */}
                    {(isCreator || (!isAssigned)) && (
                       <button 
                         onClick={() => onDeleteTask(task.id)}
                         className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                         title="Supprimer"
                       >
                         <X className="w-4 h-4" />
                       </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
