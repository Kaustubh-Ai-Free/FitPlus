import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Apple, AlertCircle, Loader2, CheckCircle, Trash2, Target } from 'lucide-react';
import { cn } from '../App';
import { db } from '../lib/firebase';
import { useAuthStore } from '../lib/store';
import { collection, addDoc, query, where, onSnapshot, orderBy, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';

export default function CalorieTracker() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [logged, setLogged] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualMeal, setManualMeal] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [history, setHistory] = useState<{id?: string, items: string[], cal: number, protein: number, time: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'nutrition_logs'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      setHistory(logs);
    });
    
    return () => unsubscribe();
  }, [user]);
  
  // Default metrics for calculation
  const currentWeight = 75; // kg
  const proteinGoal = currentWeight * 2; // 2g per kg of bodyweight
  const calorieGoal = 2500; // default calorie goal

  const totalCalories = history.reduce((sum, item) => sum + item.cal, 0);
  const totalProtein = history.reduce((sum, item) => sum + item.protein, 0);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64Str: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setLogged(false);

    try {
      const res = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64Str }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to analyze image. The AI service might be busy.');
      }
      
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogMeal = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'nutrition_logs'), {
        userId: user.uid,
        items: result.items || ['Unknown Meal'],
        cal: result.calories || 0,
        protein: result.protein || 0,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        date: serverTimestamp()
      });
      setLogged(true);
      setTimeout(() => {
        setImage(null);
        setResult(null);
        setLogged(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleManualLog = async () => {
    if (!manualMeal.name || !manualMeal.calories || !user) return;
    
    try {
      await addDoc(collection(db, 'nutrition_logs'), {
        userId: user.uid,
        items: [manualMeal.name],
        cal: parseInt(manualMeal.calories) || 0,
        protein: parseInt(manualMeal.protein) || 0,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        date: serverTimestamp()
      });
      setLogged(true);
      setManualMode(false);
      setManualMeal({ name: '', calories: '', protein: '', carbs: '', fat: '' });
      setTimeout(() => setLogged(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLog = async (id: string | undefined) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'nutrition_logs', id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {logged && (
        <div className="absolute top-0 right-0 z-50 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span>Meal logged successfully! Added to your daily macros.</span>
        </div>
      )}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Calorie Tracker</h1>
        <p className="text-zinc-400 mt-2">
          Track your daily nutrition. Use Nutrition Vision AI to estimate calories and macros from photos.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-zinc-300">Calories</h3>
            <span className="text-zinc-500 text-sm">{totalCalories} / {calorieGoal} kcal</span>
          </div>
          <div className="h-3 rounded-full bg-zinc-800 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500 transition-all duration-1000" style={{ width: `${Math.min((totalCalories / calorieGoal) * 100, 100)}%` }} />
          </div>
          <p className="text-xs text-zinc-500 mt-3">Goal based on your target weight.</p>
        </div>
        
        <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-zinc-300">Protein</h3>
            <span className="text-zinc-500 text-sm">{totalProtein}g / {proteinGoal}g</span>
          </div>
          <div className="h-3 rounded-full bg-zinc-800 overflow-hidden">
            <div className="h-full rounded-full bg-blue-500 transition-all duration-1000" style={{ width: `${Math.min((totalProtein / proteinGoal) * 100, 100)}%` }} />
          </div>
          <p className="text-xs text-zinc-500 mt-3">2g per kg of your body weight ({currentWeight}kg).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-xl font-bold border-b border-zinc-800 pb-2">Nutrition Vision (AI)</h2>
          <div 
            onClick={() => !image && fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed border-zinc-700 rounded-2xl flex flex-col items-center justify-center p-8 transition-colors relative overflow-hidden bg-zinc-900/30",
              image ? "aspect-square p-0 border-none" : "h-72 cursor-pointer hover:border-emerald-500 hover:bg-zinc-800/50"
            )}
          >
            {image ? (
              <img src={image} alt="Food" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-zinc-400 space-y-4">
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-zinc-300" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-zinc-200">Click to upload a photo</p>
                  <p className="text-sm mt-1">Supports JPEG, PNG up to 10MB</p>
                </div>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
          </div>

          {image && (
            <button 
              onClick={() => { setImage(null); setResult(null); fileInputRef.current?.click(); }}
              className="w-full py-3 rounded-lg border border-zinc-700 font-medium hover:bg-zinc-800 transition-colors"
            >
              Upload Different Image
            </button>
          )}

          {!image && !manualMode && (
            <button 
              onClick={() => setManualMode(true)}
              className="w-full py-3 rounded-lg border border-zinc-700 font-medium hover:bg-zinc-800 transition-colors"
            >
              Log Manually Without Photo
            </button>
          )}

          {manualMode && (
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 space-y-4 animate-in fade-in">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-zinc-100">Manual Entry</h3>
                <button onClick={() => setManualMode(false)} className="text-zinc-500 hover:text-zinc-300 text-sm">Cancel</button>
              </div>
              <input 
                type="text" 
                placeholder="Meal Name (e.g. Oatmeal & Eggs)" 
                value={manualMeal.name}
                onChange={(e) => setManualMeal({...manualMeal, name: e.target.value})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" 
                  placeholder="Calories" 
                  value={manualMeal.calories}
                  onChange={(e) => setManualMeal({...manualMeal, calories: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input 
                  type="number" 
                  placeholder="Protein (g)" 
                  value={manualMeal.protein}
                  onChange={(e) => setManualMeal({...manualMeal, protein: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button 
                onClick={handleManualLog}
                disabled={!manualMeal.name || !manualMeal.calories}
                className="w-full py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Meal
              </button>
            </div>
          )}

          <div className="pt-8">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" /> Today's Log
            </h3>
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={h.id || i} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 flex justify-between items-center group">
                  <div>
                    <p className="font-medium text-sm text-zinc-200">{h.items.join(', ')}</p>
                    <p className="text-xs text-zinc-500 mt-1">{h.cal} kcal • {h.protein}g protein</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-zinc-500 text-xs">{h.time}</div>
                    <button 
                      onClick={() => handleDeleteLog(h.id)}
                      className="text-zinc-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <p className="text-sm text-zinc-500">No meals logged today yet.</p>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold border-b border-zinc-800 pb-2 mb-6">Analysis Results</h2>
          {loading && (
            <div className="h-72 border border-zinc-800 bg-zinc-900/30 rounded-2xl flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              <p className="text-zinc-400 font-medium animate-pulse">Analyzing macronutrients...</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm flex-1">{error}</p>
              </div>
              <p className="text-xs text-red-400/80">Make sure you are using a clear, well-lit photo of the food. Please try uploading a different image or try again later.</p>
              <button 
                onClick={() => { setError(null); setImage(null); }}
                className="w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium rounded-lg transition-colors"
              >
                Clear Error & Retry
              </button>
            </div>
          )}

          {!result && !loading && !error && (
            <div className="p-8 text-center text-zinc-500 border border-zinc-800 border-dashed rounded-2xl">
              Upload an image to see AI analysis results here.
            </div>
          )}

          {result && !loading && (
            <div className="border border-zinc-800 bg-zinc-900/30 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <Apple className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Analysis Complete</h3>
                  <p className="text-sm text-zinc-400">Estimated nutritional values</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-zinc-400 mb-1">Identified Items</p>
                  <div className="flex flex-wrap gap-2">
                    {result.items?.map((item: string, i: number) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-zinc-800 text-sm">{item}</span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-zinc-800/50">
                    <p className="text-sm text-zinc-400 mb-1">Total Calories</p>
                    <p className="text-3xl font-bold">{result.calories} <span className="text-sm font-medium text-zinc-500">kcal</span></p>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-800/50">
                    <p className="text-sm text-zinc-400 mb-1">Portion Size</p>
                    <p className="text-lg font-medium">{result.portionSize}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-sm text-zinc-400">Macronutrients</p>
                  <MacroBar label="Protein" value={result.protein} color="bg-blue-500" max={100} />
                  <MacroBar label="Carbs" value={result.carbs} color="bg-emerald-500" max={100} />
                  <MacroBar label="Fat" value={result.fat} color="bg-amber-500" max={100} />
                </div>
              </div>
              
              <button onClick={handleLogMeal} className="w-full py-3 rounded-lg bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-colors">
                Log Meal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MacroBar({ label, value, color, max }: { label: string, value: number, color: string, max: number }) {
  const percentage = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-medium">{label}</span>
        <span className="text-zinc-400">{value}g</span>
      </div>
      <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-1000", color)} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
