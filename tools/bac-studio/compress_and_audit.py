#!/usr/bin/env python3
"""BAC figures pipeline: trim/resize/compress WebP + manifest generation + audit.

Usage:
  python tools/bac-studio/compress_and_audit.py --audit
  python tools/bac-studio/compress_and_audit.py --self-test
  python tools/bac-studio/compress_and_audit.py --rebuild-manifest
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_BAC = ROOT / "public" / "bac"
MANIFEST_PATH = PUBLIC_BAC / "manifest.json"
RAW_PDFS = ROOT / "raw-bac-pdfs"

NAME_RE = re.compile(r"^(?P<filiere>se|m)-(?P<annee>20\d{2})-s(?P<sujet>[12])-ex(?P<ex>[123])-doc(?P<doc>\d+)(?:-(?P<fig>[abc]))?\.webp$")


@dataclass
class ProcessResult:
    path: Path
    width: int
    height: int
    size_kb: float
    mode: str  # lossless|q85|q80
    grayscale: bool
    alert: str | None


def is_grayscale_like(img: Image.Image) -> bool:
    rgb = img.convert("RGB")
    # sample by downscaling for speed
    thumb = rgb.resize((max(1, rgb.width // 4), max(1, rgb.height // 4)))
    pixels = list(thumb.getdata())
    if not pixels:
        return True
    # colorfulness: average channel spread
    spread = sum((max(r, g, b) - min(r, g, b)) for r, g, b in pixels) / len(pixels)
    return spread < 12.0


def trim_white(img: Image.Image, padding: int = 12) -> Image.Image:
    rgb = img.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg)
    # tolerate slight JPEG/PDF noise
    bbox = diff.getbbox()
    if not bbox:
        return rgb
    # expand bbox by finding near-white threshold area
    gray = diff.convert("L")
    mask = gray.point(lambda p: 255 if p > 18 else 0)
    bbox2 = mask.getbbox() or bbox
    l, t, r, b = bbox2
    l = max(0, l - padding)
    t = max(0, t - padding)
    r = min(rgb.width, r + padding)
    b = min(rgb.height, b + padding)
    if r <= l or b <= t:
        return rgb
    return rgb.crop((l, t, r, b))


def resize_max_width(img: Image.Image, max_width: int = 1000) -> Image.Image:
    if img.width <= max_width:
        return img
    h = round(img.height * (max_width / img.width))
    return img.resize((max_width, max(1, h)), Image.LANCZOS)


def _save_webp(img: Image.Image, path: Path, *, lossless: bool, quality: int) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    params = {"format": "WEBP", "method": 6}
    if lossless:
        params["lossless"] = True
        params["quality"] = 100
    else:
        params["quality"] = quality
    img.save(path, **params)
    return path.stat().st_size


def compress_image(img: Image.Image, out_path: Path) -> ProcessResult:
    work = trim_white(img, padding=12)
    work = resize_max_width(work, 1000)
    gray = is_grayscale_like(work)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if gray:
        # try lossless and q85, keep smaller (while preserving legibility)
        tmp_lossless = out_path.with_suffix(".lossless.tmp.webp")
        tmp_q85 = out_path.with_suffix(".q85.tmp.webp")
        try:
            size_l = _save_webp(work, tmp_lossless, lossless=True, quality=100)
            size_q = _save_webp(work, tmp_q85, lossless=False, quality=85)
            if size_l <= size_q * 1.15:  # prefer crisp lossless unless much bigger
                tmp_lossless.replace(out_path)
                tmp_q85.unlink(missing_ok=True)
                chosen_size = size_l
                mode = "lossless"
            else:
                tmp_q85.replace(out_path)
                tmp_lossless.unlink(missing_ok=True)
                chosen_size = size_q
                mode = "q85"
        finally:
            tmp_lossless.unlink(missing_ok=True)
            tmp_q85.unlink(missing_ok=True)
    else:
        chosen_size = _save_webp(work, out_path, lossless=False, quality=80)
        mode = "q80"

    size_kb = chosen_size / 1024
    alert = None
    limit = 75.0 if gray else 95.0
    if size_kb > limit:
        alert = f"poids {size_kb:.1f} Ko > {limit:.0f} Ko"
    if work.width < 350:
        alert = ((alert + " ; ") if alert else "") + f"largeur {work.width}px < 350px"
    return ProcessResult(out_path, work.width, work.height, size_kb, mode, gray, alert)


def entry_from_path(path: Path) -> dict | None:
    m = NAME_RE.match(path.name)
    if not m:
        return None
    filiere = m.group("filiere")
    annee = int(m.group("annee"))
    sujet = int(m.group("sujet"))
    ex = int(m.group("ex"))
    doc = int(m.group("doc"))
    fig = m.group("fig")
    # label
    fig_label = {"a": "أ", "b": "ب", "c": "ج"}.get(fig or "")
    label = f"الوثيقة ({_ar_num(doc)})"
    if fig_label:
        label += f" — الشكل ({fig_label})"
    rel = path.relative_to(PUBLIC_BAC).as_posix()
    with Image.open(path) as im:
        w, h = im.size
    size_kb = round(path.stat().st_size / 1024, 1)
    storage = "bundled" if annee >= 2023 else "pack"
    return {
        "id": path.stem,
        "filiere": filiere,
        "annee": annee,
        "sujet": sujet,
        "exercice": ex,
        "doc": doc,
        **({"figure": fig} if fig else {}),
        "path": f"bac/{rel}",
        "labelAr": label,
        "width": w,
        "height": h,
        "sizeKb": size_kb,
        "storage": storage,
    }


def _ar_num(n: int) -> str:
    # simple Arabic-Indic digits
    table = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
    return str(n).translate(table)


def rebuild_manifest() -> list[dict]:
    PUBLIC_BAC.mkdir(parents=True, exist_ok=True)
    entries = []
    for p in sorted(PUBLIC_BAC.rglob("*.webp")):
        e = entry_from_path(p)
        if e:
            entries.append(e)
    entries.sort(key=lambda e: (e["filiere"], -e["annee"], e["sujet"], e["exercice"], e["doc"], e.get("figure", "")))
    existing = {}
    if MANIFEST_PATH.exists():
        try:
            existing = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            existing = {}
    completed = existing.get("completedSubjects", []) if isinstance(existing, dict) else []
    payload = {"entries": entries, "completedSubjects": completed}
    MANIFEST_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return entries


def audit() -> int:
    entries = rebuild_manifest()
    alerts: list[str] = []
    # stray PDFs in public
    for p in (ROOT / "public").rglob("*.pdf"):
        alerts.append(f"PDF interdit dans public/: {p.relative_to(ROOT).as_posix()}")
    for p in (ROOT / "dist").rglob("*.pdf") if (ROOT / "dist").exists() else []:
        alerts.append(f"PDF interdit dans dist/: {p.relative_to(ROOT).as_posix()}")
    # validate names and sizes
    seen = set()
    total = 0
    for p in sorted(PUBLIC_BAC.rglob("*.webp")):
        total += p.stat().st_size
        e = entry_from_path(p)
        if not e:
            alerts.append(f"nom hors convention: {p.relative_to(ROOT).as_posix()}")
            continue
        if e["id"] in seen:
            alerts.append(f"doublon id: {e['id']}")
        seen.add(e["id"])
        gray = is_grayscale_like(Image.open(p))
        limit = 75 if gray else 95
        if e["sizeKb"] > limit:
            alerts.append(f"poids > {limit}Ko: {e['path']} ({e['sizeKb']} Ko)")
        if e["width"] < 350:
            alerts.append(f"largeur < 350px: {e['path']} ({e['width']}px)")
    # noyau APK uniquement 2023-2026 dans public/bac/
    for e in entries:
        if 2013 <= e["annee"] <= 2022:
            alerts.append(f"figure 2013-2022 interdite dans public/bac/: {e['path']}")
        if e["sizeKb"] > 110:
            alerts.append(f"poids > 110Ko: {e['path']} ({e['sizeKb']} Ko)")
    for p in list(PUBLIC_BAC.rglob("*.png")) + list(PUBLIC_BAC.rglob("*.jpg")) + list(PUBLIC_BAC.rglob("*.jpeg")):
        alerts.append(f"image non-WebP interdite: {p.relative_to(ROOT).as_posix()}")

    # tableau budget par sujet
    par_sujet: dict[str, dict] = {}
    for e in entries:
        k = f"{e['filiere']}-{e['annee']}-s{e['sujet']}"
        s = par_sujet.setdefault(k, {"n": 0, "ko": 0.0, "max": 0.0, "alerts": 0})
        s["n"] += 1
        s["ko"] += float(e["sizeKb"])
        s["max"] = max(s["max"], float(e["sizeKb"]))
    print("Sujet                Figures   Poids Ko   Max Ko/figure   Alertes")
    for k in sorted(par_sujet):
        s = par_sujet[k]
        print(f"{k:<20} {s['n']:>7} {s['ko']:>10.1f} {s['max']:>15.1f} {s['alerts']:>9}")

    total_mo = total / 1024 / 1024
    if total_mo > 8.0:
        alerts.append(f"poids total embarqué {total_mo:.2f} Mo > 8.0 Mo (hard cap)")
    elif total_mo > 6.0:
        print(f"⚠️ Budget cible dépassé: {total_mo:.2f} Mo > 6.0 Mo (cible)")
    print(f"BAC figures: {len(entries)} figure(s), total {total_mo:.2f} Mo")
    print(f"Manifest: {MANIFEST_PATH.relative_to(ROOT).as_posix()}")
    if alerts:
        print("ALERTES:")
        for a in alerts:
            print(f" - {a}")
        return 1
    print("Aucune alerte.")
    return 0


def self_test() -> int:
    from PIL import ImageDraw

    tmp = ROOT / "tools" / "bac-studio" / ".cache" / "_selftest"
    out = PUBLIC_BAC / "_selftest"
    tmp.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    try:
        # synthetic B/W curve 1600x900 with white margins
        img = Image.new("RGB", (1600, 900), (255, 255, 255))
        d = ImageDraw.Draw(img)
        # axes
        d.line((200, 750, 1400, 750), fill=(0, 0, 0), width=3)
        d.line((200, 150, 200, 750), fill=(0, 0, 0), width=3)
        # curve
        pts = [(200 + i * 20, 750 - int(500 * (1 / (1 + ((i - 30) / 8) ** 2)))) for i in range(60)]
        d.line(pts, fill=(0, 0, 0), width=4)
        d.text((220, 160), "P53A (u.a.)", fill=(0, 0, 0))
        d.text((1300, 760), "t (h)", fill=(0, 0, 0))

        res = compress_image(img, out / "se-2099-s1-ex1-doc1-a.webp")
        ok = True
        if res.width > 1000:
            print(f"FAIL width {res.width}")
            ok = False
        if res.width < 350:
            print(f"FAIL width too small {res.width}")
            ok = False
        if res.size_kb >= 50:
            print(f"FAIL size {res.size_kb:.1f} Ko >= 50 Ko")
            ok = False
        with Image.open(out / "se-2099-s1-ex1-doc1-a.webp") as im:
            im.verify()
        # ensure trimming happened (smaller than 1600)
        if res.width >= 1500:
            print(f"FAIL trim not applied width {res.width}")
            ok = False
        print(f"SELFTEST {'OK' if ok else 'FAIL'} — {res.width}x{res.height}, {res.size_kb:.1f} Ko, mode={res.mode}, gray={res.grayscale}")
        return 0 if ok else 1
    finally:
        # cleanup: never leave test artifacts
        for p in out.glob("se-2099-*"):
            p.unlink(missing_ok=True)
        try:
            out.rmdir()
        except OSError:
            pass
        # keep manifest clean/empty unless real figures exist
        rebuild_manifest()


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--audit", action="store_true", help="rebuild manifest and audit")
    ap.add_argument("--rebuild-manifest", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args(argv)

    if args.self_test:
        return self_test()
    if args.rebuild_manifest:
        entries = rebuild_manifest()
        print(f"Manifest rebuilt: {len(entries)} entries")
        return 0
    if args.audit:
        return audit()

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
