# Tutorial — membuat video SevnQuest dengan hasil setara "Apa itu bahasa Jepang"

Standar hasil: `out/renders/SevnQuestApaItuBahasaJepang.mp4` (kode: `src/videos/apa-itu-bahasa-jepang/`).

**Kunci utamanya:** kualitas datang dari **proses yang tertulis di repo ini**, bukan dari pintarnya model. Semua platform
membaca file yang sama: `AGENTS.md` → `SEVNQUEST.md` (§16 ketukan per frasa, §17 lima fase). Tugas kamu hanya tiga:
1. menyiapkan bahan,
2. menempel **prompt pembuka** di bawah,
3. memeriksa hasil di dua titik: `beats.md` dan render akhir.

---

## 1. Persiapan sekali per komputer

```bash
git clone https://github.com/ryuukage-byte/sevnquestvideo.git
```

```bash
npm install
```

```bash
pip install faster-whisper numpy
```

Butuh Node.js 18+ dan Python 3.10+. ffmpeg tidak perlu dipasang: skrip memakai ffmpeg bawaan Remotion.

## 2. Bahan per video

| Bahan | Contoh |
|---|---|
| File VO (`.wav`) | `Raw/vid 21.wav` |
| Naskah **persis** sama dengan VO | ditempel di chat |
| Slug (kebab-case) | `partikel-wa` → komposisi `SevnQuestPartikelWa` |
| Opsional: storyboard / ide ketukan | "dari nol → angka 0 muncul", dll. |

Ide ketukan dari kamu sangat membantu. Video acuan menjadi bagus karena kamu memberi contoh konkret per frasa.

## 3. Prompt pembuka (salin–tempel, sama untuk semua platform)

Ganti bagian `<...>`, lalu tempel sebagai pesan pertama:

```text
Buat video SevnQuest baru.
- Slug: <slug>
- VO: <path file wav>
- Naskah (sama persis dengan VO):
<tempel naskah>

Aturan kerja:
1. Baca AGENTS.md dan SEVNQUEST.md sampai habis sebelum menulis kode, terutama §16 (ketukan per frasa) dan §17 (lima fase).
2. Standar hasil = src/videos/apa-itu-bahasa-jepang/ dan content/apa-itu-bahasa-jepang/beats.md. Salin fondasinya, jangan menulis ulang dari nol.
3. Ikuti fase 0–4 secara berurutan. Jangan lompat gerbang. Lihat still di setiap gerbang dan perbaiki yang salah sebelum lanjut.
4. Setelah content/<slug>/beats.md selesai, BERHENTI dan tunjukkan ke saya dulu.
5. Setiap frasa VO harus punya ketukan visual tepat pada katanya; tidak boleh ada diam > 2 detik; teks Jepang selalu di kartu Surface berfurigana, bukan stiker teks ber-outline putih.
6. Di akhir: render master saja, cek durasi dengan ffmpeg, laporkan jujur apa yang belum beres.
```

Hapus poin 4 kalau kamu ingin model langsung jalan sampai render tanpa berhenti.

## 4. Per platform

### Claude Code (desktop app, CLI, VS Code)

- **Dari folder studio `SevnVidStudio`**: ketik `/sevnquest-style`, lampirkan VO, tempel naskah. Skill itu sudah memuat alur di atas.
- **Dari folder repo ini langsung**: skill yang sama ada di `.claude/skills/sevnquest-style/`, dan `CLAUDE.md` otomatis
  memuat `AGENTS.md` + `SEVNQUEST.md`. Pakai `/sevnquest-style` atau prompt pembuka.
- **Model besar (Opus/Sonnet)**: tambahkan *"pakai mode orkestra"*. Model membagi kerja ke agen audit → fondasi →
  satu agen per babak (paralel) → QA. Ini cara video acuan dibuat.
- **Model kecil (Haiku)**: tambahkan *"mode tunggal, satu babak per giliran; tunjukkan still tiap babak sebelum lanjut"*.

### Antigravity, Cursor, Codex, Gemini CLI, dan editor agent lain

- Buka **folder repo ini** (bukan folder studio) sebagai workspace, supaya agent bisa membaca file aturannya dan menjalankan `npm`.
- Repo sudah menyediakan `AGENTS.md` dan `.agents/rules/sevnquest-style-guardrail.md`, yang menunjuk ke aturan yang sama.
  Platform berbeda-beda dalam memuat file aturan otomatis, jadi **selalu tempel prompt pembuka**. Prompt itu menyuruh
  agent membaca semua aturan, apa pun platformnya.
- Pastikan agent boleh menjalankan perintah terminal (`npm run still`, `node scripts/stills.mjs`, `npm run render`).
  Tanpa itu agent tidak bisa melihat still, dan gerbang kualitas tidak jalan.
- Kalau platform punya subagen/agen paralel, minta *"mode orkestra"* seperti di Claude Code. Kalau tidak, *"mode tunggal"*.

### Chat biasa tanpa akses file (claude.ai chat, ChatGPT, Gemini web)

Tidak bisa menjalankan Remotion, jadi tidak bisa merender. Pakai hanya untuk **fase 1**: tempel naskah + `SEVNQUEST.md` §16 +
contoh `content/apa-itu-bahasa-jepang/beats.md`, lalu minta *"buat beats.md dengan format yang sama"*. Simpan hasilnya ke
`content/<slug>/beats.md`, lalu lanjutkan di platform yang bisa menjalankan perintah.

## 5. Dua titik yang kamu periksa

**A. Setelah `beats.md` (fase 1).** Ini cara tercepat mengoreksi arah, karena belum ada kode yang ditulis.
- Setiap baris naskah punya baris ketukan?
- Angka yang diucapkan jadi angka besar? Kata benda jadi gambar? Daftar → satu benda per item?
- Ada benda yang "lahir" dari motif dan dipakai ulang (buku, ubin huruf, balok kata)?
- Tidak ada ketukan yang cuma "judul teks muncul"?

**B. Setelah render (fase 4).** Tonton sekali sambil memperhatikan:
- Ada momen diam lebih dari 2 detik?
- Ada teks keluar kartu / terpotong / tertutup subtitle?
- Ada kanji tanpa furigana?
- Ada kedipan atau layar kosong di pergantian babak?

## 6. Prompt koreksi yang sering dipakai

| Masalah | Tempel ini |
|---|---|
| Terasa kaku / diam | `Di detik <a>–<b> layar diam. Tambahkan ketukan sesuai SEVNQUEST §16 untuk frasa "<frasa>", cek still, render ulang.` |
| Teks keluar garis | `Di detik <t> teks "<teks>" keluar kartu. Perbaiki, cek still skala 1 di detik itu, render ulang.` |
| Desain tidak sesuai gaya | `Bagian <...> tidak memakai desain SevnQuest. Bandingkan dengan src/videos/apa-itu-bahasa-jepang/ dan samakan.` |
| Mau ide ketukan sendiri | `Untuk frasa "<frasa>": <ide kamu>. Sisanya kreasikan dengan konsep yang sama.` |
| Model melompati fase | `Berhenti. Ikuti SEVNQUEST §17 dari fase <n>. Tunjukkan still gerbangnya dulu.` |

## 7. Sesudah selesai

- Render ada di `out/renders/SevnQuest<Pascal>.mp4` (folder `out/` tidak masuk git).
- Kalau render gagal di langkah akhir dengan `EPERM`, tutup pemutar video yang membuka file mp4 lama, lalu ulangi.
- Minta commit: *"commit video ini saja"*. Agent hanya meng-commit folder video, `content/<slug>/`, VO, dan entrinya di `Root.tsx`.
