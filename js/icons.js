/* 아이콘과 '내 기록' 화면의 그림. 모험 길·꽃밭·도장·메달·컵은 수학 앱과 같은 그림 / icons and record-page art */
(function (G) {
  const MS = G.MS, { C, svg, rect, circ, path, text, star, raccoon, avatar } = MS.art, K = C.ink, LG = MS.logArt = {};
  const S = (w = 3) => ({ stroke: K, 'stroke-width': w }), el = (x, y, rx, ry, f, more = '') => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + more + '/>';
  const put = (s, x, y, w, h) => s.replace('<svg ', '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w + '" height="' + h + '" ');
  const g = (x, y, k, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + s + '</g>';

  /* 작은 표지 그림 (0,0 이 가운데, 반지름 약 22) */
  const E = {
    sprout: path('M0 20V-2', '#2f9e6b', 'none', 5) + path('M0 2Q-4 -16 -21 -14Q-19 3 0 2Z', K, '#7ddc9b', 2.5) + path('M0 -3Q3 -21 20 -19Q19 -3 0 -3Z', K, C.green, 2.5) + path('M-15 21Q0 11 15 21Z', K, '#b97a4b', 2.5),
    pencil: '<g transform="rotate(40)">' + rect(-7, -22, 14, 9, C.pink, 3, S(2.5)) + rect(-7, -15, 14, 25, C.yellow, 0, S(2.5)) + path('M-7 10H7L0 24Z', K, '#ffe9c9', 2.5) + path('M-2.6 19H2.6L0 24Z', K, K, 1) + path('M0 -14V9', '#e5a100', 'none', 2) + '</g>',
    rocket: '<g transform="rotate(35)">' + path('M-6 14Q0 31 6 14Z', K, C.orange, 2.5) + path('M-9 3L-18 16L-8 13ZM9 3L18 16L8 13Z', K, C.red, 2.5) + path('M0 -25Q15 -9 9 14H-9Q-15 -9 0 -25Z', K, C.white, 2.5) + path('M0 -25Q8 -17 10 -9H-10Q-8 -17 0 -25Z', K, C.red, 2.5) + circ(0, -1, 5, C.sky, S(2.5)) + '</g>',
    gem: path('M-13 -16H13L23 -4L0 21L-23 -4Z', K, '#7fd4ff', 2.5) + path('M-13 -16L-7 -4L0 21L7 -4L13 -16M-23 -4H23M-7 -4L0 -16L7 -4', K, 'none', 2) + path('M-15 -10L-18 -6', C.white, 'none', 3),
    flame: path('M0 -24Q3 -12 12 -5Q20 4 15 14Q10 23 0 23Q-10 23 -15 14Q-19 4 -10 -5Q-7 -2 -6 1Q-3 -9 0 -24Z', K, C.orange, 2.5) + path('M0 0Q9 8 6 15Q3 20 0 20Q-4 20 -7 15Q-9 9 0 0Z', 'none', C.yellow, 0),
    paper: '<g transform="rotate(-6)">' + rect(-16, -21, 32, 42, C.white, 4, S(2.5)) + path('M-9 -12H9M-9 -5H4', C.grey, 'none', 3) + path('M-9 8L-2 15L11 0', C.green, 'none', 5) + '</g>',
    star: star(0, 1, 24, C.yellow, { ...S(2.5), 'stroke-linejoin': 'round' }) + circ(-5, 0, 2, K) + circ(5, 0, 2, K) + path('M-4 5q4 4 8 0', K, 'none', 2),
    crown: path('M-22 14L-24 -11L-11 0L0 -19L11 0L24 -11L22 14Z', K, C.yellow, 2.5) + circ(-24, -12, 3.5, C.pink, S(2)) + circ(24, -12, 3.5, C.pink, S(2)) + circ(0, -20, 3.5, C.blue, S(2)) + circ(0, 6, 4, C.red, S(2)),
    book: path('M0 -13Q-11 -21 -24 -16V14Q-11 9 0 17Q11 9 24 14V-16Q11 -21 0 -13Z', K, C.white, 2.5) + path('M0 -13V17M-18 -8Q-11 -10 -6 -6M-18 0Q-11 -2 -6 2M18 -8Q11 -10 6 -6M18 0Q11 -2 6 2', C.blue, 'none', 2.5),
    target: circ(-1, 1, 21, C.red, S(2.5)) + circ(-1, 1, 14, C.white) + circ(-1, 1, 7, C.red) + path('M-1 1L18 -18', K, 'none', 3) + path('M13 -20L15 -14L21 -13L25 -19L19 -20L18 -25Z', K, C.yellow, 2)
  };
  /* 제목 아이콘 */
  Object.assign(E, {
    cup: path('M-14 -14H-22Q-22 0 -10 2M14 -14H22Q22 0 10 2', K, 'none', 3) + path('M-15 -20H15V-6A15 15 0 0 1 -15 -6Z', K, C.yellow, 2.5) + path('M0 9V15', K, 'none', 5) + path('M-12 22L-9 14H9L12 22Z', K, '#b97a4b', 2.5) + star(0, -7, 7.5, C.white),
    palette: path('M2 -20C-14 -20 -24 -9 -23 3C-22 15 -11 21 -2 20C5 19 1 11 6 8C11 5 22 11 23 0C24 -12 14 -20 2 -20Z', K, '#ffe0cb', 2.5) + circ(-13, 1, 4, C.red) + circ(-9, -10, 4, C.yellow) + circ(3, -13, 4, C.green) + circ(14, -6, 4, C.blue),
    tulip: path('M0 22V-1', '#2f9e6b', 'none', 4) + path('M0 18Q-4 4 -18 3Q-16 16 0 18ZM0 18Q4 4 18 3Q16 16 0 18Z', K, '#7ddc9b', 2.5) + path('M-12 -18L-6 -12L0 -22L6 -12L12 -18V-9A12 11 0 0 1 -12 -9Z', K, C.pink, 2.5),
    paw: el(0, 9, 13, 11, '#a8683a') + el(-16, -3, 5.5, 7.5, '#a8683a') + el(16, -3, 5.5, 7.5, '#a8683a') + el(-6.5, -13, 5.5, 8, '#a8683a') + el(6.5, -13, 5.5, 8, '#a8683a') + el(0, 10, 7, 5.5, C.pink),
    medal: path('M-15 -23L-4 0L4 -3L-5 -23ZM15 -23L4 0L-4 -3L5 -23Z', K, C.blue, 2.5) + circ(0, 8, 13.5, C.yellow, S(2.5)) + star(0, 8, 8, C.white),
    map: path('M-23 -14L-8 -19L8 -14L23 -19V14L8 19L-8 14L-23 19Z', K, '#c9f2e1', 2.5) + path('M-8 -19V14M8 -14V19', K, 'none', 2) + path('M-18 10Q-12 0 -3 5T9 2', C.orange, 'none', 3, { 'stroke-dasharray': '1 6' }) + path('M13 5Q5 -4 7 -8A6.5 6.5 0 0 1 19 -8Q21 -4 13 5Z', K, C.red, 2) + circ(13, -7, 2.2, C.white)
  });
  /* 영어 앱에서 새로 그린 표지 */
  const book = (c, x, y, w, h) => rect(x, y, w, h, c, 3, S(2.5));
  Object.assign(E, {
    phones: path('M-18 6V-1A18 18 0 0 1 18 -1V6', K, 'none', 4) + rect(-23, 2, 11, 18, C.purple, 5, S(2.5)) + rect(12, 2, 11, 18, C.purple, 5, S(2.5)) + path('M-4 6V12M0 2V16M4 6V12', C.pink, 'none', 2.5),
    deck: '<g transform="rotate(-14)">' + rect(-20, -17, 24, 32, C.sky, 4, S(2.5)) + '</g><g transform="rotate(10)">' + rect(-6, -18, 25, 34, C.white, 4, S(2.5)) + star(6.5, -1, 9, C.yellow, S(2)) + '</g>',
    books: book(C.red, -20, 8, 40, 11) + book(C.yellow, -17, -4, 34, 12) + book(C.blue, -20, -16, 38, 12) + path('M-13 -10H-3M-10 2H2M-13 13.5H-3', C.white, 'none', 2.5),
    letters: rect(-23, -13, 21, 21, C.pink, 5, S(2.5)) + rect(2, -8, 21, 21, C.sky, 5, S(2.5)) + text(-12.5, 4, 'A', 17, C.white, 'middle', 800) + text(12.5, 8, 'b', 17, K, 'middle', 800),
    school: rect(-22, -4, 44, 24, C.cream, 2, S(2.5)) + path('M-13 -4L0 -15L13 -4V20H-13Z', K, C.peach, 2.5) + path('M0 -15V-24H10L7 -20.5L10 -17H0', K, C.red, 2.5) + rect(-4.5, 8, 9, 12, '#b97a4b', 2, S(2)) + circ(0, -1, 3.5, C.white, S(2)) + rect(-19, 3, 4, 6, C.sky, 1, S(1.5)) + rect(15, 3, 4, 6, C.sky, 1, S(1.5)),
    puzzle: path('M-18 -12H-6A6 6 0 1 1 5 -12H17V-1A6 6 0 1 1 17 10V20H-18V10A6 6 0 1 0 -18 -1Z', K, C.green, 2.5) + path('M-12 -6H-7', C.white, 'none', 3),
    brain: path('M-2 -17C-9 -22 -17 -16 -16 -10C-24 -7 -24 4 -18 7C-18 15 -8 20 -2 15ZM2 -17C9 -22 17 -16 16 -10C24 -7 24 4 18 7C18 15 8 20 2 15Z', K, C.pink, 2.5) + path('M-15 -9Q-9 -9 -9 -4M-18 7Q-11 7 -10 2M15 -9Q9 -9 9 -4M18 7Q11 7 10 2', K, 'none', 2),
    pin: path('M0 6V23', K, 'none', 3) + path('M-9 -20H9L6 -7L14 4V7H-14V4L-6 -7Z', K, C.red, 2.5) + path('M-3 -15V-7', C.white, 'none', 2.5),
    bolt: path('M5 -24L-16 4H-2L-6 24L16 -6H2Z', K, C.yellow, 2.5) + path('M0 -13L-7 -2', C.white, 'none', 2.5),
    pad: path('M-14 -11H14Q23 -11 24 3Q25 17 17 17Q12 17 9 9H-9Q-12 17 -17 17Q-25 17 -24 3Q-23 -11 -14 -11Z', K, C.purple, 2.5) + path('M-13 -6V4M-18 -1H-8', C.white, 'none', 3.5) + circ(10, 2, 3, C.yellow, S(1.5)) + circ(16, -4, 3, C.pink, S(1.5)),
    ok: circ(0, 0, 21, C.green, S(2.5)) + path('M-10 1L-3 8L11 -8', C.white, 'none', 5),
    no: circ(0, 0, 21, C.red, S(2.5)) + path('M-8 -8L8 8M8 -8L-8 8', C.white, 'none', 5),
    fix: '<g transform="rotate(45)">' + path('M-5 22V-4A11 11 0 0 1 -6 -23V-13H6V-23A11 11 0 0 1 5 -4V22Z', K, C.grey, 2.5) + '</g>',
    spark: path('M-3 -22Q0 -5 16 -1Q0 4 -3 21Q-6 4 -22 -1Q-6 -5 -3 -22Z', K, C.purple, 2.5) + path('M15 -23Q16 -15 23 -14Q16 -12 15 -5Q14 -12 7 -14Q14 -15 15 -23Z', K, C.yellow, 2),
    /* 단원과 글쓰기 */
    skate: path('M-13 -22H4V-9Q6 -3 17 -1Q21 1 20 8H-15Z', K, C.white, 2.5) + rect(-15, -23, 21, 7, C.pink, 3, S(2.5)) + path('M-1 -10H4M0 -5H6', C.blue, 'none', 2.5) + path('M-9 8V16M11 8V16', K, 'none', 2.5) + path('M-20 16H20Q24 16 24 12', '#7d879b', 'none', 4),
    bus: rect(-23, -16, 46, 29, C.yellow, 6, S(2.5)) + rect(-18, -11, 10, 10, C.sky, 2, S(2)) + rect(-5, -11, 10, 10, C.sky, 2, S(2)) + rect(9, -11, 9, 19, C.white, 2, S(2)) + path('M-22 4H8', C.orange, 'none', 3) + circ(-12, 14, 6, C.white, S(4)) + circ(12, 14, 6, C.white, S(4)),
    carrot: '<g transform="rotate(35)">' + path('M0 -9Q-10 -14 -9 -24Q-2 -20 0 -9ZM0 -9Q10 -14 9 -24Q2 -20 0 -9Z', K, C.green, 2.5) + path('M-10 -5Q0 -14 10 -5Q9 10 0 24Q-9 10 -10 -5Z', K, C.orange, 2.5) + path('M-7 1H-1M7 6H2M-4 11H0', K, 'none', 2) + '</g>',
    snow: [0, 60, 120].map(a => '<g transform="rotate(' + a + ')">' + path('M0 -23V23M-6 -20L0 -14L6 -20M-6 20L0 14L6 20', K, 'none', 6.5) + path('M0 -23V23M-6 -20L0 -14L6 -20M-6 20L0 14L6 20', '#7fd4ff', 'none', 3) + '</g>').join('') + circ(0, 0, 4.5, C.white, S(2)),
    chair: path('M-12 6V23M12 6V23', K, 'none', 5) + rect(-14, -23, 28, 23, '#e5a56c', 5, S(2.5)) + path('M-5 -17V-6M5 -17V-6', '#a8683a', 'none', 3) + rect(-18, -1, 36, 9, '#b97a4b', 4, S(2.5)),
    maple: path('M0 10V24', K, 'none', 3) + path('M0 -24L5 -14L11 -17L9 -5L16 -11L18 -6L24 -5L19 3L21 6L8 13H-8L-21 6L-19 3L-24 -5L-18 -6L-16 -11L-9 -5L-11 -17L-5 -14Z', K, C.red, 2.5) + path('M0 -10V10M0 8L-10 2M0 8L10 2', '#ffd3e0', 'none', 2),
    alarm: path('M-13 15L-18 22M13 15L18 22', K, 'none', 4) + circ(-14, -16, 7, C.orange, S(2.5)) + circ(14, -16, 7, C.orange, S(2.5)) + circ(0, 2, 19, C.red, S(2.5)) + circ(0, 2, 13, C.white, S(2)) + path('M0 -6V2L6 6', K, 'none', 3),
    camera: path('M-10 -11L-6 -19H6L10 -11Z', K, C.grey, 2.5) + rect(-23, -12, 46, 30, C.blue, 6, S(2.5)) + circ(0, 3, 11, C.white, S(2.5)) + circ(0, 3, 6.5, C.sky, S(2)) + circ(-2, 1, 2, C.white) + circ(17, -6, 2.5, C.yellow),
    brick: rect(-23, 5, 22, 13, C.orange, 2, S(2.5)) + rect(1, 5, 22, 13, C.red, 2, S(2.5)) + rect(-12, -8, 24, 13, '#ffb26b', 2, S(2.5)) + rect(-23, -8, 11, 13, C.red, 2, S(2.5)) + rect(12, -8, 11, 13, C.orange, 2, S(2.5)) + rect(-10, -21, 20, 13, C.yellow, 2, S(2.5)),
    piano: rect(-23, -17, 46, 34, C.white, 4, S(2.5)) + path('M-11.5 -17V17M0 -17V17M11.5 -17V17', K, 'none', 2) + [-15, -3.5, 8].map(x => rect(x, -17, 7, 19, K, 1.5)).join('') + path('M-23 -17H23', C.red, 'none', 4),
    dish: path('M-4 8L-12 22H12L2 8Z', K, C.grey, 2.5) + '<g transform="rotate(-40)">' + path('M-20 -4A20 17 0 0 0 20 -4Z', K, C.sky, 2.5) + el(0, -4, 20, 5, C.white, 'stroke="' + K + '" stroke-width="2.5"') + path('M0 -4V-15', K, 'none', 2.5) + circ(0, -17, 3, C.red, S(2)) + '</g>' + path('M14 -22Q22 -20 23 -12', C.orange, 'none', 3),
    idcard: rect(-23, -16, 46, 33, C.white, 5, S(2.5)) + rect(-23, -16, 46, 8, C.purple, 4, S(2.5)) + circ(-11, 0, 4.5, C.peach, S(2)) + path('M-18 13Q-17 6 -11 6T-4 13Z', K, C.blue, 2) + path('M3 -1H17M3 5H17M3 11H11', C.grey, 'none', 3),
    news: rect(-19, -20, 38, 41, C.white, 3, S(2.5)) + path('M-13 -13H13', K, 'none', 4) + rect(-14, -6, 13, 12, C.sky, 2, S(2)) + path('M4 -5H14M4 0H14M4 5H14M-13 11H14M-13 16H6', C.grey, 'none', 2.5),
    scale: path('M0 -18V16', K, 'none', 4) + path('M-17 -13H17', K, 'none', 3.5) + circ(0, -19, 3.5, C.yellow, S(2)) + path('M-17 -13L-23 3M-17 -13L-11 3M17 -13L11 3M17 -13L23 3', K, 'none', 1.8) + path('M-24 3H-10A7 7 0 0 1 -24 3ZM10 3H24A7 7 0 0 1 10 3Z', K, C.yellow, 2.5) + path('M-11 21Q0 11 11 21Z', K, '#b97a4b', 2.5),
    key: '<g transform="rotate(-45)">' + path('M-3 -4H3V22H-3Z', K, C.yellow, 2.5) + path('M3 10H10V14H3M3 17H8V21H3', K, C.yellow, 2.5) + circ(0, -12, 10, C.yellow, S(2.5)) + circ(0, -12, 4, C.white, S(2)) + '</g>',
    mask: '<g transform="translate(8 5) rotate(12)">' + path('M-12 -13Q0 -8 12 -13V0Q10 15 0 17Q-10 15 -12 0Z', K, C.blue, 2.5) + path('M-7 -2Q-4 -5 -2 -2M3 -2Q5 -5 8 -2M-5 9Q0 4 5 9', K, 'none', 2) + '</g><g transform="translate(-8 -5) rotate(-10)">' + path('M-13 -14Q0 -9 13 -14V0Q11 16 0 18Q-11 16 -13 0Z', K, C.yellow, 2.5) + path('M-8 -3Q-5 -7 -2 -3M2 -3Q5 -7 8 -3', K, 'none', 2.2) + path('M-6 5Q0 14 6 5Z', K, C.red, 2) + '</g>',
    feather: path('M-20 22L-10 9', K, 'none', 3) + path('M-13 12Q-17 -9 19 -23Q23 5 -4 13Q-9 14 -13 12Z', K, C.purple, 2.5) + path('M-12 11Q0 -4 13 -16M-5 3L-6 -5M1 -4L1 -11M-2 1L7 1M5 -7L13 -7', C.white, 'none', 2),
    heart: path('M0 20C-32 0 -20 -20 -9 -18Q-2 -17 0 -9Q2 -17 9 -18C20 -20 32 0 0 20Z', K, C.orange, 2.5) + path('M-14 -8Q-13 -13 -8 -13', C.white, 'none', 3),
    shoe: path('M-21 -11Q-14 -6 -8 -12L4 -1Q9 3 18 4Q24 6 23 12H-22Z', K, C.red, 2.5) + path('M-23 12H23Q23 18 18 18H-19Q-23 18 -23 12Z', K, C.white, 2.5) + path('M-5 -7L-9 -3M0 -3L-4 1M5 1L1 5', C.white, 'none', 2.5) + path('M-20 4H-8', C.yellow, 'none', 3) + path('M-24 -19H-14M-6 -20H3', C.grey, 'none', 2.5),
    wave: path('M-24 18V8Q-19 -20 5 -19Q21 -17 19 -4Q13 -12 5 -7Q-4 0 5 9Q12 14 24 10V18Z', K, C.blue, 2.5) + path('M-17 10Q-13 -9 3 -13', C.sky, 'none', 3) + circ(20, -14, 2.5, C.sky, S(1.5)) + circ(15, -21, 2, C.sky, S(1.5)) + path('M-15 15Q-9 11 -3 15T9 15', C.white, 'none', 2),
    skull: path('M0 -22C17 -22 21 -10 20 0Q19 7 11 9V18H-11V9Q-19 7 -20 0C-21 -10 -17 -22 0 -22Z', K, C.white, 2.5) + circ(-8, -3, 5.5, K) + circ(8, -3, 5.5, K) + path('M0 3L-2.5 8H2.5Z', K, K, 1) + path('M-4 12V18M4 12V18', K, 'none', 2),
    mic: '<g transform="rotate(35)">' + path('M-6 0H6L3.5 23H-3.5Z', K, C.purple, 2.5) + circ(0, -10, 11, C.grey, S(2.5)) + path('M-8 -15H8M-10 -9H10M-4 -20V-1M4 -20V-1', C.white, 'none', 1.6) + rect(-8, -2, 16, 5, C.yellow, 2, S(2)) + '</g>',
    desert: circ(12, -12, 8, C.yellow, S(2.5)) + path('M-24 15Q-10 2 4 9T24 6V20H-24Z', K, '#ffcf8a', 2.5) + path('M-8 14V-15', K, 'none', 11) + path('M-8 3H-17V-5M-8 7H2V-2', K, 'none', 8.5) + path('M-8 14V-15', C.green, 'none', 6.5) + path('M-8 3H-17V-5M-8 7H2V-2', C.green, 'none', 4) ,
    scissors: path('M-9 6L11 -22M9 6L-11 -22', K, 'none', 7) + path('M-9 6L11 -22M9 6L-11 -22', C.grey, 'none', 3) + circ(-11, 13, 7, C.white, { stroke: C.red, 'stroke-width': 4.5 }) + circ(11, 13, 7, C.white, { stroke: C.red, 'stroke-width': 4.5 }) + circ(0, -7, 2, K),
    hundred: '<g transform="rotate(-8)">' + text(0, 6, '100', 25, C.red, 'middle', 900) + path('M-20 13H20M-13 19H15', C.red, 'none', 3) + '</g>',
    lens: path('M8 8L20 20', K, 'none', 8) + path('M9 9L20 20', '#b97a4b', 'none', 4) + circ(-4, -4, 16, C.sky, S(3)) + path('M-13 -6Q-12 -13 -5 -14', C.white, 'none', 3),
    cap: path('M-12 -1V11Q0 20 12 11V-1Z', K, C.blue, 2.5) + path('M0 -16L25 -5L0 6L-25 -5Z', K, '#5b6bd6', 2.5) + path('M0 -5L19 0V12', C.yellow, 'none', 2.5) + circ(19, 14, 3, C.yellow, S(2)),
    owl: path('M-16 -20L-7 -15H7L16 -20V6A16 16 0 0 1 -16 6Z', K, '#b97a4b', 2.5) + el(0, 9, 9, 9, C.cream) + circ(-7, -6, 7, C.white, S(2.5)) + circ(7, -6, 7, C.white, S(2.5)) + circ(-6, -6, 3, K) + circ(6, -6, 3, K) + path('M-3 1H3L0 6Z', K, C.orange, 2),
    talk: path('M-23 -19H9V3H-9L-16 10V3H-23Z', K, C.sky, 2.5) + path('M-5 -6H23V14H17V21L9 14H-5Z', K, C.white, 2.5) + circ(3, 4, 2, K) + circ(9, 4, 2, K) + circ(15, 4, 2, K),
    canoe: path('M-16 -20L12 14', K, 'none', 6) + path('M-16 -20L12 14', '#e5a56c', 'none', 2.5) + path('M-25 -1Q-20 5 0 5T25 -1Q23 15 10 15H-10Q-23 15 -25 -1Z', K, C.red, 2.5) + path('M-16 9H16', C.white, 'none', 2.5) + path('M-24 21Q-18 17 -12 21T0 21T12 21T24 21', C.blue, 'none', 3),
    pen: '<g transform="rotate(40)">' + rect(-6, -24, 12, 27, C.blue, 4, S(2.5)) + path('M-6 3H6L4 12L0 22L-4 12Z', K, C.yellow, 2.5) + path('M0 12V20', K, 'none', 1.8) + '</g>'
  });
  /* 자료 파일에 적힌 그림글자 → 새 그림 */
  const COVER = {}; '⛸ skate 🚌 bus 🥕 carrot ❄ snow 🪑 chair 🍁 maple ⏰ alarm 📷 camera 🧱 brick 🎹 piano 📡 dish 🪪 idcard 📰 news ⚖ scale 🗝 key 🎭 mask 🪶 feather 🧡 heart 🏃 shoe 🌊 wave 💀 skull ⚡ bolt 🎤 mic 🏜 desert ✂ scissors 💯 hundred 🔍 lens 🎓 cap 🦉 owl 💬 talk 🛶 canoe ✏ pencil 🖋 pen'.split(' ').forEach((x, i, l) => { if (i % 2 === 0) COVER[x] = l[i + 1]; });
  /* 색 그림: pic 은 그림만, ico 는 동그란 바탕까지 */
  LG.pic = k => { k = COVER[k.replace(/\uFE0F/g, '')] || k; return E[k] ? '<svg viewBox="-28 -28 56 56" class="pi" aria-hidden="true">' + E[k] + '</svg>' : k; };
  const TONE = { cup: '#ffe5d3', palette: '#e3f6ff', tulip: '#d9f7e4', paw: '#ffe9d6', medal: '#ffe0ea', map: '#fff1c2', book: '#dcecff' };
  LG.ico = k => svg(56, 56, circ(28, 28, 28, TONE[k] || '#efe9ff') + g(28, 28, 0.88, E[k]), 'ico');
  /* 위쪽 메뉴 아이콘: 둥근 선 + 옅은 채움. 색은 메뉴 글자색(currentColor)을 따라감 */
  const NAV = {
    home: ['M4 10.6 12 4l8 6.6V18a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18Z', 'M9.5 20.5V16a2.5 2.5 0 0 1 5 0v4.5'],
    write: ['M4.5 19.5l1-4.6L15.8 4.6a2.1 2.1 0 0 1 3 0l.6.6a2.1 2.1 0 0 1 0 3L9.1 18.5Z', 'M13.6 6.8l3.6 3.6M13.5 20h6'],
    test: ['M7.5 3.5h6.2L19 8.8v9.2a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18V6a2.5 2.5 0 0 1 2.5-2.5Z', 'M13.5 3.8V7a2 2 0 0 0 2 2h3.2M8.8 14.6l2.2 2.2 4.2-4.4'],
    cards: ['M10.5 7.5h7A2.5 2.5 0 0 1 20 10v8a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 8 18v-8a2.5 2.5 0 0 1 2.5-2.5Z', 'M4.9 16.2 4 7.6a2.5 2.5 0 0 1 2.2-2.8l7-.8a2.5 2.5 0 0 1 2.2.9M14 11.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z'],
    again: ['M12 4.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z', 'M4.8 14.2A7.5 7.5 0 1 0 6.4 7M4.6 4.4v3.4a.8.8 0 0 0 .8.8h3.4M9.6 12.2l1.8 1.8 3.2-3.6'],
    cup: ['M7.5 4h9v6a4.5 4.5 0 0 1-9 0Z', 'M7.5 5.8H4.8c0 3 .9 4.7 3.2 5M16.5 5.8h2.7c0 3-.9 4.7-3.2 5M12 14.5v3M8.5 20.5h7M9.8 20.5c0-2 .9-3 2.2-3s2.2 1 2.2 3'],
    sound: ['M4 9.5h3.5L12 5.5v13L7.5 14.5H4Z', 'M4 9.5h3.5L12 5.5v13L7.5 14.5H4ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11'],
    prev: ['M18 6v12l-9-6Z', 'M18 6v12l-9-6ZM6 6v12'], next: ['M6 6v12l9-6Z', 'M6 6v12l9-6ZM18 6v12'],
    pause: ['M7 5.5h3v13H7ZM14 5.5h3v13h-3Z', 'M7 5.5h3v13H7ZM14 5.5h3v13h-3Z'],
    redo: ['', 'M19 12a7 7 0 1 1-2.2-5.1M19.5 4v4h-4'],
    eye: ['M3 12q9-12 18 0q-9 12-18 0Z', 'M3 12q9-12 18 0q-9 12-18 0ZM12 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4'],
    hide: ['M3 12q9-12 18 0q-9 12-18 0Z', 'M3 12q9-12 18 0q-9 12-18 0ZM5 19.5 19 4.5'],
    clock: ['M12 5.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z', 'M12 5.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15ZM12 9v4.2l2.6 1.8M10 3h4'],
    book: ['M12 7Q8 4 3.5 5.5v12.5Q8 16.5 12 19.5 16 16.5 20.5 18V5.5Q16 4 12 7Z', 'M12 7Q8 4 3.5 5.5v12.5Q8 16.5 12 19.5 16 16.5 20.5 18V5.5Q16 4 12 7ZM12 7v12.5'],
    target: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Z', 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16ZM12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM12 12h.01'],
    cap: ['M12 5 22 9.5 12 14 2 9.5Z', 'M12 5 22 9.5 12 14 2 9.5ZM6.5 11.8v4.2q5.5 4 11 0v-4.2M22 9.5v5'],
    mind: ['M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z', 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM9.3 9.8 6 6.5M14.7 9.8 18 6.5M9.3 14.2 6 17.5M14.7 14.2l3.3 3.3M4.8 5.3h.01M19.2 5.3h.01M4.8 18.7h.01M19.2 18.7h.01'],
    list: ['', 'M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01'],
    bulb: ['M9 16.5C9 14 6 13 6 9.5a6 6 0 0 1 12 0c0 3.5-3 4.5-3 7Z', 'M9 16.5C9 14 6 13 6 9.5a6 6 0 0 1 12 0c0 3.5-3 4.5-3 7ZM10 20h4'],
    phones: ['M4 14h3v6H6a2 2 0 0 1-2-2ZM17 14h3v4a2 2 0 0 1-2 2h-1Z', 'M4 18v-5a8 8 0 0 1 16 0v5M4 14h3v6H6a2 2 0 0 1-2-2M20 14h-3v6h1a2 2 0 0 0 2-2'],
    warn: ['M12 4 21 19.5H3Z', 'M12 4 21 19.5H3ZM12 10v4M12 16.8h.01'],
    fix: ['M14.5 4.5a5 5 0 0 0-5 6.5L4 16.5 7.5 20 13 14.5a5 5 0 0 0 6.5-5.5L16 12l-4-4Z', 'M14.5 4.5a5 5 0 0 0-5 6.5L4 16.5 7.5 20 13 14.5a5 5 0 0 0 6.5-5.5L16 12l-4-4Z'],
    install: ['M4 15h16v5H4Z', 'M12 3.5v10M7.8 9.5l4.2 4.2 4.2-4.2M4 15v5h16v-5'],
    flag: ['M6 4.5h12l-2.5 4 2.5 4H6Z', 'M6 21V4.5h12l-2.5 4 2.5 4H6'],
    dice: ['M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z', 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01'],
    print: ['M4 9.5h16v7.5H4Z', 'M7 9.5V4h10v5.5M7 17H4V9.5h16V17h-3M7 14h10v6.5H7Z'],
    check: ['', 'M5 12.5 10 17.5 19.5 7'],
    pad: ['M7.5 7.5h9q4 0 4.5 6t-3 4.5q-2 0-3.5-3.5h-5Q8 18 6 18q-3.5 1-3-4.5t4.5-6Z', 'M7.5 7.5h9q4 0 4.5 6t-3 4.5q-2 0-3.5-3.5h-5Q8 18 6 18q-3.5 1-3-4.5t4.5-6ZM8 9.8v3M6.5 11.3h3M16 11.3h.01'],
    brain: ['M12 5.5C9 3 5.5 5 6 8 3 9.5 3 13.5 5.5 15 5.5 18.5 9.5 20 12 18Z', 'M12 5.5C9 3 5.5 5 6 8 3 9.5 3 13.5 5.5 15 5.5 18.5 9.5 20 12 18ZM12 5.5C15 3 18.5 5 18 8 21 9.5 21 13.5 18.5 15 18.5 18.5 14.5 20 12 18M9 9.5q0 2-2 2M15 9.5q0 2 2 2'],
    mask: ['M5 5q7 2.5 14 0v7q-1 7-7 8.5Q6 19 5 12Z', 'M5 5q7 2.5 14 0v7q-1 7-7 8.5Q6 19 5 12ZM8 10.5q1.3-1.3 2.6 0M13.4 10.5q1.3-1.3 2.6 0M9 14q3 3.5 6 0'],
    back: ['M8.5 6H20v12H8.5L3.5 12Z', 'M8.5 6H20v12H8.5L3.5 12ZM11.5 9.7l4.5 4.6M16 9.7l-4.5 4.6']
  };
  /* ic: 단추 속 작은 선 아이콘, nav: 위쪽 메뉴 */
  LG.ic = (k, cls = 'ic') => '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (cls === 'ic' ? 2 : 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NAV[k][0] ? '<path d="' + NAV[k][0] + '" fill="currentColor" fill-opacity=".24" stroke="none"/>' : '') + (['home', 'write', 'test', 'cards', 'cup'].includes(k) ? '<path d="' + NAV[k][0] + '"/>' : '') + '<path d="' + NAV[k][1] + '"/></svg>';
  LG.nav = k => LG.ic(k, 'nico');
  LG.sign = (k, bg) => svg(56, 56, circ(28, 28, 27, bg) + g(28, 28, 0.86, E[k]), 'lgi');

  /* 메달: 얻으면 색과 리본, 아직이면 회색과 자물쇠 */
  const TINT = { sprout: ['#d9f7e4', C.green], pencil: ['#fff1c2', C.yellow], rocket: ['#dcecff', C.blue], gem: ['#e3f6ff', '#4fb8ee'], flame: ['#ffe5d3', C.orange], paper: ['#efe9ff', C.purple], star: ['#fff1c2', C.orange], crown: ['#ffe0ea', C.pink], phones: ['#efe9ff', C.purple], books: ['#dcecff', C.blue], deck: ['#e3f6ff', '#4fb8ee'] };
  LG.medal = (k, on) => { const [a, b] = on ? TINT[k] : ['#eef0f5', '#c9cfdc'];
    return svg(100, 112, path('M32 66L22 106L37 98L46 109L54 72ZM68 66L78 106L63 98L54 109L46 72Z', on ? K : '#9aa3b5', b, 2.5)
      + Array.from({ length: 14 }, (_, i) => circ((50 + 38 * Math.cos(i * Math.PI / 7)).toFixed(1), (46 + 38 * Math.sin(i * Math.PI / 7)).toFixed(1), 8, b)).join('') + circ(50, 46, 38, b) + circ(50, 46, 32, a, { stroke: C.white, 'stroke-width': 3 })
      + (on ? g(50, 46, 1.02, E[k]) + path('M27 32Q31 24 38 21', C.white, 'none', 4) : '<g opacity=".28">' + g(50, 46, 1.02, E[k]) + '</g>' + path('M43 45V38a7 7 0 0 1 14 0v7', '#7d879b', 'none', 4) + rect(38, 44, 24, 19, '#7d879b', 5) + circ(50, 53, 3, C.white))
      + (on ? star(88, 14, 8, C.yellow, S(1.5)) : ''), 'medal'); };

  /* 꽃 화분: 그날 푼 문제가 많을수록 씨앗 → 새싹 → 봉오리 → 꽃 → 활짝 웃는 꽃(20문제) */
  LG.stage = n => (n >= 20 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0);
  LG.pot = (n, i) => { const q = LG.stage(n), top = [118, 96, 72, 52, 40][q], c = [C.pink, C.purple, C.blue, C.orange, C.red, '#e86fd0', '#4fb8ee'][i % 7], leaf = (y, s) => path('M50 ' + y + 'q' + 5 * s + ' -15 ' + 22 * s + ' -13q' + -2 * s + ' 14 ' + -22 * s + ' 13Z', K, '#7ddc9b', 2);
    const petals = (r, d, w) => Array.from({ length: 8 }, (_, k) => el(50, top - d, w, r, c, 'stroke="' + K + '" stroke-width="2" transform="rotate(' + k * 45 + ' 50 ' + top + ')"')).join('');
    return svg(100, 160, (q ? path('M50 122V' + top, '#2f9e6b', 'none', 5) : '') + (q >= 1 ? leaf(q > 1 ? 112 : top + 8, 1) + leaf(q > 1 ? 104 : top + 5, -1) : '')
      + (q === 2 ? path('M50 ' + (top + 12) + 'Q36 ' + top + ' 50 ' + (top - 20) + 'Q64 ' + top + ' 50 ' + (top + 12) + 'Z', K, c, 2.5) + path('M39 ' + (top + 2) + 'Q50 ' + (top + 20) + ' 61 ' + (top + 2), K, '#7ddc9b', 2) : '')
      + (q === 3 ? petals(10, 14, 7) + circ(50, top, 9, C.yellow, S(2)) : '')
      + (q === 4 ? petals(13, 20, 9) + circ(50, top, 15, C.yellow, S(2.5)) + circ(45, top - 2, 2, K) + circ(55, top - 2, 2, K) + path('M45 ' + (top + 4) + 'q5 5 10 0', K, 'none', 2) + star(88, 14, 8, C.yellow, S(1.5)) + star(12, 22, 6, C.yellow, S(1.5)) : '')
      + el(50, 124, 25, 6, '#8a5a36', 'stroke="' + K + '" stroke-width="2"') + (q ? '' : el(50, 118, 6, 4.5, '#ffe9c9', 'stroke="' + K + '" stroke-width="2"'))
      + path('M27 127H73L67 154H33Z', K, q === 4 ? C.yellow : '#e88b5a') + rect(22, 121, 56, 11, q === 4 ? '#ffe08a' : '#f3a273', 4, S()) + (q ? circ(43, 140, 2.2, K) + circ(57, 140, 2.2, K) + path('M46 144q4 4 8 0', K, 'none', 2) : path('M39 141q4 3 8 0M53 141q4 3 8 0', K, 'none', 2)), 'pot'); };

  /* 발자국 도장, 20문제를 넘긴 날은 별 도장 */
  LG.stamp = big => svg(60, 60, big ? circ(30, 30, 28, '#fff1c2') + star(30, 31, 25, C.yellow, S(2.5)) + g(30, 33, 0.42, paw(K)) : circ(30, 30, 28, C.mint) + g(30, 31, 0.9, paw('#2f9e6b')), 'stamp');
  const paw = c => el(0, 9, 13, 11, c) + el(-16, -3, 5.5, 7.5, c) + el(16, -3, 5.5, 7.5, c) + el(-6.5, -13, 5.5, 8, c) + el(6.5, -13, 5.5, 8, c);

  /* 점수에 따라 금 은 동 */
  LG.cup = p => { const c = p >= 80 ? C.yellow : p >= 60 ? '#d5dceb' : '#e9a77b'; return svg(60, 60, path('M16 14H7Q7 29 19 31M44 14H53Q53 29 41 31', K, 'none', 3) + path('M15 8H45V21A15 15 0 0 1 15 21Z', K, c) + path('M30 36V45', K, 'none', 5) + path('M18 53L21 45H39L42 53Z', K, '#b97a4b') + star(30, 20, 7, C.white) + path('M20 13V20', C.white, 'none', 3), 'cup'); };

  /* 모험 길: 다음 레벨까지 온 만큼 길을 걸어 올라감 */
  LG.trail = (av, part, lv) => {
    const at = t => [64 + 420 * t, 214 - 104 * t + 20 * Math.sin(t * 7)], line = (a, b) => 'M' + Array.from({ length: 41 }, (_, i) => at(a + (b - a) * i / 40).map(v => v.toFixed(1)).join(' ')).join('L'), t = Math.max(0, Math.min(1, part)), [x, y] = at(t * 0.93), [fx, fy] = at(1);
    const cloud = (cx, cy, k) => g(cx, cy, k, circ(-20, 4, 14, C.white) + circ(0, -5, 19, C.white) + circ(21, 4, 14, C.white) + rect(-32, 3, 66, 15, C.white, 8)), tree = (cx, cy, k, c) => g(cx, cy, k, rect(-5, 14, 10, 20, '#a8683a', 2, S(2.5)) + path('M0 -42L25 -6H-25ZM0 -22L30 18H-30Z', K, c, 2.5));
    const bloom = (cx, cy, c) => [0, 1, 2, 3, 4].map(i => circ((cx + 6 * Math.cos(i * 1.257)).toFixed(1), (cy + 6 * Math.sin(i * 1.257)).toFixed(1), 4, c)).join('') + circ(cx, cy, 3.5, C.yellow);
    return svg(640, 270, '<defs><clipPath id="lgtrail"><rect width="640" height="270" rx="24"/></clipPath></defs><g clip-path="url(#lgtrail)">' + rect(0, 0, 640, 270, '#cdeaff', 0)
      + circ(78, 58, 40, '#ffe9a8') + circ(78, 58, 28, C.yellow) + circ(69, 55, 2.8, K) + circ(87, 55, 2.8, K) + path('M71 64q7 7 14 0', K, 'none', 2.5) + cloud(178, 48, 0.95) + cloud(360, 34, 0.7)
      + path('M130 200L270 52L410 200Z', 'none', '#b6c8f5', 0) + path('M238 86L270 52L302 86L286 80L270 92L254 80Z', 'none', C.white, 0) + path('M320 190L452 30L600 190Z', 'none', '#9db3ee', 0) + path('M422 66L452 30L485 66L468 60L453 74L438 60Z', 'none', C.white, 0)
      + path('M0 196L' + Array.from({ length: 41 }, (_, i) => at(i / 40)).map(([p, q]) => p.toFixed(1) + ' ' + (q - 24).toFixed(1)).join('L') + 'Q560 90 640 104V270H0Z', 'none', '#a5e3bd', 0) + path('M0 238Q170 188 340 214T640 150V270H0Z', 'none', '#7fd3a2', 0)
      + tree(30, 168, 0.8, '#4fbf85') + tree(604, 104, 0.8, '#4fbf85') + tree(186, 152, 0.6, '#5fcb94') + tree(398, 200, 0.7, '#4fbf85')
      + path(line(0, 1), '#fff6dd', 'none', 20) + path(line(0, 1), '#d9b98a', 'none', 3, { 'stroke-dasharray': '2 12' }) + (t > 0.01 ? path(line(0, t * 0.93), C.orange, 'none', 7) : '')
      + bloom(120, 246, C.pink) + bloom(232, 236, C.white) + bloom(440, 246, '#ffd3e0') + bloom(604, 214, C.pink) + bloom(468, 226, C.white)
      + path('M' + fx + ' ' + fy.toFixed(1) + 'V' + (fy - 84).toFixed(1), K, 'none', 5) + path('M' + fx + ' ' + (fy - 82).toFixed(1) + 'h66l-14 18l14 18h-66Z', K, C.red, 3) + MS.art.text(fx + 27, fy - 57, 'Lv.' + (lv + 1), 19, C.white, 'middle', 800)
      + put(raccoon(t >= 0.6 ? 'cheer' : 'happy', 'lgr'), 522, fy - 26, 100, 108)
      + el(x.toFixed(1), (y + 2).toFixed(1), 27, 7, '#27304a', 'opacity=".18"') + put(avatar(av, 'lga'), x - 41, y - 80, 82, 85) + '</g>', 'trail');
  };
  Object.assign(MS.art, { ic: LG.ic, nav: LG.nav, pic: LG.pic, ico: LG.ico });
})(typeof window !== 'undefined' ? window : globalThis);
