import React from 'react';
import {C, FPS} from '../../../shared/theme';
import {At, BOUNCY, Big, EASE_IO, HANDOFF, JpLine, PathArrow, RubyKanji, Seg, TransCard, bump, clamp, kf, mix, ps, sp, useF} from '../kit';
import {Actor, Bowl, Flag, Floor, HeroWord, INK, Illo, LetterTile, Shine, Slot, WordBlock, bob, fromBehind, rise, sink} from '../props';

// A2 · Sistem tulisan (29.3–79.9 dtk, ter-mount sampai 80.5). Ketukan = beats.md "A2 · S03" – "A2 · S06".
// Masuk: hero 日本語 diambil alih dari A1 di HANDOFF.a1a2 (540, 700, 180, glow 0).
// Keluar: indeks あ ア 日 + 日本 + Bendera diam tepat di HANDOFF.a2a3 pada 79.9, lalu berhenti digambar.
// Motif babak: Kuas + batu tinta (meja tulis persisten 37.66–79.0, kuas "menulis" hero, あ, ア, 日),
// ubin huruf (fokus di tengah ↔ baris indeks), Bendera, Mangkuk.

const IN = HANDOFF.a1a2;
const OUT = HANDOFF.a2a3;
const PAPER = C.text;

// ───────────────────────────── ilustrasi lokal (Illo + Shine + INK 3 px, token C) ─────────────────────────────
const SW = 3;

const House: React.FC = () => (
  <Illo w={200} h={180}>
    <rect x={26} y={76} width={148} height={104} rx={6} fill={PAPER} stroke={INK} strokeWidth={SW} />
    <rect x={82} y={112} width={38} height={68} rx={4} fill={C.indigo} stroke={INK} strokeWidth={SW} />
    <rect x={40} y={100} width={30} height={30} rx={4} fill={C.goldSoft} stroke={INK} strokeWidth={SW} />
    <rect x={132} y={100} width={30} height={30} rx={4} fill={C.goldSoft} stroke={INK} strokeWidth={SW} />
    <path d="M 0 84 Q 100 -4 200 84 L 186 92 Q 100 22 14 92 Z" fill={C.indigoDeep} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 10 82 Q 100 6 190 82" fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
    <Shine x={44} y={84} w={60} h={8} o={0.4} />
  </Illo>
);

const Torii: React.FC = () => (
  <Illo w={220} h={240}>
    <rect x={44} y={50} width={24} height={190} rx={6} fill={C.hanko} stroke={INK} strokeWidth={SW} />
    <rect x={152} y={50} width={24} height={190} rx={6} fill={C.hanko} stroke={INK} strokeWidth={SW} />
    <rect x={24} y={74} width={172} height={18} rx={5} fill={C.hanko} stroke={INK} strokeWidth={SW} />
    <rect x={100} y={40} width={20} height={36} rx={4} fill={C.hankoDeep} stroke={INK} strokeWidth={SW} />
    <path d="M 0 22 Q 110 42 220 22 L 214 46 Q 110 62 6 46 Z" fill={C.hanko} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 2 10 Q 110 32 218 10 L 220 24 Q 110 44 0 24 Z" fill={C.bgDeep} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={38} y={234} width={36} height={10} rx={4} fill={C.bgDeep} />
    <rect x={146} y={234} width={36} height={10} rx={4} fill={C.bgDeep} />
    <Shine x={50} y={100} w={8} h={90} o={0.3} />
  </Illo>
);

const Sparkle: React.FC<{size?: number}> = ({size = 70}) => (
  <Illo w={size} h={size} line={4}>
    <path
      d={`M ${size / 2} 0 Q ${size * 0.58} ${size * 0.42} ${size} ${size / 2} Q ${size * 0.58} ${size * 0.58} ${size / 2} ${size} Q ${size * 0.42} ${size * 0.58} 0 ${size / 2} Q ${size * 0.42} ${size * 0.42} ${size / 2} 0 Z`}
      fill={C.gold}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <circle cx={size * 0.44} cy={size * 0.42} r={size * 0.06} fill="#ffffff" opacity={0.7} />
  </Illo>
);

