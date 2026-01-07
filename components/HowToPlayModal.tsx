
import React from 'react';

interface HowToPlayModalProps {
  onClose: () => void;
  onClearProgress: () => void;
  hasSavedGame: boolean;
}

const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose, onClearProgress, hasSavedGame }) => {
  const handleClear = () => {
    if (confirm("Are you certain you wish to purge all trial records? This action cannot be undone.")) {
      onClearProgress();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-lg animate-result-fade">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        <div className="p-8 space-y-8">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h2 className="text-3xl font-cinzel font-bold text-orange-500 tracking-widest">TRIAL PROTOCOL</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-all hover:rotate-90">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6 text-slate-300">
            <section className="space-y-2">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-orange-600 rounded-full"></span>
                The Objective
              </h3>
              <p className="leading-relaxed">
                A lost soul is tethered above the eternal embers. Your goal is to identify the <span className="text-orange-400 font-bold">Forbidden Word</span> before the rope yields to the flames.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-orange-600 rounded-full"></span>
                The Mechanics
              </h3>
              <ul className="list-disc pl-5 space-y-3">
                <li><span className="text-emerald-400 font-semibold">Correct Letters:</span> Loosen the ropes, moving the soul <span className="text-emerald-300">upward</span>.</li>
                <li><span className="text-red-400 font-semibold">Mistakes:</span> Tighten the descent. <span className="font-bold text-white">6 errors</span> will snap the tether.</li>
                <li><span className="text-orange-400 font-semibold">Uniqueness:</span> Every word is summoned uniquely; repetition is forbidden.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-orange-600 rounded-full"></span>
                Persistence
              </h3>
              <p className="text-sm">
                Trials are auto-saved. You can resume your struggle at any time.
              </p>
            </section>
          </div>

          <div className="flex flex-col space-y-3 pt-4">
            <button 
              onClick={onClose}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-orange-600/20 active:scale-95"
            >
              I UNDERSTAND
            </button>
            
            {hasSavedGame && (
              <button 
                onClick={handleClear}
                className="w-full bg-red-950/30 hover:bg-red-900/40 text-red-400/70 hover:text-red-400 text-xs font-bold py-3 rounded-xl transition-all uppercase tracking-widest border border-red-900/40"
              >
                Clear Saved Progress
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowToPlayModal;
