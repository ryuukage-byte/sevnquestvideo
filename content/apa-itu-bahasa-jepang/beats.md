# Apa itu bahasa Jepang — rencana perbaikan (hasil audit 2026-11-14)

Sumber: audit orkestrator. Pekerja membaca bagian yang relevan dengan babaknya, plus bagian "Konsep pengguna" dan "Kontrak serah-terima".

## Konsep pengguna (berlaku untuk seluruh video dan video berikutnya)

Setiap frasa VO punya ketukan visual sendiri, tepat saat diucapkan. Benda masuk pada katanya, benda sebelumnya didorong keluar layar atau tenggelam (`sink`). Angka dan kata benda kunci jadi ilustrasi. Setiap item daftar punya bendanya sendiri. Animasi bebas dikreasikan.

Contoh pengguna untuk pembuka: "Mau belajar bahasa Jepang" → orang memegang buku, bendera Jepang di atas; "dari nol" → angka 0 muncul, item sebelumnya bergeser keluar; "belum tahu harus mulai dari mana?" → ekspresi bingung; "Sebelum mulai menghafal" → buku naik dari bawah; "kosakata" → satu kata terbang keluar dari buku; "belajar kanji" → beberapa kanji keluar dari buku; "menyusun kalimat" → semua yang melayang disusun; "ada satu hal penting" → objek sebelumnya didorong pergi, angka 1 besar muncul.

Pengguna menolak kartu teks ber-outline putih tebal ("jelek, kita punya desain sendiri"). Outline putih hanya untuk benda yang digambar; wadah teks memakai `Surface` berjahit.

## Celah fondasi (A)

| # | Lokasi | Masalah | Perbaikan |
|---|---|---|---|
| A1 | kit.tsx easing | easeOut tulisan tangan, bukan `shared/anim.ts` | Pakai SPRING / BOUNCY / EASE_IO / EASE_IN (acuan kanji-arah kit.tsx) |
| A2 | kit.tsx `io()` | Satu-satunya keluar = fade | `rise` / `fromBehind` / `sink` dari kanji-arah props.tsx |
| A3 | `Illo` | 4× drop-shadow, tipis, `bob` pada teks | SVG `Illo` feMorphology dilate r 5–6 + bayangan (kanji-arah props.tsx) |
| A4 | objects.tsx | Div HTML, tanpa garis tepi `C.bgDeep` 3 px, sorotan tidak seragam | Gambar ulang sebagai SVG di dalam `Illo` baru |
| A5 | Tile / Bubble / Bead | Teks di dalam stiker ber-outline putih | `Surface tone="card"` berjahit, tanpa outline putih |
| A6 | `Card` + kartu S12 buatan sendiri | Tiruan `Surface` | Hapus, pakai `Surface` dari src/shared |
| A7 | `Jp` | Furigana `FONT.body`, tanpa sorotan | Port `Kana` / `RubyKanji` / `JpLine` (sorotan `hl` wipe) + `TransCard` |
| A8 | `Label` | Judul teks polos melayang | `Big` / `MaskWords` untuk kata kinetik; label polos hanya di dalam `Surface` |
| A9 | Avatar | Diposisikan dari tengah, tanpa lantai | Port `Actor` (telapak kaki di lantai, garis lantai dashed 3 px), ganti ekspresi pada ketukan, bubble |
| A10 | Video.tsx | 13 scene selalu ter-mount, ACTS tak dipakai, 日本語 dirender dua kali (berkedip 14,7–15,4), tanpa SFX | Seperti KanjiArahVideo.tsx: lapisan persisten + ACTS → `<Sequence layout="none">` + VoCaption; `SFX_CUES` |
| A11 | §10 satu dunia | Layar kosong di 29,3 / 79,9 / 144,9 | Elemen menyeberang antarbabak (kontrak serah-terima) |
| A12 | Subtitle | Tanpa glow emas; `wordTimes` sering jatuh ke bagi rata; 11 baris > 78 karakter jadi 3–4 baris (19.56, 29.64, 39.7, 49.84, 59.78, 70.64, 79.96, 92.7, 115.28, 138.48, 148.86) | Pecah baris di timing.ts; waktu kata eksplisit per baris |
| A13 | CTA S13 | Label + Avatar (dilarang §11b), posisi logo/wordmark salah, tanpa glow/SPRING/wipe, mulai terlalu awal; §11a tidak ada | §11a: tiruan `IPhoneShell` fitur hiragana (tidak ada rekaman), tap di 151,5 "hiragana"; §11b mulai 154,84: glow 900 px 16% y 850, LogoMark y 730 SPRING 0,6→1, Wordmark y 960 wipe, ditahan sampai akhir |
| A14 | Warna | `#1a1d26` bukan token; kanji tile `C.hanko`; label S11 `C.hanko` membingkai menghafal sebagai salah | `C.bgDeep`; ikuti peran warna §3 |
| A15 | Motif §8 | ±10 properti acak | 2–3 motif dipakai ulang: **Buku**, **hero 日本語 / ubin huruf**, **balok kata (saya·nasi·makan) + Mangkuk** |

