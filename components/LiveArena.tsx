
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';

export const LiveArena: React.FC = () => {
  const [active, setActive] = useState(false);
  const [commentatorOn, setCommentatorOn] = useState(true);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [lastCall, setLastCall] = useState<string>("CALIBRATING SENSORS");
  const [transcription, setTranscription] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const frameIntervalRef = useRef<number | null>(null);

  const startLiveArena = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 }, 
        audio: true 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            console.debug('Live session opened');
            setActive(true);
            startStreaming(sessionPromise);
          },
          onmessage: async (message) => {
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && commentatorOn) {
              playAudio(audioData);
            }

            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text.toUpperCase();
              setLastCall(text);
              setTranscription(prev => [text, ...prev].slice(0, 10));
              
              if (text.includes('POINT BLUE') || text.includes('BLUE SCORE')) setScoreA(s => s + 1);
              if (text.includes('POINT RED') || text.includes('RED SCORE')) setScoreB(s => s + 1);
            }
          },
          onerror: (e) => console.error('Arena Logic Fault:', e),
          onclose: () => setActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
          },
          outputAudioTranscription: {},
          systemInstruction: commentatorOn 
            ? `You are an Elite AI Boxing Commentator for a Pro-Level Tournament. 
               1. Analyze the technical biomechanics of the fighters.
               2. Describe shifts in momentum and ring positioning.
               3. Identify scoring blows with 100% precision. 
               4. When a clean punch lands, announce "POINT BLUE" or "POINT RED" clearly.
               5. Maintain a professional, high-intensity ringside tone.`
            : "Silent Judge Mode. Monitor for scoring contact. Announce only 'Point Blue' or 'Point Red' at the moment of impact. No descriptive speech.",
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (err) {
      console.error('Failed to start Live Arena:', err);
    }
  };

  const startStreaming = (sessionPromise: Promise<any>) => {
    frameIntervalRef.current = window.setInterval(() => {
      if (videoRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          canvasRef.current.width = 640;
          canvasRef.current.height = 360;
          ctx.drawImage(videoRef.current, 0, 0, 640, 360);
          const base64Data = canvasRef.current.toDataURL('image/jpeg', 0.5).split(',')[1];
          sessionPromise.then(session => {
            session.sendRealtimeInput({
              media: { data: base64Data, mimeType: 'image/jpeg' }
            });
          });
        }
      }
    }, 1000 / 2); // 2 FPS for better precision while managing bandwidth
  };

  const playAudio = async (base64: string) => {
    if (!outputAudioContextRef.current) {
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = outputAudioContextRef.current;
    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
    
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
  };

  const stopLiveArena = () => {
    if (sessionRef.current) sessionRef.current.then((s: any) => s.close());
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    setActive(false);
  };

  return (
    <div className="w-full max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 animate-in fade-in duration-1000">
      {/* ZONE 1: SCORECARD & FEED (LEFT) */}
      <div className="lg:col-span-3 space-y-6 flex flex-col h-full">
        <div className="bg-zinc-950/80 border border-white/5 rounded-[2rem] p-8 backdrop-blur-xl">
          <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-8">Official Live Card</h4>
          <div className="flex justify-between items-center gap-4">
            <div className="flex-1 text-center">
              <div className="text-[8px] font-black text-blue-500 mb-2">BLUE</div>
              <div className="text-6xl font-black mono-score text-blue-500">{scoreA}</div>
            </div>
            <div className="h-10 w-px bg-white/10"></div>
            <div className="flex-1 text-center">
              <div className="text-[8px] font-black text-red-500 mb-2">RED</div>
              <div className="text-6xl font-black mono-score text-red-500">{scoreB}</div>
            </div>
          </div>
        </div>

        <div className="flex-grow bg-zinc-950/80 border border-white/5 rounded-[2rem] p-8 backdrop-blur-xl overflow-hidden flex flex-col">
          <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-6">Tactical Log</h4>
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-grow">
            {transcription.map((line, i) => (
              <div key={i} className={`p-3 rounded-xl border ${i === 0 ? 'bg-white/5 border-white/10' : 'border-transparent opacity-40'}`}>
                <p className="text-[9px] font-mono text-zinc-500 mb-1">DETECTION_{1000-i}</p>
                <p className="text-[11px] font-bold text-white uppercase leading-tight">{line}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ZONE 2: PRIMARY FEED (CENTER) */}
      <div className="lg:col-span-6 space-y-6">
        <div className="relative aspect-video bg-black rounded-[3rem] border-2 border-white/5 overflow-hidden shadow-2xl group">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute inset-0 p-10 flex flex-col justify-between pointer-events-none">
            <div className="flex justify-between items-start">
               <div className="bg-black/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10">
                 <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Precision Feed</p>
                 <p className="text-sm font-black italic">ARENA_720P_60FPS</p>
               </div>
               {active && (
                 <div className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-xl shadow-lg shadow-red-600/20">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-white">LIVE JUDGE ACTIVE</span>
                 </div>
               )}
            </div>
            
            <div className="bg-black/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 max-w-md self-center text-center animate-in slide-in-from-bottom duration-500">
               <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">AI Verbal Analysis</p>
               <p className="text-xl font-black italic uppercase leading-tight tracking-tighter text-white">
                 "{lastCall}"
               </p>
            </div>
          </div>

          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md transition-all">
               <div className="w-24 h-24 mb-8 bg-white text-black rounded-full flex items-center justify-center animate-pulse">
                 <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
               </div>
               <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-8">System Standby</h3>
               <button 
                 onClick={startLiveArena}
                 className="px-14 py-6 bg-white text-black font-black uppercase text-xs tracking-[0.3em] rounded-2xl hover:scale-105 transition-all shadow-2xl active:scale-95"
               >
                 Activate Arena Core
               </button>
            </div>
          )}
        </div>

        <div className="bg-zinc-950/80 border border-white/5 p-6 rounded-[2rem] flex justify-between items-center backdrop-blur-md">
           <div className="flex gap-4">
              <button 
                onClick={stopLiveArena}
                disabled={!active}
                className="px-8 py-3 bg-red-600/10 border border-red-600/20 text-red-500 font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-red-600/20 transition-all disabled:opacity-30"
              >
                Abort Session
              </button>
              <button 
                onClick={() => setCommentatorOn(!commentatorOn)}
                className={`px-8 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${commentatorOn ? 'bg-white text-black' : 'bg-zinc-900 text-zinc-500 border border-white/5'}`}
              >
                Commentator: {commentatorOn ? 'ON' : 'OFF'}
              </button>
           </div>
           <div className="text-[10px] font-black text-zinc-500 flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-1 h-3 bg-white/20 rounded-full"></div>
                <div className="w-1 h-5 bg-white/40 rounded-full"></div>
                <div className="w-1 h-4 bg-white/20 rounded-full"></div>
              </div>
              LATENCY_MINIMAL
           </div>
        </div>
      </div>

      {/* ZONE 3: TECHNICAL AUDIT (RIGHT) */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-zinc-950/80 border border-white/5 rounded-[2rem] p-8 backdrop-blur-xl">
          <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-8">Real-Time Metrics</h4>
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex justify-between text-[9px] font-black uppercase text-zinc-400">
                <span>Strike Velocity</span>
                <span className="text-white">OPTIMIZED</span>
              </div>
              <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-2/3 animate-pulse"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-[9px] font-black uppercase text-zinc-400">
                <span>Engagement Rate</span>
                <span className="text-white">HIGH</span>
              </div>
              <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 w-5/6"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-[9px] font-black uppercase text-zinc-400">
                <span>Ring Occupancy</span>
                <span className="text-white">CONTESTED</span>
              </div>
              <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 w-1/2"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-[2rem] p-8">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <h4 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Judge Directive</h4>
           </div>
           <p className="text-xs text-zinc-400 font-medium leading-relaxed italic">
             "Analyze the lead-hand extension for Blue Corner. Red is vulnerable to the counter-jab when lunging."
           </p>
        </div>
      </div>
    </div>
  );
};
