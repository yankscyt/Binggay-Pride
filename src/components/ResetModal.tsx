import { motion } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';

interface ResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDarkMode?: boolean;
}

export default function ResetModal({ isOpen, onConfirm, onCancel, isDarkMode = false }: ResetModalProps) {
  // Listen to Escape key to close the modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        id="modal-backdrop"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className={`relative w-full max-w-md overflow-hidden rounded-3xl border transition-colors shadow-2xl
          ${isDarkMode ? 'border-slate-800 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}
        id="modal-card"
      >
        {/* Game Show Header Decorator */}
        <div className="h-2 bg-gradient-to-r from-pink-500 via-amber-500 to-pink-500" />

        {/* Close Button */}
        <button
          onClick={onCancel}
          className={`absolute top-4 right-4 rounded-full p-1 transition-colors cursor-pointer
            ${isDarkMode ? 'text-slate-550 hover:bg-slate-800 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-805'}`}
          aria-label="Close modal"
          id="modal-close-btn"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 text-center">
          {/* Neon-like Alert Icon Container */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-500 animate-pulse">
            <AlertTriangle className="h-8 w-8" />
          </div>

          <h3 className={`font-display text-2xl font-black tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Reset Current Board?
          </h3>
          <p className={`text-sm mb-6 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-550'}`}>
            This will permanently clear all called numbers and reset the tracker statistics. This action cannot be undone.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onCancel}
              className={`flex-1 rounded-2xl px-4 py-3 text-sm font-bold active:scale-95 transition-all outline-none cursor-pointer
                ${isDarkMode 
                  ? 'bg-slate-950 text-slate-400 hover:bg-slate-850 focus:ring-slate-800' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 focus:ring-slate-300'}`}
              id="modal-cancel-btn"
            >
              No, Keep Game
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-500 shadow-md hover:scale-[1.01] active:scale-95 transition-all outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
              id="modal-confirm-btn"
            >
              <Trash2 className="h-4 w-4" />
              <span>Yes, Reset Board</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
