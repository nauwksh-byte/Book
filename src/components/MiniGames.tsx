import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from './AudioEngine';
import { triggerConfetti, triggerFireworks } from './ConfettiCanvas';
import { ActivityStatus, QuizQuestion } from '../types';
import {
  Sparkles,
  Award,
  HelpCircle,
  Dribbble,
  Gamepad2,
  Gift,
  Target,
  Smile,
  CheckCircle,
  Flame,
  Volume2,
  RotateCcw
} from 'lucide-react';

interface MiniGamesProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
  completedActivities: ActivityStatus;
  setCompletedActivities: React.Dispatch<React.SetStateAction<ActivityStatus>>;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: "What zodiac sign is born on July 24th? ♌",
    options: ["Cancer 🦀", "Leo 🦁", "Virgo ♍", "Gemini ♊"],
    correctIndex: 1,
    fact: "July 24th falls under Leo! Leos are known to be warm, generous, protective, and extremely loyal friends."
  },
  {
    question: "Which of these is Sakha's absolute super power? 🦸‍♀️",
    options: ["Infinite patience ⏳", "Curing bad moods with a laugh 😂", "Eating entire cakes in one go 🍰", "All of the above! ✨"],
    correctIndex: 3,
    fact: "Absolutely all of the above! Sakha is a multi-talented superhero."
  },
  {
    question: "If you want to make Sakha smile instantly, what should you do? 🥰",
    options: ["Tell them how much they exist in your thoughts", "Bring them some delicious treats", "Give them a cozy warm hug", "Any of these beautiful gestures! ❤️"],
    correctIndex: 3,
    fact: "Indeed! Every little act of warmth and kindness fills Sakha's heart with joy."
  }
];

const WHEEL_SECTORS = [
  "Big Warm Hug 🤗",
  "Infinite Coffee ☕",
  "Eternal Luck 🍀",
  "Yummy Dessert 🍰",
  "Double Happiness ✨",
  "Wish Granted! 💫",
  "Cozy Blanket 🧸",
  "Pizza Coupon 🍕"
];

const SECTOR_COLORS = [
  '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7',
  '#C7CEEA', '#FFC6FF', '#BDB2FF', '#9BF6FF'
];