Kanji tanpa furigana saat ini: 言葉, 日, 本, ubin 日, 日本, 私は, ご飯を, 食べます, 食べる. Semua harus berfurigana.

## Pembagian file

| File | Pemilik | Jendela | Juga memegang |
|---|---|---|---|
| scenes/Act1_Pembuka.tsx | Pekerja 1 | 0 – 29.3 (+0.6 tumpang) | – |
| scenes/Act2_Huruf.tsx | Pekerja 2 | 29.3 – 79.9 | – |
| scenes/Act3_Kalimat.tsx | Pekerja 3 | 79.9 – 122.5 | scenes/S07_SusunanKalimat.ts |
| scenes/Act4_Pelajaran.tsx | Pekerja 4 | 122.5 – 159.16 | CTA |

Pekerja babak **tidak mengubah** kit.tsx, props.tsx, timing.ts, Video.tsx. Benda khusus babak ditulis di file babaknya sendiri.

## Kontrak serah-terima (posisi dibekukan di timing.ts `HANDOFF`)

- A1 → A2 di 29.3: hero 日本語 di tengah (540, 700), ukuran 180.
- A2 → A3 di 79.9: ubin indeks あ ア 日 di y 270, plus 日本 / Bendera.
- A3 → A4 di 122.5: balok kata 私は / ご飯を / 食べます + Mangkuk di y 880.

## Rencana ketukan per babak (B)

Waktu kata dari words.ts. "Sekarang" = kode lama.

### A1 · S01 (0–15)
| t | Frasa | Ketukan |
|---|---|---|
| 0.00 | Mau belajar | Actor (happy, 330) naik di 0.0; Buku naik di sampingnya di 0.42 "belajar" |
| 1.08 | bahasa Jepang | Bendera keluar dari belakang Buku, di atas Actor |
| 1.58 | dari nol | **0** emas besar BOUNCY; Actor, Buku, Bendera bergeser keluar kiri (EASE_IN) |
| 2.14–3.74 | tapi belum tahu harus mulai dari mana? | Actor kembali *confused* + bubble `question` di 2.38; 0 mengecil; di 3.1 tiga jalur putus-putus bercabang; goyang ±4° sampai 4.6 |
| 4.60 | Sebelum mulai menghafal | Buku `rise` dari bawah; jalur dan Actor `sink` |
| 5.78 | kosakata | Kartu 言葉 (ことば) terbang naik keluar Buku |
| 6.72–7.44 | belajar kanji | 3–4 ubin kanji berfurigana menyembur keluar Buku di 7.0 (jangan bertumpuk) |
| 7.72 | menyusun kalimat | Ubin tersusun jadi satu baris kalimat |
| 8.80–9.92 | ada satu hal penting | **1** besar menghantam di 9.06, mendorong baris keluar dua sisi; 9.6 "penting" pulsa/Stamp |
| 10.58 | pahami | 1 miring; Kaca pembesar mengintip (motif dipakai lagi di S11) |
| 12.12–14.6 | Sebenarnya, seperti apa sih bahasa Jepang itu? | 13.24 "apa" Actor + bubble tanya; 13.88 angka 1 **berubah jadi hero 日本語** (persisten sejak ini) |

### A1 · S02 (15–29.3)
| t | Frasa | Ketukan |
|---|---|---|
| 15.36 | Nah, untuk memahami bahasa Jepang | Hero pindah ke posisi judul y 380 (EASE_IO) |
| 17.80 | kita perlu mengenal beberapa hal mendasar | Panggung naik di 17.8; 18.2 tiga slot kosong putus-putus |
| 20.04 | sistem penulisan | Slot 1: kuas + kertas dengan あ (`rise`) |
| 21.08 | susunan kalimat | Slot 2: balok kata keluar dari belakang |
| 22.34–24.46 | hingga cara penggunaannya dalam kehidupan sehari-hari | Slot 3: Mangkuk + bubble ucapan; Actor happy di 23.54 |
| 24.98 | Kita mulai dari yang paling dasar | 26.1 "paling dasar": slot 2 dan 3 `sink`, slot 1 membesar |
| 27.26 | mengenal bahasa Jepang itu sendiri | Hero turun kembali ke tengah besar; dibawa ke A2 |

