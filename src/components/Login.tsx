import React, { useState } from 'react';
import { Sparkles, Mail, Lock } from 'lucide-react';

export default function Login({ onLogin }: { onLogin: (name: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && password.trim()) {
      // Extract a display name from the email for the dashboard
      const displayName = email.split('@')[0];
      onLogin(displayName.charAt(0).toUpperCase() + displayName.slice(1));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF5FF] via-purple-50 to-pink-50 flex flex-col justify-center items-center p-4 font-sans text-slate-800">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-purple-200/50 border border-purple-100 p-10 text-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-300"></div>
        
        <div className="flex justify-center mb-8 mt-2">
          <div className="bg-gradient-to-tr from-pink-300 to-purple-400 p-4 rounded-2xl shadow-lg shadow-pink-200 transform group-hover:scale-105 transition-transform duration-500">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl font-extrabold text-purple-900 mb-2 tracking-tight">DayBloom</h1>
        <p className="text-slate-500 mb-8 font-medium">Log in to plan your perfect day.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="relative group/input">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-purple-300 group-focus-within/input:text-purple-500 transition-colors" />
            </div>
            <input 
              type="email" 
              placeholder="Email address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-xl bg-purple-50/50 border border-purple-100 focus:bg-white focus:ring-2 focus:ring-purple-300 outline-none transition-all text-slate-800 placeholder:text-slate-400 font-medium"
              required
              autoFocus
            />
          </div>

          <div className="relative group/input">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-purple-300 group-focus-within/input:text-purple-500 transition-colors" />
            </div>
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-5 py-4 rounded-xl bg-purple-50/50 border border-purple-100 focus:bg-white focus:ring-2 focus:ring-purple-300 outline-none transition-all text-slate-800 placeholder:text-slate-400 font-medium"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full mt-2 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg shadow-lg shadow-pink-200 hover:shadow-xl hover:shadow-pink-300/80 transition-all transform hover:-translate-y-1 focus:ring-4 focus:ring-purple-200"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
