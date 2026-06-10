import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw, ArrowLeft, Trophy, Award, Heart, Check, Sun, Moon } from 'lucide-react';
import { PlayerTicketCell, BingoLetter, PatternType } from '../types';
import { playMarkSound, playUnmarkSound, playResetSound } from '../audio';

interface PlayerTicketViewProps {
  gameCode: string | null;
  history: number[];
  proposedNumber: number | null;
  onDisconnect: () => void;
  soundEnabled: boolean;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
  customPatternGrid?: boolean[];
  patternType?: PatternType;
}

// Map column index to letters
const COL_LETTERS: BingoLetter[] = ['B', 'I', 'N', 'G', 'O'];

const letterColors: Record<BingoLetter, string> = {
  B: 'text-red-400 bg-red-400/5 border-red-500/20',
  I: 'text-orange-400 bg-orange-400/5 border-orange-500/20',
  N: 'text-yellow-400 bg-yellow-400/5 border-yellow-500/20',
  G: 'text-green-400 bg-green-400/5 border-green-500/20',
  O: 'text-purple-400 bg-purple-400/5 border-purple-500/20',
};

const stampColors: Record<BingoLetter, string> = {
  B: 'bg-gradient-to-br from-red-500 to-pink-600 shadow-red-500/40',
  I: 'bg-gradient-to-br from-orange-500 to-red-600 shadow-orange-500/40',
  N: 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-yellow-500/40',
  G: 'bg-gradient-to-br from-green-500 to-teal-600 shadow-green-500/40',
  O: 'bg-gradient-to-br from-purple-500 to-pink-600 shadow-purple-500/40',
};

// Generates a proper randomized 5x5 card
function generateBingoTicket(): PlayerTicketCell[] {
  const getColNumbers = (min: number, max: number, count: number): number[] => {
    const pool = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    // Highly randomized Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = pool[i];
      pool[i] = pool[j];
      pool[j] = temp;
    }
    // Return randomized subset without sorting chronologically as requested
    return pool.slice(0, count);
  };

  const bNums = getColNumbers(1, 15, 5);
  const iNums = getColNumbers(16, 30, 5);
  const nNums = getColNumbers(31, 45, 4); // 4 values, centerpiece is FREE
  const gNums = getColNumbers(46, 60, 5);
  const oNums = getColNumbers(61, 75, 5);

  const ticket: PlayerTicketCell[] = [];

  for (let r = 0; r < 5; r++) {
    ticket.push({ number: bNums[r], letter: 'B', row: r, col: 0, stamped: false });
    ticket.push({ number: iNums[r], letter: 'I', row: r, col: 1, stamped: false });
    
    if (r === 2) {
      ticket.push({ number: 0, letter: 'N', row: r, col: 2, isFree: true, stamped: true });
    } else {
      const index = r < 2 ? r : r - 1;
      ticket.push({ number: nNums[index], letter: 'N', row: r, col: 2, stamped: false });
    }

    ticket.push({ number: gNums[r], letter: 'G', row: r, col: 3, stamped: false });
    ticket.push({ number: oNums[r], letter: 'O', row: r, col: 4, stamped: false });
  }

  return ticket;
}

