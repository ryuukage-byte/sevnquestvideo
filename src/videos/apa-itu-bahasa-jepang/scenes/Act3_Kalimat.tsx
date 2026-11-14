import React from 'react';
import type {AvatarExpressionType} from '../../../shared/components/Avatar';
import {Stamp, Surface} from '../../../shared/components/ui';
import {C, FONT, FPS} from '../../../shared/theme';
import {At, BOUNCY, EASE_IN, EASE_IO, HANDOFF, JpLine, RubyKanji, Seg, Threads, bump, clamp, kf, mix, ps, sp, useF} from '../kit';
import {Actor, Bowl, Flag, Floor, INK, Illo, LetterTile, Shine, Slot, WordBlock, bob, fromBehind, push, rise, sink} from '../props';
import {WORDS, finalOrder} from './S07_SusunanKalimat';

// A3 · Susunan kalimat (79.9–122.5 dtk, ter-mount sampai 123.1). Semua anchor = detik narasi (words.ts).
// Masuk: indeks あ ア 日 + 日本 + Bendera dari HANDOFF.a2a3. Keluar: balok 私は / ご飯を / 食べます + Mangkuk
// diam tepat di HANDOFF.a3a4 pada 122.4 dan tidak digambar lagi mulai 122.5 (A4 mengambil alih).
//
// Dunia babak ini: rel JP (kartu kalimat, y 470, bendera Jepang di sudutnya) di atas, rel ID (tiga slot, y 880,
// bendera Indonesia di sudutnya) di tengah, dan lantai y 1330 tempat Actor (saya), sumpit (makan), Mangkuk (nasi).

const IN = HANDOFF.a2a3;
const OUT = HANDOFF.a3a4;
const B = OUT.blocks;
const XS: number[] = B.items.map((b) => b.x); // slot kiri → kanan: 215 · 540 · 865
type Id = 'saya' | 'nasi' | 'makan';
const BLOCK = Object.fromEntries(B.items.map((b) => [b.id, b])) as Record<Id, (typeof B.items)[number]>;

// Urutan Indonesia (WORDS) → urutan Jepang lewat reorderSwaps/finalOrder (kata kerja menggelembung ke akhir).
const ORDER = finalOrder(WORDS); // slot → indeks kata
const initSlot = (id: Id) => WORDS.findIndex((w) => w.id === id);
const finalSlot = (id: Id) => ORDER.indexOf(initSlot(id));

const ROW = B.y; // 880
const FLOOR = 1330;
const PAPER = C.text;

// kata diucapkan (words.ts)
const SAID = {saya: 86.54, makan: 87.08, nasi: 87.6};
// "saya, nasi, makan" (95.68 / 96.22 / 96.96)
const SAID_JP = {saya: 95.68, nasi: 96.22, makan: 96.96};

// ── kartu kalimat Jepang (rel JP)
const CARD_Y = 470;
const LINE_Y = 490;
const LS = 84; // ukuran huruf kalimat
const LINE_X0 = 540 - (10 * LS) / 2; // 私は ご飯を 食べます 。 = 10 aksara
const gx = (i0: number, n: number) => LINE_X0 + (i0 + n / 2) * LS;
const G = {watashi: gx(0, 1), wa: gx(1, 1), gohan: gx(2, 2), o: gx(4, 1), taberu: gx(5, 4)};
const GROUP_X = [gx(0, 2), gx(2, 3), gx(5, 4)]; // 私は · ご飯を · 食べます

// ── partikel (S09): は dan を keluar dari kalimat, が に で keluar dari belakang manik sebelumnya
const BEAD_Y = 680;
const BEAD_OUT = 108.26;
const BEADS: {ch: string; at: number; x: number; from: [number, number]; line?: boolean}[] = [
  {ch: 'で', at: 108.0, x: 860, from: [700, BEAD_Y]},
  {ch: 'に', at: 107.28, x: 700, from: [540, BEAD_Y]},
  {ch: 'が', at: 106.18, x: 380, from: [220, BEAD_Y]},
  {ch: 'を', at: 106.82, x: 540, from: [G.o, LINE_Y], line: true},
  {ch: 'は', at: 105.1, x: 220, from: [G.wa, LINE_Y], line: true},
];

