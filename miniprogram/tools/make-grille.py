"""生成播放页扬声器的两张孔洞图（透明底，528 × 528）。

    python3 tools/make-grille.py

assets/grille.png       孔洞本身：每个孔是一个暗洞，下沿带一点反光
assets/grille-glow.png  靠近中心的孔里透出的橙光，越往外越暗（播放时叠在上面呼吸）

这个脚本只在改孔洞样式时才需要重跑，不参与小程序运行。
"""
import math
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
C, STEP, R = 132, 10.4, 2.7


def holes():
    ring = 0
    while ring * STEP <= 126:
        r = ring * STEP
        n = 1 if ring == 0 else round(2 * math.pi * r / STEP)
        for i in range(n):
            a = i / n * math.pi * 2 + (math.pi / n if ring % 2 else 0)
            yield ring, C + r * math.cos(a), C + r * math.sin(a)
        ring += 1


def svg(body):
    return ('<!doctype html><html><body style="margin:0;background:transparent">'
            '<svg xmlns="http://www.w3.org/2000/svg" width="264" height="264" viewBox="0 0 264 264" style="display:block">'
            + body + '</svg></body></html>')


def shoot(html, out):
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "g.html"
        src.write_text(html, encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=2", "--window-size=264,264",
                        "--default-background-color=00000000",
                        f"--screenshot={out}", src.as_uri()],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("生成", out.name)


base = "".join(
    f'<circle cx="{x:.2f}" cy="{y + 1:.2f}" r="{R}" fill="rgba(255,255,255,.75)"/>'
    f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{R}" fill="#4B4B50"/>'
    for _, x, y in holes())
glow = "".join(
    f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{R}" fill="#E8501E" opacity="{1 - ring / 9:.2f}"/>'
    for ring, x, y in holes() if ring < 9)

(ROOT / "assets").mkdir(exist_ok=True)
shoot(svg(base), ROOT / "assets" / "grille.png")
shoot(svg(glow), ROOT / "assets" / "grille-glow.png")