### A2 · S03 (29.3–48)
| t | Frasa | Ketukan |
|---|---|---|
| 29.64 | Bahasa Jepang, atau 日本語 | Hero sudah di tengah; sorotan emas wipe + にほんご di 30.66 |
| 31.52 | adalah bahasa yang digunakan oleh masyarakat Jepang | 33.06 "masyarakat": Bendera kecil + deretan rumah/torii naik, dengan Actor |
| 34.18 | dalam kehidupan sehari-hari | Mangkuk + bubble こんにちは keluar dari belakang rumah |
| 35.60 | Salah satu hal yang membuat … unik | Properti `sink`; 37.32 "unik": kilau pada hero |
| 38.04 | adalah sistem penulisannya | Kuas + kertas naik; hero "ditulis" goresan demi goresan |
| 39.70 | Berbeda dari bahasa Indonesia yang menggunakan alfabet | 41.6 "alfabet": ubin A B C naik di kiri |
| 42.42 | bahasa Jepang menggunakan 3 jenis huruf utama | 43.4 **3** besar BOUNCY di kanan; ABC `sink` |
| 45.0 | yaitu hiragana, katakana, dan kanji | 45.3 / 46.14 / 47.08: angka 3 pecah jadi ubin あ, ア, 日 (pertama `rise`, lainnya dari belakang); label di dalam kartu Surface |

### A2 · S04 (48–57.6)
| t | Frasa | Ketukan |
|---|---|---|
| 48.26 | Pertama, hiragana | 49.06: ubin あ ke tengah; ア dan 日 mengecil jadi baris indeks di atas (persisten sampai S06, menggantikan judul) |
| 49.84 | Hiragana digunakan untuk menulis | 51.22 kuas menulis あ |
| 51.62 | kata-kata asli Jepang | Kartu kata やま (Surface) |
| 52.94 | partikel | Manik は (pratinjau S09) |
| 53.84 | dan akhiran tata bahasa | Balok 〜ます (Surface, bukan pil) |
| 55.30 | Contohnya, わたし yang berarti saya | Kartu わたし di 56.1; Actor menunjuk diri di 57.24 "saya"; TransCard "saya" |

### A2 · S05 (57.6–69.2)
| t | Frasa | Ketukan |
|---|---|---|
| 57.60 | Kedua, katakana | 59.12: ubin ア ke tengah |
| 61.82 | kata serapan dari bahasa asing | Ilustrasi globe/pesawat mengantar kartu kata dari kanan |
| 63.46 | nama asing | Kartu nama アンナ keluar dari belakang |
| 64.44 | dan istilah tertentu | Kartu ketiga, mis. コンピューター |
| 65.74 | Contohnya, テレビ | Kartu `sink`; TV naik di 66.62 dengan テレビ di layarnya |
| 67.68 | yang berarti televisi | Layar TV menyala; TransCard |

### A2 · S06 (69.2–79.9)
| t | Frasa | Ketukan |
|---|---|---|
| 69.22 | Ketiga, kanji | 70.0: ubin 日 ke tengah |
| 70.64 | Kanji merupakan karakter yang berasal dari Tiongkok | 72.44: gulungan/lentera dengan jalur putus-putus ke ubin 日 |
| 73.14 | digunakan untuk menuliskan kata atau bagian kata | 74.96 "bagian kata": 食 di dalam 食べる menyala |
| 76.06 | yang memiliki makna tertentu | Lingkaran matahari **berubah jadi 日** (memperlihatkan makna) |
| 77.14 | Contohnya, 日本 yang berarti Jepang | 日本 (にほん) di 77.94; Bendera keluar dari belakangnya di 78.94; dibawa ke A3 |

### A3 · S07 (79.9–98)
| t | Frasa | Ketukan |
|---|---|---|
| 79.96 | Selain sistem penulisan | 80.4: ubin indeks bertumpuk dan bergeser pergi |
| 82.38 | … susunan kalimat yang berbeda dari bahasa Indonesia | Tiga slot kata kosong putus-putus; 83.64 dua rel (ID / JP) |
| 86.54 / 87.08 / 87.6 | saya / makan / nasi | Actor (saya) 86.54 → sumpit/aksi makan 87.08 → Mangkuk (nasi) 87.6, masing-masing balok sendiri. WORD_SAID lama [84.36, 86.1, 87.1] SALAH |
| 88.48 | Sedangkan, dalam bahasa Jepang, menjadi | – |
| 90.22–92.14 | 私はご飯を食べます | `JpLine` dibangun per segmen di bawah balok: 私(わたし)は 90.22 / ご飯(はん)を ≈91.18 / 食(た)べます ≈91.6 |
| 93.52 | Jika dilihat dari urutannya | Penanda 1 2 3 |
| 95.68 / 96.22 / 96.96 | saya, nasi, makan | Tukar jatuh pada kata: Mangkuk lompat ke slot 2 di 96.22, balok kata kerja meluncur ke akhir BOUNCY di 96.96 |

