import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './AudioEngine';
import { triggerHearts, triggerConfetti } from './ConfettiCanvas';
import { Heart, Gift, Sparkles, Smile, Sun } from 'lucide-react';

interface KindnessHeroProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
}

interface Child {
  id: number;
  emoji: string;
  name: string;
  isHappy: boolean;
  offsetY: number;
}

const CHILDREN: Child[] = [
  { id: 1, emoji: '👦', name: 'Raju', isHappy: false, offsetY: -5 },
  { id: 2, emoji: '👧', name: 'Anya', isHappy: false, offsetY: 5 },
  { id: 3, emoji: '🧒', name: 'Kabir', isHappy: false, offsetY: -10 },
  { id: 4, emoji: '👧', name: 'Sana', isHappy: false, offsetY: 0 },
  { id: 5, emoji: '👦', name: 'Dev', isHappy: false, offsetY: 8 },
];

export default function KindnessHero({ isSoundEnabled, onComplete }: KindnessHeroProps) {
  const [childrenState, setChildrenState] = useState<Child[]>(CHILDREN);
  const [fedCount, setFedCount] = useState<number>(0);
  const [animatingDonation, setAnimatingDonation] = useState<boolean>(false);
  const [floatingPackets, setFloatingPackets] = useState<{ id: number; left: number; delay: number }[]>([]);

  const handleDonate = () => {
    if (animatingDonation) return;
    setAnimatingDonation(true);
    
    if (isSoundEnabled) {
      playSound.sparkle();
    }
    
    // Create floating food packets
    const packets = Array.from({ length: 15 }).map((_, idx) => ({
      id: idx,
      left: 15 + Math.random() * 70, // percentage left
      delay: idx * 150 // staggered delay ms
    }));
    setFloatingPackets(packets);

    // Staggered happiness for the children
    childrenState.forEach((child, index) => {
      setTimeout(() => {
        setChildrenState((prev) =>
          prev.map((c) => (c.id === child.id ? { ...c, isHappy: true } : c))
        );
        setFedCount((c) => Math.min(20, c + 4)); // Total 20 children fed!
        if (isSoundEnabled) playSound.click();
        triggerHearts();
      }, 500 + index * 600);
    });

    // End donation animation
    setTimeout(() => {
      setAnimatingDonation(false);
      setFloatingPackets([]);
      triggerConfetti();
      if (isSoundEnabled) playSound.success();
    }, 4500);
  };

  const resetDonation = () => {
    setChildrenState(CHILDREN);
    setFedCount(0);
    setAnimatingDonation(false);
    setFloatingPackets([]);
  };

  return (
    <div className="w-full glass-card rounded-3xl p-6 flex flex-col items-center justify-between min-h-[550px] relative overflow-hidden text-center" id="kindness-hero">
      {/* Sparkles Background Decoration */}
      <div className="absolute top-4 left-4 text-amber-400">
        <Sun className="animate-spin" size={24} style={{ animationDuration: '15s' }} />
      </div>

      <div className="mb-4">
        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
          🌟 Kindness Hero
        </span>
        <h3 className="font-fredoka text-2xl text-amber-700 font-bold mt-2">
          Celebrating a Generous Heart
        </h3>
        <p className="text-xs text-amber-600 font-medium">
          You donated food to 20 children through an NGO! Tap below to start the donation circle of joy.
        </p>
      </div>

      {/* Animation Stage */}
      <div className="relative flex-1 w-full bg-gradient-to-b from-amber-50/40 to-orange-50/40 border border-orange-100/50 rounded-2xl p-4 flex flex-col justify-between my-4 min-h-[260px]">
        {/* NGO Delivery Truck or Distribution Center Banner */}
        <div className="flex justify-between items-center bg-white/80 p-2.5 rounded-xl border border-orange-100/50 shadow-xs z-10">
          <div className="flex items-center gap-2">
            <Gift className="text-orange-500 animate-bounce" size={20} />
            <div className="text-left">
              <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">NGO Food Drive</p>
              <p className="text-xs text-slate-700 font-bold">Hope & Happiness Feast</p>
            </div>
          </div>
          <div className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-fredoka font-bold">
            🍛 {fedCount} / 20 Kids
          </div>
        </div>

        {/* Floating food/heart packet animations */}
        <div className="absolute inset-x-0 bottom-32 top-16 pointer-events-none overflow-hidden">
          <AnimatePresence>
            {animatingDonation &&
              floatingPackets.map((packet) => (
                <motion.div
                  key={packet.id}
                  initial={{ y: 200, opacity: 0, scale: 0.5 }}
                  animate={{
                    y: -100,
                    opacity: [0, 1, 1, 0],
                    scale: [0.5, 1.2, 1, 0.8],
                  }}
                  transition={{
                    duration: 2.2,
                    delay: packet.delay / 1000,
                    ease: 'easeOut',
                  }}
                  className="absolute"
                  style={{ left: `${packet.left}%` }}
                >
                  <div className="text-2xl shadow-md p-1 bg-white rounded-full flex items-center justify-center">
                    {packet.id % 2 === 0 ? '🍛' : '❤️'}
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>

        {/* Cute Children Line-up */}
        <div className="flex justify-around items-end mb-4 relative z-10">
          {childrenState.map((child, idx) => (
            <motion.div
              key={child.id}
              style={{ y: child.offsetY }}
              className="flex flex-col items-center"
              animate={child.isHappy ? {
                y: [child.offsetY, child.offsetY - 15, child.offsetY],
                scale: [1, 1.15, 1],
              } : {}}
              transition={child.isHappy ? {
                repeat: Infinity,
                duration: 1.2,
                repeatType: 'reverse'
              } : {}}
            >
              {/* Message Box */}
              <AnimatePresence>
                {child.isHappy && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white px-2 py-0.5 rounded-md text-[9px] font-bold text-amber-600 shadow-xs border border-amber-100 mb-1 z-20"
                  >
                    Yummy! {idx % 2 === 0 ? '🍛❤️' : 'Thank you!'}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Avatar face */}
              <div className="text-4xl select-none filter drop-shadow-md relative">
                {child.emoji}
                {/* Waving hand indicator */}
                {child.isHappy && (
                  <motion.span
                    animate={{ rotate: [0, 20, -20, 20, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute -right-2 top-0 text-sm"
                  >
                    👋
                  </motion.span>
                )}
              </div>

              {/* Child Plate */}
              <div className="mt-1 flex flex-col items-center">
                <div className="w-8 h-1.5 bg-slate-300 rounded-full opacity-60" />
                <span className="text-[10px] text-slate-500 font-semibold">{child.name}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Donation Message Panel */}
      <div className="w-full space-y-4">
        {fedCount === 0 ? (
          <button
            onClick={handleDonate}
            disabled={animatingDonation}
            className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-full font-fredoka font-bold shadow-md hover:brightness-150 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            id="donate-button"
          >
            🍛 Share Food with 20 Kids! ❤️
          </button>
        ) : (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-orange-100/50"
          >
            <Smile className="text-amber-500 mx-auto animate-bounce mb-1" />
            <h4 className="font-fredoka text-base text-amber-700 font-bold">
              You are a hero, Sakha! 🏆
            </h4>
            <p className="text-xs text-amber-700 leading-relaxed font-medium mt-1">
              "Your kindness didn't just feed 20 children—it inspired countless hearts. I'm so proud of you." ❤️
            </p>
            <div className="flex gap-2 justify-center mt-3.5">
              <button
                onClick={resetDonation}
                className="px-4 py-2 bg-white text-amber-600 rounded-full font-fredoka font-medium text-xs border border-amber-200 cursor-pointer"
                id="reset-donation"
              >
                Replay Animation 🔄
              </button>
              <button
                onClick={onComplete}
                className="px-5 py-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-medium text-xs shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                id="kindness-complete"
              >
                Next Surprise ➜
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
