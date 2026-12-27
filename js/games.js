/* 단어 카드, 단어 게임, 카드 시험 / flashcards, word games and the card test
   app.js 가 도구(x)를 넘겨 부름 */
(function (G) {
  const MS = G.MS;
  MS.cardRoom = x => {
    const { app, T, P, esc, fmt, me, save, work, on, click, say, clock, stop, confetti, GRADES } = x, A = MS.art, $ = id => document.getElementById(id);
    let deck = 'terms', queue = [], flip = false, hint = false, tab = 'cards', scope = 'all', g = null, cache = {};
    const all = () => cache[deck] || (cache[deck] = MS.cards(deck)), known = c => !!me().known[c.key], mean = c => T(c.ko, c.d.en);
    const refill = () => { queue = MS.shuffle(all().filter(c => !known(c))); flip = hint = false; };
    const best = k => (me().games || {})[deck + '|' + k];
    /* 기록을 넘으면 true. low: 작을수록 좋은 기록 */
    const keep = (k, v, low) => { const d = me(), b = best(k), up = b === undefined || (low ? v < b : v > b); d.games = d.games || {}; if (up) { d.games[deck + '|' + k] = v; save(); } return up; };
    const pool = () => { const k = all().filter(known); return scope === 'known' && k.length >= 8 ? k : all(); };
    const PAW = A.pic('paw');
    const say1 = (t, big) => '<button class="hear" data-say="' + esc(t) + '" aria-label="' + T('듣기', 'Listen') + '">' + A.ic('sound') + (big ? ' ' + T('듣기', 'Listen') : '') + '</button>';
    const glow = (c, s) => { const m = MS.wordRe(c.w).exec(s); return m ? esc(s.slice(0, m.index)) + '<mark>' + esc(m[0]) + '</mark>' + esc(s.slice(m.index + m[0].length)) : esc(s); };
    const tipBox = c => (c.tip ? '<div class="tipbox"><b>' + A.pic('brain') + ' ' + T('이렇게 외워요', 'How to remember it') + '</b><p>' + fmt(c.tip) + '</p></div>' : '');
    const back = c => '<b class="ko">' + esc(c.ko) + '</b><p>' + fmt(c.d) + '</p>' + (T(1, 0) && c.d.en !== c.d.ko ? '<p class="muted small" lang="en">' + esc(c.d.en) + '</p>' : '') + tipBox(c) +
      '<h5>' + A.pic('paper') + ' ' + T('예문', 'Examples') + '</h5><ol class="exs" lang="en">' + c.list().map(s => '<li><span>' + glow(c, s) + '</span>' + say1(s) + '</li>').join('') + '</ol>' + (c.show ? '<h5>' + A.pic('lens') + ' ' + T('실제로는 이런 모습이에요', 'What it looks like') + '</h5><ul class="looks" lang="en">' + c.show.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '');

    const top = () => '<div class="tabs grades decks"><button data-deck="terms" class="' + (deck === 'terms' ? 'on' : '') + '">' + A.ic('mask') + ' ' + T('문학 용어', 'Literary terms') + '</button>' + GRADES.map(n => '<button data-deck="' + n + '" class="' + (deck === String(n) ? 'on' : '') + '">G' + n + '</button>').join('') + '</div>' +
      '<div class="tabs"><button data-room="cards" class="' + (tab === 'cards' ? 'on' : '') + '">' + A.ic('cards') + ' ' + T('카드 외우기', 'Learn') + '</button><button data-room="games" class="' + (tab === 'games' ? 'on' : '') + '">' + A.ic('pad') + ' ' + T('게임·시험', 'Games and test') + '</button></div>';
    const bindTop = () => { click('[data-deck]', b => { deck = b.dataset.deck; open(); }); click('[data-room]', b => { tab = b.dataset.room; open(); }); };
    const bindSay = () => click('[data-say]', (b, e) => { e.stopPropagation(); say(b.dataset.say); });

    /* ---------- 카드 ---------- */
    function cards() {
      const n = all().length, k = all().filter(known).length, c = queue[0];
      app.innerHTML = top() + '<p class="muted center">' + T('외운 카드 ', 'Known ') + k + ' / ' + n + '</p><span class="bar"><i style="width:' + Math.round(100 * k / n) + '%"></i></span>' +
        (!c ? '<section class="card center">' + A.raccoon('cheer') + '<h4>' + T('이 카드를 모두 외웠어요!', 'You know every card!') + '</h4><div class="actions mid"><button class="primary" data-room="games">' + A.ic('pad') + ' ' + T('게임으로 확인하기', 'Check with a game') + '</button><button id="redo">' + T('처음부터 다시', 'Start over') + '</button></div></section>'
          : !flip ? '<button class="card flash" id="flip"><strong lang="en">' + esc(c.w) + '</strong><span class="muted">' + T('뜻을 떠올린 뒤 눌러 보세요', 'Recall the meaning, then tap') + '</span></button>' + (hint ? '<section class="card">' + tipBox(c) + '</section>' : '') + '<div class="actions mid">' + say1(c.w, true) + (c.tip && !hint ? '<button id="hint">' + A.ic('brain') + ' ' + T('외우는 법 먼저 보기', 'Show the memory tip') + '</button>' : '') + '</div>'
            : '<section class="card flash open"><strong lang="en">' + esc(c.w) + '</strong>' + back(c) + '</section><div class="actions mid stick">' + say1(c.w) + '<button class="warn" id="later">' + A.ic('redo') + ' ' + T('다시 볼래요', 'Again') + '</button><button class="primary" id="know">' + A.ic('check') + ' ' + T('알아요', 'I know it') + '</button></div>');
      bindTop(); bindSay();
      on('flip', () => { flip = true; cards(); }); on('hint', () => { hint = true; cards(); });
      const next = () => { flip = hint = false; cards(); window.scrollTo(0, 0); };
      on('later', () => { queue.push(queue.shift()); next(); });
      on('know', () => { me().known[c.key] = 1; work(1); queue.shift(); next(); });
      on('redo', () => { all().forEach(v => delete me().known[v.key]); save(); refill(); cards(); });
    }

    /* ---------- 게임 고르기 ---------- */
    const GAMES = {
      rush: [A.pic('bolt'), '번개 퀴즈', 'Lightning quiz', '60초 동안 뜻 맞히기. 연속으로 맞히면 점수가 커져요', '60 seconds. Streaks score more', v => v + T('점', ' pts')],
      match: [A.pic('puzzle'), '짝 맞추기', 'Memory match', '뒤집힌 카드에서 단어와 뜻의 짝을 찾아요', 'Flip cards to pair each word with its meaning', v => v + T('번 만에', ' tries')],
      spell: [A.pic('letters'), '글자 맞추기', 'Spelling scramble', '뜻을 보고 흩어진 글자를 순서대로 눌러요', 'See the meaning, then tap the letters in order', v => v + ' / 6'],
      test: [A.pic('cup'), '카드 시험', 'Card test', '15문제. 너구리가 보물까지 달려요. 틀린 단어는 카드로 돌아가요', '15 questions. Help the raccoon reach the treasure. Missed words go back to your cards', v => v + ' / 15']
    };
    function lobby() {
      const k = all().filter(known).length;
      app.innerHTML = top() + '<section class="hero">' + A.raccoon('happy') + '<div><div class="bubble">' + T('어떤 게임으로 단어를 잡아 볼까?', 'Which game shall we play?') + '</div></div></section><div class="levels"><button data-scope="all" class="' + (scope === 'all' ? 'on' : '') + '">' + T('모든 단어 ', 'All words ') + '<small>' + all().length + '</small></button><button data-scope="known" class="' + (scope === 'known' ? 'on' : '') + '"' + (k < 8 ? ' disabled' : '') + '>' + T('외운 단어만 ', 'Known words ') + '<small>' + (k < 8 ? T('8개부터', 'from 8') : k) + '</small></button></div><div class="games">' +
        Object.entries(GAMES).map(([id, v]) => '<button class="card game ' + id + '" data-game="' + id + '"><i>' + v[0] + '</i><b>' + T(v[1], v[2]) + '</b><small>' + T(v[3], v[4]) + '</small><em>' + (best(id) === undefined ? T('첫 도전!', 'Try it!') : A.pic('crown') + ' ' + T('최고 기록 ', 'Best ') + v[5](best(id))) + '</em></button>').join('') + '</div>';
      bindTop(); click('[data-scope]', b => { scope = b.dataset.scope; lobby(); }); click('[data-game]', b => play(b.dataset.game));
    }
    const play = id => { stop(); g = { id }; ({ rush, match, spell, test })[id](); window.scrollTo(0, 0); };
    const bar = right => '<div class="actions gbar"><button id="quit">✕ ' + T('그만하기', 'Quit') + '</button><span>' + right + '</span></div>';
    const bindQuit = () => on('quit', () => { stop(); g = null; lobby(); });
    /* 그 사이 다른 화면으로 갔으면 아무것도 하지 않음 */
    const soon = (f, ms) => { const mine = g; setTimeout(() => { if (g === mine && app.querySelector('#quit')) f(); }, ms); };
    function finish(o) {
      const id = g.id, record = keep(id, o.value, o.low); stop(); g = null; work(Math.min(10, o.work)); if (o.stars === 3 || record) confetti();
      app.innerHTML = '<section class="card center">' + A.raccoon(o.stars >= 2 ? 'cheer' : 'happy') + A.trophy(o.stars) + '<p class="score">' + GAMES[id][5](o.value) + '</p>' + (record ? '<p><mark>' + A.pic('crown') + ' ' + T('새 최고 기록!', 'New best!') + '</mark></p>' : '') + '<p>' + o.text + '</p><div class="actions mid"><button class="primary" id="more">' + A.ic('redo') + ' ' + T('한 판 더', 'Play again') + '</button><button id="out">' + A.ic('pad') + ' ' + T('다른 게임', 'Other games') + '</button></div></section>' +
        (o.missed && o.missed.length ? '<section class="card"><h4>' + A.ico('pin') + T('다시 볼 단어', 'Words to review') + '</h4>' + o.missed.map(c => '<div class="miss"><p><b lang="en">' + esc(c.w) + '</b> ' + say1(c.w) + ' ' + esc(mean(c)) + '</p>' + (c.tip ? '<p class="muted">' + A.pic('brain') + ' ' + fmt(c.tip) + '</p>' : '') + '</div>').join('') + '</section>' : '');
      bindSay(); on('more', () => play(id)); on('out', lobby); window.scrollTo(0, 0);
    }
    const uniq = l => [...new Set(l)];

    /* 문제 하나. 뜻 고르기, 단어 고르기, 빈칸 */
    const ask = q => (q.kind === 'mean' ? '<p class="gq"><strong lang="en">' + esc(q.c.w) + '</strong> ' + say1(q.c.w) + '</p>'
      : q.kind === 'word' ? '<p class="gq"><b>' + esc(mean(q.c)) + '</b></p><p class="muted">' + T('어떤 단어일까요?', 'Which word is it?') + '</p>'
        : '<p class="gq" lang="en">' + esc(q.s) + '</p><p class="muted">' + T('빈칸의 뜻: ', 'Missing word: ') + esc(mean(q.c)) + '</p>') +
      '<div class="choices">' + q.picks.map((c, i) => '<button data-pick="' + i + '"' + (q.kind === 'mean' ? '' : ' lang="en"') + '><em>' + (i + 1) + '</em><span>' + esc(q.kind === 'mean' ? mean(c) : c.w) + '</span></button>').join('') + '</div>';
    const reveal = (q, i) => { app.querySelectorAll('[data-pick]').forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add('good'); else if (k === i) b.classList.add('bad'); }); };

    /* ---------- 번개 퀴즈 ---------- */
    function rush() {
      Object.assign(g, { list: MS.shuffle(pool()), i: 0, score: 0, run: 0, top: 0, right: 0, missed: [], end: Date.now() + 60000 });
      app.innerHTML = '<div id="game"></div>';
      const end = () => { if (g && g.id === 'rush') finish({ value: g.score, work: g.right, stars: g.right >= 20 ? 3 : g.right >= 12 ? 2 : g.right >= 6 ? 1 : 0, text: T('맞힌 단어 ' + g.right + '개 · 최고 연속 ' + g.top + '개', g.right + ' correct · best streak ' + g.top), missed: uniq(g.missed).slice(0, 10) }); };
      const draw = () => {
        if (g.i && g.i % g.list.length === 0) g.list = MS.shuffle(g.list);
        const q = MS.quizItem(g.list[g.i % g.list.length], all(), g.i % 2 ? 'word' : 'mean');
        $('game').innerHTML = bar('<b id="clock"></b> <b class="pts">' + g.score + '</b>' + (g.run > 1 ? ' <b class="combo">' + A.pic('flame') + ' x' + g.run + '</b>' : '')) + '<section class="card q">' + ask(q) + '</section>';
        const left = Math.max(0, Math.round((g.end - Date.now()) / 1000)); $('clock').innerHTML = A.ic('clock') + ' ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); bindQuit(); bindSay();
        click('[data-pick]', b => {
          const i = +b.dataset.pick, ok = i === q.answer; reveal(q, i);
          if (ok) { g.run++; g.right++; g.top = Math.max(g.top, g.run); g.score += 10 + Math.min(10, 2 * (g.run - 1)); } else { g.run = 0; g.missed.push(q.c); }
          g.i++; soon(draw, ok ? 280 : 1100);
        });
      };
      draw(); clock(g.end, end);
    }

    /* ---------- 짝 맞추기 ---------- */
    function match() {
      const six = []; for (const c of MS.shuffle(pool())) { if (!six.some(o => mean(o) === mean(c))) six.push(c); if (six.length === 6) break; }
      const tiles = MS.shuffle(six.flatMap(c => [{ c, t: c.w, en: 1 }, { c, t: mean(c) }])); let open1 = null, busy = false, tries = 0, left = six.length;
      app.innerHTML = bar(T('뒤집은 횟수 ', 'Tries ') + '<b id="tries">0</b>') + '<div class="tiles">' + tiles.map((t, i) => '<button class="tile" data-tile="' + i + '" aria-label="' + T('카드 ', 'Card ') + (i + 1) + '">' + PAW + '</button>').join('') + '</div><p class="muted center">' + T('단어와 뜻이 짝이에요. 자리를 잘 기억하세요!', 'Pair each word with its meaning. Remember where they are!') + '</p>';
      bindQuit();
      const show = (b, t, v) => { b.classList.toggle('up', v); b.innerHTML = v ? '<span' + (t.en ? ' lang="en"' : '') + '>' + esc(t.t) + '</span>' : PAW; if (v) b.removeAttribute('aria-label'); else b.setAttribute('aria-label', T('카드', 'Card')); };
      click('[data-tile]', b => {
        const t = tiles[+b.dataset.tile]; if (busy || b.classList.contains('up')) return; show(b, t, true);
        if (!open1) { open1 = [b, t]; return; }
        const [b0, t0] = open1; open1 = null; $('tries').textContent = ++tries;
        if (t0.c === t.c) { [b0, b].forEach(z => z.classList.add('done')); say(t.c.w); if (!--left) soon(() => finish({ value: tries, low: true, work: 6, stars: tries <= 10 ? 3 : tries <= 14 ? 2 : 1, text: T('여섯 짝을 모두 찾았어요!', 'You found all six pairs!') }), 700); return; }
        busy = true; soon(() => { show(b0, t0, false); show(b, t, false); busy = false; }, 1100);
      });
    }

    /* ---------- 글자 맞추기 ---------- */
    function spell() {
      const list = MS.shuffle(pool().filter(c => /^[a-z]{4,12}$/.test(c.w))), src = list.length >= 6 ? list : MS.shuffle(all().filter(c => /^[a-z]{4,12}$/.test(c.w)));
      Object.assign(g, { list: src.slice(0, 6), i: 0, right: 0, missed: [] });
      const draw = () => {
        const c = g.list[g.i]; if (!c) return finish({ value: g.right, work: g.right, stars: g.right === 6 ? 3 : g.right >= 4 ? 2 : g.right >= 2 ? 1 : 0, text: T('도움 없이 한 번에 맞힌 단어예요.', 'Words spelled first try, with no help.'), missed: g.missed });
        let letters = MS.shuffle([...c.w]); for (let k = 0; k < 9 && letters.join('') === c.w; k++) letters = MS.shuffle(letters);
        const put = []; let clean = true;
        app.innerHTML = bar((g.i + 1) + ' / ' + g.list.length + ' · ' + A.pic('star') + ' ' + g.right) + '<section class="card center"><p class="gq"><b>' + esc(mean(c)) + '</b></p>' + (c.ko !== c.d.en && T(1, 0) ? '<p class="muted small">' + fmt(c.d) + '</p>' : '') + '<div class="slots" lang="en">' + letters.map(() => '<i></i>').join('') + '</div><div class="letters" lang="en">' + letters.map((l, i) => '<button data-l="' + i + '">' + l + '</button>').join('') + '</div><div class="actions mid"><button id="undo">' + A.ic('back') + ' ' + T('지우기', 'Undo') + '</button><button id="help">' + A.ic('bulb') + ' ' + T('한 글자', 'One letter') + '</button>' + say1(c.w, true) + '</div><div id="after"></div></section>';
        const slots = app.querySelectorAll('.slots i'), keys = app.querySelectorAll('[data-l]');
        const paint = () => slots.forEach((s, i) => { s.textContent = put[i] === undefined ? '' : letters[put[i]]; });
        const press = i => {
          if (put.length >= letters.length || keys[i].disabled) return; put.push(i); keys[i].disabled = true; paint(); if (put.length < letters.length) return;
          if (put.map(k => letters[k]).join('') === c.w) {
            app.querySelector('.slots').classList.add('good'); if (clean) g.right++; else g.missed.push(c); ['undo', 'help'].forEach(k => { $(k).disabled = true; }); say(c.w);
            $('after').innerHTML = tipBox(c) + '<button class="primary wide" id="next">' + T('다음', 'Next') + ' →</button>'; on('next', () => { g.i++; draw(); }); $('next').scrollIntoView({ block: 'nearest' });
          } else { clean = false; const s = app.querySelector('.slots'); s.classList.add('shake'); soon(() => { s.classList.remove('shake'); put.splice(0).forEach(k => { keys[k].disabled = false; }); paint(); }, 600); }
        };
        bindQuit(); bindSay(); click('[data-l]', b => press(+b.dataset.l));
        on('undo', () => { if (put.length && put.length < letters.length) { keys[put.pop()].disabled = false; paint(); } });
        /* 맞게 놓은 데까지 두고 다음 글자를 놓아 줌 */
        on('help', () => { if (put.length >= letters.length) return; clean = false; while (put.length && put.map(k => letters[k]).join('') !== c.w.slice(0, put.length)) keys[put.pop()].disabled = false; press(letters.findIndex((l, i) => l === c.w[put.length] && !keys[i].disabled)); });
      };
      draw();
    }

    /* ---------- 카드 시험 ---------- */
    function test() {
      const N = 15, kinds = ['mean', 'word', 'fill']; Object.assign(g, { qs: MS.shuffle(pool()).slice(0, N).map((c, i) => [c, kinds[i % 3]]), i: 0, right: 0, missed: [] });
      if (g.qs.length < N) { const have = g.qs.map(q => q[0]); g.qs = g.qs.concat(MS.shuffle(all().filter(c => !have.includes(c))).slice(0, N - have.length).map((c, i) => [c, kinds[i % 3]])); }
      const draw = () => {
        const it = g.qs[g.i]; if (!it) return finish({ value: g.right, work: g.right, stars: g.right >= 14 ? 3 : g.right >= 12 ? 2 : g.right >= 9 ? 1 : 0, text: (g.right >= 12 ? T('보물에 도착! 정말 잘 외웠어요.', 'Treasure reached! You know these words well.') : T('보물이 가까워요. 아래 단어를 보고 다시 도전!', 'So close to the treasure. Review the words below and try again!')), missed: g.missed });
        const q = MS.quizItem(it[0], all(), it[1]);
        app.innerHTML = bar((g.i + 1) + ' / ' + N) + '<div class="track" aria-hidden="true"><span style="left:' + Math.min(86, Math.round(86 * g.right / N)) + '%">' + A.raccoon('happy') + '</span><b>' + A.pic('gem') + '</b></div><section class="card q">' + ask(q) + '<div id="after"></div></section>';
        bindQuit(); bindSay();
        click('[data-pick]', b => {
          const i = +b.dataset.pick, ok = i === q.answer; reveal(q, i); g.i++;
          if (ok) { g.right++; app.querySelector('.track span').style.left = Math.min(86, Math.round(86 * g.right / N)) + '%'; soon(draw, 900); return; }
          g.missed.push(q.c); if (me().known[q.c.key]) { delete me().known[q.c.key]; save(); }
          $('after').innerHTML = '<p><b lang="en">' + esc(q.c.w) + '</b> = ' + esc(mean(q.c)) + '</p>' + tipBox(q.c) + '<button class="primary wide" id="next">' + T('다음', 'Next') + ' →</button>'; on('next', draw); $('next').scrollIntoView({ block: 'nearest' });
        });
      };
      draw();
    }

    const open = () => { stop(); g = null; if (tab === 'games') lobby(); else { refill(); cards(); } };
    return open;
  };
})(typeof window !== 'undefined' ? window : globalThis);
