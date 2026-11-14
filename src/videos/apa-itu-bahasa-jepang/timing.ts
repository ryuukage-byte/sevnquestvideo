// Apa itu bahasa Jepang — dari nol, seri "dari nol" pertama.
// Narasi: public/audio/voice/apa-itu-bahasa-jepang-balanced.wav (159,16 dtk).
// Semua angka dalam DETIK dan berasal dari timestamp kata faster-whisper (words.ts).
// Pekerja babak TIDAK mengubah file ini, kecuali MENAMBAH baris di SFX_CUES (lihat di bawah).
import {FPS} from '../../shared/theme';
import type {SfxName} from '../../shared/components/Sfx';
import {WORD_TIMES} from './words';

export const DURATION_SEC = 159.16;
// 159,16 dtk × 30 fps = 4774,8 frame → dibulatkan ke atas agar ekor narasi tidak terpotong.
export const TOTAL_FRAMES = Math.ceil(DURATION_SEC * FPS);

/** detik → frame */
export const T = (sec: number) => Math.round(sec * FPS);

// 13 scene storyboard. Batas dalam DETIK; N scene → N+1 angka.
export const SCENE_BOUNDS = [
  0, 15.0, 29.3, 48.0, 57.6, 69.2, 79.9, 98.0, 102.5, 110.7, 122.5, 132.0, 144.9, DURATION_SEC,
] as const;

export const SCENE_NAMES = [
  'S01 · Pertanyaan pembuka',
  'S02 · Apa itu bahasa Jepang',
  'S03 · Sistem penulisan',
  'S04 · Hiragana',
  'S05 · Katakana',
  'S06 · Kanji',
  'S07 · Susunan kalimat',
  'S08 · Kata kerja di akhir',
  'S09 · Partikel',
  'S10 · Tingkat kesopanan',
  'S11 · Bukan menghafal saja',
  'S12 · Saran mulai',
  'S13 · Penutup & CTA',
] as const;

// ───────────────────────────── babak ─────────────────────────────
// Babak = satu "dunia" visual. `from` = detik serah-terima (HANDOFF), `to` = serah-terima berikutnya + 0,6 dtk
// tumpang-tindih, jadi babak lama masih ter-mount selama 0,6 dtk untuk mengeluarkan bendanya.
// Babak terakhir berakhir tepat di TOTAL_FRAMES / FPS agar frame terakhir ikut tergambar.
export const OVERLAP = 0.6;
export const ACTS = [
  {id: 'pembuka', name: 'A1 · Pembuka (S01–S02, 0–29.9 dtk)', from: 0, to: 29.3 + OVERLAP},
  {id: 'huruf', name: 'A2 · Sistem tulisan (S03–S06, 29.3–80.5 dtk)', from: 29.3, to: 79.9 + OVERLAP},
  {id: 'kalimat', name: 'A3 · Susunan kalimat (S07–S10, 79.9–123.1 dtk)', from: 79.9, to: 122.5 + OVERLAP},
  {id: 'pelajaran', name: 'A4 · Cara belajar & CTA (S11–S13, 122.5–159.16 dtk)', from: 122.5, to: TOTAL_FRAMES / FPS},
] as const;

// ───────────────────────────── kontrak serah-terima (DIBEKUKAN) ─────────────────────────────
// Benda yang menyeberang antarbabak. Aturan kepemilikan (mencegah render ganda seperti 日本語 lama):
//   • babak lama menggambar benda serah-terima hanya selama t < at, dan pada detik `at` benda itu harus
//     sudah diam tepat di posisi/ukuran di bawah ini;
//   • babak baru menggambarnya mulai t >= at, mulai dari posisi/ukuran yang sama, lalu bebas menggerakkannya.
// Koordinat = titik pusat di kanvas 1080×1920 (sama dengan <At x y>). `size` = ukuran font aksara.
export const HANDOFF = {
  /** A1 → A2: hero 日本語 sendirian di tengah. */
  a1a2: {
    at: 29.3,
    hero: {x: 540, y: 700, size: 180, text: '日本語', ruby: 'にほんご'},
  },
  /** A2 → A3: baris indeks あ ア 日 (LetterTile) di y 270 + 日本 dan Bendera. */
  a2a3: {
    at: 79.9,
    index: {
      y: 270,
      w: 132,
      h: 150,
      size: 76,
      tiles: [
        {ch: 'あ', x: 390},
        {ch: 'ア', x: 540},
        {ch: '日', ruby: 'にち', x: 690},
      ],
    },
    nihon: {x: 540, y: 760, size: 180, text: '日本', ruby: 'にほん'},
    flag: {x: 540, y: 1130, w: 340},
  },
  /** A3 → A4: balok kata urutan Jepang 私は / ご飯を / 食べます di y 880 + Mangkuk di bawah balok tengah. */
  a3a4: {
    at: 122.5,
    blocks: {
      y: 880,
      w: 300,
      h: 210,
      size: 64, // 食べます = 4 × 64 = 256 px, muat di balok 300
      items: [
        {id: 'saya', segs: [{t: '私', r: 'わたし'}, {t: 'は'}], idn: 'saya', x: 215},
        {id: 'nasi', segs: [{t: 'ご'}, {t: '飯', r: 'はん'}, {t: 'を'}], idn: 'nasi', x: 540},
        {id: 'makan', segs: [{t: '食', r: 'た'}, {t: 'べます'}], idn: 'makan', x: 865},
      ],
    },
    bowl: {x: 540, y: 1150, w: 240},
  },
} as const;

