
import React, { useState, useEffect } from 'react';
import { VideoUploader } from './components/VideoUploader';
import { AnalysisView } from './components/AnalysisView';
import { LiveArena } from './components/LiveArena';
import { TournamentPlanner } from './components/TournamentPlanner';
import { analyzeMatchVideo } from './services/geminiService';
import { MatchAnalysis, AnalysisStatus } from './types';

const TERMINAL_MESSAGES = [
  { text: "[SYSTEM] Initializing video buffer stream...", type: "info" },
  { text: "[JUDGE] Verifying amateur standards...", type: "info" },
  { text: "[CV] Calibrating headgear/trunk tracking...", type: "blue" },
  { text: "[SCORE] Detecting glove-to-target impact points...", type: "white" },
  { text: "[LOGIC] Evaluating tactical guard maintenance...", type: "info" },
  { text: "[AI] Assessing kinetic energy & stamina drain...", type: "blue" },
  { text: "[SAFETY] Scanning for illegal blows or fatigue...", type: "red" },
  { text: "[FINAL] Compiling technical scorecards...", type: "white" }
];

const App: React.FC = () => {
  const [view, setView] = useState<'upload' | 'live' | 'tournament'>('upload');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [terminalIndex, setTerminalIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (status === AnalysisStatus.ANALYZING || status === AnalysisStatus.UPLOADING) {
      interval = setInterval(() => {
        setTerminalIndex((prev) => (prev + 1) % TERMINAL_MESSAGES.length);
      }, 2000);
    } else {
      setTerminalIndex(0);
    }
    return () => clearInterval(interval);
  }, [status]);

  const handleFileSelect = async (file: File) => {
    try {
      setStatus(AnalysisStatus.UPLOADING);
      setError(null);
      const url = URL.createObjectURL(file);
      setSelectedVideo(url);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result?.toString().split(',')[1];
        if (!base64) {
          setError("Data corruption: Unable to process file stream.");
          setStatus(AnalysisStatus.ERROR);
          return;
        }

        setStatus(AnalysisStatus.ANALYZING);
        try {
          const result = await analyzeMatchVideo(base64, file.type);
          setAnalysis(result);
          setStatus(AnalysisStatus.COMPLETED);
        } catch (err: any) {
          console.error(err);
          setError(err.message || "The AI Judge encountered a technical fault.");
          setStatus(AnalysisStatus.ERROR);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError("File transmission failed.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const resetAnalysis = () => {
    setStatus(AnalysisStatus.IDLE);
    setAnalysis(null);
    setError(null);
    setSelectedVideo(null);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-white selection:text-black">
      {/* Navigation */}
      <nav className="border-b border-white/5 px-8 py-4 flex justify-between items-center sticky top-0 z-[100] bg-black/60 backdrop-blur-xl">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => { setView('upload'); resetAnalysis(); }}>
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:rotate-6 transition-transform shadow-2xl shadow-white/10">
            <div className="w-5 h-5 border-2 border-black rounded-full animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter italic leading-none">RingGuard <span className="text-zinc-500">Pro</span></h1>
            <p className="text-[8px] font-black uppercase tracking-[0.3em] text-zinc-500">Elite AI Systems</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-zinc-900/50 p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => setView('upload')}
            className={`px-4 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${view === 'upload' ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
          >
            Archives
          </button>
          <button 
            onClick={() => setView('live')}
            className={`px-4 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${view === 'live' ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
          >
            Live Arena
          </button>
          <button 
            onClick={() => setView('tournament')}
            className={`px-4 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${view === 'tournament' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
          >
            Tournament
          </button>
        </div>

        <div className="hidden lg:flex gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
          <a href="#" className="hover:text-white transition-colors">Tournament Docs</a>
          <a href="#" className="hover:text-white transition-colors">API Status</a>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center justify-center py-12 px-4 relative">
        {view === 'live' && <LiveArena />}
        {view === 'tournament' && <TournamentPlanner />}
        {view === 'upload' && (
          <>
            {status === AnalysisStatus.IDLE && (
              <div className="text-center space-y-12 animate-in zoom-in-95 duration-700 max-w-4xl">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-zinc-900/80 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-400 backdrop-blur-md">
                    <span className="text-blue-500">◆</span> Official Tournament Grade <span className="text-red-500">◆</span>
                  </div>
                  <h2 className="text-7xl md:text-[10rem] font-black uppercase tracking-tighter italic leading-none opacity-90">
                    Bout<br/>
                    <span className="text-zinc-700">Archives.</span>
                  </h2>
                  <p className="text-zinc-400 text-lg max-w-2xl mx-auto font-medium leading-relaxed italic border-l-2 border-white/10 pl-8">
                    Archive your fight history. Our AI judge dissects frame-by-frame impact to deliver a masterclass in scoring accuracy.
                  </p>
                </div>
                <div className="flex flex-col items-center gap-8">
                  <VideoUploader onFileSelect={handleFileSelect} isAnalyzing={false} />
                </div>
              </div>
            )}

            {(status === AnalysisStatus.ANALYZING || status === AnalysisStatus.UPLOADING) && (
              <div className="text-center space-y-8 max-w-2xl w-full relative z-10">
                <div className="relative aspect-video bg-black rounded-[2.5rem] border-2 border-white/10 overflow-hidden shadow-[0_0_100px_rgba(255,255,255,0.05)]">
                  {selectedVideo && (
                    <video src={selectedVideo} className="w-full h-full object-cover opacity-20" autoPlay muted loop />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-12 bg-black/60 backdrop-blur-md">
                    <div className="relative w-32 h-32 mb-10">
                      <div className="absolute inset-0 border-8 border-white/5 rounded-full"></div>
                      <div className="absolute inset-0 border-8 border-white rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <h3 className="text-4xl font-black uppercase italic tracking-tighter">AI Scoring Sequence</h3>
                    <p className="text-zinc-500 text-sm mt-4 font-black uppercase tracking-[0.3em]">Processing Combat Telemetry</p>
                    
                    <div className="mt-12 w-full bg-white/5 border border-white/10 rounded-2xl p-6 font-mono text-left text-[11px] shadow-2xl h-40 flex flex-col justify-end overflow-hidden">
                       <div className="space-y-2">
                         {TERMINAL_MESSAGES.slice(0, terminalIndex + 1).map((msg, idx) => (
                           <p key={idx} className={`
                             ${msg.type === 'info' ? 'text-zinc-500' : ''}
                             ${msg.type === 'blue' ? 'text-blue-400' : ''}
                             ${msg.type === 'red' ? 'text-red-500' : ''}
                             ${msg.type === 'white' ? 'text-white' : ''}
                             ${idx === terminalIndex ? 'animate-pulse' : ''}
                           `}>
                             {msg.text}
                           </p>
                         ))}
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {status === AnalysisStatus.COMPLETED && analysis && (
              <AnalysisView analysis={analysis} onReset={resetAnalysis} />
            )}

            {status === AnalysisStatus.ERROR && (
              <div className="text-center space-y-8 max-w-md bg-zinc-950 p-12 rounded-[3rem] border border-red-900/50 shadow-2xl relative ring-1 ring-red-500/20">
                <div className="w-20 h-20 bg-red-950/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="text-3xl font-black uppercase italic tracking-tight">System Fault</h3>
                <p className="text-zinc-500 text-sm leading-relaxed font-bold uppercase tracking-widest">{error}</p>
                <button onClick={resetAnalysis} className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 shadow-xl">
                  Reset Core
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="px-12 py-16 border-t border-white/5 bg-black/80 backdrop-blur-xl relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2 space-y-6">
             <div className="flex items-center gap-3">
               <div className="w-6 h-6 bg-white rounded flex items-center justify-center">
                 <div className="w-3 h-3 border border-black rounded-full"></div>
               </div>
               <span className="font-black uppercase italic tracking-tighter text-2xl">RingGuard Pro</span>
             </div>
             <p className="text-zinc-600 text-xs font-bold leading-relaxed uppercase tracking-widest max-w-sm">
               The gold standard for real-time ringside analytics. Powered by Gemini vision AI to ensure fair play, safety, and technical precision for every bout.
             </p>
          </div>
          <div className="flex gap-16 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">
             <div className="space-y-4">
               <p className="text-white">Tournament</p>
               <a href="#" className="block hover:text-white transition-colors">Safety Rules</a>
               <a href="#" className="block hover:text-white transition-colors">Referee AI</a>
             </div>
             <div className="space-y-4">
               <p className="text-white">Legal</p>
               <a href="#" className="block hover:text-white transition-colors">Data Ethics</a>
               <a href="#" className="block hover:text-white transition-colors">Standards</a>
             </div>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black uppercase text-zinc-800 tracking-[0.4em] mb-4">Network Status</p>
             <div className="inline-flex items-center gap-3 py-3 px-6 bg-zinc-900/50 rounded-2xl border border-white/5">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
               <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Global Node Active</span>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
