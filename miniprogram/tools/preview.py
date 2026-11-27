"""把小程序的 WXSS 换算回像素，拼成一张网页，用来在浏览器里核对两页的排版。

    python3 tools/preview.py      # 生成 tools/preview.html

只核对样式和结构，不跑小程序的脚本；页面里的内容是按 config.js 手抄的。
这个文件夹不会被打进小程序包（见 project.config.json 的 packOptions）。
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def css(path):
    s = (ROOT / path).read_text(encoding="utf-8")
    s = re.sub(r"(\d*\.?\d+)rpx", lambda m: f"{float(m.group(1)) / 2:g}px", s)
    s = s.replace("100vh", "812px").replace("env(safe-area-inset-bottom)", "34px")
    s = re.sub(r"(^|\n)page \{", r"\1.page {", s)
    s = s.replace("view, text, image, swiper {", ".page, .page * {")
    return s.replace("position:fixed", "position:absolute")


stations = [("ch1", "摩登音乐", "直播"), ("ch2", "新知电台", "直播"), ("ch3", "XXXX", "直播"), ("ch4", "XXXX", "播客节目")]
libs = ["爵士", "古典", "轻电子", "民谣", "氛围", "专注"]
keys = "".join(f'<div class="key {"is-on" if i == 0 else ""}"><div class="lamp"></div><span class="key__t">{n}</span><span class="key__s">{t}</span></div>'
               for i, (_, n, t) in enumerate(stations))
mkeys = "".join(f'<div class="mkey"><span>{n}</span><div class="lamp"></div></div>' for n in libs)
knob = lambda cls: f'<div class="knob {cls}"><div class="knob__bezel"><div class="knob__face"><div class="knob__index"></div><div class="knob__glyph ico ico--pause"></div></div></div></div>'

home = f"""
<div class="chassis is-playing">
  <div class="nav" style="padding-top:44px;height:88px"><span class="brand__name">电台名称</span><span class="brand__sub">radio</span></div>
  <div class="body">
    <div class="display">
      <div class="display__track"><div class="slide slide--0">
        <div class="slide__shade"></div>
        <div class="slide__on"><div class="lamp lamp--on"></div><span>on air</span></div>
        <span class="slide__title">早安摩登</span><span class="slide__meta">摩登音乐 · 07:00 – 09:00</span>
      </div></div>
      <div class="display__gloss"></div>
      <div class="dialscale display__scale"><div class="dialscale__ticks"></div><div class="dialscale__needle" style="left:0%"></div></div>
    </div>
    <div class="zone"><div class="zone__label"><span>直播频率</span><span class="zone__en">live</span></div><div class="well grid">{keys}</div></div>
    <div class="zone"><div class="zone__label"><span>智能体电台</span><span class="zone__en">audiolib</span></div><div class="well grid">{mkeys}</div></div>
    <div class="plate"><div class="plate__screw"></div><span class="plate__t">活动与广告位</span><div class="plate__screw"></div></div>
  </div>
  <div class="tabbar">
    <div class="tab"><div class="tab__ico ico ico--star"></div><span>爱乐积分</span></div>
    {knob("knob--tab")}
    <div class="tab"><div class="tab__ico ico ico--user"></div><span>我的会员</span></div>
  </div>
</div>"""

player = f"""
<div class="chassis player is-playing">
  <div class="nav" style="padding-top:44px;height:88px"><div class="round"><div class="ico ico--back"></div></div></div>
  <div class="speaker"><div class="speaker__halo"></div><img class="speaker__img" src="../assets/grille.png"><img class="speaker__img speaker__glow" src="../assets/grille-glow.png"></div>
  <div class="window">
    <div class="window__on"><div class="lamp lamp--on"></div><span>on air</span><span class="window__time">07:00 – 09:00</span></div>
    <span class="window__title">早安摩登</span><span class="window__src">摩登音乐</span>
    <div class="dialscale window__scale"><div class="dialscale__ticks"></div><div class="dialscale__needle" style="left:40%"></div></div>
    <div class="window__foot"><span>07:48</span><span>09:00</span></div>
    <div class="window__gloss"></div>
  </div>
  <div class="transport"><div class="round round--lg"><div class="ico ico--prev"></div></div>{knob("")}<div class="round round--lg"><div class="ico ico--next"></div></div></div>
  <div class="well aux">
    <div class="key key--sm"><div class="lamp"></div><span>收藏</span></div>
    <div class="key key--sm"><div class="lamp"></div><span>定时关闭</span></div>
    <div class="key key--sm"><span>节目单</span></div>
    <div class="key key--sm"><span>分享</span></div>
  </div>
</div>"""

html = f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>小程序样式核对</title>
<style>
body {{ margin:0; padding:24px; background:#77777C; display:flex; gap:48px; justify-content:center; flex-wrap:wrap; }}
.page {{ position:relative; width:375px; height:812px !important; overflow:hidden; border-radius:36px; box-shadow:0 0 0 9px #0E0E10; }}
.page .chassis {{ min-height:812px; }}
{css("app.wxss")}
</style>
<style>.p1 {{}} {css("pages/index/index.wxss")}</style>
<style>{css("pages/player/index.wxss")}</style>
</head><body>
<div class="page">{home}</div>
<div class="page">{player}</div>
</body></html>"""
(ROOT / "tools" / "preview.html").write_text(html, encoding="utf-8")
print("生成 tools/preview.html")
