#!/usr/bin/env python3
from __future__ import annotations

import io
import json
import mimetypes
import os
import re
import sys
import traceback
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import fitz  # PyMuPDF
from PIL import Image

from compress_and_audit import (
    ROOT,
    PUBLIC_BAC,
    MANIFEST_PATH,
    RAW_PDFS,
    compress_image,
    rebuild_manifest,
)

HOST = "127.0.0.1"
PORT = 8765
PACKS_SRC = ROOT / "bac-packs-src"
CACHE = ROOT / "tools" / "bac-studio" / ".cache"
CACHE.mkdir(parents=True, exist_ok=True)

FILIERE_MAP = {"se": "SN", "m": "M"}  # normalized -> folder
FILIERE_FROM_FOLDER = {"SN": "se", "M": "m"}


def json_bytes(obj) -> bytes:
    return json.dumps(obj, ensure_ascii=False).encode("utf-8")


def safe_name(name: str) -> str:
    name = os.path.basename(name or "")
    if not re.fullmatch(r"[A-Za-z0-9._()\-\s]+", name):
        raise ValueError("nom de fichier invalide")
    return name


def pdf_path(filiere: str, filename: str) -> Path:
    folder = FILIERE_MAP.get(filiere)
    if not folder:
        raise ValueError("filière invalide")
    p = (RAW_PDFS / folder / safe_name(filename)).resolve()
    if RAW_PDFS.resolve() not in p.parents:
        raise ValueError("chemin invalide")
    if p.suffix.lower() != ".pdf" or not p.exists():
        raise FileNotFoundError("PDF introuvable")
    return p


def detect_year(name: str) -> int | None:
    m = re.search(r"(20\d{2})", name)
    if not m:
        return None
    y = int(m.group(1))
    return y if 2013 <= y <= 2026 else None


def detect_sujet(name: str) -> int | None:
    # common patterns: s1, sujet 1, session 1
    m = re.search(r"(?:sujet|session|s)[ _-]*([12])", name, re.I)
    if m:
        return int(m.group(1))
    return None


def list_pdfs() -> dict:
    out = {"se": [], "m": []}
    for folder, filiere in FILIERE_FROM_FOLDER.items():
        base = RAW_PDFS / folder
        if not base.exists():
            continue
        for p in sorted(base.glob("*.pdf")):
            try:
                doc = fitz.open(p)
                pages = doc.page_count
                doc.close()
            except Exception:
                pages = 0
            out[filiere].append({
                "name": p.name,
                "pages": pages,
                "year": detect_year(p.name),
                "sujet": detect_sujet(p.name),
            })
    return out


def render_page_png(filiere: str, filename: str, page: int) -> tuple[bytes, int, int]:
    p = pdf_path(filiere, filename)
    key = re.sub(r"[^A-Za-z0-9._-]+", "_", f"{filiere}__{p.stem}__p{page}__300")
    cache_path = CACHE / f"{key}.png"
    meta_path = CACHE / f"{key}.json"
    if cache_path.exists() and meta_path.exists():
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        return cache_path.read_bytes(), int(meta["w"]), int(meta["h"])

    doc = fitz.open(p)
    try:
        if page < 1 or page > doc.page_count:
            raise ValueError("page hors limites")
        pg = doc.load_page(page - 1)
        mat = fitz.Matrix(300 / 72, 300 / 72)
        pix = pg.get_pixmap(matrix=mat, alpha=False)
        png = pix.tobytes("png")
        cache_path.write_bytes(png)
        meta_path.write_text(json.dumps({"w": pix.width, "h": pix.height}), encoding="utf-8")
        return png, pix.width, pix.height
    finally:
        doc.close()


def build_dest(filiere: str, annee: int, sujet: int, ex: int, doc_n: int, fig: str | None) -> Path:
    if filiere not in ("se", "m"):
        raise ValueError("filière invalide")
    if annee < 2013 or annee > 2026:
        raise ValueError("année invalide")
    if sujet not in (1, 2) or ex not in (1, 2, 3):
        raise ValueError("sujet/exercice invalide")
    if doc_n < 1 or doc_n > 20:
        raise ValueError("doc invalide")
    if fig not in (None, "", "a", "b", "c"):
        raise ValueError("figure invalide")
    suffix = f"-{fig}" if fig else ""
    # 2023-2026 -> noyau APK ; 2013-2022 -> packs offline (hors APK)
    root = PUBLIC_BAC if annee >= 2023 else PACKS_SRC
    return root / filiere / f"{annee}-s{sujet}" / f"ex{ex}-doc{doc_n}{suffix}.webp"


