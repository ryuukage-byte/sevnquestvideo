import React, {createContext, useContext, useId} from 'react';
import {interpolate, spring} from 'remotion';
import {BOUNCY, EASE, EASE_IN, EASE_IO, SPRING, clamp, pop, prog} from '../../shared/anim';
import {Surface} from '../../shared/components/ui';
import {C, FONT, FPS, SAFE} from '../../shared/theme';
import {CUES} from './timing';

// Kit video "Apa itu bahasa Jepang" (diturunkan dari src/videos/kanji-arah/kit.tsx).
// Pekerja babak memakai file ini apa adanya; benda khusus babak ditulis di file babaknya sendiri.

// ───────────────────────────── waktu ─────────────────────────────
// Semua babak membaca frame ABSOLUT video lewat context (bukan useCurrentFrame, yang di dalam <Sequence>
// bergeser), jadi setiap anchor di kode = detik narasi di beats.md.
export const FrameCtx = createContext(0);
export const useF = () => useContext(FrameCtx);
/** detik absolut saat ini */
export const useSec = () => useContext(FrameCtx) / FPS;

const lin = (t: number) => t;

/** progress 0..1 antara detik a dan b */
export const ps = (f: number, a: number, b: number, e: (t: number) => number = EASE) =>
  prog(f, a * FPS, Math.max(1, (b - a) * FPS), e);

/** pegas 0 → 1 (boleh lewat 1) yang mulai di detik `at`. cfg: SPRING (UI) / BOUNCY (kata besar, stempel) */
export const sp = (f: number, at: number, cfg = SPRING) => pop(f, FPS, at * FPS, cfg);

/** hadir di antara a..b dengan fade masuk/keluar (detik) */
export const io = (f: number, a: number, b: number, inS = 0.2, outS = 0.2) =>
  Math.min(ps(f, a, a + inS, lin), 1 - ps(f, b - outS, b, lin));

/** denyut 0 → 1 → 0 antara detik a dan b */
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * clamp((f / FPS - a) / (b - a)));

/** keyframe [detik, nilai] dengan easing (default EASE_IO = perpindahan/kamera) */
export const kf = (f: number, keys: [number, number][], e: (t: number) => number = EASE_IO) =>
  interpolate(
    f,
    keys.map((k) => k[0] * FPS),
    keys.map((k) => k[1]),
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e},
  );

/** warna token + alpha: hexA(C.gold, 0.13) */
export const hexA = (hex: string, a: number) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export {BOUNCY, EASE, EASE_IN, EASE_IO, SPRING, clamp};
export {T, HANDOFF} from './timing';

// ───────────────────────────── tata letak ─────────────────────────────
/** Elemen yang ditambatkan di titik tengahnya pada kanvas 1080×1920. r = rotasi (deg), z = zIndex. */
export const At: React.FC<{
  x?: number;
  y: number;
  s?: number;
  o?: number;
  r?: number;
  z?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x = 540, y, s = 1, o = 1, r = 0, z, style, children}) =>
  o <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`,
        opacity: Math.min(1, o),
        zIndex: z,
        ...style,
      }}
    >
      {children}
    </div>
  );

// ───────────────────────────── tipografi kinetik ─────────────────────────────
/** Kata/angka kinetik besar (FONT.display 800). Satu-satunya teks yang boleh melayang tanpa wadah. */
export const Big: React.FC<{size: number; color?: string; glow?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  size,
  color = C.text,
  glow = 0,
  children,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT.display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: -size * 0.01,
      color,
      whiteSpace: 'nowrap',
      textShadow:
        glow > 0.01 ? `0 0 ${size * 0.3 * glow}px ${hexA(C.gold, 0.55 * glow)}, 0 8px 30px rgba(0,0,0,0.65)` : '0 8px 30px rgba(0,0,0,0.65)',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Kata-kata naik dari balik mask pada detik masing-masing; `out` = detik semua kata turun keluar. */
export const MaskWords: React.FC<{
  f: number;
  words: {t: string; at: number; color?: string}[];
  size: number;
  out?: number;
  style?: React.CSSProperties;
}> = ({f, words, size, out, style}) => {
  const exit = out === undefined ? 0 : ps(f, out, out + 0.25, EASE_IN);
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        columnGap: size * 0.26,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.04,
        whiteSpace: 'nowrap',
        textShadow: '0 8px 30px rgba(0,0,0,0.6)',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = sp(f, w.at, {damping: 20, stiffness: 150, mass: 0.8});
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.16, marginBottom: -size * 0.16}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 125 - exit * 125}%)`, color: w.color ?? C.text}}>{w.t}</span>
          </span>
        );
      })}
    </div>
  );
};

