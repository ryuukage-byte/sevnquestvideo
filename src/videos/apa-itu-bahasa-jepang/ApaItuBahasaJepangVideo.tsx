import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Background, Bgm, C, Sfx, VoiceOver, ensureFonts} from '../../shared';
import {FrameCtx, VoCaption} from './kit';
import {Act1_Pembuka, Act2_Huruf, Act3_Kalimat, Act4_Pelajaran} from './scenes';
import {ACTS, SFX_CUES, T, TOTAL_FRAMES} from './timing';

export type ApaItuBahasaJepangVideoProps = {
  captions?: boolean;
  bgm?: boolean;
  voiceover?: boolean;
  sfx?: boolean;
};

// Urutan sama dengan ACTS di timing.ts.
const ACT_COMPONENTS: React.FC[] = [Act1_Pembuka, Act2_Huruf, Act3_Kalimat, Act4_Pelajaran];

// Apa itu bahasa Jepang — 4 babak, 159,16 dtk. Narasi: public/audio/voice/apa-itu-bahasa-jepang-balanced.wav.
// Babak membaca frame ABSOLUT lewat FrameCtx; <Sequence layout="none"> hanya mengatur kapan babak di-mount
// (offset Sequence tidak pernah sampai ke timing babak). Benda yang menyeberang antarbabak mengikuti
// HANDOFF di timing.ts: babak lama berhenti menggambarnya tepat di detik serah-terima, babak baru mulai dari sana.
export const ApaItuBahasaJepangVideo: React.FC<ApaItuBahasaJepangVideoProps> = ({
  captions = true,
  bgm = true,
  voiceover = true,
  sfx = true,
}) => {
  ensureFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {voiceover && <VoiceOver src="audio/voice/apa-itu-bahasa-jepang-balanced.wav" />}
      {bgm && <Bgm />}
      {sfx && SFX_CUES.map((c, i) => <Sfx key={i} name={c.name} at={T(c.at)} volume={c.vol} />)}

      <Background />

      <FrameCtx.Provider value={f}>
        {/* lapisan persisten: belum ada benda yang hidup sepanjang video — serah-terima diatur HANDOFF */}
        {ACTS.map((act, i) => {
          const Comp = ACT_COMPONENTS[i];
          const from = T(act.from);
          return (
            <Sequence key={act.id} from={from} durationInFrames={Math.min(TOTAL_FRAMES, T(act.to)) - from} name={act.name} layout="none">
              <Comp />
            </Sequence>
          );
        })}
        {captions && <VoCaption f={f} />}
      </FrameCtx.Provider>
    </AbsoluteFill>
  );
};
