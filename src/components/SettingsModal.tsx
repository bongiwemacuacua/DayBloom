import React, { useEffect } from 'react';
import { X, Moon, Sun, Bell, Trash2, Palette } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export type ThemeColor = 'lavender' | 'pink' | 'peach';

export interface AppSettings {
  darkMode: boolean;
  theme: ThemeColor;
  notifications: boolean;
}

export const defaultSettings: AppSettings = {
  darkMode: false,
  theme: 'lavender',
  notifications: true,
};

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [settings, setSettings] = useLocalStorage<AppSettings>('daybloom_settings', defaultSettings);
  const [tasks, setTasks] = useLocalStorage<any[]>('daybloom_tasks', []);
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-dark', settings.darkMode ? 'true' : 'false');
  }, [settings.theme, settings.darkMode]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleClear = () => {
    setTasks([]);
    setShowClearConfirm(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-xl shadow-purple-900/5 border border-purple-50 z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Settings</h2>
              <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-50 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Appearance */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4" /> Appearance
                </h3>
                
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                  <span className="text-sm font-bold text-slate-700">Dark Mode</span>
                  <button 
                    onClick={() => updateSetting('darkMode', !settings.darkMode)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${settings.darkMode ? 'bg-purple-500' : 'bg-slate-300'}`}
                  >
                    <motion.div 
                      layout
                      className="absolute top-1 bottom-1 w-4 rounded-full bg-white shadow-sm flex items-center justify-center p-0.5"
                      initial={false}
                      animate={{ left: settings.darkMode ? 'calc(100% - 1.25rem)' : '0.25rem' }}
                    >
                      {settings.darkMode ? <Moon className="text-purple-500 w-3 h-3" /> : <Sun className="text-slate-400 w-3 h-3" />}
                    </motion.div>
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="text-sm font-bold text-slate-700 block">Theme Color</span>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => updateSetting('theme', 'lavender')}
                      className={`w-10 h-10 rounded-full bg-gradient-to-tr from-purple-400 to-pink-400 shadow-sm relative transition-all hover:scale-110 ${settings.theme === 'lavender' ? 'ring-4 ring-purple-100 scale-110' : ''}`}
                    />
                    <button 
                      onClick={() => updateSetting('theme', 'pink')}
                      className={`w-10 h-10 rounded-full bg-gradient-to-tr from-rose-400 to-pink-400 shadow-sm relative transition-all hover:scale-110 ${settings.theme === 'pink' ? 'ring-4 ring-pink-100 scale-110' : ''}`}
                    />
                    <button 
                      onClick={() => updateSetting('theme', 'peach')}
                      className={`w-10 h-10 rounded-full bg-gradient-to-tr from-orange-400 to-amber-300 shadow-sm relative transition-all hover:scale-110 ${settings.theme === 'peach' ? 'ring-4 ring-orange-100 scale-110' : ''}`}
                    />
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-4 h-4" /> Preferences
                </h3>
                
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                  <span className="text-sm font-bold text-slate-700">Notifications</span>
                  <button 
                    onClick={() => updateSetting('notifications', !settings.notifications)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${settings.notifications ? 'bg-green-400' : 'bg-slate-300'}`}
                  >
                    <motion.div 
                      layout
                      className="absolute top-1 bottom-1 w-4 rounded-full bg-white shadow-sm"
                      initial={false}
                      animate={{ left: settings.notifications ? 'calc(100% - 1.25rem)' : '0.25rem' }}
                    />
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="space-y-4 pt-4 border-t border-slate-50">
                {!showClearConfirm ? (
                  <button 
                    onClick={() => setShowClearConfirm(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 text-red-500 font-bold hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Clear All Tasks
                  </button>
                ) : (
                  <div className="p-4 rounded-2xl bg-red-50 flex flex-col gap-3">
                    <p className="text-sm font-bold text-red-600 text-center">Are you sure? This action cannot be undone.</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setShowClearConfirm(false)}
                        className="flex-1 py-2 rounded-xl bg-white text-slate-600 font-bold hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleClear}
                        className="flex-1 py-2 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors shadow-sm"
                      >
                        Yes, Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