/** Gulungan (makimono) indigo dengan rol emas; open 0..1 = terbentang. */
const Scroll: React.FC<{open: number}> = ({open}) => {
  const w = 780;
  const h = 340;
  const half = mix(30, w / 2 - 30, clamp(open));
  return (
    <Illo w={w} h={h}>
      <rect x={w / 2 - half} y={24} width={half * 2} height={h - 48} rx={10} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
      <rect x={w / 2 - half + 16} y={40} width={Math.max(0, half * 2 - 32)} height={h - 80} rx={6} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.5} />
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${w / 2 + d * half} 0)`}>
          <rect x={-18} y={0} width={36} height={h} rx={14} fill={C.gold} stroke={INK} strokeWidth={SW} />
          <rect x={-12} y={-6} width={24} height={16} rx={5} fill={C.goldShadow} stroke={INK} strokeWidth={SW} />
          <rect x={-12} y={h - 10} width={24} height={16} rx={5} fill={C.goldShadow} stroke={INK} strokeWidth={SW} />
          <Shine x={-10} y={20} w={8} h={h - 60} o={0.35} />
        </g>
      ))}
    </Illo>
  );
};

/** Batu tinta (suzuri) — alas kuas. */
const Inkstone: React.FC = () => (
  <Illo w={300} h={96}>
    <rect x={0} y={10} width={300} height={86} rx={28} fill={C.textMuted} stroke={INK} strokeWidth={SW} />
    <rect x={14} y={20} width={272} height={64} rx={22} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <ellipse cx={70} cy={52} rx={40} ry={20} fill={C.bgDeep} stroke={INK} strokeWidth={SW} />
    <ellipse cx={60} cy={46} rx={14} ry={5} fill="#ffffff" opacity={0.3} />
    <Shine x={40} y={14} w={180} h={6} o={0.35} />
  </Illo>
);

/** Kuas: kanvas 56×300, ujung bulu di bawah-tengah (offset +150 dari pusat). */
const Brush: React.FC = () => (
  <Illo w={56} h={300} line={5}>
    <rect x={18} y={0} width={20} height={200} rx={10} fill={C.gold} stroke={INK} strokeWidth={SW} />
    {[40, 110, 170].map((y) => (
      <rect key={y} x={18} y={y} width={20} height={8} fill={C.goldShadow} />
    ))}
    <rect x={14} y={190} width={28} height={26} rx={5} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <path d="M 14 214 Q 6 250 28 300 Q 50 250 42 214 Z" fill={PAPER} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 20 262 Q 28 300 28 300 Q 28 300 36 262 Q 28 270 20 262 Z" fill={C.bgDeep} />
    <Shine x={22} y={10} w={5} h={170} o={0.4} />
  </Illo>
);

/** Bendera Indonesia di tiang (merah = hanko, putih = kertas). */
const IndoFlag: React.FC<{w?: number; wave?: number}> = ({w = 220, wave = 0}) => {
  const ch = w * 0.66;
  const a = Math.sin(wave * 3) * w * 0.035;
  const x0 = 26;
  const y0 = 22;
  const H = y0 + ch + 150;
  return (
    <Illo w={x0 + w} h={H}>
      <rect x={4} y={10} width={16} height={H - 10} rx={8} fill={C.textMuted} stroke={INK} strokeWidth={SW} />
      <circle cx={12} cy={12} r={12} fill={C.gold} stroke={INK} strokeWidth={SW} />
      <path
        d={`M ${x0} ${y0} Q ${x0 + w / 4} ${y0 - a} ${x0 + w / 2} ${y0} T ${x0 + w} ${y0} L ${x0 + w} ${y0 + ch} Q ${x0 + (3 * w) / 4} ${y0 + ch + a} ${x0 + w / 2} ${y0 + ch} T ${x0} ${y0 + ch} Z`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <path
        d={`M ${x0} ${y0} Q ${x0 + w / 4} ${y0 - a} ${x0 + w / 2} ${y0} T ${x0 + w} ${y0} L ${x0 + w} ${y0 + ch / 2} Q ${x0 + (3 * w) / 4} ${y0 + ch / 2 + a} ${x0 + w / 2} ${y0 + ch / 2} T ${x0} ${y0 + ch / 2} Z`}
        fill={C.hanko}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <Shine x={x0 + 14} y={y0 + 10} w={w * 0.4} h={8} o={0.35} />
    </Illo>
  );
};

const Mountain: React.FC = () => (
  <Illo w={200} h={120}>
    <circle cx={160} cy={30} r={18} fill={C.gold} stroke={INK} strokeWidth={SW} />
    <path d="M 0 120 L 70 20 L 140 120 Z" fill={C.indigo} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 80 120 L 135 50 L 200 120 Z" fill={C.indigoDeep} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 52 46 L 70 20 L 88 46 L 78 40 L 70 50 L 62 40 Z" fill={PAPER} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
  </Illo>
);

/** Jembatan lengkung merah — partikel = penghubung antarkata. */
const Bridge: React.FC = () => (
  <Illo w={220} h={110}>
    <path d="M 0 110 Q 110 0 220 110 L 196 110 Q 110 34 24 110 Z" fill={C.hanko} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 10 56 Q 110 -12 210 56" fill="none" stroke={C.hankoDeep} strokeWidth={8} strokeLinecap="round" />
    {[40, 75, 110, 145, 180].map((x) => (
      <line key={x} x1={x} y1={x === 110 ? 22 : x === 75 || x === 145 ? 30 : 44} x2={x} y2={x === 110 ? 48 : x === 75 || x === 145 ? 56 : 72} stroke={C.hankoDeep} strokeWidth={5} strokeLinecap="round" />
    ))}
    <Shine x={70} y={40} w={60} h={6} o={0.35} />
  </Illo>
);

/** Kepingan puzzle emas — akhiran yang menempel di ujung kata. */
const Puzzle: React.FC = () => (
  <Illo w={150} h={120}>
    <path
      d="M 10 20 L 56 20 Q 50 0 75 0 Q 100 0 94 20 L 140 20 L 140 50 Q 160 44 160 66 Q 160 88 140 82 L 140 116 L 10 116 Z"
      fill={C.gold}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <Shine x={22} y={30} w={60} h={10} o={0.45} />
  </Illo>
);

/** Pesawat kecil (menghadap kiri). */
const Plane: React.FC = () => (
  <Illo w={220} h={110}>
    <path d="M 150 50 L 196 4 L 214 8 L 190 54 Z" fill={C.hanko} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 4 64 Q 10 40 50 40 L 200 44 Q 216 56 200 72 L 50 76 Q 12 76 4 64 Z" fill={PAPER} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 90 60 L 150 60 L 110 108 L 86 108 Z" fill={C.indigo} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[60, 84, 108, 132, 156].map((x) => (
      <circle key={x} cx={x} cy={52} r={5} fill={C.indigoDeep} />
    ))}
    <path d="M 10 60 Q 18 48 34 48 L 30 62 Z" fill={C.indigoDeep} />
    <Shine x={50} y={44} w={120} h={5} o={0.5} />
  </Illo>
);

const Globe: React.FC<{spin: number}> = ({spin}) => {
  const s = ((spin % 1) + 1) % 1;
  return (
    <Illo w={150} h={150}>
      <rect x={66} y={124} width={18} height={18} fill={C.textMuted} stroke={INK} strokeWidth={SW} />
      <rect x={36} y={138} width={78} height={12} rx={6} fill={C.goldShadow} stroke={INK} strokeWidth={SW} />
      <circle cx={75} cy={68} r={58} fill={C.indigo} stroke={INK} strokeWidth={SW} />
      <clipPath id="a2globe">
        <circle cx={75} cy={68} r={56} />
      </clipPath>
      <g clipPath="url(#a2globe)">
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${(s + k) * 116} 0)`}>
            <path d="M 10 40 Q 30 24 52 36 Q 60 56 40 70 Q 22 66 10 40 Z" fill={C.matcha} stroke={INK} strokeWidth={SW} />
            <path d="M 60 80 Q 80 70 96 84 Q 92 108 72 112 Q 58 100 60 80 Z" fill={C.matcha} stroke={INK} strokeWidth={SW} />
          </g>
        ))}
      </g>
      <path d="M 14 96 Q 75 150 136 96" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" />
      <Shine x={40} y={28} w={30} h={10} o={0.4} />
    </Illo>
  );
};

