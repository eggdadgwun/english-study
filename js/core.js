/* 공통 도구 + 콘텐츠 읽기 / shared helpers and content parser
   단원 쓰는 형식 (js/content/g*.js):
   @ id | 학년 | 아이콘 | 한국어 제목 | English title
   # 개념 제목 // Concept title        - 설명 // explanation        > 영어 예시
   P kind | 지문 제목                  다음 줄부터 문단. dialogue 는 "이름: 말", poem 은 한 줄이 시 한 행
   Q1~Q3 질문 | 정답 | 오답 | 오답 | 오답 | 해설 // explanation   (1 사실, 2 추론, 3 연결·표현)
   G 문장·문법 질문 (형식은 Q와 같음)
   W word | 한국어 뜻 | English meaning
   T 글틀 | 과제 // task               M 모범 글 문단 */
(function (G) {
  const MS = G.MS = G.MS || {};
  const L = (ko, en) => ({ ko, en });
  const two = s => { const [ko, en] = s.split(' // '); return L(ko.trim(), (en || ko).trim()); };
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* 문장 나누기. Mr. / a.m. 같은 줄임말에서는 끊지 않음 */
  const ABBR = /(?:\b(?:Mr|Mrs|Ms|Dr|St|vs|etc|No|Jr|Sr)|\b[ap]\.m|\b[A-Z])\.$/;
  const sentences = text => {
    const out = []; let from = 0;
    for (const m of text.matchAll(/[.!?…]+["”’)]*\s+(?=["“‘(]?[A-Z0-9])/g)) {
      const end = m.index + m[0].length, part = text.slice(from, end).trim();
      if (ABBR.test(part)) continue;
      out.push(part); from = end;
    }
    const rest = text.slice(from).trim(); if (rest) out.push(rest);
    return out;
  };
  /* 지문 → 소리 내어 읽을 조각. who: 대화에서 말하는 사람 번호 */
  const passage = (kind, title, lines) => {
    const names = [];
    const paras = lines.map(line => {
      const m = kind === 'dialogue' && /^([A-Z][\w. ]{0,20}): (.+)$/.exec(line);
      if (m && !names.includes(m[1])) names.push(m[1]);
      return { name: m ? m[1] : '', who: m ? names.indexOf(m[1]) : 0, s: kind === 'poem' ? [line] : sentences(m ? m[2] : line) };
    });
    return { kind, title, paras, words: lines.join(' ').split(/\s+/).length };
  };
  const question = (line, id, level) => {
    const p = line.split(' | ').map(s => s.trim());
    if (p.length !== 6) throw new Error(id + ' 문제 칸 수 ' + p.length + ': ' + line);
    return { id, level, q: p[0], choices: p.slice(1, 5), answer: 0, explain: two(p[5]) };
  };

  MS.units = MS.units || [];
  MS.passages = MS.passages || {};
  MS.items = MS.items || {};
  const read = (text, base) => {
    const u = Object.assign({ topics: [], qs: [], words: [], model: [] }, base); let p = null;
    const close = () => { if (p) { u.passage = passage(p.kind, p.title, p.lines); p = null; } };
    for (const raw of text.split('\n')) {
      const line = raw.trim(); if (!line) continue;
      const m = /^(@|#|-|>|A(?= .*[가-힣])|P|Q[123]|G|W|T|M) (.+)$/.exec(line);
      if (!m || (p && m[1] === '-')) { if (!p) throw new Error('알 수 없는 줄: ' + line); p.lines.push(line); continue; }
      const [, k, v] = m, f = v.split(' | ').map(s => s.trim()); close();
      if (k === '@') Object.assign(u, { id: f[0], g: +f[1], icon: f[2], title: L(f[3], f[4]) });
      else if (k === '#') u.topics.push({ h: two(v), body: [], ex: [] });
      else if (k === '-') u.topics.at(-1).body.push(two(v));
      else if (k === '>') u.topics.at(-1).ex.push(v);
      else if (k === 'A') u.about = two(v);
      else if (k === 'P') p = { kind: f[0], title: f[1], lines: [] };
      else if (k === 'W') u.words.push({ w: f[0], ko: f[1], en: f[2] });
      else if (k === 'T') u.task = { frame: f[0], q: two(f[1]) };
      else if (k === 'M') u.model.push(v);
      else u.qs.push(question(v, u.id + ':' + u.qs.length, k === 'G' ? 3 : +k[1] - 1));
    }
    close();
    if (u.passage) MS.passages[u.id] = u.passage;
    u.qs.forEach(q => { q.unit = u.id; if (q.level < 3) q.pid = u.id; MS.items[q.id] = q; });
    return u;
  };
  MS.add = text => text.split(/\n(?=@ )/).filter(s => s.trim()).forEach(t => MS.units.push(read(t.trim(), { more: [] })));
  /* 추가 지문: "+ 단원 id" 또는 "+ 단원 id | mid(중급), high(고급), book(수업 작품)" 뒤에 A(작품 안내), P, Q, W. 수업 작품은 시험에 내지 않음. 지문 id 는 g7u1.2 처럼 단원 뒤에 번호가 붙음 */
  MS.addMore = text => text.split(/\n(?=\+ )/).filter(s => s.trim()).forEach(t => {
    const [head, ...rest] = t.trim().split('\n'), [id, lv] = head.slice(2).split('|').map(x => x.trim()), u = MS.unit(id);
    const s = read(rest.join('\n'), { id: u.id + '.' + (u.more.length + 2) });
    s.lv = lv || ''; s.qs.forEach(q => { q.unit = u.id; }); u.more.push(s);
  });
  /* 마인드맵: 쓰는 형식은 js/content/maps.js 맨 위에 있습니다. */
  MS.maps = {};
  MS.addMaps = text => text.split(/\n(?=@ )/).filter(s => s.trim()).forEach(t => {
    const [head, ...rest] = t.trim().split('\n'), id = head.slice(2).trim(), m = MS.maps[id] = { 1: [], 2: [], G: [], steps: [] };
    for (const line of rest.map(s => s.trim()).filter(Boolean)) {
      const k = line[0], v = line.slice(2).trim();
      if (!/^[12GEQSA] /.test(line)) throw new Error(id + ' 마인드맵에서 알 수 없는 줄: ' + line);
      if (k === 'S') m.steps.push(two(v));
      else if (k === 'E' || k === 'Q' || k === 'A') m[{ E: 'text', Q: 'ask', A: 'answer' }[k]] = v;
      else { const [b, ex] = v.split(' > '); m[k].push({ t: two(b), ex: (ex || '').trim() }); }
    }
  });
  /* 단원의 지문 묶음 전체. 첫 지문은 단원 자체 */
  MS.sets = u => [u, ...u.more];
  MS.unit = id => MS.units.find(u => u.id === id);
  Object.assign(MS, { L, two, shuffle, sentences, passage, read });
})(typeof window !== 'undefined' ? window : globalThis);
