// Seimbangkan level audio di file, bukan di runtime Remotion.
//   node scripts/balance-audio.mjs vo  <in> <out>   → VO ke VO_LUFS (+ limiter true peak)
//   node scripts/balance-audio.mjs bgm <in> <out>   → BGM ke VO_LUFS − BGM_BELOW_VO_DB
// Rasio BGM↔VO = BGM_BELOW_VO_DB (dB loudness, BS.1770). Dua pass loudnorm supaya hasilnya akurat.
import {spawnSync} from 'node:child_process';

const VO_LUFS = -17;
const BGM_BELOW_VO_DB = 14;
const TRUE_PEAK = -1.5;
const LRA = 11;

const [kind, input, output] = process.argv.slice(2);
if (!['vo', 'bgm'].includes(kind) || !input || !output) {
  console.error('usage: node scripts/balance-audio.mjs <vo|bgm> <in> <out>');
  process.exit(2);
}

const target = kind === 'vo' ? VO_LUFS : VO_LUFS - BGM_BELOW_VO_DB;
const base = `loudnorm=I=${target}:TP=${TRUE_PEAK}:LRA=${LRA}`;

const ffmpeg = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], {encoding: 'utf8'});

// Pass 1: ukur. loudnorm mencetak JSON di stderr.
const pass1 = ffmpeg(['-i', input, '-af', `${base}:print_format=json`, '-f', 'null', '-']);
const json = pass1.stderr.slice(pass1.stderr.lastIndexOf('{'), pass1.stderr.lastIndexOf('}') + 1);
const m = JSON.parse(json);

// Pass 2: terapkan gain linear dengan hasil ukur.
const linear = `${base}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
const pass2 = ffmpeg(['-y', '-i', input, '-af', linear, output]);
if (pass2.status !== 0) {
  console.error(pass2.stderr);
  process.exit(pass2.status ?? 1);
}
console.log(`${kind}: ${input} → ${output} (target ${target} LUFS)`);
