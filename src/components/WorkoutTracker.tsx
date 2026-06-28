import { useState } from 'react';
import { Plus, Check, Play, Timer, ArrowRight, History, X, Search, Trash2 } from 'lucide-react';
import { cn } from '../App';
import { db } from '../lib/firebase';
import { useAuthStore } from '../lib/store';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const TEMPLATES: Record<string, any[]> = {
  'Push Day (Hypertrophy)': [
    { id: 1, name: 'Barbell Bench Press', sets: [{ reps: 10, weight: 60, done: false }, { reps: 10, weight: 60, done: false }] },
    { id: 2, name: 'Incline Dumbbell Press', sets: [{ reps: 12, weight: 25, done: false }, { reps: 12, weight: 25, done: false }] },
    { id: 3, name: 'Pec Deck Flyes', sets: [{ reps: 15, weight: 15, done: false }] },
    { id: 4, name: 'Tricep Pushdowns', sets: [{ reps: 12, weight: 20, done: false }] }
  ],
  'Pull Day (Strength)': [
    { id: 1, name: 'Deadlift', sets: [{ reps: 5, weight: 100, done: false }, { reps: 5, weight: 100, done: false }] },
    { id: 2, name: 'Barbell Rows', sets: [{ reps: 8, weight: 60, done: false }, { reps: 8, weight: 60, done: false }] },
    { id: 3, name: 'Lat Pulldowns', sets: [{ reps: 10, weight: 50, done: false }] }
  ]
};