def read_json_body(handler: BaseHTTPRequestHandler) -> dict:
    n = int(handler.headers.get("Content-Length", "0"))
    raw = handler.rfile.read(n) if n > 0 else b"{}"
    return json.loads(raw.decode("utf-8"))


class Handler(BaseHTTPRequestHandler):
    server_version = "BacStudio/1.0"

    def _send(self, code: int, body: bytes, content_type: str = "application/json; charset=utf-8"):
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _err(self, code: int, msg: str):
        self._send(code, json_bytes({"ok": False, "error": msg}))

    def do_GET(self):
        try:
            u = urlparse(self.path)
            if u.path == "/" or u.path == "/index.html":
                p = ROOT / "tools" / "bac-studio" / "index.html"
                return self._send(200, p.read_bytes(), "text/html; charset=utf-8")
            if u.path == "/api/pdfs":
                return self._send(200, json_bytes({"ok": True, "pdfs": list_pdfs()}))
            if u.path == "/api/coverage":
                manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries":[],"completedSubjects":[]}
                if isinstance(manifest, list): manifest = {"entries": manifest, "completedSubjects": []}
                entries = manifest.get("entries", [])
                completed = set(manifest.get("completedSubjects", []))

                def pack_files(filiere: str, y0: int, y1: int):
                    base = PACKS_SRC / filiere
                    out = []
                    if base.exists():
                        for p in base.rglob("*.webp"):
                            try:
                                y = int(p.relative_to(base).parts[0].split("-")[0])
                            except Exception:
                                continue
                            if y0 <= y <= y1:
                                out.append((y, p))
                    return out

                def case(filiere: str, annee: int, sujet: int, count: int, kb: float, status: str):
                    return {"key": f"{filiere}-{annee}-s{sujet}", "filiere": filiere, "annee": annee,
                            "sujet": sujet, "count": count, "kb": round(kb, 1), "status": status}

                groups = []
                apk = []
                for filiere in ("se", "m"):
                    for annee in (2026, 2025, 2024, 2023):
                        for sujet in (1, 2):
                            es = [e for e in entries if e.get("filiere") == filiere and e.get("annee") == annee and e.get("sujet") == sujet]
                            kb = sum(float(e.get("sizeKb", 0)) for e in es)
                            key = f"{filiere}-{annee}-s{sujet}"
                            st = "validated" if key in completed else ("in_progress" if es else "empty")
                            apk.append(case(filiere, annee, sujet, len(es), kb, st))
                groups.append({"id": "apk", "title": "2023–2026 (APK)", "cases": apk})
                for gid, title, y0, y1 in (("modern", "2018–2022 (Pack Moderne)", 2018, 2022), ("archive", "2013–2017 (Pack Archive)", 2013, 2017)):
                    cs = []
                    for filiere in ("se", "m"):
                        files = pack_files(filiere, y0, y1)
                        for annee in range(y1, y0 - 1, -1):
                            for sujet in (1, 2):
                                fs = [p for (y, p) in files if y == annee and f"-s{sujet}" in p.parent.name]
                                kb = sum(p.stat().st_size for p in fs) / 1024
                                cs.append(case(filiere, annee, sujet, len(fs), kb, "in_progress" if fs else "empty"))
                    groups.append({"id": gid, "title": title, "cases": cs})
                return self._send(200, json_bytes({"ok": True, "groups": groups, "completedSubjects": list(completed)}))

            if u.path == "/api/page":
                q = parse_qs(u.query)
                filiere = q.get("filiere", ["se"])[0]
                filename = q.get("file", [""])[0]
                page = int(q.get("page", ["1"])[0])
                png, w, h = render_page_png(filiere, filename, page)
                # send png with metadata headers
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("X-Image-Width", str(w))
                self.send_header("X-Image-Height", str(h))
                self.send_header("Content-Length", str(len(png)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return self.wfile.write(png)
            if u.path.startswith("/bac/"):
                # preview saved webp from public/bac
                rel = u.path.lstrip("/")
                target = (ROOT / "public" / rel).resolve()
                if PUBLIC_BAC.resolve() not in target.parents and target != PUBLIC_BAC.resolve():
                    return self._err(403, "forbidden")
                if not target.exists() or not target.is_file():
                    return self._err(404, "not found")
                mime = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
                return self._send(200, target.read_bytes(), mime)
            return self._err(404, "not found")
        except FileNotFoundError as e:
            return self._err(404, str(e))
        except Exception as e:
            traceback.print_exc()
            return self._err(500, str(e))

    def do_POST(self):
        try:
            u = urlparse(self.path)
            if u.path == "/api/save":
                body = read_json_body(self)
                filiere = body["filiere"]
                filename = body["file"]
                page = int(body["page"])
                # rect in rendered image pixels
                x = float(body["x"]); y = float(body["y"]); w = float(body["w"]); h = float(body["h"])
                annee = int(body["annee"]); sujet = int(body["sujet"]); ex = int(body["exercice"]); doc_n = int(body["doc"])
                fig = (body.get("figure") or None)
                if fig == "":
                    fig = None

                png, img_w, img_h = render_page_png(filiere, filename, page)
                # clamp rect
                x = max(0, min(x, img_w - 1)); y = max(0, min(y, img_h - 1))
                w = max(1, min(w, img_w - x)); h = max(1, min(h, img_h - y))
                crop_box = (int(x), int(y), int(x + w), int(y + h))

                with Image.open(io.BytesIO(png)) as im:
                    cropped = im.crop(crop_box)
                    dest = build_dest(filiere, annee, sujet, ex, doc_n, fig)
                    res = compress_image(cropped, dest)

                manifest = rebuild_manifest() if dest.is_relative_to(PUBLIC_BAC) else []
                entry = next((e for e in manifest if e["id"] == dest.stem), None)
                if entry is None:
                    entry = {
                        "id": dest.stem, "filiere": filiere, "annee": annee, "sujet": sujet,
                        "exercice": ex, "doc": doc_n, **({"figure": fig} if fig else {}),
                        "path": dest.relative_to(ROOT).as_posix().replace("bac-packs-src/", "bac/"),
                        "labelAr": "", "width": res.width, "height": res.height,
                        "sizeKb": round(res.size_kb, 1), "storage": "pack",
                    }
                return self._send(200, json_bytes({
                    "ok": True,
                    "entry": entry,
                    "result": {
                        "width": res.width, "height": res.height, "sizeKb": round(res.size_kb, 1),
                        "mode": res.mode, "grayscale": res.grayscale, "alert": res.alert,
                        "path": entry["path"] if entry else str(dest),
                    },
                    "manifestCount": len(manifest),
                }))

            if u.path == "/api/mark-complete":
                body = read_json_body(self)
                key = str(body.get("key",""))
                if not re.fullmatch(r"(se|m)-20\d{2}-s[12]", key): return self._err(400, "key invalide")
                manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries":[],"completedSubjects":[]}
                if isinstance(manifest, list): manifest = {"entries": manifest, "completedSubjects": []}
                done = set(manifest.get("completedSubjects", []))
                if key in done: done.remove(key)
                else: done.add(key)
                manifest["completedSubjects"] = sorted(done)
                MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                return self._send(200, json_bytes({"ok":True, "completedSubjects": manifest["completedSubjects"]}))

            if u.path == "/api/delete":
                body = read_json_body(self)
                fig_id = str(body.get("id", ""))
                if not re.fullmatch(r"[a-z0-9\-]+", fig_id):
                    return self._err(400, "id invalide")
                # find and delete
                deleted = False
                for p in list(PUBLIC_BAC.rglob(f"{fig_id}.webp")) + list(PACKS_SRC.rglob(f"{fig_id}.webp")):
                    p.unlink(missing_ok=True)
                    deleted = True
                manifest = rebuild_manifest()
                return self._send(200, json_bytes({"ok": True, "deleted": deleted, "manifestCount": len(manifest)}))

            return self._err(404, "not found")
        except Exception as e:
            traceback.print_exc()
            return self._err(400, str(e))

    def log_message(self, fmt, *args):
        sys.stdout.write("[bac-studio] " + (fmt % args) + "\n")


def main():
    PUBLIC_BAC.mkdir(parents=True, exist_ok=True)
    if not MANIFEST_PATH.exists():
        MANIFEST_PATH.write_text("[]\n", encoding="utf-8")
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"BAC Studio -> http://{HOST}:{PORT}")
    print(f"RAW PDFs: {RAW_PDFS}")
    print(f"Output:   {PUBLIC_BAC}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
