import React, { useState } from 'react';
import Calendar from './Calendar';
import TaskList from './TaskList';
import SettingsModal from './SettingsModal';
import TaskPlanner from './TaskPlanner';
import WeeklyPlanner from './WeeklyPlanner';
import { LogOut, Flower2, LayoutDashboard, CheckSquare, Settings, CalendarDays, CalendarRange } from 'lucide-react';
import { format } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface DashboardProps {
  username: string;
  onLogout: () => void;
}

export default function Dashboard({ username, onLogout }: DashboardProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner'>('dashboard');
  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('monthly');
  const [tasks, setTasks] = useLocalStorage<any[]>('daybloom_tasks', []);

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayTasks = tasks.filter(t => t.dateStr === dateStr);
  const completedTasks = dayTasks.filter(t => t.completed).length;
  const totalTasks = dayTasks.length;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t: any) => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const togglePin = (id: string) => {
    setTasks(tasks.map((t: any) => t.id === id ? { ...t, pinned: !t.pinned } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t: any) => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FAF5FF] font-sans text-slate-800 flex flex-col transition-colors duration-500">
      <header className="bg-white/60 backdrop-blur-md border-b border-purple-100 flex p-6 sticky top-0 z-10 transition-colors duration-500">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-pink-300 to-purple-400 rounded-xl flex items-center justify-center shadow-sm">
              <Flower2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-purple-900">DayBloom</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline font-medium text-slate-500 bg-purple-50 px-4 py-2 rounded-xl transition-colors duration-500">
              Hi, {username}
            </span>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={onLogout}
              className="p-2 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-72 lg:w-72 flex-shrink-0 flex flex-col gap-6">
          <nav className="bg-white rounded-3xl shadow-sm border border-purple-50 p-4 flex flex-col gap-2">
            <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-3 p-3 rounded-2xl font-bold transition-colors text-left ${activeTab === 'dashboard' ? 'bg-purple-50 text-purple-700' : 'text-slate-500 hover:bg-purple-50/50 hover:text-purple-600'}`}>
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </button>
            <button onClick={() => setActiveTab('planner')} className={`flex items-center gap-3 p-3 rounded-2xl font-bold transition-colors text-left ${activeTab === 'planner' ? 'bg-purple-50 text-purple-700' : 'text-slate-500 hover:bg-purple-50/50 hover:text-purple-600'}`}>
              <CheckSquare className="w-5 h-5" />
              Task Planner
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="flex items-center gap-3 p-3 text-slate-500 hover:bg-purple-50/50 hover:text-purple-600 rounded-2xl font-medium transition-colors text-left">
              <Settings className="w-5 h-5" />
              Settings
            </button>
          </nav>

          {activeTab === 'dashboard' && (
            <div className="bg-white rounded-3xl shadow-sm border border-purple-50 p-6 relative overflow-hidden transition-colors duration-500">
              <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
              
              <div className="mt-4 p-4 bg-purple-50 rounded-2xl border border-purple-100">
                <p className="text-xs font-bold text-purple-900 mb-2">Daily Progress</p>
                <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-purple-100/50 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-700 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-[10px] uppercase font-bold text-slate-400">
                    {totalTasks === 0 
                      ? 'No tasks yet' 
                      : `${completedTasks} of ${totalTasks} tasks completed`}
                  </p>
                  <p className="text-[10px] font-bold text-purple-400 uppercase">
                    {progressPercent}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </aside>

        <section className="flex-1 min-w-0">
          {activeTab === 'dashboard' ? (
            <div className="bg-white rounded-3xl shadow-sm border border-purple-50 p-8 h-[calc(100vh-160px)] min-h-[500px] flex flex-col relative overflow-hidden">
              <div className="mb-8 flex justify-between items-start gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                    {format(selectedDate, 'EEEE')} 🌸
                  </h2>
                  <p className="text-slate-500 font-medium">
                    {format(selectedDate, 'MMMM d, yyyy')}
                  </p>
                </div>
                
                <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                  <button 
                    onClick={() => setViewMode('monthly')} 
                    className={`flex items-center gap-2 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${viewMode === 'monthly' ? 'bg-white text-purple-700 shadow-sm border border-purple-100/50' : 'text-slate-500 hover:text-purple-600 hover:bg-white/50'}`}
                  >
                    <CalendarDays className="w-4 h-4" />
                    Month View
                  </button>
                  <button 
                    onClick={() => setViewMode('weekly')} 
                    className={`flex items-center gap-2 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${viewMode === 'weekly' ? 'bg-white text-purple-700 shadow-sm border border-purple-100/50' : 'text-slate-500 hover:text-purple-600 hover:bg-white/50'}`}
                  >
                    <CalendarRange className="w-4 h-4" />
                    Week View
                  </button>
                </div>
              </div>
              
              {viewMode === 'monthly' ? (
                <TaskList selectedDate={selectedDate} />
              ) : (
                <WeeklyPlanner 
                  selectedDate={selectedDate} 
                  tasks={tasks}
                  onSelectDate={setSelectedDate}
                  onToggleTask={toggleTask}
                  onTogglePin={togglePin}
                  onDeleteTask={deleteTask}
                />
              )}
            </div>
          ) : (
            <TaskPlanner />
          )}
        </section>
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}