export default function MiniGames({
  isSoundEnabled,
  onComplete,
  completedActivities,
  setCompletedActivities
}: MiniGamesProps) {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  // 1. Wheel State
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [wheelResult, setWheelResult] = useState<string | null>(null);

  // 2. Puzzle (Memory Match) State
  const [cards, setCards] = useState<{ id: number; emoji: string; matched: boolean; flipped: boolean }[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [puzzleWon, setPuzzleWon] = useState<boolean>(false);

  // 3. Quiz State
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFact, setShowFact] = useState<boolean>(false);
  const [quizWon, setQuizWon] = useState<boolean>(false);

  // 4. Emoji Catch State
  const [basketX, setBasketX] = useState<number>(50); // percentage 0-100
  const [fallingItems, setFallingItems] = useState<{ id: number; x: number; y: number; emoji: string; speed: number }[]>([]);
  const [catchScore, setCatchScore] = useState<number>(0);
  const [catchGameActive, setCatchGameActive] = useState<boolean>(false);

  // 5. Gift Hunt State
  const [foundGifts, setFoundGifts] = useState<Record<number, boolean>>({});

  // 6. Challenges State
  const [challenges, setChallenges] = useState<string[]>([
    "Smile wide for 10 seconds! 😁",
    "Do a funny 3-second victory dance! 💃",
    "Tell yourself: 'I am loved and highly treasured!' 🌸",
    "Drink a refreshing glass of water to stay energetic! 💧"
  ]);
  const [completedChallenges, setCompletedChallenges] = useState<Record<number, boolean>>({});

  // Trigger mark complete
  const markActivityComplete = (key: keyof ActivityStatus) => {
    setCompletedActivities((prev) => {
      const next = { ...prev, [key]: true };
      return next;
    });
  };

  // ----------------------------------------------------
  // SPIN THE WHEEL LOGIC
  // ----------------------------------------------------
  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWheelResult(null);
    if (isSoundEnabled) playSound.click();

    // Random rotation (multiple full spins + segment)
    const extraDegrees = Math.floor(Math.random() * 360);
    const newRotation = wheelRotation + 1440 + extraDegrees;
    setWheelRotation(newRotation);

    // Audio ticking effect
    let tickCount = 0;
    const tickInterval = setInterval(() => {
      if (isSoundEnabled && tickCount < 15) {
        playSound.sparkle();
        tickCount++;
      } else {
        clearInterval(tickInterval);
      }
    }, 150);

    setTimeout(() => {
      setIsSpinning(false);
      clearInterval(tickInterval);
      
      // Calculate sector landed on
      // The wheel starts at 0, rotates clockwise. The pointer is at the top (90 degrees / or index calculations).
      const finalAngle = (360 - (newRotation % 360)) % 360;
      const sectorWidth = 360 / WHEEL_SECTORS.length;
      const index = Math.floor(finalAngle / sectorWidth);
      const reward = WHEEL_SECTORS[index];
      
      setWheelResult(reward);
      markActivityComplete('wheel');
      triggerConfetti();
      if (isSoundEnabled) playSound.success();
    }, 3000);
  };

  // ----------------------------------------------------
  // MEMORY MATCH PUZZLE LOGIC
  // ----------------------------------------------------
  const initPuzzle = () => {
    const emojis = ['🎂', '🎈', '🎁', '🧸', '🌸', '🍬'];
    // Double them
    const doubleEmojis = [...emojis, ...emojis];
    // Shuffle them
    const shuffled = doubleEmojis
      .map((emoji, idx) => ({ id: idx, emoji, matched: false, flipped: false }))
      .sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setSelectedCards([]);
    setPuzzleWon(false);
  };

  const handleCardClick = (id: number) => {
    const card = cards.find(c => c.id === id);
    if (!card || card.matched || card.flipped || selectedCards.length >= 2) return;

    if (isSoundEnabled) playSound.click();

    // Flip card
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)));
    const nextSelected = [...selectedCards, id];
    setSelectedCards(nextSelected);

    if (nextSelected.length === 2) {
      const firstCard = cards.find(c => c.id === nextSelected[0]);
      const secondCard = cards.find(c => c.id === nextSelected[1]);

      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        // MATCHED
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, matched: true }
                : c
            )
          );
          setSelectedCards([]);
        }, 500);
      } else {
        // NOT MATCHED
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === nextSelected[0] || c.id === nextSelected[1]
                ? { ...c, flipped: false }
                : c
            )
          );
          setSelectedCards([]);
        }, 1000);
      }
    }
  };

  // Check if puzzle is completed
  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched) && !puzzleWon) {
      setPuzzleWon(true);
      markActivityComplete('puzzle');
      triggerConfetti();
      if (isSoundEnabled) playSound.success();
    }
  }, [cards, puzzleWon, isSoundEnabled]);

  useEffect(() => {
    if (activeGame === 'puzzle') {
      initPuzzle();
    }
  }, [activeGame]);

  // ----------------------------------------------------
  // QUIZ LOGIC
  // ----------------------------------------------------
  const handleAnswerSelect = (optIdx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(optIdx);
    setShowFact(true);
    
    const isCorrect = optIdx === QUIZ_QUESTIONS[quizIdx].correctIndex;
    if (isCorrect) {
      setQuizScore((s) => s + 1);
      if (isSoundEnabled) playSound.success();
      triggerConfetti();
    } else {
      if (isSoundEnabled) playSound.click();
    }
  };

  const nextQuizQuestion = () => {
    setSelectedAnswer(null);
    setShowFact(false);
    if (quizIdx + 1 < QUIZ_QUESTIONS.length) {
      setQuizIdx((prev) => prev + 1);
    } else {
      setQuizWon(true);
      markActivityComplete('quiz');
    }
  };

  const restartQuiz = () => {
    setQuizIdx(0);
    setQuizScore(0);
    setSelectedAnswer(null);
    setShowFact(false);
    setQuizWon(false);
  };

  // ----------------------------------------------------
  // EMOJI CATCH GAME LOGIC
  // ----------------------------------------------------
  const startCatchGame = () => {
    setCatchScore(0);
    setFallingItems([]);
    setCatchGameActive(true);
  };

  // Spawn items
  useEffect(() => {
    if (!catchGameActive) return;

    const spawnInterval = setInterval(() => {
      const emojis = ['🎂', '🎈', '🎁', '💖', '⭐', '🍬'];
      const newItem = {
        id: Math.random(),
        x: 5 + Math.random() * 90,
        y: -10,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        speed: 2 + Math.random() * 3
      };
      setFallingItems((prev) => [...prev, newItem]);
    }, 800);

    return () => clearInterval(spawnInterval);
  }, [catchGameActive]);

  // Check Emoji Catch game completion
  useEffect(() => {
    if (catchScore >= 12 && catchGameActive) {
      setCatchGameActive(false);
      markActivityComplete('emojicatch');
      triggerConfetti();
      if (isSoundEnabled) playSound.success();
    }
  }, [catchScore, catchGameActive, isSoundEnabled]);

  // Gravity & collision check loops
  useEffect(() => {
    if (!catchGameActive) return;

    const gameLoop = setInterval(() => {
      let caughtInThisTick = 0;
      setFallingItems((prev) => {
        const next: typeof prev = [];
        for (let item of prev) {
          const nextY = item.y + item.speed;
          
          // Collision Check
          // Basket size is around 24% width, centered at basketX.
          const basketLeft = basketX - 12;
          const basketRight = basketX + 12;
          
          if (nextY >= 82 && nextY <= 88 && item.x >= basketLeft && item.x <= basketRight) {
            caughtInThisTick++;
            if (isSoundEnabled) playSound.pop();
            continue; // delete item
          }
          
          if (nextY < 100) {
            next.push({ ...item, y: nextY });
          }
        }
        return next;
      });

      if (caughtInThisTick > 0) {
        setCatchScore((s) => s + caughtInThisTick);
      }
    }, 40);

    return () => clearInterval(gameLoop);
  }, [catchGameActive, basketX, isSoundEnabled]);

  // ----------------------------------------------------
  // GIFT HUNT LOGIC
  // ----------------------------------------------------
  const findGift = (id: number) => {
    if (foundGifts[id]) return;
    if (isSoundEnabled) playSound.success();
    triggerConfetti();
    
    const nextGifts = { ...foundGifts, [id]: true };
    setFoundGifts(nextGifts);
    if (Object.keys(nextGifts).length === 3) {
      markActivityComplete('gifthunt');
    }
  };

  // ----------------------------------------------------
  // CHALLENGES LOGIC
  // ----------------------------------------------------
  const completeChallenge = (idx: number) => {
    if (isSoundEnabled) playSound.success();
    const nextCompleted = { ...completedChallenges, [idx]: true };
    setCompletedChallenges(nextCompleted);
    const totalCompleted = Object.keys(nextCompleted).length;
    if (totalCompleted === challenges.length) {
      markActivityComplete('challenges');
      triggerConfetti();
    }
  };

  // Count overall completed items
  const completedCount = Object.values(completedActivities).filter(Boolean).length;
  const isAllUnlocked = completedCount >= 3;

  return (
    <div className="w-full glass-card rounded-3xl p-6 flex flex-col justify-between min-h-[560px] md:min-h-[600px]" id="mini-games-hub">
      {/* HUB HOME (GRID OF GAMES) */}
      <AnimatePresence mode="wait">
        {!activeGame ? (
          <motion.div
            key="hub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <div className="text-center">
              <span className="px-3 py-1 bg-violet-100 text-violet-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
                🎮 Activity Playground
              </span>
              <h3 className="font-fredoka text-2xl text-violet-600 font-bold mt-2">
                Fun Birthday Challenges
              </h3>
              <p className="text-xs text-violet-500 font-medium mt-1">
                Complete at least <span className="font-extrabold text-pink-600">3 activities</span> to unlock the Secret Surprise & Grand Finale!
              </p>
            </div>

            {/* Completion Gauge */}
            <div className="bg-violet-50/60 p-3 rounded-2xl border border-violet-100 flex items-center justify-between">
              <div className="text-left">
                <p className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Progress Ring</p>
                <p className="text-xs text-slate-700 font-bold">Surprises Unlocked</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-fredoka text-base font-extrabold text-violet-600">
                  {completedCount} / 6
                </span>
                {isAllUnlocked ? (
                  <span className="bg-emerald-500 text-white p-1 rounded-full text-xs">
                    <CheckCircle size={14} />
                  </span>
                ) : (
                  <span className="bg-violet-200 text-violet-600 p-1 rounded-full text-xs animate-pulse">
                    🔓
                  </span>
                )}
              </div>
            </div>

            {/* Games Grid list */}
            <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
              {/* Spin the Wheel */}
              <button
                onClick={() => setActiveGame('wheel')}
                className="p-3 bg-gradient-to-br from-pink-50 to-pink-100 hover:from-pink-100 hover:to-pink-200 border border-pink-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-wheel"
              >
                <span className="text-2xl mb-1">🎡</span>
                <span className="font-fredoka text-xs font-bold text-pink-700">Lucky Wheel</span>
                <span className="text-[9px] text-pink-500 font-semibold mt-1">
                  {completedActivities.wheel ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>

              {/* Memory Match */}
              <button
                onClick={() => setActiveGame('puzzle')}
                className="p-3 bg-gradient-to-br from-sky-50 to-sky-100 hover:from-sky-100 hover:to-sky-200 border border-sky-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-puzzle"
              >
                <span className="text-2xl mb-1">🧩</span>
                <span className="font-fredoka text-xs font-bold text-sky-700">Memory Match</span>
                <span className="text-[9px] text-sky-500 font-semibold mt-1">
                  {completedActivities.puzzle ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>

              {/* Catch the Emojis */}
              <button
                onClick={() => setActiveGame('emojicatch')}
                className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border border-purple-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-catch"
              >
                <span className="text-2xl mb-1">😂</span>
                <span className="font-fredoka text-xs font-bold text-purple-700">Emoji Catch</span>
                <span className="text-[9px] text-purple-500 font-semibold mt-1">
                  {completedActivities.emojicatch ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>

              {/* Trivia Quiz */}
              <button
                onClick={() => setActiveGame('quiz')}
                className="p-3 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 border border-amber-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-quiz"
              >
                <span className="text-2xl mb-1">❓</span>
                <span className="font-fredoka text-xs font-bold text-amber-700">Birthday Quiz</span>
                <span className="text-[9px] text-amber-500 font-semibold mt-1">
                  {completedActivities.quiz ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>

              {/* Gift Hunt */}
              <button
                onClick={() => setActiveGame('gifthunt')}
                className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 border border-emerald-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-hunt"
              >
                <span className="text-2xl mb-1">🎁</span>
                <span className="font-fredoka text-xs font-bold text-emerald-700">Gift Hunt</span>
                <span className="text-[9px] text-emerald-500 font-semibold mt-1">
                  {completedActivities.gifthunt ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>

              {/* Challenges */}
              <button
                onClick={() => setActiveGame('challenges')}
                className="p-3 bg-gradient-to-br from-rose-50 to-rose-100 hover:from-rose-100 hover:to-rose-200 border border-rose-100 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs cursor-pointer"
                id="hub-game-challenges"
              >
                <span className="text-2xl mb-1">🎲</span>
                <span className="font-fredoka text-xs font-bold text-rose-700">Challenges</span>
                <span className="text-[9px] text-rose-500 font-semibold mt-1">
                  {completedActivities.challenges ? 'Completed ✅' : 'Tap to Play'}
                </span>
              </button>
            </div>

            {/* Fireworks quick-fire button */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (isSoundEnabled) playSound.sparkle();
                  triggerFireworks();
                }}
                className="flex-1 py-2.5 bg-gradient-to-r from-teal-400 to-indigo-500 text-white rounded-full font-fredoka font-semibold text-xs shadow-xs hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                id="hub-fireworks-burst"
              >
                🎉 Launch Fireworks!
              </button>
            </div>

            {/* Forward/Unlock Panel */}
            <div className="pt-2 text-center">
              {isAllUnlocked ? (
                <button
                  onClick={onComplete}
                  className="px-8 py-3 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-bold shadow-md hover:brightness-105 active:scale-95 transition-all text-sm cursor-pointer"
                  id="activities-unlocked-next"
                >
                  Unveil Secret Surprise ➜
                </button>
              ) : (
                <p className="text-xs text-slate-400 font-semibold">
                  Complete 3 games to proceed! (Completed: {completedCount}/3)
                </p>
              )}
            </div>
          </motion.div>
        ) : (
          // ACTIVE INDIVIDUAL GAME WRAPPERS
          <motion.div
            key="active-game"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between min-h-[480px]"
          >
            {/* Header with back to hub button */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-3">
              <button
                onClick={() => {
                  playSound.click();
                  setActiveGame(null);
                }}
                className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full font-fredoka text-xs font-medium cursor-pointer"
                id="back-to-hub-button"
              >
                ◀ Activities Hub
              </button>
              <h4 className="font-fredoka text-sm font-bold capitalize text-slate-700">
                {activeGame === 'wheel' && '🎡 Spin Wheel'}
                {activeGame === 'puzzle' && '🧩 Memory Pairs'}
                {activeGame === 'quiz' && '❓ Birthday Quiz'}
                {activeGame === 'emojicatch' && '😂 Emoji Catcher'}
                {activeGame === 'gifthunt' && '🎁 Hidden Gift Hunt'}
                {activeGame === 'challenges' && '🎲 Wholesome Challenges'}
              </h4>
            </div>

            {/* Game Content Box */}
            <div className="flex-1 flex items-center justify-center">
              {/* A. WHEEL GAME */}
              {activeGame === 'wheel' && (
                <div className="flex flex-col items-center space-y-5">
                  <div className="relative w-56 h-56 flex items-center justify-center">
                    {/* Pointer Arrow */}
                    <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-red-500 filter drop-shadow-sm" />
                    
                    {/* SVG Wheel */}
                    <motion.svg
                      className="w-full h-full rounded-full border-4 border-violet-200 shadow-md"
                      animate={{ rotate: wheelRotation }}
                      transition={isSpinning ? { duration: 3, ease: 'easeOut' } : { duration: 0 }}
                      viewBox="0 0 200 200"
                    >
                      {WHEEL_SECTORS.map((sector, idx) => {
                        const angle = 360 / WHEEL_SECTORS.length;
                        const startAngle = idx * angle;
                        const endAngle = (idx + 1) * angle;
                        
                        // Path calculations for standard cake sectors
                        const radStart = (startAngle - 90) * Math.PI / 180;
                        const radEnd = (endAngle - 90) * Math.PI / 180;
                        
                        const x1 = 100 + 100 * Math.cos(radStart);
                        const y1 = 100 + 100 * Math.sin(radStart);
                        const x2 = 100 + 100 * Math.cos(radEnd);
                        const y2 = 100 + 100 * Math.sin(radEnd);
                        
                        return (
                          <g key={idx}>
                            <path
                              d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                              fill={SECTOR_COLORS[idx]}
                              stroke="#ffffff"
                              strokeWidth="1"
                            />
                            {/* Text labeling along angle */}
                            <text
                              x="100"
                              y="30"
                              transform={`rotate(${startAngle + angle / 2}, 100, 100)`}
                              fill="#475569"
                              fontSize="6.5"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              {sector.split(' ')[0]}
                            </text>
                          </g>
                        );
                      })}
                      {/* Center pin decoration */}
                      <circle cx="100" cy="100" r="14" fill="#ffffff" stroke="#e0e7ff" strokeWidth="2" />
                      <circle cx="100" cy="100" r="6" fill="#f43f5e" />
                    </motion.svg>
                  </div>

                  {/* Wheel status text */}
                  <div className="text-center">
                    {wheelResult ? (
                      <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className="bg-pink-100 border border-pink-200 text-pink-700 px-4 py-2 rounded-2xl text-xs font-bold font-fredoka flex flex-col items-center gap-1"
                      >
                        <span>🎁 You Won: {wheelResult}</span>
                        <span className="text-[10px] text-pink-500 font-medium">This reward has been saved in your heart!</span>
                      </motion.div>
                    ) : (
                      <p className="text-xs text-slate-500 font-semibold">
                        {isSpinning ? '🎡 Magic wheel is spinning...' : 'Tap SPIN to reveal a cute reward!'}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={handleSpinWheel}
                    disabled={isSpinning}
                    className="px-8 py-2.5 bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-fredoka font-bold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                    id="spin-wheel-trigger"
                  >
                    {isSpinning ? 'Spinning...' : '🎰 SPIN WHEEL'}
                  </button>
                </div>
              )}

              {/* B. PUZZLE (MEMORY PAIR MATCHING) */}
              {activeGame === 'puzzle' && (
                <div className="flex flex-col items-center space-y-4 w-full">
                  {puzzleWon ? (
                    <div className="text-center p-4 bg-sky-50 rounded-2xl border border-sky-100 flex flex-col items-center">
                      <Award className="text-sky-500 animate-bounce mb-1" />
                      <p className="font-fredoka text-sm font-bold text-sky-700">Excellent Matching Skills! 🧩</p>
                      <p className="text-[11px] text-sky-600 font-medium mt-1">Matched every single birthday icon!</p>
                      <button
                        onClick={initPuzzle}
                        className="mt-3 px-4 py-1.5 bg-white text-sky-600 border border-sky-200 text-xs rounded-full font-fredoka cursor-pointer"
                        id="replay-memory-puzzle"
                      >
                        Play Again 🔄
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2.5 w-full max-w-[280px]">
                      {cards.map((card) => (
                        <div
                          key={card.id}
                          onClick={() => handleCardClick(card.id)}
                          className="aspect-square relative cursor-pointer"
                        >
                          <div
                            className={`w-full h-full rounded-xl flex items-center justify-center text-xl shadow-xs transition-all duration-300 ${
                              card.flipped || card.matched
                                ? 'bg-white border-2 border-sky-300 text-2xl rotate-y-180'
                                : 'bg-gradient-to-br from-sky-400 to-blue-500 text-white font-fredoka font-bold'
                            }`}
                          >
                            {card.flipped || card.matched ? card.emoji : '❓'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[10px] text-slate-500 font-semibold">Match all identical pairs of emojis to win!</p>
                </div>
              )}

              {/* C. CATCH THE EMOJIS */}
              {activeGame === 'emojicatch' && (
                <div className="flex flex-col items-center w-full space-y-3">
                  {!catchGameActive && catchScore === 0 ? (
                    <div className="text-center space-y-3">
                      <span className="text-4xl animate-bounce inline-block">🪣</span>
                      <p className="text-xs font-semibold text-slate-500">
                        Catch falling birthday treats (hearts, cakes) in the basket to win! Get 12 catches.
                      </p>
                      <button
                        onClick={startCatchGame}
                        className="px-6 py-2 bg-gradient-to-r from-purple-400 to-indigo-500 text-white rounded-full font-fredoka text-xs font-bold shadow-md cursor-pointer"
                        id="start-catch-game"
                      >
                        🎮 Start Catcher!
                      </button>
                    </div>
                  ) : !catchGameActive && catchScore >= 12 ? (
                    <div className="text-center p-4 bg-purple-50 rounded-2xl border border-purple-100 flex flex-col items-center">
                      <Award className="text-purple-500 animate-pulse mb-1" />
                      <p className="font-fredoka text-sm font-bold text-purple-700">Wow, Fast Hands! 😂</p>
                      <p className="text-[11px] text-purple-600 font-medium mt-1">You caught enough treats for the party!</p>
                      <button
                        onClick={startCatchGame}
                        className="mt-3 px-4 py-1.5 bg-white text-purple-600 border border-purple-200 text-xs rounded-full font-fredoka cursor-pointer"
                        id="replay-catch-game"
                      >
                        Play Again 🔄
                      </button>
                    </div>
                  ) : (
                    // Playing Area
                    <div className="w-full max-w-[300px] h-[240px] border border-purple-200/50 bg-indigo-50/20 rounded-2xl relative overflow-hidden">
                      {/* Score Indicator */}
                      <div className="absolute top-2 left-2 bg-purple-500 text-white font-fredoka text-[10px] px-2 py-0.5 rounded-full z-10 font-bold">
                        Caught: {catchScore} / 12
                      </div>

                      {/* Falling Emojis */}
                      {fallingItems.map((item) => (
                        <div
                          key={item.id}
                          className="absolute text-xl"
                          style={{ left: `${item.x}%`, top: `${item.y}%` }}
                        >
                          {item.emoji}
                        </div>
                      ))}

                      {/* Basket at bottom */}
                      <div
                        className="absolute bottom-2 h-7 bg-purple-500 rounded-b-xl rounded-t-xs flex items-center justify-center text-[10px] font-fredoka font-bold text-white shadow-md border-x border-t border-purple-300"
                        style={{ left: `${basketX}%`, width: '24%', transform: 'translateX(-50%)' }}
                      >
                        🧺 BASKET
                      </div>

                      {/* Side controllers for mobile/iframe touch controls */}
                      <div className="absolute inset-x-0 bottom-12 flex justify-between px-3 pointer-events-none">
                        <button
                          onTouchStart={() => setBasketX((x) => Math.max(12, x - 15))}
                          onClick={() => setBasketX((x) => Math.max(12, x - 15))}
                          className="w-10 h-10 bg-white/90 border border-purple-200 rounded-full flex items-center justify-center text-lg shadow-md font-bold text-purple-600 pointer-events-auto cursor-pointer"
                          id="basket-left"
                        >
                          ◀
                        </button>
                        <button
                          onTouchStart={() => setBasketX((x) => Math.min(88, x + 15))}
                          onClick={() => setBasketX((x) => Math.min(88, x + 15))}
                          className="w-10 h-10 bg-white/90 border border-purple-200 rounded-full flex items-center justify-center text-lg shadow-md font-bold text-purple-600 pointer-events-auto cursor-pointer"
                          id="basket-right"
                        >
                          ▶
                        </button>
                      </div>
                    </div>
                  )}
                  {catchGameActive && (
                    <p className="text-[9px] text-slate-400 font-bold tracking-wider uppercase">
                      Tap left/right arrow buttons above to move basket!
                    </p>
                  )}
                </div>
              )}

              {/* D. TRIVIA QUIZ */}
              {activeGame === 'quiz' && (
                <div className="w-full max-w-[280px]">
                  {quizWon ? (
                    <div className="text-center p-4 bg-amber-50 rounded-2xl border border-amber-100 flex flex-col items-center">
                      <Award className="text-amber-500 animate-pulse mb-1" />
                      <p className="font-fredoka text-sm font-bold text-amber-700">Quiz Completed! ❓</p>
                      <p className="text-[11px] text-amber-600 font-medium mt-1">Score: {quizScore} / {QUIZ_QUESTIONS.length}</p>
                      <button
                        onClick={restartQuiz}
                        className="mt-3 px-4 py-1.5 bg-white text-amber-600 border border-amber-200 text-xs rounded-full font-fredoka cursor-pointer"
                        id="replay-trivia-quiz"
                      >
                        Try Again 🔄
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 text-left">
                      {/* Progress */}
                      <div className="flex justify-between items-center text-[10px] text-amber-600 font-bold uppercase tracking-wider">
                        <span>Question {quizIdx + 1} / {QUIZ_QUESTIONS.length}</span>
                        <span>Score: {quizScore}</span>
                      </div>

                      {/* Question */}
                      <p className="font-fredoka text-sm font-bold text-slate-700 leading-snug">
                        {QUIZ_QUESTIONS[quizIdx].question}
                      </p>

                      {/* Options */}
                      <div className="space-y-2 pt-1">
                        {QUIZ_QUESTIONS[quizIdx].options.map((opt, oIdx) => {
                          const isSelected = selectedAnswer === oIdx;
                          const isCorrect = oIdx === QUIZ_QUESTIONS[quizIdx].correctIndex;
                          let btnClass = "bg-white border border-amber-100 text-slate-700 hover:bg-amber-50/50";
                          
                          if (selectedAnswer !== null) {
                            if (isCorrect) {
                              btnClass = "bg-emerald-100 border-2 border-emerald-500 text-emerald-800 font-bold";
                            } else if (isSelected) {
                              btnClass = "bg-rose-100 border-2 border-rose-500 text-rose-800";
                            } else {
                              btnClass = "bg-slate-50 border border-slate-100 text-slate-400 opacity-60";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={selectedAnswer !== null}
                              onClick={() => handleAnswerSelect(oIdx)}
                              className={`w-full py-2.5 px-3 text-left rounded-xl text-xs font-medium transition-all cursor-pointer flex justify-between items-center ${btnClass}`}
                            >
                              <span>{opt}</span>
                              {selectedAnswer !== null && isCorrect && <span>✅</span>}
                              {selectedAnswer !== null && isSelected && !isCorrect && <span>❌</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Fact Box */}
                      {showFact && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-amber-50 border border-amber-100 p-2.5 rounded-xl text-[10px] text-amber-800 leading-relaxed font-semibold"
                        >
                          💡 <span className="font-bold">Fact:</span> {QUIZ_QUESTIONS[quizIdx].fact}
                        </motion.div>
                      )}

                      {/* Next button */}
                      {selectedAnswer !== null && (
                        <button
                          onClick={nextQuizQuestion}
                          className="w-full py-2 bg-amber-500 text-white rounded-full font-fredoka font-semibold text-xs shadow-xs hover:brightness-105 transition-all text-center cursor-pointer"
                          id="quiz-next-question"
                        >
                          {quizIdx + 1 === QUIZ_QUESTIONS.length ? 'Finish Quiz ➜' : 'Next Question ➜'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* E. HIDDEN GIFT HUNT */}
              {activeGame === 'gifthunt' && (
                <div className="flex flex-col items-center w-full space-y-3">
                  <p className="text-[10px] text-slate-500 font-semibold text-center">
                    Can you find the <span className="font-bold text-pink-600">3 glowing birthday presents</span> hidden in this cozy decorated bedroom scene?
                  </p>
                  
                  {/* Cozy Interactive Area */}
                  <div className="w-full max-w-[300px] h-[220px] bg-sky-100 border border-sky-200 rounded-2xl relative overflow-hidden shadow-inner flex flex-col justify-end p-2">
                    {/* Scene Background decorations */}
                    <div className="absolute top-4 left-6 text-3xl">🪟</div>
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 text-pink-400 font-fredoka text-[10px] bg-white/70 px-2 py-0.5 rounded-full font-bold">
                      Sakha's Birthday Room
                    </div>
                    <div className="absolute bottom-2 left-4 text-3xl">🛋️</div>
                    <div className="absolute bottom-2 right-12 text-3xl">🪴</div>

                    {/* Hidden Present 1 - Behind Window */}
                    {!foundGifts[1] ? (
                      <motion.button
                        animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        onClick={() => findGift(1)}
                        className="absolute top-3 right-6 text-xl p-1 filter drop-shadow-md focus:outline-none cursor-pointer"
                        id="hunt-gift-1"
                      >
                        🎁
                      </motion.button>
                    ) : (
                      <div className="absolute top-4 right-6 text-xs text-emerald-600 font-extrabold font-fredoka">✨ Found!</div>
                    )}

                    {/* Hidden Present 2 - On Couch */}
                    {!foundGifts[2] ? (
                      <motion.button
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        onClick={() => findGift(2)}
                        className="absolute bottom-6 left-12 text-xl p-1 filter drop-shadow-md focus:outline-none cursor-pointer"
                        id="hunt-gift-2"
                      >
                        🎁
                      </motion.button>
                    ) : (
                      <div className="absolute bottom-6 left-12 text-xs text-emerald-600 font-extrabold font-fredoka">✨ Found!</div>
                    )}

                    {/* Hidden Present 3 - Behind Plant */}
                    {!foundGifts[3] ? (
                      <motion.button
                        animate={{ scale: [1, 1.05, 1], rotate: [-10, 10, -10] }}
                        transition={{ repeat: Infinity, duration: 2.2 }}
                        onClick={() => findGift(3)}
                        className="absolute bottom-5 right-6 text-xl p-1 filter drop-shadow-md focus:outline-none cursor-pointer"
                        id="hunt-gift-3"
                      >
                        🎁
                      </motion.button>
                    ) : (
                      <div className="absolute bottom-5 right-6 text-xs text-emerald-600 font-extrabold font-fredoka">✨ Found!</div>
                    )}

                    {/* Status bar */}
                    <div className="bg-white/85 backdrop-blur-xs p-1.5 rounded-xl border border-sky-100 flex items-center justify-between w-full relative z-10 shadow-xs">
                      <span className="text-[10px] text-slate-500 font-bold">Presents Found:</span>
                      <span className="text-[10px] bg-sky-500 text-white font-fredoka px-2 py-0.5 rounded-full font-bold">
                        {Object.keys(foundGifts).length} / 3
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* F. CHALLENGES GAME */}
              {activeGame === 'challenges' && (
                <div className="w-full max-w-[280px] space-y-3 text-left">
                  <p className="text-[10px] text-slate-500 font-semibold text-center mb-1">
                    Do these wholesome challenges live to build a happy aura! Tick them off when done.
                  </p>
                  <div className="space-y-2 p-1 overflow-y-auto max-h-[220px]">
                    {challenges.map((challenge, cIdx) => {
                      const done = !!completedChallenges[cIdx];
                      return (
                        <div
                          key={cIdx}
                          onClick={() => completeChallenge(cIdx)}
                          className={`p-2.5 border rounded-xl flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
                            done
                              ? 'bg-rose-50 border-rose-200 opacity-60'
                              : 'bg-white border-rose-100 hover:bg-rose-50/20'
                          }`}
                        >
                          <div className="flex-1">
                            <p className={`text-[11px] font-medium leading-tight ${done ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                              {challenge}
                            </p>
                          </div>
                          <div>
                            {done ? (
                              <span className="text-rose-500 text-lg">❤️</span>
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-rose-300 flex items-center justify-center text-[8px]" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-center font-fredoka text-[10px] text-rose-500 font-bold">
                    Completed: {Object.keys(completedChallenges).length} / {challenges.length}
                  </div>
                </div>
              )}
            </div>

            {/* Back button */}
            <div className="mt-3 text-center">
              <p className="text-[10px] text-slate-400/80 font-medium">
                💡 Completed games count towards your progress bar on the hub home.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
