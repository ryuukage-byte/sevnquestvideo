import React from 'react';
import {LogoMark, Wordmark} from '../../../shared/components/Logo';
import {Surface} from '../../../shared/components/ui';
import {C, FONT, FPS} from '../../../shared/theme';
import {IPhoneShell} from '../../iphone/components/iPhoneShell';
import {TouchIndicator} from '../../iphone/components/TouchIndicator';
import {At, EASE, EASE_IN, EASE_IO, HANDOFF, JpLine, Kana, Seg, Threads, bump, clamp, hexA, kf, mix, ps, sp, useF} from '../kit';
import {Actor, Book, Bowl, CardStack, Floor, HeroWord, INK, Illo, LetterTile, Magnifier, Shine, Slot, WordBlock, bob, fromBehind, push, rise, sink} from '../props';

// A4 · Cara belajar & CTA (122.5–159.16 dtk).
//   S11 122.5–132   Buku → tumpukan kartu hafalan (あ ア 日 + 言葉 jatuh) → kaca pembesar di atas balok kalimat → Actor + Mangkuk
//   S12 132–144.9   tangga 4 anak: tumpukan "semuanya" jatuh ke Actor → tiap item naik di katanya lalu menempel di muka anak tangga
//   S13 144.9–      kamera mundur (rekap motif) → §11a ponsel tiruan fitur hiragana (tap 151.5) → §11b logo 154.84 sampai akhir
// Masuk: balok kata + Mangkuk dari HANDOFF.a3a4 (digambar di sini mulai t >= 122.5).

const IN = HANDOFF.a3a4;
const B = IN.blocks;

// ───────────────────────────── kalimat motif ─────────────────────────────
const SEG_SAYA: readonly Seg[] = [{t: '私', r: 'わたし'}, {t: 'は'}];
const SEG_NASI: readonly Seg[] = [{t: 'ご'}, {t: '飯', r: 'はん'}, {t: 'を'}];
const SEG_MAKAN: readonly Seg[] = [{t: '食', r: 'た'}, {t: 'べます'}];
const SEG_KOTOBA: readonly Seg[] = [{t: '言葉', r: 'ことば'}];

// ───────────────────────────── S11 tata letak ─────────────────────────────
const BOOK11 = {x: 540, y: 690};
const STACK = {x: 540, y: 1190};
const EMIT: [number, number] = [540, 610];
const DROPS: {ch: string; ruby?: string; at: number; to: [number, number]; r: number}[] = [
  {ch: 'あ', at: 125.94, to: [425, 1072], r: -8},
  {ch: 'ア', at: 126.08, to: [545, 1058], r: 5},
  {ch: '日', ruby: 'にち', at: 126.22, to: [660, 1082], r: -4},
];
const KOTOBA = {at: 126.58, to: [540, 940] as [number, number], r: 3};
// balok kembali berantakan (128.58) lalu tersusun (130.0)
const SCAT: Record<string, [number, number, number]> = {saya: [770, 965, 9], nasi: [330, 885, -8], makan: [445, 1135, -5]};

// ───────────────────────────── S12 tangga ─────────────────────────────
const ST = {x0: 230, w: 190, top0: 1240, rise: 130, floor: 1410, tread: 16};
const stepTop = (i: number) => ST.top0 - ST.rise * i;
const stepCx = (i: number) => ST.x0 + ST.w * (i + 0.5);
const faceCy = (i: number) => (stepTop(i) + ST.tread + ST.floor) / 2;
const faceH = (i: number) => ST.floor - stepTop(i) - ST.tread;
const STAIR_W = ST.w * 4;
const STAIR_H = ST.floor - stepTop(3);
const STAIR_C = {x: ST.x0 + STAIR_W / 2, y: stepTop(3) + STAIR_H / 2};

/** Tangga 4 anak (digambar, outline putih). lit[i] 0..1 = pijakan anak tangga i menyala emas. */
const Stairs: React.FC<{lit: number[]}> = ({lit}) => (
  <Illo w={STAIR_W} h={STAIR_H}>
    {[0, 1, 2, 3].map((i) => {
      const x = ST.w * i;
      const y = stepTop(i) - stepTop(3);
      return (
        <g key={i}>
          <rect x={x} y={y} width={ST.w} height={STAIR_H - y} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
          <rect x={x} y={y} width={ST.w} height={ST.tread + 6} rx={6} fill={C.indigo} stroke={INK} strokeWidth={3} />
          {lit[i] > 0.01 && <rect x={x} y={y} width={ST.w} height={ST.tread + 6} rx={6} fill={C.gold} stroke={INK} strokeWidth={3} opacity={lit[i]} />}
          <Shine x={x + 14} y={y + 5} w={ST.w * 0.5} h={6} o={0.4} />
          <Shine x={x + 10} y={y + ST.tread + 18} w={8} h={Math.min(80, STAIR_H - y - ST.tread - 40)} o={0.14} />
        </g>
      );
    })}
  </Illo>
);

