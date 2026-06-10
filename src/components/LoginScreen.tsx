import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Cloud, Users, Play, Crown, Key, HelpCircle, Gamepad2, RefreshCw, Sun, Moon } from 'lucide-react';
import { User } from 'firebase/auth';

interface LoginScreenProps {
  onHost: () => void;
  onPlayer: (gameCodeInput: string) => void;
  user: User | null;
  cloudLoading: boolean;
  logInWithGoogle: () => Promise<User | null>;
  logOut: () => void;
  cloudError: string | null;
  setCloudError: (err: string | null) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export default function LoginScreen({
  onHost,
  onPlayer,
  user,
  cloudLoading,
  logInWithGoogle,
  logOut,
  cloudError,
  setCloudError,
  isDarkMode,
  onToggleTheme,
}: LoginScreenProps) {
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [activeTab, setActiveTab] = useState<'player' | 'host'>('player');

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfbf7] text-slate-800'} flex flex-col justify-between p-4 md:p-6 overflow-x-hidden relative font-sans`} id="login-layout">
      {/* Dynamic Background Effects - Sunbeam flares and picnic patterns */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-orange-500 via-yellow-400 via-green-500 via-blue-500 to-purple-600 shadow-[0_2px_10px_rgba(236,72,153,0.3)] z-10" />
        <div className={`absolute -top-[10%] left-[15%] w-[45%] h-[45%] rounded-full ${isDarkMode ? 'bg-pink-500/10' : 'bg-pink-500/5'} blur-[120px]`} />
        <div className={`absolute bottom-[-10%] right-[15%] w-[45%] h-[45%] rounded-full ${isDarkMode ? 'bg-purple-600/10' : 'bg-purple-600/5'} blur-[120px]`} />
        
        {/* Picnic Gingham red checkered tablecloth bg grid */}
        <div 
          className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.02]' : 'opacity-[0.035]'} bg-[linear-gradient(to_right,#e11d48_1px,transparent_1px),linear-gradient(to_bottom,#e11d48_1px,transparent_1px)] bg-[size:1.5rem_1.5rem]`}
          id="pride-grid-login"
        />
      </div>

      {/* Top Banner / Navigation */}
      <header className={`relative z-10 max-w-5xl mx-auto w-full flex items-center justify-between py-2 border-b ${isDarkMode ? 'border-slate-850' : 'border-slate-200'}`} id="login-header">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-purple-600 p-0.5 flex items-center justify-center shadow-md">
            <span className="text-white font-black text-xs">🏳️‍🌈</span>
          </div>
          <div>
            <h1 className="font-display text-lg font-black tracking-tighter">
              <span className={isDarkMode ? 'text-white' : 'text-slate-800'}>BING</span><span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">GAY</span>
            </h1>
            <p className="text-[8px] text-pink-650 uppercase tracking-widest font-black">THE BIG PRIDE PICNIC SEGMENT</p>
          </div>
        </div>

