#!/usr/bin/env python3
"""ساخت نسخهٔ تک‌فایلی کورا‌هلث (preview.html).

چرا؟ نسخهٔ اصلی از ES Modules استفاده می‌کند که در حالت file:// اجرا نمی‌شود
(سیاست CORS مرورگر). این اسکریپت همهٔ CSS و JS را درون یک فایل HTML جمع می‌کند
تا با دوبار کلیک هم باز شود؛ نسخهٔ ماژولار برای سرور محلی دست‌نخورده می‌ماند.

اجرا:
    python3 build.py
نیازمندی: Node.js + esbuild (از طریق npx در دسترس است)
"""

import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "preview.html"

CSS_FILES = [
    "src/styles/tokens.css",
    "src/styles/app.css",
    "src/styles/ui.css",
    "src/styles/device.css",
]


def run_esbuild() -> str:
    """باندل JS به IIFE"""
    out = ROOT / ".build.app.js"
    candidates = [
        ["npx", "--yes", "esbuild"],
        ["esbuild"],
    ]
    for base in candidates:
        if shutil.which(base[0]) is None:
            continue
        cmd = base + [
            "src/js/app.js",
            "--bundle",
            "--format=iife",
            "--target=es2020",
            "--legal-comments=none",
            f"--outfile={out}",
        ]
        result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        if result.returncode == 0 and out.exists():
            code = out.read_text(encoding="utf-8")
            out.unlink()
            return code
        print(result.stderr[-800:], file=sys.stderr)
    sys.exit("esbuild در دسترس نیست. با «npm i -D esbuild» یا npx نصبش کنید.")


def relativize(text: str) -> str:
    """مسیرهای مطلق /public و /src را نسبی می‌کنیم تا file:// هم کار کند"""
    text = text.replace("'/public/", "'public/").replace('"/public/', '"public/')
    text = re.sub(r"url\((?:'|\")?/public/", lambda m: m.group(0).replace("/public/", "public/"), text)
    return text


def main() -> None:
    if not (ROOT / "index.html").exists():
        sys.exit("index.html پیدا نشد")

    html = (ROOT / "index.html").read_text(encoding="utf-8")

    # ۱) CSS: همه در یک <style>
    css = "\n\n".join(
        f"/* ==== {path} ==== */\n{relativize((ROOT / path).read_text(encoding='utf-8'))}"
        for path in CSS_FILES
    )
    html = re.sub(r'\s*<link rel="stylesheet" href="/src/styles/[^"]+">', "", html)
    html = html.replace("</head>", f"<style>\n{css}\n</style>\n</head>")

    # ۲) JS: باندل درون‌خطی به‌جای ماژول
    bundle = relativize(run_esbuild())
    html = re.sub(r'\s*<script type="module" src="[^"]+"></script>', "", html)
    html = html.replace(
        "</body>",
        f'<script>\n/* نسخهٔ تک‌فایلی — تولیدشده با build.py؛ این فایل را دستی ویرایش نکنید */\n{bundle}\n</script>\n</body>',
    )

    # ۳) عنوان و راهنمای داخلی
    html = html.replace(
        "<title>کورا‌هلث — همراه هوشمند سلامت</title>",
        "<title>کورا‌هلث — همراه هوشمند سلامت (نسخهٔ تک‌فایلی)</title>",
    )

    OUT.write_text(html, encoding="utf-8")
    size = OUT.stat().st_size / 1024
    print(f"ساخته شد: {OUT.name} — {size:.0f} کیلوبایت")
    print("این فایل را می‌توانید مستقیم در مرورگر باز کنید (نیازی به سرور نیست).")


if __name__ == "__main__":
    main()
