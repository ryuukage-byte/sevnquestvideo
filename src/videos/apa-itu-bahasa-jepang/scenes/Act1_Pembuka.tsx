import React from 'react';
import {Surface, Stamp} from '../../../shared/components/ui';
import {C, FONT, FPS} from '../../../shared/theme';
import {At, BOUNCY, EASE_IN, HANDOFF, PathArrow, Threads, bump, clamp, kf, mix, ps, sp, useF} from '../kit';
import {
  Actor,
  Book,
  Bowl,
  Floor,
  Flag,
  HeroWord,
  INK,
  Illo,
  LetterTile,
  Magnifier,
  Shine,
  Slot,
  WordBlock,
  bob,
  bookEmit,
  fromBehind,
  push,
  rise,
  sink,
} from '../props';

// A1 · Pembuka (0–29.3 dtk, ter-mount sampai 29.9). Setiap frasa VO = satu ketukan visual (beats.md A1 · S01–S02).
// Motif: Buku (sumber semua benda), angka 0 / 1 sebagai ilustrasi, hero 日本語, slot dasar + balok kata + Mangkuk.
// Serah-terima: hero 日本語 diam tepat di HANDOFF.a1a2.hero pada 29.3 lalu berhenti digambar (A2 mengambil alih).

const H = HANDOFF.a1a2;

// ───────────────────────────── ilustrasi lokal (Illo + Shine + INK 3 px, token C) ─────────────────────────────
/** Angka 0 sebagai benda: cincin emas tebal. Kanvas 260×340. */
const Zero: React.FC = () => (
  <Illo w={260} h={340}>
    <path
      d="M 130 0 C 210 0 260 70 260 170 C 260 270 210 340 130 340 C 50 340 0 270 0 170 C 0 70 50 0 130 0 Z M 130 78 C 98 78 76 116 76 170 C 76 224 98 262 130 262 C 162 262 184 224 184 170 C 184 116 162 78 130 78 Z"
      fill={C.gold}
      fillRule="evenodd"
      stroke={INK}
      strokeWidth={3}
    />
    <path d="M 130 262 C 162 262 184 224 184 170 C 184 150 181 132 176 118 C 172 160 160 236 112 258 Z" fill={C.goldShadow} opacity={0.55} />
    <Shine x={34} y={70} w={20} h={120} o={0.4} />
  </Illo>
);

