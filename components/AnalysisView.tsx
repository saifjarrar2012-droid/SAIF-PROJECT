
import React from 'react';
import { MatchAnalysis, FighterAnalysis } from '../types';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  Tooltip, Legend
} from 'recharts';

interface AnalysisViewProps {
  analysis: MatchAnalysis;
  onReset: () => void;
}

const TechnicalArea: React.FC<{ title: string; children: React.ReactNode; icon?: React.ReactNode }> = ({ title, children, icon }) => (
  <section className="bg-zinc-950/80 border border-white/5 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-md relative overflow-hidden group">
    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
      {icon && <div className="text-zinc-500">{icon}</div>}
      <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-500">{title}</h3>
    </div>
    {children}
  </section>
);

const FighterMetricCard: React.FC<{ fighter: FighterAnalysis; color: 'Blue' | 'Red' }> = ({ fighter, color }) => (
  <div className={`p-8 rounded-[2rem] border-2 ${color === 'Blue' ? 'border-blue-500/20 bg-blue-500/5' : 'border-red-500/20 bg-red-500/5'} relative`}>
    <div className="flex justify-between items-start mb-10">
      <div>
        <p className={`text-[10px] font-black uppercase tracking-widest ${color === 'Blue' ? 'text-blue-400' : 'text-red-400'} mb-1`}>{color} CORNER</p>
        <h4 className="text-4xl font-black italic uppercase tracking-tighter leading-none">{fighter.name}</h4>
      </div>
      <div className="text-right">
        <p className="text-[9px] font-black text-zinc-500 uppercase">Points</p>
        <p className={`text-5xl font-black mono-score ${color === 'Blue' ? 'text-blue-500' : 'text-red-500'}`}>{fighter.totalPoints}</p>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-4 mb-10">
      {[
        { label: 'Jabs', val: fighter.punchStats?.jabs },
        { label: 'Power', val: fighter.punchStats?.powerPunches },
        { label: 'Combo', val: fighter.punchStats?.combinations }
      ].map((p) => (
        <div key={p.label} className="bg-black/40 p-4 rounded-2xl border border-white/5 text-center">
          <p className="text-[8px] font-black text-zinc-500 uppercase mb-1">{p.label}</p>
          <p className="text-lg font-black">{p.val || 0}</p>
        </div>
      ))}
    </div>

    <div className="space-y-4">
      {[
        { label: 'Technical Accuracy', val: fighter.technicalRating },
        { label: 'Defensive Integrity', val: fighter.defenseRating },
        { label: 'Engine / Stamina', val: fighter.staminaRating }
      ].map((m) => (
        <div key={m.label} className="space-y-2">
          <div className="flex justify-between text-[9px] font-black uppercase text-zinc-400">
            <span>{m.label}</span>
            <span>{m.val}%</span>
          </div>
          <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
            <div className={`h-full ${color === 'Blue' ? 'bg-blue-600' : 'bg-red-600'}`} style={{ width: `${m.val}%` }}></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, onReset }) => {
  if (!analysis) return null;

  const radarData = [
    { subject: 'Precision', A: analysis.fighterA.technicalRating, B: analysis.fighterB.technicalRating },
    { subject: 'Defense', A: analysis.fighterA.defenseRating, B: analysis.fighterB.defenseRating },
    { subject: 'Conditioning', A: analysis.fighterA.staminaRating, B: analysis.fighterB.staminaRating },
    { subject: 'Volume', A: analysis.fighterA.totalPoints, B: analysis.fighterB.totalPoints },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-10 py-10 px-6 animate-in fade-in duration-700">
      {/* 1. VERDICT HEADER AREA */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded">JUDICIAL VERDICT</span>
            <span className="text-zinc-600 text-[9px] font-black uppercase tracking-widest italic">{analysis.tournamentStandard}</span>
          </div>
          <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">
            {analysis.finalVerdict}
          </h2>
          <p className="text-zinc-500 max-w-2xl font-medium italic border-l-2 border-white/10 pl-6">
            "{analysis.matchSummary}"
          </p>
        </div>
        <button onClick={onReset} className="px-10 py-5 bg-white text-black font-black uppercase text-xs tracking-widest hover:bg-zinc-200 transition-all rounded-2xl shadow-2xl">
          Judge New Bout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* 2. CORNER COMPARISON AREA (Left) */}
        <div className="lg:col-span-8 space-y-10">
          <TechnicalArea title="Symmetrical Performance Audit">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FighterMetricCard fighter={analysis.fighterA} color="Blue" />
              <FighterMetricCard fighter={analysis.fighterB} color="Red" />
            </div>
          </TechnicalArea>

          <TechnicalArea title="Official Scorecard (AI-BA Standard)">
            <div className="overflow-x-auto">
              <table className="w-full text-center">
                <thead>
                  <tr className="text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b border-white/5">
                    <th className="pb-6">BLUE</th>
                    <th className="pb-6">ROUND</th>
                    <th className="pb-6">RED</th>
                    <th className="pb-6 text-left pl-8 hidden md:table-cell">TECHNICAL JUSTIFICATION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {analysis.roundByRound.map((r) => (
                    <tr key={r.round} className="group hover:bg-white/5 transition-colors">
                      <td className={`py-8 text-4xl font-black tabular-nums ${r.fighterA > r.fighterB ? 'text-blue-500' : 'text-zinc-700'}`}>{r.fighterA}</td>
                      <td className="py-8"><span className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center mx-auto text-xs font-black">{r.round}</span></td>
                      <td className={`py-8 text-4xl font-black tabular-nums ${r.fighterB > r.fighterA ? 'text-red-500' : 'text-zinc-700'}`}>{r.fighterB}</td>
                      <td className="py-8 px-8 text-left text-[11px] text-zinc-500 max-w-sm hidden md:table-cell leading-relaxed font-medium">
                        {r.justification}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TechnicalArea>
        </div>

        {/* 3. ANALYTICAL AUDIT AREA (Right) */}
        <div className="lg:col-span-4 space-y-10">
          <TechnicalArea title="Kinetic Mapping">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 900 }} />
                  <Radar name="Blue" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  <Radar name="Red" dataKey="B" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </TechnicalArea>

          <TechnicalArea title="U16 Safety Protocol Status">
            <div className="space-y-4">
              {[
                { label: 'Headgear Attachment', ok: analysis.safetyChecklist.headgearSecure },
                { label: 'Sportsmanship Ethics', ok: analysis.safetyChecklist.fairPlayObserved },
                { label: 'Clinch Threshold', ok: !analysis.safetyChecklist.excessiveClinches },
                { label: 'Concussion Sentinel', ok: !analysis.safetyChecklist.standingCountsNeeded }
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black uppercase text-zinc-400">{item.label}</span>
                  <div className={`flex items-center gap-2 text-[10px] font-black ${item.ok ? 'text-green-500' : 'text-red-500'}`}>
                    {item.ok ? 'PASSED' : 'VIOLATION'}
                    <div className={`w-1.5 h-1.5 rounded-full bg-current ${!item.ok ? 'animate-ping' : ''}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </TechnicalArea>

          <TechnicalArea title="Ref Intelligence">
            <ul className="space-y-4">
              {analysis.refereeNotes.map((note, i) => (
                <li key={i} className="text-xs text-zinc-400 flex gap-4 leading-relaxed font-medium">
                  <span className="text-zinc-600 flex-shrink-0">0{i+1}.</span>
                  {note}
                </li>
              ))}
            </ul>
          </TechnicalArea>
        </div>
      </div>
    </div>
  );
};
