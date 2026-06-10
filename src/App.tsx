import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, HelpCircle, Info, Cloud, Users, Check, Copy, LogOut, RefreshCw, AlertTriangle, Key } from 'lucide-react';

import { BingoLetter, BingoNumber, PatternType } from './types';
import { playMarkSound, playUnmarkSound, playResetSound, playTriggerWarningSound } from './audio';
import GameHeader from './components/GameHeader';
import BingoBoard from './components/BingoBoard';
import LatestCalled from './components/LatestCalled';
import ResetModal from './components/ResetModal';
import IntroScreen from './components/IntroScreen';
import LoginScreen from './components/LoginScreen';
import PlayerTicketView from './components/PlayerTicketView';
import { useFirebaseBingo } from './hooks/useFirebaseBingo';

// Static utility to map numbers to B-I-N-G-O letters
function getLetterForNumber(num: number): BingoLetter {
  if (num >= 1 && num <= 15) return 'B';
  if (num >= 16 && num <= 30) return 'I';
  if (num >= 31 && num <= 45) return 'N';
  if (num >= 46 && num <= 60) return 'G';
  if (num >= 61 && num <= 75) return 'O';
  throw new Error(`Invalid bingo number: ${num}`);
}

// Generate the standard array of 1 to 75
function generateInitialNumbers(): BingoNumber[] {
  const arr: BingoNumber[] = [];
  for (let i = 1; i <= 75; i++) {
    arr.push({
      number: i,
      letter: getLetterForNumber(i),
      called: false,
    });
  }
  return arr;
}

