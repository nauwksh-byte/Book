import { useState } from 'react';
import { motion } from 'motion/react';
import { playSound } from './AudioEngine';
import { FlipCardData } from '../types';
import { Sparkles, Heart } from 'lucide-react';

const TRAITS: FlipCardData[] = [
  {
    title: '✨ Kind',
    emoji: '🌸',
    description: 'You speak with gentleness and always think of others. Your generous food donation is living proof!'
  },
  {
    title: '✨ Caring',
    emoji: '🧸',
    description: 'You check up on people, remember tiny details, and make sure everyone feels safe and cozy.'
  },
  {
    title: '✨ Patient',
    emoji: '⏳',
    description: 'Even when things get messy, you stay calm and listen. You have an ocean of understanding.'
  },
  {
    title: '✨ Protective',
    emoji: '🛡️',
    description: 'Like a true guardian, you look out for your loved ones. You are a absolute safe haven.'
  },
  {
    title: '✨ Funny',
    emoji: '😂',
    description: 'Your jokes and sudden giggles can cure any bad day. You make the world 10x funnier!'
  },
  {
    title: '✨ Supportive',
    emoji: '🤝',
    description: 'You hold hands, encourage dreams, and stand beside me like a solid pillar of strength.'
  },
  {
    title: '✨ Genuine',
    emoji: '💎',
    description: 'No filters, no pretenses. Just a pure, authentic heart of gold. You are as real as it gets.'
  },
  {
    title: '✨ My Favorite Sakha',
    emoji: '👑',
    description: 'The absolute best friend and comfort in the universe. I am incredibly lucky to have you in my life!'
  }
];

const GRADIENTS = [
  'from-pink-100 to-rose-200 text-rose-800',
  'from-sky-100 to-blue-200 text-blue-800',
  'from-purple-100 to-fuchsia-200 text-fuchsia-800',
  'from-teal-100 to-emerald-200 text-emerald-800',
  'from-amber-100 to-yellow-200 text-yellow-800',
  'from-orange-100 to-rose-200 text-orange-800',
  'from-pink-100 to-violet-200 text-violet-800',
  'from-indigo-100 to-purple-200 text-indigo-800'
];

interface FlipCardsProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
}

export default function FlipCards({ isSoundEnabled, onComplete }: FlipCardsProps) {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [flippedCount, setFlippedCount] = useState<number>(0);

  const toggleFlip = (idx: number) => {
    if (isSoundEnabled) playSound.click();
    setFlipped((prev) => {
      const next = { ...prev };
      const wasFlipped = !!next[idx];
      next[idx] = !wasFlipped;
      
      // Keep track of how many cards have been flipped/revealed
      if (!wasFlipped) {
        setFlippedCount((c) => Math.min(TRAITS.length, c + 1));
      }
      return next;
    });
  };

  return (
    <div className="w-full h-full glass-card rounded-3xl p-6 flex flex-col justify-between" id="special-traits">
      <div className="text-center mb-6">
        <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
          💝 why you are so special
        </span>
        <h3 className="font-fredoka text-2xl text-pink-600 font-bold mt-2">
          Your Beautiful Qualities
        </h3>
        <p className="text-xs text-pink-500 font-medium mt-1">
          Tap each card below to flip it and read why you mean so much! ({flippedCount}/{TRAITS.length} read)
        </p>
      </div>

      {/* Grid of 3D Flip Cards */}
      <div className="grid grid-cols-2 gap-4 my-2 overflow-y-auto max-h-[350px] p-2">
        {TRAITS.map((trait, idx) => {
          const isFlipped = !!flipped[idx];
          return (
            <div
              key={idx}
              className="w-full h-36 relative perspective cursor-pointer"
              onClick={() => toggleFlip(idx)}
            >
              <motion.div
                className="w-full h-full relative transition-all duration-500 preserve-3d"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Front Side */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-2xl p-4 bg-gradient-to-br ${GRADIENTS[idx % GRADIENTS.length]} flex flex-col items-center justify-center text-center shadow-xs border border-white/40`}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <span className="text-3xl filter drop-shadow-sm mb-1">{trait.emoji}</span>
                  <h4 className="font-fredoka text-sm font-bold tracking-tight">{trait.title}</h4>
                  <p className="text-[9px] opacity-75 mt-1 font-semibold uppercase tracking-wider">Tap to Flip 🔄</p>
                </div>

                {/* Back Side */}
                <div
                  className="absolute inset-0 backface-hidden rounded-2xl p-3 bg-white border-2 border-pink-150 flex flex-col items-center justify-center text-center shadow-md rotate-y-180"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                >
                  <Heart size={12} className="text-pink-400 fill-pink-300 mb-1" />
                  <p className="font-caveat text-[14px] leading-snug font-bold text-pink-700">
                    {trait.description}
                  </p>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Next Step */}
      <div className="mt-6 flex flex-col items-center">
        {flippedCount >= 4 ? (
          <button
            onClick={onComplete}
            className="px-6 py-2.5 bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-fredoka font-semibold shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer text-sm"
            id="special-traits-complete"
          >
            Next Surprise ➜
          </button>
        ) : (
          <p className="text-xs text-pink-400/80 font-medium">
            💡 Flip at least 4 cards to unlock the next chapter!
          </p>
        )}
      </div>
    </div>
  );
}
