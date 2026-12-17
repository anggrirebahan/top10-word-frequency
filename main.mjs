import fs from 'node:fs';
// Read all input: file arg, /input/*.in handled by grader via stdin sample;
// brief says read /input/<id>.in and write /output/<id>.out in grading,
// while public sample uses stdin/stdout. Support both.
let data;
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
let files = [];
try { files = fs.readdirSync(inDir).filter(f => f.endsWith('.in')).sort(); } catch {}
if (files.length && !process.stdin.isTTY) {
  // If stdin has data it will be used below; grader files take precedence only when present.
}
if (files.length) {
  for (const f of files) {
    const buf = fs.readFileSync(inDir + '/' + f);
    const out = solve(buf);
    const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output'; try { fs.mkdirSync(outDir, {recursive:true}); } catch {}
    fs.writeFileSync(outDir + '/' + f.replace(/\.in$/, '.out'), out);
  }
} else {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  process.stdout.write(solve(Buffer.concat(chunks)));
}
function solve(buf) {
  // Open-addressing hash table keyed by packed word bytes.
  let cap = 1 << 15;
  let keys = new Array(cap).fill(null);
  let counts = new Int32Array(cap);
  let distinct = 0;
  const n = buf.length;
  let i = 0;
  while (i < n) {
    let c = buf[i];
    if (c < 97 || c > 122) { i++; continue; }
    const start = i;
    let h = 2166136261 >>> 0;
    while (i < n) {
      c = buf[i];
      if (c < 97 || c > 122) break;
      h ^= c; h = Math.imul(h, 16777619);
      i++;
    }
    const len = i - start;
    let idx = (h >>> 0) & (cap - 1);
    while (true) {
      const k = keys[idx];
      if (k === null) {
        keys[idx] = buf.toString('latin1', start, i);
        counts[idx] = 1;
        distinct++;
        if (distinct * 2 > cap) {
          const oldKeys = keys, oldCounts = counts;
          cap <<= 1; keys = new Array(cap).fill(null); counts = new Int32Array(cap);
          for (let j = 0; j < oldKeys.length; j++) {
            const ok = oldKeys[j]; if (ok === null) continue;
            let hh = 2166136261 >>> 0;
            for (let t = 0; t < ok.length; t++) { hh ^= ok.charCodeAt(t); hh = Math.imul(hh, 16777619); }
            let ii = (hh >>> 0) & (cap - 1);
            while (keys[ii] !== null) ii = (ii + 1) & (cap - 1);
            keys[ii] = ok; counts[ii] = oldCounts[j];
          }
        }
        break;
      }
      if (k.length === len) {
        let same = true;
        for (let t = 0; t < len; t++) if (k.charCodeAt(t) !== buf[start + t]) { same = false; break; }
        if (same) { counts[idx]++; break; }
      }
      idx = (idx + 1) & (cap - 1);
    }
  }
  const top = [];
  for (let j = 0; j < cap; j++) {
    const k = keys[j]; if (k === null) continue;
    const cnt = counts[j];
    let pos = top.length;
    while (pos > 0 && (top[pos-1][1] < cnt || (top[pos-1][1] === cnt && top[pos-1][0] > k))) pos--;
    if (pos < 10) { top.splice(pos, 0, [k, cnt]); if (top.length > 10) top.pop(); }
  }
  return top.map(([w,c]) => w + ' ' + c).join('\n') + (top.length ? '\n' : '');
}
