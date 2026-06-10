import { motion, AnimatePresence } from 'motion/react';
import { BingoNumber, BingoLetter } from '../types';
import { Sparkles, History, Radio, CheckCircle } from 'lucide-react';

interface LatestCalledProps {
  latestNumber: BingoNumber | null;
  proposedNumber: number | null;
  history: number[]; // Ordered array of called numbers (by their call order: newest last)
  numbers: BingoNumber[];
  onConfirmProposed?: () => void;
  screenMode?: 'audience' | 'admin' | 'split';
  isSynced?: boolean;
  isCloudAdmin?: boolean;
  isDarkMode?: boolean;
}

export default function LatestCalled({ 
  latestNumber, 
  proposedNumber, 
  history, 
  numbers,
  onConfirmProposed,
  screenMode = 'split',
  isSynced = false,
  isCloudAdmin = false,
  isDarkMode = false
}: LatestCalledProps) {
  // Extract previous numbers (excluding the current latest one)
  const previousNumbers = history
    .slice(0, -1) // All except latest
    .slice(-4)    // Last 4 entries of previous
    .reverse()    // Order with newest first
    .map((numVal) => numbers.find((n) => n.number === numVal))
    .filter((n): n is BingoNumber => !!n);

  // Generate helper formatting for any raw proposed ID
  const proposedObj = proposedNumber
    ? numbers.find((n) => n.number === proposedNumber) || null
    : null;

  // Letter colors for display
  const letterColors: Record<BingoLetter, string> = {
    B: 'text-red-500',
    I: 'text-orange-500',
    N: isDarkMode ? 'text-amber-400' : 'text-amber-500',
    G: 'text-green-600',
    O: 'text-purple-600',
  };

  const letterBgs: Record<BingoLetter, string> = {
    B: isDarkMode ? 'bg-red-950/20 border-red-900/45 text-red-200' : 'bg-red-50 border-red-150 bg-white',
    I: isDarkMode ? 'bg-orange-950/20 border-orange-900/45 text-orange-200' : 'bg-orange-50 border-orange-150 bg-white',
    N: isDarkMode ? 'bg-yellow-950/20 border-yellow-900/45 text-amber-300' : 'bg-yellow-50 border-yellow-150 bg-white',
    G: isDarkMode ? 'bg-green-950/20 border-green-900/45 text-green-200' : 'bg-green-50 border-green-150 bg-white',
    O: isDarkMode ? 'bg-purple-950/20 border-purple-900/45 text-purple-205' : 'bg-purple-50 border-purple-150 bg-white',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full max-w-7xl mx-auto" id="latest-called-section">
      
      {/* 1. Proposed Number Staging Column (ON THE LEFT of the last called element as requested) */}
      <div className="lg:col-span-4 flex flex-col items-center justify-start" id="proposed-staging-column">
        <div className={`font-display text-xs font-black tracking-[0.25em] uppercase mb-2.5 flex items-center gap-2
          ${isDarkMode ? 'text-pink-500' : 'text-pink-600'}`}>
          <Sparkles className="h-3.5 w-3.5 animate-pulse text-pink-500" />
          PROPOSED NEXT CALL
        </div>

        {/* Dynamic Rainbow gradient border box */}
        <div 
          className={`relative w-full h-36 rounded-3xl p-0.5 overflow-hidden flex flex-col justify-center items-center transition-all duration-300 border
            ${proposedObj 
              ? isDarkMode
                ? 'shadow-lg border-pink-905/30 bg-gradient-to-br from-pink-950/30 to-purple-950/25' 
                : 'shadow-lg border-pink-200 bg-gradient-to-br from-pink-50/50 to-purple-50/20 bg-white' 
              : isDarkMode
                ? 'border-slate-805 bg-slate-900 hover:border-pink-900/50'
                : 'border-slate-200 bg-white hover:border-pink-300/30'
            }`}
          id="proposed-box"
        >
          {proposedObj && (
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-yellow-500/5 to-purple-500/5 animate-pulse" />
          )}

          <AnimatePresence mode="wait">
            {proposedObj ? (
              isSynced && !isCloudAdmin ? (
                <motion.div
                  key={proposedObj.number}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-1 px-4 cursor-default select-none outline-none"
                  id="confirm-proposed-trigger-readonly"
                >
                  <div className="flex items-center gap-2 font-display text-4xl md:text-5xl font-black tracking-tighter">
                    <span className={letterColors[proposedObj.letter]}>{proposedObj.letter}</span>
                    <span className="text-slate-350">-</span>
                    <span className={isDarkMode ? 'text-white' : 'text-slate-850'}>{proposedObj.number}</span>
                  </div>
                  
                  {/* Read-only notification badge */}
                  <div className="flex items-center gap-1.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] uppercase font-black tracking-widest px-3.5 py-1 rounded-full animate-pulse shadow-md mt-1">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                    <span>HOST STAGING CALL</span>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  key={proposedObj.number}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={onConfirmProposed}
                  className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-1 px-4 cursor-pointer active:scale-95 transition-all outline-none"
                  id="confirm-proposed-trigger"
                  title="Tap to verify and record this number officially!"
                >
                  <div className="flex items-center gap-2 font-display text-4xl md:text-5xl font-black tracking-tighter">
                    <span className={letterColors[proposedObj.letter]}>{proposedObj.letter}</span>
                    <span className="text-slate-350">-</span>
                    <span className={isDarkMode ? 'text-white' : 'text-slate-800'}>{proposedObj.number}</span>
                  </div>
                  
                  {/* Clear call confirmation action feedback */}
                  <div className="flex items-center gap-1 bg-yellow-400 text-slate-950 text-[10px] uppercase font-black tracking-widest px-3.5 py-1 rounded-full animate-bounce shadow-md shadow-yellow-500/10 mt-1">
                    <CheckCircle className="h-3 w-3 text-slate-950" />
                    <span>TAP TO CONFIRM CALL</span>
                  </div>
                </motion.button>
              )
            ) : (
              <motion.div
                key="awaiting-admin"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`relative z-10 text-center py-4 flex flex-col items-center justify-center
                  ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}
                id="proposed-empty"
              >
                <Radio className="h-5 w-5 animate-pulse text-sky-500 mb-1" />
                <span className="font-display text-[13px] font-black tracking-widest uppercase">
                  AWAITING CALLER
                </span>
                <p className={`text-[9px] mt-0.5 tracking-wider ${isDarkMode ? 'text-slate-550' : 'text-slate-500'}`}>
                  {screenMode === 'admin' 
                    ? 'Click any uncalled card above to stage proposal' 
                    : 'The live host is preparing the next lottery run'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 2. Main Latest Number Display with Immersive TV Design */}
      <div className="lg:col-span-5 flex flex-col items-center" id="main-display-column">
        <div className={`font-display text-xs font-black tracking-[0.25em] uppercase mb-2.5 flex items-center gap-2
          ${isDarkMode ? 'text-pink-500' : 'text-pink-600'}`}>
          <Sparkles className="h-3.5 w-3.5 animate-spin text-amber-500" style={{ animationDuration: '6s' }} />
          LATEST CALLED NUMBER
          <Sparkles className="h-3.5 w-3.5 animate-spin text-amber-500" style={{ animationDuration: '6s' }} />
        </div>

        {/* Immersive Pride Celebratory TV Cabinet */}
        <div 
          className="relative w-full h-36 rounded-3xl bg-gradient-to-br from-pink-600 via-rose-500 to-purple-600 shadow-md border border-pink-400/20 overflow-hidden flex items-center justify-center"
          id="marquee-display"
        >
          {/* Radial light highlight matching design */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_75%)] opacity-55 pointer-events-none" />

          {/* Dotted Pride celebratory run light decorations overlay */}
          <div className="absolute top-1.5 left-0 right-0 flex justify-between px-6 pointer-events-none">
            {[...Array(14)].map((_, i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-yellow-400/90 animate-pulse" style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
          <div className="absolute bottom-1.5 left-0 right-0 flex justify-between px-6 pointer-events-none">
            {[...Array(14)].map((_, i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-pink-100 pointer-events-none animate-pulse" style={{ animationDelay: `${(14 - i) * 0.08}s` }} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {latestNumber ? (
              <motion.div
                key={latestNumber.number}
                initial={{ scale: 0.5, rotateY: 90, opacity: 0 }}
                animate={{ scale: 1, rotateY: 0, opacity: 1 }}
                exit={{ scale: 0.7, rotateY: -90, opacity: 0 }}
                transition={{ type: 'spring', damping: 11, stiffness: 130 }}
                className="relative z-10 flex items-center gap-3 text-white"
                id={`latest-val-${latestNumber.number}`}
              >
                <span className="text-6xl md:text-7xl font-sans font-black tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] uppercase animate-fadeIn">
                  {latestNumber.letter}-{latestNumber.number}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative z-10 text-center text-rose-100"
                id="latest-empty"
              >
                <div className="font-display text-xl font-black tracking-widest flex items-center justify-center gap-2 text-yellow-300">
                  <Radio className="h-5 w-5 animate-pulse text-white" />
                  BOARD LIVE
                </div>
                <p className="text-[9px] text-pink-200 mt-1 uppercase tracking-widest font-bold">
                  Stage & confirm calls helper below
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Previous Numbers History */}
      <div className="lg:col-span-3 flex flex-col justify-start" id="history-column">
        <div className={`font-display text-xs font-bold tracking-widest uppercase mb-2.5 flex items-center gap-2
          ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          <History className="h-4 w-4 text-pink-500" />
          CALL HISTORY
        </div>

        <div className={`w-full h-36 rounded-3xl border p-2.5 flex flex-col justify-center shadow-sm transition-colors
          ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`} id="history-box">
          <div className="grid grid-cols-4 gap-1.5" id="history-items-grid">
            <AnimatePresence>
              {previousNumbers.length > 0 ? (
                previousNumbers.map((num, i) => (
                  <motion.div
                    key={num.number}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ delay: i * 0.05 }}
                    className={`flex flex-col items-center justify-center p-1 rounded-2xl border ${letterBgs[num.letter]} h-24 shadow-sm transition-colors`}
                    id={`prev-box-${num.number}`}
                  >
                    <span className={`text-[10px] font-black font-display tracking-tight ${letterColors[num.letter]}`}>
                      {num.letter}
                    </span>
                    <span className={`text-lg font-black font-display mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                      {num.number}
                    </span>
                    <span className={`text-[7.5px] font-bold tracking-tight uppercase mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      {i === 0 ? 'Prev' : `-${i + 1}`}
                    </span>
                  </motion.div>
                ))
              ) : (
                <div className={`col-span-4 flex flex-col items-center justify-center h-20
                  ${isDarkMode ? 'text-slate-550' : 'text-slate-400'}`} id="prev-empty">
                  <span className="text-xs font-semibold tracking-wide uppercase">No history</span>
                  <p className="text-[8px] mt-0.5">Prior 4 calls will show here</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

    </div>
  );
}
