import React from 'react';
import {Audio, staticFile, useVideoConfig} from 'remotion';
import {AUDIO, BGM_TRACKS, BgmTrack, bgmVolumeAt} from '../audio';

// Voice-over sudah diseimbangkan di file (scripts/balance-audio.mjs), jadi diputar apa adanya.
export const VoiceOver: React.FC<{src: string}> = ({src}) => <Audio src={staticFile(src)} />;

// BGM yang mengikuti durasi komposisi otomatis: dipotong di akhir video, diulang jika lebih pendek.
export const Bgm: React.FC<{track?: BgmTrack}> = ({track = AUDIO.bgmTrack}) => {
  const {durationInFrames, fps} = useVideoConfig();
  const fadeIn = Math.round(AUDIO.fadeInSeconds * fps);
  const fadeOut = Math.round(AUDIO.fadeOutSeconds * fps);

  return (
    <Audio
      src={staticFile(BGM_TRACKS[track])}
      volume={(frame) => bgmVolumeAt(frame, durationInFrames, fadeIn, fadeOut)}
      durationInFrames={durationInFrames}
      loop={AUDIO.bgmLoop}
      loopVolumeCurveBehavior="extend"
    />
  );
};
