---
name: sevnquest-style
description: Buat video SevnQuest 9:16 (materi bahasa Jepang — latar washi malam indigo dengan grid sashiko & watermark kanji, kartu jahitan Surface, emas/hanko/matcha, furigana, Avatar resmi, ilustrasi ber-outline putih, satu ketukan visual per frasa VO, demo website sevnquest.sevnsoul.site direkam asli, CTA iPhone + logo, render master saja). Pakai saat diminta video SevnQuest, materi grammar/kotoba/kanji Jepang, atau mengirim storyboard SevnQuest.
---

# SevnQuest — washi malam indigo

Proyek: root repo ini (di studio SevnVidStudio letaknya `styles/sevnquest/`). Semua perintah dijalankan dari root repo.
Salinan skill ini juga ada di `SevnVidStudio/.claude/skills/sevnquest-style/` — jika mengubah satu, samakan yang lain.
Panduan untuk pengguna di platform lain: `docs/TUTORIAL-VIDEO-BARU.md`.

**Standar hasil = `src/videos/apa-itu-bahasa-jepang/`** (render `out/renders/SevnQuestApaItuBahasaJepang.mp4`).
Pengguna menilai video itu sebagai hasil yang diinginkan. Setiap video baru harus mencapai presisi yang sama, apa pun modelnya.
Caranya bukan improvisasi, tetapi **mengikuti lima fase di bawah secara harfiah** dan tidak melompati gerbang.

## Wajib dibaca sebelum menulis kode

1. `styles/sevnquest/AGENTS.md` sampai habis (aturan kerja + checklist).
2. `styles/sevnquest/SEVNQUEST.md` sampai habis — terutama **§16 Ketukan per frasa** dan **§17 Alur kerja produksi**.
3. `content/apa-itu-bahasa-jepang/beats.md` — contoh rencana ketukan yang benar.
4. Kode acuan: `src/videos/apa-itu-bahasa-jepang/` (`kit.tsx`, `props.tsx`, `timing.ts`, `ApaItuBahasaJepangVideo.tsx`, `scenes/Act*.tsx`).

Jika dokumen lain bertentangan, `SEVNQUEST.md` yang berlaku.

## Konsep inti pengguna (jangan dilanggar)

Setiap frasa VO punya ketukan visual sendiri, tepat pada detik katanya. Yang baru masuk, yang lama didorong keluar/tenggelam.
Angka yang diucapkan → angka besar yang digambar. Kata benda → gambar SVG di `Illo`. Daftar → satu benda per item.
Benda lahir dari motif (kosakata/kanji keluar dari Buku) dan dipakai ulang sampai rekap. Teks Jepang selalu di kartu `Surface`
berfurigana — **tidak pernah** stiker teks ber-outline putih. Tidak ada rentang > 2 dtk tanpa gerak. Animasi bebas dikreasikan
asal hidup, bukan slide statis.

## Lima fase (SEVNQUEST.md §17)

Tandai setiap fase di daftar tugas. Fase berikutnya hanya dimulai setelah gerbangnya lolos dan still-nya **dilihat**.

0. **Audio.** Salin VO ke `public/audio/voice/<slug>.wav`, lalu
   `node scripts/balance-audio.mjs vo public/audio/voice/<slug>.wav public/audio/voice/<slug>-balanced.wav`, lalu
   `python scripts/vo-words.py public/audio/voice/<slug>.wav src/videos/<slug>/words.ts`.
   Pastikan naskah = VO (tanya pengguna satu kali bila ragu).
1. **Rencana ketukan** → `content/<slug>/beats.md`, format sama dengan `content/apa-itu-bahasa-jepang/beats.md`:
   babak (`ACTS`), tabel `| detik | frasa | ketukan |` untuk **setiap** frasa naskah (detik dari `words.ts`), 2–3 motif,
   tabel `HANDOFF` antarbabak, daftar benda per babak.
   *Gerbang:* tidak ada frasa tanpa ketukan, tidak ada celah > 2 dtk, setiap angka/kata benda/item daftar punya benda.
