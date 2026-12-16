#!/usr/bin/env python3
"""Generate 1200x630 Open Graph / Twitter summary_large_image PNG cards."""

from __future__ import annotations

import hashlib
import html
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = REPO_ROOT / "content" / "post"
OUTPUT_DIR = REPO_ROOT / "static" / "img" / "og"
RSVG_BIN = "/opt/homebrew/bin/rsvg-convert"

SKIP_FILENAMES = {
    "cs329z-agent-optimization.md",
    "cs329z-agent-optimization.en.md",
}

ASCII_SLUG_RE = re.compile(r"^[A-Za-z0-9_-]+$")
LEADING_KINSOKU = set("，。！？；：、）》」』】〉”’.,!?;:)]}%")


def visual_width(ch: str) -> float:
    if ch == " ":
        return 0.34
    if ord(ch) < 128:
        if ch in "iljtI.,:;!|'`":
            return 0.36
        if ch in "mwMW@#%&":
            return 0.82
        return 0.58 if ch.isupper() else 0.52
    return 1.0


def wrap_text(text: str, max_units: float, max_lines: int) -> list[str]:
    """Wrap CJK + Latin text by estimated em units without splitting ASCII words."""
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []

    tokens: list[str] = []
    i = 0
    while i < len(text):
        ch = text[i]
        if ch == " ":
            tokens.append(" ")
            i += 1
        elif 0x21 <= ord(ch) <= 0x7E:
            j = i
            while j < len(text) and 0x21 <= ord(text[j]) <= 0x7E:
                j += 1
            tokens.append(text[i:j])
            i = j
        else:
            tokens.append(ch)
            i += 1

    lines: list[str] = []
    cur = ""
    cur_w = 0.0

    def token_width(tok: str) -> float:
        return sum(visual_width(c) for c in tok)

    truncated = False
    for idx, tok in enumerate(tokens):
        if not cur and tok == " ":
            continue
        tw = token_width(tok)
        if cur_w + tw <= max_units or not cur:
            if tw > max_units and len(tok) > 1:
                for ch in tok:
                    cw = visual_width(ch)
                    if cur and cur_w + cw > max_units:
                        lines.append(cur.rstrip())
                        if len(lines) >= max_lines:
                            truncated = True
                            break
                        cur = ch
                        cur_w = cw
                    else:
                        cur += ch
                        cur_w += cw
                if truncated:
                    break
            else:
                cur += tok
                cur_w += tw
        else:
            if tok[0] in LEADING_KINSOKU and cur_w + tw <= max_units + 1.1:
                cur += tok
                cur_w += tw
                continue
            lines.append(cur.rstrip())
            if len(lines) >= max_lines:
                truncated = True
                break
            if tok == " ":
                cur = ""
                cur_w = 0.0
            else:
                cur = tok
                cur_w = tw
    else:
        if cur.strip() and len(lines) < max_lines:
            lines.append(cur.rstrip())

    if truncated and lines:
        last = lines[-1].rstrip(" ,.;:，。；：、")
        if len(last) > 1:
            last = last[:-1]
        lines[-1] = last + "…"

    return lines


def parse_front_matter(md_text: str) -> tuple[dict[str, object], str]:
    lines = md_text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}, md_text

    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return {}, md_text

    meta: dict[str, object] = {}
    for raw in lines[1:end_idx]:
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", raw)
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            items = [
                item.strip().strip('"').strip("'")
                for item in inner.split(",")
                if item.strip()
            ]
            meta[key] = items
        else:
            meta[key] = val.strip('"').strip("'")
    body = "\n".join(lines[end_idx + 1 :])
    return meta, body


def fallback_excerpt(body: str) -> str:
    clean_lines: list[str] = []
    in_code = False
    for raw in body.splitlines():
        s = raw.strip()
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code or not s or s.startswith("#") or s.startswith("![") or s == "<!--more-->":
            continue
        if s.startswith("<"):
            continue
        s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
        s = re.sub(r"[*_`>]+", "", s)
        s = re.sub(r"\s+", " ", s).strip()
        if s:
            clean_lines.append(s)
        if sum(len(x) for x in clean_lines) >= 120:
            break
    return " ".join(clean_lines)


def card_filename_for_post(path: Path, slug: str | None) -> str:
    name = path.name
    is_en = name.endswith(".en.md")
    base = name[:-6] if is_en else name[:-3]
    suffix = ".en.png" if is_en else ".png"
    key = (slug or "").strip() or base
    if ASCII_SLUG_RE.match(key):
        return f"{key}{suffix}"
    digest = hashlib.md5(base.encode("utf-8")).hexdigest()[:12]
    return f"p-{digest}{suffix}"