// ───────────────────────────── aksara Jepang ─────────────────────────────
const rubyStyle = (size: number): React.CSSProperties => ({
  position: 'absolute',
  left: '50%',
  bottom: '100%',
  transform: 'translateX(-50%)',
  fontFamily: FONT.jp,
  fontSize: Math.max(22, size * 0.28),
  fontWeight: 700,
  lineHeight: 1,
  letterSpacing: 1,
  color: C.gold,
  whiteSpace: 'nowrap',
  textShadow: '0 2px 8px rgba(0,0,0,0.8)',
});

const jpShadow = (size: number, glow: number) =>
  glow > 0.01 ? `0 0 ${size * 0.3 * glow}px ${hexA(C.gold, 0.6 * glow)}, 0 6px 18px rgba(0,0,0,0.7)` : '0 6px 18px rgba(0,0,0,0.7)';

/** Satu aksara (kana/kanji) selebar 1em, furigana emas opsional di atasnya. */
export const Kana: React.FC<{ch: string; ruby?: string; size: number; color?: string; glow?: number; style?: React.CSSProperties}> = ({
  ch,
  ruby,
  size,
  color = C.text,
  glow = 0,
  style,
}) => (
  <span
    style={{
      position: 'relative',
      display: 'inline-block',
      width: size * Math.max(1, [...ch].length),
      textAlign: 'center',
      fontFamily: FONT.jp,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      color,
      textShadow: jpShadow(size, glow),
      ...style,
    }}
  >
    {ruby && <span style={{...rubyStyle(size), marginBottom: size * 0.06}}>{ruby}</span>}
    {ch}
  </span>
);

