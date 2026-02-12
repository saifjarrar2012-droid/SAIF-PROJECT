
import React, { useState } from 'react';
import { Player, Matchup } from '../types';

export const TournamentPlanner: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: 'Mike Tyson Jr.', weight: 92 },
    { id: '2', name: 'Canelo S. II', weight: 75 },
    { id: '3', name: 'Gervonta T. Clone', weight: 61 },
    { id: '4', name: 'Ryan G. Replica', weight: 63 },
    { id: '5', name: 'Ali B. Heritage', weight: 88 },
    { id: '6', name: 'Lomachenko Jr.', weight: 60 },
    { id: '7', name: 'Inoue M. Shadow', weight: 54 },
    { id: '8', name: 'Usyk O. Spirit', weight: 98 },
    { id: '9', name: 'Fury T. Giant', weight: 110 },
    { id: '10', name: 'Wilder D. Power', weight: 95 },
  ]);

  const [newPlayer, setNewPlayer] = useState({ name: '', weight: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [matchups, setMatchups] = useState<Matchup[]>([]);

  const handleSavePlayer = () => {
    if (newPlayer.name && newPlayer.weight) {
      if (editingId) {
        setPlayers(prev => prev.map(p => 
          p.id === editingId 
            ? { ...p, name: newPlayer.name, weight: parseFloat(newPlayer.weight) } 
            : p
        ));
        setEditingId(null);
      } else {
        setPlayers(prev => [
          ...prev,
          { id: Date.now().toString(), name: newPlayer.name, weight: parseFloat(newPlayer.weight) }
        ]);
      }
      setNewPlayer({ name: '', weight: '' });
    }
  };

  const startEdit = (p: Player) => {
    setEditingId(p.id);
    setNewPlayer({ name: p.name, weight: p.weight.toString() });
  };

  const deletePlayer = (id: string) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setNewPlayer({ name: '', weight: '' });
    }
  };

  const clearRoster = () => {
    if (window.confirm("Are you sure you want to clear the entire roster? This cannot be undone.")) {
      setPlayers([]);
      setMatchups([]);
      setEditingId(null);
      setNewPlayer({ name: '', weight: '' });
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewPlayer({ name: '', weight: '' });
  };

  const getWeightClass = (weight: number) => {
    if (weight <= 52) return "Flyweight";
    if (weight <= 57) return "Featherweight";
    if (weight <= 63) return "Lightweight";
    if (weight <= 69) return "Welterweight";
    if (weight <= 75) return "Middleweight";
    if (weight <= 81) return "Light Heavyweight";
    if (weight <= 91) return "Heavyweight";
    return "Super Heavyweight";
  };

  const generatePlan = () => {
    if (players.length < 2) {
      alert("At least 2 athletes are required to generate a plan.");
      return;
    }
    const sorted = [...players].sort((a, b) => a.weight - b.weight);
    const pairs: Matchup[] = [];
    
    for (let i = 0; i < sorted.length - 1; i += 2) {
      const p1 = sorted[i];
      const p2 = sorted[i + 1];
      pairs.push({
        id: `match-${i}`,
        fighter1: p1,
        fighter2: p2,
        weightClass: getWeightClass((p1.weight + p2.weight) / 2),
        scheduledTime: `Main Card #${Math.floor(i/2) + 1}`
      });
    }
    setMatchups(pairs);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-10 py-10 px-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-[9px] font-black uppercase tracking-widest border border-blue-500/20">
            Tournament Management Core
          </div>
          <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">
            Roster & <span className="text-zinc-800">Brackets.</span>
          </h2>
          <p className="text-zinc-500 max-w-2xl font-medium italic border-l-2 border-white/10 pl-6">
            Register your athletes and generate precision-balanced matchups based on certified weight classifications.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={clearRoster}
            className="px-8 py-5 bg-zinc-900 text-zinc-400 font-black uppercase text-xs tracking-widest hover:text-red-500 transition-all rounded-2xl border border-white/5"
          >
            Clear Roster
          </button>
          <button 
            onClick={generatePlan}
            className="px-10 py-5 bg-blue-600 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-500 transition-all rounded-2xl shadow-2xl shadow-blue-600/20"
          >
            Generate Match Plan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Player Management */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-zinc-950/80 border border-white/5 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-md">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500 mb-8">
              {editingId ? 'Edit Athlete Profile' : 'Register Athlete'}
            </h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-zinc-600 ml-2">Full Name</p>
                <input 
                  type="text" 
                  placeholder="ATHLETE FULL NAME"
                  value={newPlayer.name}
                  onChange={e => setNewPlayer({ ...newPlayer, name: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-xl p-4 text-sm font-bold placeholder:text-zinc-800 focus:border-blue-500 outline-none transition-all uppercase"
                />
              </div>
              <div className="space-y-1">
                <p className="text-[8px] font-black uppercase text-zinc-600 ml-2">Weight (KG)</p>
                <input 
                  type="number" 
                  placeholder="WEIGHT (KG)"
                  value={newPlayer.weight}
                  onChange={e => setNewPlayer({ ...newPlayer, weight: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-xl p-4 text-sm font-bold placeholder:text-zinc-800 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleSavePlayer}
                  className="flex-grow py-4 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-zinc-200 transition-all"
                >
                  {editingId ? 'Update Profile' : 'Enroll In Roster'}
                </button>
                {editingId && (
                  <button 
                    onClick={cancelEdit}
                    className="px-6 py-4 bg-zinc-900 text-zinc-400 font-black uppercase text-[10px] tracking-widest rounded-xl border border-white/5 hover:text-white"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="bg-zinc-950/80 border border-white/5 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-md max-h-[500px] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Current Roster ({players.length})</h3>
            </div>
            <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar flex-grow">
              {players.length === 0 ? (
                <div className="py-20 text-center opacity-20">
                  <p className="text-[10px] font-black uppercase tracking-widest">Roster is empty</p>
                </div>
              ) : (
                players.map(p => (
                  <div key={p.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex justify-between items-center group hover:bg-white/10 transition-all">
                    <div>
                      <p className="text-xs font-black uppercase italic text-white">{p.name}</p>
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{getWeightClass(p.weight)} • {p.weight}kg</p>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => startEdit(p)}
                        className="p-2 bg-white/10 rounded-lg hover:bg-blue-500/20 hover:text-blue-400 transition-all"
                        title="Edit Athlete"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button 
                        onClick={() => deletePlayer(p.id)}
                        className="p-2 bg-white/10 rounded-lg hover:bg-red-500/20 hover:text-red-500 transition-all"
                        title="Delete Athlete"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right: Match Plan Display */}
        <div className="lg:col-span-8">
          <section className="bg-zinc-950/80 border border-white/5 rounded-[2.5rem] p-10 shadow-2xl backdrop-blur-md min-h-[600px]">
            <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500 mb-10 text-center">Permanent Tournament Schedule</h3>
            
            {matchups.length === 0 ? (
              <div className="h-[400px] flex flex-col items-center justify-center text-center opacity-20">
                <div className="w-20 h-20 border-2 border-white rounded-full flex items-center justify-center mb-6">
                  <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Command to Sequence Pairings</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matchups.map((m, idx) => (
                  <div key={m.id} className="relative bg-black border border-white/10 rounded-[2rem] p-8 group overflow-hidden hover:border-blue-500/50 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <span className="text-4xl font-black italic">#{idx + 1}</span>
                    </div>
                    
                    <div className="mb-6 flex justify-between items-center">
                      <span className="px-3 py-1 bg-white/5 text-zinc-400 text-[8px] font-black uppercase tracking-[0.2em] rounded-full border border-white/5">
                        {m.weightClass}
                      </span>
                      <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">BOUT_REF_{m.id.split('-')[1]}</span>
                    </div>

                    <div className="space-y-6">
                      <div className="flex justify-between items-center bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20">
                        <span className="text-xs font-black uppercase italic text-blue-400">{m.fighter1.name}</span>
                        <span className="text-[10px] font-black mono-score text-blue-500">{m.fighter1.weight}kg</span>
                      </div>
                      
                      <div className="relative h-px bg-white/10 flex items-center justify-center">
                        <span className="absolute bg-zinc-950 px-3 text-[9px] font-black italic text-zinc-700 uppercase tracking-tighter">VERSUS</span>
                      </div>

                      <div className="flex justify-between items-center bg-red-500/10 p-4 rounded-2xl border border-red-500/20">
                        <span className="text-xs font-black uppercase italic text-red-400">{m.fighter2.name}</span>
                        <span className="text-[10px] font-black mono-score text-red-500">{m.fighter2.weight}kg</span>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-between items-center pt-6 border-t border-white/5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">{m.scheduledTime}</p>
                      <button className="text-[9px] font-black text-blue-500 uppercase tracking-widest hover:text-white transition-colors">
                        Enter Fight Arena
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
