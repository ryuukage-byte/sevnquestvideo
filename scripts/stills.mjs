// Banyak still sekaligus: bundle SEKALI, lalu render setiap detik/frame yang diminta.
// Jauh lebih cepat daripada `npm run still` berulang (yang mem-bundle ulang setiap kali).
//
// Pakai (dari folder styles/sevnquest):
//   node scripts/stills.mjs <CompositionId> <slug> <prefix> <scale> <t1> <t2> ...
//   t = detik narasi (mis. 9.06) — dikonversi ke frame ×30. Awali dengan "f" untuk frame mentah (mis. f272).
// Contoh:
//   node scripts/stills.mjs SevnQuestApaItuBahasaJepang apa-itu-bahasa-jepang qa 1 0.5 9.06 29.2 29.4 f4773
// Hasil: out/stills/<slug>/<prefix>_f<frame>.png
//   scale 1 = resolusi penuh (QA akhir); 0.4–0.5 = cepat (iterasi babak).
import path from 'path';
import {fileURLToPath} from 'url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id, slug, prefix, scaleArg, ...times] = process.argv.slice(2);
if (!id || !slug || !prefix || !scaleArg || times.length === 0) {
  console.error('Pakai: node scripts/stills.mjs <CompositionId> <slug> <prefix> <scale> <detik|fFrame> ...');
  process.exit(1);
}
const FPS = 30;
const scale = Number(scaleArg);
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id});
const last = composition.durationInFrames - 1;
for (const t of times) {
  const raw = t.startsWith('f') ? Number(t.slice(1)) : Math.round(Number(t) * FPS);
  const frame = Math.min(last, Math.max(0, raw));
  const output = path.join(root, 'out', 'stills', slug, `${prefix}_f${frame}.png`);
  await renderStill({composition, serveUrl, output, frame, scale});
  console.log('ok', t, '→', path.relative(root, output));
}