/** Angka 1 sebagai benda: batang emas dengan kait dan alas. Kanvas 220×360. */
const One: React.FC = () => (
  <Illo w={220} h={360}>
    <path
      d="M 30 92 L 128 6 L 168 6 L 168 292 L 210 292 L 210 354 L 22 354 L 22 292 L 92 292 L 92 120 L 54 146 Z"
      fill={C.gold}
      stroke={INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <rect x={148} y={20} width={20} height={272} fill={C.goldShadow} opacity={0.45} />
    <Shine x={102} y={60} w={18} h={200} o={0.38} />
  </Illo>
);

/** Penanda tujuan (pin peta) di ujung jalur bercabang. Kanvas 80×110. */
const Pin: React.FC<{color: string}> = ({color}) => (
  <Illo w={80} h={110} line={5}>
    <path d="M 40 108 C 30 86 0 64 0 40 C 0 18 18 0 40 0 C 62 0 80 18 80 40 C 80 64 50 86 40 108 Z" fill={color} stroke={INK} strokeWidth={3} />
    <circle cx={40} cy={40} r={16} fill={C.bgDeep} stroke={INK} strokeWidth={3} />
    <Shine x={14} y={14} w={12} h={26} o={0.4} />
  </Illo>
);

/** Bintang kilau empat sudut. Kanvas 70×70. */
const Star: React.FC<{color?: string}> = ({color = C.gold}) => (
  <Illo w={70} h={70} line={4}>
    <path d="M 35 0 Q 41 29 70 35 Q 41 41 35 70 Q 29 41 0 35 Q 29 29 35 0 Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </Illo>
);

/** Kertas washi dengan あ tulisan kuas + kuas yang bergerak. Kanvas 230×210. brush = sudut kuas (deg). */
const PaperBrush: React.FC<{brush: number}> = ({brush}) => (
  <Illo w={230} h={210}>
    <g transform="rotate(-4 100 110)">
      <rect x={10} y={20} width={170} height={180} rx={10} fill={C.text} stroke={INK} strokeWidth={3} />
      <rect x={10} y={20} width={170} height={22} rx={10} fill={C.hanko} stroke={INK} strokeWidth={3} />
      <text x={95} y={160} textAnchor="middle" fontFamily={FONT.jp} fontWeight={900} fontSize={118} fill={INK}>
        あ
      </text>
    </g>
    <g transform={`rotate(${32 + brush} 196 150)`}>
      <rect x={186} y={-6} width={20} height={130} rx={8} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
      <rect x={183} y={118} width={26} height={22} rx={4} fill={C.gold} stroke={INK} strokeWidth={3} />
      <path d="M 184 140 L 208 140 Q 206 170 196 186 Q 186 170 184 140 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <Shine x={190} y={4} w={6} h={90} o={0.35} />
    </g>
  </Illo>
);

/** Balon ucapan berisi tiga titik yang berdenyut (tanpa teks). Kanvas 170×120. */
const Speech: React.FC<{t: number}> = ({t}) => (
  <Illo w={170} h={120}>
    <path d="M 24 0 L 146 0 Q 170 0 170 24 L 170 70 Q 170 94 146 94 L 70 94 L 36 120 L 44 94 L 24 94 Q 0 94 0 70 L 0 24 Q 0 0 24 0 Z" fill={C.indigoDeep} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={50 + i * 35} cy={47} r={11 + 3 * Math.max(0, Math.sin(t * 6 - i * 0.9))} fill={C.gold} stroke={INK} strokeWidth={3} />
    ))}
    <Shine x={14} y={10} w={60} h={10} o={0.3} />
  </Illo>
);

/** Cincin kejut saat 1 berubah jadi 日本語 (bukan teks). */
const Ring: React.FC<{p: number}> = ({p}) =>
  p <= 0 || p >= 1 ? null : (
    <div
      style={{
        width: 300 + 500 * p,
        height: 300 + 500 * p,
        borderRadius: '50%',
        border: `${10 * (1 - p) + 2}px solid ${C.gold}`,
        opacity: 1 - p,
        boxShadow: `0 0 40px ${C.gold}`,
      }}
    />
  );

// ───────────────────────────── tata letak ─────────────────────────────
const FLOOR = 1330;
const BOOK_A = {x: 490, y: 1190, s: 0.55}; // buku yang "dipegang" Actor di detik 0.42
const BOOK_B = {x: 540, y: 1180, s: 0.9}; // buku sumber kosakata/kanji (4.6–9.06)
const EMIT_B = bookEmit(BOOK_B.x, BOOK_B.y, BOOK_B.s);

// ubin kanji yang menyembur di 7.0 (posisi melayang, tidak bertumpuk) → baris tersusun di 7.72
const ROW_Y = 640;
const FLY = [
  {ch: '日', ruby: 'にち', fly: [705, 420], row: 435, r: 7},
  {ch: '本', ruby: 'ほん', fly: [880, 650], row: 595, r: -6},
  {ch: '語', ruby: 'ご', fly: [575, 770], row: 755, r: 5},
  {ch: '字', ruby: 'じ', fly: [255, 790], row: 915, r: -8},
] as const;
const KOTOBA = {fly: [300, 470], row: 220};

const PATHS = [
  {d: 'M 540 930 C 520 840 300 850 230 735', end: [230, 690], color: C.indigoSoft},
  {d: 'M 540 930 C 540 840 540 760 540 665', end: [540, 620], color: C.gold},
  {d: 'M 540 930 C 560 840 780 850 850 735', end: [850, 690], color: C.matcha},
] as const;

