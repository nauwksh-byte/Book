import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { playSound, startHappyBirthday, stopHappyBirthday } from './AudioEngine';
import { triggerConfetti, triggerFireworks, triggerHearts } from './ConfettiCanvas';
import { Sparkles, Trophy, Award, Heart, Volume2, VolumeX, RefreshCw } from 'lucide-react';

interface GrandFinaleProps {
  isSoundEnabled: boolean;
  toggleSound: () => void;
  onRestart: () => void;
}

export default function GrandFinale({ isSoundEnabled, toggleSound, onRestart }: GrandFinaleProps) {
  const [continuousLoop, setContinuousLoop] = useState<boolean>(true);

  // Play music on load and trigger continuous festive particles
  useEffect(() => {
    if (isSoundEnabled) {
      startHappyBirthday();
    }
    
    // Initial blast
    triggerConfetti();
    triggerFireworks();
    triggerHearts();

    // Constant particle generators
    const confettiTimer = setInterval(() => {
      triggerConfetti();
    }, 3500);

    const fireworksTimer = setInterval(() => {
      triggerFireworks();
    }, 2000);

    const heartsTimer = setInterval(() => {
      triggerHearts();
    }, 4000);

    return () => {
      clearInterval(confettiTimer);
      clearInterval(fireworksTimer);
      clearInterval(heartsTimer);
      stopHappyBirthday();
    };
  }, [isSoundEnabled]);

  const handleRestart = () => {
    stopHappyBirthday();
    onRestart();
  };

  return (
    <div className="w-full glass-card rounded-3xl p-8 flex flex-col items-center justify-between min-h-[580px] md:min-h-[620px] text-center relative overflow-hidden" id="grand-finale-celebration">
      {/* Sparkles / Sound Control */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <button
          onClick={toggleSound}
          className="p-2.5 rounded-full bg-pink-100/70 text-pink-600 hover:bg-pink-200 transition-colors cursor-pointer"
          id="finale-sound-toggle"
        >
          {isSoundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          onClick={handleRestart}
          className="p-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          id="finale-restart"
          title="Restart Celebration"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="mb-4">
        <span className="px-3 py-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-full font-fredoka text-xs font-bold uppercase tracking-widest animate-pulse shadow-xs">
          🏆 GRAND FINALE
        </span>
        <h3 className="font-fredoka text-2xl text-amber-600 font-extrabold mt-3 animate-bounce">
          The Celebration Completed!
        </h3>
        <p className="text-xs text-amber-500 font-semibold">
          You have unlocked every single birthday surprise for Sakha!
        </p>
      </div>

      {/* Golden Trophy Arena */}
      <div className="flex-1 w-full flex flex-col items-center justify-center min-h-[220px] relative z-10">
        {/* Halo Glow */}
        <div className="absolute w-44 h-44 bg-yellow-200/40 rounded-full filter blur-2xl animate-pulse" />

        <motion.div
          animate={{
            y: [0, -12, 0],
            rotateY: [0, 360],
          }}
          transition={{
            y: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
            rotateY: { repeat: Infinity, duration: 15, ease: 'linear' },
          }}
          className="relative cursor-pointer select-none"
          onClick={() => {
            playSound.success();
            triggerFireworks();
          }}
        >
          <Trophy size={88} className="text-amber-500 fill-amber-400 drop-shadow-[0_10px_20px_rgba(245,158,11,0.5)]" />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute top-0 right-0 text-amber-300"
          >
            <Sparkles size={24} />
          </motion.div>
        </motion.div>

        {/* Trophy Title */}
        <div className="mt-4 bg-gradient-to-r from-amber-400 to-yellow-500 text-white px-5 py-2 rounded-full shadow-md font-fredoka font-extrabold text-sm border border-white/40 tracking-wider">
          🏆 World's Best Sakha 🏆
        </div>
      </div>

      {/* Wholesome Blessing Card */}
      <div className="w-full space-y-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-5 bg-gradient-to-br from-amber-50/90 to-yellow-50/90 border border-yellow-200/50 rounded-2xl shadow-lg relative overflow-hidden"
        >
          <div className="absolute -bottom-4 -right-4 text-amber-200 opacity-30 text-6xl">🎂</div>
          <Heart className="text-rose-500 fill-rose-300 mx-auto mb-2 animate-pulse" size={24} />
          <p className="font-fredoka text-sm text-slate-700 leading-relaxed font-bold">
            "May your smile never fade, your dreams always come true, and your heart always stay as kind as it is today. Happy Birthday, My Sakha! ❤️🎂"
          </p>
        </motion.div>

        {/* Option to view details or just watch the fireworks loop */}
        <div className="text-center">
          <p className="text-[10px] text-amber-500/80 font-bold tracking-wider uppercase animate-pulse">
            ✨ Infinite Fireworks & Confetti rain active ✨
          </p>
          <button
            onClick={handleRestart}
            className="mt-3 text-xs font-bold font-fredoka text-pink-500 hover:text-pink-600 underline underline-offset-4 cursor-pointer"
            id="start-over-link"
          >
            🔄 Restart Birthday Journey From Page 1
          </button>
        </div>
      </div>
    </div>
  );
}