/** Kartu pola kalimat (anak tangga 3): 私は / ご飯を / 食べます bertumpuk. */
const PatternCard: React.FC<{f: number; ins?: [number, number, number]}> = ({f, ins}) => {
  const rows = [SEG_SAYA, SEG_NASI, SEG_MAKAN];
  return (
    <Surface tone="card" radius={28} style={{width: 180, height: 272, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
      {rows.map((segs, i) => (
        <div key={i} style={{marginTop: 22}}>
          <JpLine f={f} size={36} segs={segs.map((s) => ({...s, in: ins ? ins[i] : undefined}))} />
        </div>
      ))}
    </Surface>
  );
};

/** Gelembung ucapan (digambar), tiga titik emas yang memantul. */
const SpeechBubble: React.FC<{t: number}> = ({t}) => (
  <Illo w={190} h={130}>
    <path d="M 24 0 L 166 0 Q 190 0 190 24 L 190 82 Q 190 106 166 106 L 62 106 L 20 130 L 32 106 L 24 106 Q 0 106 0 82 L 0 24 Q 0 0 24 0 Z" fill={C.elevated} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={55 + i * 40} cy={53 - Math.max(0, Math.sin(t * 9 - i * 0.9)) * 12} r={11} fill={C.gold} stroke={INK} strokeWidth={3} />
    ))}
    <Shine x={18} y={10} w={90} h={9} o={0.3} />
  </Illo>
);

// ───────────────────────────── S12 item per anak tangga ─────────────────────────────
interface StepItem {
  /** detik muncul di titik fokus */
  at: number;
  focus: [number, number];
  focusS: number;
  /** detik terbang ke muka anak tangga */
  fly: number;
  faceS: number;
}
const ITEMS: StepItem[] = [
  {at: 137.0, focus: [410, 560], focusS: 1.8, fly: 138.48, faceS: 1},
  {at: 139.62, focus: [440, 560], focusS: 0.85, fly: 140.45, faceS: 0.38},
  {at: 140.88, focus: [440, 540], focusS: 1.3, fly: 142.0, faceS: 1},
  {at: 143.12, focus: [430, 540], focusS: 1.35, fly: 143.5, faceS: 1},
];
const FLY = 0.42;

// Actor di S11–S13 (di dalam grup kamera). Lompat ke anak tangga i dimulai pada JUMP[i].
const JUMP = [138.6, 140.5, 142.38, 143.9];
const JUMP_DUR = 0.45;

// ───────────────────────────── S13 rekap (koordinat dunia, kamera k 1 → 0.66 di sekitar (540, 820)) ─────────────────────────────
// Motif rekap diletakkan dalam koordinat LAYAR akhir (world() membaliknya) dan diskalakan 1/CAM.k agar ukuran layarnya tetap.
const CAM = {x: 540, y: 820, k: 0.66};
const RK = 1 / CAM.k;
const world = (sx: number, sy: number): [number, number] => [CAM.x + (sx - CAM.x) / CAM.k, CAM.y + (sy - CAM.y) / CAM.k];
const toScreen = (wx: number, wy: number): [number, number] => [CAM.x + (wx - CAM.x) * CAM.k, CAM.y + (wy - CAM.y) * CAM.k];

// ───────────────────────────── §11a ponsel tiruan (koordinat layar 760×1540) ─────────────────────────────
const PK = 0.8;
const PCY = 825;
const ROWS = [
  {ch: 'あ', name: 'Hiragana', sub: '46 huruf dasar', y: 300},
  {ch: 'ア', name: 'Katakana', sub: 'kata serapan', y: 490},
  {ch: '日', ruby: 'にち', name: 'Kanji', sub: 'secara bertahap', y: 680},
];
const ROW_H = 170;
const CHART = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの'];
const ROMA = [
  ['a', 'i', 'u', 'e', 'o'],
  ['ka', 'ki', 'ku', 'ke', 'ko'],
  ['sa', 'shi', 'su', 'se', 'so'],
  ['ta', 'chi', 'tsu', 'te', 'to'],
  ['na', 'ni', 'nu', 'ne', 'no'],
];
const CELL = 116;
const GAP = 12;
const GRID_X = (760 - (CELL * 5 + GAP * 4)) / 2;
const GRID_Y = 230;
const TAP = {x: 652, y: ROWS[0].y + ROW_H / 2, at: 151.5};

