
import React, { useState, useEffect, useRef } from 'react';

interface VisualizerProps {
  mistakes: number;
  maxMistakes: number;
  isGameOver: boolean;
  isWon: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ mistakes, maxMistakes, isGameOver, isWon }) => {
  const [isSnapping, setIsSnapping] = useState(false);
  const prevMistakes = useRef(mistakes);

  useEffect(() => {
    if (mistakes > prevMistakes.current) {
      setIsSnapping(true);
      const timer = setTimeout(() => setIsSnapping(false), 600);
      prevMistakes.current = mistakes;
      return () => clearTimeout(timer);
    }
    prevMistakes.current = mistakes;
  }, [mistakes]);

  // Position logic
  const verticalPosition = isWon 
    ? 95 
    : isGameOver 
      ? -20 // Submerged deeper for dramatic plunge
      : Math.max(5, 85 - (mistakes / maxMistakes) * 85);

  const transitionDuration = isGameOver ? '1800ms' : '600ms';
  const transitionEasing = isGameOver ? 'cubic-bezier(0.55, 0.055, 0.675, 0.19)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)';

  return (
    <div className="relative w-full h-80 lg:h-[600px] bg-slate-900 rounded-3xl border border-slate-700/50 overflow-hidden shadow-2xl">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(15,23,42,0.9)_100%)]"></div>

      {/* The Pit of Fire */}
      <div className={`absolute bottom-0 w-full transition-all duration-1000 ${isGameOver ? 'h-1/2' : 'h-32'} bg-gradient-to-t from-orange-600 via-red-600 to-transparent flex items-end justify-center overflow-hidden z-20`}>
        <div className={`absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 ${isGameOver ? 'animate-pulse' : ''}`}></div>
        <div className="flex space-x-1 justify-center w-full">
           {Array.from({length: 40}).map((_, i) => (
             <div 
                key={i} 
                className={`w-4 rounded-full animate-fire-flicker ${isGameOver ? 'h-48 bg-orange-400' : 'h-20 bg-orange-500'}`} 
                style={{
                  animationDelay: `${i * 0.03}s`, 
                  opacity: isGameOver ? 0.4 + (Math.random() * 0.5) : 0.2 + (Math.random() * 0.4),
                  filter: isGameOver ? 'blur(10px)' : 'blur(6px)'
                }}
             ></div>
           ))}
        </div>
      </div>

      {/* Fiery Blast on Loss */}
      <div className={`absolute inset-0 pointer-events-none bg-orange-600 mix-blend-screen transition-opacity duration-1000 z-30 ${isGameOver ? 'opacity-40' : 'opacity-0'}`}></div>

      {/* The Rope */}
      <div 
        className="absolute left-1/2 -translate-x-1/2 top-0 w-[4px] bg-amber-950 transition-all z-10"
        style={{ 
          height: `${100 - verticalPosition}%`, 
          boxShadow: '0 0 15px rgba(0,0,0,0.6)',
          transitionDuration: transitionDuration,
          transitionTimingFunction: transitionEasing,
          opacity: isGameOver ? 0.05 : 1
        }}
      >
          <div className="w-full h-full bg-[repeating-linear-gradient(0deg,_transparent,_transparent_6px,_rgba(0,0,0,0.4)_6px,_rgba(0,0,0,0.4)_12px)]"></div>
      </div>

      {/* The Man Container */}
      <div 
        className={`absolute left-1/2 -translate-x-1/2 transition-all z-10 ${isSnapping && !isGameOver ? 'animate-rope-snap' : ''}`}
        style={{ 
            top: `${100 - verticalPosition}%`,
            transitionDuration: transitionDuration,
            transitionTimingFunction: transitionEasing
        }}
      >
        <div className={`relative flex flex-col items-center origin-top ${isGameOver ? 'animate-plunge-dissolve' : 'animate-character-sway'}`}>
            <div className="w-4 h-4 bg-amber-950 rounded-full -mb-1 z-10"></div>
            
            <div className={`w-8 h-8 rounded-full bg-slate-300 border-2 border-slate-500 shadow-xl relative overflow-hidden transition-colors duration-1000 ${isGameOver ? 'bg-orange-200 border-orange-400' : ''}`}>
                <div className="absolute top-1.5 left-1.5 w-3 h-3 bg-white/20 rounded-full"></div>
            </div>

            <div className={`w-[4px] h-14 bg-slate-300 relative transition-colors duration-1000 ${isGameOver ? 'bg-orange-200' : ''}`}>
                <div className="absolute top-3 left-1/2 -translate-x-1/2 flex">
                    <div className={`w-10 h-[3px] bg-slate-300 -rotate-45 origin-right transition-all duration-1000 ${isGameOver ? 'bg-orange-200 rotate-[15deg]' : ''}`}></div>
                    <div className={`w-10 h-[3px] bg-slate-300 rotate(45deg) origin-left transition-all duration-1000 ${isGameOver ? 'bg-orange-200 -rotate-[15deg]' : ''}`}></div>
                </div>
                
                <div className="absolute top-full left-1/2 -translate-x-1/2 flex">
                    <div className={`w-12 h-[3px] bg-slate-300 rotate-[120deg] origin-top transition-all duration-1000 ${isGameOver ? 'bg-orange-200 rotate-[160deg]' : ''}`}></div>
                    <div className={`w-12 h-[3px] bg-slate-300 rotate-[60deg] origin-top transition-all duration-1000 ${isGameOver ? 'bg-orange-200 rotate-[20deg]' : ''}`}></div>
                </div>
            </div>
            
            {isGameOver && (
                <div className="absolute top-full mt-6 text-red-500 font-cinzel font-bold animate-bounce text-xs uppercase ember-glow whitespace-nowrap tracking-widest">
                    Lost to the Embers
                </div>
            )}
            
            {isWon && (
                <div className="absolute bottom-full mb-6 text-emerald-400 font-cinzel font-bold animate-pulse text-xs uppercase tracking-[0.3em] whitespace-nowrap">
                    Trial Conquered
                </div>
            )}
        </div>
      </div>

      <div className={`absolute inset-0 pointer-events-none bg-red-600/10 transition-opacity duration-300 ${isSnapping ? 'opacity-100' : 'opacity-0'}`}></div>
      <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t from-orange-950/40 via-transparent to-transparent transition-opacity duration-1000 ${isGameOver ? 'opacity-100' : 'opacity-40'}`}></div>
      <div className={`absolute inset-0 pointer-events-none bg-red-900/40 mix-blend-overlay transition-opacity duration-1000 ${isGameOver ? 'opacity-100' : 'opacity-0'}`}></div>
    </div>
  );
};

export default Visualizer;
