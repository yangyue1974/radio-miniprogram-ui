/* 设计稿的交互演示：轮播、选台、播放旋钮、换机身配色。不接真实音频。 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ── 机身配色 ── */
  $$('[data-set-skin]').forEach(b => b.addEventListener('click', () => {
    document.body.dataset.skin = b.dataset.setSkin;
    $$('[data-set-skin]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  const params = new URLSearchParams(location.search);
  if (params.get('skin')) { const b = $(`[data-set-skin="${params.get('skin')}"]`); if (b) b.click(); }
  if (params.has('shot')) { $('.sheet-head').style.display = 'none'; document.body.style.background = 'transparent'; $$('.board figcaption').forEach(f => f.style.display = 'none'); }

  /* ── 扬声器孔洞：同心圆排布，每个孔是一个暗洞加下沿一点反光 ── */
  const svg = $('#grille'), NS = 'http://www.w3.org/2000/svg', C = 132, STEP = 10.4, R = 2.7;
  const embers = document.createElementNS(NS, 'g');
  embers.setAttribute('class', 'embers');
  const dot = (cls, x, y, parent = svg, o) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('class', cls); c.setAttribute('cx', x.toFixed(2)); c.setAttribute('cy', y.toFixed(2)); c.setAttribute('r', R);
    if (o != null) c.setAttribute('opacity', o.toFixed(2));
    parent.appendChild(c);
  };
  for (let ring = 0; ring * STEP <= 126; ring++) {
    const r = ring * STEP, n = ring === 0 ? 1 : Math.round((2 * Math.PI * r) / STEP);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (ring % 2 ? Math.PI / n : 0);
      const x = C + r * Math.cos(a), y = C + r * Math.sin(a);
      dot('lip', x, y + 1); dot('bore', x, y);
      if (ring < 9) dot('ember', x, y, embers, 1 - ring / 9);
    }
  }
  svg.appendChild(embers);

  /* ── banner：可手动横滑，停手 4 秒后自动翻到下一张 ── */
  const track = $('#banner'), scale = $('#bannerScale'), slides = $$('.slide', track);
  let idx = 0, timer;
  const setNeedle = () => scale.style.setProperty('--p', (idx / (slides.length - 1)) * 100);
  const go = i => {
    idx = (i + slides.length) % slides.length;
    track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
    setNeedle();
  };
  const arm = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 4000); };
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== idx) { idx = i; setNeedle(); }
  }, { passive: true });
  ['pointerdown', 'touchstart', 'wheel'].forEach(e => track.addEventListener(e, arm, { passive: true }));
  setNeedle(); arm();

  /* ── 选台：同一时间只有一个键亮灯，播放页跟着换 ── */
  const programmes = {
    '摩登音乐': ['早安摩登', '07:00 – 09:00'],
    '新知电台': ['新知会客厅', '09:00 – 10:30'],
  };
  const keys = $$('[data-station]');
  const tune = k => {
    keys.forEach(x => x.setAttribute('aria-pressed', String(x === k)));
    const name = k.dataset.station, live = k.dataset.kind === 'live';
    const [title, clock] = programmes[name] || (live ? [name, '全天'] : [name + ' · 无限音乐流', '']);
    $('#pTitle').textContent = title;
    $('#pSrc').textContent = live ? name : '智能体电台 · audiolib';
    $('#pKind').textContent = live ? 'on air · 直播' : '点播 · 音乐流';
    $('#pClock').textContent = clock;
    $('#pNow').textContent = live ? '07:48' : '01:12';
    $('#pEnd').textContent = live ? (clock.split(' – ')[1] || '') : '03:40';
    progress = live ? 40 : 32;
    setPlaying(true);
  };
  keys.forEach(k => k.addEventListener('click', () => tune(k)));

  /* ── 播放旋钮：首页底部的小旋钮和播放页的大旋钮是同一个开关 ── */
  let playing = true, progress = 40;
  const pScale = $('#pScale');
  function setPlaying(on) {
    playing = on;
    document.body.classList.toggle('is-playing', on);
    $('#play').setAttribute('aria-pressed', String(on));
    $('#pLamp').classList.toggle('lamp--on', on);
    pScale.style.setProperty('--p', progress);
  }
  $('#play').addEventListener('click', () => setPlaying(!playing));
  $('#tabKnob').addEventListener('click', () => setPlaying(!playing));
  setInterval(() => { if (playing) { progress = progress >= 100 ? 0 : progress + .4; pScale.style.setProperty('--p', progress); } }, 1000);
  setPlaying(true);

  /* 收藏、定时关闭：带灯的开关键 */
  $$('[data-toggle]').forEach(b => b.addEventListener('click', () =>
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
})();