// S02 · panggung + tiga slot
const STAGE = {y: 880, w: 940, h: 600};
const SLOT = {y: 860, w: 260, h: 360, x: [230, 540, 850]};
const BOOK_C = {x: 540, y: 1290, s: 0.62};
const EMIT_C = bookEmit(BOOK_C.x, BOOK_C.y, BOOK_C.s);
const BLOCKS = [
  {segs: [{t: '私', r: 'わたし'}, {t: 'は'}], dy: -108},
  {segs: [{t: 'ご'}, {t: '飯', r: 'はん'}, {t: 'を'}], dy: 0},
  {segs: [{t: '食', r: 'た'}, {t: 'べます'}], dy: 108},
];

export const Act1_Pembuka: React.FC = () => {
  const f = useF();
  const t = f / FPS;

  // ═════════ S01 ═════════
  // 0.00 "Mau" Actor naik · 0.42 "belajar" Buku · 1.08 "Jepang" Bendera dari belakang Buku · 1.58 "nol" semua didorong kiri
  const actor1 = rise(f, 0.0);
  const book1 = rise(f, 0.42);
  const flag1 = fromBehind(f, 1.08, [BOOK_A.x, BOOK_A.y], [470, 690]);
  const out1 = push(f, 1.58, -1100);

  // 1.58 angka 0 (BOUNCY) → 2.38 mengecil ke atas → 4.6 tenggelam
  const zero = sp(f, 1.58, BOUNCY);
  const zeroK = kf(f, [[2.38, 1.15], [2.9, 0.5]]);
  const zeroY = kf(f, [[2.38, 760], [2.9, 420]]);
  const zeroOut = sink(f, 4.6);

  // 2.38 Actor bingung + bubble tanya · 3.1 tiga jalur bercabang · 4.6 tenggelam
  const lost = rise(f, 2.38);
  const lostOut = sink(f, 4.6);

  // 4.6 Buku naik · 5.4 terbuka · 5.78 言葉 · 7.0 kanji · 7.72 tersusun · 8.8 buku menutup · 9.06 buku tenggelam
  const book2 = rise(f, 4.6);
  const book2Out = sink(f, 9.06);
  const open2 = kf(f, [[5.4, 0], [5.78, 1], [8.75, 1], [9.02, 0]]);
  const arrange = ps(f, 7.72, 8.25);
  const kotoba = fromBehind(f, 5.78, EMIT_B, [540, 660]);
  const aside = ps(f, 6.9, 7.3);
  const kotX = mix(kotoba.x, KOTOBA.fly[0], aside);
  const kotY = mix(kotoba.y, KOTOBA.fly[1], aside);
  const rowL = push(f, 9.06, -900);
  const rowR = push(f, 9.06, 900);
  const underline = ps(f, 8.08, 8.5);

  // 9.06 angka 1 menghantam · 9.6 "penting" stempel · 10.58 "pahami" miring + kaca pembesar · 13.88 → 日本語
  const one = sp(f, 9.06, BOUNCY);
  const oneOut = ps(f, 13.88, 14.12, EASE_IN);
  const oneR = kf(f, [[10.58, 0], [10.9, -8], [12.12, -8], [12.5, 0]]);
  const oneX = kf(f, [[10.58, 540], [10.9, 440], [12.12, 440], [12.5, 540]]);
  const stamp = sp(f, 9.6, BOUNCY);
  const stampOut = sink(f, 10.58, 0.35);
  const mag = fromBehind(f, 10.58, [440, 760], [690, 830]);
  const magOut = sink(f, 13.24);
  const magX = kf(f, [[10.9, 0], [11.7, -60], [12.5, 40], [13.2, -20]]);
  const magY = kf(f, [[10.9, 0], [11.7, -80], [12.5, -30], [13.2, -90]]);

  // 13.24 "apa" Actor + tanya · 14.14 "Jepang" kaget · 15.36 keluar kanan
  const ask = rise(f, 13.24);
  const askOut = push(f, 15.36, 700);
  const askExpr = t < 14.14 ? 'confused' : 'surprised';

  // hero 日本語: 13.88 muncul · 15.36 ke judul y 380 · 27.26 turun kembali → HANDOFF di 29.3
  const hero = sp(f, 13.88);
  const heroY = kf(f, [[15.36, H.hero.y], [16.0, 380], [27.26, 380], [28.2, H.hero.y]]);
  const heroK = kf(f, [[15.36, 1], [16.0, 0.45], [27.26, 0.45], [28.2, 1]]);
  const heroS = t >= 28.2 ? 1 : heroK * mix(0.6, 1, hero);
  const heroGlow = t < 20 ? kf(f, [[13.88, 1], [14.6, 0.35], [15.36, 0]]) : kf(f, [[27.76, 0], [28.04, 0.8], [28.9, 0]]);
  const stars = [
    [250, 560],
    [835, 545],
    [300, 860],
    [790, 875],
  ];
  const starsOut = sink(f, 15.36, 0.35);

  // ═════════ S02 ═════════
  // 15.92 Buku naik di tengah · 16.48 terbuka · 17.8 turun ke bawah panggung · 18.2 slot keluar dari buku
  const book3 = rise(f, 15.92);
  const open3 = kf(f, [[16.4, 0], [16.75, 1]]);
  const toStage = ps(f, 17.8, 18.3);
  const book3Out = sink(f, 26.1);
  const stage = rise(f, 17.8, 200);
  const stageOut = sink(f, 27.26, 0.45);
  const side = sink(f, 26.1);
  const grow = ps(f, 26.1, 26.6);
  const s1Out = sink(f, 27.26);

  // isi slot: 20.04 kertas + kuas · 21.08 balok kata · 22.34 Mangkuk · 22.64 balon ucapan · 23.54 Actor senang
  const fill1 = fromBehind(f, 20.04, EMIT_C, [SLOT.x[0], SLOT.y]);
  const fill3 = fromBehind(f, 22.34, EMIT_C, [SLOT.x[2], SLOT.y + 70]);
  const speech = fromBehind(f, 22.64, [SLOT.x[2], SLOT.y + 70], [SLOT.x[2] - 10, SLOT.y - 95]);
  const happy = rise(f, 23.54, 120);
  const slot1X = mix(SLOT.x[0], 540, grow);
  const slot1K = mix(1, 1.3, grow);

  // 27.76 "bahasa" Bendera naik di bawah hero · 28.9 tenggelam (selesai sebelum 29.3)
  const flag2 = rise(f, 27.76);
  const flag2Out = sink(f, 28.9, 0.35);

  return (
    <>
      {/* ── 0–1.58: Actor memegang buku, Bendera di atas → didorong keluar kiri ── */}
      <Floor y={FLOOR} x0={150 + out1.dx} x1={700 + out1.dx} o={actor1.o * out1.o} />
      <At x={flag1.x + out1.dx} y={flag1.y + bob(f, 0, 5)} s={flag1.s} o={flag1.o * out1.o}>
        <Flag w={280} pole wave={t} />
      </At>
      <Actor x={360 + out1.dx} y={FLOOR + actor1.dy} h={380} expression="happy" lean={kf(f, [[0.42, 0], [0.8, 4]])} o={actor1.o * out1.o} />
      <At x={BOOK_A.x + out1.dx} y={BOOK_A.y + book1.dy} s={BOOK_A.s} r={-8} o={book1.o * out1.o}>
        <Book />
      </At>

      {/* ── 1.58–4.6: 0 · bingung · tiga jalur ── */}
      {PATHS.map((p, i) => (
        <PathArrow key={i} d={p.d} p={ps(f, 3.1 + i * 0.12, 3.6 + i * 0.12)} color={p.color} dashed width={12} o={lostOut.o} />
      ))}
      {PATHS.map((p, i) => {
        const pin = sp(f, 3.5 + i * 0.12, BOUNCY);
        return (
          <At key={i} x={p.end[0]} y={p.end[1] + lostOut.dy + bob(f, i, 6, 2.4)} s={pin} o={clamp(pin * 3) * lostOut.o}>
            <Pin color={p.color} />
          </At>
        );
      })}
      <Floor y={FLOOR} x0={300} x1={780} o={lost.o * lostOut.o} />
      <Actor
        x={540}
        y={FLOOR + lost.dy + lostOut.dy}
        h={360}
        expression="confused"
        bubble="question"
        sway={t < 4.6 ? 4 : 0}
        o={lost.o * lostOut.o}
      />
      <At y={zeroY + zeroOut.dy + (t > 2.9 ? bob(f, 2, 6) : 0)} s={zero * zeroK} r={kf(f, [[2.9, 0], [3.4, -6], [4.0, 6], [4.6, 0]])} o={clamp(zero * 3) * zeroOut.o}>
        <Zero />
      </At>

      {/* ── 4.6–9.06: Buku · 言葉 · kanji menyembur · tersusun (benda dari buku digambar lebih dulu) ── */}
      <Threads lines={[{from: [95, ROW_Y + 130], to: [985, ROW_Y + 130], p: underline, o: Math.min(rowL.o, rowR.o)}]} />
      {FLY.map((k, i) => {
        const b = fromBehind(f, 7.0 + i * 0.1, EMIT_B, k.fly as unknown as [number, number]);
        const x = mix(b.x, k.row, arrange);
        const y = mix(b.y, ROW_Y, arrange);
        const pushed = k.row < 540 ? rowL : rowR;
        const lit = bump(f, 8.08 + i * 0.08, 8.5 + i * 0.08);
        return (
          <At key={k.ch} x={x + pushed.dx} y={y} s={b.s} r={k.r * (1 - arrange)} o={b.o * pushed.o}>
            <LetterTile ch={k.ch} ruby={k.ruby} w={140} h={170} size={80} lit={lit} />
          </At>
        );
      })}
      <At
        x={mix(kotX, KOTOBA.row, arrange) + rowL.dx}
        y={mix(kotY, ROW_Y, arrange)}
        s={kotoba.s * (1 + 0.06 * bump(f, 6.02, 6.44))}
        r={-5 * (1 - arrange) * aside}
        o={kotoba.o * rowL.o}
      >
        <WordBlock segs={[{t: '言葉', r: 'ことば'}]} idn="kosakata" w={250} h={220} size={72} lit={bump(f, 5.78, 6.6)} />
      </At>
      <At x={BOOK_B.x} y={BOOK_B.y + book2.dy + book2Out.dy} s={BOOK_B.s * (1 + 0.05 * bump(f, 6.95, 7.3))} o={book2.o * book2Out.o}>
        <Book open={open2} glow={open2 * (0.6 + 0.4 * bump(f, 6.9, 7.5))} />
      </At>

      {/* ── 9.06–13.88: 1 menghantam · PENTING · kaca pembesar ── */}
      <At x={mag.x + magX} y={mag.y + magY + magOut.dy} s={mag.s} r={bob(f, 3, 4, 2)} o={mag.o * magOut.o}>
        <Magnifier size={280} />
      </At>
      <At
        x={oneX}
        y={760 + (t > 9.6 ? bob(f, 1, 6) : 0)}
        s={mix(2.1, 1.3, one) * (1 + 0.08 * bump(f, 9.6, 9.95)) * (1 - 0.7 * oneOut)}
        r={oneR}
        o={clamp(one * 3) * (1 - oneOut)}
      >
        <One />
      </At>
      <At x={790} y={1110 + stampOut.dy} s={mix(1.7, 1, stamp)} o={clamp(stamp * 3) * stampOut.o}>
        <Stamp text="PENTING" color={C.gold} size={64} rotate={-7} style={{whiteSpace: 'nowrap'}} />
      </At>

      {/* ── 13.24–15.36: Actor bertanya · 13.88 1 → 日本語 + kilau ── */}
      {stars.map(([x, y], i) => {
        const st = sp(f, 13.95 + i * 0.07, BOUNCY);
        return (
          <At key={i} x={x} y={y + starsOut.dy + bob(f, i + 4, 6, 2.2)} s={st * (0.85 + 0.2 * Math.sin(t * 4 + i))} r={t * 40 + i * 20} o={clamp(st * 3) * starsOut.o}>
            <Star color={i % 2 ? C.goldSoft : C.gold} />
          </At>
        );
      })}
      <At y={H.hero.y} o={1}>
        <Ring p={ps(f, 13.88, 14.5)} />
      </At>
      <Actor
        x={870}
        y={1360 + ask.dy}
        h={300}
        expression={askExpr}
        bubble={t < 14.14 ? 'question' : 'exclamation'}
        lean={t < 14.14 ? -3 : 0}
        dy={-18 * bump(f, 14.14, 14.45)}
        o={ask.o * askOut.o}
        s={1}
        flip
      />

      {/* ── S02 · panggung + slot + isi (benda dari buku digambar sebelum buku) ── */}
      <At y={STAGE.y + stage.dy + stageOut.dy} o={stage.o * stageOut.o}>
        <Surface tone="inset" stitch={false} radius={40} style={{width: STAGE.w, height: STAGE.h}} />
      </At>
      <Floor y={STAGE.y + 250 + stage.dy + stageOut.dy} x0={130} x1={950} o={stage.o * stageOut.o} />
      {SLOT.x.map((sx, i) => {
        const b = fromBehind(f, 18.2 + i * 0.12, EMIT_C, [sx, SLOT.y]);
        const filledAt = [20.04, 21.08, 22.34][i];
        const lit = i === 0 ? Math.max(ps(f, filledAt, filledAt + 0.3) * 0.5, grow) : ps(f, filledAt, filledAt + 0.3) * 0.5;
        const x = i === 0 ? mix(b.x, slot1X, grow) : b.x;
        const out = i === 0 ? s1Out : side;
        return (
          <At key={sx} x={x} y={b.y + out.dy} s={b.s * (i === 0 ? slot1K : 1)} o={b.o * out.o}>
            <Slot w={SLOT.w} h={SLOT.h} lit={lit} />
          </At>
        );
      })}
      {BLOCKS.map((bk, i) => {
        const b = fromBehind(f, 21.08 + i * 0.12, EMIT_C, [SLOT.x[1], SLOT.y + bk.dy]);
        return (
          <At key={i} x={b.x} y={b.y + side.dy} s={b.s} o={b.o * side.o}>
            <WordBlock segs={bk.segs} w={220} h={96} size={40} lit={bump(f, 21.4 + i * 0.12, 21.9 + i * 0.12)} />
          </At>
        );
      })}
      <At x={speech.x} y={speech.y + side.dy + bob(f, 5, 4)} s={speech.s} o={speech.o * side.o}>
        <Speech t={t} />
      </At>
      <At x={fill3.x} y={fill3.y + side.dy} s={fill3.s * (1 + 0.05 * bump(f, 23.54, 24.0))} o={fill3.o * side.o}>
        <Bowl w={190} chopsticks />
      </At>
      <At x={mix(fill1.x, slot1X, grow) - 12 * slot1K} y={fill1.y + s1Out.dy} s={fill1.s * slot1K * 0.74} o={fill1.o * s1Out.o}>
        <PaperBrush brush={bob(f, 0, 7, 3.2)} />
      </At>
      <At
        x={mix(BOOK_B.x, BOOK_C.x, toStage)}
        y={mix(1000, BOOK_C.y, toStage) + book3.dy + book3Out.dy}
        s={mix(0.85, BOOK_C.s, toStage) * (1 + 0.05 * (bump(f, 18.15, 18.6) + bump(f, 20.0, 20.4) + bump(f, 21.04, 21.5) + bump(f, 22.3, 22.7)))}
        o={book3.o * book3Out.o}
      >
        <Book open={open3} glow={open3} />
      </At>
      <Actor x={880} y={1438 + happy.dy + side.dy} h={220} expression="happy" bubble="exclamation" sway={2} o={happy.o * side.o} />

      {/* 27.76 Bendera di bawah hero */}
      <At y={1100 + flag2.dy + flag2Out.dy} o={flag2.o * flag2Out.o}>
        <Flag w={300} wave={t} />
      </At>

      {/* ── hero 日本語 (persisten 13.88 → serah-terima 29.3) ── */}
      {t >= 13.88 && t < H.at && (
        <At x={H.hero.x} y={heroY} s={heroS} o={t >= 28.2 ? 1 : clamp(hero * 2)}>
          <HeroWord size={H.hero.size} glow={heroGlow} />
        </At>
      )}
    </>
  );
};