const Passport: React.FC = () => (
  <Illo w={110} h={140}>
    <rect x={0} y={0} width={110} height={140} rx={12} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <circle cx={55} cy={58} r={26} fill="none" stroke={C.gold} strokeWidth={5} />
    <path d="M 29 58 L 81 58 M 55 32 Q 40 58 55 84 M 55 32 Q 70 58 55 84" fill="none" stroke={C.gold} strokeWidth={3} />
    <rect x={26} y={100} width={58} height={8} rx={4} fill={C.gold} />
    <Shine x={10} y={10} w={8} h={110} o={0.25} />
  </Illo>
);

const Laptop: React.FC = () => (
  <Illo w={180} h={120}>
    <rect x={24} y={0} width={132} height={92} rx={10} fill={C.textMuted} stroke={INK} strokeWidth={SW} />
    <rect x={34} y={10} width={112} height={72} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <rect x={46} y={24} width={60} height={8} rx={4} fill={C.indigoSoft} />
    <rect x={46} y={40} width={84} height={8} rx={4} fill={C.gold} />
    <rect x={46} y={56} width={44} height={8} rx={4} fill={C.indigoSoft} />
    <path d="M 0 104 L 24 92 L 156 92 L 180 104 L 180 112 Q 180 120 170 120 L 10 120 Q 0 120 0 112 Z" fill={C.textSecondary} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <Shine x={30} y={96} w={80} h={5} o={0.4} />
  </Illo>
);

/** TV tabung: kanvas 440×380, layar (30..330, 110..340). lit = layar menyala; scan = garis pindai 0..1. */
const TV_W = 440;
const TV_H = 380;
const TV_SCREEN = {x: 30, y: 110, w: 300, h: 230};
const Tv: React.FC<{lit: number; scan: number}> = ({lit, scan}) => (
  <Illo w={TV_W} h={TV_H}>
    <line x1={220} y1={80} x2={140} y2={10} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <line x1={220} y1={80} x2={300} y2={14} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <line x1={220} y1={80} x2={140} y2={10} stroke={C.textMuted} strokeWidth={4} strokeLinecap="round" />
    <line x1={220} y1={80} x2={300} y2={14} stroke={C.textMuted} strokeWidth={4} strokeLinecap="round" />
    <circle cx={140} cy={10} r={9} fill={C.gold} stroke={INK} strokeWidth={SW} />
    <circle cx={300} cy={14} r={9} fill={C.gold} stroke={INK} strokeWidth={SW} />
    <rect x={0} y={80} width={440} height={290} rx={40} fill={C.indigo} stroke={INK} strokeWidth={SW} />
    <rect x={TV_SCREEN.x} y={TV_SCREEN.y} width={TV_SCREEN.w} height={TV_SCREEN.h} rx={28} fill={C.bgDeep} stroke={INK} strokeWidth={SW} />
    <rect x={TV_SCREEN.x} y={TV_SCREEN.y} width={TV_SCREEN.w} height={TV_SCREEN.h} rx={28} fill={C.indigoSoft} opacity={0.08 + 0.22 * lit} />
    {lit > 0.01 && <rect x={TV_SCREEN.x + 8} y={TV_SCREEN.y + 10 + scan * (TV_SCREEN.h - 30)} width={TV_SCREEN.w - 16} height={10} rx={5} fill={C.goldSoft} opacity={0.18 * lit} />}
    <circle cx={385} cy={160} r={22} fill={C.gold} stroke={INK} strokeWidth={SW} />
    <circle cx={385} cy={225} r={16} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={362} y={262 + i * 18} width={46} height={7} rx={3} fill={C.indigoDeep} />
    ))}
    <rect x={70} y={362} width={40} height={18} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <rect x={330} y={362} width={40} height={18} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
    <Shine x={TV_SCREEN.x + 18} y={TV_SCREEN.y + 16} w={110} h={12} o={0.25} />
    <Shine x={24} y={96} w={130} h={10} o={0.3} />
  </Illo>
);