// ── S10: Actor menaiki tiga tingkat, lalu turun ke tengah
const STEP_X = (i: number) => 440 + i * 160;
const STEP_TOP = (i: number) => FLOOR - 100 * (i + 1);
const HOPS: {at: number; dur: number; to: [number, number]; h: number}[] = [
  {at: 112.6, dur: 0.3, to: [STEP_X(0), STEP_TOP(0)], h: 70},
  {at: 112.95, dur: 0.3, to: [STEP_X(1), STEP_TOP(1)], h: 70},
  {at: 113.3, dur: 0.3, to: [STEP_X(2), STEP_TOP(2)], h: 70},
  {at: 115.28, dur: 0.55, to: [540, FLOOR], h: 120},
];
const SIDE = {home: 280, office: 800};
const BACK = 121.96; // semua kembali ke HANDOFF.a3a4
const BACK_END = 122.4;
const S10_OUT = 121.76; // "berbeda" — rumah/kantor didorong keluar ke samping sebelum balok kembali

// ───────────────────────────── benda gambar khusus babak ─────────────────────────────
/** Bendera Indonesia (merah-putih), kain berkibar seperti Flag. */
const IdFlag: React.FC<{w: number; wave?: number}> = ({w, wave}) => {
  const h = w * 0.66;
  const a = wave === undefined ? 0 : Math.sin(wave * 3 + 1) * w * 0.035;
  const edge = (y: number) => `Q ${w / 4} ${y - a} ${w / 2} ${y} T ${w} ${y}`;
  const back = (y: number) => `Q ${(3 * w) / 4} ${y + a} ${w / 2} ${y} T 0 ${y}`;
  return (
    <Illo w={w} h={h}>
      <path d={`M 0 0 ${edge(0)} L ${w} ${h / 2} ${back(h / 2)} Z`} fill={C.hanko} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M 0 ${h / 2} ${edge(h / 2)} L ${w} ${h} ${back(h)} Z`} fill={PAPER} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <Shine x={w * 0.1} y={h * 0.1} w={w * 0.4} h={Math.max(4, h * 0.08)} o={0.35} />
    </Illo>
  );
};

/** Sumpit menjepit segumpal nasi (makan). */
const Chopsticks: React.FC = () => (
  <Illo w={200} h={200}>
    <rect x={92} y={-10} width={14} height={190} rx={6} fill={C.gold} stroke={INK} strokeWidth={3} transform="rotate(-24 100 90)" />
    <rect x={112} y={-10} width={14} height={190} rx={6} fill={C.goldShadow} stroke={INK} strokeWidth={3} transform="rotate(-12 120 90)" />
    <ellipse cx={140} cy={178} rx={26} ry={16} fill={PAPER} stroke={INK} strokeWidth={3} />
    <ellipse cx={132} cy={174} rx={5} ry={3} fill={C.textSecondary} opacity={0.5} />
    <ellipse cx={148} cy={180} rx={5} ry={3} fill={C.textSecondary} opacity={0.5} />
    <Shine x={124} y={168} w={14} h={6} o={0.6} />
  </Illo>
);

/** Koin urutan 1 / 2 / 3. */
const Coin: React.FC<{n: number}> = ({n}) => (
  <Illo w={64} h={64} line={5}>
    <circle cx={32} cy={32} r={30} fill={C.gold} stroke={INK} strokeWidth={3} />
    <circle cx={32} cy={32} r={22} fill="none" stroke={C.goldShadow} strokeWidth={3} opacity={0.6} />
    <text x={32} y={45} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={38} fill={INK}>
      {n}
    </text>
    <Shine x={14} y={12} w={18} h={7} o={0.5} />
  </Illo>
);

/** Satu anak tangga tingkat kesopanan. */
const Step: React.FC<{h: number; color: string; lip: string}> = ({h, color, lip}) => (
  <Illo w={160} h={h}>
    <rect x={0} y={0} width={160} height={h} rx={14} fill={color} stroke={INK} strokeWidth={3} />
    <rect x={0} y={0} width={160} height={24} rx={12} fill={lip} stroke={INK} strokeWidth={3} />
    <Shine x={14} y={34} w={12} h={Math.max(20, h - 60)} o={0.22} />
  </Illo>
);

/** Bubble ucapan; p 0..1 = tiga garis ucapan tergambar. */
const SpeechBubble: React.FC<{p: number}> = ({p}) => (
  <Illo w={280} h={200}>
    <path
      d="M 36 0 L 244 0 Q 280 0 280 36 L 280 124 Q 280 160 244 160 L 236 160 L 262 200 L 196 160 L 36 160 Q 0 160 0 124 L 0 36 Q 0 0 36 0 Z"
      fill={PAPER}
      stroke={INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M 44 ${44 + i * 36} q 24 -14 48 0 t 48 0 t 48 0 t 48 0`}
        fill="none"
        stroke={[C.matcha, C.indigo, C.gold][i]}
        strokeWidth={9}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${clamp(p * 3 - i)} 1`}
      />
    ))}
    <Shine x={30} y={14} w={120} h={10} o={0.5} />
  </Illo>
);

/** Rumah (situasi santai). */
const House: React.FC = () => (
  <Illo w={230} h={200}>
    <rect x={30} y={86} width={170} height={114} rx={10} fill={C.indigo} stroke={INK} strokeWidth={3} />
    <path d="M 8 96 L 115 8 L 222 96 Z" fill={C.hanko} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={52} y={112} width={52} height={44} rx={6} fill={C.goldSoft} stroke={INK} strokeWidth={3} />
    <line x1={78} y1={112} x2={78} y2={156} stroke={INK} strokeWidth={3} />
    <rect x={128} y={120} width={46} height={80} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
    <circle cx={164} cy={162} r={4} fill={C.gold} />
    <Shine x={44} y={96} w={10} h={50} o={0.25} />
    <Shine x={70} y={50} w={60} h={9} o={0.35} />
  </Illo>
);

/** Gedung kantor (situasi sopan). */
const Office: React.FC = () => (
  <Illo w={200} h={210}>
    <rect x={92} y={0} width={8} height={24} fill={C.textMuted} stroke={INK} strokeWidth={3} />
    <rect x={20} y={20} width={160} height={190} rx={10} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2].map((c) => (
        <rect
          key={`${r}${c}`}
          x={38 + c * 46}
          y={38 + r * 38}
          width={32}
          height={24}
          rx={4}
          fill={(r + c) % 2 ? C.indigoSoft : C.gold}
          stroke={INK}
          strokeWidth={3}
        />
      )),
    )}
    <rect x={78} y={176} width={44} height={34} rx={4} fill={C.indigo} stroke={INK} strokeWidth={3} />
    <Shine x={30} y={30} w={9} h={60} o={0.25} />
  </Illo>
);

/** Meja rendah rumah (chabudai) + cangkir teh. */
const LowTable: React.FC = () => (
  <Illo w={260} h={130}>
    <rect x={112} y={10} width={44} height={40} rx={10} fill={C.matcha} stroke={INK} strokeWidth={3} />
    <rect x={112} y={10} width={44} height={12} rx={6} fill={C.matchaDeep} stroke={INK} strokeWidth={3} />
    <rect x={40} y={92} width={22} height={38} rx={6} fill={C.goldShadow} stroke={INK} strokeWidth={3} />
    <rect x={198} y={92} width={22} height={38} rx={6} fill={C.goldShadow} stroke={INK} strokeWidth={3} />
    <ellipse cx={130} cy={74} rx={130} ry={28} fill={C.gold} stroke={INK} strokeWidth={3} />
    <ellipse cx={130} cy={70} rx={108} ry={18} fill="none" stroke={C.goldShadow} strokeWidth={3} opacity={0.6} />
    <Shine x={40} y={62} w={60} h={8} o={0.45} />
  </Illo>
);

/** Meja kantor + laptop + kertas. */
const Desk: React.FC = () => (
  <Illo w={280} h={150}>
    <rect x={150} y={18} width={80} height={52} rx={6} fill={PAPER} stroke={INK} strokeWidth={3} transform="rotate(-6 190 44)" />
    <path d="M 38 66 L 50 4 L 136 4 L 124 66 Z" fill={C.textMuted} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 52 56 L 60 14 L 126 14 L 116 56 Z" fill={C.indigoSoft} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={0} y={64} width={280} height={26} rx={8} fill={C.indigo} stroke={INK} strokeWidth={3} />
    <rect x={18} y={88} width={24} height={62} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
    <rect x={238} y={88} width={24} height={62} rx={6} fill={C.indigoDeep} stroke={INK} strokeWidth={3} />
    <Shine x={16} y={70} w={90} h={7} o={0.4} />
  </Illo>
);

// ───────────────────────────── ekspresi Actor per ketukan ─────────────────────────────
const MOOD: {at: number; e: AvatarExpressionType; b?: 'exclamation' | 'question' | 'sweat'}[] = [
  {at: 0, e: 'happy'},
  {at: 89.54, e: 'surprised', b: 'exclamation'}, // "Jepang"
  {at: 90.6, e: 'neutral'},
  {at: 92.7, e: 'confused', b: 'question'}, // "Jika dilihat dari urutannya"
  {at: 95.68, e: 'happy'},
  {at: 98.92, e: 'excited', b: 'exclamation'}, // "kata kerja"
  {at: 100.64, e: 'surprised'},
  {at: 101.4, e: 'satisfied'}, // "di akhir"
  {at: 104.14, e: 'confused', b: 'question'}, // "partikel"
  {at: 105.1, e: 'happy'},
  {at: 108.26, e: 'confident'},
  {at: 110.74, e: 'neutral'},
  {at: 112.6, e: 'excited'}, // naik tingkat
  {at: 113.82, e: 'happy'}, // "cara kita berbicara"
  {at: 115.28, e: 'neutral'},
  {at: 116.18, e: 'happy'}, // santai
  {at: 117.14, e: 'confident'}, // sopan, membungkuk
  {at: 118.96, e: 'satisfied'},
];

export const Act3_Kalimat: React.FC = () => {
  const f = useF();
  const t = f / FPS;

  // ═════════════ S07 · masuk: indeks bertumpuk & pergi, 日本 tenggelam, Bendera mengecil jadi tanda rel JP ═════════════
  const stack = ps(f, 80.4, 80.75, EASE_IO);
  const away = push(f, 80.85, -1000, 0.45);
  const nihonOut = sink(f, 81.36, 0.3);

  const railOut = sink(f, 110.74); // rel JP + kartu kalimat keluar di awal S10
  // 82.38 "susunan" Bendera Jepang besar di rel JP · 83.64 "dari" geser kiri, Bendera Indonesia naik di kanan
  // (83.82 "bahasa Indonesia") · 84.36 "Dalam" keduanya mengecil ke sudut relnya masing-masing.
  const flagW = kf(f, [
    [81.8, IN.flag.w],
    [82.38, 260],
    [84.36, 260],
    [84.8, 102],
  ]);
  const flagX = kf(f, [
    [81.8, IN.flag.x],
    [83.64, IN.flag.x],
    [83.95, 330],
    [84.36, 330],
    [84.8, 118],
  ]);
  const flagY = kf(f, [
    [81.8, IN.flag.y],
    [82.38, CARD_Y],
    [84.36, CARD_Y],
    [84.8, 352],
  ]);
  const flagS = 1 + 0.22 * bump(f, 88.48, 89.2) + 0.12 * bump(f, 90.22, 90.7);
  const flagR = kf(f, [
    [84.36, 0],
    [84.8, -8],
  ]);

  // rel JP: slot putus-putus 83.64 → kartu kalimat 90.0
  const jpRail = sp(f, 83.64);
  const jpRailLit = bump(f, 88.48, 90.0);
  const card = rise(f, 90.0, 80);

  // rel ID: tiga slot 82.38, menyala bergiliran saat "Dalam bahasa Indonesia"
  const idFlag = rise(f, 83.82, 160);
  const idFlagOut = sink(f, 110.84);
  const idMove = ps(f, 84.36, 84.8, EASE_IO);

  // ═════════════ blok kata ═════════════
  const blockPose = (id: Id) => {
    const i0 = initSlot(id);
    const i1 = finalSlot(id);
    let x: number = XS[i0];
    let y: number = ROW;
    let s = 1;
    let o = 1;
    let lit = 0;
    // masuk: saya naik; makan keluar dari belakang saya; nasi keluar dari belakang makan
    if (id === 'saya') {
      const r = rise(f, SAID.saya);
      y += r.dy;
      o = r.o;
    } else {
      const prev: Id = id === 'makan' ? 'saya' : 'makan';
      const b = fromBehind(f, SAID[id], [XS[initSlot(prev)], ROW], [XS[i0], ROW]);
      x = b.x;
      y = b.y;
      s = b.s;
      o = b.o;
    }
    // kalimat Jepang menyebut kata ini → baloknya berdenyut
    const jpAt = {saya: 90.22, nasi: 91.18, makan: 91.6}[id];
    lit += 0.8 * bump(f, jpAt, jpAt + 0.55);
    // tukar urutan (finalOrder): nasi melompat ke slot 2, kata kerja meluncur ke akhir
    if (i1 !== i0) {
      if (id === 'nasi') {
        const p = ps(f, SAID_JP.nasi, SAID_JP.nasi + 0.4, EASE_IO);
        x = mix(x, XS[i1], p);
        y -= Math.sin(Math.PI * p) * 80;
      } else {
        // 96.22 "nasi": kata kerja turun & menyingkir ke slot akhir (tidak tertutup ご飯を yang melompat ke slot 2),
        // 96.96 "makan": naik kembali ke baris dengan pegas.
        const d = ps(f, SAID_JP.nasi, SAID_JP.nasi + 0.25, EASE_IO) - ps(f, SAID_JP.makan, SAID_JP.makan + 0.3, EASE_IO);
        const early = ps(f, SAID_JP.nasi, SAID_JP.nasi + 0.3, EASE_IO);
        const p = Math.min(1.03, sp(f, SAID_JP.makan, BOUNCY));
        x = mix(x, XS[i1], Math.max(early, p));
        y += 70 * d;
        s *= 1 - 0.15 * d;
      }
    }
    const landAt = {saya: 95.68, nasi: 96.6, makan: 97.15}[id];
    lit += 0.7 * bump(f, landAt, landAt + 0.5);
    // S08: kata kerja disorot, terangkat, jatuh di akhir
    if (id === 'makan') {
      lit = Math.max(lit, ps(f, 98.92, 99.2) * (1 - ps(f, 102.3, 102.6)));
      y -= 90 * (ps(f, 100.64, 100.95, EASE_IO) - ps(f, 101.28, 101.4, EASE_IN));
      s *= 1 + 0.07 * bump(f, 101.4, 101.7);
    }
    s *= 1 + 0.05 * bump(f, landAt, landAt + 0.35);
    // S10: semua balok tenggelam; 食べます kembali sebagai bentuk sopan
    const outAt = 110.74 + i1 * 0.1;
    if (t >= BACK) {
      const p = ps(f, BACK, BACK_END, EASE_IO);
      if (id === 'makan') return {x: mix(SIDE.office, XS[i1], p), y: mix(520, ROW, p), s: mix(1.25, 1, p), o: 1, lit: 1 - p};
      const q = ps(f, BACK + 0.04, BACK_END, EASE_IO);
      return {x: XS[i1], y: mix(ROW + 160, ROW, q), s: 1, o: clamp(q * 2), lit: 0};
    }
    if (id === 'makan' && t >= 117.14) {
      const r = rise(f, 117.14);
      return {x: SIDE.office, y: 520 + r.dy, s: 1.25, o: r.o, lit: 1};
    }
    const out = sink(f, outAt);
    return {x, y: y + out.dy, s, o: o * out.o, lit: clamp(lit)};
  };

  // ═════════════ Mangkuk (nasi) & sumpit (makan) ═════════════
  const bowlPose = () => {
    if (t >= 118.96) {
      if (t >= BACK) {
        const p = ps(f, BACK, BACK_END, EASE_IO);
        return {x: OUT.bowl.x, y: mix(760, OUT.bowl.y, p) + bob(f, 2, 5) * (1 - p), w: mix(200, OUT.bowl.w, p), s: 1, o: 1};
      }
      const r = rise(f, 118.96);
      return {x: 540, y: 760 + r.dy + bob(f, 2, 5), w: 200, s: 1, o: r.o};
    }
    const e = fromBehind(f, SAID.nasi, [XS[1], 1150], [XS[2], 1150]); // keluar dari belakang sumpit
    const p = ps(f, SAID_JP.nasi, SAID_JP.nasi + 0.4, EASE_IO);
    const out = sink(f, 111.66);
    return {
      x: mix(e.x, OUT.bowl.x, p),
      y: e.y - Math.sin(Math.PI * p) * 40 + bob(f, 2, 5) + out.dy,
      w: OUT.bowl.w,
      s: e.s,
      o: e.o * out.o,
    };
  };
  const bowl = bowlPose();

  const sticks = (() => {
    const e = fromBehind(f, SAID.makan, [XS[0], 1180], [XS[1], 1150]); // keluar dari belakang Actor
    const eat = 46 * bump(f, 87.15, 87.6) + 34 * bump(f, 87.6, 88.1) + 46 * bump(f, 98.92, 99.45) + 46 * bump(f, 99.45, 99.95);
    const up = ps(f, SAID_JP.nasi, SAID_JP.nasi + 0.25, EASE_IO);
    const dip = 50 * bump(f, 96.5, 96.92);
    const slide = sp(f, SAID_JP.makan);
    const out = sink(f, 111.66);
    return {
      x: mix(e.x, XS[2], slide),
      y: e.y - eat - 50 * up * (1 - slide) + dip + bob(f, 5, 4) + out.dy,
      s: e.s,
      o: e.o * out.o,
      r: -6 * bump(f, 87.15, 88.1) + 4 * Math.sin(t * 1.4),
    };
  })();

  // ═════════════ koin urutan 1 2 3 (93.52) → turun ke balok pada "saya, nasi, makan" ═════════════
  const coinDrop = [SAID_JP.saya, SAID_JP.nasi + 0.05, SAID_JP.makan + 0.1];

  // ═════════════ Actor ═════════════
  const actorIn = rise(f, SAID.saya, 200);
  let ax = XS[0];
  let ay = FLOOR;
  let arc = 0;
  for (const h of HOPS) {
    if (t < h.at) break;
    const p = ps(f, h.at, h.at + h.dur, EASE_IO);
    arc = -Math.sin(Math.PI * p) * h.h;
    ax = mix(ax, h.to[0], p);
    ay = mix(ay, h.to[1], p);
  }
  const actorOut = sink(f, S10_OUT, 0.35);
  const mood = [...MOOD].reverse().find((m) => t >= m.at)!;
  const bubbleOn = mood.b && t < mood.at + 1.2 ? mood.b : undefined;
  const bow = 20 * ps(f, 117.14, 117.5, EASE_IO) * (1 - ps(f, 118.5, 118.9, EASE_IO));
  const actorFlip = t >= 116.18 && t < 117.14; // menghadap rumah (santai), lalu kembali menghadap kantor

  // ═════════════ kalimat 私はご飯を食べます。 ═════════════
  const partSeg = (ch: string, outAt: number, inAt: number): Seg => {
    const lifted = t >= outAt && t < 108.7;
    if (lifted) return {t: ch, in: inAt, c: C.textMuted};
    return {t: ch, in: inAt, c: C.indigoSoft, hl: {color: C.gold, at: t >= 108.7 ? 108.7 : 104.14}};
  };
  const SENTENCE: Seg[] = [
    {t: '私', r: 'わたし', in: 90.22},
    partSeg('は', 105.1, 90.7),
    {t: 'ご', in: 91.18},
    {t: '飯', r: 'はん', in: 91.18},
    partSeg('を', 106.82, 91.45),
    {t: '食', r: 'た', in: 91.6, hl: {color: C.gold, at: 98.92}},
    {t: 'べます', in: 91.6, hl: {color: C.gold, at: 98.92}},
    {t: '。', in: 101.4, c: C.gold},
  ];

  const threadPts = [G.watashi, G.wa, G.gohan, G.o, G.taberu];
  const threadO = 1 - ps(f, 110.74, 110.95);

  // ═════════════ S10 ═════════════
  const s10Out = sink(f, S10_OUT);
  const leftOut = push(f, S10_OUT, -720, 0.4);
  const rightOut = push(f, S10_OUT, 720, 0.4);
  const casual = rise(f, 116.18);
  const casualOut = leftOut;
  const house = rise(f, 116.4);
  const office = rise(f, 117.3);
  const table = fromBehind(f, 120.72, [SIDE.home, 1080], [SIDE.home, 1258]);
  const desk = fromBehind(f, 120.9, [SIDE.office, 1080], [SIDE.office, 1255]);
  const bubble = sp(f, 113.82, BOUNCY);
  const bubbleOut = sink(f, 115.28);

  const handoffLive = t < OUT.at;

  return (
    <>
      {/* ── masuk dari A2: indeks あ ア 日 bertumpuk lalu didorong ke kiri */}
      {t < 81.5 &&
        IN.index.tiles.map((tile, i) => (
          <At
            key={tile.ch}
            x={mix(tile.x, 520 + i * 20, stack) + away.dx}
            y={IN.index.y - stack * i * 10}
            r={stack * (i - 1) * 6}
            o={away.o}
            z={3 - i}
          >
            <LetterTile ch={tile.ch} ruby={'ruby' in tile ? tile.ruby : undefined} w={IN.index.w} h={IN.index.h} size={IN.index.size} />
          </At>
        ))}
      {t < 82 && (
        <At x={IN.nihon.x} y={IN.nihon.y + nihonOut.dy} o={nihonOut.o}>
          <RubyKanji k={IN.nihon.text} ruby={IN.nihon.ruby} size={IN.nihon.size} />
        </At>
      )}

      {/* ── rel JP: slot putus-putus → kartu kalimat */}
      <At y={CARD_Y + railOut.dy} s={0.9 + 0.1 * jpRail} o={clamp(jpRail * 2) * railOut.o}>
        <Slot w={960} h={230} radius={38} lit={jpRailLit} />
      </At>
      <At y={CARD_Y + card.dy + railOut.dy} o={card.o * railOut.o}>
        <Surface tone="card" radius={38} style={{width: 960, height: 230}} />
      </At>
      <At y={LINE_Y + card.dy + railOut.dy} o={card.o * railOut.o}>
        <JpLine f={f} segs={SENTENCE} size={LS} />
      </At>

      {/* benang hubungan antarkata (109.86) */}
      <Threads
        lines={threadPts.slice(0, -1).map((x0, k) => ({
          from: [x0, 612] as [number, number],
          to: [threadPts[k + 1], 612] as [number, number],
          p: ps(f, 109.86 + k * 0.12, 110.16 + k * 0.12),
          o: threadO,
          dot: ps(f, 110.0 + k * 0.12, 110.5 + k * 0.12),
        }))}
      />

      {/* Bendera Jepang (dari A2) → tanda rel JP */}
      <At x={flagX} y={flagY + railOut.dy} s={flagS} r={flagR} o={railOut.o} z={4}>
        <Flag w={flagW} wave={t} />
      </At>

      {/* ── rel ID: tiga slot */}
      {XS.map((x, i) => {
        const r = rise(f, 82.38 + i * 0.12, 120);
        const out = sink(f, 110.74 + i * 0.1);
        const lit = bump(f, 84.36 + i * 0.3, 85.0 + i * 0.3) + (i === 2 ? ps(f, 100.64, 100.8) * (1 - ps(f, 101.4, 101.7)) : 0);
        return (
          <At key={x} x={x} y={ROW + r.dy + out.dy} o={r.o * out.o}>
            <Slot w={B.w} h={B.h} lit={clamp(lit)} />
          </At>
        );
      })}
      <At
        x={mix(750, 116, idMove)}
        y={mix(CARD_Y, 708, idMove) + idFlag.dy + idFlagOut.dy}
        r={-8 * idMove}
        s={1 + 0.2 * bump(f, 85.24, 85.9)}
        o={idFlag.o * idFlagOut.o}
        z={4}
      >
        <IdFlag w={mix(260, 100, idMove)} wave={t} />
      </At>

      {/* ── lantai + benda di lantai (digambar sebelum Actor: sumpit keluar dari belakangnya) */}
      <Floor y={FLOOR} x0={80} x1={1000} o={actorIn.o * (1 - ps(f, BACK, BACK + 0.3))} />
      {handoffLive && (
        <At x={bowl.x} y={bowl.y} s={bowl.s} o={bowl.o}>
          <Bowl w={bowl.w} />
        </At>
      )}
      <At x={sticks.x} y={sticks.y} s={sticks.s} r={sticks.r} o={sticks.o}>
        <Chopsticks />
      </At>

      {/* S10 · tiga tingkat kesopanan (112.2) */}
      {t > 112 &&
        [0, 1, 2].map((i) => {
          const r = rise(f, 112.2 + i * 0.14, 300);
          const out = sink(f, 115.4 + (2 - i) * 0.06);
          const h = 100 * (i + 1);
          return (
            <At key={i} x={STEP_X(i)} y={FLOOR - h / 2 + 8 + r.dy + out.dy} o={r.o * out.o}>
              <Step h={h} color={[C.matcha, C.indigo, C.gold][i]} lip={[C.matchaDeep, C.indigoSoft, C.goldSoft][i]} />
            </At>
          );
        })}

      {/* S10 · rumah / kantor, meja keluar dari belakangnya (120.72) */}
      {t > 116 && (
        <>
          <At x={SIDE.home + leftOut.dx} y={table.y} s={table.s} o={table.o * leftOut.o}>
            <LowTable />
          </At>
          <At x={SIDE.office + rightOut.dx} y={desk.y} s={desk.s} o={desk.o * rightOut.o}>
            <Desk />
          </At>
          <At x={SIDE.home + leftOut.dx} y={1080 + house.dy + bob(f, 1, 4)} o={house.o * leftOut.o}>
            <House />
          </At>
          <At x={SIDE.office + rightOut.dx} y={1080 + office.dy + bob(f, 3, 4)} o={office.o * rightOut.o}>
            <Office />
          </At>
        </>
      )}

      {/* Actor = "saya" */}
      <Actor
        x={ax}
        y={ay}
        dy={arc + actorIn.dy + actorOut.dy}
        h={280}
        expression={mood.e}
        bubble={bubbleOn}
        o={actorIn.o * actorOut.o}
        lean={actorFlip ? -bow : bow}
        sway={t >= 116.18 && t < 117.14 ? 3 : 0}
        flip={actorFlip}
      />

      {/* S10 · bubble ucapan (113.82) */}
      {t > 113.7 && t < 116 && (
        <At x={470} y={640 + bubbleOut.dy} s={0.6 + 0.4 * bubble + 0.05 * bump(f, 114.46, 114.8)} o={clamp(bubble * 3) * bubbleOut.o}>
          <SpeechBubble p={ps(f, 114.0, 114.46)} />
        </At>
      )}

      {/* S10 · benang 食べる — Mangkuk — 食べます (118.96, "sama-sama berarti makan") */}
      {t > 118.9 && t < BACK + 0.4 && (
        <Threads
          lines={[
            {from: [SIDE.home, 660], to: [455, 770], p: ps(f, 119.2, 119.55), o: s10Out.o, color: C.matcha},
            {from: [SIDE.office, 660], to: [625, 770], p: ps(f, 119.3, 119.65), o: s10Out.o},
          ]}
        />
      )}

      {/* ── balok kata. DOM: nasi (keluar dari belakang makan) → makan (dari belakang saya) → saya */}
      {handoffLive &&
        (['nasi', 'makan', 'saya'] as const).map((id) => {
          const p = blockPose(id);
          const b = BLOCK[id];
          const hopping = id === 'nasi' && t >= SAID_JP.nasi && t < SAID_JP.nasi + 0.45;
          return (
            <At key={id} x={p.x} y={p.y} s={p.s} o={p.o} z={hopping ? 7 : 5}>
              <WordBlock segs={b.segs} idn={b.idn} w={B.w} h={B.h} size={B.size} lit={p.lit} />
            </At>
          );
        })}

      {/* S10 · 食べる (santai) */}
      {t > 116 && (
        <At x={SIDE.home + casualOut.dx} y={520 + casual.dy} s={1.25} o={casual.o * casualOut.o} z={5}>
          <WordBlock segs={[{t: '食', r: 'た'}, {t: 'べる'}]} idn="makan" w={B.w} h={B.h} size={B.size} lit={1} accent={C.matcha} />
        </At>
      )}

      {/* koin urutan */}
      {t > 93.4 &&
        t < 98.6 &&
        GROUP_X.map((x0, i) => {
          const pop = sp(f, 93.52 + i * 0.23, BOUNCY);
          const d = ps(f, coinDrop[i], coinDrop[i] + 0.38, EASE_IO);
          const out = sink(f, 98.0 + i * 0.06);
          return (
            <At
              key={i}
              x={mix(x0, XS[i], d)}
              y={mix(625, 758, d) - Math.sin(Math.PI * d) * 60 + out.dy}
              s={pop}
              o={clamp(pop * 3) * out.o}
              z={8}
            >
              <Coin n={i + 1} />
            </At>
          );
        })}

      {/* S08 · Stamp AKHIR (101.4) */}
      {t > 101.3 && t < 103 && (
        <At x={905} y={752 + sink(f, 102.5).dy} s={sp(f, 101.4, BOUNCY)} o={clamp(sp(f, 101.4) * 2) * sink(f, 102.5).o} z={9}>
          <Stamp text="AKHIR" color={C.gold} size={46} rotate={-6} style={{whiteSpace: 'nowrap'}} />
        </At>
      )}

      {/* S09 · manik partikel */}
      {t > 105 &&
        t < 109.2 &&
        BEADS.map((p, k) => {
          const e = fromBehind(f, p.at, p.from, [p.x, BEAD_Y]);
          let x = e.x;
          let y = e.y;
          let o = e.o;
          let s = e.s;
          if (p.line) {
            const back = ps(f, BEAD_OUT + (p.ch === 'を' ? 0.1 : 0), BEAD_OUT + 0.44 + (p.ch === 'を' ? 0.1 : 0), EASE_IO);
            x = mix(x, p.from[0], back);
            y = mix(y, p.from[1], back);
            s *= 1 - 0.45 * back; // mengecil seukuran glyph agar tidak menutupi 私 / 飯 saat kembali
            o *= 1 - ps(f, 108.6, 108.72);
          } else {
            const out = sink(f, BEAD_OUT + k * 0.06);
            y += out.dy;
            o *= out.o;
          }
          return (
            <At key={p.ch} x={x} y={y} s={s} o={o} z={10}>
              <LetterTile ch={p.ch} w={124} h={130} size={76} color={C.gold} lit={bump(f, p.at, p.at + 0.6)} />
            </At>
          );
        })}
    </>
  );
};