// ───────────────────────────── subtitle ─────────────────────────────
// [mulai, selesai, teks]. Teks = naskah pengguna apa adanya. *kata* = kata kunci (emas + glow).
// ` | ` memecah satu kalimat menjadi beberapa caption (masing-masing ≤ 2 baris pada 46 px, ±64 karakter);
// batas caption jatuh tepat pada waktu kata pertama potongan berikutnya.
type Line = [start: number, end: number, text: string];
const LINES: Line[] = [
  [0.0, 3.74, 'Mau belajar bahasa Jepang dari nol, | tapi belum tahu harus *mulai dari mana*?'],
  [4.6, 8.48, 'Sebelum mulai menghafal kosakata, | belajar kanji, atau menyusun kalimat,'],
  [8.8, 11.58, 'ada satu hal penting yang perlu kamu *pahami* terlebih dahulu.'],
  [12.12, 14.6, 'Sebenarnya, seperti apa sih *bahasa Jepang* itu?'],
  [15.36, 19.26, 'Nah, untuk memahami bahasa Jepang, | kita perlu mengenal beberapa hal mendasar,'],
  [19.56, 24.46, 'mulai dari *sistem penulisan*, *susunan kalimat*, | hingga cara penggunaannya dalam kehidupan sehari-hari.'],
  [24.98, 28.72, 'Kita mulai dari yang paling dasar, | yaitu mengenal bahasa Jepang itu sendiri.'],
  [29.64, 35.18, '*Bahasa Jepang*, atau *日本語*, | adalah bahasa yang digunakan oleh masyarakat Jepang | dalam kehidupan sehari-hari.'],
  [35.6, 39.12, 'Salah satu hal yang membuat bahasa Jepang unik | adalah *sistem penulisannya*.'],
  [39.7, 44.7, 'Berbeda dari bahasa Indonesia yang menggunakan alfabet, | bahasa Jepang menggunakan 3 jenis huruf utama,'],
  [45.0, 47.48, 'yaitu *hiragana*, *katakana*, dan *kanji*.'],
  [48.26, 49.52, 'Pertama, *hiragana*.'],
  [49.84, 54.9, 'Hiragana digunakan untuk menulis kata-kata asli Jepang, | partikel, dan akhiran tata bahasa.'],
  [55.3, 57.6, 'Contohnya, *わたし* yang berarti *saya*.'],
  [57.6, 59.52, 'Kedua, *katakana*.'],
  [59.78, 65.4, 'Katakana biasanya digunakan untuk menulis | kata serapan dari bahasa asing, | nama asing, dan istilah tertentu.'],
  [65.74, 68.4, 'Contohnya, *テレビ* yang berarti *televisi*.'],
  [69.22, 70.24, 'Ketiga, *kanji*.'],
  [70.64, 76.82, 'Kanji merupakan karakter yang berasal dari Tiongkok | dan digunakan untuk menuliskan kata atau bagian kata | yang memiliki makna tertentu.'],
  [77.14, 79.32, 'Contohnya, *日本* yang berarti *Jepang*.'],
  [79.96, 84.36, 'Selain sistem penulisan, bahasa Jepang juga memiliki | susunan kalimat yang berbeda dari bahasa Indonesia.'],
  [84.36, 88.26, 'Dalam bahasa Indonesia, kita mengatakan *saya makan nasi*.'],
  [88.48, 92.14, 'Sedangkan, dalam bahasa Jepang, menjadi *私はご飯を食べます。*'],
  [92.7, 97.4, 'Jika dilihat dari urutannya, | kalimat tersebut kurang lebih berbentuk *saya, nasi, makan*.'],
  [98.0, 102.14, 'Artinya, *kata kerja* dalam bahasa Jepang | biasanya diletakkan *di akhir kalimat*.'],
  [102.66, 108.26, 'Nah, bahasa Jepang juga menggunakan *partikel*, | seperti *は, が, を, に, dan で*,'],
  [108.26, 110.74, 'untuk menunjukkan fungsi atau hubungan antarkata.'],
  [110.74, 114.46, 'Selain itu, ada *tingkat kesopanan* | yang memengaruhi cara kita berbicara.'],
  [115.28, 121.96, 'Contohnya, *食べる* dan *食べます* sama-sama berarti *makan*, | tetapi digunakan dalam situasi yang berbeda.'],
  [122.72, 127.14, 'Jadi, belajar bahasa Jepang bukan hanya tentang | menghafal huruf dan kosa kata,'],
  [127.5, 131.42, 'tetapi juga memahami | bagaimana bahasa tersebut disusun dan digunakan.'],
  [132.22, 135.84, 'Untuk kamu yang baru mulai, | tidak perlu mempelajari semuanya sekaligus.'],
  [136.32, 138.48, 'Mulailah dengan *hiragana* dan *katakana*.'],
  [138.48, 144.46, 'Lanjutkan dengan kosa kata dasar, pola kalimat sederhana, | lalu pelajari *kanji* secara bertahap.'],
  [144.92, 148.28, 'Nah, sekarang kamu sudah punya gambaran dasar | tentang bahasa Jepang!'],
  [148.86, 154.4, 'Di pembahasan berikutnya, kita akan mulai mengenal *hiragana* | sebagai langkah awal belajar bahasa Jepang.'],
  [154.84, 158.68, 'Yuk, mulai perjalanan belajar bahasa Jepangmu | dari nol bersama *SevnQuest*!'],
];