// Validates BINGO patterns dynamically
export function checkPatternWin(
  ticket: PlayerTicketCell[],
  patternType: PatternType,
  customGrid?: boolean[]
): boolean {
  const isStamped = (r: number, c: number): boolean => {
    if (r === 2 && c === 2) return true; // FREE center space is always stamped
    const cell = ticket.find(item => item.row === r && item.col === c);
    return cell ? cell.stamped : false;
  };

  switch (patternType) {
    case 'line': {
      // Rows
      for (let r = 0; r < 5; r++) {
        if ([0, 1, 2, 3, 4].every(c => isStamped(r, c))) return true;
      }
      // Columns
      for (let c = 0; c < 5; c++) {
        if ([0, 1, 2, 3, 4].every(r => isStamped(r, c))) return true;
      }
      // Diagonals
      if ([0, 1, 2, 3, 4].every(i => isStamped(i, i))) return true;
      if ([0, 1, 2, 3, 4].every(i => isStamped(i, 4 - i))) return true;
      return false;
    }
    case 'four_corners': {
      return isStamped(0, 0) && isStamped(0, 4) && isStamped(4, 0) && isStamped(4, 4);
    }
    case 'blackout': {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (!isStamped(r, c)) return false;
        }
      }
      return true;
    }
    case 'letter_x': {
      return [0, 1, 2, 3, 4].every(i => isStamped(i, i) && isStamped(i, 4 - i));
    }
    case 'letter_t': {
      const topRow = [0, 1, 2, 3, 4].every(c => isStamped(0, c));
      const midCol = [0, 1, 2, 3, 4].every(r => isStamped(r, 2));
      return topRow && midCol;
    }
    case 'letter_l': {
      const botRow = [0, 1, 2, 3, 4].every(c => isStamped(4, c));
      const leftCol = [0, 1, 2, 3, 4].every(r => isStamped(r, 0));
      return botRow && leftCol;
    }
    case 'letter_h': {
      const leftCol = [0, 1, 2, 3, 4].every(r => isStamped(r, 0));
      const rightCol = [0, 1, 2, 3, 4].every(r => isStamped(r, 4));
      const midRow = [0, 1, 2, 3, 4].every(c => isStamped(2, c));
      return leftCol && rightCol && midRow;
    }
    case 'inner_square': {
      const coords = [
        [1, 1], [1, 2], [1, 3],
        [2, 1],         [2, 3],
        [3, 1], [3, 2], [3, 3]
      ];
      return coords.every(([r, c]) => isStamped(r, c));
    }
    case 'custom': {
      if (!customGrid || customGrid.length !== 25) return false;
      for (let i = 0; i < 25; i++) {
        if (customGrid[i]) {
          const r = Math.floor(i / 5);
          const c = i % 5;
          if (!isStamped(r, c)) return false;
        }
      }
      return true;
    }
    default:
      return false;
  }
}

export function isCellInPattern(
  row: number,
  col: number,
  patternType: PatternType,
  customGrid?: boolean[]
): boolean {
  if (row === 2 && col === 2) return true; // Center N is FREE/Common
  switch (patternType) {
    case 'line':
      return false; // Dynamic / all lines acceptable
    case 'four_corners':
      return (row === 0 || row === 4) && (col === 0 || col === 4);
    case 'blackout':
      return true;
    case 'letter_x':
      return row === col || row === 4 - col;
    case 'letter_t':
      return row === 0 || col === 2;
    case 'letter_l':
      return col === 0 || row === 4;
    case 'letter_h':
      return col === 0 || col === 4 || row === 2;
    case 'inner_square':
      return row >= 1 && row <= 3 && col >= 1 && col <= 3;
    case 'custom':
      if (!customGrid || customGrid.length !== 25) return false;
      const idx = row * 5 + col;
      return !!customGrid[idx];
    default:
      return false;
  }
}

