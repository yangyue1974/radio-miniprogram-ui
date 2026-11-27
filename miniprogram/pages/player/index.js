const config = require('../../config.js');
const player = require('../../utils/player.js');
const app = getApp();

const FAVS = 'favourites';   // 本机收藏的频率 id 列表

Page({
  data: {
    statusBar: 20, navHeight: 44,
    playing: false, loading: false,
    title: '—', source: '', tag: '', clock: '', left: '--:--', right: '--:--', progress: 0,
    fav: false, sleeping: false,
  },

  onLoad() {
    this.setData({ statusBar: app.globalData.statusBar, navHeight: app.globalData.navHeight });
    this.off = player.subscribe(() => this.refresh());
  },
  onShow() {
    /* 指针和时间每秒走一格；页面不在前台就停 */
    this.timer = setInterval(() => this.refresh(), 1000);
  },
  onHide() { clearInterval(this.timer); },
  onUnload() { clearInterval(this.timer); if (this.off) this.off(); },

  refresh() {
    const s = player.state, v = player.view();
    const favs = wx.getStorageSync(FAVS) || [];
    this.setData({
      playing: s.playing, loading: s.loading,
      title: v.title, source: v.source, tag: v.tag, clock: v.clock,
      left: v.left, right: v.right, progress: v.progress,
      fav: !!s.current && favs.indexOf(s.current.id) > -1,
      sleeping: s.sleepAt > 0,
    });
  },

  onBack() {
    if (getCurrentPages().length > 1) wx.navigateBack(); else wx.reLaunch({ url: '/pages/index/index' });
  },
  onToggle() { player.toggle(); },
  onPrev() { player.step(-1); },
  onNext() { player.step(1); },

  onFav() {
    const c = player.state.current;
    if (!c) return;
    const favs = wx.getStorageSync(FAVS) || [], i = favs.indexOf(c.id);
    if (i > -1) favs.splice(i, 1); else favs.push(c.id);
    wx.setStorageSync(FAVS, favs);
    this.refresh();
  },

  onSleep() {
    const options = [15, 30, 60, 90];
    const labels = options.map(m => m + ' 分钟后关闭');
    if (player.state.sleepAt) labels.push('取消定时');
    wx.showActionSheet({
      itemList: labels,
      success: res => {
        const min = options[res.tapIndex] || 0;
        player.sleep(min);
        wx.showToast({ title: min ? min + ' 分钟后关闭' : '已取消定时', icon: 'none' });
      },
    });
  },

  onSchedule() {
    if (config.routes.schedule) wx.navigateTo({ url: config.routes.schedule });
    else wx.showToast({ title: '节目单页面还没配置', icon: 'none' });
  },

  onShareAppMessage() {
    const v = player.view();
    return { title: v.title && v.title !== '—' ? v.title + ' · ' + config.brand : config.brand, path: '/pages/index/index' };
  },
});
