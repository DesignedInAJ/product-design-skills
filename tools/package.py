#!/usr/bin/env python3
"""Build the downloadable ZIP for one plugin release.

The ZIP holds the skill folder at its top level (the same shape as the original
sketch-to-prototype snapshot), so people on independent accounts can import it
as a skill. File order and timestamps are fixed, so the same commit always
produces the same bytes.

Usage:
  python3 tools/package.py sketch-to-prototype          # -> dist/sketch-to-prototype-v1.0.0.zip
"""
import argparse
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXED_TIME = (2026, 1, 1, 0, 0, 0)
SKIP = {"__pycache__", ".DS_Store"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("plugin")
    ap.add_argument("--out", type=Path, default=ROOT / "dist")
    args = ap.parse_args()

    root = ROOT / "plugins" / args.plugin
    manifest = json.loads((root / ".codex-plugin/plugin.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    skills = root / manifest.get("skills", "./skills/")
    skill_dirs = sorted(p for p in skills.iterdir() if p.is_dir())
    if len(skill_dirs) != 1:
        sys.exit(f"expected one skill in {skills}, found {len(skill_dirs)}; package skills separately")

    args.out.mkdir(parents=True, exist_ok=True)
    target = args.out / f"{args.plugin}-v{version}.zip"
    skill = skill_dirs[0]
    files = sorted(p for p in skill.rglob("*") if p.is_file() and not SKIP & set(p.parts))
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in files:
            info = zipfile.ZipInfo(f"{skill.name}/{f.relative_to(skill).as_posix()}", FIXED_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o755 if f.suffix == ".py" else 0o644) << 16
            z.writestr(info, f.read_bytes())
    print(target.relative_to(ROOT) if target.is_relative_to(ROOT) else target)


if __name__ == "__main__":
    main()