/** Lentera merah (Tiongkok). */
const Lantern: React.FC<{swing?: number}> = ({swing = 0}) => (
  <Illo w={150} h={240}>
    <g transform={`rotate(${swing} 75 0)`}>
      <line x1={75} y1={0} x2={75} y2={34} stroke={C.gold} strokeWidth={5} />
      <rect x={45} y={30} width={60} height={20} rx={6} fill={C.gold} stroke={INK} strokeWidth={SW} />
      <ellipse cx={75} cy={112} rx={72} ry={68} fill={C.hanko} stroke={INK} strokeWidth={SW} />
      <path d="M 75 44 Q 30 112 75 180 M 75 44 Q 120 112 75 180 M 75 44 L 75 180" fill="none" stroke={C.hankoDeep} strokeWidth={4} />
      <rect x={45} y={172} width={60} height={20} rx={6} fill={C.gold} stroke={INK} strokeWidth={SW} />
      <path d="M 66 192 L 84 192 L 90 238 L 60 238 Z" fill={C.gold} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={46} cy={86} rx={12} ry={24} fill="#ffffff" opacity={0.3} />
    </g>
  </Illo>
);

/** Matahari yang berubah menjadi piktograf 日. m 0 = matahari bulat bersinar, 1 = kotak dengan garis tengah. */
const SunToHi: React.FC<{m: number; spin: number}> = ({m, spin}) => {
  const S = 300;
  const c = S / 2;
  const w = mix(180, 160, m);
  const h = mix(180, 210, m);
  const rx = mix(90, 22, m);
  const th = 30;
  const hole = (h - th * 3) / 2;
  const rays = 1 - clamp(m * 1.6);
  return (
    <Illo w={S} h={S}>
      {rays > 0.01 &&
        Array.from({length: 8}).map((_, i) => (
          <g key={i} transform={`rotate(${i * 45 + spin} ${c} ${c})`}>
            <rect x={c - 11} y={mix(c - 100, c - 148, rays)} width={22} height={44 * rays} rx={11} fill={C.gold} stroke={INK} strokeWidth={SW} />
          </g>
        ))}
      <rect x={c - w / 2} y={c - h / 2} width={w} height={h} rx={rx} fill={C.gold} stroke={INK} strokeWidth={SW} />
      {m > 0.01 && (
        <g opacity={clamp(m * 1.5)}>
          <rect x={c - w / 2 + th} y={c - h / 2 + th} width={w - th * 2} height={hole} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
          <rect x={c - w / 2 + th} y={c - h / 2 + th * 2 + hole} width={w - th * 2} height={hole} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={SW} />
        </g>
      )}
      <rect x={c - w / 2 + 18} y={c - h / 2 + 14} width={w * 0.4} height={12} rx={6} fill="#ffffff" opacity={0.35} />
    </Illo>
  );
};

// ───────────────────────────── ubin huruf: fokus ↔ indeks ─────────────────────────────
type TP = {x: number; y: number; w: number; h: number; size: number};
const BIG = (x: number): TP => ({x, y: 960, w: 240, h: 280, size: 140});
const FOCUS: TP = {x: 540, y: 560, w: 240, h: 280, size: 150};
const IDX = (i: number): TP => ({x: OUT.index.tiles[i].x, y: OUT.index.y, w: OUT.index.w, h: OUT.index.h, size: OUT.index.size});
const SWAP = 0.6;

const tilePose = (f: number, keys: {at: number; p: TP}[]): TP => {
  let cur = keys[0].p;
  for (let k = 1; k < keys.length; k++) {
    const q = ps(f, keys[k].at, keys[k].at + SWAP, EASE_IO);
    if (q <= 0) break;
    const a = cur;
    const b = keys[k].p;
    cur = {x: mix(a.x, b.x, q), y: mix(a.y, b.y, q), w: mix(a.w, b.w, q), h: mix(a.h, b.h, q), size: mix(a.size, b.size, q)};
  }
  return cur;
};

const TILES = [
  {
    ch: 'あ',
    label: 'Hiragana',
    at: 45.3,
    from: [540, 960] as [number, number],
    keys: [
      {at: 0, p: BIG(240)},
      {at: 49.06, p: FOCUS},
      {at: 59.12, p: IDX(0)},
    ],
    lit: [49.06, 59.12],
    write: 51.75,
  },
  {
    ch: 'ア',
    label: 'Katakana',
    at: 46.14,
    from: [240, 960] as [number, number],
    keys: [
      {at: 0, p: BIG(540)},
      {at: 49.06, p: IDX(1)},
      {at: 59.12, p: FOCUS},
      {at: 70.0, p: IDX(1)},
    ],
    lit: [59.12, 70.0],
    write: 61.0,
  },
  {
    ch: '日',
    ruby: 'にち',
    label: 'Kanji',
    at: 47.08,
    from: [540, 960] as [number, number],
    keys: [
      {at: 0, p: BIG(840)},
      {at: 49.06, p: IDX(2)},
      {at: 70.0, p: FOCUS},
      {at: 77.14, p: IDX(2)},
    ],
    lit: [70.0, 77.14],
    write: 71.4,
  },
];

