import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './AudioEngine';
import { triggerConfetti, triggerFireworks, triggerHearts } from './ConfettiCanvas';
import { Sparkles, Gift, Heart } from 'lucide-react';

interface SecretSurpriseProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
}

export default function SecretSurprise({ isSoundEnabled, onComplete }: SecretSurpriseProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleOpenGift = () => {
    if (isOpen) return;
    setIsOpen(true);
    
    // Play SFX
    if (isSoundEnabled) {
      playSound.success();
    }
    
    // Launch massive canvas effects!
    triggerConfetti();
    triggerFireworks();
    triggerHearts();
    
    // Staggered effects for more joy
    setTimeout(() => { triggerFireworks(); }, 600);
    setTimeout(() => { triggerHearts(); }, 1200);
    setTimeout(() => { triggerConfetti(); }, 1800);
  };

  return (
    <div className="w-full glass-card rounded-3xl p-6 flex flex-col items-center justify-between min-h-[500px] text-center relative overflow-hidden" id="secret-gift-box">
      {/* Decorative sparks */}
      <div className="absolute top-4 right-4 text-pink-400">
        <Sparkles className="animate-spin" size={24} style={{ animationDuration: '6s' }} />
      </div>

      <div className="mb-4 z-10">
        <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
          🎁 Secret Surprise
        </span>
        <h3 className="font-fredoka text-2xl text-pink-600 font-bold mt-2">
          A Special Delivery Just For You
        </h3>
        <p className="text-xs text-pink-500 font-medium">
          There is one final glowing box waiting for you. Tap to unlock its contents!
        </p>
      </div>

      {/* Main Gift Opening Stage */}
      <div className="flex-1 w-full flex items-center justify-center min-h-[220px] relative z-10">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            // Closed glowing present box
            <motion.div
              key="closed-gift"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{
                scale: [1, 1.08, 1],
                y: [0, -10, 0],
                opacity: 1
              }}
              exit={{ scale: 0.7, opacity: 0, rotate: [0, 10, -10] }}
              transition={{
                y: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
                scale: { repeat: Infinity, duration: 2, ease: 'easeInOut' }
              }}
              onClick={handleOpenGift}
              className="cursor-pointer flex flex-col items-center group relative"
            >
              {/* Glowing halo behind gift */}
              <div className="absolute -inset-4 bg-pink-200/50 rounded-full blur-xl group-hover:bg-pink-300/60 transition-all animate-pulse" />

              {/* Present Box (Styled purely in Vector SVG!) */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* Ribbon Bow */}
                <div className="absolute top-1 w-14 h-8 flex justify-between z-20">
                  <div className="w-6 h-6 border-4 border-amber-400 bg-amber-200 rounded-full rotate-[-30deg]" />
                  <div className="w-6 h-6 border-4 border-amber-400 bg-amber-200 rounded-full rotate-[30deg]" />
                </div>
                
                {/* Gift Lid */}
                <div className="absolute top-7 w-32 h-8 bg-gradient-to-r from-pink-400 to-rose-400 rounded-lg border-2 border-pink-200 shadow-md z-10 flex items-center justify-center">
                  <div className="w-6 h-full bg-amber-400" /> {/* Horizontal ribbon band */}
                </div>

                {/* Gift Base */}
                <div className="absolute top-14 w-28 h-24 bg-gradient-to-b from-pink-300 to-rose-400 rounded-b-xl border-x border-b border-pink-200 shadow-lg flex items-center justify-center">
                  <div className="w-6 h-full bg-amber-400 flex flex-col justify-end">
                    <div className="w-full h-4 bg-amber-500" />
                  </div>
                </div>
              </div>

              <span className="text-[10px] text-pink-500 font-extrabold uppercase tracking-widest mt-4 animate-pulse">
                Click to Open Gift Box ✨
              </span>
            </motion.div>
          ) : (
            // Opened Gift Message Panel
            <motion.div
              key="opened-gift"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-6 bg-gradient-to-r from-pink-50/90 to-rose-50/90 border border-pink-100 rounded-3xl shadow-xl max-w-[320px] relative overflow-hidden"
            >
              {/* Floating Hearts background decor */}
              <div className="absolute -bottom-6 -left-6 text-pink-200 opacity-40 text-7xl select-none">❤️</div>
              <div className="absolute -top-6 -right-6 text-pink-200 opacity-40 text-7xl select-none">❤️</div>

              <Heart className="text-pink-500 fill-pink-400 mx-auto animate-bounce mb-3" size={32} />
              
              <h4 className="font-fredoka text-lg text-rose-600 font-bold">A Message From My Heart</h4>
              <p className="font-caveat text-[20px] leading-snug font-bold text-pink-700 my-4 text-shadow-sm">
                "Thank you for being my comfort, my family, and one of the most beautiful parts of my life. Happy Birthday, Sakha. ❤️"
              </p>
              
              <button
                onClick={onComplete}
                className="px-6 py-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-semibold shadow-md hover:brightness-105 active:scale-95 transition-all text-xs cursor-pointer"
                id="gift-complete-next"
              >
                Go to the Grand Finale! ➜
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Box footer */}
      <div className="text-center">
        <p className="text-xs text-pink-400/80 font-medium">
          🌸 Every celebration is built with love, but you make it truly beautiful.
        </p>
      </div>
    </div>
  );
}