export default function WorkoutTracker() {
  const [activeSession, setActiveSession] = useState(false);
  const [modalOpen, setModalOpen] = useState<'add_exercise' | 'templates' | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exercises, setExercises] = useState<any[]>([]);
  const { user } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const finishWorkout = async () => {
    if (!user || exercises.length === 0) {
      setActiveSession(false);
      setExercises([]);
      return;
    }
    setSaving(true);
    
    try {
      let totalVolume = 0;
      exercises.forEach(ex => {
        ex.sets.forEach((set: any) => {
          if (set.done) {
            totalVolume += (set.weight || 0) * (set.reps || 0);
          }
        });
      });

      await addDoc(collection(db, 'workouts'), {
        userId: user.uid,
        name: 'Custom Workout',
        volume: totalVolume,
        duration: '45 min', // Placeholder
        date: serverTimestamp(),
        exercises: exercises
      });
    } catch (err) {
      console.error(err);
    }
    
    setSaving(false);
    setActiveSession(false);
    setExercises([]);
  };

  const toggleSet = (exId: number, setIndex: number) => {
    setExercises(exs => exs.map(ex => {
      if (ex.id === exId) {
        const newSets = [...ex.sets];
        newSets[setIndex] = { ...newSets[setIndex], done: !newSets[setIndex].done };
        return { ...ex, sets: newSets };
      }
      return ex;
    }));
  };

  const addSet = (exId: number) => {
    setExercises(exs => exs.map(ex => {
      if (ex.id === exId) {
        const lastSet = ex.sets[ex.sets.length - 1];
        return { ...ex, sets: [...ex.sets, { reps: lastSet?.reps || 10, weight: lastSet?.weight || 0, done: false }] };
      }
      return ex;
    }));
  };

  const deleteSet = (exId: number, setIndex: number) => {
    setExercises(exs => exs.map(ex => {
      if (ex.id === exId) {
        return { ...ex, sets: ex.sets.filter((_, i) => i !== setIndex) };
      }
      return ex;
    }));
  };

  const deleteExercise = (exId: number) => {
    setExercises(exs => exs.filter(ex => ex.id !== exId));
  };

  const addExercise = (name: string) => {
    setExercises([...exercises, {
      id: Date.now(),
      name,
      sets: [{ reps: 10, weight: 0, done: false }]
    }]);
    setModalOpen(null);
  };

  const selectTemplate = (name: string) => {
    if (TEMPLATES[name]) {
      setExercises(TEMPLATES[name]);
    }
    setModalOpen(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {modalOpen === 'add_exercise' ? 'Add Exercise' : 'Browse Templates'}
              </h2>
              <button onClick={() => setModalOpen(null)} className="text-zinc-400 hover:text-zinc-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {modalOpen === 'add_exercise' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-2.5 text-zinc-500" />
                  <input 
                    type="text" 
                    value={exerciseSearch}
                    onChange={(e) => setExerciseSearch(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-emerald-500" 
                    placeholder="Search or add custom exercise..." 
                  />
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {exerciseSearch.trim() && !['Pec Deck Flyes', 'Tricep Pushdowns', 'Overhead Press', 'Lateral Raises', 'Squat', 'Deadlift'].some(n => n.toLowerCase() === exerciseSearch.trim().toLowerCase()) && (
                    <button 
                      onClick={() => addExercise(exerciseSearch.trim())}
                      className="w-full text-left p-3 border border-emerald-500/50 bg-emerald-500/10 text-emerald-500 rounded-lg hover:bg-emerald-500/20 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add "{exerciseSearch.trim()}"
                    </button>
                  )}
                  {['Pec Deck Flyes', 'Tricep Pushdowns', 'Overhead Press', 'Lateral Raises', 'Squat', 'Deadlift']
                    .filter(name => name.toLowerCase().includes(exerciseSearch.toLowerCase()))
                    .map(name => (
                    <button 
                      key={name}
                      onClick={() => addExercise(name)}
                      className="w-full text-left p-3 border border-zinc-800 rounded-lg hover:bg-zinc-800/50 transition-colors text-sm font-medium"
                    >
                      {name}
                    </button>
                  ))}
                  {['Pec Deck Flyes', 'Tricep Pushdowns', 'Overhead Press', 'Lateral Raises', 'Squat', 'Deadlift']
                    .filter(name => name.toLowerCase().includes(exerciseSearch.toLowerCase())).length === 0 && !exerciseSearch.trim() && (
                    <p className="text-zinc-500 text-sm text-center py-4">Start typing to search or add.</p>
                  )}
                </div>
              </div>
            )}
            
            {modalOpen === 'templates' && (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {['Push Day (Hypertrophy)', 'Pull Day (Strength)', 'Leg Day (Volume)', 'Full Body (Beginner)'].map(name => (
                  <div key={name} className="p-4 border border-zinc-800 rounded-lg bg-zinc-950/50 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-100">{name}</h4>
                      <p className="text-xs text-zinc-500 mt-1">45-60 min • 5-6 exercises</p>
                    </div>
                    <button onClick={() => selectTemplate(name)} className="px-3 py-1.5 bg-emerald-500 text-zinc-950 text-xs font-bold rounded-md hover:bg-emerald-400">
                      Select
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Workout Tracker</h1>
          <p className="text-zinc-400 mt-2">Log your sets, reps, and weights to ensure progressive overload.</p>
        </div>
        
        <div className="flex gap-3">
          <button className="px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50 font-medium text-sm hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <History className="w-4 h-4" /> History
          </button>
          {!activeSession ? (
            <button 
              onClick={() => setActiveSession(true)}
              className="px-6 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2"
            >
              <Play className="w-4 h-4" fill="currentColor" /> Start Workout
            </button>
          ) : (
            <button 
              onClick={finishWorkout}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-red-500 text-zinc-50 font-bold text-sm hover:bg-red-600 transition-colors"
            >
              {saving ? 'Saving...' : 'Finish Workout'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {exercises.map((ex, i) => (
            <div key={ex.id} className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-emerald-50">{ex.name}</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => deleteExercise(ex.id)} className="text-red-500/50 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-500/10">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="text-zinc-500 hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-800">
                    <Timer className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-4 text-xs font-medium text-zinc-500 uppercase px-2 mb-2">
                  <div className="col-span-1 text-center">Set</div>
                  <div className="col-span-4 text-center">kg</div>
                  <div className="col-span-4 text-center">Reps</div>
                  <div className="col-span-3 text-center flex items-center justify-center gap-3">
                    <Check className="w-4 h-4" />
                    <span className="w-4"></span>
                  </div>
                </div>
                
                {ex.sets.map((set, setIdx) => (
                  <div 
                    key={setIdx} 
                    className={cn(
                      "grid grid-cols-12 gap-4 items-center p-2 rounded-xl transition-colors",
                      set.done ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-zinc-800/30"
                    )}
                  >
                    <div className="col-span-1 text-center font-medium text-zinc-400">{setIdx + 1}</div>
                    <div className="col-span-4">
                      <input 
                        type="number" 
                        defaultValue={set.weight}
                        className="w-full bg-zinc-950/50 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:border-emerald-500"
                        disabled={set.done}
                      />
                    </div>
                    <div className="col-span-4">
                      <input 
                        type="number" 
                        defaultValue={set.reps}
                        className="w-full bg-zinc-950/50 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:border-emerald-500"
                        disabled={set.done}
                      />
                    </div>
                    <div className="col-span-3 flex justify-center items-center gap-2">
                      <button 
                        onClick={() => toggleSet(ex.id, setIdx)}
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                          set.done ? "bg-emerald-500 text-zinc-950" : "bg-zinc-700 hover:bg-zinc-600 text-zinc-300"
                        )}
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button onClick={() => deleteSet(ex.id, setIdx)} className="text-red-500/50 hover:text-red-500 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => addSet(ex.id)}
                className="w-full py-2 flex items-center justify-center gap-2 text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Set
              </button>
            </div>
          ))}
          
          <button onClick={() => setModalOpen('add_exercise')} className="w-full py-4 rounded-2xl border-2 border-dashed border-zinc-800 text-zinc-400 font-medium hover:border-zinc-600 hover:text-zinc-200 transition-colors flex items-center justify-center gap-2">
            <Plus className="w-5 h-5" /> Add Exercise
          </button>
        </div>

        <div>
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 sticky top-8">
            <h3 className="font-bold text-lg mb-4">Current Routine</h3>
            <p className="text-sm text-emerald-400 font-medium mb-6">Active Workout</p>
            
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
              {exercises.map((ex, i) => {
                const allDone = ex.sets.length > 0 && ex.sets.every(s => s.done);
                const someDone = ex.sets.some(s => s.done);
                
                return (
                  <div key={ex.id} className="relative flex items-center justify-between text-sm">
                     <div className="flex items-center gap-3">
                       <div className={cn(
                         "w-4 h-4 rounded-full flex-shrink-0 relative z-10",
                         allDone ? "bg-emerald-500" : someDone ? "border-2 border-emerald-500 bg-zinc-950" : "bg-zinc-800"
                       )} />
                       <span className={cn("font-medium", allDone ? "text-emerald-500" : someDone ? "text-zinc-300" : "text-zinc-500")}>
                         {ex.name}
                       </span>
                     </div>
                     <span className="text-zinc-500">{ex.sets.length} sets</span>
                  </div>
                );
              })}
              {exercises.length === 0 && (
                <p className="text-sm text-zinc-500 text-center py-4">No exercises added yet.</p>
              )}
            </div>
            
            <button onClick={() => setModalOpen('templates')} className="mt-8 w-full py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              Browse Templates <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