// ───────────────────────────── kuas: posisi ujung bulu (detik, x, y, rotasi) ─────────────────────────────
const REST: [number, number, number] = [395, 1369, -75];
const B = (at: number, x: number, y: number, r = 25): [number, number, number, number] => [at, x, y, r];
const R = (at: number): [number, number, number, number] => [at, ...REST];
const BRUSH_KEYS: [number, number, number, number][] = [
  R(37.0),
  // W1 · hero 日本語 ditulis (38.04 "sistem penulisannya")
  R(38.04),
  B(38.4, 300, 600),
  B(38.5, 420, 690),
  B(38.62, 340, 720),
  B(38.74, 480, 580),
  B(38.88, 600, 660),
  B(38.98, 520, 720),
  B(39.1, 660, 590),
  B(39.22, 780, 670),
  B(39.35, 700, 730),
  R(39.75),
  // W2 · あ (51.22 "menulis")
  R(51.22),
  B(51.45, 470, 480),
  B(51.56, 610, 490),
  B(51.64, 530, 450),
  B(51.78, 560, 610),
  B(51.88, 610, 520),
  B(51.98, 480, 600),
  B(52.08, 620, 600),
  R(52.45),
  // W3 · ア (60.46 "biasanya digunakan")
  R(60.46),
  B(60.7, 470, 470),
  B(60.84, 610, 470),
  B(60.94, 570, 540),
  B(61.04, 560, 480),
  B(61.2, 490, 620),
  R(61.55),
  // W4 · 日 (70.64 "Kanji merupakan")
  R(70.64),
  B(70.88, 480, 470),
  B(71.0, 480, 615),
  B(71.1, 490, 470),
  B(71.22, 600, 470),
  B(71.34, 600, 615),
  B(71.42, 500, 540),
  B(71.5, 590, 540),
  B(71.58, 500, 612),
  B(71.64, 600, 612),
  R(71.98),
  R(80.0),
];

const brushAt = (f: number) => {
  const x = kf(f, BRUSH_KEYS.map((k) => [k[0], k[1]]));
  const y = kf(f, BRUSH_KEYS.map((k) => [k[0], k[2]]));
  const r = kf(f, BRUSH_KEYS.map((k) => [k[0], k[3]]));
  const rad = (r * Math.PI) / 180;
  // pusat = ujung − offset ujung (0, 150) yang diputar r
  return {x: x + 150 * Math.sin(rad), y: y - 150 * Math.cos(rad), r};
};

// ───────────────────────────── kartu contoh ─────────────────────────────
const CARD_Y = 880;
const ICON_Y = 1135;

/** Kartu contoh: pertama `rise`, berikutnya `fromBehind`; keluar `sink`. */
const Example: React.FC<{
  f: number;
  at: number;
  out: number;
  x: number;
  y?: number;
  segs: Seg[];
  idn?: string;
  from?: [number, number];
  w?: number;
  h?: number;
  size?: number;
  lit?: number;
  dx?: number;
}> = ({f, at, out, x, y = CARD_Y, segs, idn, from, w = 280, h = 210, size = 72, lit = 0, dx = 0}) => {
  const e = from ? null : rise(f, at);
  const b = from ? fromBehind(f, at, from, [x, y]) : null;
  const s = sink(f, out);
  return (
    <At x={(b ? b.x : x) + dx} y={(b ? b.y : y + e!.dy) + s.dy} s={b ? b.s : 1} o={(b ? b.o : e!.o) * s.o}>
      <WordBlock segs={segs} idn={idn} w={w} h={h} size={size} lit={lit} />
    </At>
  );
};

/** Benda gambar kecil: pertama `rise`, berikutnya `fromBehind`; keluar `sink`; bob halus. */
const Thing: React.FC<{f: number; at: number; out: number; x: number; y?: number; from?: [number, number]; seed?: number; children: React.ReactNode}> = ({
  f,
  at,
  out,
  x,
  y = ICON_Y,
  from,
  seed = 0,
  children,
}) => {
  const e = from ? null : rise(f, at);
  const b = from ? fromBehind(f, at, from, [x, y]) : null;
  const s = sink(f, out);
  return (
    <At x={b ? b.x : x} y={(b ? b.y : y + e!.dy) + s.dy + bob(f, seed, 4)} s={b ? b.s : 1} o={(b ? b.o : e!.o) * s.o}>
      {children}
    </At>
  );
};

