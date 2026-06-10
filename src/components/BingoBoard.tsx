import { motion } from 'motion/react';
import { BingoNumber, BingoLetter } from '../types';

interface BingoBoardProps {
  numbers: BingoNumber[];
  latestCalledNumber: BingoNumber | null;
  proposedNumber: number | null;
  onNumberClick: (num: BingoNumber) => void;
  isDarkMode?: boolean;
}

export default function BingoBoard({ 
  numbers, 
  latestCalledNumber, 
  proposedNumber, 
  onNumberClick,
  isDarkMode = false
}: BingoBoardProps) {
  const letters: BingoLetter[] = ['B', 'I', 'N', 'G', 'O'];

  // Vibrant Pride Month Rainbow spectrum column mappings with soft picnic drop shadows
  const cardStyles: Record<BingoLetter, { bg: string; border: string; glow: string; text: string }> = {
    B: {
      bg: 'bg-gradient-to-r from-red-500 to-rose-500',
      border: 'border-red-300',
      glow: 'shadow-md shadow-red-500/10',
      text: 'text-white font-black'
    },
    I: {
      bg: 'bg-gradient-to-r from-orange-400 to-amber-500',
      border: 'border-orange-300',
      glow: 'shadow-md shadow-orange-500/10',
      text: 'text-white font-black'
    },
    N: {
      bg: 'bg-gradient-to-r from-yellow-400 via-amber-350 to-yellow-500',
      border: 'border-yellow-200',
      glow: 'shadow-md shadow-yellow-500/10',
      text: 'text-amber-950 font-black'
    },
    G: {
      bg: 'bg-gradient-to-r from-green-500 to-emerald-555',
      border: 'border-green-300',
      glow: 'shadow-md shadow-green-500/10',
      text: 'text-white font-black'
    },
    O: {
      bg: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500',
      border: 'border-purple-300',
      glow: 'shadow-md shadow-purple-500/10',
      text: 'text-white font-black'
    },
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-5 gap-4" id="bingo-board-container">
      {letters.map((letter) => {
        // Filter numbers belonging to this letter group (15 per column)
        const letterNumbers = numbers.filter((num) => num.letter === letter);
        const style = cardStyles[letter];

        return (
          <div key={letter} className="flex flex-col gap-2.5" id={`bingo-column-${letter}`}>
            
            {/* Pride Palette Column Letter Header */}
            <div
              className={`h-14 font-display text-3.5xl font-black flex items-center justify-center rounded-2xl border-b-2 transition-all shadow-md
                ${style.bg} ${style.border} ${style.glow} ${style.text}
              `}
              id={`letter-header-${letter}`}
            >
              <span className="tracking-widest uppercase">{letter}</span>
            </div>

            {/* Structured 3-column subgrid for the numbers */}
            <div
              className={`grid grid-cols-3 gap-1.5 p-2 border shadow-sm rounded-2xl transition-colors
                ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}
              id={`grid-cell-container-${letter}`}
            >
              {letterNumbers.map((num) => {
                const isLatest = latestCalledNumber && latestCalledNumber.number === num.number;
                const isProposed = proposedNumber === num.number;

                return (
                  <motion.button
                    key={num.number}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onNumberClick(num)}
                    id={`num-card-${num.number}`}
                    className={`relative flex h-14 items-center justify-center rounded-xl font-display text-xl font-black transition-all cursor-pointer select-none border-2
                      ${
                        num.called
                          ? isLatest
                            ? 'bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-500 text-slate-950 border-white shadow-[0_0_15px_rgba(234,179,8,0.6)] scale-[1.05] ring-2 ring-yellow-400/50 z-10'
                            : 'bg-gradient-to-b from-amber-200 via-yellow-50 to-amber-300 text-amber-950 border-amber-300 shadow-sm shadow-amber-200/30'
                          : isProposed
                            ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white border-white animate-pulse shadow-[0_0_15px_rgba(236,72,153,0.7)] scale-[1.03] z-10'
                            : isDarkMode
                              ? 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-slate-100'
                              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
                      }
                    `}
                  >
                    {/* Live pinging indicator for active target */}
                    {isLatest && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-95"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-yellow-400"></span>
                      </span>
                    )}

                    {/* Pending star badge for proposed/staging card */}
                    {isProposed && !num.called && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-90"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
                      </span>
                    )}

                    {/* Styled numeric indicator */}
                    <span className="tracking-tight">{num.number}</span>
                  </motion.button>
                );
              })}
            </div>

          </div>
        );
      })}
    </div>
  );
}

