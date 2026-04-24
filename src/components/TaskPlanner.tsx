import React, { useState } from 'react';
import { Check, Trash2, Plus, Clock, Calendar as CalendarIcon, Flag, Edit2, CheckSquare, Flower2, Pin } from 'lucide-react';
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
}

export default function TaskPlanner() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('daybloom_tasks', []);
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [taskName, setTaskName] = useState('');
  const [taskDate, setTaskDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [priority, setPriority] = useState<Priority>('low');

  // Filter State
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [showSuggestions, setShowSuggestions] = useState(false);
  const commonTasks = ['Study Session', 'Gym Workout', 'Read a Book', 'Grocery Shopping', 'Do Laundry', 'Call Family', 'Pay Bills', 'Reply Emails'];
  const filteredSuggestions = commonTasks.filter(t => t.toLowerCase().includes(taskName.toLowerCase()) && t.toLowerCase() !== taskName.toLowerCase());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    if (startTime && endTime && endTime <= startTime) {
      alert('End time must be after start time');
      return;
    }

    if (editingId) {
      setTasks(tasks.map((t: Task) => t.id === editingId ? {
        ...t,
        text: taskName.trim(),
        dateStr: taskDate,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        priority
      } : t));
      setEditingId(null);
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        dateStr: taskDate,
        text: taskName.trim(),
        completed: false,
        priority: priority,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
      };
      setTasks([...tasks, newTask]);
    }

    // Reset Form
    setTaskName('');
    setStartTime('');
    setEndTime('');
    setPriority('low');
  };

  const handleEdit = (task: Task) => {
    setEditingId(task.id);
    setTaskName(task.text);
    setTaskDate(task.dateStr);
    setStartTime(task.startTime || '');
    setEndTime(task.endTime || '');
    setPriority(task.priority || 'low');
    
    // Auto switch filter to the date being edited
    setFilterDate(task.dateStr);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTaskName('');
    setStartTime('');
    setEndTime('');
    setPriority('low');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t: Task) => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const togglePin = (id: string) => {
    setTasks(tasks.map((t: Task) => t.id === id ? { ...t, pinned: !t.pinned } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t: Task) => t.id !== id));
  };

  const dayTasksList = tasks.filter((t: Task) => t.dateStr === filterDate);
  const completedTasksCount = dayTasksList.filter((t: Task) => t.completed).length;
  const totalTasksCount = dayTasksList.length;
  const progressPercentVal = totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100);

  let filteredTasks = dayTasksList;
  
  if (filterPriority !== 'all') {
    filteredTasks = filteredTasks.filter((t: Task) => t.priority === filterPriority);
  }

  if (filterStatus !== 'all') {
    filteredTasks = filteredTasks.filter((t: Task) => t.completed === (filterStatus === 'completed'));
  }

  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    filteredTasks = filteredTasks.filter((t: Task) => t.text.toLowerCase().includes(query));
  }

  filteredTasks = filteredTasks.sort((a: Task, b: Task) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const timeA = a.startTime || '24:00';
    const timeB = b.startTime || '24:00';
    return timeA.localeCompare(timeB);
  });

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-160px)] min-h-[500px]">
      
      {/* Top Input Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-purple-50 p-6 sm:p-8 flex-shrink-0 transition-colors duration-500">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
          {editingId ? <><Edit2 className="w-6 h-6 text-purple-500"/> Edit Task</> : <><CheckSquare className="w-6 h-6 text-purple-500" /> Plan a Task</>}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <input 
              type="text"
              value={taskName}
              onChange={(e) => {
                setTaskName(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="What needs to be done?"
              className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 focus:border-purple-200 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-slate-800 font-medium relative z-10"
              required
            />
            {showSuggestions && taskName.trim() && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-purple-50 p-2 z-20 max-h-40 overflow-y-auto custom-scrollbar">
                {filteredSuggestions.map((suggestion, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setTaskName(suggestion);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-purple-50 rounded-lg text-sm font-medium text-slate-600 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[140px] flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 focus-within:border-purple-200 focus-within:bg-white transition-all">
              <CalendarIcon className="w-4 h-4 text-purple-400 shrink-0" />
              <input 
                type="date" 
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-600 outline-none w-full cursor-pointer"
                required
              />
            </div>
            
            <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 focus-within:border-purple-200 focus-within:bg-white transition-all">
              <Clock className="w-4 h-4 text-purple-400 shrink-0" />
              <input 
                type="time" 
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-600 outline-none w-full cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-400 uppercase mx-1">to</span>
              <input 
                type="time" 
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-600 outline-none w-full cursor-pointer"
              />
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-2 flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-slate-400" />
              <div className="flex gap-1.5 flex-wrap">
                {(['low', 'medium', 'high'] as Priority[]).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition-colors ${
                      priority === p 
                        ? p === 'high' ? 'bg-red-100 text-red-600' : p === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                        : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm transition-colors"
                >
                  Cancel
                </button>
              )}
              <button 
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-purple-400 to-pink-400 text-white font-bold text-sm rounded-xl flex items-center justify-center hover:scale-[1.02] shadow-lg shadow-purple-200 gap-2 transition-transform"
              >
                {editingId ? <><Check className="w-4 h-4"/> Update Task</> : <><Plus className="w-4 h-4"/> Add Task</>}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* List Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-purple-50 p-6 sm:p-8 flex-1 flex flex-col min-h-0 transition-colors duration-500">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Your Tasks</h2>
              {totalTasksCount > 0 && (
                <div className="flex flex-col gap-1 min-w-[200px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      {completedTasksCount} of {totalTasksCount} tasks completed
                    </span>
                    <span className="text-[10px] font-bold text-purple-400 uppercase">
                      {progressPercentVal}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-500 ease-out"
                      style={{ width: `${progressPercentVal}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-[200px] max-w-md relative">
              <input 
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 focus:border-purple-200 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-slate-800 text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2 border-r border-slate-200 pr-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:inline">Status: </span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-1.5 bg-white text-slate-600 font-bold text-xs rounded-lg border border-slate-100 outline-none cursor-pointer appearance-none text-center min-w-[70px]"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="flex items-center gap-2 border-r border-slate-200 pr-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:inline">Priority: </span>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as any)}
                className="px-3 py-1.5 bg-white text-slate-600 font-bold text-xs rounded-lg border border-slate-100 outline-none cursor-pointer appearance-none text-center min-w-[70px]"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:inline">Date: </span>
              <input 
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="px-3 py-1.5 bg-white text-purple-600 font-bold text-xs rounded-lg border border-purple-100 outline-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
          {filteredTasks.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4 min-h-[200px]"
            >
              <div className="w-16 h-16 rounded-full bg-purple-50/50 flex items-center justify-center border border-purple-100">
                <Flower2 className="w-8 h-8 text-purple-300" />
              </div>
              <p className="font-medium text-slate-400">No tasks found for this day.</p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task: Task) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={task.id} 
                  className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
                    task.completed 
                      ? 'bg-slate-50 border-slate-100' 
                      : 'bg-purple-50/50 border-purple-100 hover:bg-white hover:shadow-sm'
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
                    <div className={`flex items-center gap-3 text-xs font-medium ${task.completed ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" />
                        {task.dateStr}
                      </span>
                      {(task.startTime || task.endTime) && (
                        <span className="flex items-center gap-1">
                          <Clock className={`w-3 h-3 ${task.completed ? 'text-slate-400' : 'text-purple-400'}`} />
                          {task.startTime && task.endTime 
                            ? `${task.startTime} - ${task.endTime}`
                            : task.startTime || task.endTime}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={() => togglePin(task.id)}
                      className={`p-2 rounded-lg transition-colors ${task.pinned ? 'text-purple-600 bg-purple-100 opacity-100' : 'text-slate-400 hover:text-purple-600 hover:bg-purple-100'}`}
                      title={task.pinned ? "Unpin task" : "Pin task"}
                    >
                      <Pin className={`w-4 h-4 ${task.pinned ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(task)}
                      className="text-slate-400 hover:text-purple-600 p-2 rounded-lg hover:bg-purple-100 transition-colors"
                      title="Edit task"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors"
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
    </div>
  );
}