// ───────────────────────────── babak ─────────────────────────────
export const Act2_Huruf: React.FC = () => {
  const f = useF();
  const t = f / FPS;
  const wave = t;

  // ── S03 · hero 日本語
  const heroX = kf(f, [[39.7, IN.hero.x], [40.3, 790], [45.0, 790], [45.6, 540]]);
  const heroY = kf(f, [[31.52, IN.hero.y], [32.2, 400], [35.6, 400], [36.2, 640], [39.7, 640], [40.3, 600], [45.0, 600], [45.6, 470]]);
  const heroS = kf(f, [[31.52, 1], [32.2, 0.8], [35.6, 0.8], [36.2, 1], [39.7, 1], [40.3, 0.6], [45.0, 0.6], [45.6, 0.7]]);
  const heroPulse = 1 + 0.06 * bump(f, 30.66, 31.2) + 0.05 * bump(f, 42.42, 43.0);
  const heroGlow = Math.max(kf(f, [[37.1, 0], [37.32, 1], [38.0, 0]]), 0.7 * bump(f, 42.42, 43.2), 0.5 * bump(f, 30.66, 31.4));
  const heroOut = sink(f, 48.26);
  const ghost = 1 - 0.75 * ps(f, 38.04, 38.35) * (1 - ps(f, 39.35, 39.45));
  const inkOn = t >= 38.35 && t < 39.45;
  const reveal = ps(f, 38.4, 39.35, (x) => x);

  // Bendera Jepang (29.64) → masuk deretan masyarakat (33.06) → kembali (35.6) → tenggelam (38.04)
  const jf = rise(f, 29.64);
  const jfX = kf(f, [[33.06, 540], [33.6, 680], [35.6, 680], [36.2, 540]]);
  const jfY = kf(f, [[33.06, 1080], [33.6, 1150], [35.6, 1150], [36.2, 1080]]);
  const jfS = kf(f, [[33.06, 1], [33.6, 0.62], [35.6, 0.62], [36.2, 1]]);
  const jfOut = sink(f, 38.04);

  // masyarakat (33.06) + sehari-hari (34.18); keluar 35.6
  const FLOOR = 1260;
  const house = rise(f, 33.06);
  const torii = rise(f, 33.2);
  const actor3 = rise(f, 33.4);
  const bowl3 = fromBehind(f, 34.18, [170, 1170], [250, 740]);
  const hello = fromBehind(f, 34.3, [400, 1130], [660, 730]);
  const out3a = sink(f, 35.6);
  const out3b = sink(f, 35.75);

  // unik (37.32)
  const STARS: [number, number][] = [
    [250, 520],
    [830, 520],
    [290, 800],
    [800, 800],
  ];

  // sistem penulisan (38.04): gulungan + meja tulis
  const scroll = rise(f, 38.04);
  const scrollOpen = ps(f, 38.1, 38.6, EASE_IO);
  const scrollOut = sink(f, 39.7);
  const desk = rise(f, 37.66);
  const deskOut = sink(f, 79.0);
  const brush = brushAt(f);

  // alfabet (39.7–43.4)
  const indo = rise(f, 40.6);
  const abcOut = sink(f, 43.4);
  const three = sp(f, 43.4, BOUNCY);
  const threeX = kf(f, [[45.0, 790], [45.5, 540]]);
  const threeK = 1 - 0.4 * ps(f, 45.3, 45.6) - 0.6 * ps(f, 46.0, 46.25, EASE_IO);

  // ── S04 · hiragana
  const watashi = rise(f, 56.1);
  const watashiOut = sink(f, 58.9);
  const actor4 = rise(f, 56.1);
  const trans4 = sp(f, 57.24);

  // ── S05 · katakana
  const planeP = ps(f, 61.7, 62.9, (x) => x);
  const cardIn = sp(f, 61.82);
  const tv = rise(f, 66.62);
  const tvOut = sink(f, 69.22);
  const tvLit = ps(f, 67.68, 68.0);
  const trans5 = sp(f, 67.68);

  // ── S06 · kanji
  const lantern = rise(f, 72.44);
  const lanternOut = sink(f, 73.6);
  const path6 = ps(f, 72.6, 73.0);
  const pathO = 1 - ps(f, 73.14, 73.4);
  const sun = rise(f, 75.85);
  const morph = ps(f, 76.34, 76.9, EASE_IO);
  const sunX = kf(f, [[77.3, 540], [77.94, OUT.nihon.x - OUT.nihon.size / 2]]);
  const sunY = kf(f, [[77.3, 880], [77.94, OUT.nihon.y]]);
  const sunS = kf(f, [[77.3, 1], [77.94, 0.82]]);
  const sunO = 1 - ps(f, 77.94, 78.2);
  const trans6 = sp(f, 76.4);
  const nihonP = sp(f, 77.94);
  const settle = ps(f, 79.5, OUT.at);
  const nihonS = mix(0.7 + 0.3 * nihonP, 1, settle);
  const nihonO = mix(Math.min(1, nihonP * 2), 1, settle);
  const nihonGlow = kf(f, [[77.94, 0], [78.2, 0.8], [79.0, 0.3], [79.6, 0]]);
  const flagFb = fromBehind(f, 78.94, [OUT.nihon.x, OUT.nihon.y], [OUT.flag.x, OUT.flag.y]);
  const flagX = mix(flagFb.x, OUT.flag.x, settle);
  const flagY = mix(flagFb.y, OUT.flag.y, settle);
  const flagS = mix(flagFb.s, 1, settle);
  const flagO = t >= 78.94 ? mix(flagFb.o, 1, settle) : 0;

  return (
    <>
      {/* ═════════ S03 ═════════ */}
      {/* gulungan di belakang hero */}
      <At y={650 + scroll.dy + scrollOut.dy} o={scroll.o * scrollOut.o}>
        <Scroll open={scrollOpen} />
      </At>

      {/* bendera Jepang */}
      <At x={jfX} y={jfY + jf.dy + jfOut.dy} s={jfS} o={jf.o * jfOut.o}>
        <Flag w={280} pole wave={wave} />
      </At>

      {/* masyarakat: yang keluar dari belakang digambar lebih dulu */}
      <At x={bowl3.x} y={bowl3.y + out3a.dy + bob(f, 1, 4)} s={bowl3.s} o={bowl3.o * out3a.o}>
        <Bowl w={200} chopsticks />
      </At>
      <At x={hello.x} y={hello.y + out3a.dy} s={hello.s} o={hello.o * out3a.o}>
        <WordBlock segs={[{t: 'こんにちは', hl: {color: C.gold, at: 34.7}}]} idn="halo" w={440} h={190} size={64} />
      </At>
      <At x={170} y={FLOOR - 107 + house.dy + out3b.dy} o={house.o * out3b.o}>
        <House />
      </At>
      <At x={400} y={FLOOR - 137 + torii.dy + out3b.dy} o={torii.o * out3b.o}>
        <Torii />
      </At>
      <Floor y={FLOOR} x0={80} x1={1000} o={house.o * out3b.o * 0.9} />
      <Actor
        x={880}
        y={FLOOR}
        h={300}
        expression="happy"
        bubble={t >= 34.18 && t < 35.5 ? 'exclamation' : undefined}
        dy={actor3.dy + out3b.dy}
        o={actor3.o * out3b.o}
        sway={3}
      />

      {/* hero: lapisan bayangan + lapisan tinta yang ditulis kuas */}
      {t >= IN.at && (
        <At x={heroX} y={heroY + heroOut.dy} s={heroS * heroPulse} o={heroOut.o * ghost}>
          <HeroWord size={IN.hero.size} hl={ps(f, 30.66, 31.0)} glow={heroGlow} />
        </At>
      )}
      {inkOn && (
        <At x={heroX} y={heroY} s={heroS} style={{clipPath: `inset(-80px ${(1 - reveal) * 100}% -40px -40px)`}}>
          <HeroWord size={IN.hero.size} hl={1} glow={0.4} />
        </At>
      )}

      {/* kilau "unik" */}
      {STARS.map(([x, y], i) => {
        const p = sp(f, 37.32 + i * 0.06, BOUNCY);
        const q = ps(f, 37.95, 38.2);
        return (
          <At key={i} x={x} y={y} s={p * (1 - q)} r={(t - 37.32) * 90 * (i % 2 ? -1 : 1)} o={Math.min(1, p * 2) * (1 - q)}>
            <Sparkle size={i % 2 ? 56 : 74} />
          </At>
        );
      })}

      {/* Indonesia + alfabet */}
      <At x={290} y={640 + indo.dy + abcOut.dy} o={indo.o * abcOut.o}>
        <IndoFlag w={220} wave={wave} />
      </At>
      {['A', 'B', 'C'].map((ch, i) => {
        const r = rise(f, 41.6 + i * 0.1);
        return (
          <At key={ch} x={170 + i * 125} y={960 + r.dy + abcOut.dy} o={r.o * abcOut.o}>
            <LetterTile ch={ch} w={110} h={130} size={76} />
          </At>
        );
      })}

      {/* ═════════ ubin あ ア 日 (fokus ↔ indeks) ═════════ */}
      {/* slot putus-putus di indeks saat ubinnya sedang di tengah */}
      {t < OUT.at &&
        TILES.map((tl, i) => {
          const p = tilePose(f, tl.keys);
          const o = t < 49.06 ? 0 : ps(f, 49.06, 49.5) * clamp((p.y - OUT.index.y) / 140);
          return (
            <At key={'slot' + i} x={IDX(i).x} y={OUT.index.y} o={o}>
              <Slot w={OUT.index.w} h={OUT.index.h} radius={26} />
            </At>
          );
        })}
      {t < OUT.at &&
        [2, 1, 0].map((i) => {
          const tl = TILES[i];
          const p = tilePose(f, tl.keys);
          const fb = fromBehind(f, tl.at, tl.from, [tl.keys[0].p.x, tl.keys[0].p.y]);
          const early = t < 49.06;
          const lit = Math.min(1, ps(f, tl.lit[0], tl.lit[0] + 0.3) * (1 - ps(f, tl.lit[1] - 0.3, tl.lit[1])) * 0.7 + 0.3 * bump(f, tl.write - 0.5, tl.write + 0.6));
          const titleBump = 1 + 0.08 * bump(f, i === 0 ? 49.06 : i === 1 ? 59.12 : 70.0, (i === 0 ? 49.06 : i === 1 ? 59.12 : 70.0) + 0.5);
          return (
            <At
              key={tl.ch}
              x={early ? fb.x : p.x}
              y={early ? fb.y : p.y}
              s={(early ? fb.s : 1) * (p.w > 200 ? titleBump : 1)}
              o={early ? fb.o : 1}
              z={p.w > 200 && !early ? 3 : 1}
            >
              <LetterTile ch={tl.ch} ruby={tl.ruby} w={p.w} h={p.h} size={p.size} label={p.w > 200 ? tl.label : undefined} lit={t < 49.06 ? 0 : lit} />
            </At>
          );
        })}

      {/* angka 3 (43.4) → pecah jadi ubin */}
      <At x={threeX} y={960} s={three * threeK} o={Math.min(1, three * 2) * (threeK > 0.03 ? 1 : 0)}>
        <Big size={340} color={C.gold} glow={0.6}>
          3
        </Big>
      </At>

      {/* ═════════ S04 · hiragana ═════════ */}
      <Thing f={f} at={54.0} out={55.4} x={860} from={[540, ICON_Y]} seed={3}>
        <Puzzle />
      </Thing>
      <Thing f={f} at={53.1} out={55.4} x={540} from={[220, ICON_Y]} seed={2}>
        <Bridge />
      </Thing>
      <Thing f={f} at={51.86} out={55.4} x={220} seed={1}>
        <Mountain />
      </Thing>
      <Example f={f} at={53.84} out={55.3} x={860} segs={[{t: '〜ます', hl: {color: C.gold, at: 54.34}}]} idn="akhiran" from={[540, CARD_Y]} />
      <Example f={f} at={52.94} out={55.3} x={540} segs={[{t: 'は', c: C.gold}]} idn="partikel" from={[220, CARD_Y]} />
      <Example f={f} at={51.62} out={55.3} x={220} segs={[{t: 'やま'}]} idn="gunung" />
      <At y={CARD_Y + watashi.dy + watashiOut.dy} o={watashi.o * watashiOut.o}>
        <WordBlock segs={[{t: 'わたし', hl: {color: C.gold, at: 56.3}}]} w={520} h={210} size={110} />
      </At>
      <Floor y={1420} x0={720} x1={1010} o={actor4.o * watashiOut.o * 0.9} />
      <Actor
        x={870}
        y={1420}
        h={300}
        expression={t >= 57.24 ? 'confident' : 'happy'}
        bubble={t >= 57.24 ? 'exclamation' : undefined}
        lean={-6 * ps(f, 57.24, 57.5)}
        dy={actor4.dy + watashiOut.dy}
        o={actor4.o * watashiOut.o}
        sway={2}
      />
      <At x={420} y={1180 + watashiOut.dy} s={0.94 + 0.06 * trans4} o={Math.min(1, trans4 * 2) * watashiOut.o}>
        <TransCard text="saya" w={460} />
      </At>

      {/* ═════════ S05 · katakana ═════════ */}
      <Thing f={f} at={64.86} out={65.85} x={870} from={[540, ICON_Y]} seed={6}>
        <Laptop />
      </Thing>
      <Thing f={f} at={63.72} out={65.85} x={540} from={[210, ICON_Y]} seed={5}>
        <Passport />
      </Thing>
      <Thing f={f} at={62.64} out={65.85} x={210} seed={4}>
        <Globe spin={t * 0.35} />
      </Thing>
      <Example f={f} at={64.44} out={65.74} x={860} w={320} size={40} segs={[{t: 'コンピューター'}]} idn="komputer" from={[540, CARD_Y]} />
      <Example f={f} at={63.46} out={65.74} x={540} w={300} size={64} segs={[{t: 'アンナ'}]} idn="Anna" from={[210, CARD_Y]} />
      {t >= 61.82 && (
        <At x={mix(1240, 210, cardIn)} y={CARD_Y + sink(f, 65.74).dy} o={sink(f, 65.74).o} r={(1 - Math.min(1, cardIn)) * 8}>
          <WordBlock segs={[{t: 'コーヒー'}]} idn="kopi" w={300} h={210} size={60} />
        </At>
      )}
      {planeP > 0 && planeP < 1 && (
        <At x={mix(1260, -220, planeP)} y={mix(780, 640, planeP) + Math.sin(planeP * Math.PI * 2) * 16} r={-6}>
          <Plane />
        </At>
      )}

      {/* TV テレビ */}
      <At y={930 + tv.dy + tvOut.dy + bob(f, 7, 3)} o={tv.o * tvOut.o}>
        <Tv lit={tvLit} scan={(t * 0.6) % 1} />
      </At>
      <At
        x={540 + TV_SCREEN.x + TV_SCREEN.w / 2 - TV_W / 2}
        y={930 + TV_SCREEN.y + TV_SCREEN.h / 2 - TV_H / 2 + tv.dy + tvOut.dy + bob(f, 7, 3)}
        o={tv.o * tvOut.o * ps(f, 66.7, 66.95)}
      >
        <JpLine f={f} segs={[{t: 'テレビ', hl: {color: C.gold, at: 66.8}, c: tvLit > 0.5 ? C.goldSoft : C.text}]} size={84} glow={tvLit} />
      </At>
      <At x={650} y={1250 + tvOut.dy} s={0.94 + 0.06 * trans5} o={Math.min(1, trans5 * 2) * tvOut.o}>
        <TransCard text="televisi" w={440} />
      </At>

      {/* ═════════ S06 · kanji ═════════ */}
      <PathArrow d="M 250 830 Q 262 640 402 590" p={path6} o={pathO} dashed width={12} head={[402, 590, -20]} />
      <At x={190} y={950 + lantern.dy + lanternOut.dy} o={lantern.o * lanternOut.o}>
        <Lantern swing={Math.sin(t * 2.4) * 5} />
      </At>
      <Thing f={f} at={73.72} out={75.5} x={860} y={1170} from={[540, 900]} seed={8}>
        <Bowl w={200} chopsticks />
      </Thing>
      <Example
        f={f}
        at={73.14}
        out={75.45}
        x={540}
        y={900}
        w={520}
        h={240}
        size={110}
        segs={[{t: '食', r: 'た', hl: {color: C.gold, at: 74.96}}, {t: 'べる'}]}
        idn="makan"
        lit={0.4 * ps(f, 74.26, 74.5)}
      />
      {t >= 75.85 && sunO > 0 && (
        <At x={sunX} y={sunY + sun.dy} s={sunS} o={sun.o * sunO}>
          <SunToHi m={morph} spin={t * 12} />
        </At>
      )}
      <At y={1150 + sink(f, 77.6).dy} s={0.94 + 0.06 * trans6} o={Math.min(1, trans6 * 2) * sink(f, 77.6).o}>
        <TransCard text="matahari" w={420} />
      </At>

      {/* 日本 + Bendera (serah-terima ke A3 tepat di 79.9) */}
      {t < OUT.at && (
        <>
          <At x={flagX} y={flagY} s={flagS} o={flagO}>
            <Flag w={OUT.flag.w} wave={wave} />
          </At>
          <At x={OUT.nihon.x} y={OUT.nihon.y} s={nihonS} o={t >= 77.94 ? nihonO : 0}>
            <RubyKanji k={OUT.nihon.text} ruby={OUT.nihon.ruby} size={OUT.nihon.size} glow={nihonGlow} />
          </At>
        </>
      )}

      {/* ═════════ meja tulis + kuas (37.66–79.0) ═════════ */}
      <At x={230} y={1350 + desk.dy + deskOut.dy} o={desk.o * deskOut.o}>
        <Inkstone />
      </At>
      <At x={brush.x} y={brush.y + desk.dy + deskOut.dy} r={brush.r} o={desk.o * deskOut.o} z={6}>
        <Brush />
      </At>
    </>
  );
};