        {/* User Google Authentication Profile and Theme Toggler */}
        <div className="flex items-center gap-2 text-xs" id="login-user-profile-badge">
          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95 duration-155 outline-none
              ${isDarkMode 
                ? 'bg-slate-900 border-slate-800 hover:bg-slate-850 text-amber-400' 
                : 'bg-white border-slate-200 hover:bg-slate-50 text-indigo-500 shadow-sm'
              }`}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            id="login-theme"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-amber-405" /> : <Moon className="h-4 w-4 text-indigo-505" />}
          </button>

          {user ? (
            <div className={`flex items-center gap-2.5 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} px-3 py-1.5 rounded-xl shadow-sm`}>
              <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className={`text-[10px] font-mono hidden sm:inline ${isDarkMode ? 'text-slate-300' : 'text-slate-650'}`}>{user.email}</span>
              <button
                onClick={logOut}
                className={`font-extrabold uppercase text-[9px] hover:underline cursor-pointer bg-transparent border-0 ${isDarkMode ? 'text-slate-400 hover:text-red-400' : 'text-slate-505 hover:text-red-500'}`}
                id="header-signout-btn"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={logInWithGoogle}
              disabled={cloudLoading}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-40 shadow-sm cursor-pointer border
                ${isDarkMode 
                  ? 'bg-slate-900 border-slate-800 text-slate-100 hover:bg-slate-850' 
                  : 'bg-white border-slate-200 text-slate-755 hover:bg-slate-50'}`}
              id="header-login-btn"
            >
              <svg className={`h-3 w-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.12 2.73-2.38 3.58v2.98h3.84c2.25-2.07 3.59-5.12 3.59-8.8z"
                />
                <path
                  fill="currentColor"
                  d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.84-2.98c-1.07.72-2.44 1.15-4.12 1.15-3.17 0-5.85-2.14-6.81-5.02H1.31v3.08A11.98 12 0 0 0 12 24z"
                />
                <path
                  fill="currentColor"
                  d="M5.19 14.24a7.17 7.17 0 0 1 0-2.48V8.68H1.31a11.98 12 0 0 0 0 6.64l3.88-3.08z"
                />
                <path
                  fill="currentColor"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.98 11.98 0 0 0 1.31 8.68l3.88 3.08c.96-2.88 3.64-5.02 6.81-5.02z"
                />
              </svg>
              <span>{cloudLoading ? 'Authorizing...' : 'Sync via Google'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-md mx-auto w-full my-auto flex flex-col items-center gap-6 py-6" id="login-hero-container">
        
        {/* Animated Brand Emblem */}
        <div className="text-center" id="emblem-group">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 via-red-500 to-purple-600 p-0.5 shadow-md mb-2"
          >
            <div className={`flex h-full w-full items-center justify-center rounded-full font-display text-2xl font-black ${isDarkMode ? 'bg-slate-900 text-pink-550' : 'bg-white text-pink-650'}`}>
              B
            </div>
          </motion.div>
          <div className="flex justify-center">
            <span className={`text-[10px] uppercase font-black tracking-widest ${isDarkMode ? 'text-slate-400 bg-slate-900 border-slate-800' : 'text-slate-400 bg-slate-100 border-slate-200'} px-3 py-1 rounded-full border`}>
              THE BIG PRIDE PICNIC
            </span>
          </div>
          <h2 className={`font-display text-3xl md:text-4xl font-black tracking-tight leading-none mt-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            READY FOR THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-pink-500 to-purple-600">BINGGAY?</span>
          </h2>
          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} max-w-sm mx-auto mt-2 leading-relaxed`}>
            Invite friends to join the picnic segment! Host as the Game Caller to sync numbers, or enter as a player with a ticket to stamp cells and claim check wins.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'} p-1 rounded-2xl flex border`} id="login-mode-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('player')}
            className={`flex-1 py-3 text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 outline-none ${
              activeTab === 'player'
                ? 'bg-gradient-to-r from-pink-600 via-rose-500 to-purple-600 text-white shadow-md'
                : isDarkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
            }`}
            id="tab-player"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>PLAY BINGGAY</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('host')}
            className={`flex-1 py-3 text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 outline-none ${
              activeTab === 'host'
                ? 'bg-gradient-to-r from-pink-600 via-rose-500 to-purple-600 text-white shadow-md'
                : isDarkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
            }`}
            id="tab-host"
          >
            <Crown className="h-4 w-4" />
            <span>HOST REMOTE</span>
          </button>
        </div>

        {/* Active Tab Panel */}
        <div className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-5 md:p-6 rounded-2xl shadow-xl relative overflow-hidden`} id="login-active-panel">
          
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 blur-2xl rounded-full pointer-events-none" />

          {cloudError && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-4.5 py-3 rounded-xl flex items-center justify-between gap-1.5 mb-4 animate-fadeIn" id="login-error-banner">
              <div className="flex items-center gap-1.5">
                <span className="text-red-500">⚠️</span>
                <span>{cloudError}</span>
              </div>
              <button 
                onClick={() => setCloudError(null)}
                className="text-[9px] hover:text-slate-800 text-slate-400 font-extrabold cursor-pointer px-2"
                id="dismiss-login-error"
                type="button"
              >
                ✕
              </button>
            </div>
          )}

          {activeTab === 'player' ? (
            <div className="flex flex-col gap-4 animate-fadeIn" id="panel-player-view">
              <div className="text-center sm:text-left">
                <span className="text-[9px] uppercase font-black tracking-wider text-pink-600">
                  PLAYER REGISTRATION
                </span>
                <h3 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-805'} flex items-center gap-1.5 justify-center sm:justify-start`}>
                  Player Ticket Mode
                </h3>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} mt-1 leading-relaxed`}>
                  Generates an individual, randomized 25-number BINGGAY ticket card. You can tap numbers to stamp your card and check for a Win!
                </p>
              </div>

              {/* Sync Game Code Sub-panel */}
              <div className={`border p-4 rounded-xl flex flex-col gap-2.5 ${isDarkMode ? 'bg-slate-950/40 border-slate-850/60' : 'bg-slate-50 border-slate-150'}`}>
                <label className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Key className="h-3.5 w-3.5 text-pink-500 shrink-0" />
                  Link to Caller/Host (Required)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="ENTER HOST'S 6-CHAR CODE"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-pink-500 focus:ring-1 focus:ring-pink-500' : 'bg-white border-slate-250 text-slate-800 placeholder-slate-400 focus:border-pink-500 focus:ring-1 focus:ring-pink-500'} text-xs font-mono uppercase tracking-widest px-4.5 py-3 rounded-xl focus:outline-none transition-all text-center`}
                    id="player-join-code-field"
                  />
                </div>
                <p className={`text-[9px] ${isDarkMode ? 'text-slate-500' : 'text-slate-450'} leading-snug`}>
                  Type the 6-character Host lobby code to load your game ticket. Real-time syncing is handled continuously.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onPlayer(joinCodeInput)}
                disabled={joinCodeInput.length !== 6 || cloudLoading}
                className={`w-full font-extrabold text-[11px] uppercase tracking-widest py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 outline-none ${
                  joinCodeInput.length === 6 && !cloudLoading
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white cursor-pointer hover:scale-[1.01] active:scale-95 shadow-lg shadow-pink-600/20'
                    : `${isDarkMode ? 'bg-slate-950 text-slate-650 border-slate-850' : 'bg-slate-100 text-slate-400 border-slate-205'} cursor-not-allowed opacity-50`
                }`}
                id="player-join-trigger"
              >
                {cloudLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin text-pink-500" />
                ) : (
                  <Play className="h-4 w-4 fill-current text-white/80" />
                )}
                <span>{cloudLoading ? 'Linking Session...' : 'Continue as Player'}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 animate-fadeIn" id="panel-host-view">
              <div className="text-center sm:text-left">
                <span className="text-[9px] uppercase font-black tracking-wider text-pink-600">
                  ADMINISTRATIVE BOARD
                </span>
                <h3 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'} flex items-center gap-1.5 justify-center sm:justify-start`}>
                  Host & Caller Console
                </h3>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} mt-1 leading-relaxed`}>
                  Be the manager of the BINGGAY segment. Select numbers, track player cards, define patterns, and sync game states live.
                </p>
              </div>

              {/* Login hint if not logged in */}
              {!user && (
                <div className={`${isDarkMode ? 'bg-amber-950/20 border-amber-900/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'} p-3.5 rounded-xl text-[10px] leading-relaxed flex items-start gap-2`}>
                  <span className="shrink-0">💡</span>
                  <span>
                    <strong>Host tip:</strong> We recommend signing in with Google (top right) so players can join your drawings instantly from their own devices!
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={onHost}
                disabled={cloudLoading}
                className="w-full bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-[11px] uppercase tracking-widest py-3.5 rounded-xl cursor-pointer hover:scale-[1.01] active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-40 outline-none"
                id="host-generate-trigger"
              >
                <Crown className="h-4 w-4" />
                <span>Host & Generate Game Code</span>
              </button>

              <p className={`text-[9px] ${isDarkMode ? 'text-slate-500' : 'text-slate-455'} text-center leading-normal mt-1`}>
                Generates a live, synced 6-character room instantly. You can reset and call numbers manually.
              </p>
            </div>
          )}

        </div>

        {/* Informative Help Card */}
        <div className={`w-full p-4.5 ${isDarkMode ? 'bg-amber-950/20 border-amber-900/20 text-slate-350' : 'bg-amber-50/60 border-amber-100 text-slate-600'} rounded-xl text-[10px] flex items-start gap-2`} id="login-guidance">
          <HelpCircle className="h-4 w-4 text-pink-500/70 mt-0.5 shrink-0" />
          <div className="flex flex-col gap-1">
            <span className={`font-extrabold ${isDarkMode ? 'text-amber-400' : 'text-slate-800'} font-bold uppercase`}>WHAT IS BINGGAY?</span>
            <p className="leading-relaxed">
              BINGGAY is the premier bingo segment of <strong>THE BIG PRIDE PICNIC</strong>! Keep track of drawing calls live on a giant board or match cards directly on your phone as we picnic in the park!
            </p>
          </div>
        </div>

      </main>

      {/* Footer Info */}
      <footer className={`relative z-10 text-center text-[10px] ${isDarkMode ? 'text-slate-500 border-slate-850' : 'text-slate-400 border-slate-205'} py-4 border-t mt-6`} id="login-footer">
        <p>THE BIG PRIDE PICNIC • BINGGAY LIVE SYNC • Standard BINGO (1-75) regulations applied.</p>
      </footer>
    </div>
  );
}
