/* 학교 시험지: 단원평가, 중간고사, 기말고사 / unit tests, midterms, finals
   시험 전용 글(js/content/exam*.js) 형식. 문제는 영어, 풀이와 채점 기준은 "한국어 // English"
   G 단원 | 문제 | 정답 | 오답 | 오답 | 오답 | 해설      문장·문법 문제
   = g7u1 A | 지문 id        단원평가 (이미 있는 지문)     = g7 mid A , = g7 final A   처음 보는 지문이 뒤따름
   P 종류 | 제목 → 다음 줄부터 문단      Q1~Q3 객관식 (js/core.js 와 같음)
   S 영역 | 서술형 문제      + 채점 기준 한 줄에 1점       E | 글쓰기 문제      * 좋은 답에 들어갈 것 */
(function (G) {
  const MS = G.MS, L = MS.L, unit = MS.unit;
  const grammar = {}, sets = {};
  const mcq = (v, id, level, u, pid) => {
    const p = v.split(' | ').map(s => s.trim()); if (p.length !== 6) throw new Error('exam ' + id + ' 칸 수 ' + p.length + ': ' + v);
    const q = { id, level, q: p[0], choices: p.slice(1, 5), answer: 0, explain: MS.two(p[5]), unit: u }; if (pid) q.pid = pid;
    return (MS.items[id] = q);
  };
  MS.exam = text => {
    let s = null, p = null, last = null;
    const close = () => { if (p) { MS.passages[s.pid] = MS.passage(p.kind, p.title, p.lines); p = null; } };
    for (const raw of text.split('\n')) {
      const line = raw.trim(); if (!line) continue;
      const m = /^(=|G|P|Q[123]|S|\+|E|\*) (.+)$/.exec(line);
      if (!m) { if (!p) throw new Error('exam 알 수 없는 줄: ' + line); p.lines.push(line); continue; }
      const [, k, v] = m; close();
      if (k === '=') {
        const [head, pid] = v.split('|').map(x => x.trim()), w = head.split(' '), g = +/^g(\d+)/.exec(head)[1], fin = w[1] === 'final';
        const scope = MS.units.filter(u => u.g === g), key = w.join('|');
        s = sets[key] = { key, g, pid: pid || 'x-' + w.join('-'), unit: pid ? w[0] : scope[fin ? 3 : 1].id, qs: [], tasks: [], essays: [] };
        if (pid) { if (!MS.passages[pid]) throw new Error('exam 지문 없음 ' + pid); s.qs = Object.values(MS.items).filter(q => q.pid === pid && !/^x/.test(q.id)); }
      }
      else if (k === 'G') { const [id, ...r] = v.split(' | '), a = grammar[id] = grammar[id] || []; a.push(mcq(r.join(' | '), 'x-' + id + ':' + a.length, 3, id)); }
      else if (k === 'P') { const [kind, title] = v.split(' | '); p = { kind, title, lines: [] }; }
      else if (k[0] === 'Q') s.qs.push(mcq(v, s.pid + ':' + s.qs.length, +k[1] - 1, s.unit, s.pid));
      else if (k === 'S') { const i = v.indexOf(' | '); s.tasks.push(last = { cat: v.slice(0, i), q: v.slice(i + 3).trim(), pts: [] }); }
      else if (k === 'E') s.essays.push(last = { q: v.replace(/^\| /, ''), look: [] });
      else if (k === '+') last.pts.push(MS.two(v));
      else last.look.push(MS.two(v));
    }
    close();
  };
  MS.examSets = sets; MS.examGrammar = grammar;

  /* 구성. lang: [문법(단원마다), 단어, 용어], essay: 글쓰기 배점, pick: 글쓰기 문제 수 */
  const band = g => (g <= 8 ? 0 : g <= 10 ? 1 : 2);
  const PLAN = {
    unit: [{ minutes: 50, lang: [2, 3, 1], essay: 10, words: 80 }, { minutes: 60, lang: [2, 2, 2], essay: 10, words: 100 }, { minutes: 75, lang: [2, 2, 2], essay: 10, words: 120 }],
    mid: [{ minutes: 60, lang: [2, 4, 2], essay: 10, words: 100 }, { minutes: 75, lang: [2, 3, 3], essay: 15, words: 150, quality: true }, { minutes: 90, lang: [2, 3, 3], essay: 20, words: 250, quality: true }],
    final: [{ minutes: 90, lang: [2, 3, 3], course: true, essay: 15, words: 150 }, { minutes: 120, lang: [2, 3, 3], course: true, essay: 25, words: 300, quality: true }, { minutes: 150, essay: 25, words: 500, quality: true }]
  };
  MS.examPlan = (type, g) => PLAN[type][band(g)];
  MS.examUnits = (type, g, id) => (type === 'unit' ? [unit(id)] : MS.units.filter(u => u.g === g).slice(0, type === 'mid' ? 2 : 4));

  /* 같은 회차는 언제나 같은 문제가 나오도록 씨앗을 고정 */
  const seeded = s => { let a = [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const mix = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const deal = (q, r) => { const choices = mix(q.choices, r); return Object.assign({}, q, { choices, answer: choices.indexOf(q.choices[q.answer]) }); };

  const wordItem = (w, pool, r) => {
    const wrong = mix(pool.filter(x => x.w !== w.w && x.ko !== w.ko && x.en !== w.en), r).slice(0, 3).map(x => x.w);
    return { id: 'xw-' + w.w, level: 0, cat: 'K', q: 'Which word means “' + w.en + '”?', choices: [w.w, ...wrong], answer: 0, explain: L(w.w + ': ' + w.ko, w.w + ': ' + w.en) };
  };
  const EASY = 'theme metaphor simile personification hyperbole imagery alliteration mood tone protagonist antagonist narrator climax symbolism foreshadowing'.split(' ');
  /* 뜻이 가까워 함께 내면 헷갈리는 용어 */
  const NEAR = [['theme', 'motif'], ['irony', 'dramatic irony', 'verbal irony'], ['antithesis', 'juxtaposition', 'foil', 'oxymoron', 'paradox'], ['connotation', 'diction'], ['tone', 'mood'], ['symbolism', 'motif'], ['theme', 'thesis']];
  const termItem = (t, pool, r) => {
    const close = NEAR.filter(n => n.includes(t.w)).flat(), wrong = mix(pool.filter(x => x.w !== t.w && !close.includes(x.w)), r).slice(0, 3).map(x => x.w);
    return { id: 'xt-' + t.w, level: 0, cat: 'K', q: 'Which term matches this definition? ' + t.d.en, choices: [t.w, ...wrong], answer: 0, explain: L(t.w + ' (' + t.ko + '): ' + t.d.ko, t.w + ': ' + t.d.en) };
  };
  const part = (list, n, k) => Array.from({ length: Math.min(k, list.length) }, (_, i) => list[(n * k + i) % list.length]);
  const uniq = (list, f) => [...new Map(list.map(x => [f(x), x])).values()];

  /* 랜덤 시험에서 어느 지문에나 쓸 수 있는 서술형 문제 */
  const P = (ko, en) => L(ko, en), T4 = (a, b) => [P(a[0], a[1]), P('그것에 대한 설명', 'Explains it'), P(b[0], b[1]), P('그것에 대한 설명', 'Explains it')];
  const LINK = { cat: 'A', q: 'Connect one idea in this passage to your own experience, another text or the world today.', pts: [P('지문의 생각을 정확히 골랐다', 'Identifies an idea from the passage accurately'), P('구체적인 경험이나 다른 글', 'Gives a specific experience or another text'), P('둘 사이의 관계를 설명했다', 'Explains the connection')] };
  const generic = kind => (/story|narrative|dialogue/.test(kind) ? [
    { cat: 'K', q: 'Describe the main situation or conflict in this passage in your own words.', pts: [P('누구에게 무슨 일이 있는지 정확하다', 'States accurately who is involved and what happens'), P('무엇이 문제이거나 걸려 있는지 말했다', 'States the problem, or what is at stake')] },
    { cat: 'T', q: 'What do we learn about one character or speaker? Give two pieces of evidence, and explain what each one reveals.', pts: T4(['첫째 근거를 인용했다', 'Quotes a first piece of evidence'], ['둘째 근거를 인용했다', 'Quotes a second piece of evidence']) }, LINK]
    : kind === 'poem' ? [
      { cat: 'K', q: 'In your own words, explain what the speaker describes or says in this poem.', pts: [P('시의 상황이 정확하다', 'Explains the situation accurately'), P('시의 줄을 베끼지 않고 자기 말로 썼다', 'Uses your own words, not copied lines')] },
      { cat: 'T', q: 'Identify two poetic devices or images, and explain the effect of each.', pts: T4(['첫째 기법과 인용', 'Names and quotes a first device or image'], ['둘째 기법과 인용', 'Names and quotes a second device or image']) }, LINK]
      : [{ cat: 'K', q: 'In your own words, state the main idea or thesis of this passage.', pts: [P('중심 생각이 정확하다', 'The main idea is accurate'), P('문장을 베끼지 않고 자기 말로 썼다', 'It is in your own words, not copied')] },
        { cat: 'T', q: 'Identify two methods that the writer uses to develop the main idea (for example: facts, examples, comparison, quotations). Explain how each one helps.', pts: T4(['첫째 방법과 정확한 예', 'First method, with an exact example'], ['둘째 방법과 정확한 예', 'Second method, with an exact example']) }, LINK]);
  const PARA = [{ q: 'What is the most important idea in the passage in Part B? Write one well-developed paragraph. Use at least two pieces of evidence.', look: [P('첫 문장에 증명할 수 있는 주장', 'A claim that can be proved in the first sentence'), P('짧은 인용 두 개', 'Two short quotations'), P('근거보다 긴 설명', 'Explanation that is longer than the evidence')] }];

  const QUALITY = { cat: 'C', q: 'Quality of writing: marks are given for the writing in all of your answers in this part.', quality: true, pts: [P('답이 질문에 맞게 정돈되어 있다', 'Answers are organized and focused on the question'), P('뜻이 분명하다', 'Ideas are clear'), P('완전하고 다양한 문장을 썼다', 'Sentences are complete and varied'), P('맞춤법과 문장 부호가 정확하다', 'Spelling, grammar and punctuation are accurate')] };

  /* spec: { type, g, id(단원), n(0, 1 또는 null=랜덤) } */
  MS.examCode = s => 'E|' + s.type + '|' + (s.id || 'g' + s.g);
  MS.examPaper = s => {
    const plan = MS.examPlan(s.type, s.g), us = MS.examUnits(s.type, s.g, s.id), fixed = s.n !== null && s.n !== undefined, n = fixed ? s.n : 0, r = fixed ? seeded(MS.examCode(s)) : Math.random;
    const all = us.flatMap(u => MS.sets(u)), set = fixed && sets[(s.type === 'unit' ? s.id : 'g' + s.g + '|' + s.type) + '|' + 'AB'[n]];
    const long = lv => mix(all.filter(x => x.lv === lv), r);
    const sight = set || (() => { const x = long(s.g >= 11 ? 'high' : 'mid')[0]; return { pid: x.id, qs: x.qs, tasks: generic(x.passage.kind) }; })();
    const parts = [];
    if (plan.lang) {
      const [g, w, t] = plan.lang, items = [];
      us.forEach(u => { const own = u.qs.filter(q => !q.pid), more = grammar[u.id] || []; items.push(...(fixed ? part(own.concat(more), n, g) : mix(own.concat(more), r).slice(0, g))); });
      const words = uniq(all.flatMap(x => x.words), x => x.w), here = s.type === 'unit' ? (all.find(x => x.id === sight.pid) || {}).words || words : mix(words, r);
      const terms = mix(MS.terms.filter(x => s.g >= 9 || EASY.includes(x.w)), r);
      part(here, s.type === 'unit' ? 0 : n, w).forEach(x => items.push(wordItem(x, words, r)));
      part(terms, n, t).forEach(x => items.push(termItem(x, terms, r)));
      parts.push({ kind: 'lang', items: items.map(q => deal(q, r)) });
    }
    if (plan.course) { const x = part(long('mid').filter(x => x.id !== sight.pid), n, 1)[0]; parts.push({ kind: 'course', pid: x.id, items: x.qs.map(q => deal(q, r)) }); }
    parts.push({ kind: s.type === 'unit' ? 'read' : 'sight', pid: sight.pid, items: sight.qs.map(q => deal(q, r)), tasks: sight.tasks.concat(plan.quality ? [QUALITY] : []) });
    let essays = set ? set.essays : PARA;
    if (!set && s.type !== 'unit') essays = mix(['A', 'B'].flatMap(f => sets['g' + s.g + '|final|' + f].essays).filter(e => !/grandfather|Platform 2/.test(e.q)), r).slice(0, s.g === 12 ? 4 : 3);
    parts.push({ kind: 'essay', essays, marks: plan.essay, words: s.type === 'final' && s.g === 9 ? 250 : s.g === 11 && s.type === 'final' ? 400 : plan.words, para: plan.essay === 10 });
    return JSON.parse(JSON.stringify({ minutes: plan.minutes, parts }));
  };
  MS.examCat = q => q.cat || ['K', 'T', 'T', 'C'][q.level];

  /* 글쓰기 채점: OCDSB 12학년 공통시험 안내서의 비율 (지식 5, 사고 20, 의사소통 20, 적용 5) */
  MS.RUBRIC = [
    { cat: 'K', share: 0.1, name: L('글과 개념에 대한 이해', 'Knowledge of the text, ideas and concepts') },
    { cat: 'T', share: 0.4, name: L('논지, 근거, 분석', 'Thesis, evidence and analysis') },
    { cat: 'C', share: 0.4, name: L('구성, 문체, 문법과 맞춤법', 'Organization, style and conventions') },
    { cat: 'A', share: 0.1, name: L('글의 형식과 과제에 맞게 쓰기', 'Use of essay or paragraph form to answer the prompt') }];
  MS.RATING = [[0, '0', L('없음', 'Absent')], [0.4, 'R', L('부족함', 'Insufficient')], [0.55, '1', L('제한적', 'Limited')], [0.65, '2', L('어느 정도', 'Some, adequate')], [0.75, '3', L('상당함 (주 기준)', 'Considerable (provincial standard)')], [0.88, '4', L('철저함', 'Thorough')], [1, '4+', L('뛰어남', 'Outstanding')]];
  MS.CATS = { K: L('지식과 이해', 'Knowledge & Understanding'), T: L('사고', 'Thinking'), C: L('의사소통', 'Communication'), A: L('적용', 'Application') };
  const near = x => Math.round(x * 10) / 10;
  /* 영역마다 [얻은 점수, 전체]. st: { mc:{'부.번':고른 것}, pts:{'부.번.줄':1}, rate:{K:단계} } */
  MS.examTally = (paper, st) => {
    const o = { K: [0, 0], T: [0, 0], C: [0, 0], A: [0, 0] };
    paper.parts.forEach((p, i) => {
      (p.items || []).forEach((q, j) => { const c = o[MS.examCat(q)]; c[1]++; if (st && st.mc[i + '.' + j] === q.answer) c[0]++; });
      (p.tasks || []).forEach((q, j) => q.pts.forEach((_, k) => { o[q.cat][1]++; if (st && st.pts[i + '.' + j + '.' + k]) o[q.cat][0]++; }));
      if (p.essays) MS.RUBRIC.forEach(x => { o[x.cat][1] += p.marks * x.share; if (st && st.rate[x.cat] !== undefined) o[x.cat][0] += MS.RATING[st.rate[x.cat]][0] * p.marks * x.share; });
    });
    Object.values(o).forEach(c => { c[0] = near(c[0]); c[1] = near(c[1]); });
    return o;
  };
  MS.examSum = o => Object.values(o).reduce((a, c) => [near(a[0] + c[0]), near(a[1] + c[1])], [0, 0]);
})(typeof window !== 'undefined' ? window : globalThis);
