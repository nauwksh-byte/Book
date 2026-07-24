import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './AudioEngine';
import { triggerConfetti } from './ConfettiCanvas';
import { Balloon } from '../types';
import { Volume2, VolumeX, Heart, Star, Sparkles, Smile } from 'lucide-react';

const COMPLIMENTS = [
  { type: 'compliment', icon: Heart, text: "You have the kindest, most beautiful soul! ❤️" },
  { type: 'wish', icon: Sparkles, text: "May your coming year be loaded with happiness! 🌟" },
  { type: 'funny', icon: Smile, text: "I'm pretty sure you are a magician because you make everything brighter! 🪄" },
  { type: 'surprise', icon: Star, text: "Hidden Reward: Unlimited warm virtual hugs forever! 🤗" },
  { type: 'compliment', icon: Heart, text: "Your smile is literally the best thing in the world! ✨" },
  { type: 'funny', icon: Smile, text: "If we were in a zombie apocalypse, I'd save you first! 😂" },
  { type: 'wish', icon: Sparkles, text: "Wishing you countless beautiful moments on July 24! 🎂" },
  { type: 'surprise', icon: Star, text: "Surprise: You are officially my absolute favorite human! 🎁" }
];

const BALLOON_COLORS = [
  'bg-pink-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(244,143,177,0.4)]',
  'bg-sky-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(129,212,250,0.4)]',
  'bg-purple-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(179,136,254,0.4)]',
  'bg-emerald-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(167,243,208,0.4)]',
  'bg-amber-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(253,230,138,0.4)]',
  'bg-rose-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(251,113,133,0.4)]',
  'bg-indigo-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(129,140,248,0.4)]',
  'bg-orange-400 shadow-[inset_-6px_-6px_12px_rgba(0,0,0,0.15),_0_8px_16px_rgba(251,146,60,0.4)]'
];

interface BalloonPopGameProps {
  onComplete: () => void;
  isSoundEnabled: boolean;
  toggleSound: () => void;
}

export default function BalloonPopGame({ onComplete, isSoundEnabled, toggleSound }: BalloonPopGameProps) {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [poppedCount, setPoppedCount] = useState<number>(0);
  const [activeMessage, setActiveMessage] = useState<{ text: string; icon: any } | null>(null);

  // Initialize Balloons
  useEffect(() => {
    const list: Balloon[] = COMPLIMENTS.map((item, idx) => {
      return {
        id: idx,
        color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
        x: 10 + idx * 11, // space them nicely out
        y: 100, // percentage from top
        speed: 0.6 + Math.random() * 0.8,
        size: 70 + Math.random() * 30, // pixel width
        popped: false,
        message: item.text
      };
    });
    setBalloons(list);
  }, []);

  // Float balloons upwards
  useEffect(() => {
    const interval = setInterval(() => {
      setBalloons((prev) =>
        prev.map((b) => {
          if (b.popped) return b;
          let nextY = b.y - b.speed;
          // Loop around to bottom if it floats out of screen
          if (nextY < -15) {
            nextY = 110;
          }
          return { ...b, y: nextY };
        })
      );
    }, 30);

    return () => clearInterval(interval);
  }, []);

  const handlePop = (id: number, message: string, colorIndex: number) => {
    if (isSoundEnabled) playSound.pop();
    
    // Find icon
    const compItem = COMPLIMENTS[id];
    
    setBalloons((prev) =>
      prev.map((b) => (b.id === id ? { ...b, popped: true } : b))
    );
    
    setPoppedCount((prev) => {
      const next = prev + 1;
      if (next === COMPLIMENTS.length) {
        triggerConfetti();
        if (isSoundEnabled) playSound.success();
      }
      return next;
    });

    setActiveMessage({
      text: message,
      icon: compItem.icon
    });
  };

  return (
    <div className="relative w-full h-[550px] md:h-[600px] glass-card rounded-3xl p-6 overflow-hidden flex flex-col justify-between" id="balloon-pop-game">
      {/* Game Header */}
      <div className="flex justify-between items-center z-10">
        <div>
          <h3 className="font-fredoka text-2xl text-pink-600 font-bold flex items-center gap-1">
            🎈 Pop the Balloons!
          </h3>
          <p className="text-xs text-pink-500 font-medium">
            Pop every single balloon to find sweet hidden surprises. ({poppedCount}/{COMPLIMENTS.length})
          </p>
        </div>

        <button
          onClick={toggleSound}
          className="p-2.5 rounded-full bg-pink-100/70 text-pink-600 hover:bg-pink-200 transition-colors cursor-pointer"
          id="sound-toggle-balloon"
        >
          {isSoundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {/* Floating Canvas Area */}
      <div className="relative flex-1 w-full overflow-hidden my-4 bg-sky-50/40 rounded-2xl border border-sky-100/50">
        {poppedCount === COMPLIMENTS.length && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-emerald-50/70 backdrop-blur-xs z-20">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-3"
            >
              <Star size={32} className="fill-emerald-300" />
            </motion.div>
            <h4 className="font-fredoka text-xl text-emerald-700 font-bold">Excellent Job!</h4>
            <p className="text-sm text-emerald-600 mt-1 max-w-[280px]">
              You popped all the balloons and collected every sweet message!
            </p>
            <button
              onClick={onComplete}
              className="mt-4 px-6 py-2.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-medium shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer text-sm"
              id="unlock-next-button"
            >
              Unlock Next Section ➜
            </button>
          </div>
        )}

        {/* Floating Balloons */}
        {balloons.map((b, idx) => (
          <AnimatePresence key={b.id}>
            {!b.popped && (
              <motion.div
                className="absolute cursor-pointer select-none"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  width: `${b.size}px`,
                  height: `${b.size * 1.25}px`,
                }}
                whileHover={{ scale: 1.1 }}
                onClick={() => handlePop(b.id, b.message, idx)}
              >
                {/* Balloon Body */}
                <div className={`w-full h-full rounded-t-full rounded-b-[70%] relative ${b.color}`}>
                  {/* Highlight */}
                  <div className="absolute top-[12%] left-[15%] w-[25%] h-[15%] bg-white/40 rounded-full rotate-[-30deg]" />
                  
                  {/* Balloon Knot */}
                  <div className="absolute bottom-[-6%] left-[50%] translate-x-[-50%] w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-inherit" />
                  
                  {/* String */}
                  <svg className="absolute bottom-[-60px] left-[50%] translate-x-[-50%] w-4 h-[60px] overflow-visible">
                    <path
                      d="M 8 0 Q 14 15 8 30 T 8 60"
                      fill="none"
                      stroke="rgba(0,0,0,0.15)"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        ))}

        {/* Particle/Shatter effect popup upon pop */}
        <AnimatePresence>
          {activeMessage && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute bottom-4 left-4 right-4 bg-white/95 border border-pink-100 p-4 rounded-2xl shadow-lg z-10 flex items-center gap-3"
            >
              <div className="p-2 bg-pink-100 rounded-xl text-pink-500">
                <activeMessage.icon size={24} className="animate-pulse" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-pink-400 font-bold tracking-wider uppercase">Balloon Revealed!</p>
                <p className="text-sm font-medium text-pink-700 leading-tight">{activeMessage.text}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer hint */}
      <div className="text-center">
        <p className="text-xs text-pink-400/80 font-medium">
          💡 Swipe, drag, or tap on balloons to pop them and find compliments!
        </p>
      </div>
    </div>
  );
}
