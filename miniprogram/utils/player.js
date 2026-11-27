/* 播放模块：全小程序只有这一个地方碰音频和 Audiolib 接口。
   用的是背景音频，所以切到后台、锁屏都继续播。
   页面用 subscribe() 订阅状态，用 tune / toggle / step 操作。 */

const config = require('../config.js');

const bgm = wx.getBackgroundAudioManager();
const sources = config.stations.map(s => Object.assign({ kind: 'live' }, s))
  .concat(config.libraries.map(l => Object.assign({ kind: 'music', tag: 'audiolib' }, l)));

const state = {
  current: null,     // 正在听的那一项（sources 里的对象）
  playing: false,
  loading: false,
  track: null,       // 音乐流当前这首：{ title }
  error: '',
  sleepAt: 0,        // 定时关闭的时间戳，0 表示没开
};

const subs = new Set();
const emit = () => subs.forEach(fn => fn(state));
function subscribe(fn) { subs.add(fn); fn(state); return () => subs.delete(fn); }

const pad = n => (n < 10 ? '0' : '') + n;
const mmss = sec => { sec = Math.max(0, Math.floor(sec || 0)); return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60); };
const minutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/* 直播频率当前的节目。现在读 config 里写死的那一条；
   接上节目单接口后，在这里按当前时间返回 { title, start, end }。 */
function programmeOf(station) { return station.programme; }

function fail(msg) {
  state.loading = false; state.playing = false; state.error = msg; emit();
  wx.showToast({ title: msg, icon: 'none' });
}

function load(src, title) {
  state.error = '';
  bgm.title = title;                       // 背景音频必须有标题，否则 iOS 不出声
  bgm.singer = config.brand;
  bgm.epname = state.current.name;
  if (config.cover) bgm.coverImgUrl = config.cover;
  bgm.src = src;                           // 赋值就开始播
}

function playLive(station) {
  if (!station.stream) return fail('这个频率的直播流地址还没填');
  const p = programmeOf(station);
  state.track = null;
  load(station.stream, p ? p.title : station.name);
}

/* 向 Audiolib 要下一首。接口每次返回一首：{ code:0, data:{ title, url } }，
   地址带时效，所以每首都现要现播。 */
function playNextTrack() {
  const lib = state.current;
  if (!config.audiolib.endpoint) return fail('Audiolib 转发接口还没填');
  state.loading = true; emit();
  wx.request({
    url: config.audiolib.endpoint,
    method: 'POST',
    header: { 'content-type': 'application/json' },
    data: { library: lib.library },
    success(res) {
      if (state.current !== lib) return;   // 等结果的时候用户已经换台了
      const d = res.data && res.data.data;
      if (res.statusCode !== 200 || !d || !d.url) return fail('没取到音乐，请稍后再试');
      state.track = { title: d.title || lib.name };
      load(d.url, state.track.title);
    },
    fail() { if (state.current === lib) fail('网络不通，请稍后再试'); },
  });
}

function tune(id) {
  const item = sources.find(s => s.id === id);
  if (!item) return;
  state.current = item; state.loading = true; state.playing = false; state.track = null; emit();
  if (item.kind === 'live') playLive(item); else playNextTrack();
}

/* 播放 / 暂停。直播暂停是直接停流，再点就重新接上现场，不会从旧的地方接着放。 */
function toggle() {
  if (!state.current) return tune(sources[0].id);
  if (state.playing || state.loading) {
    if (state.current.kind === 'live') bgm.stop(); else bgm.pause();
    return;
  }
  if (state.current.kind === 'live') { state.loading = true; emit(); playLive(state.current); }
  else if (state.track) bgm.play();
  else playNextTrack();
}

/* 上一个 / 下一个。听音乐流时「下一个」是换下一首，其余情况是换到相邻的频率。 */
function step(dir) {
  if (!state.current) return tune(sources[0].id);
  if (state.current.kind === 'music' && dir > 0) { state.playing = false; emit(); return playNextTrack(); }
  const i = sources.indexOf(state.current);
  tune(sources[(i + dir + sources.length) % sources.length].id);
}

/* 给界面用的一份快照：标题、来源、两端时间、进度（0 到 100）。 */
function view() {
  const c = state.current;
  if (!c) return { title: '—', source: '', tag: '', left: '--:--', right: '--:--', clock: '', progress: 0 };
  if (c.kind === 'live') {
    const p = programmeOf(c), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (!p) return { title: c.name, source: c.name, tag: 'on air', left: hhmm, right: '', clock: '', progress: 0 };
    const a = minutes(p.start), b = minutes(p.end);
    const progress = Math.max(0, Math.min(100, ((nowMin - a) / (b - a)) * 100));
    return { title: p.title, source: c.name, tag: 'on air', left: hhmm, right: p.end, clock: p.start + ' – ' + p.end, progress };
  }
  const dur = bgm.duration || 0, cur = bgm.currentTime || 0;
  return {
    title: state.track ? state.track.title : c.name, source: c.name + ' · audiolib', tag: 'music',
    left: mmss(cur), right: dur ? mmss(dur) : '--:--', clock: '', progress: dur ? (cur / dur) * 100 : 0,
  };
}

/* 定时关闭：minutes 传 0 取消。 */
let sleepTimer = null;
function sleep(min) {
  clearTimeout(sleepTimer);
  state.sleepAt = min ? Date.now() + min * 60000 : 0;
  if (min) sleepTimer = setTimeout(() => { state.sleepAt = 0; bgm.stop(); emit(); }, min * 60000);
  emit();
}

bgm.onPlay(() => { state.playing = true; state.loading = false; emit(); });
bgm.onWaiting(() => { state.loading = true; emit(); });
bgm.onCanplay(() => { state.loading = false; emit(); });
bgm.onPause(() => { state.playing = false; state.loading = false; emit(); });
bgm.onStop(() => { state.playing = false; state.loading = false; emit(); });
bgm.onEnded(() => {
  state.playing = false; emit();
  if (state.current && state.current.kind === 'music') playNextTrack();   // 一首放完自动接下一首
});
bgm.onError(() => fail('播放出错，请换一个频率试试'));
bgm.onNext(() => step(1));     // 锁屏播放条上的上一首 / 下一首
bgm.onPrev(() => step(-1));

module.exports = { state, sources, subscribe, tune, toggle, step, view, sleep };
