import React, {useId} from 'react';
import {Avatar, AvatarExpressionType} from '../../shared/components/Avatar';
import {Surface} from '../../shared/components/ui';
import {clamp} from '../../shared/anim';
import {C, FONT, FPS} from '../../shared/theme';
import {EASE_IN, JpLine, Kana, RubyKanji, Seg, hexA, mix, ps, sp, useF} from './kit';

// Properti cerita "Apa itu bahasa Jepang". Tiga motif dipakai ulang dari pembuka sampai CTA (beats.md A15):
//   1. Buku (+ Kaca pembesar, Tumpukan kartu)   2. hero 日本語 / ubin huruf   3. balok kata 私は·ご飯を·食べます + Mangkuk
// Benda yang DIGAMBAR dibungkus <Illo> (outline putih + bayangan); wadah TEKS memakai Surface berjahit, tanpa outline putih.

const PAD = 34;
/** garis tepi dalam setiap bentuk (SEVNQUEST §8: 3 px C.bgDeep) */
export const INK = C.bgDeep;
/** putih "kertas" untuk benda gambar (bendera, nasi, halaman) — token terang terdekat */
const PAPER = C.text;

// ───────────────────────────── outline putih ─────────────────────────────
/** Kanvas SVG w×h (koordinat lokal, pusatnya = titik <At>) yang seluruh isinya dilapisi outline putih "stiker". */
export const Illo: React.FC<{w: number; h: number; line?: number; children: React.ReactNode}> = ({w, h, line = 6, children}) => {
  const id = 'il' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={w + PAD * 2} height={h + PAD * 2} viewBox={`${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}`} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <filter id={id} filterUnits="userSpaceOnUse" x={-PAD} y={-PAD} width={w + PAD * 2} height={h + PAD * 2}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={line} result="fat" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="fat" operator="in" result="rim" />
          <feGaussianBlur in="fat" stdDeviation={9} result="blur" />
          <feOffset in="blur" dy={10} result="drop" />
          <feFlood floodColor="#000000" floodOpacity={0.55} />
          <feComposite in2="drop" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="rim" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
};

/** Sorotan mengilap (putih transparan) di dalam Illo — taruh di kiri-atas bentuk. */
export const Shine: React.FC<{x: number; y: number; w: number; h: number; r?: number; o?: number}> = ({x, y, w, h, r, o = 0.28}) => (
  <rect x={x} y={y} width={w} height={h} rx={r ?? Math.min(w, h) / 2} fill="#ffffff" opacity={o} />
);

// ───────────────────────────── gerak ─────────────────────────────
/** Benda pertama: naik dari bawah dengan pegas. → offset y, opacity. */
export const rise = (f: number, at: number, dist = 260) => {
  const p = sp(f, at, {damping: 15, stiffness: 140, mass: 0.8});
  return {dy: (1 - p) * dist, o: clamp(p * 2.5), p};
};

/** Benda berikutnya: keluar dari belakang benda lain (titik asal) menuju tempatnya. Gambar lebih dulu di DOM. */
export const fromBehind = (f: number, at: number, from: [number, number], to: [number, number]) => {
  const p = sp(f, at, {damping: 14, stiffness: 150, mass: 0.7});
  return {x: mix(from[0], to[0], p), y: mix(from[1], to[1], p), s: 0.55 + 0.45 * p, o: clamp(p * 3), p};
};

/** Keluar: tenggelam ke bawah sambil memudar. */
export const sink = (f: number, at: number, dur = 0.4) => {
  const q = ps(f, at, at + dur, EASE_IN);
  return {dy: q * 220, o: 1 - q};
};

/** Keluar: didorong ke samping (dx < 0 kiri, > 0 kanan) dengan EASE_IN. */
export const push = (f: number, at: number, dx: number, dur = 0.45) => {
  const q = ps(f, at, at + dur, EASE_IN);
  return {dx: q * dx, o: 1 - clamp((q - 0.6) / 0.4)};
};

