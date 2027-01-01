/* node tests/test.mjs — 콘텐츠·글틀·자동 점검 검사 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
globalThis.window = globalThis;
for (const [, f] of read('index.html').matchAll(/<script src="([^"?]+)[^"]*"/g)) if (!/\/(app|update|tts|pwa)\.js$/.test(f)) vm.runInThisContext(read(f), { filename: f });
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
  { const k = u.more.filter(s => s.lv === 'book').length; if (k !== (u.g === 8 || u.g === 9 ? 2 : 0)) bad(u.id, '수업 작품 ' + k); }
  for (const s of u.more) { const t = s.passage && text(s.passage), book = s.lv === 'book'; if (book) { if (s.about) both(s.about, s.id); else bad(s.id, '작품 안내 없음'); } if (!t) { bad(s.id, '지문 없음'); continue; } plain(t, s.id); if (s.lv && !book && s.passage.kind !== 'poem' && t.split(/\s+/).length < 300) bad(s.id, '짧음 ' + t.split(/\s+/).length); if (s.qs.length !== (s.lv ? 5 : 4) || s.words.length !== (s.lv && !book ? 4 : 3)) bad(s.id, '개수 ' + s.qs.length + '/' + s.words.length); s.qs.forEach(q => { if (q.pid !== s.id || q.unit !== u.id) bad(s.id, '연결 오류'); }); qs(s); }
}
/* 마인드맵: 단원마다 가지 셋과 예제 하나 */
if (Object.keys(MS.maps).length !== MS.units.length) bad('마인드맵', '개수 ' + Object.keys(MS.maps).length);
for (const u of MS.units) {
  const m = MS.maps[u.id], w = '마인드맵 ' + u.id; if (!m) { bad(w, '없음'); continue; }
  for (const [k, min, max] of [[1, 2, 5], [2, 3, 5], ['G', 1, 3]]) { if (m[k].length < min || m[k].length > max) bad(w, k + ' 가지 ' + m[k].length); m[k].forEach(x => { both(x.t, w); if (x.ex) plain(x.ex, w); }); if (!m[k].some(x => x.ex)) bad(w, k + ' 예시 없음'); }
  if (m.steps.length !== 2) bad(w, '푸는 순서 ' + m.steps.length); m.steps.forEach(s => both(s, w)); [m.text, m.ask, m.answer].forEach(s => plain(s, w));
}
const titles = Object.values(MS.passages).map(p => p.title); if (new Set(titles).size !== titles.length) bad('지문', '제목 중복');
const O = MS.osslt, reading = ['news', 'info', 'dialogue', 'narrative'].reduce((a, k) => a + O[k].qs.length, 0), writing = O.writingA.qs.length + O.writingB.qs.length;
if (reading !== 23 || writing !== 12) bad('OSSLT', '읽기 ' + reading + ' 쓰기 ' + writing);
Object.values(O).filter(p => p.qs).forEach(qs);
model(O.response.model, 'response', 'os-response', text(O.news.passage)); model(O.essay.model, 'opinion', 'os-essay');
MS.prompts.forEach(p => { both(p.q, p.id); model(p.model, p.frame, p.id); });
MS.terms.forEach(t => { both(t.d, t.w); plain(t.ex, t.w); });
/* 학교 시험: 회차마다 같은 문제, 배점과 채점 기준 */
const SETS = Object.values(MS.examSets), CATS = ['K', 'T', 'A']; if (SETS.length !== 168) bad('시험', '세트 ' + SETS.length);
for (const s of SETS) {
  const w = '시험 ' + s.key, type = s.key.split('|')[1], fin = type === 'final', solo = s.key.split('|').length === 2, extra = !solo && !/[AB]$/.test(s.key), pts = s.tasks.reduce((a, t) => a + t.pts.length, 0);
  plain(text(MS.passages[s.pid]), w); if (!solo) qs({ id: w, qs: s.qs });
  if (s.qs.length !== (solo ? 5 : fin && s.g > 10 ? 0 : 4) || pts !== (fin && s.g > 8 ? (s.g > 10 ? 16 : 12) : 9)) bad(w, '개수 ' + s.qs.length + '/' + pts);
  if (s.essays.length !== (solo || extra ? 1 : fin ? (s.g === 12 ? 4 : 3) : 2)) bad(w, '글쓰기 문제 ' + s.essays.length);
  s.tasks.forEach(t => { plain(t.q, w); if (!CATS.includes(t.cat)) bad(w, '영역 ' + t.cat); t.pts.forEach(p => both(p, w)); });
  s.essays.forEach(e => { plain(e.q, w); if (e.look.length !== 3) bad(w, '글쓰기 기준 ' + e.look.length); e.look.forEach(p => both(p, w)); });
}
MS.units.forEach(u => { const g = MS.examGrammar[u.id] || []; if (g.length !== (u.g < 11 || /u[12]$/.test(u.id) ? 8 : 2)) bad(u.id, '시험 문법 문제 ' + g.length); if (new Set(g.map(q => q.q + q.choices[0])).size !== g.length) bad(u.id, '시험 문법 문제 중복'); qs({ id: u.id, qs: g }); });
const specs = [7, 8, 9, 10, 11, 12].flatMap(g => [{ type: 'mid', g }, { type: 'final', g }]).concat(MS.units.map(u => ({ type: 'unit', g: u.g, id: u.id })));
for (const s of specs) {
  const w = '시험지 ' + MS.examCode(s), A = MS.examPaper({ ...s, n: 0 }), B = MS.examPaper({ ...s, n: 1 }), ids = p => p.parts.flatMap(x => (x.items || []).map(q => q.id));
  const forms = Array.from({ length: MS.FORMS[s.type] }, (_, n) => MS.examPaper({ ...s, n })), pids = k => forms.map(p => (p.parts.find(x => x.kind === k) || {}).pid).filter(Boolean);
  if (forms.length !== (s.type === 'unit' ? 2 : 10)) bad(w, '회차 ' + forms.length);
  for (const k of [s.type === 'unit' ? 'read' : 'sight', 'course']) { const l = pids(k); if (new Set(l).size !== l.length || (k !== 'course' && l.length !== forms.length)) bad(w, '회차끼리 같은 지문 ' + k); }
  forms.forEach((p, n) => { if (JSON.stringify(p) !== JSON.stringify(MS.examPaper({ ...s, n }))) bad(w, (n + 1) + '회가 매번 다름'); if (MS.examSum(MS.examTally(p))[1] !== MS.examSum(MS.examTally(A))[1]) bad(w, (n + 1) + '회 총점이 다름'); });
  if (JSON.stringify(A) !== JSON.stringify(MS.examPaper({ ...s, n: 0 }))) bad(w, '1회가 매번 다름');
  if (ids(A).some(x => ids(B).includes(x))) bad(w, '1회와 2회에 같은 문제');
  if (MS.examSum(MS.examTally(A))[1] !== MS.examSum(MS.examTally(B))[1]) bad(w, '1회와 2회 총점이 다름');
  const often = {}; forms.forEach(p => p.parts[p.parts.length - 1].essays.forEach(e => { often[e.q] = (often[e.q] || 0) + 1; })); if (Math.max(...Object.values(often)) > 4) bad(w, '같은 글쓰기 문제가 너무 자주 나옴');
  forms.forEach((p, n) => { const l = p.parts[p.parts.length - 1].essays, k = s.type === 'unit' ? 1 : s.type === 'mid' ? 2 : s.g === 12 ? 4 : 3; if (l.length !== k || new Set(l.map(e => e.q)).size !== k) bad(w, (n + 1) + '회 글쓰기 문제 ' + l.length); });
  if (forms.some(p => p.parts.some(x => MS.units.some(u => u.more.some(m => m.lv === 'book' && m.id === x.pid))))) bad(w, '수업 작품이 시험에 나옴');
  for (const p of [...forms, ...Array.from({ length: 15 }, () => MS.examPaper({ ...s, n: null }))]) {
    if (new Set(ids(p)).size !== ids(p).length) bad(w, '한 시험지에 같은 문제');
    p.parts.forEach(x => (x.items || []).forEach(q => { plain(q.q, w); both(q.explain, w); if (new Set(q.choices).size !== 4 || !(q.answer >= 0)) bad(w, '보기 ' + q.q); }));
    const st = { mc: {}, pts: {}, rate: { K: 6, T: 6, C: 6, A: 6 } }; p.parts.forEach((x, i) => { (x.items || []).forEach((q, j) => { st.mc[i + '.' + j] = q.answer; }); (x.tasks || []).forEach((q, j) => q.pts.forEach((_, k) => { st.pts[i + '.' + j + '.' + k] = 1; })); });
    const [got, all] = MS.examSum(MS.examTally(p, st)); if (got !== all) bad(w, '만점이 안 됨 ' + got + '/' + all);
  }
}
const G12 = MS.examPaper({ type: 'final', g: 12, n: 0 }); eq2(G12.minutes, 150); eq2(MS.examSum(MS.examTally(G12))[1], 45);
function eq2(a, b) { if (a !== b) bad('ENG4U 기말', a + ' ≠ ' + b); }
/* 문장 나누기와 자동 점검 */
const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad(w, JSON.stringify(a)); };
eq(MS.sentences('Mr. Lee came at 8:00 a.m. on Monday. “Are you lost?” he asked. It cost 2.5 dollars.'), ['Mr. Lee came at 8:00 a.m. on Monday.', '“Are you lost?” he asked.', 'It cost 2.5 dollars.'], '문장 나누기');
const weak = MS.check('i think its gonna be good', 'peel').filter(c => !c.ok).length; if (weak < 4) bad('점검', '약한 글을 못 잡음 ' + weak);
const src = text(MS.passages.g7u1); if (MS.check(src, 'summary', src).every(c => c.ok || !/그대로 옮긴/.test(c.t.ko))) bad('점검', '베낀 글을 못 잡음');
const v = globalThis.APP_VERSION, top = (read('CHANGELOG.md').match(/v(\d+\.\d+\.\d+)/) || [])[1]; if (v !== top) bad('버전', v + ' ≠ ' + top);
/* 예전 파일과 새 파일이 섞이지 않도록 파일 주소에도 같은 버전 */
for (const [, f] of read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) if (!f.endsWith('?v=' + v)) bad('버전', f);
/* 앱 설치: 매니페스트와 아이콘 */
const M = JSON.parse(read('manifest.webmanifest')), png = f => { const b = fs.readFileSync(path.join(root, f)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
if (M.start_url !== './' || M.scope !== './' || M.display !== 'standalone') bad('앱 설치', '매니페스트');
M.icons.forEach(i => { if (png(i.src) !== i.sizes) bad('앱 설치', i.src + ' ' + png(i.src)); });
if (png('img/apple-touch-icon.png') !== '180x180') bad('앱 설치', '아이폰 아이콘');
for (const f of ['manifest.webmanifest', 'img/apple-touch-icon.png', 'js/pwa.js?v=' + v]) if (!read('index.html').includes('"' + f + '"')) bad('앱 설치', 'index.html 에 없음: ' + f);
/* 단어 카드: 모든 카드에 외우는 법과 서로 다른 예문 셋, 게임 문제는 답이 하나 */
const used = new Set(); let deckSize = 0;
for (const k of ['terms', 7, 8, 9, 10, 11, 12]) {
  const pool = MS.cards(k); deckSize += pool.length;
  for (const c of pool) {
    used.add(c.w); if (!c.tip) { bad(c.w, '외우는 법 없음'); continue; } both(c.tip, c.w);
    const ex = c.list(); if (ex.length !== 3 || new Set(ex).size !== 3) bad(c.w, '예문 ' + ex.length);
    ex.forEach(s => { plain(s, c.w); if (!MS.wordRe(c.w).test(s)) bad(c.w, '예문에 단어 없음: ' + s); });
    for (const kind of ['mean', 'word', 'fill']) { const q = MS.quizItem(c, pool, kind); if (q.picks.length !== 4 || q.picks[q.answer] !== c || new Set(q.picks.map(x => x.ko)).size !== 4) bad(c.w, '게임 보기'); if (kind === 'fill' && !q.s.includes('_____')) bad(c.w, '빈칸 없음'); }
  }
}
MS.tipWords().forEach(w => { if (!used.has(w)) bad(w, '카드에 없는 단어'); });
console.log('단어 카드 ' + deckSize);
console.log('단원 ' + MS.units.length + ' · 지문 ' + titles.length + ' · 문제 ' + n + ' · 글쓰기 과제 ' + (MS.prompts.length + MS.units.length + 2) + ' · 시험 세트 ' + SETS.length + ' · 용어 ' + MS.terms.length + ' · 정답이 가장 긴 문제 ' + Math.round(100 * longest.filter(Boolean).length / n) + '%');
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('모두 통과');
