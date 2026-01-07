
import React from 'react';
import { Difficulty } from '../types';

interface HeroProps {
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (d: Difficulty) => void;
  onStart: () => void;
  onShowTutorial: () => void;
  onLoadGame: () => void;
  hasSavedGame: boolean;
}

const Hero: React.FC<HeroProps> = ({ 
  selectedDifficulty, 
  onSelectDifficulty, 
  onStart, 
  onShowTutorial, 
  onLoadGame,
  hasSavedGame 
}) => {
  const getTooltipContent = (d: Difficulty) => {
    switch(d) {
      case Difficulty.EASY: return "Common words with 3-4 letters. A gentle trial.";
      case Difficulty.MEDIUM: return "Challenging words with 5-6 letters. Requires a deeper grasp.";
      case Difficulty.HARD: return "Complex or rare vocabulary (7-8 letters). For true scholars.";
      default: return "";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] text-center px-4 space-y-12 max-w-4xl mx-auto py-12">
      <div className="space-y-4 animate-fade-in-up">
        <h1 className="text-5xl md:text-8xl font-cinzel font-bold ember-glow tracking-widest text-orange-600 animate-float">
          EMBER ESCAPE
        </h1>
        <p className="text-lg md:text-xl text-slate-400 font-light max-w-2xl mx-auto italic">
          "A soul hangs by a thread above eternal flames. Save them through linguistic mastery."
        </p>
      </div>

      <div className="flex flex-col space-y-6 w-full max-w-md animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-3 gap-3">
          {(Object.values(Difficulty) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => onSelectDifficulty(d)}
              data-tooltip={getTooltipContent(d)}
              className={`difficulty-tooltip py-3 px-2 rounded-xl border-2 transition-all font-bold tracking-wider text-xs hover:scale-110 active:scale-95 hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] ${
                selectedDifficulty === d
                  ? 'bg-orange-600 border-orange-400 text-white shadow-lg shadow-orange-600/40 scale-105 animate-pulse-glow'
                  : 'bg-slate-800/40 border-slate-800 text-slate-500 hover:border-slate-600'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <button
            onClick={onStart}
            className="group relative w-full bg-white text-slate-900 hover:bg-orange-600 hover:text-white py-5 px-8 rounded-2xl font-bold text-2xl transition-all active:scale-95 shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:shadow-orange-600/50 overflow-hidden"
          >
            <span className="relative z-10">BEGIN THE TRIAL</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none"></div>
          </button>
          
          <div className="flex gap-3">
            {hasSavedGame && (
              <button
                onClick={onLoadGame}
                className="flex-1 bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-800/40 py-3 rounded-xl font-bold text-[10px] tracking-[0.2em] transition-all uppercase hover:scale-105 active:scale-95"
              >
                Resume Trial
              </button>
            )}

            <button
              onClick={onShowTutorial}
              className="flex-1 bg-slate-800/50 text-slate-400 border border-slate-700 hover:text-white py-3 rounded-xl font-bold text-[10px] tracking-[0.2em] transition-all uppercase hover:scale-105 active:scale-95"
            >
              How to Play
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 text-slate-600 text-xs font-bold uppercase tracking-widest animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="p-4 border border-slate-900 rounded-2xl bg-slate-900/20 hover:bg-slate-900/40 hover:scale-105 transition-all">
          <span className="text-slate-400 block mb-1">Educational</span>
          Contextual Vocabulary
        </div>
        <div className="p-4 border border-slate-900 rounded-2xl bg-slate-900/20 hover:bg-slate-900/40 hover:scale-105 transition-all">
          <span className="text-slate-400 block mb-1">Dramatic</span>
          Real-time Stakes
        </div>
        <div className="p-4 border border-slate-900 rounded-2xl bg-slate-900/20 hover:bg-slate-900/40 hover:scale-105 transition-all">
          <span className="text-slate-400 block mb-1">Dynamic</span>
          AI-Generated Trials
        </div>
      </div>
    </div>
  );
};

export default Hero;
