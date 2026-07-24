import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './AudioEngine';
import { Mail, Heart, Sparkles } from 'lucide-react';

interface BirthdayLetterProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
}

const LETTER_SENTENCES = [
  "Dearest Sakha, ✨",
  "Happy 24 July! Happy Birthday to the kindest and most amazing soul in my world. 🌸",
  "Today isn't just about celebrating your age... it's about celebrating your wonderful presence, your pure heart, and the magic you bring into everyone's lives.",
  "Your beautiful act of feeding 20 children is a living proof of your golden heart. You inspire me every single day with your patience, humor, and endless support.",
  "Thank you for existing. Thank you for being my safe space, my comfort, my family, and the brightest chapter of my life.",
  "I hope this little digital celebration makes you smile as big as you make me smile. You deserve endless happiness, love, and all your big dreams to come true.",
  "You'll always be my absolute favorite Sakha, today and forever. Happy Birthday! 🎂❤️",
  "With all my love, warmth, and a million virtual hugs, 🤗",
  "— Your Favorite Person"
];

export default function BirthdayLetter({ isSoundEnabled, onComplete }: BirthdayLetterProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number>(0);
  const [displayedText, setDisplayedText] = useState<string[]>([]);
  const [isTypingComplete, setIsTypingComplete] = useState<boolean>(false);

  // Typewriter effect for sentences
  useEffect(() => {
    if (!isOpen) return;
    if (activeSentenceIndex >= LETTER_SENTENCES.length) {
      setIsTypingComplete(true);
      return;
    }

    const currentSentence = LETTER_SENTENCES[activeSentenceIndex];
    let charIndex = 0;
    let currentText = '';

    // Append a new empty slot for current sentence
    setDisplayedText((prev) => [...prev, '']);

    const timer = setInterval(() => {
      if (charIndex < currentSentence.length) {
        currentText += currentSentence[charIndex];
        setDisplayedText((prev) => {
          const next = [...prev];
          next[activeSentenceIndex] = currentText;
          return next;
        });
        charIndex++;
        // Play subtle pencil sound
        if (isSoundEnabled && charIndex % 4 === 0) {
          playSound.sparkle();
        }
      } else {
        clearInterval(timer);
        // Move to next sentence after a brief delay
        setTimeout(() => {
          setActiveSentenceIndex((prev) => prev + 1);
        }, 800);
      }
    }, 45); // Speed of typing

    return () => clearInterval(timer);
  }, [isOpen, activeSentenceIndex, isSoundEnabled]);

  const handleOpenEnvelope = () => {
    playSound.success();
    setIsOpen(true);
  };

  return (
    <div className="w-full min-h-[550px] flex flex-col items-center justify-center relative overflow-hidden" id="birthday-letter-envelope">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          // Sealed Envelope
          <motion.div
            key="envelope"
            exit={{ opacity: 0, scale: 0.8, y: -50 }}
            className="flex flex-col items-center justify-center text-center p-4 cursor-pointer"
            onClick={handleOpenEnvelope}
          >
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
                💌 A Secret Letter
              </span>
              <h3 className="font-fredoka text-2xl text-pink-600 font-bold mt-2">
                Letter For You
              </h3>
              <p className="text-xs text-pink-500 font-medium">
                Tap the glowing heart seal to open the letter!
              </p>
            </div>

            {/* Realistic SVG Envelope */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-72 h-48 bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl shadow-xl flex items-center justify-center border-2 border-white/60 overflow-hidden"
            >
              {/* Envelope Flap Lines */}
              <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                {/* Left diagonal flap */}
                <line x1="0" y1="192" x2="144" y2="105" stroke="#fbcfe8" strokeWidth="2" />
                {/* Right diagonal flap */}
                <line x1="288" y1="192" x2="144" y2="105" stroke="#fbcfe8" strokeWidth="2" />
                {/* Top triangular flap shadow */}
                <polygon points="0,0 288,0 144,100" fill="rgba(255,255,255,0.4)" stroke="#fbcfe8" strokeWidth="2" />
              </svg>

              {/* Glowing Heart Seal */}
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute z-10 w-14 h-14 bg-pink-500 rounded-full flex items-center justify-center shadow-lg border border-white/40 cursor-pointer"
              >
                <Heart size={24} className="text-white fill-white animate-pulse" />
              </motion.div>

              <Mail size={40} className="text-pink-300/30 absolute bottom-4 right-4" />
            </motion.div>

            <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest mt-6 animate-pulse">
              Click to Break Seal 🌸
            </p>
          </motion.div>
        ) : (
          // Opened Letter Container
          <motion.div
            key="letter"
            initial={{ opacity: 0, scale: 0.9, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[340px] bg-amber-50/95 rounded-3xl p-6 shadow-xl border border-amber-100/60 relative min-h-[500px] flex flex-col justify-between"
          >
            {/* Stamp decoration */}
            <div className="absolute top-4 right-4 w-10 h-12 bg-white/80 border-2 border-dashed border-pink-200 rounded-md flex items-center justify-center rotate-6 select-none shadow-xs">
              <span className="text-xl">🌸</span>
            </div>

            {/* Sparkle decorative */}
            <div className="absolute top-4 left-4 text-amber-400">
              <Sparkles className="animate-spin" size={14} style={{ animationDuration: '4s' }} />
            </div>

            {/* Handwritten Text Block */}
            <div className="flex-1 font-caveat text-[17px] leading-relaxed text-slate-800 font-semibold p-1 overflow-y-auto max-h-[400px]">
              {displayedText.map((sentence, idx) => {
                const isSignatureOrGreeting = idx === 0 || idx === LETTER_SENTENCES.length - 2 || idx === LETTER_SENTENCES.length - 1;
                return (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`mb-3.5 ${
                      isSignatureOrGreeting
                        ? 'text-pink-600 font-bold text-[18px]'
                        : 'text-slate-800'
                    } ${idx === LETTER_SENTENCES.length - 1 ? 'text-right' : ''}`}
                  >
                    {sentence}
                  </motion.p>
                );
              })}
            </div>

            {/* Next surprise button once writing is completed */}
            <div className="mt-4 pt-2 border-t border-amber-200/50 text-center">
              {isTypingComplete ? (
                <button
                  onClick={onComplete}
                  className="px-6 py-2 bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-fredoka font-medium shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer text-sm"
                  id="letter-next-button"
                >
                  Next Surprise ➜
                </button>
              ) : (
                <div className="text-xs text-amber-600/80 font-fredoka font-medium animate-pulse flex items-center justify-center gap-1.5">
                  <span className="w-2 h-2 bg-pink-400 rounded-full animate-ping" />
                  Sakha is reading...
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