export interface CueWord {
  t: string; // teks tampil (tanda baca menempel)
  hot: boolean; // *kata kunci*
  at: number; // DETIK kata mulai diucapkan
}
export interface Cue {
  from: number; // frame
  to: number; // frame
  text: string; // potongan teks (masih dengan *)
  words: CueWord[];
}

/** Pecah teks caption menjadi kata tampil; tanda baca setelah kata kunci menempel ke kata sebelumnya. */
const splitWords = (text: string) => {
  const out: {t: string; hot: boolean}[] = [];
  text.split('*').forEach((part, pi) => {
    part.split(' ').forEach((w) => {
      if (!w) return;
      if (/^[.,?!:;。、)”]/.test(w) && out.length) out[out.length - 1].t += w;
      else out.push({t: w, hot: pi % 2 === 1});
    });
  });
  return out;
};

// ── pencocok kata naskah ↔ kata transkrip ──
// Normalisasi: huruf kecil, tanpa tanda baca dan tanda hubung ("sehari-hari" = "sehari" + "-hari").
// Satu kata naskah boleh menelan 1–3 token transkrip ("kosakata" = "kosa" + "kata"). Kata yang tidak cocok
// (segmen Jepang: 日本語 ↔ "nihongko", は ↔ "WA") memakai token transkrip yang dilewati, satu-satu bila
// jumlahnya sama, atau dibagi rata di antara dua kata yang cocok.
const norm = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[^a-z0-9぀-ヿ一-鿿]/g, '');

const lev = (a: string, b: string) => {
  const d = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
};

const similar = (a: string, b: string, single: boolean) => {
  if (!a || !b) return false;
  if (a === b) return true;
  const n = Math.min(a.length, b.length);
  if (single && n >= 3 && (a.endsWith(b) || b.endsWith(a))) return true; // "huruf" ↔ "ruf" (hanya satu token)
  return n >= 4 && lev(a, b) <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 5));
};

type Tok = {at: number; n: string};

/** Berapa token transkrip mulai dari j yang membentuk kata w (0 = tidak cocok). */
const eat = (w: string, toks: Tok[], j: number) => {
  let acc = '';
  for (let k = 0; k < 3 && j + k < toks.length; k++) {
    acc += toks[j + k].n;
    if (similar(w, acc, k === 0)) return k + 1;
    if (acc.length > w.length + 2) break;
  }
  return 0;
};

