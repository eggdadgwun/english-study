/* 단어 카드: 외우는 법과 예문 / memory tips and examples for the cards
   쓰는 형식 (js/content/words*.js):  단어 | 외우는 법 // tip | 예문 | 예문 | 예문
   예문은 셋, 모두 그 단어가 들어간 문장 */
(function (G) {
  const MS = G.MS, tips = {};
  MS.tips = text => text.trim().split('\n').forEach(l => {
    const [w, tip, ...ex] = l.split(' | ').map(x => x.trim());
    if (!tip || tips[w]) throw new Error('외우는 법 줄: ' + l);
    tips[w] = { tip: MS.two(tip), ex };
  });
  /* 문학 용어: 예문 셋(용어가 들어간 문장)과 보기 둘(그 기법이 쓰인 문장) */
  MS.termTips = text => text.trim().split('\n').forEach(l => {
    const [w, tip, ...ex] = l.split(' | ').map(x => x.trim()), t = MS.terms.find(x => x.w === w);
    if (!t || ex.length !== 5) throw new Error('용어 줄: ' + l);
    t.tip = MS.two(tip); t.use = ex.slice(0, 3); t.show = ex.slice(3);
  });
  MS.tipOf = w => tips[w];
  MS.tipWords = () => Object.keys(tips);

  /* 바뀐 꼴: -s, -ed, -ing 과 불규칙 */
  const ODD = 'dial:dialled,dialling panic:panicked bear:bore,borne begin:began bind:bound break:broke,broken burst:burst cling:clung deal:dealt dig:dug drag:dragged feed:fed fold:folds forbid:forbade,forbidden forgive:forgave,forgiven forsake:forsook freeze:froze,frozen hide:hid,hidden kneel:knelt lead:led overtake:overtook shrink:shrank,shrunk sink:sank,sunk speak:spoke spring:sprang,sprung steal:stole,stolen sweep:swept swear:swore,sworn take:took,taken tread:trod,trodden weave:wove,woven weep:wept withdraw:withdrew,withdrawn wring:wrung thief:thieves calf:calves strive:strove seize:seized bury:buried overrule:overruled cast:cast'.split(' ').reduce((o, x) => { const [a, b] = x.split(':'); o[a] = b.split(','); return o; }, {});
  const shapes = w => {
    const f = [w, w + 's', w + 'es', w + 'ed', w + 'ing', ...(ODD[w] || [])], z = w.slice(-1);
    if (z === 'e') f.push(w + 'd', w.slice(0, -1) + 'ing');
    if (/[^aeiou]y$/.test(w)) f.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied');
    if (/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) f.push(w + z + 'ed', w + z + 'ing');
    return f;
  };
  const clean = s => s.toLowerCase().replace(/’/g, "'"), base = w => clean(w).replace(/ \(.*\)/, '');
  MS.wordRe = w => { const [a, ...b] = base(w).split(' '); return new RegExp('(?<![A-Za-z])(' + shapes(a).map(x => x + (b.length ? ' ' + b.join(' ') : '')).sort((x, y) => y.length - x.length).join('|') + ')(?![A-Za-z])', 'i'); };
  /* 학년 단어 묶음. 같은 단어는 한 장으로 */
  MS.deck = g => { const m = new Map(); MS.units.filter(u => u.g === g).forEach(u => MS.sets(u).forEach(x => x.words.forEach(w => { const o = m.get(w.w); if (o) o.from.push(x.id); else m.set(w.w, { w: w.w, ko: w.ko, en: w.en, g, from: [x.id] }); }))); return [...m.values()]; };

  /* 게임과 시험에 쓰는 문제. kind: mean(단어→뜻), word(뜻→단어), fill(빈칸, 뜻을 힌트로) */
  /* 예 하나가 둘 다에 맞을 수 있는 용어. 함께 보기로 내지 않음 */
  const BLUR = ['imagery simile metaphor personification hyperbole alliteration mood symbolism', 'metaphor allusion symbolism', 'irony foreshadowing', 'dramatic irony foreshadowing', 'verbal irony tone hyperbole', 'paradox irony antithesis', 'climax mood', 'narrator protagonist tone', 'soliloquy protagonist tragic flaw', 'tragic flaw irony', 'thesis theme'].map(l => MS.terms.map(t => t.w).filter(w => (' ' + l + ' ').includes(' ' + w + ' ')));
  const senses = c => c.ko.split(/[,;]/).map(x => x.replace(/\(.*?\)/g, '').trim());
  const clash = (a, b) => a.w === b.w || a.d.en === b.d.en || senses(a).some(x => senses(b).includes(x)) || (a.term && MS.nearTerms.concat(BLUR).some(n => n.includes(a.w) && n.includes(b.w)));
  MS.quizItem = (c, pool, kind) => {
    const others = []; for (const x of MS.shuffle(pool)) { if (!clash(c, x) && !others.some(o => clash(o, x))) others.push(x); if (others.length === 3) break; }
    const picks = MS.shuffle([c, ...others]), item = { c, kind, picks, answer: picks.indexOf(c) };
    if (kind === 'fill') { const s = MS.shuffle(c.list())[0]; item.s = s.replace(new RegExp(MS.wordRe(c.w).source, 'gi'), '_____'); }
    return item;
  };
  /* 카드 한 묶음: 'terms' 또는 학년 */
  MS.cards = k => (k === 'terms'
    ? MS.terms.map(t => ({ key: 't:' + t.w, w: t.w, ko: t.ko, d: t.d, term: true, tip: t.tip, show: t.show, list: () => t.use }))
    : MS.deck(+k).map(w => ({ key: 'w:' + w.w, w: w.w, ko: w.ko, d: MS.L(w.en, w.en), tip: (tips[w.w] || {}).tip, list: () => (tips[w.w] || { ex: [] }).ex })));
})(typeof window !== 'undefined' ? window : globalThis);