2. **Fondasi.** Salin dari `apa-itu-bahasa-jepang`: `kit.tsx`, `props.tsx`, `timing.ts`, `<Pascal>Video.tsx`, `scenes/index.ts`.
   Ganti di `timing.ts`: `DURATION_SEC`, `LINES` (naskah verbatim, potong ` | ` ≤ 60 karakter), `ACTS` (tumpang 0,6 dtk),
   `HANDOFF`, `SFX_CUES`. Buat `scenes/Act<N>_<Nama>.tsx` sebagai kerangka. Daftarkan `SevnQuest<Pascal>` di `src/Root.tsx`.
   *Gerbang:* `npx tsc --noEmit` bersih untuk folder video + `Root.tsx`; still di setiap detik `HANDOFF` ±0,1.
3. **Babak.** Isi tiap file babak mengikuti tabel `beats.md`. Benda khusus babak digambar di file babaknya
   (SVG di `Illo`, `Shine`, garis `INK` 3 px, hanya token `C`). Masuk: `rise`/`fromBehind`/`sp`; keluar: `sink`/`push`.
   *Gerbang:* `node scripts/stills.mjs SevnQuest<Pascal> <slug> act<N> 0.4 <setiap detik ketukan>` — lihat setiap still,
   perbaiki tumpang-tindih, teks terpotong, zona aman (konten y 200–1440, x 60–1020; subtitle y 1470–1640).
4. **QA + render.** Pilih SFX (±20–25, jarak ≥ 0,4 dtk, hanya ketukan penting). Still skala 1 di tengah setiap baris subtitle,
   setiap `HANDOFF`, setiap ketukan. Jalankan checklist AGENTS.md. Lalu `npm run render -- SevnQuest<Pascal>` (master saja)
   dan cek dengan ffmpeg bawaan Remotion: durasi = VO, 1080×1920, 30 fps, ada audio.

**Mode orkestra** — bila tersedia subagen (Agent tool): agen audit (baca saja) → satu agen fondasi → satu agen per babak
secara paralel (masing-masing *hanya* file babaknya; tidak menyentuh `kit.tsx`/`props.tsx`/`timing.ts`; minta SFX lewat
laporan) → satu agen QA yang boleh menyentuh semua file video. Orkestrator menulis `beats.md`, memilih SFX, dan melihat still
sendiri di setiap tahap. Brief setiap subagen harus memuat: path proyek, file yang boleh disentuh, ringkasan API fondasi,
nilai `HANDOFF` babaknya, baris `beats.md` babaknya, konsep inti pengguna, standar kualitas, dan isi laporan.
**Mode tunggal** — kerjakan fase yang sama berurutan, satu babak lolos gerbang sebelum babak berikutnya.

## Aturan tetap

- **Audio:** `<VoiceOver src="audio/voice/<slug>-balanced.wav" />` + `<Bgm />` (default aktif; `bgm={false}` untuk mematikan).
  VO −17 LUFS (true peak −1,5 dBTP), BGM −31 LUFS. Jangan memakai dB absolut.
- Tanpa pil/chip label (§12). Semua kanji berfurigana (`FONT.jp`). Avatar hanya lewat `Actor` (telapak kaki di lantai).
- Emosi → ekspresi Avatar resmi (ragu → `confused`, kecewa → `awkward`, sedih → `sad`); bukan hati atau bentuk datar.
- Jangan membingkai makna yang benar sebagai salah (tidak ada merah/hanko untuk "bukan hanya").
- CTA persis §11: tanpa rekaman website → tiruan `IPhoneShell` berisi materi video itu sendiri, ketukan sinkron narasi;
  lalu glow + LogoMark (y 730) + Wordmark (y 960) sampai frame terakhir, tanpa avatar/label/tombol.
- Render ke `out/renders/`, still ke `out/stills/<slug>/`. Tidak ada file sementara di `src/`, root, atau `out/`.
- Jika rename render gagal `EPERM`, file mp4 lama sedang dibuka pemutar — minta pengguna menutupnya; jangan mematikan proses.
- Jangan PowerShell find-and-replace pada file berisi teks Jepang (merusak encoding); pakai alat edit file.
- Proyek ini repo git: commit hanya jika pengguna meminta, dan hanya file video yang dikerjakan.

## Meminjam dari gaya lain

Teknik dari SevnThought/Kirie (lihat `lab/TECHNIQUES.md`) diterjemahkan ke token `C`/`FONT`/`anim.ts` SevnQuest.
Khusus video → folder video; lintas video → `src/shared` (hanya tambahan, tidak mengubah yang ada). Tidak ada latar terang,
emoji 3D, atau coret merah pada makna yang benar. Cek `node lab/dna-check.mjs sevnquest`, catat di `lab/LEARNINGS.md`.