export const alignWords = (start: number, end: number, words: string[]): number[] => {
  const toks: Tok[] = WORD_TIMES.filter(([a]) => a >= start - 0.25 && a < end + 0.1).map(([a, , w]) => ({at: a, n: norm(w)}));
  const ws = words.map(norm);
  const at: number[] = new Array(ws.length).fill(NaN);
  let i = 0;
  let j = 0;
  let last = start;
  while (i < ws.length) {
    const m = j < toks.length ? eat(ws[i], toks, j) : 0;
    if (m) {
      at[i] = toks[j].at;
      last = at[i];
      i++;
      j += m;
      continue;
    }
    // cari cocok berikutnya: lewati a kata naskah dan b token transkrip
    let best: [number, number, number] | null = null;
    for (let a = 0; a <= 4 && i + a < ws.length; a++) {
      for (let b = 0; b <= 5 && j + b < toks.length; b++) {
        if (a + b === 0) continue;
        if (!eat(ws[i + a], toks, j + b)) continue;
        const cost = Math.max(a, b) * 10 + a + b;
        if (!best || cost < best[2]) best = [a, b, cost];
      }
    }
    if (!best) {
      // tidak ada lagi yang cocok: sisa kata memakai sisa token, lalu dibagi rata sampai akhir kalimat
      const rest = ws.length - i;
      for (let k = 0; k < rest; k++) {
        at[i + k] = j + k < toks.length ? toks[j + k].at : last + ((end - last) * (k + 1)) / (rest + 1);
        last = at[i + k];
      }
      break;
    }
    const [a, b] = best;
    const next = toks[j + b].at;
    for (let k = 0; k < a; k++) {
      at[i + k] = a === b ? toks[j + k].at : b > 0 ? toks[j].at + ((next - toks[j].at) * k) / a : last + ((next - last) * (k + 1)) / (a + 1);
    }
    i += a;
    j += b;
  }
  // monoton naik
  for (let k = 1; k < at.length; k++) at[k] = Math.max(at[k], at[k - 1]);
  return at;
};

export const CUES: Cue[] = [];
for (const [start, end, text] of LINES) {
  const chunks = text.split(' | ').map(splitWords);
  const flat = chunks.flat();
  const times = alignWords(start, end, flat.map((w) => w.t));
  let k = 0;
  const built = chunks.map((ch, ci) => {
    const words = ch.map((w) => ({...w, at: times[k++]}));
    return {ci, words, text: text.split(' | ')[ci]};
  });
  built.forEach((b, ci) => {
    const from = ci === 0 ? start : b.words[0].at - 0.05;
    const to = ci === built.length - 1 ? end : built[ci + 1].words[0].at - 0.05;
    CUES.push({from: T(from), to: T(to), text: b.text, words: b.words});
  });
}

// ───────────────────────────── SFX ─────────────────────────────
// Hanya file yang ada di public/audio/sfx (buzz chime click descend ding error impact pop rewind rise sparkle
// stroke swipe thud tick whoosh). Volume 0,2–0,35, hanya interaksi penting. Pekerja babak boleh MENAMBAH
// baris (urut detik, beri komentar ketukannya) — jangan mengubah baris milik babak lain.
export const SFX_CUES: {at: number; name: SfxName; vol: number}[] = [
  {at: 1.58, name: 'pop', vol: 0.26}, // A1 · angka 0 muncul
  {at: 5.78, name: 'whoosh', vol: 0.22}, // A1 · 言葉 terbang keluar dari buku
  {at: 7.0, name: 'pop', vol: 0.22}, // A1 · kanji meletup
  {at: 9.06, name: 'impact', vol: 0.28}, // A1 · angka 1 menghantam
  {at: 9.6, name: 'thud', vol: 0.24}, // A1 · stempel PENTING
  {at: 13.88, name: 'sparkle', vol: 0.24}, // A1 · 1 → hero 日本語
  {at: 38.4, name: 'stroke', vol: 0.24}, // A2 · kuas menulis 日本語
  {at: 43.4, name: 'pop', vol: 0.26}, // A2 · angka 3
  {at: 61.75, name: 'whoosh', vol: 0.24}, // A2 · pesawat lewat
  {at: 66.62, name: 'pop', vol: 0.22}, // A2 · TV naik
  {at: 76.34, name: 'sparkle', vol: 0.24}, // A2 · matahari → 日
  {at: 86.54, name: 'pop', vol: 0.22}, // A3 · Actor + balok saya
  {at: 93.52, name: 'tick', vol: 0.2}, // A3 · koin 1 2 3
  {at: 96.22, name: 'swipe', vol: 0.22}, // A3 · Mangkuk pindah ke slot 2
  {at: 101.4, name: 'thud', vol: 0.26}, // A3 · kata kerja jatuh di akhir kalimat
  {at: 105.1, name: 'pop', vol: 0.22}, // A3 · manik は
  {at: 109.86, name: 'stroke', vol: 0.2}, // A3 · benang penghubung
  {at: 112.2, name: 'rise', vol: 0.22}, // A3 · tangga kesopanan
  {at: 126.58, name: 'pop', vol: 0.22}, // A4 · 言葉 mendarat di tumpukan
  {at: 134.68, name: 'thud', vol: 0.26}, // A4 · tumpukan jatuh menimpa Actor
  {at: 143.9, name: 'sparkle', vol: 0.22}, // A4 · Actor sampai di anak tangga teratas
  {at: 151.5, name: 'click', vol: 0.3}, // A4 · ketuk "hiragana"
  {at: 154.84, name: 'ding', vol: 0.3}, // A4 · logo penutup
];
