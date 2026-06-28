import { useState, useRef, useEffect } from 'react';
import { Scale, TrendingDown, TrendingUp, Camera, Check, Upload } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import { db } from '../lib/firebase';
import { useAuthStore } from '../lib/store';
import { collection, addDoc, query, where, onSnapshot, orderBy, serverTimestamp } from 'firebase/firestore';

export default function BodyMetrics() {
  const [activeTab, setActiveTab] = useState<'weight' | 'bodyfat' | 'measurements'>('weight');
  const [photo, setPhoto] = useState<string | null>(null);
  const [gallery, setGallery] = useState<{url: string, date: string}[]>([]);
  const [showGallery, setShowGallery] = useState(false);
  const [logged, setLogged] = useState(false);
  
  const [logWeight, setLogWeight] = useState('');
  const [logBodyFat, setLogBodyFat] = useState('');
  
  const [metricsData, setMetricsData] = useState<{date: string, weight: number, bodyFat: number}[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'body_metrics'),
      where('userId', '==', user.uid),
      orderBy('date', 'asc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          date: d.date ? format(d.date.toDate(), 'MMM dd') : format(new Date(), 'MMM dd'),
          weight: d.weight || 0,
          bodyFat: d.bodyFat || 0,
        };
      });
      setMetricsData(data);
    });
    
    return () => unsubscribe();
  }, [user]);

  const mockData = {
    weight: metricsData.map(d => ({ date: d.date, value: d.weight })).filter(d => d.value > 0),
    bodyfat: metricsData.map(d => ({ date: d.date, value: d.bodyFat })).filter(d => d.value > 0),
    measurements: []
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        setGallery([{ url: reader.result as string, date: format(new Date(), 'MMM dd, yyyy') }, ...gallery]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMetrics = async () => {
    if (!user || (!logWeight && !logBodyFat)) return;
    
    try {
      await addDoc(collection(db, 'body_metrics'), {
        userId: user.uid,
        weight: logWeight ? parseFloat(logWeight) : null,
        bodyFat: logBodyFat ? parseFloat(logBodyFat) : null,
        date: serverTimestamp()
      });
      setLogged(true);
      setLogWeight('');
      setLogBodyFat('');
      setTimeout(() => setLogged(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const getChartTitle = () => {
    switch (activeTab) {
      case 'weight': return 'Weight Trend (kg)';
      case 'bodyfat': return 'Body Fat % Trend';
      case 'measurements': return 'Waist Measurement (cm)';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {logged && (
        <div className="absolute top-0 right-0 z-50 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          <span>Metrics logged successfully!</span>
        </div>
      )}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Body Metrics</h1>
        <p className="text-zinc-400 mt-2">Track your physical changes over time with precision.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-2 p-1 bg-zinc-900/50 rounded-lg w-fit">
            {(['weight', 'bodyfat', 'measurements'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-500" /> 
              {getChartTitle()}
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockData[activeTab]} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <MetricCard title="Body Fat %" value="-- %" trend="No data" trendUp={false} />
            <MetricCard title="Lean Mass" value="-- kg" trend="No data" trendUp={true} />
            <MetricCard title="BMI" value="--" trend="No data" trendUp={false} />
            <MetricCard title="BMR" value="-- kcal" trend="No data" trendUp={true} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
            <h3 className="font-semibold text-lg mb-4">Log Today</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-400">Weight (kg)</label>
                <input 
                  type="number" 
                  value={logWeight}
                  onChange={(e) => setLogWeight(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:border-emerald-500" 
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400">Body Fat (%)</label>
                <input 
                  type="number" 
                  value={logBodyFat}
                  onChange={(e) => setLogBodyFat(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:border-emerald-500" 
                />
              </div>
              <button onClick={handleSaveMetrics} className="w-full py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
                <Check className="w-4 h-4" /> Save Metrics
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 text-center space-y-4">
            {photo ? (
               <div className="relative group rounded-xl overflow-hidden aspect-[3/4]">
                 <img src={photo} className="w-full h-full object-cover" alt="Progress" />
                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-zinc-900 rounded-lg text-sm font-medium hover:bg-zinc-800">
                     Change Photo
                   </button>
                 </div>
               </div>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold">Progress Photos</h3>
                  <p className="text-sm text-zinc-500 mt-1">Visually track your transformation over time.</p>
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="w-full py-2 rounded-lg border border-zinc-700 font-medium hover:bg-zinc-800 transition-colors">
                  Add Photo
                </button>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handlePhotoUpload} />
          </div>

          {gallery.length > 0 && (
            <div className="pt-4">
              <button 
                onClick={() => setShowGallery(!showGallery)}
                className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900/50 font-medium hover:bg-zinc-800 transition-colors text-zinc-300"
              >
                {showGallery ? 'Hide Progress Photos' : 'View Progress Photos'}
              </button>
            </div>
          )}

          {gallery.length > 0 && showGallery && (
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 animate-in fade-in zoom-in-95 duration-300 mt-4">
              <h3 className="font-semibold mb-4">Photo History</h3>
              <div className="grid grid-cols-2 gap-2">
                {gallery.map((item, i) => (
                  <div key={i} className="relative aspect-[3/4] rounded-lg overflow-hidden border border-zinc-800">
                    <img src={item.url} alt="History" className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="text-[10px] font-medium text-zinc-300">{item.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, trend, trendUp }: any) {
  return (
    <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/30">
      <p className="text-sm text-zinc-400 font-medium">{title}</p>
      <div className="flex items-end justify-between mt-2">
        <span className="text-2xl font-bold">{value}</span>
        <span className={`text-xs font-medium flex items-center gap-1 ${trendUp ? 'text-emerald-400' : 'text-emerald-400'}`}>
          {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </span>
      </div>
    </div>
  );
}
