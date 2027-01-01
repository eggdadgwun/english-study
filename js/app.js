(function () {
  'use strict';
  const MS = window.MS, A = MS.art, TTS = MS.tts, app = document.getElementById('app');
  const KEY = 'englishstudy.v1', $ = id => document.getElementById(id);
  const LEVELS = [['사실 찾기', 'Explicit facts'], ['추론', 'Inference'], ['연결·표현', 'Connections and craft'], ['문장·문법', 'Sentences and grammar']];
  const TIPS = [['글에 그대로 나와 있어요. 질문의 단어를 지문에서 찾아보세요.', 'It is stated in the text. Find the question’s key word in the passage.'], ['글에 단서가 있어요. “어느 문장을 보고 알았지?”에 답해 보세요.', 'Use clues. Ask: which sentence tells me?'], ['작가가 왜 이렇게 썼는지, 글 전체와 어떻게 이어지는지 생각해 보세요.', 'Ask why the writer made this choice and how it fits the whole text.'], ['소리 내어 읽어 보면 어색한 곳이 들려요.', 'Read it aloud and listen for what sounds wrong.']];
  const COURSES = { 7: ['Grade 7 Language', '2023 교육과정', '2023 curriculum'], 8: ['Grade 8 Language', '2023 교육과정', '2023 curriculum'], 9: ['ENL1W', '9학년 영어 (통합)', 'Grade 9 English, De-streamed'], 10: ['ENG2D', '10학년 영어 + OSSLT', 'Grade 10 English, Academic + OSSLT'], 11: ['NBE3U', '11학년 영어: First Nations, Métis, Inuit의 목소리', 'Grade 11: Understanding Contemporary First Nations, Métis, and Inuit Voices'], 12: ['ENG4U', '12학년 영어', 'Grade 12 English, University'] };
  const GRADES = [7, 8, 9, 10, 11, 12];

  /* ---------- 저장 / storage ---------- */
  const fresh = () => ({ stats: {}, wrong: [], tests: [], days: {}, unit: {}, exams: {}, drafts: {}, essays: [], known: {}, games: {} });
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
  const emoji = (icon, small) => '<span class="emo' + (small ? ' small' : '') + '" aria-hidden="true">' + A.pic(icon) + '</span>';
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
  const voiceOptions = () => { const cur = TTS.pick(); return TTS.voices().map(v => '<option value="' + esc(v.name) + '"' + (v === cur ? ' selected' : '') + '>' + (TTS.natural(v) ? '★ ' : '') + esc(v.name.replace(/^Microsoft |\s*-\s*English.*$| Online/g, '')) + ' (' + esc(v.lang.slice(3)) + ')</option>').join(''); };
  const voiceTip = () => { const v = TTS.pick(); return !TTS.ok || !v ? T('이 브라우저에는 영어 음성이 없어요. Edge나 Chrome으로 열어 보세요.', 'This browser has no English voice. Try Edge or Chrome.') : TTS.natural(v) ? '' : T('지금은 기본 음성이에요. Microsoft Edge로 열면 훨씬 자연스러운 음성(★ Natural)을 쓸 수 있어요.', 'This is a basic voice. Open the app in Microsoft Edge for much more natural voices (★ Natural).'); };
  function readerView(pid) {
    const p = MS.passages[pid]; if (rd.pid !== pid) { reset(); rd.pid = pid; }
    let n = 0;
    const paras = p.paras.map(x => '<p>' + (x.name ? '<b>' + esc(x.name) + ':</b> ' : '') + x.s.map(s => '<span class="sent" data-s="' + (n++) + '">' + esc(s) + '</span>').join(' ') + '</p>').join('');
    return '<section class="card reader ' + p.kind + (rd.hide ? ' veil' : '') + '"><h3 lang="en">' + esc(p.title) + '</h3><small class="muted">' + p.words + T('단어 · 문장을 누르면 거기서부터 읽어요', ' words · tap a sentence to start there') + '</small>' +
      '<div class="player"><button class="primary" data-rd="play">' + A.ic('sound') + ' ' + T('읽어 주기', 'Listen') + '</button><button data-rd="prev" aria-label="' + T('앞 문장', 'Previous sentence') + '">' + A.ic('prev') + '</button><button data-rd="again" aria-label="' + T('이 문장 다시', 'Repeat sentence') + '">' + A.ic('redo') + '</button><button data-rd="next" aria-label="' + T('다음 문장', 'Next sentence') + '">' + A.ic('next') + '</button><button data-rd="hide">' + (rd.hide ? A.ic('eye') + ' ' + T('글 보기', 'Show text') : A.ic('hide') + ' ' + T('글 가리고 듣기', 'Listening only')) + '</button>' +
      '<select data-rd="rate" aria-label="' + T('속도', 'Speed') + '">' + [[0.7, T('아주 천천히', 'Very slow')], [0.82, T('천천히', 'Slow')], [0.95, T('보통', 'Normal')], [1.1, T('빠르게', 'Fast')]].map(([v, t]) => '<option value="' + v + '"' + (TTS.pref.rate === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select><select data-rd="voice" aria-label="' + T('음성', 'Voice') + '">' + voiceOptions() + '</select></div>' +
      '<p class="muted small" data-rd="tip">' + voiceTip() + '</p><div class="text" lang="en">' + paras + '</div></section>';
  }
  function bindReader() {
    const box = app.querySelector('.reader'); if (!box) return;
    const list = TTS.partsOf(MS.passages[rd.pid]), get = k => box.querySelector('[data-rd=' + k + ']');
    const live = () => app.querySelector('.reader');
    const paint = () => { const b = live(); if (!b) return; b.querySelectorAll('.sent').forEach(s => s.classList.toggle('now', rd.playing && +s.dataset.s === rd.i)); b.querySelector('[data-rd=play]').innerHTML = rd.playing ? A.ic('pause') + ' ' + T('멈춤', 'Pause') : A.ic('sound') + ' ' + (rd.i ? T('이어서 듣기', 'Continue') : T('읽어 주기', 'Listen')); };
    const from = i => {
      rd.i = Math.max(0, Math.min(list.length - 1, i)); rd.playing = true; paint();
      TTS.speak(list, rd.i, { at: k => { rd.i = k; paint(); }, end: () => { if (unit(rd.pid.split('.')[0])) mark(rd.pid, 'l', 1); rd.i = 0; rd.playing = false; paint(); }, fail: () => { rd.playing = false; paint(); const b = live(); if (b) b.querySelector('[data-rd=tip]').textContent = T('소리를 낼 수 없어요. 다른 음성을 고르거나 Edge로 열어 보세요.', 'No sound available. Choose another voice or open the app in Edge.'); } });
    };
    get('play').onclick = () => { if (rd.playing) { hush(); paint(); } else from(rd.i); };
    get('prev').onclick = () => from(rd.i - 1); get('next').onclick = () => from(rd.i + 1); get('again').onclick = () => from(rd.i);
    get('hide').onclick = () => { rd.hide = !rd.hide; box.classList.toggle('veil', rd.hide); get('hide').innerHTML = rd.hide ? A.ic('eye') + ' ' + T('글 보기', 'Show text') : A.ic('hide') + ' ' + T('글 가리고 듣기', 'Listening only'); };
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
  const clock = (end, done) => { stop(); const tick = () => { const left = Math.max(0, Math.round((end - Date.now()) / 1000)), el = $('clock'); if (el) el.innerHTML = A.ic('clock') + ' ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (!left) { stop(); done(); } }; timer = setInterval(tick, 500); tick(); };
  function header() {
    document.documentElement.lang = db.lang;
    $('brand').innerHTML = '<img class="logo" src="img/logo.svg" alt=""><span>OntaLab <small>' + T('영어', 'English') + '</small></span>';
    const at = '#/' + ((location.hash || '#/').split('/')[1] || '');
    $('nav').innerHTML = [['#/', 'home', T('홈', 'Home')], ['#/write', 'write', T('글쓰기', 'Write')], ['#/mock', 'test', T('실전 시험', 'Exam')], ['#/cards', 'cards', T('카드', 'Cards')], ['#/wrong', 'again', T('오답노트', 'Review')], ['#/progress', 'cup', T('내 기록', 'My page')]].map(([h, i, n]) => '<a href="' + h + '"' + (at === h ? ' class="on"' : '') + '>' + A.nav(i) + n + '</a>').join('');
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
  const hero = (mood, text, more) => '<section class="hero">' + A.raccoon(mood) + '<div><div class="bubble">' + text + '</div>' + (more || '') + '</div></section>';

  function home() {
    const n = me().days[today()] || 0, x = xp();
    app.innerHTML = '<section class="hero">' + A.raccoon(n >= 20 ? 'cheer' : 'happy') + '<div><div class="bubble">' + (n >= 20 ? T('오늘 목표 달성! 정말 멋져요!', 'Goal reached today!') + ' ' + A.pic('spark') : n ? T((20 - n) + '점만 더 하면 오늘 목표예요. 글쓰기 한 편은 10점!', (20 - n) + ' points to today’s goal. One piece of writing is worth 10!') : T('안녕! 오늘은 어떤 글을 만나 볼까?', 'Hi! What shall we read today?')) + '</div><div class="chips"><span>' + A.pic('star') + ' Lv.' + (Math.floor(x / 200) + 1) + '</span><span>' + A.pic('spark') + ' ' + x + ' XP</span><span>' + A.pic('flame') + ' ' + streak() + T('일', ' days') + '</span></div></div><div class="ring" style="--p:' + Math.min(100, n * 5) + '"><span>' + n + '<small>/20</small></span></div></section>' + gradeTabs() +
      '<h3 class="ribbon">' + course(grade) + '</h3><p class="muted small">' + esc(cname(grade)) + '</p><div class="units">' + MS.units.filter(u => u.g === grade).map((u, i) => '<a class="unit" href="#/unit/' + u.id + '"><em>0' + (i + 1) + '</em>' + emoji(u.icon) + '<strong>' + fmt(u.title) + '</strong>' + (db.lang === 'ko' ? '<small>' + esc(u.title.en) + '</small>' : '') + '<span class="stars">' + stars(u.id) + '</span><small>' + A.ic('book') + ' ' + T('지문 ', 'Passages ') + solved(u.id) + '/' + MS.sets(u).length + '</small><span class="bar"><i style="width:' + Math.round(100 * solved(u.id) / MS.sets(u).length) + '%"></i></span></a>').join('') + '</div>' +
      (grade === 10 ? '<a class="card banner" href="#/mock"><b>' + A.ic('target') + ' ' + T('OSSLT 실전 모듈', 'OSSLT practice') + '</b><br>' + T('실제와 같은 문항 수와 시간으로 연습해요 →', 'Practise with the real question count and timing →') + '</a>' : '') + (grade === 12 ? '<a class="card banner" href="#/write/apply"><b>' + A.ic('cap') + ' ' + T('대학 지원 짧은 글', 'University application writing') + '</b><br>' + T('같은 글틀로 지원서 글을 연습해요 →', 'Use the same frames for applications →') + '</a>' : '') +
      (grade === 11 ? '<p class="muted small">' + T('11학년 필수 영어로 NBE3U와 ENG3U 중 무엇을 듣는지는 학교 과목 안내에서 확인하세요. 수업에서는 First Nations, Métis, Inuit 작가의 작품을 직접 읽습니다.', 'Check your school’s course calendar to see whether NBE3U or ENG3U is your Grade 11 English credit. In class, you will read works by First Nations, Métis and Inuit authors.') + '</p>' : '');
    onGrade(home); resumeBox('#/mock');
  }

  /* ---------- 단원 / unit ---------- */
  let tab = 'concept', lastUnit = '', at = 0;
  const KINDS = { info: ['정보 글', 'Information'], story: ['이야기', 'Story'], news: ['뉴스', 'News report'], poem: ['시·희곡', 'Poetry and drama'], dialogue: ['대화', 'Dialogue'], letter: ['편지', 'Letter'], essay: ['에세이', 'Essay'], narrative: ['실화 형식', 'Personal narrative'] };
  /* 페이지 목차: 넓은 화면은 오른쪽에 늘 보이고, 좁은 화면은 ' + A.ic('list') + ' 단추로 엶. 지금 보는 탭만 펼침 */
  const tabsOf = () => [['concept', A.ic('bulb'), T('개념', 'Concepts')], ['map', A.ic('mind'), T('요약', 'Summary')], ['read', A.ic('phones'), T('지문', 'Passage')], ['quiz', A.ic('target'), T('문제', 'Questions')], ['write', A.ic('write'), T('글쓰기', 'Writing')], ['test', A.ic('test'), T('단원평가', 'Unit test')]];
  const tocOf = (sets, levels, lv) => {
    const list = tab !== 'read' && tab !== 'quiz' ? '' : levels.map(l => '<button class="t2' + (l[0] === lv ? ' now' : '') + '" data-lv="' + l[0] + '"><span>' + T(l[1], l[2]) + '</span><small>' + sets.filter(s => (s.lv || '') === l[0]).length + '</small></button>' + (l[0] !== lv ? '' : '<div class="tin">' + sets.map((s, i) => ((s.lv || '') !== lv ? '' : '<button class="t3' + (i === at ? ' now' : '') + '" data-at="' + i + '"' + (i === at ? ' aria-current="true"' : '') + '>' + (i + 1) + '. ' + en(s.passage.title.replace(/ \(.*\)$/, '')) + ((me().unit[s.id] || {}).best >= 75 ? ' ' + A.pic('star') : '') + '</button>')).join('') + '</div>')).join('');
    return '<aside class="toc"><button class="tocbtn" aria-expanded="false">' + A.ic('list') + ' ' + T('목차', 'Index') + '</button><nav class="tocbox" aria-label="' + T('페이지 목차', 'Page index') + '"><b class="tt">' + A.ic('list') + ' ' + T('목차', 'Index') + '</b>' +
      tabsOf().map(([k, i, n]) => '<button class="t1' + (k === tab ? ' now' : '') + '" data-tab="' + k + '"' + (k === tab ? ' aria-current="page"' : '') + '>' + i + ' ' + n + '</button>' + (k === tab ? '<div class="tsub">' + list + '<div class="spots"></div></div>' : '')).join('') + '<button class="t1 up" data-top>⬆️ ' + T('맨 위로', 'Back to top') + '</button></nav></aside>';
  };
  let spots = [];
  const spy = () => { let k = -1; spots.forEach(([el], i) => { if (el.getBoundingClientRect().top < 60) k = i; }); if (scrollY > 0 && scrollY + innerHeight > document.documentElement.scrollHeight - 3) k = spots.length - 1; spots.forEach(([, b], i) => b.classList.toggle('now', i === k)); };
  window.addEventListener('scroll', () => { if (spots.length) spy(); }, { passive: true });
  function tocOn() {
    const toc = app.querySelector('.toc'), btn = toc.querySelector('.tocbtn'), box = toc.querySelector('.spots'); spots = [];
    const open = v => { toc.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); };
    btn.onclick = () => open(!toc.classList.contains('open'));
    toc.onclick = e => { if (e.target === toc) open(false); };
    toc.onkeydown = e => { if (e.key === 'Escape') { open(false); btn.focus(); } };
    toc.querySelector('[data-top]').onclick = () => { open(false); window.scrollTo(0, 0); };
    app.querySelectorAll({ concept: '.concept>h4', map: '.mbranch>h4', read: '.reader>h3,.card>h4', write: 'main>details>summary,.card>h4,.step label>b' }[tab] || '.none').forEach(el => {
      const b = document.createElement('button'); b.className = 't3' + (el.closest('.step') ? ' in' : ''); b.innerHTML = tab === 'read' && el.matches('h3') ? A.ic('book') + ' ' + T('지문 읽기', 'Read the passage') : esc(tab === 'concept' ? el.textContent.replace(/^(\d+)/, '$1. ') : el.textContent);
      b.onclick = () => { open(false); el.scrollIntoView({ block: 'start' }); spy(); };
      box.appendChild(b); spots.push([el, b]);
    });
    spy();
  }
  /* 마인드맵: 가운데 단원 제목에서 개념 둘, 문장·문법, 예제로 뻗는 가지. 선은 자리가 정해진 뒤 drawMap 이 그림 */
  const mapView = u => {
    const m = MS.maps[u.id], ex = (k, s) => '<div class="mleaf mex"><small>' + k + '</small>' + s + '</div>';
    const leaves = l => l.map(x => '<div class="mleaf">' + fmt(x.t) + (x.ex ? '<span class="mx" lang="en">' + esc(x.ex) + '</span>' : '') + '</div>').join('');
    const branch = (n, h, body) => '<section class="mbranch b' + n + '"><h4>' + h + '</h4>' + body + '</section>';
    return '<p class="muted">' + T('개념과 예제를 한 장으로 줄인 마인드맵이에요. 가지를 보며 내용을 떠올려 보고, 예제의 답은 생각한 뒤 눌러 보세요.', 'A one-page mind map of the concepts with examples. Use each branch to recall the idea. Think first, then tap to see the answer.') + '</p>' +
      '<div class="mindbox"><div class="mind"><svg class="mlines" aria-hidden="true"></svg><div class="mroot">' + emoji(u.icon) + '<b>' + fmt(u.title) + '</b></div>' +
      branch(1, fmt(u.topics[0].h), leaves(m[1])) + branch(2, fmt(u.topics[1].h), leaves(m[2])) + branch(3, T('문장·문법', 'Sentences and grammar'), leaves(m.G)) +
      branch(4, T('예제로 보기', 'Worked example'), ex(T('읽기', 'Read'), en(m.text)) + ex(T('질문', 'Question'), '<b>' + en(m.ask) + '</b>') + ex(T('생각하는 순서', 'Steps'), '<ol>' + m.steps.map(s => '<li>' + fmt(s) + '</li>').join('') + '</ol>') + '<details class="mleaf mex"><summary>' + T('답 보기', 'Show the answer') + '</summary>' + en(m.answer) + '</details>') +
      '</div></div><button class="primary wide" data-tab="read">' + A.ic('book') + ' ' + T('지문 읽고 듣기', 'Read and listen') + ' →</button>';
  };
  function drawMap() {
    const box = app.querySelector('.mind'); if (!box) return;
    let o; const at = el => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, b: r.bottom - o.top, y: (r.top + r.bottom) / 2 - o.top }; };
    const draw = () => {
      o = box.getBoundingClientRect();
      const root = at(box.querySelector('.mroot')); let out = '';
      box.querySelectorAll('.mbranch').forEach((b, i) => {
        const h = at(b.querySelector('h4')), right = h.l >= root.r, left = h.r <= root.l, line = (d, w) => { out += '<path class="l' + (i + 1) + '" d="' + d + '" stroke-width="' + w + '"/>'; };
        const from = right ? root.r - 6 : root.l + 6, to = right ? h.l : h.r, mid = (from + to) / 2;
        if (right || left) line('M' + from + ' ' + root.y + 'C' + mid + ' ' + root.y + ' ' + mid + ' ' + h.y + ' ' + to + ' ' + h.y, 5);
        else line('M8 ' + (root.b - 20) + 'V' + (h.y - 14) + 'Q8 ' + h.y + ' ' + h.l + ' ' + h.y, 5);
        b.querySelectorAll('.mleaf').forEach(e => { const k = at(e), x = left ? h.r - 12 : h.l + 12, end = left ? k.r : k.l, turn = left ? -10 : 10; line('M' + x + ' ' + h.b + 'V' + (k.y - 10) + 'Q' + x + ' ' + k.y + ' ' + (x + turn) + ' ' + k.y + 'H' + end, 2.5); });
      });
      box.querySelector('.mlines').innerHTML = out;
    };
    draw(); if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }
  function unitView(id) {
    const u = unit(id); if (!u) return home();
    if (lastUnit !== id) { tab = 'concept'; lastUnit = id; at = 0; }
    if (tab !== 'read') hush();
    const sets = MS.sets(u), set = sets[at], mins = at && !set.lv ? 8 : 12, info = me().unit[set.id] || {}, back = '#/unit/' + id;
    const lv = set.lv || '', levels = [['', '기본', 'Basic'], ['mid', '중급', 'Intermediate'], ['high', '고급', 'Advanced'], ['book', '수업 작품', 'Class texts']].filter(l => sets.some(s => (s.lv || '') === l[0]));
    const picker = '<div class="levels">' + levels.map(l => '<button data-lv="' + l[0] + '" class="' + (l[0] === lv ? 'on' : '') + '"' + (l[0] === lv ? ' aria-current="true"' : '') + '>' + T(l[1], l[2]) + ' <small>' + sets.filter(s => (s.lv || '') === l[0]).length + '</small></button>').join('') + '</div><div class="picker">' + sets.map((s, i) => { if ((s.lv || '') !== lv) return ''; const d = me().unit[s.id] || {}; return '<button data-at="' + i + '" class="' + (i === at ? 'on' : '') + '"' + (i === at ? ' aria-current="true"' : '') + '><small>' + T('지문 ', 'Passage ') + (i + 1) + ' · ' + T(...KINDS[s.passage.kind]) + (d.l ? ' ' + A.ic('phones') : '') + (d.best >= 75 ? ' ' + A.pic('star') : '') + '</small><b lang="en">' + esc(s.passage.title.replace(/ \(.*\)$/, '')) + '</b></button>'; }).join('') + '</div>';
    let html = '';
    if (tab === 'concept') html = u.topics.map((t, i) => '<section class="card concept"><h4><span class="num">' + (i + 1) + '</span>' + fmt(t.h) + '</h4>' + t.body.map(b => '<p>' + fmt(b) + '</p>').join('') + t.ex.map(e => '<div class="ex">' + en(e) + '</div>').join('') + '</section>').join('') + '<button class="primary wide" data-tab="read">' + A.ic('book') + ' ' + T('지문 읽고 듣기', 'Read and listen') + ' →</button>';
    if (tab === 'map') html = mapView(u);
    const note = set.about ? '<section class="card"><p class="muted small">' + fmt(set.about) + '</p></section>' : '';
    if (tab === 'read') html = picker + note + readerView(set.id) + '<section class="card"><h4>' + A.ico('letters') + T('이 지문의 단어', 'Words') + '</h4><p class="muted">' + T('뜻을 먼저 떠올린 뒤 눌러 보세요.', 'Recall the meaning, then tap to check.') + '</p>' + wordCards(set.words) + '</section><button class="primary wide" data-tab="quiz">' + A.ic('target') + ' ' + T('문제 풀기', 'Answer questions') + ' →</button>';
    if (tab === 'quiz') html = picker + '<section class="card center">' + A.trophy(info.best >= 90 ? 3 : info.best >= 80 ? 2 : info.best >= 60 ? 1 : 0) + '<h4>' + en(set.passage.title) + ' · ' + T('문제 ' + set.qs.length + '개', set.qs.length + ' questions') + '</h4><p>' + LEVELS.map((l, i) => [T(...l), set.qs.filter(q => q.level === i).length]).filter(x => x[1]).map(x => x.join(' ')).join(' · ') + '</p>' + (info.best !== undefined ? '<p>' + T('최고 점수', 'Best score') + ': <b>' + info.best + '</b></p>' : '') + '<div class="actions mid"><button class="primary" id="practice">' + T('연습 (바로 해설)', 'Practice (instant feedback)') + '</button><button id="test">' + A.ic('clock') + ' ' + T('시험 (' + mins + '분)', 'Test (' + mins + ' min)') + '</button></div></section>' + (at < sets.length - 1 ? '<button class="wide" id="more">' + A.ic('book') + ' ' + T('다음 지문 읽기', 'Read the next passage') + ' →</button>' : '') + '<button class="wide" data-tab="test">' + A.ic('test') + ' ' + T('단원평가 보러 가기', 'Go to the unit test') + ' →</button>';
    if (tab === 'test') {
      const spec = { type: 'unit', g: u.g, id }, top = Math.max(0, ...Array.from({ length: MS.FORMS.unit }, (_, n) => me().exams[paperKey(Object.assign({ n }, spec))] || 0));
      html = '<section class="card center">' + A.trophy(top >= 90 ? 3 : top >= 80 ? 2 : top >= 60 ? 1 : 0) + '<h4>' + T('단원평가', 'Unit test') + '</h4><p>' + T('학교 단원 시험처럼 시간을 재며 풀고, 채점 기준을 보며 스스로 채점해요. 인쇄해서 풀 수도 있어요.', 'Take it like a school unit test: work against the clock, then mark your answers with the guide. You can also print it.') + '</p><p class="muted">' + about(spec) + '</p><div class="sets">' + forms(spec) + '</div></section>' +
        '<section class="card"><h4>' + A.ico('paper') + T('시험지에 나오는 것', 'What is on the test') + '</h4><ul><li><b>Part A</b> · ' + T('문법, 단어, 문학 용어 (객관식)', 'Grammar, vocabulary and literary terms (multiple choice)') + '</li><li><b>Part B</b> · ' + T('지문을 읽고 객관식과 서술형에 답하기', 'Read a passage; answer multiple-choice and written questions') + '</li><li><b>Part C</b> · ' + T('근거를 들어 한 문단 쓰기', 'Write one paragraph with evidence') + '</li></ul></section>';
    }
    if (tab === 'write') html = writeCard({ id: 'u-' + id, frame: u.task.frame, q: u.task.q, model: u.model, pid: id });
    app.innerHTML = '<a href="#/" class="back">← ' + T('단원 목록', 'All units') + '</a><div class="unithead">' + emoji(u.icon) + '<div><small>' + course(u.g) + '</small><h2>' + fmt(u.title) + '</h2>' + (db.lang === 'ko' ? '<p class="muted small">' + esc(u.title.en) + '</p>' : '') + '<span class="stars">' + stars(id) + '</span></div></div><div class="tabs">' + tabsOf().map(([k, i, n]) => '<button data-tab="' + k + '" class="' + (k === tab ? 'on' : '') + '"><i>' + i + '</i> ' + n + '</button>').join('') + '</div>' + html + tocOf(sets, levels, lv);
    tocOn(); drawMap();
    click('[data-tab]', b => { tab = b.dataset.tab; unitView(id); window.scrollTo(0, 0); });
    bindReader(); bindWords();
    /* 목차에서 고르면 지문 목록을 지나 바로 그 지문으로 */
    const jump = b => { const far = b.closest('.toc'); unitView(id); const el = far && app.querySelector('.reader,.card.center'); if (el) el.scrollIntoView({ block: 'start' }); };
    click('[data-lv]', b => { at = sets.findIndex(s => (s.lv || '') === b.dataset.lv); jump(b); });
    click('[data-at]', b => { at = +b.dataset.at; jump(b); });
    on('more', () => { at++; tab = 'read'; unitView(id); window.scrollTo(0, 0); });
    bindForms(back);
    const get = () => set.qs.map(deal);
    on('practice', () => start(get(), { title: u.title, back, again: get, unitId: set.id }));
    on('test', () => start(get(), { title: u.title, back, again: get, unitId: set.id, minutes: mins }));
  }
  const wordCards = list => '<div class="words">' + list.map(w => '<details class="word"><summary><span lang="en">' + esc(w.w) + '</span><button data-say="' + esc(w.w) + '" aria-label="' + T('발음 듣기', 'Hear it') + '">' + A.ic('sound') + '</button></summary><p><b>' + esc(w.ko) + '</b></p><p class="muted small" lang="en">' + esc(w.en) + '</p></details>').join('') + '</div>';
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
    if (s.paper) return paperView();
    if (s.done) return result();
    if (s.minutes && !timer) clock(s.end, finish);
    const it = s.items[s.i], pick = s.picks[s.i], test = !!s.minutes, shown = !test && pick !== null, last = s.i === s.items.length - 1, good = pick === it.answer;
    const old = app.querySelector('.reader .text'), top = old && rd.pid === it.pid ? old.scrollTop : 0;
    if (!it.pid) reset();
    let mid;
    if (it.write) mid = '<section class="card q"><span class="tag">' + fmt(MS.frames[it.write].name) + '</span><p>' + fmt(it.q) + '</p>' + (db.lang === 'ko' ? '<p class="muted small" lang="en">' + esc(it.q.en) + '</p>' : '') + '</section><textarea id="answer" lang="en" spellcheck="false" rows="' + (it.write === 'opinion' ? 18 : 9) + '" aria-label="' + T('답 쓰기', 'Your answer') + '">' + esc(pick || '') + '</textarea><p class="muted" id="wc"></p>';
    else mid = '<section class="card q"><span class="tag">' + T(...LEVELS[it.level]) + '</span><p lang="en">' + esc(it.q) + '</p></section><div class="choices one" lang="en">' + it.choices.map((c, k) => '<button data-k="' + k + '" class="' + (shown ? (k === it.answer ? 'good' : k === pick ? 'bad' : '') : pick === k ? 'sel' : '') + '"' + (shown ? ' disabled' : '') + '><em>' + 'ABCD'[k] + '</em><span>' + esc(c) + '</span></button>').join('') + '</div>' +
      (shown ? '<div class="feedback ' + (good ? 'good' : 'bad') + '">' + A.raccoon(good ? 'cheer' : 'sad') + '<div><b>' + (good ? T('정답! +10 XP', 'Correct! +10 XP') : T('아쉬워요. 다시 볼까요?', 'So close. Let’s look.')) + '</b><p>' + fmt(it.explain) + '</p>' + (good ? '' : '<p class="muted">' + A.ic('bulb') + ' ' + T(...TIPS[it.level]) + '</p>') + '</div></div>' : '');
    app.innerHTML = '<div class="top"><a href="' + s.back + '" aria-label="' + T('나가기', 'Exit') + '">✕</a><span>' + fmt(s.title) + ' · ' + (s.i + 1) + '/' + s.items.length + '</span><b id="clock"></b></div><div class="dots">' + s.items.map((q, i) => '<i class="' + (i === s.i ? 'now ' : '') + (blank(s.picks[i]) ? '' : test ? 'sel' : s.picks[i] === q.answer ? 'good' : 'bad') + '"></i>').join('') + '</div><div class="' + (it.pid ? 'split' : '') + '">' + (it.pid ? readerView(it.pid) : '') + '<div>' + mid + '<div class="actions">' + (s.i ? '<button id="prev">← ' + T('이전', 'Back') + '</button>' : '') + (last ? '' : '<button id="next" class="primary grow"' + (test || shown ? '' : ' disabled') + '>' + T('다음', 'Next') + ' →</button>') + (last || test ? '<button id="fin" class="' + (last ? 'primary grow' : '') + '"' + (test || shown ? '' : ' disabled') + '>' + (test ? T('제출하기', 'Submit') : T('결과 보기', 'See results')) + '</button>' : '') + '</div></div></div>';
    app.classList.toggle('roomy', !!it.pid);
    bindReader(); const now = app.querySelector('.reader .text'); if (now) now.scrollTop = top;
    const area = $('answer');
    if (area) { const f = MS.frames[it.write], count = () => { const n = MS.count(area.value); $('wc').textContent = n + ' / ' + f.max + T('단어', ' words') + (n > f.max ? ' ' + A.ic('warn') + ' ' + T('너무 길어요', 'Too long') : ''); }; area.oninput = () => { s.picks[s.i] = area.value; count(); }; count(); }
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
  const checkList = (text, frame, src) => '<ul class="checks">' + MS.check(text, frame, src).map(c => '<li class="' + (c.ok ? 'ok' : 'fix') + '">' + (c.ok ? A.pic('ok') + ' ' : A.ic('fix') + ' ') + fmt(c.t) + '</li>').join('') + '</ul>';
  const modelView = m => '<div class="model" lang="en">' + m.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>';
  function result() {
    const s = session, r = right(s), pct = points(s), all = marked(s); app.classList.remove('roomy');
    app.innerHTML = '<section class="card center">' + A.trophy(pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0) + '<p class="score">' + pct + T('점', ' pts') + '</p><p>' + r + ' / ' + all.length + '</p>' + (s.osslt ? '<p class="muted small">' + T('객관식 정답률이에요. 실제 OSSLT의 200~400점 척도와는 달라요. 글은 아래에서 스스로 점검하세요.', 'This is your percentage on selected-response items, not the OSSLT 200–400 scale. Review your writing below.') + '</p>' : '') + '<div class="actions mid"><button class="primary" id="again">' + T('다시 풀기', 'Try again') + '</button><a class="btn" href="' + s.back + '">' + T('돌아가기', 'Back') + '</a></div></section>' +
      s.items.map((q, i) => { const p = s.picks[i];
        if (q.write) return '<section class="card"><h4>' + A.ico('pencil') + fmt(q.q) + '</h4>' + (blank(p) ? '<p class="muted">' + T('쓴 글이 없어요.', 'Nothing written.') + '</p>' : '<div class="mine" lang="en">' + esc(p) + '</div>' + checkList(p, q.write, q.src ? passageText(q.src) : '')) + '<details class="sol"><summary>' + A.ic('eye') + ' ' + T('모범 글 보기', 'Show the model') + '</summary>' + modelView(q.model) + '</details></section>';
        const ok = p === q.answer; return '<details class="card ' + (ok ? 'good' : 'bad') + '"' + (ok ? '' : ' open') + '><summary>' + (ok ? A.pic('ok') + ' ' : A.pic('no') + ' ') + (i + 1) + '. ' + en(q.q) + '</summary>' + (ok ? '' : '<p>' + T('내 답', 'Your answer') + ': ' + (p === null ? '—' : en(q.choices[p])) + '</p>') + '<p>' + T('정답', 'Answer') + ': <mark>' + en(q.choices[q.answer]) + '</mark></p><p class="muted">' + fmt(q.explain) + '</p></details>'; }).join('');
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
    return (p.pid ? '<details class="card"' + (p.unit || p.id === 'os-r' ? ' open' : '') + '><summary>' + A.ic('book') + ' ' + T('지문 다시 보기·듣기', 'Passage and audio') + '</summary>' + readerView(p.pid) + '</details>' : '') +
      '<section class="card q"><span class="tag">' + A.pic(f.icon) + ' ' + fmt(f.name) + ' · ' + f.min + '–' + f.max + T('단어', ' words') + '</span>' + (p.src ? '<blockquote lang="en">' + esc(p.src) + ' <button data-say="' + esc(p.src) + '" aria-label="' + T('듣기', 'Listen') + '">' + A.ic('sound') + '</button></blockquote>' : '') + '<p>' + fmt(p.q) + '</p>' + (db.lang === 'ko' ? '<p class="muted small" lang="en">' + esc(p.q.en) + '</p>' : '') + '<div class="actions"><select id="limit" aria-label="' + T('제한 시간', 'Time limit') + '"><option value="0">' + T('시간 제한 없음', 'No time limit') + '</option>' + [10, 15, 30, 45].map(m => '<option value="' + m + '">' + m + T('분', ' min') + '</option>').join('') + '</select><b id="clock"></b></div></section>' +
      '<section class="card"><h4>1️⃣ ' + T('뼈대 채우기', 'Fill in the frame') + '</h4><p class="muted">' + fmt(f.why) + '</p>' + f.steps.map((s, i) => '<div class="step"><label for="st-' + s.k + '"><b>' + fmt(s.name) + '</b> <small class="muted">' + fmt(s.hint) + '</small></label><div class="starters" lang="en">' + s.starters.map(x => '<button data-start="' + s.k + '" data-text="' + esc(x) + '">' + esc(x.trim()) + '…</button>').join('') + '</div><textarea id="st-' + s.k + '" data-step="' + s.k + '" rows="' + (i ? 3 : 2) + '" lang="en">' + esc(d.steps[s.k] || '') + '</textarea></div>').join('') + '<button class="primary wide" id="join">⬇️ ' + T('하나의 글로 합치기', 'Join into one text') + '</button></section>' +
      '<section class="card"><h4>2️⃣ ' + T('글 다듬기', 'Revise') + '</h4><textarea id="full" rows="' + (f.paras > 1 ? 16 : 9) + '" lang="en" placeholder="' + T('여기에 바로 써도 돼요.', 'You can also write here directly.') + '">' + esc(d.text) + '</textarea><p class="muted" id="wc"></p><div class="actions"><button class="primary grow" id="check">' + A.ic('fix') + ' ' + T('자동 점검', 'Check my writing') + '</button><button id="hear">' + A.ic('sound') + ' ' + T('내 글 들어 보기', 'Hear my writing') + '</button></div><div id="report"></div></section>' +
      '<section class="card"><h4>3️⃣ ' + T('스스로 채점하기', 'Self-assessment') + '</h4>' + f.self.map((c, i) => '<label class="self"><input type="checkbox" data-self="' + i + '"> ' + fmt(c) + '</label>').join('') + '<button class="primary wide" id="done">' + A.ic('flag') + ' ' + T('완성하고 모범 글 보기', 'Finish and see the model') + '</button><div id="model"></div></section>';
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
      if (n < f.min / 2) { $('model').innerHTML = '<p>' + A.ic('write') + ' ' + T('모범 글은 직접 쓴 뒤에 볼 수 있어요. 적어도 ' + Math.ceil(f.min / 2) + '단어를 써 보세요.', 'Write first, then compare. Aim for at least ' + Math.ceil(f.min / 2) + ' words.') + '</p>'; return; }
      if (d.done !== full.value) { d.done = full.value; log(p.id, p.frame, full.value); if (p.id.startsWith('u-')) mark(p.id.slice(2), 'w', 1); save(); confetti(); }
      stop(); $('clock').textContent = '';
      $('model').innerHTML = '<p><b>' + T('스스로 점검 ', 'Self-check ') + ticks + '/' + f.self.length + '</b></p><h4>' + A.ico('book') + T('모범 글', 'Model') + '</h4><p class="muted">' + T('정답이 아니라 하나의 예예요. 내 글과 다른 점을 한 가지 찾아보세요.', 'This is one example, not the only answer. Find one difference from yours.') + '</p>' + modelView(p.model) + '<button id="hearm">' + A.ic('sound') + ' ' + T('모범 글 듣기', 'Listen to the model') + '</button>';
      on('hearm', () => { hush(); TTS.speak(TTS.partsOf(MS.passage('essay', '', p.model)), 0, {}); });
    });
    $('limit').onchange = e => { const m = +e.target.value; if (!m) { stop(); $('clock').textContent = ''; } else clock(Date.now() + m * 60000, () => { const c = $('clock'); if (c) c.innerHTML = A.ic('clock') + ' ' + T('시간이 끝났어요', 'Time is up'); }); };
  }
  function write(fid, pid) {
    const f = MS.frames[fid];
    if (!f) { app.innerHTML = hero('think', T('뼈대를 채우면 글이 돼요. 어떤 글을 써 볼까?', 'Fill the frame and it becomes a text. What will you write?')) + '<div class="units">' + Object.entries(MS.frames).map(([k, x]) => '<a class="unit" href="#/write/' + k + '">' + emoji(x.icon) + '<strong>' + fmt(x.name) + '</strong><small>' + promptsOf(k).length + T('개 과제', ' tasks') + '</small></a>').join('') + '</div>'; return; }
    const list = promptsOf(fid), p = list.find(x => x.id === pid);
    if (!p) { app.innerHTML = '<a href="#/write" class="back">← ' + T('글쓰기 훈련', 'Writing') + '</a><div class="unithead">' + emoji(f.icon) + '<div><h2>' + fmt(f.name) + '</h2></div></div><p>' + fmt(f.why) + '</p>' + list.map(x => { const d = me().drafts[x.id]; return '<a class="card pick" href="#/write/' + fid + '/' + x.id + '">' + (d && d.done ? A.pic('ok') + ' ' : d && (d.text || Object.values(d.steps).some(Boolean)) ? A.ic('write') + ' ' : '') + fmt(x.q) + (x.unit ? '<br><small class="muted">G' + x.unit.g + ' · ' + esc(MS.passages[x.pid].title) + '</small>' : '') + '</a>'; }).join(''); return; }
    app.innerHTML = '<a href="#/write/' + fid + '" class="back">← ' + fmt(f.name) + '</a>' + writeCard(p);
  }

  /* ---------- 시험지: 단원평가, 중간고사, 기말고사 / unit tests, midterms, finals ---------- */
  const KATC = ['K', 'T', 'C', 'A'], TYPE = { unit: MS.L('단원평가', 'Unit Test'), mid: MS.L('중간고사', 'Midterm Exam'), final: MS.L('기말고사', 'Final Exam') };
  const NOTES = {
    lang: ['Language and Vocabulary', 'Choose the letter of the best answer.'], course: ['Reading: Course Passage', 'Read the passage, and choose the letter of the best answer.'],
    read: ['Reading', 'Read the passage and answer the questions. Use evidence from the passage in your written answers.'], sight: ['Sight Passage', 'You have not seen this passage before. Read it carefully, and answer the questions in complete sentences.']
  };
  const paperKey = s => MS.examCode(s) + '|' + s.n, level4 = v => (v >= 80 ? 4 : v >= 70 ? 3 : v >= 60 ? 2 : v >= 50 ? 1 : 0);
  const forms = s => Array.from({ length: MS.FORMS[s.type] }, (_, n) => String(n)).concat('').map(n => { const b = n === '' ? undefined : me().exams[MS.examCode(s) + '|' + n]; return '<button data-form="' + [s.type, s.g, s.id || '', n].join('|') + '"' + (b >= 80 ? ' class="full"' : '') + '><b>' + (n === '' ? A.ic('dice') : T((+n + 1) + '회', 'Form ' + MS.formName(n))) + '</b><small>' + (n === '' ? T('랜덤', 'Random') : b === undefined ? T('도전!', 'Try it!') : (b >= 80 ? A.pic('star') + ' ' : '') + T('최고 ', 'Best ') + b + '%') + '</small></button>'; }).join('');
  const bindForms = back => click('[data-form]', b => { const [type, g, id, n] = b.dataset.form.split('|'); startPaper({ type, g: +g, id: id || undefined, n: n === '' ? null : +n }, back); });
  const about = s => { const p = MS.examPaper(Object.assign({}, s, { n: 0 })), sum = k => p.parts.reduce((a, x) => a + (x[k] || []).filter(q => !q.quality).length, 0), mc = sum('items'), essay = p.parts.find(x => x.essays), total = MS.examSum(MS.examTally(p))[1]; return p.minutes + T('분 · ', ' min · ') + (mc ? T('객관식 ' + mc + ' · ', mc + ' multiple choice · ') : '') + T('서술형 ' + sum('tasks') + ' · ', sum('tasks') + ' written · ') + (essay.para ? T('문단 쓰기 1', '1 paragraph') : T('에세이 1', '1 essay')) + ' · ' + T('총 ' + total + '점', total + ' marks'); };

  /* 풀던 시험은 기기에 저장해 두고 이어서 풂. 남은 시간도 그대로 */
  const DRAFT = () => 'englishstudy.paper.' + db.cur;
  const saveDraft = () => { const s = session; if (!s || !s.paper || s.state === 'done') return; try { localStorage.setItem(DRAFT(), JSON.stringify(Object.assign({}, s, { left: s.state === 'write' ? Math.max(0, s.end - Date.now()) : 0 }))); } catch (e) { /* 저장 공간이 없으면 넘어감 */ } };
  const dropDraft = () => { try { localStorage.removeItem(DRAFT()); } catch (e) { /* ignore */ } };
  const draft = () => { try { const d = JSON.parse(localStorage.getItem(DRAFT())); return d && d.paper && d.spec && d.rate ? d : null; } catch (e) { return null; } };
  function resumeBox(back) {
    const d = draft(); if (!d) return; const m = Math.max(1, Math.ceil(d.left / 60000));
    app.insertAdjacentHTML('afterbegin', '<section class="card banner" id="resume"><b>' + A.ic('pause') + ' ' + T('풀던 시험이 있어요', 'You have an unfinished test') + '</b><p>' + fmt(d.title) + ' · ' + (d.state === 'mark' ? T('스스로 채점하는 중', 'self-marking') : T('남은 시간 ' + m + '분', m + ' min left')) + '</p><div class="actions"><button class="primary" id="goon">' + T('이어서 하기', 'Continue') + '</button><button id="giveup">' + T('버리기', 'Discard') + '</button></div></section>');
    on('goon', () => { stop(); session = Object.assign(d, { back, end: Date.now() + d.left }); go('#/play'); });
    on('giveup', () => { if (confirm(T('쓴 답이 모두 지워져요. 버릴까요?', 'This deletes your answers. Discard?'))) { dropDraft(); $('resume').remove(); } });
  }
  function startPaper(spec, back) {
    if (draft() && !confirm(T('풀던 시험이 있어요. 새로 시작하면 그 답은 지워져요. 새로 시작할까요?', 'You have an unfinished test. Starting a new one deletes it. Start anyway?'))) return;
    stop(); reset();
    const p = MS.examPaper(spec), rnd = spec.n === null, name = spec.id ? unit(spec.id).title : null, es = p.parts.find(x => x.essays).essays;
    const title = l => (l === 'ko' ? (name ? name.ko : course(spec.g)) + ' ' + TYPE[spec.type].ko + (rnd ? ' (랜덤)' : ' ' + (spec.n + 1) + '회') : (name ? name.en : course(spec.g)) + ': ' + TYPE[spec.type].en + (rnd ? '' : ', Form ' + MS.formName(spec.n)));
    session = { spec, back, paper: p, state: 'write', title: MS.L(title('ko'), title('en')), mc: {}, text: {}, pts: {}, rate: {}, choice: es.length === 1 ? 0 : null, end: Date.now() + p.minutes * 60000 };
    saveDraft(); go('#/play');
  }
  function handIn(late) {
    const s = session; if (!s || !s.paper || s.state !== 'write') return;
    stop(); s.state = 'mark'; s.late = late === true; saveDraft(); paperView(); window.scrollTo(0, 0);
  }
  function closePaper() {
    const s = session, [got, all] = MS.examSum(MS.examTally(s.paper, s)), pct = Math.round(100 * got / all), d = me(); s.state = 'done'; reset();
    s.paper.parts.forEach((p, i) => (p.items || []).forEach((q, j) => { if (MS.items[q.id]) record(q, s.mc[i + '.' + j] === q.answer); }));
    if (MS.count(s.text.essay || '') >= 60) log('x-' + s.spec.type, s.paper.parts.find(x => x.essays).para ? 'peel' : 'opinion', s.text.essay);
    d.tests.unshift({ date: today(), name: s.title, right: got, total: all }); d.tests = d.tests.slice(0, 50);
    if (s.spec.n !== null) d.exams[paperKey(s.spec)] = Math.max(pct, d.exams[paperKey(s.spec)] || 0);
    save(); dropDraft(); paperView(); window.scrollTo(0, 0); if (pct >= 80) confetti();
  }

  /* 시험지는 학교처럼 영어, 풀이와 채점 기준은 앱의 말로 */
  function paperView() {
    const s = session, p = s.paper, w = s.state === 'write', done = s.state === 'done', all = MS.examTally(p), now = MS.examTally(p, s), sum = MS.examSum(all)[1], off = done ? ' disabled' : '';
    if (w && !timer) clock(s.end, () => handIn(true));
    let no = 0;
    const mk = n => '<span class="mk">[' + n + (n === 1 ? ' mark' : ' marks') + ']</span>', cat = c => '<i class="cat" title="' + esc(MS.CATS[c].en) + '">' + c + '</i>';
    const area = (k, rows, count) => '<textarea data-text="' + k + '" rows="' + rows + '" spellcheck="false" aria-label="Answer"' + (w ? '' : ' readonly') + '>' + esc(s.text[k] || '') + '</textarea>' + (count ? '<p class="wc" data-wc="' + k + '">' + MS.count(s.text[k] || '') + ' / ' + count + '+ words</p>' : '');
    const passage = (pid, i) => {
      if (!w && s.hear === i) return '<div lang="' + db.lang + '">' + readerView(pid) + '</div>';
      const x = MS.passages[pid]; let n = 0;
      return '<div class="sight ' + x.kind + '"><h4>' + esc(x.title) + '</h4>' + x.paras.map(q => '<p>' + (x.kind === 'poem' ? '' : '<sup>' + (++n) + '</sup> ') + (q.name ? '<b>' + esc(q.name) + ':</b> ' : '') + esc(q.s.join(' ')) + '</p>').join('') + '</div>' + (w ? '' : '<button class="hearp" data-hear="' + i + '" lang="' + db.lang + '">' + A.ic('sound') + ' ' + T('이 지문 듣기', 'Listen to this passage') + '</button>');
    };
    const ans = html => '<div class="ans" lang="' + db.lang + '">' + html + '</div>';
    const mc = (q, i, j) => { const k = i + '.' + j, pick = s.mc[k], ok = pick === q.answer; no++;
      return '<div class="pq"><p class="stem"><b>' + no + '.</b> ' + esc(q.q) + '</p><div class="opts">' + q.choices.map((c, x) => '<button data-mc="' + k + '.' + x + '" class="' + (pick === x ? 'sel' : '') + (!w && x === q.answer ? ' right' : '') + '"' + (w ? '' : ' disabled') + '><em>' + 'ABCD'[x] + '</em><span>' + esc(c) + '</span></button>').join('') + '</div>' + (w ? '' : ans((ok ? A.pic('ok') + ' ' : A.pic('no') + ' ') + T('정답 ', 'Answer ') + '<b>' + 'ABCD'[q.answer] + '</b> · ' + fmt(q.explain))) + '</div>'; };
    const guide = (q, key) => q.pts.map((x, m) => '<label class="pt"><input type="checkbox" data-pt="' + key + '.' + m + '"' + (s.pts[key + '.' + m] ? ' checked' : '') + off + '> <span>' + fmt(x) + '</span></label>').join('');
    const short = q => /100 words/.test(q.q);
    const written = (q, i, j, list) => { const k = i + '.' + j, long = short(q); no++;
      const thin = q.quality && list.some((x, m) => short(x) && MS.count(s.text[i + '.' + m] || '') < 100);
      return '<div class="pq"><p class="stem"><b>' + no + '.</b> ' + esc(q.q) + ' ' + mk(q.pts.length) + ' ' + cat(q.cat) + '</p>' + (q.quality ? '' : area(k, long ? 9 : q.pts.length + 2, long && 100)) + (w ? '' : ans('<b>' + T('채점 기준', 'Marking guide') + '</b><small>' + (thin ? T('개인 의견 답이 100단어보다 짧으면 여기에서 2점까지만 주세요.', 'If the personal response is shorter than 100 words, give no more than 2 marks here.') : T('내 답에 있는 것을 눌러 1점씩 주세요. 다른 답도 근거가 맞으면 점수를 주세요.', 'Tick what your answer shows, 1 mark each. Accept other answers that are well supported.')) + '</small>' + guide(q, k))) + '</div>'; };
    const essay = x => { const kind = x.para ? 'paragraph' : 'essay', one = x.essays.length === 1, pick = s.choice === null ? null : x.essays[s.choice], text = s.text.essay || '', n = MS.count(text); no++;
      const paras = text.split(/\n+/).filter(q => q.trim()).length;
      return '<div class="pq"><p class="stem"><b>' + no + '.</b> ' + (one ? esc(x.essays[0].q) : 'Choose ONE topic. Tap a topic to select it.') + ' ' + mk(x.marks) + '</p>' + (one ? '' : '<div class="opts topics">' + x.essays.map((q, i) => '<button data-topic="' + i + '" class="' + (s.choice === i ? 'sel' : '') + '"' + (w ? '' : ' disabled') + '><em>' + 'abcd'[i] + '</em><span>' + esc(q.q) + '</span></button>').join('') + '</div>') + area('essay', x.para ? 10 : 20, x.words) +
        (w ? '' : ans('<b>' + T('좋은 답에 들어갈 것', 'What a strong answer includes') + '</b>' + (pick ? '<ul>' + pick.look.map(q => '<li>' + fmt(q) + '</li>').join('') + '</ul>' : '<p>' + T('고른 문제가 없어요.', 'No topic was chosen.') + '</p>') +
          (n ? '<b>' + A.ic('fix') + ' ' + T('자동 점검 (점수에 넣지 않아요)', 'Automatic checks (not part of the mark)') + '</b><ul class="checks">' + [{ ok: n >= x.words, t: MS.L('단어 수 ' + n + '개 (목표 ' + x.words + '개 이상)', n + ' words (target ' + x.words + ' or more)') }].concat(x.para ? [] : [{ ok: paras >= 3, t: MS.L('문단 ' + paras + '개 (최소 3)', paras + ' paragraphs (at least 3)') }], MS.check(text, 'peel').slice(1)).map(c => '<li class="' + (c.ok ? 'ok' : 'fix') + '">' + (c.ok ? A.pic('ok') + ' ' : A.ic('fix') + ' ') + fmt(c.t) + '</li>').join('') + '</ul>' : '') +
          '<b>' + T('영역마다 수준을 고르세요', 'Choose a level for each category') + '</b><small>' + T('3이 온타리오 주 기준이에요. 선생님이나 부모님과 함께 고르면 더 정확해요.', 'Level 3 is the provincial standard. Marking with a teacher or parent is more accurate.') + (n && n < x.words && !x.para ? ' ' + T('목표보다 짧은 에세이는 높은 수준을 받기 어려워요.', 'An essay below the word target rarely earns a high level.') : '') + '</small>' +
          MS.RUBRIC.map(r => '<div class="rate"><p>' + cat(r.cat) + ' ' + fmt(r.name) + ' <b>/ ' + Math.round(x.marks * r.share * 10) / 10 + '</b></p><div>' + MS.RATING.map((v, i) => '<button data-rate="' + r.cat + '.' + i + '" title="' + fmt(v[2]) + '" class="' + (s.rate[r.cat] === i ? 'sel' : '') + '"' + off + '>' + v[1] + '</button>').join('') + '</div></div>').join('') + '<small>' + MS.RATING.map(v => '<b>' + v[1] + '</b> ' + fmt(v[2])).join(' · ') + '</small>')) + '</div>'; };
    const parts = p.parts.map((x, i) => { const m = x.essays ? x.marks : (x.items || []).length + (x.tasks || []).reduce((a, q) => a + q.pts.length, 0), n = x.essays ? [x.para ? 'Paragraph Writing' : 'Essay', x.para ? 'Write one well-developed paragraph of about ' + x.words + ' words. Include a clear point, evidence and explanation.' : 'Write a multi-paragraph essay of at least ' + x.words + ' words. Include a clear thesis, specific evidence and a conclusion.' + (s.spec.g >= 11 ? ' Do not write about the sight passage; use a text that you have studied.' : '')] : NOTES[x.kind];
      return '<h3 class="part">Part ' + 'ABCD'[i] + ': ' + n[0] + ' ' + mk(m) + '</h3><p class="dir">' + n[1] + '</p>' + (x.pid ? passage(x.pid, i) : '') + (x.items || []).map((q, j) => mc(q, i, j)).join('') + (x.tasks || []).map((q, j) => written(q, i, j, x.tasks)).join('') + (x.essays ? essay(x) : ''); }).join('');
    const got = MS.examSum(now)[0], pct = Math.round(100 * got / sum), lv = level4(pct), weak = done ? KATC.filter(c => now[c][0] / all[c][1] < 0.7) : [], gap = w ? '&nbsp;&nbsp;&nbsp;' : '';
    const table = '<table class="katc"><tr>' + KATC.map(c => '<th><b>' + c + '</b> <span>' + esc(MS.CATS[c].en) + '</span></th>').join('') + '<th>Total</th></tr><tr>' + KATC.map(c => '<td>' + (gap || '<b id="k' + c + '">' + now[c][0] + '</b>') + ' / ' + all[c][1] + '</td>').join('') + '<td>' + (gap || '<b id="ksum">' + got + '</b>') + ' / ' + sum + '</td></tr></table>';
    const banner = w ? '' : !done ? '<section class="card banner"><b>' + A.ic('write') + ' ' + (s.late ? T('시간이 다 됐어요. ', 'Time is up. ') : '') + T('이제 쓴 답을 스스로 채점해요', 'Now mark your written work') + '</b><p>' + T('객관식은 벌써 채점했어요. 서술형은 채점 기준에 표시하고, 글쓰기는 영역마다 수준을 고른 뒤 맨 아래 “채점 끝내기”를 누르세요. 부모님이 채점해 주셔도 좋아요.', 'Multiple choice is already marked. Tick the marking guide under each written answer, choose a level for each writing category, and press “Finish marking” at the bottom. A parent can mark it too.') + '</p></section>' :
      '<section class="card center">' + A.trophy(pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0) + '<p class="score">' + pct + '%</p><p>' + got + ' / ' + sum + ' · ' + (lv ? T('온타리오 성취 수준 ', 'Ontario achievement level ') + '<b>' + lv + '</b>' + (lv === 3 ? T(' (주 기준)', ' (provincial standard)') : '') : T('아직 수준 1(50%)에 닿지 못했어요. 지문을 다시 읽고 도전해 봐요.', 'Below Level 1 (50%) for now. Reread the passages and try again.')) + '</p>' + (weak.length ? '<p class="muted">' + T('더 연습할 영역', 'Practise more') + ': ' + weak.map(c => fmt(MS.CATS[c])).join(', ') + '</p>' : '') + '<p class="muted small">' + T('서술형과 글쓰기 점수는 스스로 매긴 점수예요.', 'Written marks are self-assessed.') + '</p><div class="actions mid"><button class="primary" id="pagain">' + (s.spec.n === null ? T('새 문제로 다시', 'New questions') : T('같은 시험 다시 풀기', 'Retake this test')) + '</button><a class="btn" href="' + s.back + '">' + T('돌아가기', 'Back') + '</a></div></section>';
    const covers = MS.examUnits(s.spec.type, s.spec.g, s.spec.id);
    app.innerHTML = '<div class="top ptop"><button id="pquit" aria-label="' + T('나가기', 'Quit') + '">✕</button><button id="pprint">' + A.ic('print') + ' ' + T('인쇄', 'Print') + '</button>' + (w ? '<b id="clock"></b>' : '<span></span>') + '</div>' + banner +
      '<article class="paper' + (w ? '' : ' marked') + '" lang="en"><div class="xh"><div><h2>' + esc(s.title.en) + '</h2><p>Time: ' + p.minutes + ' minutes · Total: ' + sum + ' marks</p></div><div class="nm"><p>Name: <u>' + esc(db.users[db.cur].name) + '</u></p><p>Date: <u>' + today() + '</u></p></div></div>' + table +
      (covers.length > 1 ? '<p class="cover"><b>Units covered:</b> ' + covers.map(u => esc(u.title.en)).join('; ') + '</p>' : '') + '<ul class="rules">' + (s.spec.g === 12 && s.spec.type === 'final' ? '<li>Suggested time: Part A, 60 minutes; Part B, 90 minutes.</li>' : '') + '<li>You may use a print dictionary.</li><li>Answer written questions in complete sentences. You may work on paper and use it when you mark.</li></ul>' + parts + '<p class="end">— End of test. Check your work. —</p></article><div class="actions">' + (w ? '<button class="primary grow" id="phand">' + T('제출하기', 'Submit') + '</button>' : done ? '' : '<button class="primary grow" id="pdone">' + T('채점 끝내기', 'Finish marking') + '</button>') + '</div>';
    const recount = () => { const o = MS.examTally(p, s); KATC.forEach(c => { $('k' + c).textContent = o[c][0]; }); $('ksum').textContent = MS.examSum(o)[0]; saveDraft(); };
    const only = (b, i) => b.parentNode.querySelectorAll('button').forEach((x, j) => x.classList.toggle('sel', i === j));
    /* 답을 고를 때 화면을 새로 그리지 않아 쓰던 글이 그대로 남음 */
    click('[data-mc]', b => { const [i, j, x] = b.dataset.mc.split('.').map(Number), k = i + '.' + j; if (s.mc[k] === x) delete s.mc[k]; else s.mc[k] = x; only(b, s.mc[k]); saveDraft(); });
    click('[data-topic]', b => { s.choice = +b.dataset.topic; only(b, s.choice); saveDraft(); });
    click('[data-rate]', b => { const [c, i] = b.dataset.rate.split('.'); s.rate[c] = +i; only(b, +i); recount(); });
    click('[data-hear]', b => { s.hear = +b.dataset.hear; const y = window.scrollY; paperView(); window.scrollTo(0, y); });
    app.querySelectorAll('[data-pt]').forEach(b => { b.onchange = () => { s.pts[b.dataset.pt] = b.checked ? 1 : 0; recount(); }; });
    app.querySelectorAll('[data-text]').forEach(b => {
      const fit = () => { if (b.scrollHeight > b.clientHeight + 4) b.style.height = Math.ceil(b.scrollHeight / 32) * 32 + 'px'; }, wc = app.querySelector('[data-wc="' + b.dataset.text + '"]');
      b.oninput = () => { s.text[b.dataset.text] = b.value; fit(); if (wc) wc.textContent = wc.textContent.replace(/^\d+/, MS.count(b.value)); }; b.onchange = saveDraft; if (b.value) fit();
    });
    bindReader();
    on('pprint', () => window.print());
    on('pquit', () => go(s.back));
    on('phand', () => { const n = p.parts.reduce((a, x, i) => a + (x.items || []).filter((_, j) => s.mc[i + '.' + j] === undefined).length + (x.tasks || []).filter((q, j) => !q.quality && !(s.text[i + '.' + j] || '').trim()).length + (x.essays && !(s.text.essay || '').trim() ? 1 : 0), 0); if (n && !confirm(T('화면에 답을 쓰지 않은 문제가 ' + n + '개 있어요. 종이에 풀었다면 괜찮아요. 제출할까요?', n + ' questions have no answer on screen. That is fine if you used paper. Submit?'))) return; handIn(); });
    on('pdone', () => { const n = MS.RUBRIC.filter(r => s.rate[r.cat] === undefined).length; if (n && !confirm(T('글쓰기에서 수준을 고르지 않은 영역이 ' + n + '개 있어요. 0점으로 끝낼까요?', n + ' writing categories have no level. Finish with 0 for them?'))) return; closePaper(); });
    on('pagain', () => startPaper(s.spec, s.back));
  }

  /* ---------- 실전 시험 / exams ---------- */
  let lastExam = 0;
  function mock() {
    const us = MS.units.filter(u => u.g === grade), row = (type, icon, what) => '<div class="xrow"><h5>' + icon + ' ' + fmt(TYPE[type]) + '</h5><small class="muted">' + what + ' · ' + about({ type, g: grade }) + '</small><div class="sets">' + forms({ type, g: grade }) + '</div></div>';
    const O = MS.osslt, open = lastExam === grade, best = k => me().exams[k] === undefined ? '' : ' · ' + T('최고 ', 'Best ') + me().exams[k];
    const A1 = () => [...O.news.qs, ...O.info.qs].map(deal).concat({ id: 'os-r', write: 'response', q: O.response.q, model: O.response.model, pid: 'os-news', src: 'os-news' }, O.writingA.qs.map(deal));
    const B1 = () => [...O.dialogue.qs, ...O.narrative.qs, ...O.writingB.qs].map(deal).concat({ id: 'os-e', write: 'opinion', q: O.essay.q, model: O.essay.model });
    app.innerHTML = hero('think', T('학교 시험처럼! 단원평가 → 중간고사 → 기말고사', 'Like school: unit tests → midterm → final')) +
      gradeTabs() + '<section class="card"><h4>' + A.ico('school') + T('학교 시험', 'School exams') + ' · ' + course(grade) + '</h4><details class="xunits"' + (open ? ' open' : '') + '><summary>' + A.ic('test') + ' ' + T('단원평가', 'Unit tests') + ' (' + us.length + ')</summary><small class="muted">' + about({ type: 'unit', g: grade, id: us[0].id }) + '</small>' + us.map(u => '<div class="xrow"><b>' + A.pic(u.icon) + ' ' + fmt(u.title) + '</b><div class="sets">' + forms({ type: 'unit', g: grade, id: u.id }) + '</div></div>').join('') + '</details>' + row('mid', A.ic('test'), T('앞의 단원 2개', 'First 2 units')) + row('final', A.ic('cap'), T('전체 단원', 'All units')) + '<details class="how"><summary>' + T('이 시험은 무엇을 본떴나요?', 'What are these exams based on?') + '</summary><p>' + T('12학년 기말고사는 오타와 공립교육청(OCDSB)이 ENG4U 학생에게 나눠 주었던 공통시험 안내서의 구성(처음 보는 글 20점, 에세이 25점, 2시간 30분)을 따랐어요. 오래된 안내서라 지금 학교 시험과 다를 수 있어요. 9~11학년은 그 구성을 학년에 맞게 줄였어요.', 'The Grade 12 final follows the plan in an older OCDSB handbook for the board-wide ENG4U exam (sight passage 20 marks, essay 25 marks, 2.5 hours). Current school exams may differ. Grades 9–11 use a version scaled to the grade.') + '</p><p>' + T('온타리오는 2026-27학년도부터 고등학교 영어에 필기 기말시험을 두고 최종 성적의 20%(9~10학년) 또는 25%(11~12학년)를 매겨요. 7~8학년 시험과 중간고사는 공식 형식을 찾지 못해 고등학교 준비용 연습으로 만들었어요. 실제 형식은 선생님께 확인하세요.', 'From 2026–27, Ontario high school English courses have a written final exam worth 20% (Grades 9–10) or 25% (Grades 11–12) of the final mark. We found no official format for Grade 7–8 exams or midterms, so those are practice for high school. Check the real format with your teacher.') + '</p></details></section>' +
      '<section class="card"><h4>' + A.ico('target') + T('OSSLT 실전 연습 (10학년)', 'OSSLT practice test (Grade 10)') + '</h4><p>' + T('실제 시험은 읽기 23문항, 쓰기 12문항, 뉴스 기사에 대한 100단어 답 1개, 최대 500단어 의견 에세이 1개예요. 이 연습도 문항 수와 시간이 같아요. 실제 시험에는 끌어 놓기 같은 문항과 채점하지 않는 시험용 문항도 있어요.', 'The real test has 23 reading items, 12 writing items, one 100-word response to a news report and one opinion essay of up to 500 words. This practice uses the same counts and timing. The real test also has formats such as drag-and-drop, and unscored trial items.') + '</p><div class="sets"><button data-os="A"><b>Session A</b><small>65' + T('분', ' min') + best('os-A') + '</small></button><button data-os="B"><b>Session B</b><small>75' + T('분', ' min') + best('os-B') + '</small></button></div></section>' +
      '<section class="card"><h4>' + A.ico('puzzle') + T('OSSLT 부분 연습', 'OSSLT skill practice') + '</h4><div class="sets">' + parts.map(p => '<button data-part="' + p.id + '"><b>' + A.pic(p.icon) + ' ' + fmt(p.title) + '</b><small>' + p.qs.length + T('문항', ' items') + '</small></button>').join('') + '</div><div class="actions">' + ['news', 'response', 'opinion', 'summary'].map(k => '<a class="btn" href="#/write/' + k + '">' + A.pic(MS.frames[k].icon) + ' ' + fmt(MS.frames[k].name) + '</a>').join('') + '</div></section>' +
      '<p class="muted small"><a href="https://www.eqao.com/the-assessments/osslt/" target="_blank" rel="noopener noreferrer">' + T('EQAO 공식 연습 시험과 안내', 'Official EQAO practice test and guide') + '</a></p>';
    onGrade(mock); bindForms('#/mock'); resumeBox('#/mock'); const x = app.querySelector('.xunits'); x.ontoggle = () => { lastExam = x.open ? grade : 0; };
    click('[data-os]', b => { const s = b.dataset.os, get = s === 'A' ? A1 : B1; start(get(), { title: MS.L('OSSLT 세션 ' + s, 'OSSLT Session ' + s), back: '#/mock', again: get, minutes: s === 'A' ? 65 : 75, exam: 'os-' + s, osslt: true }); });
    click('[data-part]', b => { const p = place(b.dataset.part), get = () => p.qs.map(deal); start(get(), { title: p.title, back: '#/mock', again: get }); });
  }

  /* ---------- 카드 / flashcards ---------- */
  const cards = MS.cardRoom({ app, T, P, esc, fmt, me, save, work, on, click, say, clock, stop, confetti, GRADES });

  function wrong() {
    const w = me().wrong.map(id => MS.items[id]).filter(Boolean);
    app.innerHTML = hero(w.length ? 'think' : 'cheer', w.length ? T('틀린 문제 ' + w.length + '개! 다시 맞히면 사라져요.', w.length + ' to review. Get one right to clear it.') : T('틀린 문제가 없어요. 최고!', 'Nothing to review. Amazing!'), w.length ? '<div class="actions"><button class="primary" id="retry">' + A.ic('redo') + ' ' + T('다시 풀기', 'Practise') + '</button></div>' : '') + w.map(q => '<section class="card row">' + emoji(place(q.unit).icon, true) + '<div><small>' + fmt(place(q.unit).title) + ' · ' + T(...LEVELS[q.level]) + '</small><p>' + en(q.q) + '</p></div></section>').join('');
    const get = () => { const l = me().wrong.map(id => MS.items[id]).filter(Boolean).slice(0, 10); return (l.length ? l : w.slice(0, 10)).map(deal); };
    on('retry', () => start(get(), { title: MS.L('오답 복습', 'Review'), back: '#/wrong', again: get }));
  }

  function progress() {
    const d = me(), LG = MS.logArt, t = totals(), x = xp(), lv = Math.floor(x / 200) + 1, left = 200 - x % 200, now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const week = Array.from({ length: 7 }, (_, i) => { const z = new Date(); z.setDate(z.getDate() - 6 + i); return { n: d.days[dayKey(z)] || 0, l: (z.getMonth() + 1) + '/' + z.getDate() }; });
    const month = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => d.days[dayKey(new Date(y, m, i + 1))] || 0), names = db.lang === 'ko' ? ['일', '월', '화', '수', '목', '금', '토'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const heard = Object.values(d.unit).filter(u => u.l).length, words = Object.keys(d.known).length, pts = n => T(n + '점', n + (n === 1 ? ' point' : ' points'));
    const medals = [['sprout', T('첫 문제', 'First question'), t.n, 1], ['star', T('정답 50개', '50 correct'), t.r, 50], ['phones', T('지문 5개 듣기', '5 passages heard'), heard, 5], ['flame', T('7일 연속', '7-day streak'), streak(), 7], ['pencil', T('첫 글', 'First text'), d.essays.length, 1], ['books', T('글 10편', '10 texts'), d.essays.length, 10], ['deck', T('카드 30장', '30 cards'), words, 30], ['paper', T('첫 실전 시험', 'First exam'), d.tests.length, 1]], have = medals.filter(b => b[2] >= b[3]).length;
    const sum = LEVELS.map((_, l) => Object.entries(d.stats).filter(([k]) => k.endsWith(':' + l)).reduce((a, [, s]) => [a[0] + s.right, a[1] + s.total], [0, 0]));
    const fact = (k, bg, v, n) => '<div>' + LG.sign(k, bg) + '<b>' + v + '</b><small>' + n + '</small></div>', name = esc(db.users[db.cur].name), none = s => '<div class="say">' + A.raccoon('think') + '<p class="bubble">' + s + '</p></div>';
    app.innerHTML = '<section class="card log"><h3>' + A.ico('book') + T(name + '의 모험 일지', name + '’s adventure log') + '</h3>' + LG.trail(ava(db.cur), (x % 200) / 200, lv) +
      '<p class="lvl"><b>Lv.' + lv + '</b><span class="bar"><i style="width:' + (x % 200) / 2 + '%"></i></span><small>' + T('다음 레벨까지 ' + left + ' XP', left + ' XP to go') + '</small></p>' +
      '<div class="facts">' + fact('target', '#ffe0e5', t.n ? Math.round(100 * t.r / t.n) + '%' : '—', T('정답률', 'Correct')) + fact('flame', '#ffe5d3', streak() + T('일', ''), T('연속 공부', 'Day streak')) + fact('pencil', '#fff1c2', d.essays.length, T('쓴 글', 'Texts')) + fact('deck', '#e3f6ff', words, T('외운 카드', 'Cards known')) + '</div>' +
      '<details class="who"><summary>' + A.ico('palette') + T('내 동물과 이름 바꾸기', 'Change my animal and name') + '</summary><div class="avatars">' + A.AVATARS.map(([, k, e], i) => '<button data-ava="' + i + '" class="' + (ava(db.cur) === i ? 'on' : '') + '">' + A.avatar(i) + '<small>' + T(k, e) + '</small></button>').join('') + '</div><p class="center"><input id="name" maxlength="30" aria-label="' + T('이름', 'Name') + '" value="' + name + '"> <button id="rename">' + T('저장', 'Save') + '</button></p></details></section>' +
      '<section class="card"><h4>' + A.ico('tulip') + T('일주일 꽃밭', 'My week garden') + '</h4><div class="garden">' + week.map((w, i) => '<div class="' + (i === 6 ? 'now' : '') + '" title="' + w.l + ' · ' + pts(w.n) + '"><b>' + w.n + '</b>' + LG.pot(w.n, i) + '<small>' + (i === 6 ? T('오늘', 'Today') : w.l) + '</small></div>').join('') + '</div><p class="muted small center">' + T('공부하면 자라요. 하루 20점이면 활짝 웃는 꽃!', 'Study makes it grow. 20 points in a day gives a smiling flower!') + '</p></section>' +
      '<section class="card"><h4>' + A.ico('paw') + T((m + 1) + '월 발자국 달력', now.toLocaleString('en', { month: 'long' }) + ' stamps') + ' <small class="muted">' + T(month.filter(Boolean).length + '일 공부했어요', month.filter(Boolean).length + ' days studied') + '</small></h4><div class="cal">' + names.map(n => '<em>' + n + '</em>').join('') + '<span class="gap"></span>'.repeat(new Date(y, m, 1).getDay()) + month.map((n, i) => '<span class="' + (i + 1 === now.getDate() ? 'now' : '') + '" title="' + pts(n) + '"><small>' + (i + 1) + '</small>' + (n ? LG.stamp(n >= 20) : '') + '</span>').join('') + '</div></section>' +
      '<section class="card"><h4>' + A.ico('medal') + T('메달', 'Medals') + ' <small class="muted">' + have + ' / ' + medals.length + '</small></h4><div class="badges">' + medals.map(([k, n, v, goal]) => { const ok = v >= goal; return '<div class="' + (ok ? 'on' : '') + '">' + LG.medal(k, ok) + '<b>' + n + '</b>' + (ok ? '<small>' + T('받았어요!', 'Earned!') + '</small>' : '<span class="bar"><i style="width:' + Math.round(100 * v / goal) + '%"></i></span><small>' + v + ' / ' + goal + '</small>') + '</div>'; }).join('') + '</div></section>' +
      '<section class="card"><h4>' + A.ico('target') + T('읽기 힘', 'Skills') + '</h4>' + LEVELS.map((l, i) => { const v = sum[i][1] ? Math.round(100 * sum[i][0] / sum[i][1]) : 0; return '<div class="meter"><small>' + T(...l) + '</small><span class="bar"><i style="width:' + v + '%"></i></span><small>' + (sum[i][1] ? v + '%' : '—') + '</small></div>'; }).join('') + '</section>' +
      '<section class="card"><h4>' + A.ico('pencil') + T('쓴 글', 'Writing history') + '</h4>' + (d.essays.length ? '<div class="cups">' + d.essays.slice(0, 20).map(e => '<div>' + A.pic(MS.frames[e.frame].icon) + '<div class="grow"><b>' + fmt(MS.frames[e.frame].name) + '</b><small>' + e.date + '</small></div><strong>' + e.words + '<small>' + T('단어', ' words') + '</small></strong></div>').join('') + '</div>' : none(T('아직 쓴 글이 없어요. 첫 글을 써 볼까요?', 'No texts yet. Shall we write the first one?'))) + '</section>' +
      '<section class="card"><h4>' + A.ico('cup') + T('시험 기록', 'Exam history') + '</h4>' + (d.tests.length ? '<div class="cups">' + d.tests.slice(0, 20).map(e => { const v = e.total ? Math.round(100 * e.right / e.total) : 0; return '<div>' + LG.cup(v) + '<div class="grow"><b>' + fmt(e.name) + '</b><span class="bar"><i style="width:' + v + '%"></i></span><small>' + e.date + ' · ' + e.right + '/' + e.total + '</small></div><strong>' + v + '%</strong></div>'; }).join('') + '</div>' : none(T('아직 시험 기록이 없어요. 첫 트로피에 도전해 볼까요?', 'No exams yet. Ready to try for your first trophy?'))) + '</section><p><button id="reset">' + T('이 학생의 기록 지우기', 'Reset this student’s data') + '</button></p>';
    click('[data-ava]', b => { db.users[db.cur].avatar = +b.dataset.ava; save(); route(); });
    on('rename', () => { const v = $('name').value.trim(); if (v) { db.users[db.cur].name = v; save(); route(); } });
    on('reset', () => { if (confirm(T('기록과 쓴 글이 모두 지워집니다. 정말 지울까요?', 'This deletes all records and writing. Continue?'))) { dropDraft(); db.users[db.cur].data = fresh(); save(); route(); } });
  }

  function route() {
    header(); reset(); stop(); spots = []; app.classList.remove('roomy');
    const [, page, a, b] = (location.hash || '#/').split('/');
    if (page !== 'play') { saveDraft(); session = null; }
    ({ unit: () => unitView(a), write: () => write(a, b), mock, cards, wrong, progress, play }[page] || home)();
    window.scrollTo(0, 0);
  }
  $('lang').onclick = () => { db.lang = db.lang === 'ko' ? 'en' : 'ko'; save(); header(); if (session) play(); else route(); };
  grade = db.users[db.cur].grade || 7;
  $('user').onchange = e => { saveDraft(); db.cur = +e.target.value; grade = db.users[db.cur].grade || 7; save(); session = null; go('#/'); };
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => { TTS.stop(); saveDraft(); });
  setInterval(saveDraft, 10000);
  window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const s = JSON.parse(e.newValue); if (s && s.users) db = Object.assign(s, { cur: db.cur, lang: db.lang }); } catch (x) { /* ignore */ } });
  /* 음성 목록은 늦게 도착하므로 그때 다시 채움 */
  if (TTS.ok && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { const s = app.querySelector('[data-rd=voice]'); if (s) { s.innerHTML = voiceOptions(); app.querySelector('[data-rd=tip]').textContent = voiceTip(); } });
  route();
})();
