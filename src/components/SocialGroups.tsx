import { useState } from 'react';
import { Users, Trophy, Flame, UserPlus, Search, MessageSquare, X } from 'lucide-react';
import { cn } from '../App';

export default function SocialGroups() {
  const [modalOpen, setModalOpen] = useState<string | null>(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [myGroups, setMyGroups] = useState<any[]>([]);
  const [discoverGroups, setDiscoverGroups] = useState<any[]>([]);
  const [activeGroup, setActiveGroup] = useState<any>(null);

  const handleCreateGroup = () => {
    if (newGroupName.trim()) {
      setMyGroups([...myGroups, { 
        id: Date.now(), 
        name: newGroupName, 
        members: 1, 
        rank: 0, 
        active: false 
      }]);
      setNewGroupName('');
    }
    setModalOpen(null);
  };

  const handleJoinGroup = (group: any) => {
    setDiscoverGroups(discoverGroups.filter(g => g.id !== group.id));
    setMyGroups([...myGroups, { ...group, rank: 0, active: false }]);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {modalOpen === 'create' && 'Create New Group'}
                {modalOpen === 'discover' && 'Discover Groups'}
                {modalOpen === 'group' && 'Group Details'}
              </h2>
              <button onClick={() => setModalOpen(null)} className="text-zinc-400 hover:text-zinc-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {modalOpen === 'create' && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-zinc-400">Group Name</label>
                  <input 
                    type="text" 
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500" 
                    placeholder="e.g. Iron Addicts" 
                  />
                </div>
                <div>
                  <label className="text-sm text-zinc-400">Description</label>
                  <textarea className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500" placeholder="What is this group about?" rows={3}></textarea>
                </div>
                <button onClick={handleCreateGroup} className="w-full py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-400 transition-colors">
                  Create Group
                </button>
              </div>
            )}
            
            {modalOpen === 'discover' && (
              <div className="space-y-4">
                <input type="text" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 mb-4" placeholder="Search groups..." />
                <div className="space-y-2">
                  {discoverGroups.map(group => (
                    <div key={group.id} className="p-3 border border-zinc-800 rounded-lg flex justify-between items-center bg-zinc-950/50">
                      <div>
                        <h4 className="font-bold text-sm">{group.name}</h4>
                        <p className="text-xs text-zinc-500">{group.members.toLocaleString()} members</p>
                      </div>
                      <button onClick={() => handleJoinGroup(group)} className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-xs rounded-md font-medium hover:bg-emerald-500/20">Join</button>
                    </div>
                  ))}
                  {discoverGroups.length === 0 && (
                    <p className="text-sm text-zinc-500 text-center py-4">No new groups to discover right now.</p>
                  )}
                </div>
              </div>
            )}

            {modalOpen === 'group' && activeGroup && (
              <div className="space-y-6 text-center py-4">
                <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                  <Users className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{activeGroup.name}</h3>
                  <p className="text-zinc-400 mt-1">{activeGroup.members} Members {activeGroup.rank ? `• Rank #${activeGroup.rank} Global` : ''}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <p className="text-xs text-zinc-500 mb-1">Weekly Volume</p>
                    <p className="font-bold text-lg">{(activeGroup.members * 12.5).toFixed(1)}k kg</p>
                  </div>
                  <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <p className="text-xs text-zinc-500 mb-1">Active Streak</p>
                    <p className="font-bold text-lg text-amber-500 flex items-center justify-center gap-1">12 <Flame className="w-4 h-4" /></p>
                  </div>
                </div>
                <button onClick={() => setModalOpen('leaderboard')} className="w-full py-2.5 rounded-lg border border-zinc-800 hover:bg-zinc-800 font-medium transition-colors">
                  View Leaderboard
                </button>
              </div>
            )}

            {modalOpen === 'leaderboard' && activeGroup && (
               <div className="space-y-4">
                 <div className="flex items-center gap-3 mb-4">
                   <button onClick={() => setModalOpen('group')} className="text-zinc-400 hover:text-zinc-100 p-1">
                     <Search className="w-4 h-4 rotate-180" /> {/* Back arrow approximation */}
                   </button>
                   <h3 className="font-bold text-lg">{activeGroup.name} Leaderboard</h3>
                 </div>
                 <div className="rounded-xl border border-zinc-800 overflow-hidden text-sm">
                   <div className="grid grid-cols-12 gap-2 p-3 bg-zinc-950/50 border-b border-zinc-800 text-xs font-medium text-zinc-500">
                     <div className="col-span-2 text-center">Rank</div>
                     <div className="col-span-6">Member</div>
                     <div className="col-span-4 text-right">Points</div>
                   </div>
                   <div className="divide-y divide-zinc-800/50 max-h-60 overflow-y-auto">
                     <LeaderboardRow rank={1} name="Alex Chen" streak={45} xp={12450} isMe={false} />
                     <LeaderboardRow rank={2} name="You" streak={14} xp={8950} isMe={true} />
                     <LeaderboardRow rank={3} name="Sarah Johnson" streak={12} xp={6200} isMe={false} />
                   </div>
                 </div>
               </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Social & Groups</h1>
          <p className="text-zinc-400 mt-2">Connect, compete, and grow together.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setModalOpen('discover')} className="px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50 font-medium text-sm hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <Search className="w-4 h-4" /> Discover Groups
          </button>
          <button onClick={() => setModalOpen('create')} className="px-6 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Create Group
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold">Your Groups</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myGroups.map(group => (
              <GroupCard 
                key={group.id}
                name={group.name} 
                members={group.members} 
                rank={group.rank} 
                active={group.active} 
                onClick={() => {
                  setActiveGroup(group);
                  setModalOpen('group');
                }} 
              />
            ))}
            {myGroups.length === 0 && (
              <div className="col-span-full p-8 text-center border border-zinc-800 border-dashed rounded-2xl text-zinc-500">
                You haven't joined any groups yet.
              </div>
            )}
          </div>

          <h2 className="text-xl font-bold pt-4">Global Leaderboard</h2>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
             <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-800 text-xs font-medium text-zinc-500 uppercase">
               <div className="col-span-1 text-center">Rank</div>
               <div className="col-span-6">Athlete</div>
               <div className="col-span-2 text-right">Streak</div>
               <div className="col-span-3 text-right">Points (XP)</div>
             </div>
             <div className="divide-y divide-zinc-800/50">
               <LeaderboardRow rank={1} name="You" streak={0} xp={0} isMe={true} />
             </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Trophy className="w-32 h-32 text-amber-500" />
            </div>
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-full bg-zinc-800/50 text-zinc-500 flex items-center justify-center mx-auto mb-4 border border-zinc-700">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl text-zinc-300">Unranked</h3>
              <p className="text-sm text-zinc-500 mt-1">Join groups and log workouts to rank up</p>
              
              <div className="mt-6">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-zinc-500">Current XP</span>
                  <span className="font-bold text-zinc-300">0 / 1,000</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div className="h-full rounded-full bg-zinc-600" style={{ width: '0%' }} />
                </div>
                <p className="text-xs text-zinc-500 mt-3">1,000 XP to Bronze Tier</p>
              </div>
            </div>
          </div>
          
          <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-500" /> Activity Feed
            </h3>
            <div className="space-y-4">
               <p className="text-sm text-zinc-500 text-center py-4">No recent activity.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GroupCard({ name, members, rank, active, onClick }: any) {
  return (
    <div onClick={onClick} className={cn(
      "p-5 rounded-2xl border transition-colors cursor-pointer",
      active ? "border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10" : "border-zinc-800 bg-zinc-900/30 hover:bg-zinc-800/50"
    )}>
      <h3 className="font-bold text-lg">{name}</h3>
      <div className="flex items-center gap-4 mt-3 text-sm text-zinc-400">
        <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {members}</span>
        <span className="flex items-center gap-1"><Trophy className="w-4 h-4" /> Rank #{rank}</span>
      </div>
    </div>
  );
}

function LeaderboardRow({ rank, name, streak, xp, isMe }: any) {
  return (
    <div className={cn("grid grid-cols-12 gap-4 p-4 items-center text-sm", isMe ? "bg-emerald-500/10" : "")}>
      <div className="col-span-1 text-center font-bold text-zinc-500">{rank}</div>
      <div className={cn("col-span-6 font-medium", isMe ? "text-emerald-400" : "")}>{name}</div>
      <div className="col-span-2 text-right flex items-center justify-end gap-1 text-amber-500 font-medium">
        {streak} <Flame className="w-3.5 h-3.5" />
      </div>
      <div className="col-span-3 text-right font-mono font-medium">{xp.toLocaleString()}</div>
    </div>
  );
}

function ActivityItem({ user, action, value, time }: any) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center font-bold text-xs">
        {user.charAt(0)}
      </div>
      <div>
        <p className="text-sm">
          <span className="font-medium text-zinc-200">{user}</span> <span className="text-zinc-400">{action}</span> <span className="font-medium text-emerald-400">{value}</span>
        </p>
        <p className="text-xs text-zinc-500 mt-0.5">{time}</p>
      </div>
    </div>
  );
}
