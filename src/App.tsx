import { useState, useEffect } from 'react';
import { Activity, Dumbbell, Apple, Bot, LayoutDashboard, Settings, LogOut, Users, FileText, Scale } from 'lucide-react';
import { ArmCurlIcon } from './components/ArmCurlIcon';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

import { auth, signInWithGoogle, logout, db } from './lib/firebase';
import { useAuthStore } from './lib/store';

import Dashboard from './components/Dashboard';
import WorkoutTracker from './components/WorkoutTracker';
import NutritionVision from './components/NutritionVision';
import AICoach from './components/AICoach';
import BodyMetrics from './components/BodyMetrics';
import SocialGroups from './components/SocialGroups';
import Reports from './components/Reports';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const { user, loading, setUser, setLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'workout' | 'nutrition' | 'coach' | 'metrics' | 'social' | 'reports'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Save login data/profile to firestore
        try {
          await setDoc(doc(db, 'users', user.uid), {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            lastLogin: new Date().toISOString()
          }, { merge: true });
        } catch (error) {
          console.error("Error saving user data:", error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [setUser, setLoading]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950 text-emerald-500">
        <ArmCurlIcon className="w-12 h-12 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950 font-sans text-zinc-50">
        <div className="max-w-md w-full p-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 space-y-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-center">
             <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-zinc-950">
               <ArmCurlIcon className="w-10 h-10" />
             </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">FitPlus</h1>
            <p className="text-zinc-400 text-sm">Your comprehensive, AI-powered workout and nutrition ecosystem.</p>
          </div>
          <button 
            onClick={signInWithGoogle}
            className="w-full py-3.5 rounded-xl bg-zinc-100 text-zinc-900 font-bold hover:bg-white transition-colors flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workout', label: 'Workout Tracker', icon: Dumbbell },
    { id: 'metrics', label: 'Body Metrics', icon: Scale },
    { id: 'nutrition', label: 'Calorie Tracker', icon: Apple },
    { id: 'coach', label: 'AI Coach', icon: Bot },
    { id: 'social', label: 'Social & Groups', icon: Users },
    { id: 'reports', label: 'PDF Reports', icon: FileText },
  ] as const;

  return (
    <div className="flex h-screen w-full bg-zinc-950 overflow-hidden font-sans text-zinc-50">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-zinc-800 bg-zinc-900/50 hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-zinc-950">
            <ArmCurlIcon className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight">FitPlus</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                activeTab === item.id 
                  ? "bg-emerald-500/10 text-emerald-400" 
                  : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-zinc-800">
           <div className="flex items-center gap-3 px-3 py-2 mb-2">
             <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}`} className="w-8 h-8 rounded-full bg-zinc-800" alt="Profile" />
             <div className="overflow-hidden">
               <p className="text-sm font-medium truncate">{user.displayName || 'User'}</p>
               <p className="text-xs text-zinc-500 truncate">{user.email}</p>
             </div>
           </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto bg-zinc-950">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900/50">
           <div className="flex items-center gap-2">
            <ArmCurlIcon className="w-5 h-5 text-emerald-500" />
            <span className="font-semibold">FitPlus</span>
          </div>
          <select 
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as any)}
            className="bg-zinc-800 border-none rounded-md text-sm px-3 py-1.5 focus:ring-1 focus:ring-emerald-500 outline-none"
          >
            {navItems.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
          </select>
        </header>

        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'workout' && <WorkoutTracker />}
          {activeTab === 'metrics' && <BodyMetrics />}
          {activeTab === 'nutrition' && <NutritionVision />}
          {activeTab === 'coach' && <AICoach />}
          {activeTab === 'social' && <SocialGroups />}
          {activeTab === 'reports' && <Reports />}
        </div>
      </main>
    </div>
  );
}
