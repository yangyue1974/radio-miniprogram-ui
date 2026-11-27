App({
  onLaunch() {
    /* 自绘导航栏要用的两个高度：状态栏，以及和右上角胶囊对齐的导航栏 */
    const sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const cap = wx.getMenuButtonBoundingClientRect();
    const statusBar = sys.statusBarHeight || 20;
    this.globalData.statusBar = statusBar;
    this.globalData.navHeight = cap && cap.height ? (cap.top - statusBar) * 2 + cap.height : 44;
    this.globalData.capsuleWidth = cap && cap.width ? sys.windowWidth - cap.left + 8 : 100;
  },
  globalData: { statusBar: 20, navHeight: 44, capsuleWidth: 100 },
});
