import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound, startHappyBirthday, stopHappyBirthday } from './AudioEngine';
import { triggerConfetti, triggerFireworks } from './ConfettiCanvas';
import { Sparkles, Mic, MicOff, Flame, Cake, RefreshCw } from 'lucide-react';

interface CakeCuttingProps {
  isSoundEnabled: boolean;
  onComplete: () => void;
}

export default function CakeCutting({ isSoundEnabled, onComplete }: CakeCuttingProps) {
  const [candlesLit, setCandlesLit] = useState<boolean[]>([false, false, false, false, false]);
  const [candlesBlown, setCandlesBlown] = useState<boolean>(false);
  const [cakeCut, setCakeCut] = useState<boolean>(false);
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [isMelodyPlaying, setIsMelodyPlaying] = useState<boolean>(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const micIntervalRef = useRef<number | null>(null);

  // Light all candles helper
  const handleLightAll = () => {
    playSound.click();
    setCandlesLit([true, true, true, true, true]);
    setCandlesBlown(false);
  };

  // Blow out helper
  const handleBlowOut = () => {
    if (isSoundEnabled) playSound.blow();
    setCandlesLit([false, false, false, false, false]);
    setCandlesBlown(true);
    triggerFireworks();
  };

  // Toggle individual candle
  const toggleCandle = (idx: number) => {
    if (isSoundEnabled) playSound.click();
    setCandlesLit((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      // Check if all are out
      if (next.every(c => !c)) {
        setCandlesBlown(true);
      } else {
        setCandlesBlown(false);
      }
      return next;
    });
  };

  // Microphone Listener for Blowing Out Candles
  const toggleMicrophone = async () => {
    if (micActive) {
      stopMic();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioCtx();
      audioContextRef.current = audioContext;
      
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      setMicActive(true);
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      // Monitor volume
      const checkVolume = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculate average/peak volume
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setMicVolume(Math.min(100, Math.floor(average)));

        // If high blow volume detected
        if (average > 55) {
          // If any candles are lit, blow them out!
          setCandlesLit((prev) => {
            if (prev.some(c => c)) {
              setTimeout(() => {
                handleBlowOut();
              }, 100);
            }
            return [false, false, false, false, false];
          });
        }

        micIntervalRef.current = requestAnimationFrame(checkVolume);
      };
      
      checkVolume();
    } catch (err) {
      console.warn("Microphone access denied or failed", err);
      alert("Microphone permission requested. You can still tap the flames to blow them out!");
    }
  };

  const stopMic = () => {
    setMicActive(false);
    setMicVolume(0);
    if (micIntervalRef.current) {
      cancelAnimationFrame(micIntervalRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
  };

  // Clean up mic on unmount
  useEffect(() => {
    return () => {
      stopMic();
      stopHappyBirthday();
    };
  }, []);

  const handleCutCake = () => {
    if (cakeCut) return;
    setCakeCut(true);
    
    if (isSoundEnabled) {
      playSound.cut();
      // Start looping birthday song!
      startHappyBirthday();
      setIsMelodyPlaying(true);
    }
    
    // Confetti spray & fireworks
    triggerConfetti();
    triggerFireworks();
    
    // Trigger multiple bursts
    setTimeout(() => { triggerFireworks(); }, 600);
    setTimeout(() => { triggerConfetti(); }, 1200);
  };

  const handleRestartCake = () => {
    stopHappyBirthday();
    setIsMelodyPlaying(false);
    setCakeCut(false);
    setCandlesLit([false, false, false, false, false]);
    setCandlesBlown(false);
  };

  const allCandlesLit = candlesLit.every(c => c);
  const anyCandleLit = candlesLit.some(c => c);

  return (
    <div className="w-full glass-card rounded-3xl p-6 flex flex-col items-center justify-between text-center min-h-[580px] md:min-h-[620px] relative" id="cake-cutting-celebration">
      {/* Sparkles / Effects */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        {isMelodyPlaying && (
          <button
            onClick={() => {
              stopHappyBirthday();
              setIsMelodyPlaying(false);
            }}
            className="px-3 py-1.5 text-xs bg-rose-100 text-rose-600 rounded-full font-fredoka font-medium cursor-pointer"
            id="stop-music-button"
          >
            🔇 Stop Melody
          </button>
        )}
        <button
          onClick={handleRestartCake}
          className="p-2 rounded-full bg-pink-50 text-pink-500 hover:bg-pink-100 transition-colors cursor-pointer"
          id="restart-cake-button"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="mb-4">
        <h3 className="font-fredoka text-2xl text-pink-600 font-bold flex items-center justify-center gap-1">
          🎂 Cake Cutting Ceremony
        </h3>
        <p className="text-xs text-pink-500 font-medium">
          Light the candles, blow them out (using mic/tap), and slice the cake!
        </p>
      </div>

      {/* Main Cake Stage */}
      <div className="relative flex-1 w-full max-w-[340px] flex items-center justify-center min-h-[220px]">
        {/* Animated Slicing Knife */}
        {anyCandleLit && !candlesBlown && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 text-pink-500 font-fredoka text-xs bg-white/90 px-3 py-1 rounded-full shadow-xs animate-bounce border border-pink-100">
            Blow them out! 🌬️
          </div>
        )}

        <div className="relative w-full flex flex-col items-center">
          {/* Candles Row */}
          <div className="flex gap-4 mb-[-12px] z-20 justify-center">
            {candlesLit.map((isLit, idx) => (
              <div
                key={idx}
                className="relative cursor-pointer"
                onClick={() => toggleCandle(idx)}
              >
                {/* Flame */}
                <AnimatePresence>
                  {isLit && (
                    <motion.div
                      initial={{ scale: 0, y: 5 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-7 left-1/2 -translate-x-1/2 w-4 h-6 flex flex-col items-center"
                    >
                      {/* Outer Flame */}
                      <div className="w-3.5 h-5 bg-amber-500 rounded-full rounded-t-none rounded-b-full rotate-180 animate-pulse relative">
                        {/* Inner Hot Flame */}
                        <div className="absolute top-1 left-0.5 w-2.5 h-3.5 bg-yellow-300 rounded-full" />
                      </div>
                      <Flame size={10} className="text-amber-400 animate-bounce mt-[-4px]" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Candle Body */}
                <div className={`w-3.5 h-10 rounded-t-sm shadow-xs flex flex-col justify-between overflow-hidden ${
                  idx % 2 === 0 ? 'bg-gradient-to-b from-sky-300 to-sky-400' : 'bg-gradient-to-b from-pink-300 to-pink-400'
                }`}>
                  {/* Stripes */}
                  <div className="w-full h-1 bg-white/40 rotate-[20deg] my-1" />
                  <div className="w-full h-1 bg-white/40 rotate-[20deg] my-1" />
                </div>
              </div>
            ))}
          </div>

          {/* Animated Slicing Knife Graphic */}
          <AnimatePresence>
            {candlesBlown && !cakeCut && (
              <motion.div
                initial={{ opacity: 0, y: -40, x: 20, rotate: -45 }}
                animate={{ opacity: 1, y: -25, x: 0, rotate: -30 }}
                exit={{ opacity: 0, y: 10, rotate: 0 }}
                className="absolute z-30 cursor-pointer"
                onClick={handleCutCake}
              >
                <div className="bg-white/90 border border-pink-200 px-3 py-1.5 rounded-xl shadow-md font-fredoka text-xs text-pink-600 font-bold mb-2 flex items-center gap-1">
                  🔪 Tap Knife to Cut Cake!
                </div>
                <div className="w-16 h-8 bg-slate-300 rounded-lg origin-right border-y border-slate-400 flex items-center px-1 shadow-xs">
                  <div className="w-6 h-3 bg-amber-700 rounded-xs" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cake Body */}
          <div className="relative w-full h-36 flex justify-center items-end">
            <AnimatePresence mode="popLayout">
              {!cakeCut ? (
                // Full Cake
                <motion.div
                  key="full-cake"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0, filter: 'blur(5px)' }}
                  className="w-60 h-28 bg-gradient-to-b from-pink-100 to-pink-200 rounded-3xl relative shadow-md border border-white/60 flex flex-col justify-end overflow-hidden"
                >
                  {/* Sprinkles Layer */}
                  <div className="absolute inset-0 bg-repeat bg-center opacity-30 flex flex-wrap gap-4 p-4 pointer-events-none">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  </div>

                  {/* Frosting drips */}
                  <div className="absolute top-0 left-0 right-0 h-6 flex justify-between">
                    <div className="w-[11%] h-5 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-7 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-4 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-6 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-8 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-5 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-7 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-4 bg-white rounded-b-xl" />
                    <div className="w-[11%] h-6 bg-white rounded-b-xl" />
                  </div>

                  {/* Cake Plate */}
                  <div className="w-full h-4 bg-slate-200 border-b border-slate-300" />
                </motion.div>
              ) : (
                // Split Cut Cake (Beautiful Realistic Splitting Cut!)
                <motion.div
                  key="cut-cake"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-72 h-28 flex justify-between relative"
                >
                  {/* Left Half */}
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: -15, rotate: -2 }}
                    className="w-[46%] h-28 bg-gradient-to-b from-pink-100 to-pink-200 rounded-l-3xl rounded-r-xs relative shadow-md border-y border-l border-white/60 flex flex-col justify-end overflow-hidden"
                  >
                    {/* Interior biscuit cream layers on the cut side */}
                    <div className="absolute right-0 top-0 bottom-4 w-4 bg-amber-100 flex flex-col justify-around border-l border-pink-300">
                      <div className="h-2 bg-rose-400" />
                      <div className="h-3 bg-amber-200" />
                      <div className="h-2 bg-rose-400" />
                      <div className="h-3 bg-amber-200" />
                    </div>

                    {/* Drips */}
                    <div className="absolute top-0 left-0 right-4 h-6 flex justify-between">
                      <div className="w-[20%] h-5 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-7 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-4 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-6 bg-white rounded-b-xl" />
                    </div>
                    {/* Plate */}
                    <div className="w-full h-4 bg-slate-200" />
                  </motion.div>

                  {/* Right Half */}
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: 15, rotate: 2 }}
                    className="w-[46%] h-28 bg-gradient-to-b from-pink-100 to-pink-200 rounded-r-3xl rounded-l-xs relative shadow-md border-y border-r border-white/60 flex flex-col justify-end overflow-hidden"
                  >
                    {/* Interior biscuit cream layers on the cut side */}
                    <div className="absolute left-0 top-0 bottom-4 w-4 bg-amber-100 flex flex-col justify-around border-r border-pink-300">
                      <div className="h-2 bg-rose-400" />
                      <div className="h-3 bg-amber-200" />
                      <div className="h-2 bg-rose-400" />
                      <div className="h-3 bg-amber-200" />
                    </div>

                    {/* Drips */}
                    <div className="absolute top-0 left-4 right-0 h-6 flex justify-between">
                      <div className="w-[20%] h-6 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-8 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-5 bg-white rounded-b-xl" />
                      <div className="w-[20%] h-7 bg-white rounded-b-xl" />
                    </div>
                    {/* Plate */}
                    <div className="w-full h-4 bg-slate-200" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Control Panel / Actions */}
      <div className="w-full mt-6 space-y-4">
        {/* Step-by-Step Instructions and Buttons */}
        {!anyCandleLit && !candlesBlown && !cakeCut && (
          <div className="space-y-3">
            <button
              onClick={handleLightAll}
              className="px-6 py-3 w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-full font-fredoka font-semibold shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="light-candles-button"
            >
              🕯️ Light Birthday Candles!
            </button>
            <p className="text-xs text-pink-400 font-medium">Click the button above to light up the cake candles.</p>
          </div>
        )}

        {anyCandleLit && !candlesBlown && (
          <div className="space-y-3">
            {/* Microphone Toggle Option */}
            <div className="flex gap-2">
              <button
                onClick={toggleMicrophone}
                className={`flex-1 py-3 px-4 rounded-full font-fredoka font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  micActive
                    ? 'bg-red-500 text-white shadow-inner animate-pulse'
                    : 'bg-sky-100 text-sky-700 border border-sky-200 hover:bg-sky-200'
                }`}
                id="mic-blow-button"
              >
                {micActive ? <Mic size={14} /> : <MicOff size={14} />}
                {micActive ? 'Mic Listening... Blow! 🌬️' : 'Blow out candles with Mic 🎙️'}
              </button>

              <button
                onClick={handleBlowOut}
                className="px-5 py-3 bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded-full font-fredoka font-medium text-xs shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                id="manual-blow-button"
              >
                Manual Blow 🌬️
              </button>
            </div>

            {micActive && (
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                <div
                  className="bg-sky-500 h-full transition-all duration-75"
                  style={{ width: `${micVolume}%` }}
                />
              </div>
            )}
            <p className="text-xs text-pink-400 font-medium">
              🎙️ Try blowing softly into your microphone, or click "Manual Blow"!
            </p>
          </div>
        )}

        {candlesBlown && !cakeCut && (
          <div className="space-y-3">
            <button
              onClick={handleCutCake}
              className="px-6 py-3 w-full bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-full font-fredoka font-semibold shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="cut-cake-button"
            >
              🎂 Cut the Cake!
            </button>
            <p className="text-xs text-pink-400 font-medium">Blowout complete! Now slice the cake and make a wish.</p>
          </div>
        )}

        {cakeCut && (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 bg-gradient-to-r from-pink-50 to-amber-50 rounded-2xl border border-pink-100/50"
          >
            <Sparkles size={20} className="text-amber-400 mx-auto animate-spin mb-1" />
            <h4 className="font-fredoka text-lg text-rose-600 font-bold">"Make a wish... today is your day." ✨</h4>
            <p className="text-xs text-pink-500 leading-relaxed mt-1">
              Your cake is sliced! The beautiful melody is playing just for you. Happy birthday, My favorite Sakha!
            </p>
            <button
              onClick={onComplete}
              className="mt-3 px-6 py-2.5 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-full font-fredoka font-medium shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer text-sm"
              id="cake-complete-next-button"
            >
              Next Surprise ➜
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
