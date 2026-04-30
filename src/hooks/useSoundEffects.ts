import { useState } from 'react';
import { SoundEffect } from '../constants';

const AUDIO_MAP: Record<SoundEffect, string[]> = {
  goat: [
    'https://www.myinstants.com/media/sounds/goat-scream.mp3',
  ],
  shatter: [
    'https://www.myinstants.com/media/sounds/glass-shaping-shattering.mp3',
  ],
  trap: [
    'https://www.myinstants.com/media/sounds/vine-boom.mp3',
    'https://www.myinstants.com/media/sounds/vine-boom-sound-effect.mp3',
  ],
  thunder: [
    'https://www.myinstants.com/media/sounds/thunder_crack.mp3',
    'https://www.myinstants.com/media/sounds/thunder-sound-effect.mp3',
  ],
  confetti: [
    'https://www.myinstants.com/media/sounds/party-horn.mp3',
    'https://www.myinstants.com/media/sounds/tada-fanfare-a.mp3',
  ],
  magic: [
    'https://www.myinstants.com/media/sounds/magic-wand.mp3',
    'https://www.myinstants.com/media/sounds/magic.mp3',
  ],
  harden: [
    'https://www.myinstants.com/media/sounds/dj-airhorn-sound-effect-kingbeatz_1.mp3',
    'https://www.myinstants.com/media/sounds/mlg-airhorn.mp3',
  ],
  fanfare: [
    'https://www.myinstants.com/media/sounds/mlg-airhorn.mp3',
    'https://www.myinstants.com/media/sounds/tada-fanfare-a.mp3',
  ],
  cena: [
    'https://www.myinstants.com/media/sounds/john-cena-entrance.mp3',
    'https://www.myinstants.com/media/sounds/and-his-name-is-john-cena-1.mp3',
  ],
  kobeMan: [
    'https://www.myinstants.com/media/sounds/man.mp3',
    'https://www.myinstants.com/media/sounds/yes-sir.mp3',
  ],
  cleveland: [
    'https://www.myinstants.com/media/sounds/this-is-for-you-cleveland.mp3',
    'https://www.myinstants.com/media/sounds/yeah-boy.mp3',
  ],
  bruh: [
    'https://www.myinstants.com/media/sounds/movie_1.mp3',
    'https://www.myinstants.com/media/sounds/bruh.mp3',
  ],
  sadTrombone: [
    'https://www.myinstants.com/media/sounds/sad-trombone.mp3',
    'https://www.myinstants.com/media/sounds/wah-wah-sad-trombone.mp3',
  ],
  crowdGasp: [
    'https://www.myinstants.com/media/sounds/gasp.mp3',
    'https://www.myinstants.com/media/sounds/crowd-gasp.mp3',
  ],
  alien: [
    'https://www.myinstants.com/media/sounds/x-files-theme-song-copy.mp3',
    'https://www.myinstants.com/media/sounds/ufo.mp3',
  ],
  cash: [
    'https://www.myinstants.com/media/sounds/cash-register-sound-effect.mp3',
    'https://www.myinstants.com/media/sounds/cash-register.mp3',
  ],
  windowsError: [
    'https://www.myinstants.com/media/sounds/windows-xp-error.mp3',
    'https://www.myinstants.com/media/sounds/windows-error.mp3',
  ],
};

export function useSoundEffects() {
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem('nbti-muted') === 'true');

  const updateMuted = (muted: boolean) => {
    localStorage.setItem('nbti-muted', String(muted));
    setIsMuted(muted);
  };

  const playSound = (effect: SoundEffect) => {
    if (isMuted) return;
    void playFirstAvailable(AUDIO_MAP[effect] || [], 0);
  };

  return { playSound, isMuted, setIsMuted: updateMuted };
}

async function playFirstAvailable(sources: string[], index: number): Promise<void> {
  const src = sources[index];
  if (!src) return;

    const audio = new Audio(withCacheBust(src));
  audio.volume = 0.24;

  try {
    await audio.play();
  } catch {
    await playFirstAvailable(sources, index + 1);
  }
}

function withCacheBust(src: string) {
  const separator = src.includes('?') ? '&' : '?';
  return `${src}${separator}nbti=${Date.now()}`;
}
