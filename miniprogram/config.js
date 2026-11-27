/* ─────────────────────────────────────────────────────────────────────────
   全部需要电台填写的内容都在这一个文件里。
   带「待填」的是占位，上线前必须换成真实值。
   ───────────────────────────────────────────────────────────────────────── */

module.exports = {
  /* 左上角的电台名，以及锁屏播放条上显示的名字 */
  brand: '电台名称',                                  // 待填
  /* 锁屏播放条的封面图（https 地址，建议 500 × 500） */
  cover: '',                                          // 待填

  /* 四个传统电台直播流。stream 填直播流地址（m3u8 / mp3 / aac，必须 https）。
     programme 是当前节目，先写死；有节目单接口后改 utils/player.js 里的 programmeOf()。 */
  stations: [
    { id: 'ch1', name: '摩登音乐', tag: '直播', stream: '', programme: { title: '早安摩登',   start: '07:00', end: '09:00' } },  // stream 待填
    { id: 'ch2', name: '新知电台', tag: '直播', stream: '', programme: { title: '新知会客厅', start: '09:00', end: '10:30' } },  // stream 待填
    { id: 'ch3', name: 'XXXX',     tag: '直播', stream: '', programme: null },                                                  // 待填
    { id: 'ch4', name: 'XXXX',     tag: '播客节目', stream: '', programme: null },                                              // 待填
  ],

  /* 六个 Audiolib 音乐模块。library 是 Audiolib 的曲库名。 */
  libraries: [
    { id: 'jazz',      name: '爵士',   library: 'audio.jazz' },
    { id: 'classical', name: '古典',   library: 'audio.classical' },   // 曲库名待核对
    { id: 'electro',   name: '轻电子', library: 'audio.electronic' },  // 曲库名待核对
    { id: 'folk',      name: '民谣',   library: 'audio.folk' },        // 曲库名待核对
    { id: 'ambient',   name: '氛围',   library: 'audio.ambient' },     // 曲库名待核对
    { id: 'focus',     name: '专注',   library: 'audio.focus' },       // 曲库名待核对
  ],

  /* Audiolib 取歌接口。
     小程序的代码包任何人都能解开，所以不要把 Audiolib 的密钥写在这里。
     做法：电台后端加一个转发接口，由后端带着密钥去请求
         POST https://api.audiolib.ai/v1/audio   {"library":"audio.jazz"}
     再把结果原样返回。这里填后端那个转发接口的地址。 */
  audiolib: {
    endpoint: '',                                     // 待填，例：https://api.电台域名/audiolib/next
  },

  /* 首页顶部横拉条幅。image 填海报图地址（建议 686 × 312rpx 的两倍图）；
     station 填点了以后要播的频率 id，不填就只是展示。 */
  banners: [
    { id: 'b1', image: '', live: true,  tag: 'on air',   title: '早安摩登',        meta: '摩登音乐 · 07:00 – 09:00', station: 'ch1' },
    { id: 'b2', image: '', live: true,  tag: 'on air',   title: '新知会客厅',      meta: '新知电台 · 09:00 – 10:30', station: 'ch2' },
    { id: 'b3', image: '', live: false, tag: '今晚 20:00', title: '深夜唱片行',      meta: '摩登音乐 · 20:00 – 22:00', station: 'ch1' },
    { id: 'b4', image: '', live: false, tag: '本周更新',  title: '播客 · 城市慢读', meta: '播客节目 · 第 12 期',      station: 'ch4' },
  ],

  /* 通栏广告位。image 填图片地址（686 × 128rpx 的两倍图）；url 填点了以后跳的小程序页面路径。 */
  ad: { image: '', url: '' },                         // 待填

  /* 底部两个功能键、播放页「节目单」要跳去的页面路径（电台现有小程序里的页面）。 */
  routes: {
    points: '',                                       // 爱乐积分，待填
    member: '',                                       // 我的会员，待填
    schedule: '',                                     // 节目单，待填
  },
};
