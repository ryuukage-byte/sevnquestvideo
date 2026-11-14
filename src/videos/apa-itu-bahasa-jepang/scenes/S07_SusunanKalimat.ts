// S07 · Susunan kalimat — kata "saya, makan, nasi" berpindah ke urutan Jepang "私は ご飯を 食べます".

export type Word = {id: string; ja: string; idn: string};

// Urutan awal (bahasa Indonesia): saya, makan, nasi.
export const WORDS: Word[] = [
  {id: 'saya', ja: '私は', idn: 'saya'},
  {id: 'makan', ja: '食べます', idn: 'makan'},
  {id: 'nasi', ja: 'ご飯を', idn: 'nasi'},
];

// Kata kerja berpindah ke posisi paling kanan lewat pertukaran berurutan (bubble).
// Setiap pasangan [a, b] berarti: tukar slot a dan b.
export function reorderSwaps(words: Word[]): [number, number][] {
  const verb = words.findIndex((w) => w.id === 'makan');
  const swaps: [number, number][] = [];
  for (let i = verb; i < words.length - 1; i++) swaps.push([i, i + 1]);
  return swaps;
}

// Urutan akhir: indeks kata dari kiri ke kanan setelah semua pertukaran.
export function finalOrder(words: Word[]): number[] {
  const order = words.map((_, i) => i);
  for (const [a, b] of reorderSwaps(words)) {
    [order[a], order[b]] = [order[b], order[a]];
  }
  return order;
}
