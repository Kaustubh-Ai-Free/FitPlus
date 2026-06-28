import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, Loader2, Sparkles, Target, Activity, CheckCircle } from 'lucide-react';
import { cn } from '../App';
import { db } from '../lib/firebase';
import { useAuthStore } from '../lib/store';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function AICoach() {
  const [stats, setStats] = useState({
    age: '' as number | string,
    gender: 'Male',
    weight: '' as number | string,
    height: '' as number | string,
    bodyFat: '' as number | string,
    goal: 'Muscle gain',
    experience: 'Beginner',
  });
  
  const [loading, setLoading] = useState(false);
  const [planType, setPlanType] = useState<'workout' | 'nutrition'>('workout');
  const [response, setResponse] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const docRef = doc(db, 'ai_coach_stats', user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setStats(docSnap.data() as any);
      }
    };
    fetchStats();
  }, [user]);

  const saveStats = async () => {
    if (!user) return;
    await setDoc(doc(db, 'ai_coach_stats', user.uid), stats, { merge: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const generatePlan = async () => {
    await saveStats();
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stats, type: planType })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to generate plan. The AI service might be busy.');
      }
      const data = await res.json();
      setResponse(data.markdown);
    } catch (e: any) {
      setResponse('**Error:** ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 relative">
      {saved && (
        <div className="absolute top-0 right-0 z-50 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span>Profile saved successfully!</span>
        </div>
      )}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Bot className="w-8 h-8 text-emerald-500" />
          AI Fitness Coach
        </h1>
        <p className="text-zinc-400 mt-2">
          Get personalized workout programs and meal plans generated instantly based on your unique body metrics and goals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 space-y-6">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              Your Profile
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Age" value={stats.age} onChange={(e) => setStats({...stats, age: Number(e.target.value)})} type="number" />
                <Select label="Gender" value={stats.gender} onChange={(e) => setStats({...stats, gender: e.target.value})} options={['Male', 'Female', 'Other']} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Weight (kg)" value={stats.weight} onChange={(e) => setStats({...stats, weight: Number(e.target.value)})} type="number" />
                <Input label="Height (cm)" value={stats.height} onChange={(e) => setStats({...stats, height: Number(e.target.value)})} type="number" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Body Fat (%)" value={stats.bodyFat} onChange={(e) => setStats({...stats, bodyFat: Number(e.target.value)})} type="number" />
                <Select label="Experience" value={stats.experience} onChange={(e) => setStats({...stats, experience: e.target.value})} options={['Beginner', 'Intermediate', 'Advanced']} />
              </div>
              <Select 
                label="Primary Goal" 
                value={stats.goal} 
                onChange={(e) => setStats({...stats, goal: e.target.value})} 
                options={['Fat loss', 'Muscle gain', 'Body recomposition', 'Strength improvement', 'Endurance']} 
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPlanType('workout')}
              className={cn(
                "py-3 rounded-lg text-sm font-semibold transition-colors border",
                planType === 'workout' ? "bg-emerald-500 border-emerald-500 text-zinc-950" : "bg-zinc-900/50 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
              )}
            >
              Workout Plan
            </button>
            <button
              onClick={() => setPlanType('nutrition')}
              className={cn(
                "py-3 rounded-lg text-sm font-semibold transition-colors border",
                planType === 'nutrition' ? "bg-emerald-500 border-emerald-500 text-zinc-950" : "bg-zinc-900/50 border-zinc-800 hover:bg-zinc-800 text-zinc-300"
              )}
            >
              Nutrition Plan
            </button>
          </div>

          <button 
            onClick={generatePlan}
            disabled={loading}
            className="w-full py-4 rounded-xl bg-zinc-100 text-zinc-900 font-bold hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Generate {planType === 'workout' ? 'Training' : 'Meal'} Plan
          </button>
        </div>

        <div className="lg:col-span-8">
          <div className="h-full min-h-[500px] p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-4 text-zinc-400">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
                <p className="animate-pulse">Analyzing profile and generating plan...</p>
              </div>
            ) : response ? (
              <div className="prose prose-invert prose-emerald max-w-none 
                prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl 
                prose-p:text-zinc-300 prose-li:text-zinc-300 prose-strong:text-zinc-100
                prose-a:text-emerald-400">
                <ReactMarkdown>{response}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-4 text-zinc-500">
                <Activity className="w-16 h-16 opacity-20" />
                <p>Click generate to receive your AI-crafted plan.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-zinc-400">{label}</label>
      <input 
        type={type} 
        value={value} 
        onChange={onChange}
        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-zinc-400">{label}</label>
      <select 
        value={value} 
        onChange={onChange}
        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none"
      >
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