/** Gerak halus naik-turun selama benda diam (px). Jangan dipakai pada teks. */
export const bob = (f: number, seed = 0, amp = 5, speed = 1.6) => Math.sin((f / FPS) * speed + seed * 1.7) * amp;

// ───────────────────────────── karakter ─────────────────────────────
/**
 * Avatar resmi, ditambatkan di telapak kaki: (x, y) = titik di garis lantai.
 * lean = condong (deg, poros di kaki), sway = amplitudo goyang ±deg (maks 4), dy = lompat (px ke atas negatif).
 */
export const Actor: React.FC<{
  x: number;
  y: number;
  h: number;
  expression: AvatarExpressionType;
  bubble?: 'exclamation' | 'question' | 'sweat';
  o?: number;
  s?: number;
  lean?: number;
  sway?: number;
  dy?: number;
  flip?: boolean;
  z?: number;
}> = ({x, y, h, expression, bubble, o = 1, s = 1, lean = 0, sway = 0, dy = 0, flip, z}) => {
  const f = useF();
  if (o <= 0.001) return null;
  const r = lean + (sway ? Math.sin((f / FPS) * 5.2) * Math.min(4, sway) : 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + dy,
        transform: `translate(-50%, -100%) rotate(${r}deg) scale(${s})`,
        transformOrigin: '50% 100%',
        opacity: Math.min(1, o),
        zIndex: z,
      }}
    >
      <Avatar expression={expression} height={h} flip={flip} bubble={bubble} bubblePosition="top-right" />
    </div>
  );
};

/** Garis lantai §7: 3 px dashed C.thread, dari x0 ke x1 pada y. */
export const Floor: React.FC<{y: number; x0?: number; x1?: number; o?: number}> = ({y, x0 = 120, x1 = 960, o = 1}) =>
  o <= 0.001 ? null : <div style={{position: 'absolute', left: x0, width: x1 - x0, top: y, borderTop: `3px dashed ${C.thread}`, opacity: o}} />;

// ───────────────────────────── wadah teks (Surface, tanpa outline putih) ─────────────────────────────
/** Ubin satu huruf (あ / ア / 日). lit 0..1 = menyala emas. label = teks polos kecil di DALAM kartu. */
export const LetterTile: React.FC<{
  ch: string;
  ruby?: string;
  w?: number;
  h?: number;
  size?: number;
  lit?: number;
  color?: string;
  label?: string;
}> = ({ch, ruby, w = 200, h = 230, size = 120, lit = 0, color, label}) => (
  <Surface
    tone="card"
    radius={Math.round(Math.min(w, h) * 0.2)}
    border={lit > 0.02 ? `2px solid ${hexA(C.gold, 0.25 + 0.6 * lit)}` : undefined}
    style={{
      width: w,
      height: h,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: lit > 0.02 ? `0 0 ${40 * lit}px ${hexA(C.gold, 0.35 * lit)}` : undefined,
    }}
  >
    <div style={{marginTop: ruby ? size * 0.3 : 0}}>
      <Kana ch={ch} ruby={ruby} size={size} color={color ?? (lit > 0.5 ? C.goldSoft : C.text)} glow={lit} />
    </div>
    {label && (
      <div style={{marginTop: 12, fontFamily: FONT.body, fontWeight: 800, fontSize: Math.max(26, size * 0.26), color: lit > 0.5 ? C.gold : C.textSecondary, whiteSpace: 'nowrap'}}>
        {label}
      </div>
    )}
  </Surface>
);

