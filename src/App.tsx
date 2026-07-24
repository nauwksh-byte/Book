import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SectionId, StoryPage, ActivityStatus } from './types';
import { playSound, startHappyBirthday, stopHappyBirthday } from './components/AudioEngine';
import ConfettiCanvas, { triggerConfetti, triggerFireworks, triggerHearts } from './components/ConfettiCanvas';
import BalloonPopGame from './components/BalloonPopGame';
import CakeCutting from './components/CakeCutting';
import KindnessHero from './components/KindnessHero';
import FlipCards from './components/FlipCards';
import BirthdayLetter from './components/BirthdayLetter';
import MiniGames from './components/MiniGames';
import SecretSurprise from './components/SecretSurprise';
import GrandFinale from './components/GrandFinale';
import {
  Sparkles,
  Heart,
  Calendar,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Gift,
  ArrowRight,
  Smile,
  Music,
  BookOpen,
  Trophy,
  Activity
} from 'lucide-react';

const STORY_PAGES: StoryPage[] = [
  {
    emoji: '❤️',
    title: 'You are loved.',
    subtitle: 'More than words can ever express. Your presence is an irreplaceable gift in my life.',
    bgColor: 'from-pink-100 to-rose-200 text-rose-800'
  },
  {
    emoji: '🌸',
    title: 'Thank you for existing.',
    subtitle: 'The world became a far more beautiful and kinder place the day you were born.',
    bgColor: 'from-sky-100 to-blue-200 text-blue-800'
  },
  {
    emoji: '✨',
    title: 'You make people\'s lives brighter.',
    subtitle: 'Your positive aura can break through any clouds, and your laughter is pure therapy.',
    bgColor: 'from-amber-100 to-yellow-200 text-yellow-800'
  },
  {
    emoji: '💗',
    title: 'You deserve endless happiness.',
    subtitle: 'May your heart always overflow with the exact same warmth and joy you so selflessly give to others.',
    bgColor: 'from-purple-100 to-fuchsia-200 text-fuchsia-800'
  },
  {
    emoji: '🎁',
    title: 'You\'ll always be my favorite Sakha.',
    subtitle: 'The absolute best partner-in-crime, therapist, and warm comfort in this entire universe. ❤️',
    bgColor: 'from-emerald-100 to-teal-200 text-emerald-800'
  }
];