export default function App() {
  // Screen and Multi-window configuration states
  const [screenMode, setScreenMode] = useState<'audience' | 'admin' | 'split'>(() => {
    const saved = localStorage.getItem('binggay_screen_mode');
    return (saved as 'audience' | 'admin' | 'split') || 'split';
  });

  const [history, setHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem('binggay_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [proposedNumber, setProposedNumber] = useState<number | null>(() => {
    const saved = localStorage.getItem('binggay_proposed');
    return saved && Number(saved) > 0 ? Number(saved) : null;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [isIntroActive, setIsIntroActive] = useState<boolean>(true);

  // Global visual theme state (defaults to true as user loves darker mode option)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('binggay_dark_mode');
    return saved === 'true' || saved === null;
  });

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('binggay_dark_mode', String(next));
      return next;
    });
  };

  // User role state: 'host' | 'player' | null
  const [userRole, setUserRole] = useState<'host' | 'player' | null>(() => {
    const saved = localStorage.getItem('binggay_user_role');
    return (saved === 'host' || saved === 'player') ? (saved as 'host' | 'player') : null;
  });

  const [patternType, setPatternType] = useState<PatternType>(() => {
    const saved = localStorage.getItem('binggay_pattern_type');
    return (saved as PatternType) || 'line';
  });

  const [customPatternGrid, setCustomPatternGrid] = useState<boolean[]>(() => {
    const saved = localStorage.getItem('binggay_custom_pattern_grid');
    return saved ? JSON.parse(saved) : Array(25).fill(false);
  });

  // Staged pattern configuration states for Deploy confirmation
  const [stagedPatternType, setStagedPatternType] = useState<PatternType>(() => {
    const saved = localStorage.getItem('binggay_pattern_type');
    return (saved as PatternType) || 'line';
  });

  const [stagedCustomPatternGrid, setStagedCustomPatternGrid] = useState<boolean[]>(() => {
    const saved = localStorage.getItem('binggay_custom_pattern_grid');
    return saved ? JSON.parse(saved) : Array(25).fill(false);
  });

  // Sync staged variables when parent main variables undergo authoritative clouds sync updates
  useEffect(() => {
    setStagedPatternType(patternType);
  }, [patternType]);

  useEffect(() => {
    setStagedCustomPatternGrid(customPatternGrid);
  }, [customPatternGrid]);

  const handleSetUserRole = (role: 'host' | 'player' | null) => {
    setUserRole(role);
    if (role) {
      localStorage.setItem('binggay_user_role', role);
    } else {
      localStorage.removeItem('binggay_user_role');
    }
  };

  const handlePlayerDisconnect = () => {
    disconnectGame();
    handleSetUserRole(null);
  };

  // Real-time synchronization states
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Integrate our Firebase live synchronization hook
  const {
    gameCode,
    isCloudAdmin,
    isSynced,
    cloudLoading,
    cloudError,
    setCloudError,
    hostNewGame,
    joinExistingGame,
    disconnectGame,
    pushStateUpdate,
    user,
    authInitialized,
    logInWithGoogle,
    logOut,
    saveCloudConfig,
  } = useFirebaseBingo({
    history,
    proposedNumber,
    setHistory,
    setProposedNumber,
    patternType,
    setPatternType,
    customPatternGrid,
    setCustomPatternGrid,
  });

  // Synchronize state changes to localStorage and Firestore
  const updateHistoryAndProposed = (newHistory: number[], newProposed: number | null) => {
    setHistory(newHistory);
    localStorage.setItem('binggay_history', JSON.stringify(newHistory));
    setProposedNumber(newProposed);
    localStorage.setItem('binggay_proposed', newProposed !== null ? String(newProposed) : '');
    if (isSynced && isCloudAdmin) {
      pushStateUpdate(newHistory, newProposed, patternType, customPatternGrid);
    }
  };

  const updateHistory = (newHistory: number[]) => {
    setHistory(newHistory);
    localStorage.setItem('binggay_history', JSON.stringify(newHistory));
    if (isSynced && isCloudAdmin) {
      pushStateUpdate(newHistory, proposedNumber, patternType, customPatternGrid);
    }
  };

  const updateProposed = (newProposed: number | null) => {
    setProposedNumber(newProposed);
    localStorage.setItem('binggay_proposed', newProposed !== null ? String(newProposed) : '');
    if (isSynced && isCloudAdmin) {
      pushStateUpdate(history, newProposed, patternType, customPatternGrid);
    }
  };

  const updatePattern = (newType: PatternType, newGrid: boolean[]) => {
    setPatternType(newType);
    setCustomPatternGrid(newGrid);
    localStorage.setItem('binggay_pattern_type', newType);
    localStorage.setItem('binggay_custom_pattern_grid', JSON.stringify(newGrid));
    if (isSynced && isCloudAdmin) {
      pushStateUpdate(history, proposedNumber, newType, newGrid);
    }
  };

  const handleScreenModeChange = (mode: 'audience' | 'admin' | 'split') => {
    setScreenMode(mode);
    localStorage.setItem('binggay_screen_mode', mode);
  };

  // Synchronize localStorage mutations from sister tabs in real-time
  useEffect(() => {
    const handleSyncStorage = (e: StorageEvent) => {
      // If running cloud sync, cloud stream is top-priority source of truth
      if (isSynced) return;

      if (e.key === 'binggay_history') {
        const val = e.newValue;
        setHistory(val ? JSON.parse(val) : []);
      } else if (e.key === 'binggay_proposed') {
        const val = e.newValue;
        setProposedNumber(val && Number(val) > 0 ? Number(val) : null);
      } else if (e.key === 'binggay_screen_mode') {
        const val = e.newValue;
        if (val) setScreenMode(val as 'audience' | 'admin' | 'split');
      }
    };

    window.addEventListener('storage', handleSyncStorage);
    return () => {
      window.removeEventListener('storage', handleSyncStorage);
    };
  }, [isSynced]);

  // Synchronize fullscreen state from document queries
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Keyboard shortcut registers: "R" to trigger Reset; "F" to toggle Fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        triggerReset();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showResetModal, soundEnabled]);

  // Compute bingo numbers list dynamically on the fly based on history array
  const numbers: BingoNumber[] = generateInitialNumbers().map((num) => ({
    ...num,
    called: history.includes(num.number),
  }));

  // Clicking a number on the grid toggles its staging/proposal or call state
  const handleNumberClick = (selectedNum: BingoNumber) => {
    if (isSynced && !isCloudAdmin) {
      playTriggerWarningSound(soundEnabled);
      setCloudError('The board is in view-only synced mode. Only the host can mark numbers!');
      setTimeout(() => setCloudError(null), 3500);
      return;
    }

    const isCalled = history.includes(selectedNum.number);
    
    if (isCalled) {
      // Direct revoke (remove from history) on click to correct mistakes
      const updatedHistory = history.filter((val) => val !== selectedNum.number);
      playUnmarkSound(soundEnabled);
      if (proposedNumber === selectedNum.number) {
        updateHistoryAndProposed(updatedHistory, null);
      } else {
        updateHistory(updatedHistory);
      }
    } else {
      // Uncalled numbers clicking workflow:
      if (screenMode === 'audience') {
        // Fallback: If spectator window only is present, click immediately makes it officially called
        const updatedHistory = [...history, selectedNum.number];
        updateHistoryAndProposed(updatedHistory, null);
        playMarkSound(soundEnabled);
      } else {
        // Venue caller: sets the selected number as proposed (shown on audience left box!)
        if (proposedNumber === selectedNum.number) {
          updateProposed(null);
          playUnmarkSound(soundEnabled);
        } else {
          updateProposed(selectedNum.number);
          playMarkSound(soundEnabled);
        }
      }
    }
  };

  // Officially confirm and record the staged 'proposedNumber' as called
  const handleConfirmProposed = () => {
    if (isSynced && !isCloudAdmin) {
      playTriggerWarningSound(soundEnabled);
      setCloudError('Only the host can confirm proposed calls.');
      setTimeout(() => setCloudError(null), 3500);
      return;
    }

    if (proposedNumber !== null) {
      if (!history.includes(proposedNumber)) {
        const updatedHistory = [...history, proposedNumber];
        updateHistoryAndProposed(updatedHistory, null);
        playMarkSound(soundEnabled);
      } else {
        updateProposed(null);
      }
    }
  };

  // Open reset confirmation view
  const triggerReset = () => {
    if (isSynced && !isCloudAdmin) {
      playTriggerWarningSound(soundEnabled);
      setCloudError('The board is in view-only synced mode. Only the host can reset the game!');
      setTimeout(() => setCloudError(null), 3500);
      return;
    }

    if (showResetModal) return;
    playTriggerWarningSound(soundEnabled);
    setShowResetModal(true);
  };

  // User confirmed reset values
  const confirmReset = () => {
    updateHistoryAndProposed([], null);
    setShowResetModal(false);
    playResetSound(soundEnabled);
  };

  // User cancelled reset
  const cancelReset = () => {
    setShowResetModal(false);
  };

  // Request/exit browser Fullscreen API
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen(); // Safari
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen(); // Safari
        }
      }
    } catch (err) {
      console.error('Errors triggering browser fullscreen mode:', err);
    }
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };

  // Compute stats
  const calledCount = history.length;
  const latestNumberValue = history.length > 0 ? history[history.length - 1] : null;
  const latestCalledNumberObj = latestNumberValue
    ? numbers.find((n) => n.number === latestNumberValue) || null
    : null;

  if (isIntroActive) {
    return (
      <AnimatePresence mode="wait">
        <IntroScreen
          onComplete={() => setIsIntroActive(false)}
          soundEnabled={soundEnabled}
        />
      </AnimatePresence>
    );
  }

  if (userRole === null) {
    return (
      <LoginScreen
        onHost={async () => {
          setCloudError(null);
          const code = await hostNewGame();
          if (code) {
            handleSetUserRole('host');
          }
        }}
        onPlayer={async (enteredCode) => {
          setCloudError(null);
          const formatted = enteredCode.trim().toUpperCase();
          const success = await joinExistingGame(formatted);
          if (success) {
            handleSetUserRole('player');
          } else {
            // Safe, persistent mock fallback to guest solo/offline ticket match using the typed code
            saveCloudConfig(formatted, false);
            handleSetUserRole('player');
            setCloudError('Note: Playing in Solo Offline mode with local card definition.');
            setTimeout(() => setCloudError(null), 4000);
          }
        }}
        user={user}
        cloudLoading={cloudLoading}
        logInWithGoogle={logInWithGoogle}
        logOut={logOut}
        cloudError={cloudError}
        setCloudError={setCloudError}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (userRole === 'player') {
    return (
      <div
        ref={containerRef}
        className={`min-h-screen relative overflow-x-hidden font-sans flex flex-col justify-between selection:bg-pink-500 selection:text-white transition-colors duration-200
          ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfbf7] text-slate-800'}`}
        id="app-root-container"
      >
        {/* Styled Pride Month Rainbow Aura Spotlights background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-red-500/5 blur-[130px] animate-pulse" style={{ animationDuration: '9s' }} />
          <div className="absolute top-[-5%] right-[-10%] w-[45%] h-[45%] max-w-[550px] rounded-full bg-yellow-500/4 blur-[110px] animate-pulse" style={{ animationDuration: '14s' }} />
          <div className="absolute bottom-[20%] left-[30%] w-[40%] h-[40%] max-w-[500px] rounded-full bg-green-500/3 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-purple-500/5 blur-[140px] animate-pulse" style={{ animationDuration: '11s' }} />
          
          {/* Picnic Gingham red checkered tablecloth bg grid */}
          <div 
            className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.02]' : 'opacity-[0.035]'} bg-[linear-gradient(to_right,#e11d48_1px,transparent_1px),linear-gradient(to_bottom,#e11d48_1px,transparent_1px)] bg-[size:1.5rem_1.5rem]`}
            id="retro-grid-decor"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55 }}
          className="relative z-10 flex-1 flex flex-col gap-4 p-4 md:p-6 lg:p-7 max-w-5xl w-full mx-auto justify-start"
          id="player-view-stack"
        >
          {/* Header section with Sound toggle */}
          <header className={`flex justify-between items-center pb-2 border-b transition-colors ${isDarkMode ? 'border-slate-850' : 'border-slate-200'}`} id="player-view-header">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏳️‍🌈</span>
              <h1 className="font-display text-lg font-black tracking-tight flex items-center gap-1.5 leading-none">
                <span className={isDarkMode ? 'text-white font-sans' : 'text-slate-800'}>BING</span><span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 font-display">GAY</span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border transition-colors
                  ${isDarkMode ? 'bg-slate-900 border-slate-800 text-pink-400' : 'bg-slate-100 border-pink-500/10 text-pink-600'}`}>
                  PLAYER CONSOLE
                </span>
              </h1>
            </div>
            
            <button
              onClick={toggleSound}
              className={`border px-3.5 py-1.5 rounded-xl text-[10px] font-black tracking-widest transition-all cursor-pointer outline-none active:scale-95
                ${isDarkMode 
                  ? 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-350' 
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-655'}`}
              id="player-sound-toggle-btn"
            >
              Sound: {soundEnabled ? '🔊 ON' : '🔇 OFF'}
            </button>
          </header>

          <PlayerTicketView
            gameCode={gameCode}
            history={history}
            proposedNumber={proposedNumber}
            onDisconnect={handlePlayerDisconnect}
            soundEnabled={soundEnabled}
            patternType={patternType}
            customPatternGrid={customPatternGrid}
            isDarkMode={isDarkMode}
            onToggleTheme={toggleTheme}
          />
        </motion.div>

        {/* Compact Footer */}
        <footer className={`w-full text-center py-3 text-[10px] border-t transition-colors ${isDarkMode ? 'border-slate-850 bg-slate-900/40 text-slate-505' : 'border-slate-200 bg-[#f9f8f3] text-slate-400'}`}>
          <p>© BINGGAY Live Party Game Ticket Hub • Standard 75-number system applies.</p>
        </footer>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`min-h-screen relative overflow-x-hidden font-sans flex flex-col justify-between selection:bg-pink-500 selection:text-white transition-colors duration-200
        ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfbf7] text-slate-800'}`}
      id="app-root-container"
    >
      {/* Styled Pride Month Rainbow Aura Spotlights background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-red-500/5 blur-[130px] animate-pulse" style={{ animationDuration: '9s' }} />
        <div className="absolute top-[-5%] right-[-10%] w-[45%] h-[45%] max-w-[550px] rounded-full bg-yellow-500/4 blur-[110px] animate-pulse" style={{ animationDuration: '14s' }} />
        <div className="absolute bottom-[5%] left-[20%] w-[50%] h-[50%] max-w-[600px] rounded-full bg-green-500/3 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[55%] h-[55%] max-w-[650px] rounded-full bg-purple-500/5 blur-[140px] animate-pulse" style={{ animationDuration: '11s' }} />
        
        {/* Picnic Gingham red checkered tablecloth bg grid */}
        <div 
          className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.02]' : 'opacity-[0.035]'} bg-[linear-gradient(to_right,#e11d48_1px,transparent_1px),linear-gradient(to_bottom,#e11d48_1px,transparent_1px)] bg-[size:1.5rem_1.5rem]`}
          id="retro-grid-decor"
        />
      </div>

      {/* Main Content Layout Container */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-10 flex-1 flex flex-col gap-5 p-4 md:p-6 lg:p-7 max-w-7xl w-full mx-auto justify-start"
        id="view-stack"
      >
        {/* Header Block with Scoreboard & Tools */}
        <GameHeader
          calledCount={calledCount}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onTriggerReset={triggerReset}
          screenMode={screenMode}
          onChangeScreenMode={handleScreenModeChange}
          onBackToLogin={() => handleSetUserRole(null)}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
        />

        {/* Informational Guidance bar based on current Active role */}
        <div className={`w-full border rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-3 shadow-sm transition-colors
          ${isDarkMode 
            ? 'bg-gradient-to-r from-pink-950/20 via-yellow-950/5 to-purple-950/15 border-slate-850 text-slate-300' 
            : 'bg-gradient-to-r from-pink-500/5 via-yellow-500/5 to-purple-600/5 border-slate-200 text-slate-600'}`} id="role-guidance-bar">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
            </span>
            <span className="font-bold uppercase tracking-wider text-pink-600">
              {screenMode === 'split' && 'Dual Screen Mode (Admin + Audience)'}
              {screenMode === 'admin' && 'Venue Host Remote (Laptop Mode)'}
              {screenMode === 'audience' && 'Live Audience Display (Projector Mode)'}
            </span>
          </div>
          <span className={`hidden sm:inline-block ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {screenMode === 'split' && 'Tapping numbers on the board sets "Proposed Next", and clicking Proposed records it officially.'}
            {screenMode === 'admin' && 'Tapping numbers here instantly proposes them on any connected spectator tab! No manual syncing needed.'}
            {screenMode === 'audience' && 'Showing live game state. Ready for host commands.'}
          </span>
          <span className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded border
            ${isDarkMode ? 'bg-pink-900/10 border-pink-900/50 text-pink-400' : 'bg-pink-100/50 border-pink-200 text-pink-600'}`}>
            🏳️‍🌈 PRIDE 🏳️‍🌈
          </span>
        </div>

        {/* Real-time Game Code Cloud Sync Panel */}
        <div 
          className={`w-full border rounded-2xl p-4 md:p-5 flex flex-col gap-3.5 shadow-md relative overflow-hidden transition-colors
            ${isDarkMode ? 'bg-slate-900 border-slate-805' : 'bg-white border-slate-200'}`} 
          id="cloud-sync-panel"
        >
          {/* Subtle design highlight in corner */}
          <div className="absolute top-0 right-0 w-28 h-28 bg-pink-500/5 blur-2xl rounded-full pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-150 pb-3" id="sync-panel-header">
            <div>
              <h2 className={`text-xs font-bold font-display tracking-wider flex items-center gap-1.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                <Cloud className={`h-4 w-4 ${isSynced ? 'text-pink-500 animate-pulse' : 'text-slate-400'}`} />
                REAL-TIME CROSS-DEVICE SYNC
              </h2>
              <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-slate-450' : 'text-slate-505'}`}>
                Link this live game across multiple devices automatically. Share the code to sync other spectator monitors.
              </p>
            </div>
            
            {isSynced && (
              <div className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border shadow-sm animate-fadeIn
                ${isDarkMode ? 'bg-[#064e3b]/30 border-[#064e43]/60 text-green-300' : 'bg-green-50 border-green-200 text-green-700'}`} id="sync-badge">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-[10px] uppercase font-black tracking-widest">
                  LIVE CLOUD CONNECTED
                </span>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {cloudError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border border-red-200 text-red-800 text-xs px-4.5 py-3 rounded-xl flex items-center justify-between gap-2 shadow-sm"
                id="sync-error-banner"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                  <span>{cloudError}</span>
                </div>
                <button 
                  onClick={() => setCloudError(null)}
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-650 text-[9px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-lg cursor-pointer"
                  id="dismiss-error-btn"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!user ? (
            <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-2xl transition-colors
              ${isDarkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-150'}`} id="sync-auth-prompt">
              <div className="flex flex-col gap-1">
                <span className={`text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 font-display ${isDarkMode ? 'text-slate-350' : 'text-slate-700'}`}>
                  <Cloud className="h-4 w-4 text-pink-500 animate-pulse" />
                  ENABLE CLOUD CO-PLAYING
                </span>
                <p className={`text-[10px] max-w-lg leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  To sync multiple devices or broadcast your live caller monitor to spectator screens, authenticate securely using Google Sign-In.
                </p>
                <p className={`text-[9px] mt-0.5 font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-450'}`}>
                  Offline-first Local Play is fully functional. All progress is saved automatically to your browser cache.
                </p>
              </div>
              <button
                type="button"
                onClick={logInWithGoogle}
                disabled={cloudLoading}
                className={`font-extrabold text-[10px] uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all cursor-pointer hover:scale-[1.02] active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 self-start md:self-auto shadow-sm shrink-0 border
                  ${isDarkMode 
                    ? 'bg-slate-900 border-slate-800 text-white hover:bg-slate-850' 
                    : 'bg-white border-slate-205 text-slate-800 hover:bg-slate-50'}`}
                id="google-login-btn"
              >
                {cloudLoading ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-900" />
                ) : (
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.38 3.58v2.98h3.84c2.25-2.07 3.59-5.12 3.59-8.8z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.84-2.98c-1.07.72-2.44 1.15-4.12 1.15-3.17 0-5.85-2.14-6.81-5.02H1.31v3.08A11.98 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.19 14.24a7.17 7.17 0 0 1 0-2.48V8.68H1.31a11.98 11.98 0 0 0 0 6.64l3.88-3.08z"
                    />
                    <path
                      fill="#4285F4"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.98 11.98 0 0 0 1.31 8.68l3.88 3.08c.96-2.88 3.64-5.02 6.81-5.02z"
                    />
                  </svg>
                )}
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {/* Account connection bar */}
              <div className={`flex items-center justify-between gap-3 px-3.5 py-2 border rounded-xl text-[10px] transition-colors
                ${isDarkMode ? 'bg-slate-950 border-slate-850 text-slate-400' : 'bg-slate-50 border-slate-150 text-slate-505'}`} id="sync-account-bar">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span>Authenticated as:</span>
                  <span className={isDarkMode ? 'text-slate-200 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800' : 'font-mono text-slate-800 font-bold bg-white px-2 py-0.5 rounded border border-slate-200'}>
                    {user.email || (user.isAnonymous ? 'Guest Caller' : `${user.uid.substring(0, 8)}...`)}
                  </span>
                </div>
                <button
                  onClick={logOut}
                  className="text-slate-400 hover:text-red-500 font-bold uppercase tracking-wider text-[9px] cursor-pointer transition-colors border-0 bg-transparent"
                  id="account-switch-btn"
                >
                  Sign Out
                </button>
              </div>

              {!isSynced ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center" id="sync-setup-controls">
                  {/* Join option */}
                  <div className="md:col-span-12 lg:col-span-7 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center" id="join-form">
                    <div className="relative flex-1">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="ENTER 6-CHAR GAME CODE (E.G. RAINBW)"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                        className={`w-full text-xs font-mono uppercase tracking-widest placeholder-slate-400 pl-9 pr-4 py-2.5 rounded-xl focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:outline-none transition-all border
                          ${isDarkMode ? 'bg-slate-950 border-slate-805 text-white' : 'bg-white border-slate-250 text-slate-800'}`}
                        id="join-code-field"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && joinCodeInput.length >= 3) {
                            joinExistingGame(joinCodeInput).then((success) => {
                              if (success) setJoinCodeInput('');
                            });
                          }
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={cloudLoading || joinCodeInput.length < 3}
                      onClick={() => {
                        joinExistingGame(joinCodeInput).then((success) => {
                          if (success) setJoinCodeInput('');
                        });
                      }}
                      className="bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-[10px] uppercase tracking-widest px-5 py-2.5 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:scale-100 transition-all shadow-md shadow-pink-600/10 flex items-center justify-center gap-1.5 shrink-0"
                      id="join-room-trigger"
                    >
                      {cloudLoading ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Users className="h-3.5 w-3.5" />
                      )}
                      <span>Join Game Code</span>
                    </button>
                  </div>

                  {/* Or separator */}
                  <div className={`md:col-span-12 lg:col-span-1 text-center py-0.5 lg:py-0 text-[9px] font-bold uppercase tracking-widest whitespace-nowrap ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} id="sync-divider">
                    — OR —
                  </div>

                  {/* Host option */}
                  <div className="md:col-span-12 lg:col-span-4" id="host-action-block">
                    <button
                      type="button"
                      disabled={cloudLoading}
                      onClick={hostNewGame}
                      className={`w-full font-extrabold text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-xl cursor-pointer hover:scale-[1.01] active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all flex items-center justify-center gap-1.5 shadow-sm border
                        ${isDarkMode 
                          ? 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-300' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}
                      id="host-room-trigger"
                    >
                      {cloudLoading ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Cloud className="h-3.5 w-3.5 text-pink-500 animate-pulse" />
                      )}
                      <span>Host New Game Session</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 border rounded-2xl transition-colors
                  ${isDarkMode ? 'bg-[#0f172a] border-slate-850' : 'bg-slate-50 border-slate-200'}`} id="sync-active-info">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className={`flex items-center gap-3 border rounded-2xl px-5 py-3.5 self-start sm:self-auto shadow-md transition-colors
                      ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-250'}`} id="sync-code-container">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-black tracking-widest text-[#a855f7] font-sans">
                          ROOM JOIN CODE
                        </span>
                        <span className="text-2xl sm:text-4xl font-extrabold font-mono tracking-[0.2em] text-pink-500 mt-1 select-all">
                          {gameCode}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => {
                          if (gameCode) {
                            navigator.clipboard.writeText(gameCode);
                            setCopiedCode(true);
                            setTimeout(() => setCopiedCode(false), 2000);
                          }
                        }}
                        className={`p-2.5 rounded-xl transition-all cursor-pointer border shadow-sm ml-2 self-end
                          ${isDarkMode 
                            ? 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-300 hover:text-white' 
                            : 'bg-white border-slate-205 hover:bg-slate-50 text-slate-500 hover:text-slate-800'}`}
                        title="Copy game code"
                        id="copy-room-code-btn"
                      >
                        {copiedCode ? (
                          <Check className="h-5 w-5 text-green-500 animate-bounce" />
                        ) : (
                          <Copy className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-black tracking-widest border font-sans ${
                          isCloudAdmin 
                            ? isDarkMode
                              ? 'bg-purple-950/40 border-purple-900/60 text-purple-300'
                              : 'bg-purple-50 border-purple-200 text-purple-700' 
                            : isDarkMode
                              ? 'bg-yellow-950/40 border-yellow-900/60 text-yellow-300'
                              : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                        }`} id="sync-role-badge">
                          {isCloudAdmin ? 'Role: HOST 👑' : 'Role: SPECTATOR / AUDIENCE 📺'}
                        </span>
                        {copiedCode && (
                          <span className="text-[9px] text-green-600 font-black animate-pulse">COPIED GAME LINK!</span>
                        )}
                      </div>
                      <span className={`text-[10px] ${isDarkMode ? 'text-slate-450' : 'text-slate-500'}`}>
                        {isCloudAdmin 
                          ? 'Tapping cards above broadcasts called states live!' 
                          : 'Watching caller live. Grid updates autonomously.'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={disconnectGame}
                    className={`font-bold text-[9px] uppercase tracking-widest px-4 py-2.5 rounded-xl cursor-pointer hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-1.5 md:self-auto self-end shadow-sm border
                      ${isDarkMode
                        ? 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-red-400'
                        : 'bg-white hover:bg-red-50 text-slate-500 hover:text-red-500 border-slate-205 hover:border-red-200'}`}
                    id="sync-disconnect-btn"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Disconnect room</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Win Pattern settings for host/caller */}
        {(!isSynced || isCloudAdmin) && (() => {
          const isPatternChanged = stagedPatternType !== patternType || 
            JSON.stringify(stagedCustomPatternGrid) !== JSON.stringify(customPatternGrid);

          return (
            <div className={`w-full border rounded-2xl p-4 md:p-5 flex flex-col gap-4 shadow-md transition-colors
              ${isDarkMode ? 'bg-slate-900 border-slate-805' : 'bg-white border-slate-200'}`} id="admin-pattern-panel">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-150 pb-3">
                <div>
                  <h3 className={`text-xs font-bold font-display tracking-wider flex items-center gap-1.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    <Sparkles className="h-4 w-4 text-pink-500 animate-pulse animate-duration-[2000ms]" />
                    BINGO WIN PATTERN DEFINITION
                  </h3>
                  <p className={`text-[10px] mt-0.5 animate-fadeIn ${isDarkMode ? 'text-slate-450' : 'text-slate-500'}`}>
                    Customize target shapes here, then hit Confirm to apply rules to the game board.
                  </p>
                </div>

                <select
                  value={stagedPatternType}
                  onChange={(e) => {
                    const val = e.target.value as PatternType;
                    setStagedPatternType(val);
                  }}
                  className={`border rounded-xl px-3 py-1.5 text-xs font-extrabold tracking-wide cursor-pointer focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition-all shadow-sm
                    ${isDarkMode 
                      ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900' 
                      : 'bg-white border-slate-250 text-slate-700 hover:bg-slate-50'}`}
                >
                  <option value="line">Classic Straight Line</option>
                  <option value="four_corners">Four Corners Shape</option>
                  <option value="blackout">Full House Blackout</option>
                  <option value="letter_x">The Letter X Layout</option>
                  <option value="letter_t">The Letter T Layout</option>
                  <option value="letter_l">The Letter L Layout</option>
                  <option value="letter_h">The Letter H Layout</option>
                  <option value="inner_square">Inner Frame Ring</option>
                  <option value="custom">★ Custom Hand-drawn Pattern ★</option>
                </select>
              </div>

              {stagedPatternType === 'custom' ? (
                <div className="flex flex-col md:flex-row items-center gap-6 animate-scaleUp">
                  <div className="flex flex-col gap-1.5 items-center md:items-start text-center md:text-left">
                    <span className={`text-[10px] uppercase font-black tracking-wider border px-2 py-0.5 rounded
                      ${isDarkMode ? 'bg-purple-950/40 border-purple-900/60 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-700'}`}>
                      Interactive Grid Canvas
                    </span>
                    <p className={`text-[10px] max-w-xs leading-relaxed mt-0.5 ${isDarkMode ? 'text-slate-450' : 'text-slate-500'}`}>
                      Paint elements on the grid below. Selected indices will map automatically once confirmed.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const cleared = Array(25).fill(false);
                        setStagedCustomPatternGrid(cleared);
                      }}
                      className={`mt-2 text-[9px] uppercase font-black px-3 py-1.5 rounded-lg transition-all cursor-pointer border
                        ${isDarkMode 
                          ? 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-white' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'}`}
                    >
                      Reset Grid Canvas
                    </button>
                  </div>

                  <div className={`border p-3 rounded-2xl grid grid-cols-5 gap-1.5 w-full max-w-[210px] shrink-0 shadow-sm transition-colors
                    ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-202'}`}>
                    {Array(25).fill(null).map((_, i) => {
                      const r = Math.floor(i / 5);
                      const c = i % 5;
                      const isCenter = r === 2 && c === 2;
                      const isActive = stagedCustomPatternGrid[i];
                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={isCenter}
                          onClick={() => {
                            const nextGrid = [...stagedCustomPatternGrid];
                            nextGrid[i] = !nextGrid[i];
                            setStagedCustomPatternGrid(nextGrid);
                          }}
                          className={`aspect-square rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                            isCenter
                              ? isDarkMode
                                ? 'bg-pink-950/30 border-pink-905/40 text-pink-400 cursor-not-allowed text-[8px] font-black'
                                : 'bg-pink-100 border-pink-200 text-pink-600 cursor-not-allowed text-[8px] font-black'
                              : isActive
                              ? 'bg-purple-600 border-purple-500 text-white shadow-md shadow-purple-600/20 font-bold scale-105'
                              : isDarkMode
                              ? 'bg-slate-900 border-slate-800 text-slate-505 hover:bg-slate-850 hover:text-slate-300'
                              : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                          }`}
                          style={{ fontSize: '8px' }}
                        >
                          {isCenter ? 'FREE' : `${r},${c}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className={`text-[10px] border p-3 rounded-xl flex items-center gap-2 transition-colors
                  ${isDarkMode ? 'bg-[#0f172a] border-slate-850 text-slate-350' : 'bg-slate-50 border-slate-150 text-slate-600'}`}>
                  <Info className="h-4 w-4 text-purple-500 shrink-0" />
                  <span>
                    Staged Target Shape: <span className="text-pink-500 font-extrabold uppercase font-sans">
                      {{
                        line: 'Horizontal lines, vertical lines, or main corners intersecting diagonals.',
                        four_corners: 'Four outer boundaries corners: (0,0), (0,4), (4,0), (4,4).',
                        blackout: 'A full sweep blackout requiring stamping all 25 spaces on the board card.',
                        letter_x: 'Both intersection diagonals forming the character shape "X".',
                        letter_t: 'The complete top list row coupled symmetrically with the center column.',
                        letter_l: 'The full leftmost column coupled symmetrically with the bottom row.',
                        letter_h: 'Leftmost column, rightmost column, coupled through horizontal index Row 2.',
                        inner_square: 'The central frame surrounding the native FREE space.'
                      }[stagedPatternType]}
                    </span>
                  </span>
                </div>
              )}

              {/* Confirmation Deployment Action Banner */}
              {isPatternChanged && (
                <div className={`border rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn transition-colors
                  ${isDarkMode ? 'bg-pink-950/20 border-pink-900/40' : 'bg-pink-50 border-pink-100'}`} id="pattern-deploy-cta">
                  <div className="flex items-center gap-2">
                    <span className="flex h-1.5 w-1.5 bg-pink-500 rounded-full animate-ping shrink-0" />
                    <span className="text-[10px] uppercase font-black tracking-wider text-pink-505">
                      ⚠️ Pattern layout changed! Confirm and apply these win guidelines to players?
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setStagedPatternType(patternType);
                        setStagedCustomPatternGrid(customPatternGrid);
                      }}
                      className={`text-[9px] uppercase font-extrabold tracking-widest px-3 py-1.5 rounded-lg border transition-colors cursor-pointer
                        ${isDarkMode 
                          ? 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-350' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-505 hover:text-slate-800'}`}
                    >
                      Reset Active
                    </button>
                    <button
                      onClick={() => {
                        updatePattern(stagedPatternType, stagedCustomPatternGrid);
                      }}
                      className="bg-gradient-to-r from-pink-600 to-purple-600 hover:scale-103 text-white text-[9px] uppercase font-black tracking-widest px-4 py-2 rounded-lg shadow-md shadow-pink-600/10 transition-all cursor-pointer"
                    >
                      ✔ Confirm Pattern
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Conditionally style or render elements based on which screen the supervisor matches */}
        <main className="flex-1 flex flex-col justify-center animate-fadeIn" id="main-grid-frame">
          <BingoBoard
            numbers={numbers}
            latestCalledNumber={latestCalledNumberObj}
            proposedNumber={proposedNumber}
            onNumberClick={handleNumberClick}
            isDarkMode={isDarkMode}
          />
        </main>

        {/* Latest and History Displays */}
        <footer className="mt-1" id="footer-panel">
          <LatestCalled
            latestNumber={latestCalledNumberObj}
            proposedNumber={proposedNumber}
            history={history}
            numbers={numbers}
            onConfirmProposed={handleConfirmProposed}
            screenMode={screenMode}
            isSynced={isSynced}
            isCloudAdmin={isCloudAdmin}
            isDarkMode={isDarkMode}
          />
        </footer>
      </motion.div>

      {/* Compact operational credits and info footer */}
      {!isIntroActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`w-full text-center py-2.5 text-[10px] font-medium z-10 border-t backdrop-blur-sm self-end transition-colors
            ${isDarkMode ? 'text-slate-450 border-slate-900 bg-slate-950/70' : 'text-slate-500 border-slate-200 bg-[#f9f8f3]'}`}
          id="fine-print"
        >
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="flex items-center gap-1.5" id="help-hint-block">
              <Info className="h-3 w-3 text-pink-500" />
              <span>BINGGAY Live Event Stage Board • Real-time cross-window synchronization enabled automatically via LocalStorage.</span>
            </div>
            <div>
              Click <kbd className={`px-1 py-0.5 rounded border transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-220 text-slate-505'}`}>F</kbd> for Fullscreen view.
            </div>
          </div>
        </motion.div>
      )}

      {/* Confirmation Reset Modal */}
      <AnimatePresence>
        {showResetModal && (
          <ResetModal
            isOpen={showResetModal}
            onConfirm={confirmReset}
            onCancel={cancelReset}
            isDarkMode={isDarkMode}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
