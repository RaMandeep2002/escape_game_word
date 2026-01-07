
import React from 'react';
import { ALPHABET } from '../constants';

interface KeyboardProps {
  usedLetters: string[];
  onKeyPress: (letter: string) => void;
  disabled: boolean;
}

const Keyboard: React.FC<KeyboardProps> = ({ usedLetters, onKeyPress, disabled }) => {
  return (
    <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-2 w-full max-w-2xl mx-auto">
      {ALPHABET.map((letter, idx) => {
        const isUsed = usedLetters.includes(letter);
        return (
          <button
            key={letter}
            onClick={() => onKeyPress(letter)}
            disabled={isUsed || disabled}
            data-tooltip={`Key: ${letter}`}
            style={{ animationDelay: `${idx * 0.02}s` }}
            className={`
              h-10 sm:h-12 flex items-center justify-center rounded-lg font-bold text-lg transition-all duration-300 key-tooltip animate-fade-in-up
              ${isUsed 
                ? 'bg-slate-800/30 text-slate-700 cursor-not-allowed border-transparent scale-95 opacity-30 grayscale' 
                : 'bg-slate-800 hover:bg-slate-700 active:scale-90 text-white border border-slate-700 hover:border-orange-500 hover:scale-115 hover:shadow-[0_0_25px_rgba(249,115,22,0.4)] shadow-md'
              }
              ${disabled && !isUsed ? 'opacity-50 cursor-not-allowed grayscale' : ''}
            `}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
};

export default Keyboard;
