(function () {
  'use strict';
  const MS = window.MS, A = MS.art, TTS = MS.tts, app = document.getElementById('app');
  const KEY = 'englishstudy.v1', $ = id => document.getElementById(id);
  const LEVELS = [['사실 찾기', 'Explicit facts'], ['추론', 'Inference'], ['연결·표현', 'Connections and craft'], ['문장·문법', 'Sentences and grammar']];
  const TIPS = [['글에 그대로 나와 있어요. 질문의 단어를 지문에서 찾아보세요.', 'It is stated in the text. Find the question’s key word in the passage.'], ['글에 단서가 있어요. “어느 문장을 보고 알았지?”에 답해 보세요.', 'Use clues. Ask: which sentence tells me?'], ['작가가 왜 이렇게 썼는지, 글 전체와 어떻게 이어지는지 생각해 보세요.', 'Ask why the writer made this choice and how it fits the whole text.'], ['소리 내어 읽어 보면 어색한 곳이 들려요.', 'Read it aloud and listen for what sounds wrong.']];
  const COURSES = { 7: ['Grade 7 Language', '2023 교육과정', '2023 curriculum'], 8: ['Grade 8 Language', '2023 교육과정', '2023 curriculum'], 9: ['ENL1W', '9학년 영어 (통합)', 'Grade 9 English, De-streamed'], 10: ['ENG2D', '10학년 영어 + OSSLT', 'Grade 10 English, Academic + OSSLT'], 11: ['NBE3U', '11학년 영어: First Nations, Métis, Inuit의 목소리', 'Grade 11: Understanding Contemporary First Nations, Métis, and Inuit Voices'], 12: ['ENG4U', '12학년 영어', 'Grade 12 English, University'] };
  const GRADES = [7, 8, 9, 10, 11, 12];

  /* ---------- 저장 / storage ---------- */
  const fresh = () => ({ stats: {}, wrong: [], tests: [], days: {}, unit: {}, exams: {}, drafts: {}, essays: [], known: {} });
  let db = { lang: 'ko', cur: 0, users: [{ name: '학생 1', data: fresh() }, { name: '학생 2', data: fresh() }] };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.users) db = s; } catch (e) { /* 저장소를 못 쓰면 메모리만 사용 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } };
  const me = () => { const u = db.users[db.cur]; return (u.data = Object.assign(fresh(), u.data)); };
  const ava = i => db.users[i].avatar === undefined ? i : db.users[i].avatar;
  const mark = (id, key, v) => { const d = me().unit; (d[id] = d[id] || {})[key] = v; save(); };
  const T = (ko, en) => (db.lang === 'ko' ? ko : en);
  const P = v => (v && typeof v === 'object') ? (v[db.lang] || v.ko || '') : String(v);
  const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), today = () => dayKey(new Date());
  const work = n => { const d = me(); d.days[today()] = (d.days[today()] || 0) + n; save(); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = v => esc(P(v));
  const en = s => '<span lang="en">' + esc(s) + '</span>';
  const click = (sel, f) => app.querySelectorAll(sel).forEach(b => { b.onclick = e => f(b, e); });
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };

  const unit = MS.unit, parts = Object.values(MS.osslt).filter(p => p.qs);
  const place = id => unit(id) || parts.find(p => p.id === id);
  const emoji = (icon, small) => '<span class="emo' + (small ? ' small' : '') + '" aria-hidden="true">' + icon + '</span>';
  const deal = q => { const choices = MS.shuffle(q.choices); return Object.assign({}, q, { choices, answer: choices.indexOf(q.choices[q.answer]) }); };
  const course = g => COURSES[g][0], cname = g => T(COURSES[g][1], COURSES[g][2]);

  function record(it, ok) {
    const d = me(), k = it.unit + ':' + it.level, s = d.stats[k] || (d.stats[k] = { total: 0, right: 0 });
    s.total++; s.right += ok ? 1 : 0;
    d.wrong = d.wrong.filter(x => x !== it.id); if (!ok) d.wrong.unshift(it.id);
    work(1);
  }

  /* ---------- 읽어 주기 / reader ---------- */
  let rd = { pid: '', i: 0, playing: false, hide: false };
  const hush = () => { TTS.stop(); rd.playing = false; };
  const reset = () => { hush(); rd = { pid: '', i: 0, playing: false, hide: false }; };
  const voiceOptions = () => { const cur = TTS.pick(); return TTS.voices().map(v => '<option value="' + esc(v.name) + '"' + (v === cur ? ' selected' : '') + '>' + (TTS.natural(v) ? '✨ ' : '') + esc(v.name.replace(/^Microsoft |\s*-\s*English.*$| Online/g, '')) + ' (' + esc(v.lang.slice(3)) + ')</option>').join(''); };
  const voiceTip = () => { const v = TTS.pick(); return !TTS.ok || !v ? T('이 브라우저에는 영어 음성이 없어요. Edge나 Chrome으로 열어 보세요.', 'This browser has no English voice. Try Edge or Chrome.') : TTS.natural(v) ? '' : T('지금은 기본 음성이에요. Microsoft Edge로 열면 훨씬 자연스러운 음성(✨ Natural)을 쓸 수 있어요.', 'This is a basic voice. Open the app in Microsoft Edge for much more natural voices (✨ Natural).'); };
  function readerView(pid) {
    const p = MS.passages[pid]; if (rd.pid !== pid) { reset(); rd.pid = pid; }
    let n = 0;
    const paras = p.paras.map(x => '<p>' + (x.name ? '<b>' + esc(x.name) + ':</b> ' : '') + x.s.map(s => '<span class="sent" data-s="' + (n++) + '">' + esc(s) + '</span>').join(' ') + '</p>').join('');
    return '<section class="card reader ' + p.kind + (rd.hide ? ' veil' : '') + '"><h3 lang="en">' + esc(p.title) + '</h3><small class="muted">' + p.words + T('단어 · 문장을 누르면 거기서부터 읽어요', ' words · tap a sentence to start there') + '</small>' +
      '<div class="player"><button class="primary" data-rd="play">🔊 ' + T('읽어 주기', 'Listen') + '</button><button data-rd="prev" aria-label="' + T('앞 문장', 'Previous sentence') + '">⏮</button><button data-rd="again" aria-label="' + T('이 문장 다시', 'Repeat sentence') + '">🔁</button><button data-rd="next" aria-label="' + T('다음 문장', 'Next sentence') + '">⏭</button><button data-rd="hide">' + (rd.hide ? '👀 ' + T('글 보기', 'Show text') : '🙈 ' + T('글 가리고 듣기', 'Listening only')) + '</button>' +
      '<select data-rd="rate" aria-label="' + T('속도', 'Speed') + '">' + [[0.7, T('아주 천천히', 'Very slow')], [0.82, T('천천히', 'Slow')], [0.95, T('보통', 'Normal')], [1.1, T('빠르게', 'Fast')]].map(([v, t]) => '<option value="' + v + '"' + (TTS.pref.rate === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select><select data-rd="voice" aria-label="' + T('음성', 'Voice') + '">' + voiceOptions() + '</select></div>' +
      '<p class="muted small" data-rd="tip">' + voiceTip() + '</p><div class="text" lang="en">' + paras + '</div></section>';
  }
  function bindReader() {
    const box = app.querySelector('.reader'); if (!box) return;
    const list = TTS.partsOf(MS.passages[rd.pid]), get = k => box.querySelector('[data-rd=' + k + ']');
    const live = () => app.querySelector('.reader');
    const paint = () => { const b = live(); if (!b) return; b.querySelectorAll('.sent').forEach(s => s.classList.toggle('now', rd.playing && +s.dataset.s === rd.i)); b.querySelector('[data-rd=play]').textContent = rd.playing ? '⏸ ' + T('멈춤', 'Pause') : '🔊 ' + (rd.i ? T('이어서 듣기', 'Continue') : T('읽어 주기', 'Listen')); };
    const from = i => {
      rd.i = Math.max(0, Math.min(list.length - 1, i)); rd.playing = true; paint();
      TTS.speak(list, rd.i, { at: k => { rd.i = k; paint(); }, end: () => { if (unit(rd.pid.split('.')[0])) mark(rd.pid, 'l', 1); rd.i = 0; rd.playing = false; paint(); }, fail: () => { rd.playing = false; paint(); const b = live(); if (b) b.querySelector('[data-rd=tip]').textContent = T('소리를 낼 수 없어요. 다른 음성을 고르거나 Edge로 열어 보세요.', 'No sound available. Choose another voice or open the app in Edge.'); } });
    };
    get('play').onclick = () => { if (rd.playing) { hush(); paint(); } else from(rd.i); };
    get('prev').onclick = () => from(rd.i - 1); get('next').onclick = () => from(rd.i + 1); get('again').onclick = () => from(rd.i);
    get('hide').onclick = () => { rd.hide = !rd.hide; box.classList.toggle('veil', rd.hide); get('hide').textContent = rd.hide ? '👀 ' + T('글 보기', 'Show text') : '🙈 ' + T('글 가리고 듣기', 'Listening only'); };
    get('rate').onchange = e => { TTS.pref.rate = +e.target.value; if (rd.playing) from(rd.i); };
    get('voice').onchange = e => { TTS.pref.voice = e.target.value; get('tip').textContent = voiceTip(); if (rd.playing) from(rd.i); };
    box.querySelectorAll('.sent').forEach(s => { s.onclick = () => from(+s.dataset.s); });
    paint();
  }
  const say = t => { hush(); TTS.say(t); };

  /* ---------- 머리글과 기록 / header, XP ---------- */
  let session = null, timer = null;
  const stop = () => { clearInterval(timer); timer = null; };
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const clock = (end, done) => { stop(); const tick = () => { const left = Math.max(0, Math.round((end - Date.now()) / 1000)), el = $('clock'); if (el) el.textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (!left) { stop(); done(); } }; timer = setInterval(tick, 500); tick(); };
  function header() {
    document.documentElement.lang = db.lang;
    $('brand').innerHTML = A.owl('happy', 'logo') + '<span>' + T('수리 영어', 'Suri English') + '</span>';
    const at = '#/' + ((location.hash || '#/').split('/')[1] || '');
    $('nav').innerHTML = [['#/', '🏠', T('홈', 'Home')], ['#/write', '✍️', T('글쓰기', 'Write')], ['#/mock', '📝', T('실전 시험', 'Exam')], ['#/cards', '🃏', T('카드', 'Cards')], ['#/wrong', '🔁', T('오답노트', 'Review')], ['#/progress', '🏆', T('내 기록', 'My page')]].map(([h, i, n]) => '<a href="' + h + '"' + (at === h ? ' class="on"' : '') + '><i>' + i + '</i>' + n + '</a>').join('');
    $('me').innerHTML = A.avatar(ava(db.cur));
    $('user').innerHTML = db.users.map((u, i) => '<option value="' + i + '"' + (i === db.cur ? ' selected' : '') + '>' + esc(u.name) + '</option>').join('');
    $('lang').textContent = db.lang === 'ko' ? 'EN' : '한';
  }
  const totals = () => Object.values(me().stats).reduce((a, s) => ({ n: a.n + s.total, r: a.r + s.right }), { n: 0, r: 0 });
  const xp = () => { const t = totals(); return t.r * 10 + (t.n - t.r) * 2 + me().essays.length * 50; };
  const streak = () => { let n = 0; const d = new Date(), days = me().days; if (!days[dayKey(d)]) d.setDate(d.getDate() - 1); while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
  const got = id => { const d = me().unit, s = MS.sets(unit(id)).map(x => d[x.id] || {}); return [s.some(x => x.l), s.some(x => x.best >= 75), (d[id] || {}).w]; };
  const solved = id => MS.sets(unit(id)).filter(x => (me().unit[x.id] || {}).best >= 75).length;
  const stars = id => got(id).map((x, i) => '<b class="' + (x ? 'on' : '') + '" title="' + [T('지문 끝까지 듣기', 'Listen to the end'), T('문제 75점', 'Score 75 or more'), T('글쓰기 완성', 'Finish the writing')][i] + '">★</b>').join('');

  let grade = 7;
  const gradeTabs = () => '<div class="tabs grades">' + GRADES.map(g => '<button data-grade="' + g + '" class="' + (g === grade ? 'on' : '') + '">G' + g + '</button>').join('') + '</div>';
  const onGrade = f => click('[data-grade]', b => { grade = +b.dataset.grade; db.users[db.cur].grade = grade; save(); f(); });
  const hero = (mood, text, more) => '<section class="hero">' + A.owl(mood) + '<div><div class="bubble">' + text + '</div>' + (more || '') + '</div></section>';

  function home() {
    const n = me().days[today()] || 0, x = xp();
    app.innerHTML = '<section class="hero">' + A.owl(n >= 20 ? 'cheer' : 'happy') + '<div><div class="bubble">' + (n >= 20 ? T('오늘 목표 달성! 정말 멋져요 🎉', 'Goal reached today! 🎉') : n ? T((20 - n) + '점만 더 하면 오늘 목표예요. 글쓰기 한 편은 10점!', (20 - n) + ' points to today’s goal. One piece of writing is worth 10!') : T('안녕! 오늘은 어떤 글을 만나 볼까?', 'Hi! What shall we read today?')) + '</div><div class="chips"><span>⭐ Lv.' + (Math.floor(x / 200) + 1) + '</span><span>✨ ' + x + ' XP</span><span>🔥 ' + streak() + T('일', ' days') + '</span></div></div><div class="ring" style="--p:' + Math.min(100, n * 5) + '"><span>' + n + '<small>/20</small></span></div></section>' + gradeTabs() +
      '<h3 class="ribbon">' + course(grade) + '</h3><p class="muted small">' + esc(cname(grade)) + '</p><div class="units">' + MS.units.filter(u => u.g === grade).map((u, i) => '<a class="unit" href="#/unit/' + u.id + '"><em>0' + (i + 1) + '</em>' + emoji(u.icon) + '<strong>' + fmt(u.title) + '</strong>' + (db.lang === 'ko' ? '<small>' + esc(u.title.en) + '</small>' : '') + '<span class="stars">' + stars(u.id) + '</span><small>📖 ' + T('지문 ', 'Passages ') + solved(u.id) + '/' + MS.sets(u).length + '</small><span class="bar"><i style="width:' + Math.round(100 * solved(u.id) / MS.sets(u).length) + '%"></i></span></a>').join('') + '</div>' +
      (grade === 10 ? '<a class="card banner" href="#/mock"><b>🎯 ' + T('OSSLT 실전 모듈', 'OSSLT practice') + '</b><br>' + T('실제와 같은 문항 수와 시간으로 연습해요 →', 'Practise with the real question count and timing →') + '</a>' : '') + (grade === 12 ? '<a class="card banner" href="#/write/apply"><b>🎓 ' + T('대학 지원 짧은 글', 'University application writing') + '</b><br>' + T('같은 글틀로 지원서 글을 연습해요 →', 'Use the same frames for applications →') + '</a>' : '') +
      (grade === 11 ? '<p class="muted small">' + T('11학년 필수 영어로 NBE3U와 ENG3U 중 무엇을 듣는지는 학교 과목 안내에서 확인하세요. 수업에서는 First Nations, Métis, Inuit 작가의 작품을 직접 읽습니다.', 'Check your school’s course calendar to see whether NBE3U or ENG3U is your Grade 11 English credit. In class, you will read works by First Nations, Métis and Inuit authors.') + '</p>' : '');
    onGrade(home);
  }

  /* ---------- 단원 / unit ---------- */
  let tab = 'concept', lastUnit = '', at = 0;
  const KINDS = { info: ['정보 글', 'Information'], story: ['이야기', 'Story'], news: ['뉴스', 'News report'], poem: ['시·희곡', 'Poetry and drama'], dialogue: ['대화', 'Dialogue'], letter: ['편지', 'Letter'], essay: ['에세이', 'Essay'], narrative: ['실화 형식', 'Personal narrative'] };
  function unitView(id) {
    const u = unit(id); if (!u) return home();
    if (lastUnit !== id) { tab = 'concept'; lastUnit = id; at = 0; }
    if (tab !== 'read') hush();
    const sets = MS.sets(u), set = sets[at], mins = at && !set.lv ? 8 : 12, info = me().unit[set.id] || {}, back = '#/unit/' + id;
    const lv = set.lv || '', levels = [['', '기본', 'Basic'], ['mid', '중급', 'Intermediate'], ['high', '고급', 'Advanced']].filter(l => sets.some(s => (s.lv || '') === l[0]));
    const picker = '<div class="levels">' + levels.map(l => '<button data-lv="' + l[0] + '" class="' + (l[0] === lv ? 'on' : '') + '"' + (l[0] === lv ? ' aria-current="true"' : '') + '>' + T(l[1], l[2]) + ' <small>' + sets.filter(s => (s.lv || '') === l[0]).length + '</small></button>').join('') + '</div><div class="picker">' + sets.map((s, i) => { if ((s.lv || '') !== lv) return ''; const d = me().unit[s.id] || {}; return '<button data-at="' + i + '" class="' + (i === at ? 'on' : '') + '"' + (i === at ? ' aria-current="true"' : '') + '><small>' + T('지문 ', 'Passage ') + (i + 1) + ' · ' + T(...KINDS[s.passage.kind]) + (d.l ? ' 🎧' : '') + (d.best >= 75 ? ' ⭐' : '') + '</small><b lang="en">' + esc(s.passage.title.replace(/ \(.*\)$/, '')) + '</b></button>'; }).join('') + '</div>';
    let html = '';
    if (tab === 'concept') html = u.topics.map((t, i) => '<section class="card concept"><h4><span class="num">' + (i + 1) + '</span>' + fmt(t.h) + '</h4>' + t.body.map(b => '<p>' + fmt(b) + '</p>').join('') + t.ex.map(e => '<div class="ex">' + en(e) + '</div>').join('') + '</section>').join('') + '<button class="primary wide" data-tab="read">📖 ' + T('지문 읽고 듣기', 'Read and listen') + ' →</button>';
    if (tab === 'read') html = picker + readerView(set.id) + '<section class="card"><h4>🔤 ' + T('이 지문의 단어', 'Words') + '</h4><p class="muted">' + T('뜻을 먼저 떠올린 뒤 눌러 보세요.', 'Recall the meaning, then tap to check.') + '</p>' + wordCards(set.words) + '</section><button class="primary wide" data-tab="quiz">🎯 ' + T('문제 풀기', 'Answer questions') + ' →</button>';
    if (tab === 'quiz') html = picker + '<section class="card center">' + A.trophy(info.best >= 90 ? 3 : info.best >= 80 ? 2 : info.best >= 60 ? 1 : 0) + '<h4>' + en(set.passage.title) + ' · ' + T('문제 ' + set.qs.length + '개', set.qs.length + ' questions') + '</h4><p>' + LEVELS.map((l, i) => [T(...l), set.qs.filter(q => q.level === i).length]).filter(x => x[1]).map(x => x.join(' ')).join(' · ') + '</p>' + (info.best !== undefined ? '<p>' + T('최고 점수', 'Best score') + ': <b>' + info.best + '</b></p>' : '') + '<div class="actions mid"><button class="primary" id="practice">' + T('연습 (바로 해설)', 'Practice (instant feedback)') + '</button><button id="test">⏱ ' + T('시험 (' + mins + '분)', 'Test (' + mins + ' min)') + '</button></div></section>' + (at < sets.length - 1 ? '<button class="wide" id="more">📖 ' + T('다음 지문 읽기', 'Read the next passage') + ' →</button>' : '');
    if (tab === 'write') html = writeCard({ id: 'u-' + id, frame: u.task.frame, q: u.task.q, model: u.model, pid: id });
    app.innerHTML = '<a href="#/" class="back">← ' + T('단원 목록', 'All units') + '</a><div class="unithead">' + emoji(u.icon) + '<div><small>' + course(u.g) + '</small><h2>' + fmt(u.title) + '</h2>' + (db.lang === 'ko' ? '<p class="muted small">' + esc(u.title.en) + '</p>' : '') + '<span class="stars">' + stars(id) + '</span></div></div><div class="tabs">' + [['concept', '💡', T('개념', 'Concepts')], ['read', '🎧', T('지문', 'Passage')], ['quiz', '🎯', T('문제', 'Questions')], ['write', '✍️', T('글쓰기', 'Writing')]].map(([k, i, n]) => '<button data-tab="' + k + '" class="' + (k === tab ? 'on' : '') + '">' + i + ' ' + n + '</button>').join('') + '</div>' + html;
    click('[data-tab]', b => { tab = b.dataset.tab; unitView(id); window.scrollTo(0, 0); });
    bindReader(); bindWords();
    click('[data-lv]', b => { at = sets.findIndex(s => (s.lv || '') === b.dataset.lv); unitView(id); });
    click('[data-at]', b => { at = +b.dataset.at; unitView(id); });
    on('more', () => { at++; tab = 'read'; unitView(id); window.scrollTo(0, 0); });
    const get = () => set.qs.map(deal);
    on('practice', () => start(get(), { title: u.title, back, again: get, unitId: set.id }));
    on('test', () => start(get(), { title: u.title, back, again: get, unitId: set.id, minutes: mins }));
  }
  const wordCards = list => '<div class="words">' + list.map(w => '<details class="word"><summary><span lang="en">' + esc(w.w) + '</span><button data-say="' + esc(w.w) + '" aria-label="' + T('발음 듣기', 'Hear it') + '">🔊</button></summary><p><b>' + esc(w.ko) + '</b></p><p class="muted small" lang="en">' + esc(w.en) + '</p></details>').join('') + '</div>';
  const bindWords = () => click('[data-say]', (b, e) => { e.preventDefault(); e.stopPropagation(); say(b.dataset.say); });

  /* ---------- 문제 풀기 / question player ---------- */
  function start(items, opt) {
    stop(); reset();
    session = Object.assign({ items, i: 0, picks: items.map(() => null), done: false }, opt);
    if (session.minutes) session.end = Date.now() + session.minutes * 60000;
    go('#/play');
  }
  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti';
    box.innerHTML = Array.from({ length: 36 }, (_, i) => '<i style="left:' + Math.random() * 100 + '%;background:' + ['#ff7aa2', '#ffc83d', '#4f7cff', '#35c28f', '#8b6cf6'][i % 5] + ';animation-delay:' + Math.random() * 0.25 + 's"></i>').join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 1700);
  }
  const blank = v => v === null || v === '';
  function play() {
    const s = session; if (!s) return go('#/');
    if (s.done) return result();
    if (s.minutes && !timer) clock(s.end, finish);
    const it = s.items[s.i], pick = s.picks[s.i], test = !!s.minutes, shown = !test && pick !== null, last = s.i === s.items.length - 1, good = pick === it.answer;
    const old = app.querySelector('.reader .text'), top = old && rd.pid === it.pid ? old.scrollTop : 0;
    if (!it.pid) reset();
    let mid;
    if (it.write) mid = '<section class="card q"><span class="tag">' + fmt(MS.frames[it.write].name) + '</span><p>' + fmt(it.q) + '</p>' + (db.lang === 'ko' ? '<p class="muted small" lang="en">' + esc(it.q.en) + '</p>' : '') + '</section><textarea id="answer" lang="en" spellcheck="false" rows="' + (it.write === 'opinion' ? 18 : 9) + '" aria-label="' + T('답 쓰기', 'Your answer') + '">' + esc(pick || '') + '</textarea><p class="muted" id="wc"></p>';
    else mid = '<section class="card q"><span class="tag">' + T(...LEVELS[it.level]) + '</span><p lang="en">' + esc(it.q) + '</p></section><div class="choices one" lang="en">' + it.choices.map((c, k) => '<button data-k="' + k + '" class="' + (shown ? (k === it.answer ? 'good' : k === pick ? 'bad' : '') : pick === k ? 'sel' : '') + '"' + (shown ? ' disabled' : '') + '><em>' + 'ABCD'[k] + '</em><span>' + esc(c) + '</span></button>').join('') + '</div>' +
      (shown ? '<div class="feedback ' + (good ? 'good' : 'bad') + '">' + A.owl(good ? 'cheer' : 'sad') + '<div><b>' + (good ? T('정답! +10 XP', 'Correct! +10 XP') : T('아쉬워요. 다시 볼까요?', 'So close. Let’s look.')) + '</b><p>' + fmt(it.explain) + '</p>' + (good ? '' : '<p class="muted">💡 ' + T(...TIPS[it.level]) + '</p>') + '</div></div>' : '');
    app.innerHTML = '<div class="top"><a href="' + s.back + '" aria-label="' + T('나가기', 'Exit') + '">✕</a><span>' + fmt(s.title) + ' · ' + (s.i + 1) + '/' + s.items.length + '</span><b id="clock"></b></div><div class="dots">' + s.items.map((q, i) => '<i class="' + (i === s.i ? 'now ' : '') + (blank(s.picks[i]) ? '' : test ? 'sel' : s.picks[i] === q.answer ? 'good' : 'bad') + '"></i>').join('') + '</div><div class="' + (it.pid ? 'split' : '') + '">' + (it.pid ? readerView(it.pid) : '') + '<div>' + mid + '<div class="actions">' + (s.i ? '<button id="prev">← ' + T('이전', 'Back') + '</button>' : '') + (last ? '' : '<button id="next" class="primary grow"' + (test || shown ? '' : ' disabled') + '>' + T('다음', 'Next') + ' →</button>') + (last || test ? '<button id="fin" class="' + (last ? 'primary grow' : '') + '"' + (test || shown ? '' : ' disabled') + '>' + (test ? T('제출하기', 'Submit') : T('결과 보기', 'See results')) + '</button>' : '') + '</div></div></div>';
    app.classList.toggle('roomy', !!it.pid);
    bindReader(); const now = app.querySelector('.reader .text'); if (now) now.scrollTop = top;
    const area = $('answer');
    if (area) { const f = MS.frames[it.write], count = () => { const n = MS.count(area.value); $('wc').textContent = n + ' / ' + f.max + T('단어', ' words') + (n > f.max ? ' ⚠️ ' + T('너무 길어요', 'Too long') : ''); }; area.oninput = () => { s.picks[s.i] = area.value; count(); }; count(); }
    click('[data-k]', b => { s.picks[s.i] = +b.dataset.k; if (!test) { const ok = s.picks[s.i] === it.answer; record(it, ok); if (ok) confetti(); } play(); });
    on('next', () => { s.i++; play(); window.scrollTo(0, 0); });
    on('prev', () => { s.i--; play(); window.scrollTo(0, 0); });
    on('fin', () => { const n = s.picks.filter(blank).length; if (test && n && !confirm(T('안 푼 문제가 ' + n + '개 있어요. 제출할까요?', n + ' unanswered. Submit anyway?'))) return; finish(); });
  }
  const marked = s => s.items.map((q, i) => [q, s.picks[i]]).filter(([q]) => !q.write);
  const right = s => marked(s).filter(([q, p]) => p === q.answer).length;
  const points = s => Math.round(100 * right(s) / marked(s).length);
  function finish() {
    stop(); reset(); const s = session; if (!s || s.done) return; s.done = true;
    if (s.minutes) { marked(s).forEach(([q, p]) => record(q, p === q.answer)); s.items.forEach((q, i) => { if (q.write && MS.count(s.picks[i] || '') >= MS.frames[q.write].min) log(q.id, q.write, s.picks[i]); }); }
    if (s.unitId) mark(s.unitId, 'best', Math.max(points(s), (me().unit[s.unitId] || {}).best || 0));
    if (s.exam) { const d = me(); d.tests.unshift({ date: today(), name: s.title, right: right(s), total: marked(s).length }); d.tests = d.tests.slice(0, 50); d.exams[s.exam] = Math.max(points(s), d.exams[s.exam] || 0); save(); }
    result(); window.scrollTo(0, 0); if (points(s) >= 80) confetti();
  }
  const checkList = (text, frame, src) => '<ul class="checks">' + MS.check(text, frame, src).map(c => '<li class="' + (c.ok ? 'ok' : 'fix') + '">' + (c.ok ? '✅ ' : '🔧 ') + fmt(c.t) + '</li>').join('') + '</ul>';
  const modelView = m => '<div class="model" lang="en">' + m.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>';
  function result() {
    const s = session, r = right(s), pct = points(s), all = marked(s); app.classList.remove('roomy');
    app.innerHTML = '<section class="card center">' + A.trophy(pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0) + '<p class="score">' + pct + T('점', ' pts') + '</p><p>' + r + ' / ' + all.length + '</p>' + (s.osslt ? '<p class="muted small">' + T('객관식 정답률이에요. 실제 OSSLT의 200~400점 척도와는 달라요. 글은 아래에서 스스로 점검하세요.', 'This is your percentage on selected-response items, not the OSSLT 200–400 scale. Review your writing below.') + '</p>' : '') + '<div class="actions mid"><button class="primary" id="again">' + T('다시 풀기', 'Try again') + '</button><a class="btn" href="' + s.back + '">' + T('돌아가기', 'Back') + '</a></div></section>' +
      s.items.map((q, i) => { const p = s.picks[i];
        if (q.write) return '<section class="card"><h4>✍️ ' + fmt(q.q) + '</h4>' + (blank(p) ? '<p class="muted">' + T('쓴 글이 없어요.', 'Nothing written.') + '</p>' : '<div class="mine" lang="en">' + esc(p) + '</div>' + checkList(p, q.write, q.src ? passageText(q.src) : '')) + '<details class="sol"><summary>👀 ' + T('모범 글 보기', 'Show the model') + '</summary>' + modelView(q.model) + '</details></section>';
        const ok = p === q.answer; return '<details class="card ' + (ok ? 'good' : 'bad') + '"' + (ok ? '' : ' open') + '><summary>' + (ok ? '⭕ ' : '❌ ') + (i + 1) + '. ' + en(q.q) + '</summary>' + (ok ? '' : '<p>' + T('내 답', 'Your answer') + ': ' + (p === null ? '—' : en(q.choices[p])) + '</p>') + '<p>' + T('정답', 'Answer') + ': <mark>' + en(q.choices[q.answer]) + '</mark></p><p class="muted">' + fmt(q.explain) + '</p></details>'; }).join('');
    on('again', () => start(s.again(), { title: s.title, back: s.back, again: s.again, minutes: s.minutes, unitId: s.unitId, exam: s.exam, osslt: s.osslt }));
  }

  /* ---------- 글쓰기 훈련 / writing trainer ---------- */
  const passageText = pid => MS.passages[pid].paras.map(p => p.s.join(' ')).join('\n');
  const log = (id, frame, text) => { const d = me(); d.essays.unshift({ date: today(), id, frame, words: MS.count(text) }); d.essays = d.essays.slice(0, 200); work(10); };
  const promptsOf = f => MS.prompts.filter(p => p.frame === f).concat(MS.units.filter(u => u.task.frame === f).map(u => ({ id: 'u-' + u.id, frame: f, q: u.task.q, model: u.model, pid: u.id, unit: u })), f === 'response' ? [{ id: 'os-r', frame: f, q: MS.osslt.response.q, model: MS.osslt.response.model, pid: 'os-news' }] : []);
  let task = null;
  /* pid 가 있으면 지문과 읽어 주기도 함께 */
  function writeCard(p) {
    const f = MS.frames[p.frame], d = me().drafts[p.id] || (me().drafts[p.id] = { steps: {}, text: '' }); task = p;
    setTimeout(bindWrite, 0);
    return (p.pid ? '<details class="card"' + (p.unit || p.id === 'os-r' ? ' open' : '') + '><summary>📖 ' + T('지문 다시 보기·듣기', 'Passage and audio') + '</summary>' + readerView(p.pid) + '</details>' : '') +
      '<section class="card q"><span class="tag">' + f.icon + ' ' + fmt(f.name) + ' · ' + f.min + '–' + f.max + T('단어', ' words') + '</span>' + (p.src ? '<blockquote lang="en">' + esc(p.src) + ' <button data-say="' + esc(p.src) + '" aria-label="' + T('듣기', 'Listen') + '">🔊</button></blockquote>' : '') + '<p>' + fmt(p.q) + '</p>' + (db.lang === 'ko' ? '<p class="muted small" lang="en">' + esc(p.q.en) + '</p>' : '') + '<div class="actions"><select id="limit" aria-label="' + T('제한 시간', 'Time limit') + '"><option value="0">⏱ ' + T('시간 제한 없음', 'No time limit') + '</option>' + [10, 15, 30, 45].map(m => '<option value="' + m + '">' + m + T('분', ' min') + '</option>').join('') + '</select><b id="clock"></b></div></section>' +
      '<section class="card"><h4>1️⃣ ' + T('뼈대 채우기', 'Fill in the frame') + '</h4><p class="muted">' + fmt(f.why) + '</p>' + f.steps.map((s, i) => '<div class="step"><label for="st-' + s.k + '"><b>' + fmt(s.name) + '</b> <small class="muted">' + fmt(s.hint) + '</small></label><div class="starters" lang="en">' + s.starters.map(x => '<button data-start="' + s.k + '" data-text="' + esc(x) + '">' + esc(x.trim()) + '…</button>').join('') + '</div><textarea id="st-' + s.k + '" data-step="' + s.k + '" rows="' + (i ? 3 : 2) + '" lang="en">' + esc(d.steps[s.k] || '') + '</textarea></div>').join('') + '<button class="primary wide" id="join">⬇️ ' + T('하나의 글로 합치기', 'Join into one text') + '</button></section>' +
      '<section class="card"><h4>2️⃣ ' + T('글 다듬기', 'Revise') + '</h4><textarea id="full" rows="' + (f.paras > 1 ? 16 : 9) + '" lang="en" placeholder="' + T('여기에 바로 써도 돼요.', 'You can also write here directly.') + '">' + esc(d.text) + '</textarea><p class="muted" id="wc"></p><div class="actions"><button class="primary grow" id="check">🔧 ' + T('자동 점검', 'Check my writing') + '</button><button id="hear">🔊 ' + T('내 글 들어 보기', 'Hear my writing') + '</button></div><div id="report"></div></section>' +
      '<section class="card"><h4>3️⃣ ' + T('스스로 채점하기', 'Self-assessment') + '</h4>' + f.self.map((c, i) => '<label class="self"><input type="checkbox" data-self="' + i + '"> ' + fmt(c) + '</label>').join('') + '<button class="primary wide" id="done">🏁 ' + T('완성하고 모범 글 보기', 'Finish and see the model') + '</button><div id="model"></div></section>';
  }
  function bindWrite() {
    const p = task, full = $('full'); if (!p || !full) return;
    const f = MS.frames[p.frame], d = me().drafts[p.id] || (me().drafts[p.id] = { steps: {}, text: '' });
    const count = () => { $('wc').textContent = MS.count(full.value) + ' / ' + f.min + '–' + f.max + T('단어', ' words'); };
    count(); bindReader(); bindWords();
    full.oninput = () => { d.text = full.value; count(); save(); };
    app.querySelectorAll('[data-step]').forEach(t => { t.oninput = () => { d.steps[t.dataset.step] = t.value; save(); }; });
    click('[data-start]', b => { const t = $('st-' + b.dataset.start), v = t.value; t.value = v + (v && !/\s$/.test(v) ? ' ' : '') + b.dataset.text; t.focus(); t.oninput(); });
    on('join', () => {
      const text = f.steps.map((s, i) => { const v = (d.steps[s.k] || '').trim(); return v && v + (f.sep[i] ? '\n\n' : ' '); }).join('').trim();
      if (!text) { $('st-' + f.steps[0].k).focus(); return; }
      if (full.value.trim() && full.value.trim() !== text && !confirm(T('아래에 쓴 글을 새로 합친 글로 바꿀까요?', 'Replace the text below with the joined version?'))) return;
      full.value = text; full.oninput(); full.scrollIntoView({ block: 'center' });
    });
    on('check', () => { $('report').innerHTML = full.value.trim() ? checkList(full.value, p.frame, p.pid ? passageText(p.pid) : '') + '<p class="muted small">' + T('규칙으로 찾은 고칠 곳이에요. 점수가 아니며, 내용의 깊이는 선생님이나 부모님과 함께 보세요.', 'These are rule-based checks, not a grade. Ask a teacher or parent about your ideas.') + '</p>' : '<p>' + T('먼저 글을 써 주세요.', 'Write something first.') + '</p>'; });
    /* 학생이 쓴 글은 인터넷 음성으로 보내지 않고 기기 안의 음성으로만 읽음 */
    on('hear', () => { hush(); if (!full.value.trim()) return; TTS.speak(TTS.partsOf(MS.passage('essay', '', full.value.split(/\n+/).filter(x => x.trim()))), 0, { fail: () => { $('report').innerHTML = '<p>' + T('이 기기에 저장된 영어 음성이 없어 내 글은 읽을 수 없어요.', 'This device has no built-in English voice for your own writing.') + '</p>'; } }, { local: true }); });
    on('done', () => {
      const n = MS.count(full.value), ticks = app.querySelectorAll('[data-self]:checked').length;
      if (n < f.min / 2) { $('model').innerHTML = '<p>✏️ ' + T('모범 글은 직접 쓴 뒤에 볼 수 있어요. 적어도 ' + Math.ceil(f.min / 2) + '단어를 써 보세요.', 'Write first, then compare. Aim for at least ' + Math.ceil(f.min / 2) + ' words.') + '</p>'; return; }
      if (d.done !== full.value) { d.done = full.value; log(p.id, p.frame, full.value); if (p.id.startsWith('u-')) mark(p.id.slice(2), 'w', 1); save(); confetti(); }
      stop(); $('clock').textContent = '';
      $('model').innerHTML = '<p><b>' + T('스스로 점검 ', 'Self-check ') + ticks + '/' + f.self.length + '</b></p><h4>📘 ' + T('모범 글', 'Model') + '</h4><p class="muted">' + T('정답이 아니라 하나의 예예요. 내 글과 다른 점을 한 가지 찾아보세요.', 'This is one example, not the only answer. Find one difference from yours.') + '</p>' + modelView(p.model) + '<button id="hearm">🔊 ' + T('모범 글 듣기', 'Listen to the model') + '</button>';
      on('hearm', () => { hush(); TTS.speak(TTS.partsOf(MS.passage('essay', '', p.model)), 0, {}); });
    });
    $('limit').onchange = e => { const m = +e.target.value; if (!m) { stop(); $('clock').textContent = ''; } else clock(Date.now() + m * 60000, () => { const c = $('clock'); if (c) c.textContent = '⏰ ' + T('시간이 끝났어요', 'Time is up'); }); };
  }
  function write(fid, pid) {
    const f = MS.frames[fid];
    if (!f) { app.innerHTML = hero('think', T('뼈대를 채우면 글이 돼요. 어떤 글을 써 볼까?', 'Fill the frame and it becomes a text. What will you write?')) + '<div class="units">' + Object.entries(MS.frames).map(([k, x]) => '<a class="unit" href="#/write/' + k + '">' + emoji(x.icon) + '<strong>' + fmt(x.name) + '</strong><small>' + promptsOf(k).length + T('개 과제', ' tasks') + '</small></a>').join('') + '</div>'; return; }
    const list = promptsOf(fid), p = list.find(x => x.id === pid);
    if (!p) { app.innerHTML = '<a href="#/write" class="back">← ' + T('글쓰기 훈련', 'Writing') + '</a><div class="unithead">' + emoji(f.icon) + '<div><h2>' + fmt(f.name) + '</h2></div></div><p>' + fmt(f.why) + '</p>' + list.map(x => { const d = me().drafts[x.id]; return '<a class="card pick" href="#/write/' + fid + '/' + x.id + '">' + (d && d.done ? '✅ ' : d && (d.text || Object.values(d.steps).some(Boolean)) ? '✏️ ' : '') + fmt(x.q) + (x.unit ? '<br><small class="muted">G' + x.unit.g + ' · ' + esc(MS.passages[x.pid].title) + '</small>' : '') + '</a>'; }).join(''); return; }
    app.innerHTML = '<a href="#/write/' + fid + '" class="back">← ' + fmt(f.name) + '</a>' + writeCard(p);
  }

  /* ---------- 실전 시험 / exams ---------- */
  function mock() {
    const O = MS.osslt, best = k => me().exams[k] === undefined ? '' : ' · ' + T('최고 ', 'Best ') + me().exams[k];
    const A1 = () => [...O.news.qs, ...O.info.qs].map(deal).concat({ id: 'os-r', write: 'response', q: O.response.q, model: O.response.model, pid: 'os-news', src: 'os-news' }, O.writingA.qs.map(deal));
    const B1 = () => [...O.dialogue.qs, ...O.narrative.qs, ...O.writingB.qs].map(deal).concat({ id: 'os-e', write: 'opinion', q: O.essay.q, model: O.essay.model });
    const exam = () => MS.units.filter(u => u.g === grade).flatMap(u => { const s = MS.shuffle(MS.sets(u).filter(x => x.lv !== 'high'))[0]; return s.qs.filter(q => q.pid).concat(u.qs.filter(q => !q.pid)).map(deal); });
    app.innerHTML = hero('think', T('실전처럼! 시간을 재고 제출 후 채점해요.', 'Just like the real thing: timed and graded on submit.')) +
      '<section class="card"><h4>🎯 ' + T('OSSLT 실전 연습 (10학년)', 'OSSLT practice test (Grade 10)') + '</h4><p>' + T('실제 시험은 읽기 23문항, 쓰기 12문항, 뉴스 기사에 대한 100단어 답 1개, 최대 500단어 의견 에세이 1개예요. 이 연습도 문항 수와 시간이 같아요. 실제 시험에는 끌어 놓기 같은 문항과 채점하지 않는 시험용 문항도 있어요.', 'The real test has 23 reading items, 12 writing items, one 100-word response to a news report and one opinion essay of up to 500 words. This practice uses the same counts and timing. The real test also has formats such as drag-and-drop, and unscored trial items.') + '</p><div class="sets"><button data-os="A"><b>Session A</b><small>65' + T('분', ' min') + best('os-A') + '</small></button><button data-os="B"><b>Session B</b><small>75' + T('분', ' min') + best('os-B') + '</small></button></div></section>' +
      '<section class="card"><h4>🧩 ' + T('OSSLT 부분 연습', 'OSSLT skill practice') + '</h4><div class="sets">' + parts.map(p => '<button data-part="' + p.id + '"><b>' + p.icon + ' ' + fmt(p.title) + '</b><small>' + p.qs.length + T('문항', ' items') + '</small></button>').join('') + '</div><div class="actions">' + ['news', 'response', 'opinion', 'summary'].map(k => '<a class="btn" href="#/write/' + k + '">' + MS.frames[k].icon + ' ' + fmt(MS.frames[k].name) + '</a>').join('') + '</div></section>' +
      '<section class="card"><h4>📝 ' + T('학년 종합 시험', 'Grade exam') + '</h4>' + gradeTabs() + '<button class="primary wide" id="gx">' + course(grade) + ' · ' + T('단원마다 지문 하나씩 무작위 · 40분', 'one random passage per unit · 40 min') + best('g' + grade) + '</button></section><p class="muted small"><a href="https://www.eqao.com/the-assessments/osslt/" target="_blank" rel="noopener noreferrer">' + T('EQAO 공식 연습 시험과 안내', 'Official EQAO practice test and guide') + '</a></p>';
    onGrade(mock);
    click('[data-os]', b => { const s = b.dataset.os, get = s === 'A' ? A1 : B1; start(get(), { title: MS.L('OSSLT 세션 ' + s, 'OSSLT Session ' + s), back: '#/mock', again: get, minutes: s === 'A' ? 65 : 75, exam: 'os-' + s, osslt: true }); });
    click('[data-part]', b => { const p = place(b.dataset.part), get = () => p.qs.map(deal); start(get(), { title: p.title, back: '#/mock', again: get }); });
    on('gx', () => { const g = grade; start(exam(), { title: MS.L(course(g) + ' 종합 시험', course(g) + ' exam'), back: '#/mock', again: exam, minutes: 40, exam: 'g' + g }); });
  }

  /* ---------- 카드 / flashcards ---------- */
  let deck = 'terms', queue = [], flip = false;
  const deckOf = k => k === 'terms' ? MS.terms.map(t => ({ key: 't:' + t.w, w: t.w, ko: t.ko, d: t.d, ex: t.ex })) : [...new Map(MS.units.filter(u => u.g === +k).flatMap(u => MS.sets(u)).flatMap(s => s.words).map(w => ['w:' + w.w, { key: 'w:' + w.w, w: w.w, ko: w.ko, d: MS.L(w.en, w.en) }])).values()];
  const deal2 = () => { const k = me().known; queue = MS.shuffle(deckOf(deck).filter(c => !k[c.key])); flip = false; };
  function cards(fresh) {
    if (fresh !== false) deal2();
    const all = deckOf(deck), known = all.filter(c => me().known[c.key]).length, c = queue[0];
    app.innerHTML = '<div class="tabs grades"><button data-deck="terms" class="' + (deck === 'terms' ? 'on' : '') + '">🎭 ' + T('문학 용어', 'Literary terms') + '</button>' + GRADES.map(g => '<button data-deck="' + g + '" class="' + (deck === String(g) ? 'on' : '') + '">G' + g + '</button>').join('') + '</div><p class="muted center">' + T('외운 카드 ', 'Known ') + known + ' / ' + all.length + '</p><span class="bar"><i style="width:' + Math.round(100 * known / all.length) + '%"></i></span>' +
      (c ? '<button class="card flash" id="flip"><strong lang="en">' + esc(c.w) + '</strong>' + (flip ? '<b>' + esc(c.ko) + '</b><p>' + fmt(c.d) + '</p>' + (db.lang === 'ko' && c.d.en !== c.d.ko ? '<p class="muted small" lang="en">' + esc(c.d.en) + '</p>' : '') + (c.ex ? '<p class="ex" lang="en">' + esc(c.ex) + '</p>' : '') : '<span class="muted">' + T('뜻을 떠올린 뒤 눌러 보세요', 'Recall the meaning, then tap') + '</span>') + '</button><div class="actions mid"><button data-say="' + esc(c.w + (flip && c.ex ? '. ' + c.ex : '')) + '">🔊 ' + T('듣기', 'Listen') + '</button>' + (flip ? '<button class="warn" id="later">🔁 ' + T('다시 볼래요', 'Again') + '</button><button class="primary" id="know">✅ ' + T('알아요', 'I know it') + '</button>' : '') + '</div>' : '<section class="card center">' + A.owl('cheer') + '<h4>' + T('이 카드를 모두 외웠어요!', 'You know every card!') + '</h4><button id="redo">' + T('처음부터 다시', 'Start over') + '</button></section>');
    click('[data-deck]', b => { deck = b.dataset.deck; cards(); }); bindWords();
    on('flip', () => { flip = !flip; cards(false); });
    on('later', () => { queue.push(queue.shift()); flip = false; cards(false); });
    on('know', () => { me().known[c.key] = 1; work(1); queue.shift(); flip = false; cards(false); });
    on('redo', () => { all.forEach(x => delete me().known[x.key]); save(); cards(); });
  }

  function wrong() {
    const w = me().wrong.map(id => MS.items[id]).filter(Boolean);
    app.innerHTML = hero(w.length ? 'think' : 'cheer', w.length ? T('틀린 문제 ' + w.length + '개! 다시 맞히면 사라져요.', w.length + ' to review. Get one right to clear it.') : T('틀린 문제가 없어요. 최고!', 'Nothing to review. Amazing!'), w.length ? '<div class="actions"><button class="primary" id="retry">🔁 ' + T('다시 풀기', 'Practise') + '</button></div>' : '') + w.map(q => '<section class="card row">' + emoji(place(q.unit).icon, true) + '<div><small>' + fmt(place(q.unit).title) + ' · ' + T(...LEVELS[q.level]) + '</small><p>' + en(q.q) + '</p></div></section>').join('');
    const get = () => { const l = me().wrong.map(id => MS.items[id]).filter(Boolean).slice(0, 10); return (l.length ? l : w.slice(0, 10)).map(deal); };
    on('retry', () => start(get(), { title: MS.L('오답 복습', 'Review'), back: '#/wrong', again: get }));
  }

  function progress() {
    const d = me(), week = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return { n: d.days[dayKey(x)] || 0, l: (x.getMonth() + 1) + '/' + x.getDate() }; }), max = Math.max(20, ...week.map(w => w.n)), t = totals();
    const badges = [['🌱', T('첫 문제', 'First question'), t.n >= 1], ['✏️', T('정답 50개', '50 correct'), t.r >= 50], ['🎧', T('지문 5개 듣기', '5 passages heard'), Object.values(d.unit).filter(u => u.l).length >= 5], ['🔥', T('7일 연속', '7-day streak'), streak() >= 7], ['✍️', T('첫 글', 'First text'), d.essays.length >= 1], ['📚', T('글 10편', '10 texts'), d.essays.length >= 10], ['🃏', T('카드 30장', '30 cards'), Object.keys(d.known).length >= 30], ['📝', T('첫 실전 시험', 'First exam'), d.tests.length >= 1]];
    const sum = LEVELS.map((_, l) => Object.entries(d.stats).filter(([k]) => k.endsWith(':' + l)).reduce((a, [, s]) => [a[0] + s.right, a[1] + s.total], [0, 0]));
    app.innerHTML = '<section class="card center"><div class="avatars">' + A.AVATARS.map(([, k, e], i) => '<button data-ava="' + i + '" aria-label="' + T(k, e) + '" class="' + (ava(db.cur) === i ? 'on' : '') + '">' + A.avatar(i) + '</button>').join('') + '</div><p><input id="name" maxlength="30" aria-label="' + T('이름', 'Name') + '" value="' + esc(db.users[db.cur].name) + '"> <button id="rename">' + T('저장', 'Save') + '</button></p></section>' +
      '<section class="card"><h4>📊 ' + T('최근 7일', 'Last 7 days') + '</h4><div class="week">' + week.map(w => '<div><b>' + w.n + '</b><i style="height:' + Math.round(90 * w.n / max) + 'px"></i><small>' + w.l + '</small></div>').join('') + '</div></section><section class="card"><h4>🎯 ' + T('읽기 힘', 'Skills') + '</h4>' + LEVELS.map((l, i) => { const v = sum[i][1] ? Math.round(100 * sum[i][0] / sum[i][1]) : 0; return '<div class="meter"><small>' + T(...l) + '</small><span class="bar"><i style="width:' + v + '%"></i></span><small>' + (sum[i][1] ? v + '%' : '—') + '</small></div>'; }).join('') + '</section>' +
      '<section class="card"><h4>🏅 ' + T('배지', 'Badges') + '</h4><div class="badges">' + badges.map(([i, n, ok]) => '<div class="' + (ok ? 'on' : '') + '"><span>' + i + '</span>' + n + '</div>').join('') + '</div></section><section class="card"><h4>✍️ ' + T('쓴 글', 'Writing history') + '</h4>' + (d.essays.length ? '<ul>' + d.essays.slice(0, 20).map(e => '<li>' + e.date + ' · ' + fmt(MS.frames[e.frame].name) + ' · ' + e.words + T('단어', ' words') + '</li>').join('') + '</ul>' : '<p>' + T('아직 쓴 글이 없어요.', 'Nothing yet.') + '</p>') + '</section><section class="card"><h4>📝 ' + T('시험 기록', 'Exam history') + '</h4>' + (d.tests.length ? '<ul>' + d.tests.slice(0, 20).map(x => '<li>' + x.date + ' · ' + fmt(x.name) + ' · ' + x.right + '/' + x.total + '</li>').join('') + '</ul>' : '<p>' + T('기록이 없습니다.', 'No exams yet.') + '</p>') + '</section><p><button id="reset">' + T('이 학생의 기록 지우기', 'Reset this student’s data') + '</button></p>';
    click('[data-ava]', b => { db.users[db.cur].avatar = +b.dataset.ava; save(); route(); });
    on('rename', () => { const v = $('name').value.trim(); if (v) { db.users[db.cur].name = v; save(); route(); } });
    on('reset', () => { if (confirm(T('기록과 쓴 글이 모두 지워집니다. 정말 지울까요?', 'This deletes all records and writing. Continue?'))) { db.users[db.cur].data = fresh(); save(); route(); } });
  }

  function route() {
    header(); reset(); stop(); app.classList.remove('roomy');
    const [, page, a, b] = (location.hash || '#/').split('/');
    if (page !== 'play') session = null;
    ({ unit: () => unitView(a), write: () => write(a, b), mock, cards, wrong, progress, play }[page] || home)();
    window.scrollTo(0, 0);
  }
  $('lang').onclick = () => { db.lang = db.lang === 'ko' ? 'en' : 'ko'; save(); header(); if (session) play(); else route(); };
  grade = db.users[db.cur].grade || 7;
  $('user').onchange = e => { db.cur = +e.target.value; grade = db.users[db.cur].grade || 7; save(); session = null; go('#/'); };
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => TTS.stop());
  window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const s = JSON.parse(e.newValue); if (s && s.users) db = Object.assign(s, { cur: db.cur, lang: db.lang }); } catch (x) { /* ignore */ } });
  /* 음성 목록은 늦게 도착하므로 그때 다시 채움 */
  if (TTS.ok && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { const s = app.querySelector('[data-rd=voice]'); if (s) { s.innerHTML = voiceOptions(); app.querySelector('[data-rd=tip]').textContent = voiceTip(); } });
  route();
})();