/** Balok kata (私は · ご飯を · 食べます). segs = JpLine (furigana wajib pada kanji); idn = arti di dalam kartu. */
export const WordBlock: React.FC<{
  segs: readonly Seg[];
  idn?: string;
  w?: number;
  h?: number;
  size?: number;
  lit?: number;
  accent?: string;
}> = ({segs, idn, w = 300, h = 210, size = 76, lit = 0, accent = C.gold}) => {
  const f = useF();
  const hasRuby = segs.some((s) => s.r);
  return (
    <Surface
      tone="card"
      radius={36}
      border={lit > 0.02 ? `2px solid ${hexA(accent, 0.3 + 0.6 * lit)}` : undefined}
      style={{
        width: w,
        height: h,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: lit > 0.02 ? `0 0 ${40 * lit}px ${hexA(accent, 0.3 * lit)}` : undefined,
      }}
    >
      <div style={{marginTop: hasRuby ? size * 0.34 : 0}}>
        <JpLine f={f} segs={segs.map((s) => ({...s, c: s.c ?? (lit > 0.5 ? accent : C.text)}))} size={size} glow={lit * 0.6} />
      </div>
      {idn && <div style={{marginTop: 14, fontFamily: FONT.body, fontWeight: 800, fontSize: 32, color: lit > 0.5 ? accent : C.textSecondary, whiteSpace: 'nowrap'}}>{idn}</div>}
    </Surface>
  );
};

/** Slot kosong putus-putus (placeholder yang menunggu isi, §5). lit = garis jadi emas. */
export const Slot: React.FC<{w: number; h: number; radius?: number; lit?: number}> = ({w, h, radius = 32, lit = 0}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: radius,
      border: `3px dashed ${lit > 0.02 ? hexA(C.gold, 0.35 + 0.6 * lit) : C.thread}`,
      background: hexA(C.gold, 0.05 * lit),
      boxSizing: 'border-box',
    }}
  />
);

