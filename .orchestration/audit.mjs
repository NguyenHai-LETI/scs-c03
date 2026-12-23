// Nghiệm thu bộ tài liệu SCS-C03: độ phủ skill, khuôn file, JSON hợp lệ, link/anchor gãy, đoạn trùng nguồn không được chép.
// Chạy: node .orchestration/audit.mjs   → in bảng + ghi .orchestration/audit.json; exit 1 khi có lỗi ở file đã viết
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'raw/exam-guide/scs-c03-structure.json'), 'utf8'));
const SECTIONS = [/bức tranh tổng quan/i, /cây quyết định/i, /từ kho[áa]/i, /bẫy/i, /tình huống/i, /checklist/i, /tham khảo/i];
const read = (f) => fs.readFileSync(f, 'utf8');
const walk = (d, skip = ['raw', 'node_modules']) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.name.startsWith('.') || skip.includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name), skip) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []) : [];

// cụm 12 từ của các nguồn chỉ được đối chiếu; trừ cụm có trong exam guide (được trích nguyên văn)
const N = 12;
const shingles = (t, set = new Set()) => { const w = t.toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[`*_#>|\[\]()]/g, ' ').split(/\s+/).filter(Boolean); for (let i = 0; i + N <= w.length; i++) set.add(w.slice(i, i + N).join(' ')); return set; };
const banned = new Set();
for (const d of ['jorgenchu', 'srishti', 'playbooks', 'sra-examples']) for (const f of walk(path.join(ROOT, 'raw/github', d), [])) shingles(read(f), banned);
for (const f of walk(path.join(ROOT, 'raw/exam-guide'), [])) for (const s of shingles(read(f))) banned.delete(s);
for (const d of S.domains) for (const t of d.tasks) for (const k of t.skills) for (const s of shingles(k.text)) banned.delete(s);

const cache = new Map();
function slugs(file) {
  if (cache.has(file)) return cache.get(file);
  const set = new Set(), seen = {}; let fence = false;
  for (const l of read(file).split('\n')) {
    if (/^\s*(```|~~~)/.test(l)) { fence = !fence; continue; }
    const h = !fence && l.match(/^#{1,6}\s+(.*?)\s*#*\s*$/); if (!h) continue;
    const s = h[1].replace(/<[^>]+>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');
    const n = seen[s] = (seen[s] ?? -1) + 1; set.add(n ? `${s}-${n}` : s);
  }
  cache.set(file, set); return set;
}

const planned = new Set(S.domains.flatMap((d) => d.tasks.map((t) => path.join(ROOT, t.file))));
const r = { tasks: [], badJson: [], brokenLinks: [], pendingLinks: [], brokenAnchors: [], copied: [] };
let total = 0, covered = 0;
for (const d of S.domains) for (const t of d.tasks) {
  total += t.skills.length;
  const f = path.join(ROOT, t.file);
  if (!fs.existsSync(f)) { r.tasks.push({ task: t.id, lines: 0, missing: t.skills.map((s) => s.id), sections: [] }); continue; }
  const txt = read(f), norm = txt.replace(/\s+/g, ' ');
  // skill được tính khi có mã VÀ nguyên văn trong bảng skill
  const missing = t.skills.filter((s) => !norm.includes(s.id) || !norm.includes(s.text.replace(/\.$/, ''))).map((s) => s.id);
  covered += t.skills.length - missing.length;
  const heads = txt.split('\n').filter((l) => /^#{1,3} /.test(l)).join('\n');
  r.tasks.push({ task: t.id, lines: txt.split('\n').length, missing, sections: SECTIONS.filter((x) => !x.test(heads)).map(String) });
}
const files = walk(ROOT);
for (const f of files) {
  const rel = path.relative(ROOT, f), txt = read(f);
  if (rel !== 'STYLE.md') for (const m of txt.matchAll(/^[ \t]*```json\s*\n([\s\S]*?)^[ \t]*```/gm)) { try { JSON.parse(m[1]); } catch (e) { r.badJson.push(`${rel}:${txt.slice(0, m.index).split('\n').length} ${e.message}`); } }
  const prose = txt.replace(/^[ \t]*```[\s\S]*?^[ \t]*```/gm, '').replace(/`[^`\n]*`/g, '');
  for (const m of prose.matchAll(/\]\(([^)#\s]*)(#[^)\s]*)?\)/g)) {
    const [, target, anchor] = m; if (/^(https?:|mailto:)/.test(target) || (!target && !anchor)) continue;
    const abs = target ? path.resolve(path.dirname(f), decodeURI(target)) : f;
    if (!fs.existsSync(abs)) { (planned.has(abs) ? r.pendingLinks : r.brokenLinks).push(`${rel} → ${target}`); continue; }
    if (anchor && abs.endsWith('.md') && !slugs(abs).has(decodeURIComponent(anchor.slice(1)).toLowerCase())) r.brokenAnchors.push(`${rel} → ${target}${anchor}`);
  }
  const hit = [...shingles(txt)].filter((s) => banned.has(s));
  if (hit.length) r.copied.push({ file: rel, count: hit.length, samples: hit.slice(0, 12) });
}
fs.writeFileSync(path.join(ROOT, '.orchestration/audit.json'), JSON.stringify(r, null, 2));
console.log(`Skill: ${covered}/${total} · file task: ${r.tasks.filter((t) => t.lines).length}/${r.tasks.length} · file md: ${files.length} · link gãy: ${r.brokenLinks.length} · anchor gãy: ${r.brokenAnchors.length} · link chờ file: ${r.pendingLinks.length} · JSON lỗi: ${r.badJson.length} · nguồn đối chiếu: ${banned.size ? 'có' : 'KHÔNG CÓ (chưa clone raw/github)'}`);
for (const t of r.tasks) console.log(`${t.task}  ${t.lines ? `${String(t.lines).padStart(5)} dòng` : 'chưa viết'}${t.lines && t.missing.length ? '  thiếu skill: ' + t.missing.join(',') : ''}${t.sections.length ? '  thiếu mục: ' + t.sections.join(' ') : ''}`);
for (const [k, v] of [['JSON lỗi', r.badJson], ['Link gãy', r.brokenLinks], ['Anchor gãy', r.brokenAnchors]]) if (v.length) console.log(`\n${k}:\n  ${v.slice(0, 50).join('\n  ')}`);
if (r.copied.length) console.log('\nTrùng cụm 12 từ với nguồn chỉ được đối chiếu:\n  ' + r.copied.map((c) => `${c.file}: ${c.count}, vd "${c.samples[0]}"`).join('\n  '));
if (r.badJson.length || r.brokenLinks.length || r.brokenAnchors.length || r.tasks.some((t) => t.lines && (t.missing.length || t.sections.length))) process.exitCode = 1;
