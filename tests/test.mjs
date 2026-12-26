/* node tests/test.mjs — 콘텐츠·글틀·자동 점검 검사 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
globalThis.window = globalThis;
for (const [, f] of read('index.html').matchAll(/<script src="([^"]+)"/g)) if (!/\/(app|update|tts)\.js$/.test(f)) vm.runInThisContext(read(f), { filename: f });
const MS = globalThis.MS, errs = [], KO = /[가-힣]/, bad = (w, m) => errs.push(w + ' :: ' + m);
const both = (o, w) => { if (!o || !o.ko || !o.en) return bad(w, '빈 글'); if (KO.test(o.en)) bad(w, '영어에 한글: ' + o.en); if (!KO.test(o.ko)) bad(w, '한국어가 아님: ' + o.ko); };
const show = process.argv.includes('-l');
const plain = (s, w) => { if (!s || KO.test(s) || / \/\/ | \| /.test(s)) bad(w, '영어 글 이상: ' + s); };
const longest = []; let n = 0;
const qs = u => u.qs.forEach(q => { n++; plain(q.q, u.id); both(q.explain, u.id); q.choices.forEach(c => plain(c, u.id)); if (new Set(q.choices.map(c => c.toLowerCase())).size !== 4) bad(u.id, '보기 중복: ' + q.q); const long = q.choices.slice(1).every(c => c.length < q.choices[0].length); longest.push(long); if (show && long) console.log(q.id + ' | ' + q.choices[0] + ' | ' + q.choices.slice(1).sort((a, b) => b.length - a.length)[0]); });
const model = (m, frame, w, src) => { m.forEach(p => plain(p, w)); const c = MS.check(m.join('\n'), frame, src).filter(x => !x.ok); c.forEach(x => bad(w, '모범 글이 점검에 걸림: ' + x.t.ko)); };
const text = p => p.paras.map(x => x.s.join(' ')).join('\n');
if (MS.units.length !== 24) bad('전체', '단원 ' + MS.units.length);
for (const u of MS.units) {
  both(u.title, u.id); if (u.topics.length !== 2 || u.words.length !== 5 || u.qs.length !== 7) bad(u.id, '개수 ' + [u.topics.length, u.words.length, u.qs.length]);
  u.topics.forEach(t => { both(t.h, u.id); t.body.forEach(b => both(b, u.id)); }); if (!u.topics.some(t => t.ex.length)) bad(u.id, '예시 없음');
  if (!u.passage) { bad(u.id, '지문 없음'); continue; } plain(text(u.passage), u.id);
  if (!MS.frames[u.task.frame]) bad(u.id, '글틀 없음'); both(u.task.q, u.id); model(u.model, u.task.frame, u.id, text(u.passage)); qs(u);
}
for (const u of MS.units) {
  for (const [lv, n] of [['', 9], ['mid', 5], ['high', 5]]) { const k = u.more.filter(s => s.lv === lv).length; if (k !== n) bad(u.id, (lv || '기본') + ' 지문 ' + k); }
  for (const s of u.more) { const t = s.passage && text(s.passage); if (!t) { bad(s.id, '지문 없음'); continue; } plain(t, s.id); if (s.lv && s.passage.kind !== 'poem' && t.split(/\s+/).length < 300) bad(s.id, '짧음 ' + t.split(/\s+/).length); if (s.qs.length !== (s.lv ? 5 : 4) || s.words.length !== (s.lv ? 4 : 3)) bad(s.id, '개수 ' + s.qs.length + '/' + s.words.length); s.qs.forEach(q => { if (q.pid !== s.id || q.unit !== u.id) bad(s.id, '연결 오류'); }); qs(s); }
}
const titles = Object.values(MS.passages).map(p => p.title); if (new Set(titles).size !== titles.length) bad('지문', '제목 중복');
const O = MS.osslt, reading = ['news', 'info', 'dialogue', 'narrative'].reduce((a, k) => a + O[k].qs.length, 0), writing = O.writingA.qs.length + O.writingB.qs.length;
if (reading !== 23 || writing !== 12) bad('OSSLT', '읽기 ' + reading + ' 쓰기 ' + writing);
Object.values(O).filter(p => p.qs).forEach(qs);
model(O.response.model, 'response', 'os-response', text(O.news.passage)); model(O.essay.model, 'opinion', 'os-essay');
MS.prompts.forEach(p => { both(p.q, p.id); model(p.model, p.frame, p.id); });
MS.terms.forEach(t => { both(t.d, t.w); plain(t.ex, t.w); });
/* 문장 나누기와 자동 점검 */
const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad(w, JSON.stringify(a)); };
eq(MS.sentences('Mr. Lee came at 8:00 a.m. on Monday. “Are you lost?” he asked. It cost 2.5 dollars.'), ['Mr. Lee came at 8:00 a.m. on Monday.', '“Are you lost?” he asked.', 'It cost 2.5 dollars.'], '문장 나누기');
const weak = MS.check('i think its gonna be good', 'peel').filter(c => !c.ok).length; if (weak < 4) bad('점검', '약한 글을 못 잡음 ' + weak);
const src = text(MS.passages.g7u1); if (MS.check(src, 'summary', src).every(c => c.ok || !/그대로 옮긴/.test(c.t.ko))) bad('점검', '베낀 글을 못 잡음');
const v = globalThis.APP_VERSION, top = (read('CHANGELOG.md').match(/v(\d+\.\d+\.\d+)/) || [])[1]; if (v !== top) bad('버전', v + ' ≠ ' + top);
console.log('단원 ' + MS.units.length + ' · 지문 ' + titles.length + ' · 문제 ' + n + ' · 글쓰기 과제 ' + (MS.prompts.length + MS.units.length + 2) + ' · 용어 ' + MS.terms.length + ' · 정답이 가장 긴 문제 ' + Math.round(100 * longest.filter(Boolean).length / n) + '%');
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('모두 통과');