/** Kata kanji (boleh >1 aksara, mis. 日本語) dengan furigana emas di atasnya dan okurigana opsional di kanan. */
export const RubyKanji: React.FC<{k: string; ruby: string; okuri?: string; size: number; color?: string; glow?: number}> = ({
  k,
  ruby,
  okuri,
  size,
  color = C.text,
  glow = 0,
}) => (
  <div style={{position: 'relative', width: size * [...k].length, height: size, fontFamily: FONT.jp}}>
    <div style={{...rubyStyle(size), fontWeight: 800, letterSpacing: 2, marginBottom: size * 0.04}}>{ruby}</div>
    <div style={{fontWeight: 900, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', textAlign: 'center', textShadow: jpShadow(size, glow)}}>{k}</div>
    {okuri && (
      <div style={{position: 'absolute', left: '100%', bottom: size * 0.04, marginLeft: size * 0.02, fontWeight: 900, fontSize: size * 0.4, lineHeight: 1, color: C.textSecondary}}>
        {okuri}
      </div>
    )}
  </div>
);

// ───────────────────────────── kalimat Jepang ─────────────────────────────
export interface Seg {
  t: string;
  /** furigana untuk seluruh segmen (wajib bila segmen berisi kanji) */
  r?: string;
  /** sorotan: kotak warna 13% + garis bawah 6 px, wipe dari kiri pada detik `at` */
  hl?: {color: string; at: number};
  /** warna teks tetap (tanpa sorotan) */
  c?: string;
  /** detik segmen muncul (pegas naik); tanpa = langsung tampil */
  in?: number;
}

/** Satu baris kalimat Jepang; tiap aksara 1em, furigana di atas segmen kanji, sorotan `hl` wipe dari kiri. */
export const JpLine: React.FC<{f: number; segs: readonly Seg[]; size: number; glow?: number}> = ({f, segs, size, glow = 0}) => (
  <div style={{display: 'flex', alignItems: 'flex-end', fontFamily: FONT.jp, fontWeight: 900, fontSize: size, lineHeight: 1}}>
    {segs.map((s, i) => {
      const w = s.hl ? ps(f, s.hl.at, s.hl.at + 0.35, EASE) : 0;
      const enter = s.in === undefined ? 1 : sp(f, s.in);
      return (
        <span
          key={i}
          style={{
            position: 'relative',
            display: 'inline-block',
            width: size * [...s.t].length,
            textAlign: 'center',
            color: s.hl && w > 0 ? s.hl.color : s.c ?? C.text,
            whiteSpace: 'nowrap',
            opacity: clamp(enter * 2),
            transform: `translateY(${(1 - enter) * size * 0.5}px)`,
          }}
        >
          {s.hl && w > 0 && (
            <span style={{position: 'absolute', left: -4, right: -4, top: -6, bottom: -10, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`}}>
              <span style={{position: 'absolute', inset: 0, borderRadius: 10, background: hexA(s.hl.color, 0.13)}} />
              <span style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, borderRadius: 3, background: s.hl.color}} />
            </span>
          )}
          {s.r && <span style={{...rubyStyle(size), fontSize: Math.max(22, size * 0.32), marginBottom: size * 0.08}}>{s.r}</span>}
          <span style={{position: 'relative', textShadow: jpShadow(size, glow)}}>{s.t}</span>
        </span>
      );
    })}
  </div>
);

/** Kartu terjemahan: elevated + border emas 50% + tab emas 140×6 di tepi atas. */
export const TransCard: React.FC<{text: string; w?: number; h?: number; size?: number}> = ({text, w = 960, h = 130, size = 42}) => {
  return (
    <Surface tone="elevated" radius={36} border={`2px solid ${hexA(C.gold, 0.5)}`} style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', left: w / 2 - 70, top: -3, width: 140, height: 6, borderRadius: 3, background: C.gold}} />
      <div style={{fontFamily: FONT.body, fontWeight: 800, fontSize: size, color: C.text, whiteSpace: 'nowrap'}}>{text}</div>
    </Surface>
  );
};

// ───────────────────────────── mesin glyph ─────────────────────────────
// Satu kata = sekumpulan glyph ber-ID tetap. Tiap tahap menyebut glyph mana yang hadir; glyph dengan ID sama
// tidak dirender ulang, cuma berpindah (SEVNQUEST §10.4).
export interface Pose {
  x: number;
  y: number;
  s: number;
  o: number;
}
type Origin = {x: number; y: number; s: number};

export interface GKey {
  at: number;
  dur?: number;
  row: string[];
  size: number;
  cy: number;
  cx?: number;
  snap?: boolean;
  stagger?: number;
  enter?: [dx: number, dy: number];
  from?: Record<string, Origin>;
  to?: Record<string, Origin>;
}

const rowPoses = (k: GKey): Record<string, Pose> => {
  const out: Record<string, Pose> = {};
  const x0 = (k.cx ?? 540) - (k.row.length * k.size) / 2;
  k.row.forEach((id, i) => {
    out[id] = {x: x0 + (i + 0.5) * k.size, y: k.cy, s: k.size, o: 1};
  });
  return out;
};

export const glyphPoses = (keys: GKey[], f: number): Record<string, Pose> => {
  let state: Record<string, Pose> = {};
  for (const k of keys) {
    const at = k.at * FPS;
    if (f < at) break;
    const target = rowPoses(k);
    const dur = (k.dur ?? 0.55) * FPS;
    const next: Record<string, Pose> = {};
    const ids = Object.keys(state).concat(Object.keys(target).filter((id) => !(id in state)));
    let enterIdx = 0;
    for (const id of ids) {
      const a = state[id];
      const b = target[id];
      const entering = !a && !!b;
      const lf = f - at - (entering ? enterIdx++ * (k.stagger ?? 0) * FPS : 0);
      const p = k.snap
        ? lf < 0
          ? 0
          : spring({frame: lf, fps: FPS, config: {damping: 12, stiffness: 200, mass: 0.7}})
        : prog(lf, 0, dur, entering ? EASE : EASE_IO);
      if (a && b) {
        next[id] = {x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p), o: 1};
      } else if (b) {
        const o = k.from?.[id] ?? {x: b.x + (k.enter?.[0] ?? 0), y: b.y + (k.enter?.[1] ?? b.s * 0.5), s: b.s};
        next[id] = {x: mix(o.x, b.x, p), y: mix(o.y, b.y, p), s: mix(o.s, b.s, p), o: clamp(p * 2.4)};
      } else if (a) {
        const q = prog(f - at, 0, dur * 0.55, EASE_IN);
        if (q < 1) {
          const d = k.to?.[id] ?? {x: a.x, y: a.y + a.s * 0.6, s: a.s};
          next[id] = {x: mix(a.x, d.x, q), y: mix(a.y, d.y, q), s: mix(a.s, d.s, q), o: 1 - q};
        }
      }
    }
    state = next;
  }
  return state;
};

export const Glyphs: React.FC<{
  poses: Record<string, Pose>;
  chars: Record<string, {ch: string; ruby?: string}>;
  color: (id: string) => string;
}> = ({poses, chars, color}) => (
  <>
    {Object.keys(poses).map((id) => {
      const p = poses[id];
      return (
        <div key={id} style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: p.o}}>
          <Kana ch={chars[id].ch} ruby={chars[id].ruby} size={p.s} color={color(id)} />
        </div>
      );
    })}
  </>
);

// ───────────────────────────── benang & jalur ─────────────────────────────
export interface Thread {
  from: [number, number];
  to: [number, number];
  /** 0..1 tergambar */
  p: number;
  o?: number;
  color?: string;
  /** titik berjalan 0..1 sepanjang benang */
  dot?: number;
}

/** Benang penghubung §5: putus-putus 4 px "14 12", titik padat di pangkal, cincin di ujung. Koordinat kanvas. */
export const Threads: React.FC<{lines: Thread[]}> = ({lines}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}>
    {lines.map((l, i) => {
      if (l.p <= 0.001 || (l.o ?? 1) <= 0.001) return null;
      const [x0, y0] = l.from;
      const x1 = mix(x0, l.to[0], l.p);
      const y1 = mix(y0, l.to[1], l.p);
      const color = l.color ?? C.gold;
      return (
        <g key={i} opacity={l.o ?? 1}>
          <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray="14 12" strokeOpacity={0.85} />
          <circle cx={x0} cy={y0} r={7} fill={color} />
          <circle cx={x1} cy={y1} r={9} fill={C.bg} stroke={color} strokeWidth={4} />
          {l.dot !== undefined && l.dot > 0 && l.dot < 1 && (
            <circle cx={mix(x0, l.to[0], l.dot)} cy={mix(y0, l.to[1], l.dot)} r={11} fill={C.goldSoft} style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
          )}
        </g>
      );
    })}
  </svg>
);

/**
 * Garis panah ber-outline putih yang tergambar sepanjang path SVG (koordinat kanvas absolut).
 * `head` = [x, y, rotasi deg] kepala panah; `dashed` = jalur putus-putus (cabang "mulai dari mana").
 */
export const PathArrow: React.FC<{d: string; p: number; color?: string; o?: number; head?: [number, number, number]; width?: number; dashed?: boolean}> = ({
  d,
  p,
  color = C.gold,
  o = 1,
  head,
  width = 16,
  dashed,
}) => {
  const id = 'pa' + useId().replace(/[^a-zA-Z0-9]/g, '');
  if (p <= 0.001 || o <= 0.001) return null;
  const headOn = head ? clamp((p - 0.85) / 0.15) : 0;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none', opacity: o}}>
      <defs>
        <filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="fat" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="fat" operator="in" result="rim" />
          <feGaussianBlur in="fat" stdDeviation={7} result="blur" />
          <feOffset in="blur" dy={8} result="drop" />
          <feFlood floodColor="#000000" floodOpacity={0.5} />
          <feComposite in2="drop" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="rim" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {dashed && (
          <mask id={id + 'm'} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <path d={d} fill="none" stroke="#ffffff" strokeWidth={width + 4} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(p)} 1`} />
          </mask>
        )}
      </defs>
      <g filter={`url(#${id})`}>
        {dashed ? (
          <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${width * 1.6} ${width * 1.4}`} mask={`url(#${id}m)`} />
        ) : (
          <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(p)} 1`} />
        )}
        {head && headOn > 0 && (
          <g transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]}) scale(${headOn * (width / 16)})`}>
            <path d="M -8 -30 L 34 0 L -8 30 Z" fill={color} strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

// ───────────────────────────── subtitle (SEVNQUEST §9) ─────────────────────────────
const CAPTION_FONT = '"Plus Jakarta Sans", "Noto Sans JP", sans-serif';

/** y 1470, Plus Jakarta 700/46, tiap kata muncul pada detik ucapannya; *kata kunci* emas 800 + glow emas. */
export const VoCaption: React.FC<{f: number}> = ({f}) => {
  const cue = CUES.find((c) => f >= c.from && f < c.to + 4);
  if (!cue) return null;
  const fade = 1 - prog(f, cue.to - 2, 6, lin);
  const spaced = cue.words.length > 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: SAFE.captionTop,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: spaced ? 13 : 0,
        rowGap: 4,
        fontFamily: CAPTION_FONT,
        fontWeight: 700,
        fontSize: 46,
        lineHeight: 1.24,
        color: C.text,
        textShadow: '0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)',
        opacity: fade,
        zIndex: 80,
      }}
    >
      {cue.words.map((w, i) => {
        const p = prog(f, Math.min(w.at * FPS, cue.to - 6), 6);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${(1 - p) * 14}px)`,
              color: w.hot ? C.gold : C.text,
              fontWeight: w.hot ? 800 : 700,
              textShadow: w.hot ? `0 0 26px ${hexA(C.gold, 0.45)}, 0 3px 18px rgba(0,0,0,0.85)` : undefined,
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