const Chevron: React.FC<{color: string; flip?: boolean}> = ({color, flip}) => (
  <svg width={22} height={36} viewBox="0 0 22 36" style={{transform: flip ? 'scaleX(-1)' : undefined}}>
    <path d="M 4 4 L 18 18 L 4 32" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ListScreen: React.FC<{f: number}> = ({f}) => {
  const pressed = ps(f, TAP.at - 0.05, TAP.at + 0.1);
  const hint = bump(f, 150.26, 150.9);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.bgDeep, fontFamily: FONT.body}}>
      <div style={{position: 'absolute', left: 60, top: 120, fontWeight: 800, fontSize: 50, color: C.text}}>Belajar</div>
      <div style={{position: 'absolute', left: 60, top: 188, fontWeight: 700, fontSize: 28, color: C.textSecondary}}>Mulai dari nol</div>
      {ROWS.map((r, i) => {
        const e = sp(f, 149.3 + i * 0.12);
        const on = i === 0 ? Math.max(pressed, hint * 0.6) : 0;
        return (
          <div
            key={r.name}
            style={{
              position: 'absolute',
              left: 60,
              top: r.y,
              width: 640,
              height: ROW_H,
              borderRadius: 32,
              background: i === 0 && pressed > 0.5 ? C.elevated : C.card,
              border: `2px solid ${on > 0.02 ? hexA(C.gold, 0.3 + 0.7 * on) : C.borderSubtle}`,
              boxShadow: on > 0.02 ? `0 0 ${30 * on}px ${hexA(C.gold, 0.3 * on)}` : '0 10px 24px rgba(0,0,0,0.35)',
              opacity: clamp(e * 2),
              transform: `translateY(${(1 - e) * 60}px) scale(${1 - 0.03 * bump(f, TAP.at - 0.05, TAP.at + 0.25) * (i === 0 ? 1 : 0)})`,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div style={{marginLeft: 26, width: 118, height: 118, borderRadius: 26, background: C.elevated, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{marginTop: r.ruby ? 18 : 0}}>
                <Kana ch={r.ch} ruby={r.ruby} size={r.ruby ? 58 : 66} color={i === 0 && on > 0.5 ? C.goldSoft : C.text} />
              </div>
            </div>
            <div style={{marginLeft: 28}}>
              <div style={{fontWeight: 800, fontSize: 40, color: i === 0 && on > 0.5 ? C.gold : C.text}}>{r.name}</div>
              <div style={{marginTop: 6, fontWeight: 700, fontSize: 26, color: C.textSecondary}}>{r.sub}</div>
            </div>
            <div style={{position: 'absolute', left: TAP.x - 60 - 11, top: ROW_H / 2 - 18}}>
              <Chevron color={i === 0 && on > 0.5 ? C.gold : C.textMuted} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ChartScreen: React.FC<{f: number}> = ({f}) => {
  const aLit = ps(f, 152.44, 152.7);
  const sheet = sp(f, 152.96);
  const pulse = 0.5 + 0.5 * Math.sin((f / FPS) * 4.4);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.bgDeep, fontFamily: FONT.body}}>
      <div style={{position: 'absolute', left: 52, top: 128}}>
        <Chevron color={C.textSecondary} flip />
      </div>
      <div style={{position: 'absolute', left: 100, top: 118, fontWeight: 800, fontSize: 46, color: C.text}}>Hiragana</div>
      {CHART.map((row, ri) =>
        [...row].map((ch, ci) => {
          const idx = ri * 5 + ci;
          const e = sp(f, 151.7 + idx * 0.018);
          const lit = idx === 0 ? aLit : 0;
          return (
            <div
              key={ch}
              style={{
                position: 'absolute',
                left: GRID_X + ci * (CELL + GAP),
                top: GRID_Y + ri * (CELL + GAP),
                width: CELL,
                height: CELL,
                borderRadius: 24,
                background: lit > 0.02 ? hexA(C.gold, 0.1 + 0.12 * lit) : C.card,
                border: `2px solid ${lit > 0.02 ? hexA(C.gold, 0.35 + 0.65 * lit) : C.borderSubtle}`,
                boxShadow: lit > 0.02 ? `0 0 ${28 * lit}px ${hexA(C.gold, 0.35 * lit)}` : undefined,
                opacity: clamp(e * 2),
                transform: `scale(${0.6 + 0.4 * e})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{fontFamily: FONT.jp, fontWeight: 900, fontSize: 56, lineHeight: 1, color: lit > 0.5 ? C.goldSoft : C.text}}>{ch}</div>
              <div style={{marginTop: 8, fontFamily: FONT.mono, fontSize: 22, color: lit > 0.5 ? C.gold : C.textMuted}}>{ROMA[ri][ci]}</div>
            </div>
          );
        }),
      )}
      {/* detail あ — langkah awal */}
      {sheet > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 40,
            top: 930,
            width: 680,
            height: 500,
            borderRadius: 40,
            background: `linear-gradient(180deg, #30374a 0%, ${C.elevated} 100%)`,
            border: `2px solid ${hexA(C.gold, 0.5)}`,
            boxShadow: '0 -20px 50px rgba(0,0,0,0.55)',
            opacity: clamp(sheet * 2),
            transform: `translateY(${(1 - sheet) * 420}px)`,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div style={{position: 'absolute', left: 340 - 70, top: -3, width: 140, height: 6, borderRadius: 3, background: C.gold}} />
          <div
            style={{
              marginLeft: 56,
              width: 280,
              height: 320,
              borderRadius: 32,
              background: C.card,
              border: `2px dashed ${C.thread}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontFamily: FONT.jp,
                fontWeight: 900,
                fontSize: 220,
                lineHeight: 1,
                color: C.goldSoft,
                textShadow: `0 0 ${30 + 20 * pulse}px ${hexA(C.gold, 0.45)}`,
              }}
            >
              あ
            </div>
          </div>
          <div style={{marginLeft: 44}}>
            <div style={{fontWeight: 800, fontSize: 96, lineHeight: 1, color: C.gold}}>a</div>
            <div style={{marginTop: 18, fontWeight: 700, fontSize: 30, color: C.textSecondary}}>huruf pertama</div>
            <div style={{marginTop: 6, fontWeight: 700, fontSize: 30, color: C.textSecondary}}>hiragana</div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Act4_Pelajaran: React.FC = () => {
  const f = useF();
  const t = f / FPS;

  // ═════════════════════ S11 ═════════════════════
  // balok kata serah-terima: denyut "Jadi" → didorong keluar kanan → kembali berantakan → tersusun → tenggelam
  const blocksOut = sink(f, 132.0);
  // kaca pembesar masuk sambil tumpukan didorong keluar (127.5) supaya tidak ada layar kosong sebelum balok kembali
  const lensX = kf(f, [[127.55, 1300], [128.2, 800], [129.5, 430], [130.1, 245], [131.5, 835]]);
  const glassX = lensX - 30;
  const lens = {o: t >= 127.55 ? 1 : 0, out: sink(f, 132.0)};

  // Mangkuk serah-terima → tenggelam 123.2
  const bowlIn = sink(f, 123.2);
  // Buku 123.44
  const book = rise(f, 123.44);
  const bookOpen = ps(f, 124.42, 124.9);
  const pile = push(f, 127.5, -1050, 0.5);
  const stack = rise(f, 125.32);

  // Actor + gelembung + Mangkuk "digunakan"
  const actorIn = rise(f, 130.9);
  const bubble = fromBehind(f, 131.1, [230, 1180], [420, 1120]);
  const bubbleOut = sink(f, 132.0);
  const bowl2 = rise(f, 131.1);
  const bowl2Out = sink(f, 132.0);

  // ═════════════════════ S12 ═════════════════════
  const stairs = rise(f, 132.22);
  const landed = ITEMS.map((it) => ps(f, it.fly + FLY - 0.05, it.fly + FLY + 0.15));

  // Actor: posisi, lompatan
  const ax = kf(f, [
    [132.0, 200],
    [132.6, 160],
    [JUMP[0], 160],
    [JUMP[0] + JUMP_DUR, stepCx(0)],
    [JUMP[1], stepCx(0)],
    [JUMP[1] + JUMP_DUR, stepCx(1)],
    [JUMP[2], stepCx(1)],
    [JUMP[2] + JUMP_DUR, stepCx(2)],
    [JUMP[3], stepCx(2)],
    [JUMP[3] + JUMP_DUR, stepCx(3)],
  ]);
  const ay = kf(f, [
    [132.0, 1420],
    [132.6, ST.floor],
    [JUMP[0], ST.floor],
    [JUMP[0] + JUMP_DUR, stepTop(0)],
    [JUMP[1], stepTop(0)],
    [JUMP[1] + JUMP_DUR, stepTop(1)],
    [JUMP[2], stepTop(1)],
    [JUMP[2] + JUMP_DUR, stepTop(2)],
    [JUMP[3], stepTop(2)],
    [JUMP[3] + JUMP_DUR, stepTop(3)],
  ]);
  const hop = JUMP.reduce((a, j) => a + bump(f, j, j + JUMP_DUR) * 90, 0) + bump(f, 136.32, 136.62) * 36;
  const as = kf(f, [[132.0, 1], [132.6, 0.83]]);
  const pileHit = t >= 134.78 && t < 135.84;
  const expression =
    t < 133.74
      ? 'happy'
      : t < 134.78
        ? 'awkward'
        : t < 135.84
          ? 'shocked'
          : t < 136.32
            ? 'neutral'
            : t < 143.9
              ? 'happy'
              : t < 144.92
                ? 'excited'
                : t < 146.06
                  ? 'neutral'
                  : 'happy';
  const actorBubble = pileHit ? 'sweat' : (t >= 144.1 && t < 144.9) || (t >= 146.06 && t < 147.3) ? 'exclamation' : undefined;

  // tumpukan "semuanya sekaligus" yang jatuh ke kepala Actor
  const headTop = ST.floor - 300 * 0.83;
  const TOWER = [
    {k: 'book', h: 94},
    {k: 'a', h: 130},
    {k: 'kotoba', h: 124},
    {k: 'ka', h: 130},
    {k: 'hi', h: 140},
  ];
  let acc = headTop + 18;
  const towerY = TOWER.map((it) => {
    acc -= it.h;
    return acc + it.h / 2;
  });
  const towerOut = sink(f, 135.55, 0.45);

  // ═════════════════════ S13 rekap: kamera mundur ═════════════════════
  const camP = ps(f, 144.92, 146.0, EASE_IO);
  const camK = mix(1, CAM.k, camP);
  // motif rekap baru muncul saat kamera hampir diam, supaya tidak terpotong di tepi bingkai selama mundur
  const recapO = ps(f, 145.6, 146.0);
  const recapOut = sink(f, 148.6, 0.35);
  const heroHl = ps(f, 147.92, 148.3);

  // ═════════════════════ §11a / §11b ═════════════════════
  const phoneIn = ps(f, 148.86, 149.5, EASE);
  const phoneOut = ps(f, 154.4, 154.84, EASE_IN);
  const slide = ps(f, 151.55, 151.95, EASE_IO);
  const touchX = kf(f, [[150.84, 560], [151.35, TAP.x]]);
  const touchY = kf(f, [[150.84, 660], [151.35, TAP.y]]);
  const touchOn = ps(f, 150.84, 151.05) * (1 - ps(f, 151.9, 152.2));
  const touchPress = bump(f, TAP.at - 0.05, TAP.at + 0.22);
  const logo = sp(f, 154.84);
  const word = ps(f, 155.3, 155.7, EASE_IO);

  const s11 = t < 132.6;
  const s12 = t >= 130.9 && t < 149.0;

  return (
    <>
      {/* ───────── S11 ───────── */}
      {s11 && (
        <>
          {/* Mangkuk serah-terima */}
          <At x={IN.bowl.x} y={IN.bowl.y + bowlIn.dy} o={bowlIn.o}>
            <Bowl w={IN.bowl.w} />
          </At>

          {/* tumpukan kartu hafalan + huruf yang jatuh ke atasnya, Buku di atas */}
          <At x={STACK.x + pile.dx} y={STACK.y + stack.dy} o={stack.o * pile.o} z={0}>
            <CardStack w={320} fan={ps(f, 125.94, 126.5)} />
          </At>
          {DROPS.map((d) => {
            const p = ps(f, d.at, d.at + 0.6, EASE_IO);
            if (p <= 0) return null;
            const land = bump(f, d.at + 0.6, d.at + 0.8);
            const x = mix(EMIT[0], d.to[0], p) + pile.dx;
            const y = mix(EMIT[1], d.to[1], p) - Math.sin(Math.PI * p) * 300;
            return (
              <At key={d.ch} x={x} y={y + land * 6} s={(0.4 + 0.6 * p) * (1 + 0.05 * land)} r={d.r * p} o={clamp(p * 4) * pile.o} z={p < 0.45 ? 1 : 3}>
                <LetterTile ch={d.ch} ruby={d.ruby} w={130} h={150} size={d.ruby ? 70 : 76} />
              </At>
            );
          })}
          {(() => {
            const p = ps(f, KOTOBA.at, KOTOBA.at + 0.6, EASE_IO);
            if (p <= 0) return null;
            const land = bump(f, KOTOBA.at + 0.6, KOTOBA.at + 0.8);
            return (
              <At
                x={mix(EMIT[0], KOTOBA.to[0], p) + pile.dx}
                y={mix(EMIT[1], KOTOBA.to[1], p) - Math.sin(Math.PI * p) * 260 + land * 6}
                s={(0.4 + 0.6 * p) * (1 + 0.05 * land)}
                r={KOTOBA.r * p}
                o={clamp(p * 4) * pile.o}
                z={p < 0.45 ? 1 : 4}
              >
                <WordBlock segs={SEG_KOTOBA} w={220} h={170} size={72} />
              </At>
            );
          })()}
          <At x={BOOK11.x + pile.dx} y={BOOK11.y + book.dy} o={book.o * pile.o} z={2}>
            <Book open={bookOpen} glow={ps(f, 125.32, 125.8) * (1 - ps(f, 126.9, 127.4)) + 0.25 * bookOpen} />
          </At>

          {/* balok kalimat */}
          {B.items.map((b, i) => {
            const row: [number, number] = [b.x, B.y];
            const sc = SCAT[b.id];
            let x: number;
            let y: number;
            let r = 0;
            let o = 1;
            let s = 1 + 0.05 * bump(f, 122.72 + i * 0.1, 123.07 + i * 0.1);
            if (t < 128.58) {
              const pu = push(f, 123.2 + i * 0.08, 1150, 0.5);
              x = row[0] + pu.dx;
              y = row[1];
              o = pu.o;
            } else {
              const back = sp(f, 128.58 + i * 0.12);
              const snap = sp(f, 130.0 + i * 0.06);
              x = mix(mix(1450, sc[0], back), row[0], snap);
              y = mix(sc[1], row[1], snap);
              r = mix(sc[2] * back, 0, snap);
              o = clamp(back * 3);
              s = 1;
            }
            const lit = t >= 130.0 ? clamp(1 - Math.abs(glassX - b.x) / 170) : 0;
            return (
              <At key={b.id} x={x} y={y + blocksOut.dy} r={r} s={s} o={o * blocksOut.o}>
                <WordBlock segs={b.segs} idn={b.idn} w={B.w} h={B.h} size={B.size} lit={lit} />
              </At>
            );
          })}

          {/* kaca pembesar menyapu di atas balok (tidak menutupi teks) */}
          <At x={lensX} y={640 + lens.out.dy + Math.sin(t * 3.2) * 6} r={-10 + Math.sin(t * 2.1) * 3} o={lens.o * lens.out.o}>
            <Magnifier size={300} />
          </At>

          {/* "digunakan": Mangkuk */}
          <At x={790} y={1290 + bowl2.dy + bowl2Out.dy} o={bowl2.o * bowl2Out.o}>
            <Bowl w={220} chopsticks />
          </At>
        </>
      )}

      {/* ───────── S12 + rekap S13 (satu grup kamera) ───────── */}
      {s12 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            transformOrigin: '0 0',
            transform: `translate(0px, ${recapOut.dy}px) translate(${CAM.x}px, ${CAM.y}px) scale(${camK}) translate(${-CAM.x}px, ${-CAM.y}px)`,
            opacity: recapOut.o,
          }}
        >
          {/* rekap: motif video di sekitar tangga, sudah "ada" di luar bingkai */}
          {t >= 144.92 && (
            <>
              {(() => {
                const [hx, hy] = world(540, 330);
                return (
                  <At x={hx} y={hy} s={RK} o={recapO}>
                    <HeroWord size={130} hl={heroHl} glow={heroHl * 0.6} />
                  </At>
                );
              })()}
              {[
                {ch: 'あ', x: 400},
                {ch: 'ア', x: 540},
                {ch: '日', ruby: 'にち', x: 680},
              ].map((tl, i) => {
                const [wx, wy] = world(tl.x, 540);
                return (
                  <At key={tl.ch} x={wx} y={wy} s={RK} o={recapO}>
                    <LetterTile ch={tl.ch} ruby={tl.ruby} w={120} h={140} size={tl.ruby ? 62 : 70} lit={0.6 * bump(f, 146.48 + i * 0.15, 146.98 + i * 0.15)} />
                  </At>
                );
              })}
              {(() => {
                const [wx, wy] = world(190, 960);
                return (
                  <At x={wx} y={wy + bob(f, 1, 8) * RK} s={0.55 * RK} o={recapO}>
                    <Book open={1} glow={0.3 + 0.5 * bump(f, 146.84, 147.4)} />
                  </At>
                );
              })()}
              {(() => {
                const [wx, wy] = world(928, 975);
                return (
                  <At x={wx} y={wy + bob(f, 2, 8) * RK} s={RK} o={recapO}>
                    <Bowl w={150} chopsticks />
                  </At>
                );
              })()}
              {B.items.map((b, i) => {
                const [wx, wy] = world([200, 540, 880][i], 1328);
                return (
                  // muncul hanya setelah seluruh balok di atas zona subtitle (y 1440)
                  <At key={b.id} x={wx} y={wy} s={RK} o={recapO * clamp((1442 - (CAM.y + (wy + 95 * RK - CAM.y) * camK)) / 12)}>
                    <WordBlock segs={b.segs} idn={b.idn} w={280} h={190} size={56} lit={bump(f, 147.3 + i * 0.12, 147.9 + i * 0.12)} />
                  </At>
                );
              })}
            </>
          )}

          <Floor y={kf(f, [[132.0, 1420], [132.6, ST.floor]])} x0={90} x1={ST.x0 + 20} o={actorIn.o} />
          {t < 132.6 && <Floor y={1420} x0={ST.x0} x1={990} o={actorIn.o * (1 - ps(f, 132.0, 132.4))} />}

          {/* tangga */}
          {t >= 132.22 && (
            <At x={STAIR_C.x} y={STAIR_C.y + stairs.dy} o={stairs.o}>
              <Stairs lit={landed.map((l, i) => Math.max(l, 0.7 * bump(f, 144.0 + i * 0.12, 144.5 + i * 0.12)))} />
            </At>
          )}
          {/* slot kosong di muka tiap anak tangga, menunggu isinya */}
          {t >= 132.22 &&
            [0, 1, 2, 3].map((i) => {
              const o = stairs.o * (1 - landed[i]);
              return (
                <At key={i} x={stepCx(i)} y={faceCy(i) + stairs.dy} o={o}>
                  <Slot w={ST.w - 34} h={faceH(i) - 30} radius={20} lit={bump(f, 133.1 + i * 0.16, 133.6 + i * 0.16)} />
                </At>
              );
            })}

          {/* item per anak tangga: muncul di titik fokus pada katanya → terbang ke muka anak tangga */}
          {ITEMS.map((it, i) => {
            if (t < it.at) return null;
            const q = ps(f, it.fly, it.fly + FLY, EASE_IO);
            const fx = stepCx(i);
            const fy = faceCy(i);
            const land = bump(f, it.fly + FLY - 0.05, it.fly + FLY + 0.2);
            const s = mix(it.focusS, it.faceS, q) * (1 + 0.06 * land);
            if (i === 0) {
              // あ naik, ア keluar dari belakangnya; pasangan menempel di anak tangga 1
              const a = rise(f, 137.0);
              const k = fromBehind(f, 137.92, it.focus, [it.focus[0] + 170, it.focus[1]]);
              const ax0 = mix(it.focus[0], fx - 45, q);
              const ay0 = mix(it.focus[1] + a.dy, fy, q);
              const kx = mix(k.x, fx + 45, q);
              const ky = mix(k.y, fy, q);
              return (
                <React.Fragment key={i}>
                  {t >= 137.92 && (
                    <At x={kx} y={ky} s={mix(it.focusS * k.s, it.faceS, q) * (1 + 0.06 * land)} o={k.o}>
                      <LetterTile ch="ア" w={84} h={120} size={64} lit={1 - q * 0.6} />
                    </At>
                  )}
                  <At x={ax0} y={ay0} s={s} o={a.o}>
                    <LetterTile ch="あ" w={84} h={120} size={64} lit={1 - q * 0.6} />
                  </At>
                </React.Fragment>
              );
            }
            const r = rise(f, it.at);
            const x = mix(it.focus[0], fx, q);
            const y = mix(it.focus[1] + r.dy, fy, q);
            return (
              <At key={i} x={x} y={y} s={s} o={r.o}>
                {i === 1 && <Book open={ps(f, 139.9, 140.3)} glow={ps(f, 139.9, 140.3) * (1 - 0.6 * q)} />}
                {i === 2 && <PatternCard f={f} ins={[140.88, 141.12, 141.44]} />}
                {i === 3 && <LetterTile ch="日" ruby="にち" w={150} h={200} size={96} lit={1 - q * 0.6} />}
              </At>
            );
          })}

          {/* gelembung ucapan S11 */}
          {t < 132.6 && t >= 131.1 && (
            <At x={bubble.x} y={bubble.y + bubbleOut.dy} s={bubble.s} o={bubble.o * bubbleOut.o}>
              <SpeechBubble t={t} />
            </At>
          )}

          {/* tumpukan "semuanya sekaligus" — jatuh dari atas ke kepala Actor */}
          {t >= 134.68 && towerOut.o > 0 &&
            TOWER.map((it, i) => {
              const at = 134.68 + i * 0.05;
              const p = ps(f, at, at + 0.28, EASE_IN);
              if (p <= 0) return null;
              const y = mix(-260, towerY[i], p) + towerOut.dy;
              const wob = (t > 135.0 ? Math.sin(t * 11 + i) * 3 : 0) + (i % 2 ? 5 : -5);
              const x = 168 + Math.sin(t * 7 + i * 1.3) * (t > 135.0 ? 5 : 0);
              return (
                <At key={it.k} x={x} y={y} r={wob} o={towerOut.o}>
                  {it.k === 'book' && (
                    <div style={{transform: 'scale(0.36)'}}>
                      <Book open={0} />
                    </div>
                  )}
                  {it.k === 'a' && <LetterTile ch="あ" w={116} h={130} size={70} />}
                  {it.k === 'kotoba' && <WordBlock segs={SEG_KOTOBA} w={170} h={124} size={56} />}
                  {it.k === 'ka' && <LetterTile ch="ア" w={116} h={130} size={70} />}
                  {it.k === 'hi' && <LetterTile ch="日" ruby="にち" w={116} h={140} size={62} />}
                </At>
              );
            })}

          {/* Actor (S11 "digunakan" → kaki tangga → puncak → rekap) */}
          <Actor
            x={ax}
            y={ay + actorIn.dy}
            dy={-hop}
            h={300}
            s={as}
            expression={expression}
            bubble={actorBubble}
            o={actorIn.o}
            sway={pileHit ? 4 : 0}
            lean={t >= 133.74 && t < 134.68 ? -3 : 0}
          />
        </div>
      )}

      {/* rekap: benang dari motif ke anak tangga yang memakainya (koordinat layar, setelah kamera diam) */}
      {t >= 146.4 && t < 149.0 && (
        <Threads
          lines={[
            {from: [400, 615], to: toScreen(stepCx(0), stepTop(0) - 24), p: ps(f, 146.48, 146.9), o: recapOut.o},
            {from: [305, 975], to: toScreen(stepCx(1), stepTop(1) - 24), p: ps(f, 146.84, 147.26), o: recapOut.o},
            {from: [820, 1232], to: toScreen(stepCx(2), stepTop(2) - 24), p: ps(f, 147.3, 147.72), o: recapOut.o},
          ]}
        />
      )}

      {/* ───────── §11a · ponsel: tiruan satu fitur (tabel hiragana) — bukan rekaman ───────── */}
      {t >= 148.86 && phoneOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 380 * PK * (1 - 0.04 * phoneOut),
            top: mix(2700, PCY, phoneIn) - 770 * PK * (1 - 0.04 * phoneOut),
            transform: `scale(${PK * (1 - 0.04 * phoneOut)})`,
            transformOrigin: '0 0',
            opacity: 1 - phoneOut,
          }}
        >
          <IPhoneShell>
            <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
              <div style={{position: 'absolute', inset: 0, transform: `translateX(${-760 * slide}px)`}}>
                <ListScreen f={f} />
              </div>
              {slide > 0 && (
                <div style={{position: 'absolute', inset: 0, transform: `translateX(${760 * (1 - slide)}px)`}}>
                  <ChartScreen f={f} />
                </div>
              )}
              <TouchIndicator x={touchX} y={touchY} press={touchPress} opacity={touchOn} />
            </div>
          </IPhoneShell>
        </div>
      )}

      {/* ───────── §11b · logo penutup, ditahan sampai frame terakhir ───────── */}
      {t >= 154.84 && (
        <>
          <At y={850} o={Math.min(1, logo)}>
            <div style={{width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(C.gold, 0.16)} 0%, transparent 68%)`}} />
          </At>
          <At y={730} s={0.6 + 0.4 * logo} o={Math.min(1, logo * 2)}>
            <LogoMark size={230} glow={0.5} />
          </At>
          <At y={960} o={word > 0 ? 1 : 0}>
            <div style={{clipPath: `inset(-20% ${(1 - word) * 100}% -20% 0)`, transform: `translateY(${(1 - word) * 14}px)`}}>
              <Wordmark size={108} />
            </div>
          </At>
        </>
      )}
    </>
  );
};
