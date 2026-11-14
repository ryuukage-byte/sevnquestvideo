// Audio bersama untuk semua video SevnQuest (SEVNQUEST.md §1).
// Level tidak diatur di runtime: VO dan BGM sudah diseimbangkan di file oleh
// scripts/balance-audio.mjs (VO −17 LUFS, BGM −31 LUFS → BGM 14 dB di bawah VO).

export const BGM_TRACKS = {
  'what-if-i-call': 'audio/music/bgm-what-if-i-call-balanced.wav',
  'about-you': 'audio/music/bgm-about-you.mp3',
} as const;

export type BgmTrack = keyof typeof BGM_TRACKS;

export const AUDIO = {
  bgmTrack: 'what-if-i-call' as BgmTrack,
  bgmLoop: true, // diulang jika track lebih pendek dari video
  fadeInSeconds: 0,
  fadeOutSeconds: 0,
};

// Pengali volume BGM pada frame tertentu: fade-in/fade-out dari 0 sampai 1 (0 = tanpa fade).
export const bgmVolumeAt = (frame: number, durationInFrames: number, fadeInFrames: number, fadeOutFrames: number) => {
  const fadeIn = fadeInFrames > 0 ? Math.min(1, frame / fadeInFrames) : 1;
  const fadeOut = fadeOutFrames > 0 ? Math.min(1, (durationInFrames - frame) / fadeOutFrames) : 1;
  return Math.max(0, Math.min(fadeIn, fadeOut));
};
