import { Volume2, VolumeX, Maximize2, Minimize2, Tv, Keyboard, Sparkles, Sliders, Monitor, Layers, Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

interface GameHeaderProps {
  calledCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onTriggerReset: () => void;
  screenMode: 'audience' | 'admin' | 'split';
  onChangeScreenMode: (mode: 'audience' | 'admin' | 'split') => void;
  onBackToLogin?: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export default function GameHeader({
  calledCount,
  soundEnabled,
  onToggleSound,
  isFullscreen,
  onToggleFullscreen,
  onTriggerReset,
  screenMode,
  onChangeScreenMode,
  onBackToLogin,
  isDarkMode,
  onToggleTheme,
}: GameHeaderProps) {
  return (
    <header className={`w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-5 p-5 md:p-6 border shadow-md rounded-3xl transition-colors duration-200
      ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`} id="game-header-bar">
      
      {/* 1. BINGGAY branding - featuring beautiful high-contrast Pride rainbow text gradients */}
      <div className="flex items-center gap-3.5" id="header-title-block">
        <div className="w-11 h-11 bg-gradient-to-tr from-red-500 via-yellow-400 via-green-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md border border-white/20" id="header-logo-icon">
          <span className="text-3xl font-black text-white hover:rotate-12 transition-transform">🏳️‍🌈</span>
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tighter flex items-center gap-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 via-yellow-500 via-green-500 to-purple-600 drop-shadow-[0_1px_5px_rgba(239,68,68,0.15)]">
              BINGGAY
            </span>
            <span className={`text-[9px] border px-2 py-0.5 rounded-full font-black tracking-widest uppercase transition-colors
              ${isDarkMode ? 'bg-pink-950/40 text-pink-400 border-pink-905/30' : 'bg-pink-100 text-pink-600 border-pink-200'}`}>
              PICNIC Live
            </span>
          </h1>
          <p className={`text-[9px] tracking-wider uppercase font-black flex items-center gap-1.5 mt-0.5 transition-colors
            ${isDarkMode ? 'text-slate-400' : 'text-slate-505'}`}>
            <span>THE BIG PRIDE PICNIC</span>
          </p>
        </div>
      </div>

      {/* 2. Interactive Window/Screen Mode Switcher - allows opening of admin/audience tabs */}
      <div className={`flex flex-col items-center md:items-start gap-1 p-1.5 rounded-2xl border transition-colors
        ${isDarkMode ? 'bg-slate-950/40 border-slate-800/85' : 'bg-slate-100/80 border-slate-205'}`} id="screen-mode-selector">
        <span className="text-[8.5px] font-black uppercase text-pink-600 tracking-wider px-2 block self-start">
          SELECT SCREEN WINDOW MODEL (REAL-TIME SYNC)
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onChangeScreenMode('split')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'split' 
                ? isDarkMode 
                  ? 'bg-slate-900 border-slate-800 text-white shadow-inner shadow-black/40' 
                  : 'bg-white text-slate-800 border border-slate-200 shadow-sm' 
                : isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                  : 'text-slate-505 hover:text-slate-800 hover:bg-slate-200/40'
              }`}
            title="Split view containing both administrative controllers and spectator views"
          >
            <Layers className="h-3.5 w-3.5 text-pink-500" />
            <span>Split Screen</span>
          </button>

          <button
            onClick={() => onChangeScreenMode('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'admin' 
                ? isDarkMode
                  ? 'bg-gradient-to-r from-pink-900/20 to-rose-900/20 text-pink-450 border border-pink-850/40 shadow-inner'
                  : 'bg-gradient-to-r from-pink-500/5 to-rose-500/5 text-pink-600 border border-pink-200 shadow-sm' 
                : isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-900/50 border border-transparent'
                  : 'text-slate-505 hover:text-slate-800 hover:bg-slate-200/40 border border-transparent'
              }`}
            title="Open/switch to Caller Laptop Remote Window"
          >
            <Sliders className="h-3.5 w-3.5 text-yellow-550" />
            <span>Admin Laptop Mode</span>
          </button>

          <button
            onClick={() => onChangeScreenMode('audience')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none
              ${screenMode === 'audience' 
                ? isDarkMode
                  ? 'bg-gradient-to-r from-purple-900/20 to-indigo-900/20 text-purple-400 border border-purple-850/40 shadow-inner'
                  : 'bg-gradient-to-r from-purple-500/5 to-indigo-505/5 text-purple-600 border border-purple-200 shadow-sm' 
                : isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-900/50 border border-transparent'
                  : 'text-slate-505 hover:text-slate-800 hover:bg-slate-200/40 border border-transparent'
              }`}
            title="Open/switch to Audience Projector Big Screen"
          >
            <Monitor className="h-3.5 w-3.5 text-blue-500" />
            <span>Audience Projector</span>
          </button>
        </div>
      </div>

      {/* 3. Session Progress display */}
      <div className={`flex items-center gap-3.5 p-2.5 rounded-2xl border transition-colors
        ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} id="header-scoreboard-block">
        <div className="text-right flex flex-col items-end">
          <span className={`text-[9px] uppercase tracking-widest font-bold transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-505'}`}>Session Called</span>
          <div className="text-xl font-mono text-amber-600 tracking-wider font-extrabold flex items-baseline gap-0.5">
            {calledCount} <span className="text-slate-400 text-xs font-medium">/ 75</span>
          </div>
        </div>
        
        {/* Progress gauge bar */}
        <div className={`w-16 h-1.5 rounded-full overflow-hidden transition-colors ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} id="header-progress-gauge">
          <motion.div
            className="h-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-500"
            initial={{ width: 0 }}
            animate={{ width: `${(calledCount / 75) * 100}%` }}
            transition={{ type: 'spring', damping: 20 }}
          />
        </div>
      </div>

      {/* 4. Panel Action Bar with Quick controls */}
      <div className="flex items-center flex-wrap gap-2" id="header-action-panel">
        
        {/* Volume toggler control */}
        <button
          onClick={onToggleSound}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 duration-155 outline-none
            ${soundEnabled 
              ? isDarkMode
                ? 'bg-amber-950/40 hover:bg-amber-900/40 text-amber-400 border-amber-900/30'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-600 border-amber-200' 
              : isDarkMode
                ? 'bg-slate-950 hover:bg-slate-900 text-slate-500 border-slate-850'
                : 'bg-slate-100 hover:bg-slate-250 text-slate-500 border-slate-200'
            }
          `}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          id="toggle-sound-btn"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {/* Fullscreen control */}
        <button
          onClick={onToggleFullscreen}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 duration-155 outline-none
            ${isFullscreen 
              ? isDarkMode
                ? 'bg-pink-950/40 hover:bg-pink-900/40 text-pink-400 border-pink-900/30'
                : 'bg-pink-100 hover:bg-pink-200 text-pink-600 border-pink-200' 
              : isDarkMode
                ? 'bg-slate-950 hover:bg-slate-900 text-slate-450 border-slate-850'
                : 'bg-slate-100 hover:bg-slate-250 text-slate-555 border-slate-200'
            }
          `}
          title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen Event Board (F)'}
          id="toggle-fullscreen-btn"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={onToggleTheme}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer active:scale-95 duration-155 outline-none
            ${isDarkMode 
              ? 'bg-slate-950 hover:bg-slate-900 text-amber-450 border-slate-850' 
              : 'bg-slate-100 hover:bg-slate-250 text-indigo-500 border-slate-200'
            }
          `}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          id="header-theme-toggle"
        >
          {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Game Show style Reset button */}
        <button
          onClick={onTriggerReset}
          className={`px-4 py-2 border rounded-full text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer active:scale-95 outline-none
            ${isDarkMode
              ? 'bg-slate-950 border-slate-850 hover:bg-rose-950/20 hover:text-rose-400 hover:border-rose-900/40 text-slate-300'
              : 'bg-white border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 text-slate-650'}`}
          title="Reset board (R)"
          id="trigger-reset-btn"
        >
          Reset Game
        </button>

        {onBackToLogin && (
          <button
            onClick={onBackToLogin}
            className={`px-4 py-2 border rounded-full text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer active:scale-95 outline-none
              ${isDarkMode
                ? 'border-pink-900/40 hover:border-pink-800/60 hover:bg-pink-950/20 text-pink-400 bg-slate-950'
                : 'border-pink-200 hover:border-pink-300 hover:bg-pink-50 text-pink-600 bg-white'}`}
            title="Leave host board and view logins"
            id="header-logout-role-btn"
          >
            Exit Host Area
          </button>
        )}

      </div>
    </header>
  );
}
