/**
 * Web Audio API synthesizer for cute game sounds and the Happy Birthday melody
 */

let audioCtx: AudioContext | null = null;
let musicInterval: number | null = null;
let currentNotes: { oscillator: OscillatorNode; gain: GainNode }[] = [];

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Simple synthesizer for custom sound effects
export const playSound = {
  click: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  },

  pop: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  },

  blow: () => {
    try {
      const ctx = getAudioContext();
      // Generate noise for blowing out candles
      const bufferSize = ctx.sampleRate * 0.4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start();
      noise.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  },

  cut: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.31);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  },

  success: () => {
    try {
      const ctx = getAudioContext();
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const now = ctx.currentTime;
      
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.45);
      });
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  },

  sparkle: () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        const freq = 1200 + Math.random() * 800;
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        
        gain.gain.setValueAtTime(0.08, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.16);
      }
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }
};

// "Happy Birthday" melody synth
// Frequency of notes
const NOTES: Record<string, number> = {
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
};

// Birthday song notes & durations (in beats)
const BIRTHDAY_SONG = [
  { note: 'G4', duration: 0.75 },
  { note: 'G4', duration: 0.25 },
  { note: 'A4', duration: 1.0 },
  { note: 'G4', duration: 1.0 },
  { note: 'C5', duration: 1.0 },
  { note: 'B4', duration: 2.0 },
  
  { note: 'G4', duration: 0.75 },
  { note: 'G4', duration: 0.25 },
  { note: 'A4', duration: 1.0 },
  { note: 'G4', duration: 1.0 },
  { note: 'D5', duration: 1.0 },
  { note: 'C5', duration: 2.0 },
  
  { note: 'G4', duration: 0.75 },
  { note: 'G4', duration: 0.25 },
  { note: 'G5', duration: 1.0 },
  { note: 'E5', duration: 1.0 },
  { note: 'C5', duration: 1.0 },
  { note: 'B4', duration: 1.0 },
  { note: 'A4', duration: 1.0 },
  
  { note: 'F5', duration: 0.75 },
  { note: 'F5', duration: 0.25 },
  { note: 'E5', duration: 1.0 },
  { note: 'C5', duration: 1.0 },
  { note: 'D5', duration: 1.0 },
  { note: 'C5', duration: 2.0 },
];

export function startHappyBirthday() {
  try {
    const ctx = getAudioContext();
    stopHappyBirthday();
    
    let noteIndex = 0;
    const tempo = 130; // beats per minute
    const beatDuration = 60 / tempo; // duration of one beat in seconds
    
    const playNextNote = () => {
      if (ctx.state === 'suspended') return;
      const current = BIRTHDAY_SONG[noteIndex];
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const subOsc = ctx.createOscillator(); // Add a warm sub harmony oscillator
      const subGain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(NOTES[current.note], now);
      
      // Warm bass/harmony layer
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(NOTES[current.note] / 2, now); // Octave below
      
      const noteLength = current.duration * beatDuration;
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + noteLength - 0.02);
      
      subGain.gain.setValueAtTime(0, now);
      subGain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + noteLength - 0.02);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + noteLength);
      
      subOsc.start(now);
      subOsc.stop(now + noteLength);
      
      const item = { oscillator: osc, gain: gain };
      const subItem = { oscillator: subOsc, gain: subGain };
      currentNotes.push(item, subItem);
      
      // Clean up notes array
      setTimeout(() => {
        currentNotes = currentNotes.filter(n => n !== item && n !== subItem);
      }, noteLength * 1000 + 100);
      
      // Schedule next note
      noteIndex = (noteIndex + 1) % BIRTHDAY_SONG.length;
      musicInterval = window.setTimeout(playNextNote, noteLength * 1000);
    };
    
    playNextNote();
  } catch (e) {
    console.warn('Melody play failed', e);
  }
}

export function stopHappyBirthday() {
  if (musicInterval) {
    clearTimeout(musicInterval);
    musicInterval = null;
  }
  currentNotes.forEach(note => {
    try {
      note.oscillator.stop();
    } catch (e) {}
  });
  currentNotes = [];
}