def build_svg(meta_line: str, title: str, description: str, footer_left: str) -> str:
    title_units = sum(visual_width(c) for c in title)
    if title_units <= 19:
        title_size, title_lh = 50, 68
    elif title_units <= 34:
        title_size, title_lh = 44, 60
    else:
        title_size, title_lh = 38, 52

    title_max_units = 992 / title_size
    title_lines = wrap_text(title, title_max_units, max_lines=3)
    title_y0 = 194 if len(title_lines) <= 2 else 182

    desc_size, desc_lh = 23, 36
    desc_max_lines = 3 if len(title_lines) <= 2 else 2
    desc_lines = wrap_text(description, 992 / desc_size, max_lines=desc_max_lines)
    desc_y0 = title_y0 + len(title_lines) * title_lh + 26

    title_tspans = "\n".join(
        f'  <text x="104" y="{title_y0 + idx * title_lh}" '
        f'font-family="PingFang SC, Hiragino Sans GB, Noto Sans CJK SC, Segoe UI, sans-serif" '
        f'font-size="{title_size}" font-weight="700" fill="#1e2d3b">{html.escape(line)}</text>'
        for idx, line in enumerate(title_lines)
    )

    desc_tspans = "\n".join(
        f'  <text x="104" y="{desc_y0 + idx * desc_lh}" '
        f'font-family="PingFang SC, Hiragino Sans GB, Noto Sans CJK SC, Segoe UI, sans-serif" '
        f'font-size="{desc_size}" font-weight="400" fill="#5b6a79">{html.escape(line)}</text>'
        for idx, line in enumerate(desc_lines)
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2ece1"/>
      <stop offset="100%" stop-color="#e7dece"/>
    </linearGradient>
    <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="115%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#2c2216" flood-opacity="0.10"/>
    </filter>
  </defs>
  <rect width="1200" height="630" fill="url(#bgGrad)"/>
  <rect x="48" y="44" width="1104" height="542" rx="28" fill="#fcfaf5" stroke="#ddd4c5" stroke-width="1.5" filter="url(#cardShadow)"/>
  <rect x="104" y="98" width="6" height="24" rx="3" fill="#aa4f43"/>
  <text x="124" y="117" font-family="PingFang SC, Hiragino Sans GB, Noto Sans CJK SC, Segoe UI, sans-serif" font-size="22" font-weight="600" fill="#556473">{html.escape(meta_line)}</text>
  <text x="1096" y="138" text-anchor="end" font-family="Georgia, serif" font-size="68" font-weight="700" fill="#aa4f43" fill-opacity="0.22">“</text>
{title_tspans}
{desc_tspans}
  <line x1="104" y1="490" x2="1096" y2="490" stroke="#243442" stroke-opacity="0.12" stroke-width="1.5"/>
  <text x="104" y="534" font-family="Menlo, SFMono-Regular, Consolas, monospace" font-size="21" font-weight="500" fill="#6d7882">{html.escape(footer_left)}</text>
  <text x="1096" y="534" text-anchor="end" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#7d8790">Blowing in the wind</text>
</svg>
"""


def render_svg_to_png(svg_text: str, out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False, encoding="utf-8") as tmp:
        tmp.write(svg_text)
        tmp_path = tmp.name
    try:
        subprocess.run(
            [RSVG_BIN, "-w", "1200", "-h", "630", tmp_path, "-o", str(out_path)],
            check=True,
        )
    finally:
        os.unlink(tmp_path)


def tracked_post_files() -> list[Path]:
    res = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "ls-files", "content/post/*.md"],
        capture_output=True,
        text=True,
        check=True,
    )
    tracked = {REPO_ROOT / line.strip() for line in res.stdout.splitlines() if line.strip()}
    # Include newly authored posts even before staging, while excluding drafts.
    for path in CONTENT_DIR.glob("*.md"):
        if path.name in SKIP_FILENAMES:
            continue
        tracked.add(path)
    return sorted(p for p in tracked if p.name not in SKIP_FILENAMES and p.exists())


def main() -> int:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    default_svg = build_svg(
        meta_line="Bobo · Engineering & AI Systems",
        title="Blowing in the wind",
        description="Notes on AI agents, reinforcement learning, distributed systems, and engineering craft.",
        footer_left="alexzheng13.github.io · @zheng_max_",
    )
    render_svg_to_png(default_svg, OUTPUT_DIR / "default.png")

    posts = [Path(arg) for arg in sys.argv[1:]] if len(sys.argv) > 1 else tracked_post_files()
    count = 1
    for post_path in posts:
        meta, body = parse_front_matter(post_path.read_text(encoding="utf-8"))
        title = str(meta.get("title") or post_path.stem)
        desc = str(meta.get("description") or "").strip() or fallback_excerpt(body)
        raw_date = str(meta.get("date") or "").strip()
        date_str = raw_date[:10] if len(raw_date) >= 10 else raw_date
        cats = meta.get("categories")
        cat = cats[0] if isinstance(cats, list) and cats else ""

        meta_parts = ["Bobo"]
        if cat:
            meta_parts.append(str(cat))
        if date_str:
            meta_parts.append(date_str)

        slug = str(meta.get("slug") or "").strip() or None
        out_name = card_filename_for_post(post_path, slug)
        svg = build_svg(
            meta_line=" · ".join(meta_parts),
            title=title,
            description=desc,
            footer_left="alexzheng13.github.io · @zheng_max_",
        )
        render_svg_to_png(svg, OUTPUT_DIR / out_name)
        count += 1

    print(f"Generated {count} Open Graph cards in {OUTPUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
