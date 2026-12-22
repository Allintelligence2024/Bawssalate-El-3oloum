#!/usr/bin/env python3
"""Build offline BAC figure packs for Cloudflare R2."""
from __future__ import annotations

import hashlib
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "bac-packs-src"
DIST = ROOT / "dist-packs"
PUBLIC_META = ROOT / "public" / "bac" / "packs-meta.json"

PACKS = [
    {"id": "se-2018-2022", "filiere": "se", "years": [2018, 2022], "titleAr": "حزمة 2018–2022 (المنهجية الحديثة)"},
    {"id": "m-2018-2022", "filiere": "m", "years": [2018, 2022], "titleAr": "حزمة 2018–2022 (المنهجية الحديثة)"},
    {"id": "se-2013-2017", "filiere": "se", "years": [2013, 2017], "titleAr": "حزمة 2013–2017 (أرشيف الأفكار)", "noteAr": "أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)"},
    {"id": "m-2013-2017", "filiere": "m", "years": [2013, 2017], "titleAr": "حزمة 2013–2017 (أرشيف الأفكار)", "noteAr": "أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)"},
]


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_entries(pack: dict) -> list[dict]:
    filiere = pack["filiere"]
    y0, y1 = pack["years"]
    base = SRC / filiere
    if not base.exists():
        return []
    entries = []
    for p in sorted(base.rglob("*.webp")):
        rel = p.relative_to(SRC).as_posix()  # se/2021-s1/ex2-doc1-a.webp
        parts = rel.split("/")
        if len(parts) < 3:
            continue
        year = int(parts[1].split("-")[0])
        if year < y0 or year > y1:
            continue
        # reuse name convention
        name = p.name
        import re
        m = re.match(r"^ex([123])-doc(\d+)(?:-([abc]))?\.webp$", name)
        if not m:
            continue
        ex = int(m.group(1)); doc = int(m.group(2)); fig = m.group(3)
        sujet = int(parts[1].split("-s")[1])
        fig_label = {"a": "أ", "b": "ب", "c": "ج"}.get(fig or "")
        label = f"الوثيقة ({doc})" + (f" — الشكل ({fig_label})" if fig_label else "")
        entries.append({
            "id": f"{filiere}-{year}-s{sujet}-ex{ex}-doc{doc}" + (f"-{fig}" if fig else ""),
            "filiere": filiere,
            "annee": year,
            "sujet": sujet,
            "exercice": ex,
            "doc": doc,
            **({"figure": fig} if fig else {}),
            "path": f"bac/{rel}",
            "labelAr": label,
            "width": 0,
            "height": 0,
            "sizeKb": round(p.stat().st_size / 1024, 1),
            "storage": "pack",
        })
    # fill width/height from webp
    from PIL import Image
    for e in entries:
        src = SRC / e["path"].replace("bac/", "", 1)
        with Image.open(src) as im:
            e["width"], e["height"] = im.size
    return entries


def build_one(pack: dict) -> dict | None:
    entries = collect_entries(pack)
    if not entries:
        return None
    DIST.mkdir(parents=True, exist_ok=True)
    zip_path = DIST / pack["filename"]
    manifest = {"packId": pack["id"], "version": "1", "entries": entries}
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for e in entries:
            src = SRC / e["path"].replace("bac/", "", 1)
            arc = e["path"].replace("bac/", "", 1)  # se/2021-s1/...
            z.write(src, arc)
        z.writestr("pack-manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
    size = zip_path.stat().st_size
    sha = sha256_file(zip_path)
    subjects = sorted({f"{e['annee']}-s{e['sujet']}" for e in entries})
    meta = {
        "id": pack["id"],
        "filiere": pack["filiere"],
        "years": pack["years"],
        "filename": pack["filename"],
        "titleAr": pack["titleAr"],
        **({"noteAr": pack["noteAr"]} if pack.get("noteAr") else {}),
        "sizeBytes": size,
        "figureCount": len(entries),
        "subjects": subjects,
        "sha256": sha,
        "version": "1",
    }
    if size > 6.5 * 1024 * 1024:
        print(f"ALERTE: {pack['id']} dépasse 6.5 Mo ({size/1024/1024:.2f} Mo)")
    return meta


def main() -> int:
    DIST.mkdir(parents=True, exist_ok=True)
    metas = []
    for pack in PACKS:
        meta = build_one(pack)
        if meta:
            metas.append(meta)
            print(f"OK {meta['id']}: {meta['figureCount']} figs, {meta['sizeBytes']/1024/1024:.2f} Mo, sha256={meta['sha256'][:12]}...")
        else:
            metas.append({**pack, "sizeBytes": 0, "figureCount": 0, "subjects": [], "sha256": "", "version": "0"})
            print(f"SKIP {pack['id']}: aucune figure source")
    catalog = {"version": 1, "packs": metas}
    (DIST / "packs-catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PUBLIC_META.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_META.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Catalog: {DIST / 'packs-catalog.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