export default function PlayerTicketView({
  gameCode,
  history,
  onDisconnect,
  soundEnabled,
  isDarkMode = false,
  onToggleTheme,
  customPatternGrid,
  patternType = 'line',
}: PlayerTicketViewProps) {
  // Persistence key based on current active synced code or offline role
  const STORAGE_KEY = gameCode ? `ticket_cache_${gameCode}` : 'ticket_cache_offline';

  // Load ticket state with recovery features
  const [ticketCells, setTicketCells] = useState<PlayerTicketCell[]>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {
      // Recover gracefully
    }
    return generateBingoTicket();
  });

  const [hasWinningNotification, setHasWinningNotification] = useState(false);
  const [showConfirmRegen, setShowConfirmRegen] = useState(false);

  // Auto-save cell stamps changes locally to survive browser tabs crashes or structural refreshes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ticketCells));
  }, [ticketCells, STORAGE_KEY]);

  // Dynamic Victory state validations
  useEffect(() => {
    const isCompleted = checkPatternWin(ticketCells, patternType, customPatternGrid);
    if (isCompleted) {
      setHasWinningNotification(true);
    }
  }, [ticketCells, patternType, customPatternGrid]);

  // Synchronize host caller drawn numbers on ticket load - players must check manually, but we unstamp reset numbers
  useEffect(() => {
    setTicketCells((prevCells) => {
      let updated = false;
      const syncedCells = prevCells.map((cell) => {
        // If a cell is stamped but its number is not in history (and it's not FREE), unstamp it!
        if (!cell.isFree && cell.stamped && !history.includes(cell.number)) {
          updated = true;
          return { ...cell, stamped: false };
        }
        return cell;
      });
      return updated ? syncedCells : prevCells;
    });
  }, [history]);

  // Handle cell checking
  const handleCellClick = (cell: PlayerTicketCell) => {
    if (cell.isFree) return; // FREE is permanent

    // Only allow checking/unchecking if the number has actually been drawn by the caller/host
    if (!history.includes(cell.number)) return;

    const updated = ticketCells.map(c => {
      if (c.row === cell.row && c.col === cell.col) {
        const nextStamped = !c.stamped;
        if (nextStamped) {
          playMarkSound(soundEnabled);
        } else {
          playUnmarkSound(soundEnabled);
        }
        return { ...c, stamped: nextStamped };
      }
      return c;
    });
    setTicketCells(updated);
  };

  // Force ticket regeneration
  const forceNewTicket = () => {
    playResetSound(soundEnabled);
    setTicketCells(generateBingoTicket());
    setHasWinningNotification(false);
    setShowConfirmRegen(false);
  };

  // Re-roll triggers standard custom visual prompt modal
  const handleRegenerate = () => {
    if (history.length > 0) return; // Guard against regenerating mid-game
    setShowConfirmRegen(true);
  };

  // Helper stats
  const totalNumbers = 24; // 25 minus FREE
  const stampedCount = ticketCells.filter(c => c.stamped && !c.isFree).length;
  
  // Calculate automatic hits (numbers called in history but not stamped on ticket yet)
  const hitsRemainingCount = ticketCells.filter(
    c => !c.isFree && !c.stamped && history.includes(c.number)
  ).length;

  return (
    <div className="w-full flex flex-col gap-4 animate-fadeIn" id="player-ticket-panel">
      
      {/* Upper Status Header */}
      <div className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md transition-colors
        ${isDarkMode ? 'bg-slate-900 border-slate-805' : 'bg-white border-slate-200'}`} id="ticket-upper-dashboard">
        <div className="flex items-center gap-3">
          <button
            onClick={onDisconnect}
            className={`p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center border shrink-0
              ${isDarkMode 
                ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-100 border-slate-800 bg-slate-950' 
                : 'hover:bg-slate-50 text-slate-500 hover:text-slate-800 border-slate-200 bg-white'}`}
            title="Leave player mode to return to logins"
            id="back-to-login-btn"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] uppercase font-bold tracking-wider text-pink-600 bg-pink-500/5 border border-pink-500/20 px-2 py-0.5 rounded-md font-sans">
                PLAYER AREA
              </span>
              {gameCode && (
                <div className="flex items-center gap-2 text-xs bg-green-500/10 text-green-500 font-extrabold tracking-wider px-3.5 py-2.5 rounded-xl border border-green-500/30 uppercase font-sans shadow-sm">
                  <span className="h-2 w-2 bg-green-500 rounded-full animate-ping shrink-0" />
                  ROOM: <span className={`font-mono text-base font-black tracking-widest px-2.5 py-0.5 rounded ml-1 border ${
                    isDarkMode ? 'bg-green-950/50 text-green-300 border-green-500/20' : 'bg-green-100 text-green-800 border-green-300/30'
                  }`}>{gameCode}</span>
                </div>
              )}
            </div>
            <h2 className={`text-sm font-black font-display tracking-tight flex items-center gap-1.5 mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              <Sparkles className="h-4 w-4 text-pink-500 shrink-0 animate-pulse" />
              YOUR 1-CARD BINGO TICKET
            </h2>
          </div>
        </div>

        {/* Sync / Re-roll theme controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto" id="ticket-action-bar">
          <button
            onClick={handleRegenerate}
            disabled={history.length > 0}
            className={`font-extrabold text-[9px] uppercase tracking-widest px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 border ${
              history.length > 0
                ? isDarkMode
                  ? 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-40'
                  : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-50'
                : isDarkMode
                  ? 'bg-slate-950 border-slate-800 hover:bg-slate-850 text-slate-350 hover:text-white cursor-pointer hover:scale-[1.01] active:scale-95 shadow-sm'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 cursor-pointer hover:scale-[1.01] active:scale-95 shadow-sm'
            }`}
            id="regenerate-ticket-btn"
            title={history.length > 0 ? "Changing tickets is locked once numbers are called!" : "Scribble the page! Get new card numbers."}
          >
            <RefreshCw className={`h-3 w-3 ${history.length > 0 ? 'opacity-30' : 'animate-duration-[4000ms]'}`} />
            <span>{history.length > 0 ? "Card Locked" : "New Ticket"}</span>
          </button>

          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 duration-155 outline-none
                ${isDarkMode 
                  ? 'bg-slate-950 border-slate-805 hover:bg-slate-850 text-amber-400' 
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-indigo-500 shadow-sm'
                }`}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-505" />}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch" id="ticket-body-container">
        
        {/* Helper/Live Draw Feed panel */}
        <div className="lg:col-span-4 flex flex-col gap-4" id="ticket-live-caller-feed">
          
          {/* Real-time caller status widget */}
          <div className={`border p-4 rounded-2xl shadow-md flex flex-col justify-between gap-3 relative overflow-hidden transition-colors
            ${isDarkMode ? 'bg-slate-900 border-slate-805' : 'bg-white border-slate-200'}`} id="live-announcement-card">
            
            <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 blur-xl rounded-full" />
            
            <div>
              <h3 className={`text-[10px] font-black font-display tracking-wider uppercase flex items-center gap-1.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                <span className="h-2 w-2 bg-pink-500 rounded-full animate-ping shrink-0" />
                Latest Caller Draw
              </h3>
              <p className={`text-[10px] mt-0.5 leading-normal ${isDarkMode ? 'text-slate-450' : 'text-slate-500'}`}>
                Matches are highlighted on your ticket card below automatically to help you win!
              </p>
            </div>

            <div className={`border rounded-xl p-4 flex flex-col items-center justify-center min-h-[140px] relative transition-colors
              ${isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'}`} id="ticket-drawer-screen">
              {history.length > 0 ? (
                (() => {
                  const lastNum = history[history.length - 1];
                  const lastLetter = COL_LETTERS[
                    lastNum >= 1 && lastNum <= 15 ? 0 :
                    lastNum >= 16 && lastNum <= 30 ? 1 :
                    lastNum >= 31 && lastNum <= 45 ? 2 :
                    lastNum >= 46 && lastNum <= 60 ? 3 : 4
                  ];
                  return (
                    <div className="text-center flex flex-col items-center gap-1.5 animate-scaleUp">
                      <div className="text-[10px] font-black tracking-widest text-[#10b981] bg-[#10b981]/10 px-2.5 py-0.5 rounded-full border border-[#10b981]/20">
                        OFFICIALLY CONFIRMED
                      </div>
                      <div className={`font-display text-5xl md:text-6xl font-black flex items-center gap-2 mt-1.5
                        ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                        <span className={lastLetter === 'B' ? 'text-red-500' : lastLetter === 'I' ? 'text-orange-500' : lastLetter === 'N' ? 'text-yellow-405' : lastLetter === 'G' ? 'text-green-500' : 'text-purple-500'}>
                          {lastLetter}
                        </span>
                        <span className="text-slate-400 font-sans">-</span>
                        <span>{lastNum}</span>
                      </div>
                      <span className={`text-[10px] mt-1.5 uppercase font-black tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                        Total Called: {history.length}
                      </span>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center flex flex-col items-center justify-center p-3 text-slate-500 animate-fadeIn" id="awaiting-call-screen">
                  <Heart className="h-8 w-8 text-pink-500 animate-pulse mb-2 bg-pink-500/5 p-1.5 rounded-full shrink-0" />
                  <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Awaiting Caller...</span>
                  <span className="text-[9px] text-slate-500 mt-0.5 max-w-[180px] leading-snug">
                    Once the host draws and confirms a number, it will pop up here live!
                  </span>
                </div>
              )}
            </div>

            {/* Micro stats banner */}
            <div className="grid grid-cols-2 gap-2 text-center" id="ticket-stats-grid">
              <div className={`rounded-xl p-2.5 border shadow-sm transition-colors
                ${isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>STAMPED NUMS</div>
                <div className="font-display text-sm font-black text-pink-600">{stampedCount} / {totalNumbers}</div>
              </div>
              <div className={`rounded-xl p-2.5 border shadow-sm transition-colors
                ${isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>UNSTAMPED HITS</div>
                <div className="font-display text-sm font-black text-amber-600">
                  {hitsRemainingCount > 0 ? (
                    <span className="animate-bounce inline-block text-amber-600">{hitsRemainingCount} AVAILABLE</span>
                  ) : (
                    <span className="text-slate-400">0</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick guide and manual marker check tips */}
          <div className={`rounded-2xl p-4 flex gap-2.5 border transition-colors ${isDarkMode ? 'bg-amber-950/20 border-amber-900/30 text-slate-200' : 'bg-amber-50 border-amber-200 text-slate-700'}`} id="ticket-guide">
            <Trophy className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1 text-[10px]">
              <span className={`font-extrabold uppercase ${isDarkMode ? 'text-amber-400' : 'text-amber-800'}`}>TARGET PATTERN FOR WIN:</span>
              <p className={`font-extrabold text-xs tracking-wide ${isDarkMode ? 'text-pink-400' : 'text-pink-600'}`}>
                {{
                  line: 'Classic Straight Line (Horizontal row, vertical column, or any diagonal)',
                  four_corners: 'Four Corners (Outside corners of the grid card)',
                  blackout: 'Blackout! (Must stamp all 25 grid spaces to win)',
                  letter_x: 'The Letter X (Both crossing diagonals: 0,0 to 4,4 & 0,4 to 4,0)',
                  letter_t: 'The Letter T (The top horizontal row and the middle column)',
                  letter_l: 'The Letter L (The left column and the bottom row)',
                  letter_h: 'The Letter H (Leftmost column, rightmost column, and the center row)',
                  inner_square: 'Inner Square Ring (The 3x3 layout surrounding the FREE center)',
                  custom: 'Custom Challenge (Stenciled by the game Host)'
                }[patternType]}
              </p>
              <p className={`leading-relaxed mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Matches are highlighted on your ticket card below in deep purple to help you complete the win. Once done, yell BINGO!
              </p>
            </div>
          </div>
        </div>

        {/* The Actual Classic 5x5 Bingo Card container */}
        <div className="lg:col-span-8 flex flex-col gap-4 relative" id="ticket-card-panel">
          
          <div className={`p-4 rounded-3xl shadow-xl border relative transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-805' : 'bg-white border-slate-200'}`} id="ticket-grid-wrapper">
            
            {/* Celebration overlays inside the ticket wrapper */}
            <AnimatePresence>
              {hasWinningNotification && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`absolute inset-0 z-40 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn
                    ${isDarkMode ? 'bg-slate-950/95 text-white' : 'bg-white/95 text-slate-800'}`}
                  id="congrats-modal"
                >
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 via-yellow-400 to-purple-600 p-1"
                  >
                    <div className={`h-full w-full rounded-full flex items-center justify-center ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
                      <Trophy className="h-8 w-8 text-yellow-500" />
                    </div>
                  </motion.div>
                  <h3 className="font-display text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-pink-550 to-purple-500 tracking-tighter uppercase mb-2">
                    BINGO COMPLETED!
                  </h3>
                  <p className={`text-xs max-w-sm mx-auto leading-relaxed mb-6 ${isDarkMode ? 'text-slate-350' : 'text-slate-600'}`}>
                    🏆 Congratulations! You have fully matched the active pattern on your card! Turn on your microphone or wave at the host to claim your WIN!
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 items-center">
                    <button
                      onClick={() => setHasWinningNotification(false)}
                      className={`font-extrabold text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all cursor-pointer border
                        ${isDarkMode ? 'bg-slate-900 hover:bg-slate-850 text-slate-350 border-slate-805' : 'bg-slate-100 hover:bg-slate-200 text-slate-705 border-transparent'}`}
                      id="close-congrats-btn"
                    >
                      Keep Looking at Card
                    </button>
                    <button
                      onClick={forceNewTicket}
                      disabled={history.length > 0}
                      className={`font-extrabold text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all shadow-md ${
                        history.length > 0
                          ? isDarkMode
                            ? 'bg-slate-950 text-slate-600 border border-slate-900 cursor-not-allowed opacity-40'
                            : 'bg-slate-100 text-slate-400 border border-slate-210 cursor-not-allowed opacity-50'
                          : 'bg-gradient-to-r from-pink-600 to-purple-600 hover:scale-105 text-white cursor-pointer'
                      }`}
                      id="reroll-win-btn"
                      title={history.length > 0 ? "Waiting for the Host caller to reset the board for the next game round!" : "Get a fresh card layout."}
                    >
                      {history.length > 0 ? "Waiting for Next Round" : "Scramble New Ticket"}
                    </button>
                  </div>
                </motion.div>
              )}

              {showConfirmRegen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`absolute inset-0 z-40 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn
                    ${isDarkMode ? 'bg-slate-950/95' : 'bg-white/95'}`}
                  id="confirm-regen-modal"
                >
                  <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border text-pink-600
                    ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-220'}`}>
                    <RefreshCw className="h-6 w-6 animate-spin animate-duration-[4000ms]" />
                  </div>
                  <h3 className={`font-display text-xl md:text-2xl font-black uppercase mb-2 ${isDarkMode ? 'text-white' : 'text-slate-808'}`}>
                    DISCARD CURRENT TICKET?
                  </h3>
                  <p className={`text-xs max-w-xs mx-auto leading-relaxed mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    This will wipe all currently marked cells and generate a new randomized BINGO card layout.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
                    <button
                      onClick={() => setShowConfirmRegen(false)}
                      className={`font-extrabold text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all cursor-pointer border
                        ${isDarkMode ? 'bg-slate-900 border-slate-805 hover:bg-slate-850 text-slate-300' : 'bg-slate-100 hover:bg-slate-205 text-slate-650 border-slate-220'}`}
                      id="cancel-regen-btn"
                    >
                      Cancel, Keep Card
                    </button>
                    <button
                      onClick={forceNewTicket}
                      className="bg-gradient-to-r from-pink-600 to-purple-600 hover:scale-105 text-white font-extrabold text-[10px] uppercase tracking-widest px-6 py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-pink-600/20"
                      id="confirm-regen-btn"
                    >
                      Yes, Get New Ticket
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ticket Card Matrix */}
            <div className="grid grid-cols-5 gap-1.5 md:gap-2.5" id="classic-card-grid">
              
              {/* Card headers: B I N G O */}
              {COL_LETTERS.map((letter) => (
                <div
                  key={letter}
                  className={`py-2 text-center rounded-xl border font-display font-black text-sm md:text-lg tracking-widest uppercase flex flex-col items-center justify-center ${letterColors[letter]}`}
                  id={`classic-header-${letter}`}
                >
                  <span className="drop-shadow-md">{letter}</span>
                </div>
              ))}

              {/* 25 elements representing cells */}
              {ticketCells.map((cell) => {
                const calledByHost = !cell.isFree && history.includes(cell.number);
                const needsStamp = calledByHost && !cell.stamped;
                const inPattern = isCellInPattern(cell.row, cell.col, patternType, customPatternGrid);

                return (
                  <motion.button
                    key={`${cell.row}-${cell.col}`}
                    type="button"
                    onClick={() => handleCellClick(cell)}
                    disabled={cell.isFree}
                    whileTap={{ scale: cell.isFree ? 1 : 0.92 }}
                    className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center text-center overflow-hidden outline-none border transition-all ${
                      cell.isFree
                        ? 'cursor-default'
                        : calledByHost || cell.stamped
                        ? 'cursor-pointer hover:scale-[1.01]'
                        : 'cursor-not-allowed opacity-80'
                    } ${
                      cell.isFree
                        ? isDarkMode
                          ? 'bg-slate-950 border-pink-500/25 shadow-inner'
                          : 'bg-slate-900 border-pink-500/20 cursor-default shadow-inner'
                        : cell.stamped
                        ? isDarkMode
                          ? 'border-slate-805 bg-slate-900/60'
                          : 'border-slate-200 bg-slate-50'
                        : calledByHost
                        ? isDarkMode
                          ? 'bg-amber-950/20 border-amber-900/40 hover:bg-amber-950/30'
                          : 'bg-amber-50 border-amber-300 hover:bg-amber-100/70 shadow-sm'
                        : inPattern
                        ? isDarkMode
                          ? 'bg-purple-900/30 border-purple-800/80 hover:bg-purple-900/40 shadow-[inset_0_0_12px_rgba(168,85,247,0.15)] text-purple-200'
                          : 'bg-purple-100 border-purple-400/80 hover:bg-purple-200/85 text-purple-950 shadow-[inset_0_0_10px_rgba(139,92,246,0.11)]'
                        : isDarkMode
                          ? 'bg-slate-950 border-slate-850 hover:bg-slate-900'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                    id={`ticket-cell-${cell.row}-${cell.col}`}
                  >
                    {/* Glowing highlight indicating hit called */}
                    {needsStamp && (
                      <span className="absolute inset-x-1 inset-y-1 rounded-xl border border-dashed border-yellow-500 animate-pulse pointer-events-none z-10" />
                    )}

                    {/* Background active pulse for matching drawing */}
                    {calledByHost && !cell.stamped && (
                      <span className="absolute inset-0 bg-yellow-500/5 animate-pulse rounded-2xl pointer-events-none animate-duration-1000" />
                    )}

                    {/* Stamped cover badge */}
                    <AnimatePresence>
                      {cell.stamped && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: 'spring', damping: 12, stiffness: 120 }}
                          className={`absolute inset-1.5 rounded-xl flex items-center justify-center z-10 shadow-md ${
                            cell.isFree
                              ? 'bg-gradient-to-tr from-pink-500 via-red-500 to-purple-600'
                              : inPattern
                              ? stampColors[cell.letter]
                              : isDarkMode
                              ? 'bg-slate-700 border border-slate-600 text-slate-150'
                              : 'bg-slate-400 border border-slate-300 text-white'
                          }`}
                          id={`stamp-${cell.row}-${cell.col}`}
                        >
                          <div className="absolute inset-1 bg-black/5 rounded-lg" />
                          <div className="flex flex-col items-center justify-center text-white z-20">
                            {cell.isFree ? (
                              <div className="flex flex-col items-center">
                                <span className="text-[7px] tracking-wider uppercase font-black opacity-80 leading-none">FREE</span>
                                <Heart className="h-3 w-3 fill-white mt-0.5 animate-pulse shrink-0" />
                              </div>
                            ) : (
                              <div className="flex flex-col items-center">
                                <span className="font-display h-4 w-4 md:h-5 md:w-5 flex items-center justify-center text-[10px] md:text-xs font-black bg-white/20 rounded-full leading-none">
                                  {cell.number}
                                </span>
                                <Check className="h-3 w-3 md:h-3.5 md:w-3.5 stroke-[4] mt-0.5 shrink-0" />
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Non-stamped visual representations */}
                    {!cell.stamped && (
                      <div className="text-center font-display flex flex-col items-center select-none" id={`cell-value-${cell.row}-${cell.col}`}>
                        <span className={`text-sm md:text-xl font-black tracking-tighter transition-colors ${
                          inPattern
                            ? isDarkMode
                              ? 'text-purple-300'
                              : 'text-purple-950 font-extrabold font-sans'
                            : isDarkMode
                            ? 'text-slate-100'
                            : 'text-slate-700'
                        }`}>
                          {cell.number}
                        </span>
                        
                        {/* Auto-matching marker helper alert badge */}
                        {calledByHost && (
                          <span className="inline-block mt-0.5 text-[8px] md:text-[9px] uppercase font-black tracking-widest text-[#d97706] bg-[#f59e0b]/10 px-1 py-0.5 rounded leading-none shrink-0 border border-yellow-400/10 animate-scaleUp">
                            HIT
                          </span>
                        )}
                      </div>
                    )}

                    {/* Stamp action hint */}
                    {!cell.stamped && calledByHost && (
                      <div className="absolute bottom-1 right-1 opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                        <span className="text-[7px] text-slate-400 font-mono tracking-widest leading-none">STAMP</span>
                      </div>
                    )}
                  </motion.button>
                );
              })}

            </div>
          </div>

          {/* Quick manual check indicator */}
          <div className="text-center text-[10px] text-slate-505 flex items-center justify-center gap-1.5" id="win-eligibility-hint">
            <Award className="h-3.5 w-3.5 text-pink-500 shrink-0" />
            <span>If you complete a full line, BINGGAY auto-validates and activates the party fireworks banner!</span>
          </div>

        </div>

      </div>

    </div>
  );
}
