
import React from 'react';

interface VideoUploaderProps {
  onFileSelect: (file: File) => void;
  isAnalyzing: boolean;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onFileSelect, isAnalyzing }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="w-full max-w-xl group">
      <label className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-zinc-800 rounded-3xl cursor-pointer bg-zinc-950/50 hover:bg-zinc-900/50 hover:border-zinc-700 transition-all overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="flex flex-col items-center justify-center pt-5 pb-6 px-10 text-center relative z-10">
          <div className="w-16 h-16 mb-4 bg-white text-black rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="mb-2 text-xl font-black uppercase tracking-tighter">Upload Bout Footage</p>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">
            MP4, MOV or WebM (Max 50MB)<br/>
            Optimized for AI Judges
          </p>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="video/*" 
          onChange={handleChange} 
          disabled={isAnalyzing}
        />
      </label>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { label: 'Technical', val: 'Precision' },
          { label: 'Scoring', val: 'Clean Hits' },
          { label: 'Safety', val: 'Referee AI' }
        ].map((stat) => (
          <div key={stat.label} className="bg-zinc-900/50 border border-zinc-800 p-3 rounded-xl text-center">
            <p className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.2em]">{stat.label}</p>
            <p className="text-[10px] font-bold text-white uppercase">{stat.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
