const config = require('../../config.js');
const player = require('../../utils/player.js');
const app = getApp();

Page({
  data: {
    brand: config.brand,
    banners: config.banners,
    stations: config.stations,
    libraries: config.libraries,
    ad: config.ad,
    statusBar: 20, navHeight: 44,
    needle: 0,          // 条幅刻度上的指针位置，0 到 100
    currentId: '',      // 亮灯的那个键
    playing: false, loading: false,
  },

  onLoad() {
    this.setData({ statusBar: app.globalData.statusBar, navHeight: app.globalData.navHeight });
    this.off = player.subscribe(s => this.setData({
      currentId: s.current ? s.current.id : '',
      playing: s.playing, loading: s.loading,
    }));
  },
  onUnload() { if (this.off) this.off(); },

  onSlide(e) {
    const n = this.data.banners.length;
    this.setData({ needle: n > 1 ? (e.detail.current / (n - 1)) * 100 : 0 });
  },

  /* 点频率键或音乐键：开始播，并进播放页 */
  onTune(e) {
    player.tune(e.currentTarget.dataset.id);
    this.onOpenPlayer();
  },
  onBanner(e) {
    const id = e.currentTarget.dataset.station;
    if (!id) return;
    player.tune(id);
    this.onOpenPlayer();
  },

  /* 底部旋钮：点一下播放 / 暂停，长按进播放页 */
  onKnob() { player.toggle(); },
  onOpenPlayer() { wx.navigateTo({ url: '/pages/player/index' }); },

  onRoute(e) {
    const url = config.routes[e.currentTarget.dataset.to];
    if (url) wx.navigateTo({ url }); else wx.showToast({ title: '页面路径还没配置', icon: 'none' });
  },
  onAd() { if (config.ad.url) wx.navigateTo({ url: config.ad.url }); },

  onShareAppMessage() { return { title: config.brand, path: '/pages/index/index' }; },
});
