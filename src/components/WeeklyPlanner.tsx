import React from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { Check, Clock, Edit2, Trash2, Pin } from 'lucide-react';

interface WeeklyPlannerProps {
  selectedDate: Date;
  tasks: any[];
  onSelectDate: (date: Date) => void;
  onToggleTask: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask?: (task: any) => void;
}

export default function WeeklyPlanner({ selectedDate, tasks, onSelectDate, onToggleTask, onTogglePin, onDeleteTask }: WeeklyPlannerProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 }); // Sunday as start
  const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Week of {format(weekStart, 'MMM d, yyyy')}
        </h2>
      </div>
      
      <div className="flex-1 overflow-x-auto custom-scrollbar-horizontal pb-4 flex gap-4 min-w-0">
        {days.map((day, index) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayTasks = tasks.filter(t => t.dateStr === dateStr).sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            const timeA = a.startTime || '24:00';
            const timeB = b.startTime || '24:00';
            return timeA.localeCompare(timeB);
          });
          const isTdy = isToday(day);
          const isSelected = isSameDay(day, selectedDate);

          return (
            <div 
              key={index} 
              className={`flex-1 min-w-[200px] flex flex-col gap-3 rounded-2xl p-4 transition-colors duration-300 border ${
                isSelected ? 'border-purple-200 bg-purple-50/50' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
              }`}
              onClick={() => onSelectDate(day)}
            >
              <div className="flex justify-between items-center px-1">
                <span className="font-bold text-slate-500 uppercase text-xs">{format(day, 'EEE')}</span>
                <span className={`text-sm font-extrabold w-8 h-8 rounded-full flex items-center justify-center ${
                  isTdy ? 'bg-purple-600 text-white' : isSelected ? 'bg-purple-200 text-purple-700' : 'text-slate-700 bg-white shadow-sm'
                }`}>
                  {format(day, 'd')}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1 mt-2">
                {dayTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium text-center py-4">No tasks</p>
                ) : (
                  dayTasks.map(task => (
                    <div 
                      key={task.id}
                      className={`group p-3 rounded-xl border text-left transition-all relative ${
                        task.completed ? 'bg-slate-100/50 border-transparent opacity-60' : 'bg-white border-purple-100 hover:shadow-sm'
                      } ${task.pinned && !task.completed ? 'ring-1 ring-purple-300 ring-offset-1' : ''}`}
                    >
                      <button 
                        onClick={(e) => { e.stopPropagation(); onToggleTask(task.id); }}
                        className="absolute right-2 top-2 focus:outline-none"
                      >
                        {task.completed ? (
                          <div className="w-4 h-4 rounded text-pink-500 flex items-center justify-center">
                            <Check className="w-3 h-3" strokeWidth={3} />
                          </div>
                        ) : (
                          <div className="w-4 h-4 rounded border-2 border-purple-200" />
                        )}
                      </button>

                      <h4 className={`text-xs font-bold w-11/12 leading-tight pr-4 ${task.completed ? 'line-through text-slate-500' : 'text-slate-700'}`}>
                        {task.text}
                      </h4>
                      
                      <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                        {task.priority && !task.completed && (
                          <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            task.priority === 'high' ? 'bg-red-100 text-red-600' 
                            : task.priority === 'medium' ? 'bg-orange-100 text-orange-600' 
                            : 'bg-green-100 text-green-600'
                          }`}>
                            {task.priority.charAt(0)}
                          </span>
                        )}
                        {(task.startTime || task.endTime) && (
                          <span className={`text-[9px] font-medium flex items-center gap-0.5 ${task.completed ? 'text-slate-400' : 'text-purple-400'}`}>
                            <Clock className="w-2.5 h-2.5" />
                            {task.startTime || '?'} - {task.endTime || '?'}
                          </span>
                        )}
                      </div>
                      <div className="absolute top-2 right-8 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onTogglePin(task.id); }}
                          className={`text-slate-300 hover:text-purple-500 transition-colors ${task.pinned ? 'text-purple-500 opacity-100' : ''}`}
                          title={task.pinned ? "Unpin task" : "Pin task"}
                        >
                          <Pin className={`w-3 h-3 ${task.pinned ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                        className="absolute bottom-2 right-2 text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete task"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