### A3 · S08 (98–102.5)
| t | Frasa | Ketukan |
|---|---|---|
| 98.0 | Artinya, kata kerja … | Kalimat S07 tetap; 98.92 balok 食べます disorot emas |
| 100.64 | biasanya diletakkan | Balok terangkat |
| 101.4 | di akhir kalimat | Jatuh ke slot akhir; 。muncul; Stamp "AKHIR" |

### A3 · S09 (102.5–110.7)
| t | Frasa | Ketukan |
|---|---|---|
| 102.66 | Nah … menggunakan partikel | 104.14: は dan を di kalimat menyala dan meloncat keluar |
| 105.1 / 106.18 / 106.82 / 107.28 / 108.0 | は / が / を / に / で | は naik, lainnya keluar dari belakangnya tepat pada kata |
| 108.26 | untuk menunjukkan fungsi atau hubungan antarkata | Manik kembali ke kalimat; 109.86 "hubungan": `Threads` menghubungkan 私—は—ご飯—を—食べます |

### A3 · S10 (110.7–122.5)
| t | Frasa | Ketukan |
|---|---|---|
| 110.74 | Selain itu, ada tingkat kesopanan | 112.2 ilustrasi tiga tingkat; Actor berdiri di atasnya |
| 113.82 | cara kita berbicara | Bentuk bubble ucapan |
| 115.28 | Contohnya, 食べる dan 食べます | 食(た)べる 116.18 di sisi rumah santai; 食べます 117.14 di sisi sopan, Actor membungkuk (condong) |
| 118.96 | sama-sama berarti makan | Motif Mangkuk di antara keduanya |
| 120.72 | tetapi digunakan dalam situasi yang berbeda | Meja rumah vs meja kantor keluar dari belakang |

### A4 · S11 (122.5–132)
| t | Frasa | Ketukan |
|---|---|---|
| 122.72 | Jadi, belajar bahasa Jepang | Motif Buku kembali di 123.44 |
| 125.32 | bukan hanya tentang menghafal | Tumpukan kartu naik |
| 125.94 / 126.58 | huruf dan kosa kata | あ ア 日 jatuh ke tumpukan; kartu 言葉 |
| 127.5 | tetapi juga memahami | Kaca pembesar menyapu masuk di 128.04 |
| 130.0 | bagaimana bahasa tersebut disusun | Di bawah lensa, balok S07 tersusun |
| 130.9 | dan digunakan | Actor + bubble ucapan |

### A4 · S12 (132–144.9)
| t | Frasa | Ketukan |
|---|---|---|
| 132.22 | Untuk kamu yang baru mulai | 132.48 Actor di kaki tangga kosong |
| 133.74 | tidak perlu mempelajari semuanya sekaligus | 134.68 tumpukan semua item jatuh ke Actor (bubble keringat), lalu `sink` di 135.5 |
| 136.32 | Mulailah dengan hiragana dan katakana | Ubin あ 137.0, ア dari belakang 137.92, ke anak tangga 1; Actor melompat naik |
| 139.62 | Lanjutkan dengan kosa kata dasar | Buku di anak tangga 2 |
| 140.88 | pola kalimat sederhana | Balok kata di anak tangga 3 |
| 143.12 | lalu pelajari kanji secara bertahap | Ubin 日 di anak tangga 4; 143.9 Actor sampai puncak |

### A4 · S13 (144.9–159.16)
| t | Frasa | Ketukan |
|---|---|---|
| 144.92 | Nah, sekarang kamu sudah punya gambaran dasar | Rekap: kamera mundur memperlihatkan semua motif (hero, ubin, balok, tangga); Actor happy di 146.06 |
| 148.86 | Di pembahasan berikutnya … mengenal hiragana | §11a: jendela kartu/ponsel naik; tap di 151.5 "hiragana" membuka tabel hiragana / detail あ |
| 154.84 | Yuk, mulai perjalanan … bersama SevnQuest! | §11b: jendela memudar; glow + LogoMark (y 730, SPRING) di 154.84; Wordmark wipe (y 960) ±155.3; ditahan sampai frame terakhir |

## Cakupan ilustrasi saat audit (D)

Dihitung semua yang dibungkus Illo: ±61%. Hanya benda yang benar-benar digambar: ±23%. Target ±77%. Rentang > 3 dtk tanpa ilustrasi: 9.0–24.9, 79.9–84.4, 98–102.7, 110.7–115.3, 132–159.