/** Hero 日本語 (motif 2). Dipakai A1 dan A2 di posisi HANDOFF.a1a2.hero; hl 0..1 = sorotan emas wipe. */
export const HeroWord: React.FC<{size: number; glow?: number; hl?: number; color?: string}> = ({size, glow = 0, hl = 0, color = C.text}) => (
  <div style={{position: 'relative'}}>
    {hl > 0.001 && (
      <div style={{position: 'absolute', left: -12, right: -12, top: -8, bottom: -14, clipPath: `inset(-2px ${(1 - clamp(hl)) * 100}% -2px 0)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: hexA(C.gold, 0.13)}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, borderRadius: 3, background: C.gold}} />
      </div>
    )}
    <RubyKanji k="日本語" ruby="にほんご" size={size} color={hl > 0.5 ? C.goldSoft : color} glow={glow} />
  </div>
);

// ───────────────────────────── motif 1: Buku ─────────────────────────────
const BOOK_W = 420;
const BOOK_H = 260;

/**
 * Buku. open 0 = tertutup (sampul indigo, pita emas), 1 = terbuka (dua halaman). Di tengah buka-tutup
 * buku "membalik" (skala-x), jadi outline tetap bersih. glow 0..1 = cahaya emas dari halaman.
 * Ukuran kanvas 420×260; pakai `bookEmit` untuk titik asal benda yang terbang keluar.
 */
export const Book: React.FC<{open?: number; glow?: number}> = ({open = 0, glow = 0}) => {
  const closedK = clamp(1 - open * 2);
  const openK = clamp(open * 2 - 1);
  return (
    <Illo w={BOOK_W} h={BOOK_H}>
      {closedK > 0.01 && (
        <g transform={`translate(${BOOK_W / 2} 0) scale(${closedK} 1) translate(${-BOOK_W / 2} 0)`}>
          <g transform="translate(58 13)">
            <rect x={14} y={14} width={290} height={220} rx={12} fill={PAPER} stroke={INK} strokeWidth={3} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={296} y1={40 + i * 60} x2={296} y2={80 + i * 60} stroke={C.textMuted} strokeWidth={3} strokeLinecap="round" />
            ))}
            <rect x={0} y={0} width={290} height={220} rx={16} fill={C.indigo} stroke={INK} strokeWidth={3} />
            <rect x={0} y={0} width={42} height={220} rx={14} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
            <rect x={86} y={74} width={166} height={62} rx={10} fill={C.gold} stroke={INK} strokeWidth={3} />
            <rect x={108} y={98} width={122} height={12} rx={6} fill={INK} opacity={0.28} />
            <Shine x={58} y={14} w={200} h={16} />
          </g>
        </g>
      )}
      {openK > 0.01 && (
        <g transform={`translate(${BOOK_W / 2} 0) scale(${openK} 1) translate(${-BOOK_W / 2} 0)`}>
          <path d="M 0 40 L 210 62 L 420 40 L 420 252 L 210 260 L 0 252 Z" fill={C.indigo} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 210 52 Q 120 18 16 30 L 16 236 Q 120 226 210 248 Z" fill={PAPER} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 210 52 Q 300 18 404 30 L 404 236 Q 300 226 210 248 Z" fill={PAPER} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          {glow > 0.01 && <ellipse cx={210} cy={120} rx={190} ry={90} fill={C.gold} opacity={0.35 * glow} />}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} stroke={C.textMuted} strokeWidth={5} strokeLinecap="round" opacity={0.7}>
              <line x1={52} y1={78 + i * 38} x2={176} y2={84 + i * 38} />
              <line x1={244} y1={84 + i * 38} x2={368} y2={78 + i * 38} />
            </g>
          ))}
          <line x1={210} y1={52} x2={210} y2={248} stroke={INK} strokeWidth={3} />
          <Shine x={40} y={40} w={120} h={12} o={0.5} />
        </g>
      )}
    </Illo>
  );
};

/** Titik asal benda yang terbang keluar dari Buku terbuka, untuk Buku yang dipasang di <At x y s>. */
export const bookEmit = (x: number, y: number, s = 1): [number, number] => [x, y - 90 * s];

// ───────────────────────────── motif: Bendera Jepang ─────────────────────────────
/**
 * Bendera Jepang (kain kertas + lingkaran hanko). w = lebar kain. pole = tiang di kiri.
 * wave = detik (mis. f / FPS) untuk kibaran halus; tanpa = diam.
 */
export const Flag: React.FC<{w?: number; pole?: boolean; wave?: number}> = ({w = 340, pole = false, wave}) => {
  const ch = w * 0.66;
  const px = pole ? 26 : 0;
  const a = wave === undefined ? 0 : Math.sin(wave * 3) * w * 0.035;
  const x0 = px;
  const y0 = pole ? 22 : 0;
  const W = px + w;
  const H = y0 + ch + (pole ? 150 : 0);
  return (
    <Illo w={W} h={H}>
      {pole && (
        <>
          <rect x={4} y={10} width={16} height={H - 10} rx={8} fill={C.textMuted} stroke={INK} strokeWidth={3} />
          <circle cx={12} cy={12} r={12} fill={C.gold} stroke={INK} strokeWidth={3} />
        </>
      )}
      <path
        d={`M ${x0} ${y0} Q ${x0 + w / 4} ${y0 - a} ${x0 + w / 2} ${y0} T ${x0 + w} ${y0} L ${x0 + w} ${y0 + ch} Q ${x0 + (3 * w) / 4} ${y0 + ch + a} ${x0 + w / 2} ${y0 + ch} T ${x0} ${y0 + ch} Z`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={x0 + w / 2} cy={y0 + ch / 2} r={ch * 0.3} fill={C.hanko} stroke={INK} strokeWidth={3} />
      <circle cx={x0 + w / 2 - ch * 0.12} cy={y0 + ch / 2 - ch * 0.12} r={ch * 0.08} fill="#ffffff" opacity={0.38} />
    </Illo>
  );
};

// ───────────────────────────── motif 3: Mangkuk nasi ─────────────────────────────
/** Mangkuk nasi (indigo + pita emas, nasi putih). w = lebar (kanvas 260×210 pada w 260). chopsticks = sumpit. */
export const Bowl: React.FC<{w?: number; chopsticks?: boolean}> = ({w = 260, chopsticks = false}) => {
  const k = w / 260;
  return (
    <Illo w={w} h={210 * k}>
      <g transform={`scale(${k})`}>
        {chopsticks && (
          <g>
            <rect x={150} y={-6} width={14} height={150} rx={6} fill={C.gold} stroke={INK} strokeWidth={3} transform="rotate(32 157 70)" />
            <rect x={176} y={-2} width={14} height={150} rx={6} fill={C.goldShadow} stroke={INK} strokeWidth={3} transform="rotate(40 183 72)" />
          </g>
        )}
        <path d="M 34 104 Q 40 26 130 22 Q 220 26 226 104 Z" fill={PAPER} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {[
          [80, 70],
          [120, 50],
          [160, 64],
          [104, 88],
          [186, 92],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={8} ry={4.5} fill={C.textSecondary} opacity={0.45} transform={`rotate(${i * 37} ${x} ${y})`} />
        ))}
        <path d="M 10 100 L 250 100 Q 246 184 160 194 L 100 194 Q 14 184 10 100 Z" fill={C.indigo} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 30 140 Q 55 126 80 140 T 130 140 T 180 140 T 230 140" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" />
        <rect x={4} y={92} width={252} height={18} rx={9} fill={C.indigoSoft} stroke={INK} strokeWidth={3} />
        <rect x={94} y={190} width={72} height={16} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
        <Shine x={30} y={118} w={16} h={44} o={0.3} />
        <Shine x={70} y={36} w={56} h={12} o={0.6} />
      </g>
    </Illo>
  );
};

// ───────────────────────────── motif 1b: Kaca pembesar ─────────────────────────────
/** Kaca pembesar: cincin emas, kaca indigo bening, gagang indigo. Pusat lensa = (size*0.4, size*0.4) dari kiri-atas kanvas. */
export const Magnifier: React.FC<{size?: number}> = ({size = 260}) => {
  const k = size / 260;
  return (
    <Illo w={size} h={size}>
      <g transform={`scale(${k})`}>
        <g transform="rotate(45 190 190)">
          <rect x={150} y={174} width={120} height={34} rx={14} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
          <rect x={150} y={172} width={26} height={38} rx={6} fill={C.gold} stroke={INK} strokeWidth={3} />
        </g>
        <circle cx={104} cy={104} r={78} fill={C.indigoSoft} opacity={0.2} />
        <circle cx={104} cy={104} r={90} fill="none" stroke={C.gold} strokeWidth={26} />
        <circle cx={104} cy={104} r={103} fill="none" stroke={INK} strokeWidth={3} />
        <circle cx={104} cy={104} r={77} fill="none" stroke={INK} strokeWidth={3} />
        <path d="M 52 92 A 54 54 0 0 1 92 52" fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={0.5} />
      </g>
    </Illo>
  );
};

// ───────────────────────────── motif 1c: Tumpukan kartu hafalan ─────────────────────────────
/** Tiga kartu hafalan bertumpuk. fan 0..1 = kipas terbuka. top = aksara di kartu teratas (furigana tidak dicetak; pakai kana atau tambahkan LetterTile). */
export const CardStack: React.FC<{fan?: number; top?: string; w?: number}> = ({fan = 0, top, w = 300}) => {
  const k = w / 300;
  const cards = [
    {r: -10 * fan, dx: -18 * fan, c: C.indigoSoft},
    {r: 6 * fan, dx: 16 * fan, c: C.matcha},
    {r: 0, dx: 0, c: PAPER},
  ];
  return (
    <Illo w={w} h={240 * k}>
      <g transform={`scale(${k})`}>
        {cards.map((c, i) => (
          <g key={i} transform={`translate(${40 + c.dx + (2 - i) * 8} ${50 - (2 - i) * 18}) rotate(${c.r} 110 75)`}>
            <rect x={0} y={0} width={220} height={150} rx={18} fill={c.c} stroke={INK} strokeWidth={3} />
            {i < 2 && <rect x={22} y={22} width={176} height={14} rx={7} fill="#ffffff" opacity={0.25} />}
          </g>
        ))}
        {top && (
          <text x={150} y={157}textAnchor="middle" fontFamily={FONT.jp} fontWeight={900} fontSize={92} fill={INK}>
            {top}
          </text>
        )}
      </g>
    </Illo>
  );
};
