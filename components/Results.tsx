
import React from 'react';
import { GameStatus, WordDetails } from '../types';

interface ResultsProps {
  status: GameStatus;
  details: WordDetails;
  onNextWord: () => void;
  onChangeDifficulty: () => void;
}

const Results: React.FC<ResultsProps> = ({ status, details, onNextWord, onChangeDifficulty }) => {
  const isWon = status === GameStatus.WON;
  const isQuit = status === GameStatus.QUIT;

  let title = "TRIAL FAILED";
  let description = "The flames have claimed another. Your hesitation in the trial of words has led to a somber end.";
  let colorClass = "text-red-500";
  let bgClass = "bg-red-900/20 border-red-500/50";

  if (isWon) {
    title = "TRIAL SURVIVED";
    description = "The soul has ascended. Your mastery of language has broken the tether of the abyss.";
    colorClass = "text-emerald-400";
    bgClass = "bg-emerald-900/20 border-emerald-500/50";
  } else if (isQuit) {
    title = "TRIAL SURRENDERED";
    description = "The struggle has ceased. You chose to step away from the embers, leaving the fate of the soul to silence.";
    colorClass = "text-slate-400";
    bgClass = "bg-slate-900/40 border-slate-700/50";
  }

  return (
    <div className="max-w-3xl mx-auto w-full p-6 animate-result-fade">
      <div className={`rounded-3xl p-8 mb-8 text-center border-2 transition-colors duration-1000 ${bgClass} shadow-lg`}>
        <h2 className={`text-4xl md:text-6xl font-cinzel font-bold mb-4 ${colorClass} ${isWon ? 'animate-victory-text' : isQuit ? '' : 'animate-defeat-text'}`}>
          {title}
        </h2>
        
        <p className={`text-sm md:text-base font-light mb-6 tracking-wide italic max-w-lg mx-auto ${isWon ? 'text-emerald-200/70' : 'text-slate-300/70'}`}>
          {description}
        </p>
        
        <div className="space-y-2">
            <span className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">The Forbidden Word</span>
            <p className={`text-5xl md:text-7xl font-bold tracking-[0.2em] transition-all duration-1000 ${isWon ? 'text-white animate-victory-glow' : 'text-slate-300'}`}>
                {details.word}
            </p>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 space-y-8 backdrop-blur-sm shadow-xl">
        <section>
          <h3 className="text-orange-500 font-cinzel font-bold text-xl mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
            Linguistic Essence
          </h3>
          <p className="text-lg text-slate-200 leading-relaxed font-light italic">
            "{details.definition}"
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="space-y-4">
             <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest border-b border-slate-700 pb-1">Contextual Use</h3>
             
             <div className="space-y-1">
                <span className="text-orange-400/70 text-[10px] font-bold uppercase tracking-tighter">As a Noun</span>
                <p className="text-slate-300 text-sm font-medium leading-snug">{details.nounExample}</p>
             </div>

             <div className="space-y-1">
                <span className="text-orange-400/70 text-[10px] font-bold uppercase tracking-tighter">Personal Context</span>
                <p className="text-slate-300 text-sm font-medium leading-snug">{details.pronounExample}</p>
             </div>

             <div className="space-y-1">
                <span className="text-orange-400/70 text-[10px] font-bold uppercase tracking-tighter">As an Adjective</span>
                <p className="text-slate-300 text-sm font-medium leading-snug">{details.adjectiveExample}</p>
             </div>
          </section>

          <section className="flex flex-col justify-end space-y-4">
            {!isQuit && (
              <button
                onClick={onNextWord}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-600/20 transition-all hover:scale-105 active:scale-95 group relative overflow-hidden"
              >
                <span className="relative z-10">CONTINUE THE ASCENT</span>
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:animate-pulse group-hover:opacity-100 transition-opacity"></div>
              </button>
            )}
            
            <button
              onClick={onChangeDifficulty}
              className={`w-full font-bold py-4 rounded-xl transition-all hover:scale-105 active:scale-95 border ${
                isQuit 
                  ? 'bg-white text-slate-900 border-white hover:bg-slate-200' 
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600'
              }`}
            >
              {isQuit ? 'RETURN TO SANCTUARY' : 'ALTER THE TRIAL'}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Results;