export default function App() {
  const [currentSection, setCurrentSection] = useState<SectionId>('landing');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  
  // Completed activities state (unlock activities hub progress)
  const [completedActivities, setCompletedActivities] = useState<ActivityStatus>({
    wheel: false,
    puzzle: false,
    challenges: false,
    quiz: false,
    emojicatch: false,
    gifthunt: false
  });

  // Story Carousel Page index
  const [storyIdx, setStoryIdx] = useState<number>(0);

  // Trigger celebration effects on mount
  useEffect(() => {
    triggerConfetti();
    triggerFireworks();
  }, []);

  const toggleSound = () => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    if (!next) {
      stopHappyBirthday();
    } else {
      // If we are in finale, resume background loop
      if (currentSection === 'finale') {
        startHappyBirthday();
      } else {
        playSound.click();
      }
    }
  };

  const handleNextSection = (nextSec: SectionId) => {
    if (isSoundEnabled) playSound.click();
    setCurrentSection(nextSec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Linear surprise navigation tracker
  const SECTIONS_ORDER: { id: SectionId; name: string; icon: string }[] = [
    { id: 'landing', name: 'Home', icon: '🎉' },
    { id: 'story', name: 'Story', icon: '📖' },
    { id: 'balloons', name: 'Pop', icon: '🎈' },
    { id: 'cake', name: 'Cake', icon: '🎂' },
    { id: 'kindness', name: 'Hero', icon: '🤝' },
    { id: 'special', name: 'Traits', icon: '✨' },
    { id: 'letter', name: 'Letter', icon: '✉️' },
    { id: 'activities', name: 'Games', icon: '🎮' },
    { id: 'secretsurprise', name: 'Secret', icon: '🎁' },
    { id: 'finale', name: 'Finale', icon: '🏆' },
  ];

  const currentSectionIdx = SECTIONS_ORDER.findIndex(s => s.id === currentSection);

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans ${
      isDarkMode
        ? 'bg-gradient-to-b from-[#110e1a] via-[#1a1530] to-[#0d0a14] text-slate-100'
        : 'bg-gradient-to-b from-rose-50 via-sky-50 to-peach-100 text-slate-800'
    } pb-16 flex flex-col justify-between`}>
      {/* Particle System Canvas */}
      <ConfettiCanvas />

      {/* HEADER CONTROLS */}
      <header className="w-full max-w-lg mx-auto px-4 pt-4 flex justify-between items-center z-40 relative">
        <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-xs py-1 px-3.5 rounded-full border border-white/30 shadow-xs">
          <Heart className="text-pink-500 fill-pink-500 animate-pulse" size={14} />
          <span className="font-fredoka text-xs font-bold text-pink-600">For My Sakha</span>
        </div>

        {/* Action triggers */}
        <div className="flex gap-2.5">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 rounded-full bg-white/40 backdrop-blur-xs border border-white/40 text-slate-700 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
            id="global-sound-toggle"
            title="Toggle Sound Effects"
          >
            {isSoundEnabled ? <Volume2 size={16} className="text-pink-500" /> : <VolumeX size={16} className="text-slate-400" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => {
              if (isSoundEnabled) playSound.click();
              setIsDarkMode(!isDarkMode);
            }}
            className="p-2 rounded-full bg-white/40 backdrop-blur-xs border border-white/40 text-slate-700 shadow-xs hover:bg-white/60 transition-all cursor-pointer"
            id="global-theme-toggle"
            title="Toggle Light/Dark Mode"
          >
            {isDarkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 flex flex-col justify-center relative">
        {/* Surprise Storybook cloud Progress bar */}
        {currentSection !== 'landing' && (
          <div className="w-full mb-6 bg-white/30 backdrop-blur-xs p-2.5 rounded-2xl border border-white/40 shadow-xs flex items-center justify-between gap-1 overflow-x-auto">
            {SECTIONS_ORDER.map((sec, idx) => {
              const isPast = idx < currentSectionIdx;
              const isCurrent = idx === currentSectionIdx;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    // Only allow jumping back, or jumping forward to completed/unlocked sections
                    if (idx <= currentSectionIdx) {
                      handleNextSection(sec.id);
                    }
                  }}
                  className={`flex flex-col items-center flex-1 min-w-[32px] rounded-xl py-1 transition-all ${
                    isCurrent
                      ? 'bg-pink-100/90 text-pink-600 scale-105 border border-pink-200'
                      : isPast
                      ? 'text-emerald-500 opacity-90'
                      : 'text-slate-400 opacity-50'
                  }`}
                  id={`nav-map-${sec.id}`}
                >
                  <span className="text-xs">{sec.icon}</span>
                  <span className="text-[7px] font-fredoka font-extrabold tracking-tight mt-0.5 uppercase">
                    {sec.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* SURPRISE PAGES ROUTER */}
        <div className="w-full relative z-20">
          <AnimatePresence mode="wait">
            {/* 1. LANDING SECTION */}
            {currentSection === 'landing' && (
              <motion.div
                key="landing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full flex flex-col items-center"
              >
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="glass-card rounded-3xl p-6 w-full text-center space-y-6 relative border border-white/50 shadow-xl"
                >
                  <div className="space-y-3">
                    <motion.span
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="text-5xl inline-block filter drop-shadow-md"
                    >
                      🎂
                    </motion.span>
                    <h1 className="font-fredoka text-3xl text-pink-600 font-extrabold leading-none tracking-tight">
                      🎉 Happy Birthday, My Sakha! ❤️
                    </h1>
                    <p className="text-xs text-pink-500 font-bold tracking-wider uppercase animate-pulse">
                      ✨ Let the Magic Begin! ✨
                    </p>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-pink-50 to-sky-50 rounded-2xl border border-white">
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      Today is entirely yours. I have crafted a sequential journey of interactive surprises, cute games, and secret letters just for you!
                    </p>
                  </div>

                  <button
                    onClick={() => handleNextSection('story')}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-extrabold text-sm shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    id="start-storybook"
                  >
                    📖 Begin Birthday Storybook <ArrowRight size={16} />
                  </button>
                </motion.div>
              </motion.div>
            )}

            {/* 2. INTERACTIVE STORY SECTION */}
            {currentSection === 'story' && (
              <motion.div
                key="story"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full text-center"
              >
                <div className="mb-4">
                  <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-fredoka text-xs font-bold uppercase tracking-wide">
                    📖 Interactive Storybook
                  </span>
                  <p className="text-[10px] text-pink-500 font-semibold mt-1">
                    Surprise chapter {storyIdx + 1} of {STORY_PAGES.length}
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={storyIdx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`glass-card rounded-3xl p-6 min-h-[340px] flex flex-col justify-between items-center text-center shadow-lg border border-white bg-gradient-to-br ${STORY_PAGES[storyIdx].bgColor}`}
                  >
                    {/* Cloud graphics */}
                    <div className="absolute top-2 left-2 text-4xl opacity-30 select-none">☁️</div>
                    <div className="absolute bottom-2 right-2 text-4xl opacity-30 select-none">☁️</div>

                    <div className="flex-1 flex flex-col justify-center items-center py-6">
                      {/* Big Floating Emoji */}
                      <motion.span
                        animate={{ y: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                        className="text-6xl filter drop-shadow-md mb-4 inline-block"
                      >
                        {STORY_PAGES[storyIdx].emoji}
                      </motion.span>

                      <h3 className="font-fredoka text-2xl font-extrabold tracking-tight leading-tight">
                        {STORY_PAGES[storyIdx].title}
                      </h3>
                      
                      <p className="text-sm font-semibold leading-relaxed mt-3 max-w-[280px]">
                        {STORY_PAGES[storyIdx].subtitle}
                      </p>
                    </div>

                    {/* Controls inside page */}
                    <div className="w-full flex justify-between items-center gap-3 mt-4 border-t border-black/5 pt-4">
                      {storyIdx > 0 ? (
                        <button
                          onClick={() => {
                            if (isSoundEnabled) playSound.click();
                            setStoryIdx(storyIdx - 1);
                          }}
                          className="px-4 py-2 bg-black/5 hover:bg-black/10 rounded-full font-fredoka text-xs cursor-pointer font-bold"
                          id="story-back-btn"
                        >
                          ◀ Back
                        </button>
                      ) : (
                        <div />
                      )}

                      {storyIdx + 1 < STORY_PAGES.length ? (
                        <button
                          onClick={() => {
                            if (isSoundEnabled) playSound.click();
                            setStoryIdx(storyIdx + 1);
                          }}
                          className="px-6 py-2.5 bg-black/10 hover:bg-black/20 rounded-full font-fredoka text-xs font-bold cursor-pointer"
                          id="story-next-btn"
                        >
                          Next Page ➜
                        </button>
                      ) : (
                        <button
                          onClick={() => handleNextSection('balloons')}
                          className="px-6 py-2.5 bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-fredoka text-xs font-bold shadow-md cursor-pointer"
                          id="story-finish-btn"
                        >
                          Pop Balloons ➜
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}

            {/* 3. BALLOON POP GAME SECTION */}
            {currentSection === 'balloons' && (
              <motion.div
                key="balloons"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <BalloonPopGame
                  onComplete={() => handleNextSection('cake')}
                  isSoundEnabled={isSoundEnabled}
                  toggleSound={toggleSound}
                />
              </motion.div>
            )}

            {/* 4. CAKE CUTTING SECTION */}
            {currentSection === 'cake' && (
              <motion.div
                key="cake"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <CakeCutting
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('kindness')}
                />
              </motion.div>
            )}

            {/* 5. KINDNESS HERO SECTION */}
            {currentSection === 'kindness' && (
              <motion.div
                key="kindness"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <KindnessHero
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('special')}
                />
              </motion.div>
            )}

            {/* 6. SPECIAL TRAITS SECTION */}
            {currentSection === 'special' && (
              <motion.div
                key="special"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <FlipCards
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('letter')}
                />
              </motion.div>
            )}

            {/* 7. SECRET BIRTHDAY LETTER SECTION */}
            {currentSection === 'letter' && (
              <motion.div
                key="letter"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <BirthdayLetter
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('activities')}
                />
              </motion.div>
            )}

            {/* 8. MINI ACTIVITIES PLAYGROUND SECTION */}
            {currentSection === 'activities' && (
              <motion.div
                key="activities"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <MiniGames
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('secretsurprise')}
                  completedActivities={completedActivities}
                  setCompletedActivities={setCompletedActivities}
                />
              </motion.div>
            )}

            {/* 9. SECRET SURPRISE PRESENT SECTION */}
            {currentSection === 'secretsurprise' && (
              <motion.div
                key="secretsurprise"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full"
              >
                <SecretSurprise
                  isSoundEnabled={isSoundEnabled}
                  onComplete={() => handleNextSection('finale')}
                />
              </motion.div>
            )}

            {/* 10. GRAND FINALE SECTION */}
            {currentSection === 'finale' && (
              <motion.div
                key="finale"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <GrandFinale
                  isSoundEnabled={isSoundEnabled}
                  toggleSound={toggleSound}
                  onRestart={() => {
                    setStoryIdx(0);
                    setCompletedActivities({
                      wheel: false,
                      puzzle: false,
                      challenges: false,
                      quiz: false,
                      emojicatch: false,
                      gifthunt: false
                    });
                    handleNextSection('landing');
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* FOOTER METADATA */}
      <footer className="w-full text-center py-4 relative z-10 text-[10px] text-pink-500/80 font-bold uppercase tracking-widest max-w-xs mx-auto">
        Designed with Love & Sparkles ✨
      </footer>
    </div>
  );
}
