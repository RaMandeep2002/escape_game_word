
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Difficulty, GameStatus, GameState } from './types';
import { MAX_MISTAKES, ALPHABET } from './constants';
import { fetchNewWord } from './services/geminiService';
import Hero from './components/Hero';
import Keyboard from './components/Keyboard';
import Visualizer from './components/Visualizer';
import Results from './components/Results';
import HowToPlayModal from './components/HowToPlayModal';
import { playSound } from './utils/audio';

const STORAGE_KEY = 'ember_escape_save_v1';
const HISTORY_KEY = 'ember_escape_history_v1';
const TURN_TIME_LIMIT = 60;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    status: GameStatus.START,
    difficulty: Difficulty.EASY,
    wordDetails: null,
    guessedLetters: [],
    mistakes: 0,
    score: 0,
    consecutiveWins: 0,
    timeLeft: TURN_TIME_LIMIT,
  });

  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [loadingMessage, setLoadingMessage] = useState("Summoning from the void...");
  const [isShaking, setIsShaking] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [isConfirmingQuit, setIsConfirmingQuit] = useState(false);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persistence: Load Saved State & Word History
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setHasSavedGame(true);
    }
    const history = localStorage.getItem(HISTORY_KEY);
    if (history) {
      try {
        setUsedWords(JSON.parse(history));
      } catch (e) {
        setUsedWords([]);
      }
    }
  }, []);

  // Persistence: Save Game State
  useEffect(() => {
    if (gameState.status !== GameStatus.START && gameState.status !== GameStatus.LOADING) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      setHasSavedGame(true);
    }
  }, [gameState]);

  // Persistence: Save Word History
  useEffect(() => {
    if (usedWords.length > 0) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(usedWords));
    }
  }, [usedWords]);

  // Handle countdown
  useEffect(() => {
    if (gameState.status === GameStatus.PLAYING && !isConfirmingQuit) {
      timerRef.current = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return { ...prev, timeLeft: 0, status: GameStatus.TIME_EXPIRED };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.status, isConfirmingQuit]);

  // Handle Time Expired transition
  useEffect(() => {
    if (gameState.status === GameStatus.TIME_EXPIRED) {
      playSound('loss');
      // Deduct points for timeout
      setGameState(prev => ({ 
        ...prev, 
        score: Math.max(0, prev.score - 20),
        consecutiveWins: 0 
      }));
      
      const timeout = setTimeout(() => {
        handleNextWord();
      }, 3000); // Give user 3 seconds to see the revealed word context
      
      return () => clearTimeout(timeout);
    }
  }, [gameState.status]);

  useEffect(() => {
    if (gameState.mistakes > 0 && gameState.status === GameStatus.PLAYING) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 400);
      return () => clearTimeout(timer);
    }
  }, [gameState.mistakes, gameState.status]);

  const initGame = async (difficulty: Difficulty, preserveScore: boolean = false) => {
    setGameState(prev => ({ 
      ...prev, 
      status: GameStatus.LOADING, 
      difficulty,
      score: preserveScore ? prev.score : 0,
      consecutiveWins: preserveScore ? prev.consecutiveWins : 0,
      timeLeft: TURN_TIME_LIMIT
    }));
    
    setLoadingMessage(preserveScore ? "Escalating the Trial..." : "Summoning a unique Trial...");
    
    try {
      const details = await fetchNewWord(difficulty, usedWords);
      
      setUsedWords(prev => {
        const next = [...prev, details.word];
        return next.slice(-200);
      });

      setGameState(prev => ({
        ...prev,
        status: GameStatus.PLAYING,
        wordDetails: details,
        guessedLetters: [],
        mistakes: 0,
        timeLeft: TURN_TIME_LIMIT
      }));
    } catch (error) {
      console.error("Trial failure:", error);
      alert("The spirits are restless. Could not fetch a word.");
      setGameState(prev => ({ ...prev, status: GameStatus.START }));
    }
  };

  const loadSavedGame = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setGameState(parsed);
    }
  };

  const clearSavedGame = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(HISTORY_KEY);
    setHasSavedGame(false);
    setUsedWords([]);
    setGameState(prev => ({ ...prev, status: GameStatus.START, score: 0, consecutiveWins: 0, timeLeft: TURN_TIME_LIMIT }));
  };

  const executeQuit = () => {
    setGameState(prev => ({ ...prev, status: GameStatus.QUIT }));
    setIsConfirmingQuit(false);
    playSound('loss');
  };

  const handleGuess = useCallback((letter: string) => {
    if (gameState.status !== GameStatus.PLAYING || !gameState.wordDetails || isConfirmingQuit) return;
    
    setGameState(prev => {
      const char = letter.toUpperCase();
      if (prev.guessedLetters.includes(char)) return prev;

      const isCorrect = prev.wordDetails!.word.includes(char);
      const newGuessedLetters = [...prev.guessedLetters, char];
      const newMistakes = isCorrect ? prev.mistakes : prev.mistakes + 1;
      
      const scoreChange = isCorrect ? 10 : -10;
      const newScore = Math.max(0, prev.score + scoreChange);

      if (isCorrect) playSound('correct');
      else playSound('incorrect');

      const wordChars = Array.from(new Set(prev.wordDetails!.word.split('')));
      const isWon = wordChars.every(c => newGuessedLetters.includes(c));
      const isLost = newMistakes >= MAX_MISTAKES;

      let newStatus = GameStatus.PLAYING;
      let newConsecutiveWins = prev.consecutiveWins;

      if (isWon) {
        newStatus = GameStatus.WON;
        newConsecutiveWins += 1;
        playSound('win');
      } else if (isLost) {
        newStatus = GameStatus.LOST;
        newConsecutiveWins = 0;
        playSound('loss');
      }

      return {
        ...prev,
        guessedLetters: newGuessedLetters,
        mistakes: newMistakes,
        status: newStatus,
        score: newScore,
        consecutiveWins: newConsecutiveWins
      };
    });
  }, [gameState.status, gameState.wordDetails, isConfirmingQuit]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const char = e.key.toUpperCase();
      if (ALPHABET.includes(char) && !showTutorial && !isConfirmingQuit) {
        handleGuess(char);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGuess, showTutorial, isConfirmingQuit]);

  const handleNextWord = () => {
    let nextDiff = gameState.difficulty;
    if (gameState.status === GameStatus.WON && gameState.consecutiveWins % 2 === 0) {
      if (gameState.difficulty === Difficulty.EASY) nextDiff = Difficulty.MEDIUM;
      else if (gameState.difficulty === Difficulty.MEDIUM) nextDiff = Difficulty.HARD;
    }
    initGame(nextDiff, true);
  };

  const renderContent = () => {
    switch (gameState.status) {
      case GameStatus.START:
        return (
          <Hero 
            selectedDifficulty={gameState.difficulty}
            onSelectDifficulty={(d) => {
              setGameState(prev => ({ ...prev, difficulty: d }));
              playSound('ui');
            }}
            onStart={() => initGame(gameState.difficulty, false)}
            onShowTutorial={() => setShowTutorial(true)}
            onLoadGame={loadSavedGame}
            hasSavedGame={hasSavedGame}
          />
        );

      case GameStatus.LOADING:
        return (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div className="absolute inset-0 bg-orange-600/10 rounded-full blur-[100px] animate-pulse"></div>
              <div className="absolute w-32 h-32 bg-orange-500/20 rounded-full blur-[40px] animate-ping opacity-20"></div>
              <div className="w-24 h-24 bg-gradient-to-br from-orange-400 via-red-600 to-orange-800 rounded-full animate-ember-load shadow-[0_0_60px_rgba(234,88,12,0.8)] border-4 border-orange-300/20 flex items-center justify-center">
                 <div className="w-4 h-4 bg-white rounded-full blur-[4px] animate-fire-flicker"></div>
              </div>
              <div className="absolute inset-0 animate-spin-slow">
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-12 bg-orange-500 rounded-full blur-[4px] animate-fire-flicker"></div>
                 <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-16 bg-red-600 rounded-full blur-[6px] animate-fire-flicker" style={{animationDelay: '0.4s'}}></div>
              </div>
            </div>
            <div className="mt-20 text-center space-y-6">
              <h2 className="text-orange-500 font-cinzel text-3xl md:text-4xl animate-pulse tracking-[0.4em] font-bold uppercase ember-glow">
                {loadingMessage}
              </h2>
            </div>
          </div>
        );

      case GameStatus.PLAYING:
      case GameStatus.TIME_EXPIRED:
        const currentWord = gameState.wordDetails?.word || "";
        const timerPercent = (gameState.timeLeft / TURN_TIME_LIMIT) * 100;
        
        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-0 lg:min-h-[calc(100vh-80px)] relative">
            {isConfirmingQuit && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm animate-fade-in">
                <div className="bg-slate-900 border border-red-900/50 p-8 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl animate-shake">
                  <h3 className="text-2xl font-cinzel font-bold text-red-500 uppercase tracking-widest">Abandon Trial?</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Surrendering now will finalize your score and release the current soul back to the void.
                  </p>
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={executeQuit}
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-red-600/20"
                    >
                      CONFIRM SURRENDER
                    </button>
                    <button 
                      onClick={() => setIsConfirmingQuit(false)}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition-all"
                    >
                      CONTINUE STRUGGLE
                    </button>
                  </div>
                </div>
              </div>
            )}

            {gameState.status === GameStatus.TIME_EXPIRED && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/40 backdrop-blur-md pointer-events-none animate-fade-in">
                    <div className="text-center space-y-4">
                        <h2 className="text-6xl font-cinzel font-black text-red-500 animate-shake uppercase tracking-[0.5em] ember-glow">TIME EXPIRED</h2>
                        <p className="text-2xl text-white font-bold animate-pulse">-20 POINTS</p>
                    </div>
                </div>
            )}

            <div className="w-full flex flex-col items-center justify-center p-6 lg:p-12 lg:border-r border-slate-900 bg-slate-950/40 animate-fade-in-up">
              <div className="w-full max-w-2xl">
                <Visualizer 
                  mistakes={gameState.mistakes} 
                  maxMistakes={MAX_MISTAKES} 
                  isGameOver={gameState.status === GameStatus.TIME_EXPIRED}
                  isWon={false}
                />
              </div>
            </div>

            <div className="w-full flex flex-col items-center justify-center p-6 lg:p-16 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="w-full max-w-2xl flex flex-col space-y-12">
                <div className="flex justify-between items-center bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Player Standing</span>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-cinzel font-bold text-orange-500">{gameState.score} Points</span>
                            {gameState.consecutiveWins > 0 && (
                                <span className="bg-orange-600/20 text-orange-400 text-[9px] px-2 py-0.5 rounded-full border border-orange-500/30 animate-pulse">
                                    Streak: {gameState.consecutiveWins}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Time Remaining</span>
                        <div className="text-xl font-mono font-bold text-orange-400">{gameState.timeLeft}s</div>
                    </div>
                    <button 
                        onClick={() => {
                          setIsConfirmingQuit(true);
                          playSound('ui');
                        }}
                        className="px-4 py-2 bg-red-950/20 hover:bg-red-900/40 border border-red-900/30 text-red-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all active:scale-95"
                    >
                        Surrender
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/50">
                        <div 
                            className={`h-full transition-all duration-1000 ease-linear ${gameState.timeLeft < 10 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'bg-orange-500'}`}
                            style={{ width: `${timerPercent}%` }}
                        ></div>
                    </div>
                </div>

                <div className="space-y-8 text-center lg:text-left">
                  <div 
                    data-tooltip={gameState.wordDetails?.definition}
                    className={`flex flex-wrap justify-center lg:justify-start gap-3 word-tooltip cursor-help ${isShaking ? 'animate-shake' : ''}`}
                  >
                    {currentWord.split('').map((char, idx) => (
                      <div 
                        key={`${idx}-${char}`}
                        className={`w-10 h-14 sm:w-16 sm:h-24 flex items-center justify-center text-3xl sm:text-6xl font-bold border-b-4 transition-all duration-500
                          ${gameState.guessedLetters.includes(char) || gameState.status === GameStatus.TIME_EXPIRED ? 'border-orange-500 text-white animate-reveal-shimmer' : 'border-slate-800 text-transparent bg-slate-900/40'}
                        `}
                      >
                        {(gameState.guessedLetters.includes(char) || gameState.status === GameStatus.TIME_EXPIRED) ? char : ''}
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900/60 p-8 rounded-3xl border border-slate-800/60 backdrop-blur-md space-y-6 shadow-xl">
                    <div>
                      <p className="text-orange-500/50 text-[11px] font-black uppercase tracking-[0.2em] mb-2">Oracle's Cryptic Hint</p>
                      <p className="text-2xl text-slate-100 italic font-cinzel leading-snug">"{gameState.wordDetails?.hint}"</p>
                    </div>
                    <div className="pt-6 border-t border-slate-800/80 flex justify-between items-center text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                      <div className="flex items-center gap-2">
                         Trial: <span className="text-slate-300 ml-1">{gameState.difficulty}</span>
                      </div>
                      <div className="flex items-center gap-2">
                         Mistakes: <span className={gameState.mistakes > 4 ? "text-red-500 animate-pulse" : "text-slate-300"}>{gameState.mistakes} / {MAX_MISTAKES}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Keyboard 
                    usedLetters={gameState.guessedLetters}
                    onKeyPress={handleGuess}
                    disabled={gameState.status === GameStatus.TIME_EXPIRED}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case GameStatus.WON:
      case GameStatus.LOST:
      case GameStatus.QUIT:
        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-0 lg:min-h-[calc(100vh-80px)]">
            <div className="w-full flex flex-col items-center justify-center p-6 lg:p-12 lg:border-r border-slate-900 bg-slate-950/40 space-y-12 animate-fade-in-up">
              <div className="w-full max-w-2xl">
                <Visualizer 
                  mistakes={gameState.mistakes} 
                  maxMistakes={MAX_MISTAKES} 
                  isGameOver={gameState.status !== GameStatus.WON}
                  isWon={gameState.status === GameStatus.WON}
                />
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                 {gameState.wordDetails?.word.split('').map((char, idx) => (
                   <div 
                      key={idx} 
                      className={`w-12 h-16 border-2 flex items-center justify-center text-3xl font-bold rounded-xl shadow-lg
                        ${gameState.status === GameStatus.WON 
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400 animate-victory-hop shadow-emerald-500/10' 
                            : 'bg-red-950/40 border-red-500/50 text-red-400 shadow-red-500/10'
                        }`}
                      style={{ animationDelay: `${idx * 0.1}s` }}
                   >
                      {char}
                   </div>
                 ))}
              </div>
            </div>
            
            <div className="w-full flex flex-col items-center justify-center p-6 lg:p-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800/50 mb-8 w-full max-w-md text-center transition-all hover:border-orange-500/30 shadow-xl">
                 <span className="text-xs text-slate-500 uppercase font-black tracking-widest block mb-1">Final Performance Record</span>
                 <div className="text-5xl font-cinzel font-bold text-white mb-2">{gameState.score}</div>
                 <span className="text-xs text-orange-500 uppercase font-bold tracking-tighter">Points Accumulated</span>
                 {gameState.status === GameStatus.WON && gameState.consecutiveWins % 2 === 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-800/50 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] animate-pulse">
                        Next Word Escalated to Higher Difficulty
                    </div>
                 )}
              </div>
              <Results 
                status={gameState.status} 
                details={gameState.wordDetails!} 
                onNextWord={handleNextWord}
                onChangeDifficulty={() => {
                  setGameState(prev => ({ ...prev, status: GameStatus.START, consecutiveWins: 0, score: 0 }));
                  playSound('ui');
                }}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-orange-600 selection:text-white">
      <nav className="p-6 flex justify-between items-center border-b border-slate-900/50 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => {
          if (gameState.status !== GameStatus.START) {
            setGameState(prev => ({ ...prev, status: GameStatus.START, score: 0, consecutiveWins: 0 }));
            playSound('ui');
          }
        }}>
           <div className="w-8 h-8 bg-orange-600 rounded shadow-lg flex items-center justify-center font-cinzel font-bold text-white group-hover:scale-110 transition-transform">E</div>
           <span className="font-cinzel font-bold tracking-widest text-slate-300 animate-float">EMBER ESCAPE</span>
        </div>
        <div className="flex items-center gap-4">
           {gameState.status === GameStatus.PLAYING && (
             <div className="hidden sm:flex items-center gap-4 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800/50 animate-fade-in">
               <div className="flex flex-col items-end border-r border-slate-800 pr-4">
                  <span className="text-[9px] text-slate-500 font-black uppercase leading-none mb-1">Score</span>
                  <span className="text-orange-500 font-bold leading-none">{gameState.score}</span>
               </div>
               <div className="flex flex-col items-start">
                  <span className="text-[9px] text-slate-500 font-black uppercase leading-none mb-1">Streak</span>
                  <span className="text-emerald-500 font-bold leading-none">{gameState.consecutiveWins}</span>
               </div>
             </div>
           )}
           <button onClick={() => setShowTutorial(true)} className="text-slate-500 hover:text-white transition-all text-xs font-bold uppercase tracking-widest hover:scale-105 active:scale-95">Protocol</button>
        </div>
      </nav>

      <main>{renderContent()}</main>

      {showTutorial && (
        <HowToPlayModal 
          onClose={() => setShowTutorial(false)} 
          onClearProgress={clearSavedGame} 
          hasSavedGame={hasSavedGame}
        />
      )}
    </div>
  );
};

export default App;
