import { motion } from 'motion/react';
import { Sparkles, Heart, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface IntroScreenProps {
  onComplete: () => void;
  soundEnabled: boolean;
}

export default function IntroScreen({ onComplete, soundEnabled }: IntroScreenProps) {
  const [shouldExit, setShouldExit] = useState(false);

  useEffect(() => {
    // Play an energetic Pride party chord sweep when the intro screen boots
    if (soundEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        const now = ctx.currentTime;

        // Glorious Pride arpeggio
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const delay = index * 0.1;

          osc.type = index % 3 === 0 ? 'sine' : index % 3 === 1 ? 'triangle' : 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + delay);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + delay + 0.3);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.06, now + delay + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.5);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + delay);
          osc.stop(now + delay + 0.65);
        });
      } catch (err) {
        console.warn('AudioContext blocked or failed to initialize:', err);
      }
    }

    // Auto dismiss after 2.9 seconds for rapid event onboarding
    const timer = setTimeout(() => {
      setShouldExit(true);
    }, 2900);

    return () => clearTimeout(timer);
  }, [soundEnabled]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={shouldExit ? { opacity: 0, scale: 1.1 } : { opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      onAnimationComplete={() => {
        if (shouldExit) {
          onComplete();
        }
      }}
      className="fixed inset-0 z-50 bg-[#fbf9f3] flex flex-col items-center justify-center p-4 overflow-hidden text-slate-800 font-sans"
      id="intro-overlay"
    >
      {/* Pride Rainbow Spotlight Beam Effects with summmery picnic colors */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-orange-500 via-yellow-400 via-green-500 via-blue-500 to-purple-600 shadow-[0_2px_15px_rgba(239,68,68,0.3)] z-20" />
        <div className="absolute -top-[15%] left-[20%] w-[55%] h-[55%] max-w-[800px] rounded-full bg-red-500/5 blur-[130px] animate-pulse" />
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] max-w-[800px] rounded-full bg-yellow-400/5 blur-[150px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-[-15%] right-[20%] w-[55%] h-[55%] max-w-[800px] rounded-full bg-purple-500/5 blur-[130px]" />
        
        {/* Picnic Gingham tablecloth check grid background */}
        <div 
          className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#e11d48_1px,transparent_1px),linear-gradient(to_bottom,#e11d48_1px,transparent_1px)] bg-[size:1.5rem_1.5rem]"
          id="pride-grid-intro"
        />
      </div>

      <div className="relative z-10 text-center flex flex-col items-center max-w-xl" id="intro-card-content">
        
        {/* Shiny Rainbow Heart Pride Icon with light container */}
        <motion.div
          initial={{ scale: 0, rotate: -360 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 10, stiffness: 100, delay: 0.15 }}
          className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-red-500 via-yellow-400 via-green-500 to-purple-600 p-1.5 shadow-[0_4px_20px_rgba(236,72,153,0.35)]"
          id="intro-icon-deco"
        >
          <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
            <Heart className="h-10 w-10 text-pink-500 animate-pulse fill-pink-500" />
          </div>
        </motion.div>

        {/* Master Branding: THE BIG PRIDE PICNIC */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="text-slate-500 font-display text-xs md:text-sm font-black tracking-[0.3em] uppercase mb-1"
        >
          THE BIG PRIDE PICNIC
        </motion.h2>

        {/* Brand Display Title: "BINGGAY" as a segment */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="font-display text-6xl md:text-7xl font-black tracking-tighter mb-1"
          id="intro-brand-title"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 via-yellow-400 via-green-400 via-blue-400 via-indigo-400 to-purple-500 drop-shadow-[0_2px_15px_rgba(239,68,68,0.25)] animate-pulse">
            BINGGAY!
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-[10px] tracking-[0.3em] text-pink-600 font-black uppercase mb-6"
        >
          🏳️‍🌈 PICNIC SEGMENT SPECTACULAR 🏳️‍🌈
        </motion.p>

        {/* Dynamic Game Show Billboard Tagline - Light styled */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="bg-white/90 border-2 border-pink-200/80 px-8 py-3 rounded-full shadow-[0_8px_30px_rgba(236,72,153,0.15)] text-slate-800 font-display text-xs md:text-sm font-black tracking-[0.2em] uppercase flex items-center gap-2.5 mb-10"
          id="intro-subtitle-sign"
        >
          <Sparkles className="h-4 w-4 text-yellow-500 animate-spin" style={{ animationDuration: '3.5s' }} />
          <span>JOIN PRIDE BINGGAY NOW!</span>
          <Sparkles className="h-4 w-4 text-yellow-500 animate-spin" style={{ animationDuration: '3.5s' }} />
        </motion.div>

        {/* Rainbow color spectrum indicator dots */}
        <div className="flex items-center gap-3" id="intro-lights-row">
          {['bg-red-500', 'bg-orange-500', 'bg-yellow-400', 'bg-green-500', 'bg-blue-500', 'bg-purple-600'].map((colorClass, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.7, opacity: 0.3 }}
              animate={{ scale: [0.7, 1.3, 0.7], opacity: [0.3, 1, 0.3] }}
              transition={{
                repeat: Infinity,
                duration: 0.9,
                delay: i * 0.12,
              }}
              className={`h-2.5 w-2.5 rounded-full ${colorClass} shadow-[0_2px_8px_rgba(0,0,0,0.15)]`}
            />
          ))}
        </div>

        {/* Immediate entry hotkey */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          whileHover={{ opacity: 1, scale: 1.05 }}
          onClick={() => setShouldExit(true)}
          className="mt-12 text-[10px] tracking-widest font-bold uppercase text-slate-450 hover:text-slate-600 transition-all border-b border-dashed border-slate-300 pb-0.5 cursor-pointer"
          id="intro-skip-btn"
        >
          Skip Intro & Start
        </motion.button>

      </div>
    </motion.div>
  );
}
