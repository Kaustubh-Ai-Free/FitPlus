import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Flame, Trophy, TrendingUp, Calendar, Zap, X } from 'lucide-react';

const emptyVolumeData = {
  'This Week': [
    { name: 'Mon', volume: 0 },
    { name: 'Tue', volume: 0 },
    { name: 'Wed', volume: 0 },
    { name: 'Thu', volume: 0 },
    { name: 'Fri', volume: 0 },
    { name: 'Sat', volume: 0 },
    { name: 'Sun', volume: 0 },
  ],
  'Last Week': [
    { name: 'Mon', volume: 0 },
    { name: 'Tue', volume: 0 },
    { name: 'Wed', volume: 0 },
    { name: 'Thu', volume: 0 },
    { name: 'Fri', volume: 0 },
    { name: 'Sat', volume: 0 },
    { name: 'Sun', volume: 0 },
  ],
  'This Month': [
    { name: 'W1', volume: 0 },
    { name: 'W2', volume: 0 },
    { name: 'W3', volume: 0 },
    { name: 'W4', volume: 0 },
  ]
};

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState<'This Week' | 'Last Week' | 'This Month'>('This Week');
  const [showBadges, setShowBadges] = useState(false);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      
      {showBadges && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" /> All Badges
              </h2>
              <button onClick={() => setShowBadges(false)} className="text-zinc-400 hover:text-zinc-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 text-center text-zinc-500 py-12">
              <Trophy className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
              <p>You haven't earned any badges yet.</p>
              <p className="text-sm">Complete workouts and log your progress to start earning!</p>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Overview</h1>
        <p className="text-zinc-400 mt-1">Track your progress and stay consistent.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Weekly Volume" value="0" unit="lbs" icon={TrendingUp} trend="No data yet" />
        <StatCard title="Current Streak" value="0" unit="days" icon={Flame} trend="Start your streak!" />
        <StatCard title="Workouts" value="0" unit="this mo" icon={Calendar} trend="Log a workout" />
        <StatCard title="Recovery Score" value="--" unit="/100" icon={Zap} trend="Need more data" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Training Volume</h2>
            <select 
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="bg-zinc-800 text-xs px-3 py-1.5 rounded-lg border-none focus:ring-1 focus:ring-emerald-500 outline-none"
            >
              <option value="This Week">This Week</option>
              <option value="Last Week">Last Week</option>
              <option value="This Month">This Month</option>
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={emptyVolumeData[timeframe]} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="volume" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-4">Recent Achievements</h2>
            <div className="space-y-4 flex-1 flex flex-col items-center justify-center text-center text-zinc-500 py-8">
              <Trophy className="w-12 h-12 text-zinc-800 mb-2" />
              <p className="text-sm">No achievements yet.<br/>Keep working out to earn badges!</p>
            </div>
            <button onClick={() => setShowBadges(true)} className="w-full mt-6 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition-colors">
              View All Badges
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit, icon: Icon, trend }: any) {
  return (
    <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 flex flex-col">
      <div className="flex items-center justify-between text-zinc-400 mb-4">
        <span className="text-sm font-medium">{title}</span>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        <span className="text-sm text-zinc-500 font-medium">{unit}</span>
      </div>
      <div className="mt-2 text-xs text-emerald-400 font-medium">{trend}</div>
    </div>
  );
}

function Achievement({ title, date }: { title: string, date: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0">
        <Trophy className="w-5 h-5 text-amber-500" />
      </div>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-zinc-500">{date}</p>
      </div>
    </div>
  );
}
