import React, { useState, useEffect } from 'react';
import { Check, Trash2, Plus, Circle, Flower2, Flag, Clock, Edit2, Pin } from 'lucide-react';
import { format } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { motion, AnimatePresence } from 'motion/react';

type Priority = 'low' | 'medium' | 'high';

interface Task {
  id: string;
  dateStr: string;
  text: string;
  completed: boolean;
  priority?: Priority;
  startTime?: string;
  endTime?: string;
  pinned?: boolean;
}

export default function TaskList({ selectedDate }: { selectedDate: Date }) {
  const [tasks, setTasks] = useLocalStorage<Task[]>('daybloom_tasks', []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formText, setFormText] = useState('');
  const [formPriority, setFormPriority] = useState<Priority>('low');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const [formDate, setFormDate] = useState(dateStr);
  const [sortBy, setSortBy] = useState<'time' | 'priority' | 'default'>('time');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');

  const [showSuggestions, setShowSuggestions] = useState(false);
  const commonTasks = ['Study Session', 'Gym Workout', 'Read a Book', 'Grocery Shopping', 'Do Laundry', 'Call Family', 'Pay Bills', 'Reply Emails'];
  const filteredSuggestions = commonTasks.filter(t => t.toLowerCase().includes(formText.toLowerCase()) && t.toLowerCase() !== formText.toLowerCase());

  useEffect(() => {
    if (!editingId) {
      setFormDate(format(selectedDate, 'yyyy-MM-dd'));
    }
  }, [selectedDate, editingId]);
  let dayTasks = tasks.filter(t => t.dateStr === dateStr);
  if (filterPriority !== 'all') {
    dayTasks = dayTasks.filter(t => t.priority === filterPriority);
  }

  if (sortBy === 'priority') {
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    dayTasks.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const weightA = priorityWeight[a.priority || 'low'];
      const weightB = priorityWeight[b.priority || 'low'];
      return weightB - weightA;
    });
  } else if (sortBy === 'time') {
    dayTasks.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const timeA = a.startTime || '24:00';
      const timeB = b.startTime || '24:00';
      return timeA.localeCompare(timeB);
    });
  } else {
    dayTasks.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return 0; // Default order is the order they were added
    });
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formText.trim()) return;
    
    if (formStartTime && formEndTime && formEndTime <= formStartTime) {
      alert("End time must be after start time");
      return;
    }

    if (editingId) {
      setTasks(tasks.map(t => t.id === editingId ? {
        ...t,
        text: formText.trim(),
        priority: formPriority,
        startTime: formStartTime || undefined,
        endTime: formEndTime || undefined,
        dateStr: formDate
      } : t));
      setEditingId(null);
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        dateStr: formDate,
        text: formText.trim(),
        completed: false,
        priority: formPriority,
        startTime: formStartTime || undefined,
        endTime: formEndTime || undefined,
      };
      setTasks([...tasks, newTask]);
    }
    
    setFormText('');
    setFormPriority('low');
    setFormStartTime('');
    setFormEndTime('');
    setFormDate(dateStr);
  };

  const handleEdit = (task: Task) => {
    setEditingId(task.id);
    setFormText(task.text);
    setFormPriority(task.priority || 'low');
    setFormStartTime(task.startTime || '');
    setFormEndTime(task.endTime || '');
    setFormDate(task.dateStr);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormText('');
    setFormPriority('low');
    setFormStartTime('');
    setFormEndTime('');
    setFormDate(dateStr);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const togglePin = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, pinned: !t.pinned } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 px-1 flex-wrap gap-2">
        <span className="text-xs font-bold text-slate-400 uppercase">{dayTasks.length} {dayTasks.length === 1 ? 'Task' : 'Tasks'}</span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Filter:</span>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as any)}
              className="text-xs bg-purple-50 text-purple-600 font-bold outline-none cursor-pointer px-2 py-1 rounded-md appearance-none text-center min-w-[70px]"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-purple-50 text-purple-600 font-bold outline-none cursor-pointer px-2 py-1 rounded-md appearance-none text-center min-w-[70px]"
            >
              <option value="time">Time</option>
              <option value="priority">Priority</option>
              <option value="default">Added</option>
            </select>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={`mb-6 flex flex-col gap-3 flex-shrink-0 ${editingId ? 'p-4 bg-purple-50 rounded-2xl border border-purple-100' : ''}`}>
        {editingId && <h3 className="text-sm font-bold text-purple-700 mb-1">Editing Task</h3>}
        <div className="relative">
          <input 
            type="text"
            value={formText}
            onChange={(e) => {
              setFormText(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="Add a new task..."
            className="w-full pl-5 pr-32 py-4 rounded-2xl bg-white border border-purple-50 focus:border-purple-200 outline-none transition-all placeholder:text-slate-400 text-slate-800 shadow-sm font-medium relative z-10"
          />
          {showSuggestions && formText.trim() && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-purple-50 p-2 z-20 max-h-40 overflow-y-auto custom-scrollbar">
              {filteredSuggestions.map((suggestion, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setFormText(suggestion);
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 rounded-lg text-sm font-medium text-slate-600 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          <button 
            type="submit"
            disabled={!formText.trim()}
            className="absolute right-2 top-2 bottom-2 px-4 bg-gradient-to-r from-purple-400 to-pink-400 text-white font-bold text-sm rounded-xl flex items-center justify-center hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-transform shadow-lg shadow-purple-200 gap-1"
          >
            {editingId ? <><Check className="w-4 h-4" /> Save</> : <><Plus className="w-4 h-4" /> Add Task</>}
          </button>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 items-center px-1">
          {editingId && (
            <div className="flex gap-2 items-center">
              <input 
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="text-xs bg-white text-slate-600 font-bold outline-none cursor-pointer px-2 py-1.5 rounded-lg border border-slate-100 placeholder:text-slate-400 focus:border-purple-200 transition-colors"
                required
              />
            </div>
          )}
          <div className="flex gap-2 items-center">
            <Flag className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">Priority:</span>
            {(['low', 'medium', 'high'] as Priority[]).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setFormPriority(p)}
                className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-colors ${
                  formPriority === p 
                    ? p === 'high' ? 'bg-red-100 text-red-600' : p === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                    : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex gap-2 items-center">
            <Clock className="w-4 h-4 text-slate-400" />
            <input 
              type="time" 
              value={formStartTime}
              onChange={(e) => setFormStartTime(e.target.value)}
              className="text-xs bg-white text-slate-600 font-bold outline-none cursor-pointer px-2 py-1.5 rounded-lg border border-slate-100 placeholder:text-slate-400 focus:border-purple-200 transition-colors"
            />
            <span className="text-[10px] font-bold text-slate-400 uppercase">to</span>
            <input 
              type="time" 
              value={formEndTime}
              onChange={(e) => setFormEndTime(e.target.value)}
              className="text-xs bg-white text-slate-600 font-bold outline-none cursor-pointer px-2 py-1.5 rounded-lg border border-slate-100 placeholder:text-slate-400 focus:border-purple-200 transition-colors"
            />
          </div>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="ml-auto text-xs font-bold text-slate-500 hover:text-slate-700 px-3 py-1.5 bg-white border border-slate-200 rounded-lg transition-colors"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {dayTasks.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4 min-h-[200px]"
          >
            <div className="w-16 h-16 rounded-full bg-purple-50/50 flex items-center justify-center border border-purple-100">
              <Flower2 className="w-8 h-8 text-purple-300" />
            </div>
            <p className="font-medium text-slate-400">No tasks scheduled for this day.</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {dayTasks.map(task => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                key={task.id} 
                className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
                  task.completed 
                    ? 'bg-slate-50 border-slate-100' 
                    : 'bg-purple-50/50 border-purple-100 hover:bg-white'
                } ${task.pinned ? 'ring-1 ring-purple-300 ring-offset-1' : ''}`}
              >
                <button 
                  onClick={() => toggleTask(task.id)}
                  className="flex-shrink-0 focus:outline-none"
                >
                  {task.completed ? (
                    <div className="w-6 h-6 rounded-lg bg-pink-400 flex items-center justify-center shadow-sm shadow-pink-200">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-lg border-2 border-purple-300 flex items-center justify-center group-hover:bg-white transition-colors" />
                  )}
                </button>
                
                <div className="flex-1 flex flex-col gap-1.5 overflow-hidden">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className={`text-sm font-bold transition-all duration-300 ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {task.text}
                    </h3>
                    {task.priority && !task.completed && (
                      <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-md shrink-0 ${
                        task.priority === 'high' ? 'bg-red-100 text-red-600' 
                        : task.priority === 'medium' ? 'bg-orange-100 text-orange-600' 
                        : 'bg-green-100 text-green-600'
                      }`}>
                        {task.priority}
                      </span>
                    )}
                  </div>
                  {(task.startTime || task.endTime) && (
                    <div className={`flex items-center gap-1.5 text-xs font-medium ${task.completed ? 'text-slate-400' : 'text-slate-500'}`}>
                      <Clock className={`w-3 h-3 ${task.completed ? 'text-slate-400' : 'text-purple-400'}`} />
                      <span>
                        {task.startTime && task.endTime 
                          ? `${task.startTime} - ${task.endTime}`
                          : task.startTime || task.endTime}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => togglePin(task.id)}
                    className={`p-2 rounded-lg transition-colors ${task.pinned ? 'text-purple-600 bg-purple-50 opacity-100' : 'text-slate-300 hover:text-purple-600 hover:bg-purple-50'}`}
                    title={task.pinned ? "Unpin task" : "Pin task"}
                  >
                    <Pin className={`w-4 h-4 ${task.pinned ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(task)}
                    className="text-slate-300 hover:text-purple-600 p-2 rounded-lg hover:bg-purple-50 transition-colors"
                    title="Edit task"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="text-slate-300 hover:text-red-400 p-2 rounded-lg hover:bg-red-50 transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

