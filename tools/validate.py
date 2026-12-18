#!/usr/bin/env python3
"""Validate the design-skills marketplace before merging or tagging.

Checks the marketplace file, every plugin manifest, every bundled skill, the
changelog entry for each plugin version, and files that must not be
redistributed. Standard library only.

Usage:
  python3 tools/validate.py                 # validate the whole repository
  python3 tools/validate.py --tag sketch-to-prototype-v1.0.0
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MARKETPLACE = ROOT / ".agents/plugins/marketplace.json"

NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
SEMVER_RE = re.compile(r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$")
INSTALL = {"NOT_AVAILABLE", "AVAILABLE", "INSTALLED_BY_DEFAULT"}
AUTH = {"ON_INSTALL", "ON_USE"}

# Material that must never ship: recordings, review exports, credentials, caches.
BLOCKED_SUFFIXES = {".mov", ".mp4", ".m4a", ".webm", ".wav", ".mkv", ".aac", ".caf",
                    ".pem", ".key", ".p12", ".pyc"}
BLOCKED_NAMES = {".env", ".DS_Store", "credentials.json", "grounding.json", "aligned.json"}
BLOCKED_PATTERNS = [re.compile(p) for p in (r"\.voice\.", r"(?i)^review.*\.(zip|json)$")]
SECRET_PATTERNS = [re.compile(p) for p in (
    r"sk-[A-Za-z0-9_-]{20,}", r"ghp_[A-Za-z0-9]{30,}", r"github_pat_[A-Za-z0-9_]{30,}",
    r"AKIA[0-9A-Z]{16}", r"xox[abpr]-[A-Za-z0-9-]{10,}",
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----")]
MAX_FILE_BYTES = 5 * 1024 * 1024
# Retired example content and third-party platform names that must not return to a plugin.
RETIRED_TERMS = re.compile(r"(?i)\b(andora|airbnb|vrbo|booking\.com|casa marina|juniper cottage)\b")

errors, warnings = [], []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def rel(p):
    return p.relative_to(ROOT).as_posix()


def load_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        err(f"{rel(path)}: missing")
    except json.JSONDecodeError as e:
        err(f"{rel(path)}: invalid JSON ({e})")
    return None


def check_relative(path_value, where):
    if not isinstance(path_value, str) or not path_value.startswith("./"):
        err(f"{where}: path must be relative and start with ./ (got {path_value!r})")
        return False
    if ".." in Path(path_value).parts:
        err(f"{where}: path must stay inside the plugin ({path_value!r})")
        return False
    return True


def placeholders(obj, where):
    text = json.dumps(obj)
    if "[TODO" in text:
        err(f"{where}: contains [TODO] placeholders")


def frontmatter(skill_md):
    text = skill_md.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        err(f"{rel(skill_md)}: missing YAML frontmatter")
        return {}, text
    fields = {}
    for line in m.group(1).splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            k, v = line.split(":", 1)
            fields[k.strip()] = v.strip().strip('"').strip("'")
    return fields, text[m.end():]


def check_skill(skill_dir):
    skill_md = skill_dir / "SKILL.md"
    if not skill_md.is_file():
        err(f"{rel(skill_dir)}: missing SKILL.md")
        return
    fm, body = frontmatter(skill_md)
    name, desc = fm.get("name", ""), fm.get("description", "")
    if name != skill_dir.name:
        err(f"{rel(skill_md)}: name {name!r} must match folder {skill_dir.name!r}")
    if not NAME_RE.match(name) or len(name) > 64:
        err(f"{rel(skill_md)}: name must be kebab-case and at most 64 characters")
    if not desc:
        err(f"{rel(skill_md)}: description is required")
    elif len(desc) > 1024 or "<" in desc or ">" in desc:
        err(f"{rel(skill_md)}: description must be at most 1024 characters with no angle brackets")
    # Every bundled path the instructions point to must exist.
    for md in [skill_md, *sorted((skill_dir / "references").glob("*.md"))]:
        text = md.read_text(encoding="utf-8")
        # Skip paths that are part of a URL (preceded by "/" or another path character).
        for ref in sorted(set(re.findall(r"(?<![\w./-])((?:references|assets|scripts|agents)/[\w./-]+\.\w+)", text))):
            ref = ref.rstrip(".")
            if not (skill_dir / ref).exists():
                err(f"{rel(md)}: refers to {ref}, which is not in the skill")
    for py in sorted((skill_dir / "scripts").glob("*.py")):
        try:
            compile(py.read_text(encoding="utf-8"), str(py), "exec")
        except SyntaxError as e:
            err(f"{rel(py)}: does not compile ({e})")


def check_files(base):
    for f in sorted(p for p in base.rglob("*") if p.is_file()):
        if f.suffix.lower() in BLOCKED_SUFFIXES or f.name in BLOCKED_NAMES \
                or any(p.search(f.name) for p in BLOCKED_PATTERNS) or "__pycache__" in f.parts:
            err(f"{rel(f)}: file type must not be redistributed")
            continue
        size = f.stat().st_size
        if size > MAX_FILE_BYTES:
            warn(f"{rel(f)}: {size / 1048576:.1f} MB; keep large media out of the plugin")
        if f.suffix.lower() in {".md", ".py", ".js", ".jsx", ".css", ".html", ".json", ".yaml", ".yml", ".txt"}:
            text = f.read_text(encoding="utf-8", errors="replace")
            for p in SECRET_PATTERNS:
                if p.search(text):
                    err(f"{rel(f)}: looks like it contains a credential ({p.pattern})")
            found = sorted({m.group(0) for m in RETIRED_TERMS.finditer(text)})
            if found:
                err(f"{rel(f)}: contains retired example content {found}")


def changelog_has(plugin, version):
    path = ROOT / "CHANGELOG.md"
    if not path.is_file():
        err("CHANGELOG.md: missing")
        return
    text = path.read_text(encoding="utf-8")
    section = re.search(rf"^## {re.escape(plugin)}\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
    if not section:
        err(f"CHANGELOG.md: no '## {plugin}' section")
    elif not re.search(rf"^### {re.escape(version)}\b", section.group(1), re.M):
        err(f"CHANGELOG.md: no '### {version}' entry under '## {plugin}'")


def check_plugin(entry, idx):
    where = f"marketplace.json plugins[{idx}]"
    name = entry.get("name")
    if not isinstance(name, str) or not NAME_RE.match(name):
        err(f"{where}: name must be kebab-case")
        return None
    src = entry.get("source") or {}
    if src.get("source") != "local":
        err(f"{where}: source.source must be 'local'")
    if not check_relative(src.get("path"), f"{where}.source.path"):
        return None
    root = (MARKETPLACE.parents[2] / src["path"]).resolve()
    if root.name != name:
        err(f"{where}: folder {root.name!r} must match name {name!r}")
    policy = entry.get("policy") or {}
    if policy.get("installation") not in INSTALL:
        err(f"{where}: policy.installation must be one of {sorted(INSTALL)}")
    if policy.get("authentication") not in AUTH:
        err(f"{where}: policy.authentication must be one of {sorted(AUTH)}")
    if not entry.get("category"):
        err(f"{where}: category is required")

    manifest_dir = root / ".codex-plugin"
    manifest = load_json(manifest_dir / "plugin.json")
    if manifest is None:
        return None
    extra = [p.name for p in manifest_dir.iterdir() if p.name != "plugin.json"]
    if extra:
        err(f"{rel(manifest_dir)}: only plugin.json belongs here (found {extra})")
    mwhere = rel(manifest_dir / "plugin.json")
    placeholders(manifest, mwhere)
    if manifest.get("name") != name:
        err(f"{mwhere}: name {manifest.get('name')!r} must match marketplace entry {name!r}")
    version = manifest.get("version", "")
    if not SEMVER_RE.match(version):
        err(f"{mwhere}: version {version!r} is not semantic (MAJOR.MINOR.PATCH)")
    if not manifest.get("description"):
        err(f"{mwhere}: description is required")
    for key in ("skills", "hooks", "mcpServers", "apps"):
        if key in manifest and check_relative(manifest[key], f"{mwhere}.{key}"):
            if not (root / manifest[key]).exists():
                err(f"{mwhere}.{key}: {manifest[key]} does not exist")
    ui = manifest.get("interface") or {}
    prompts = ui.get("defaultPrompt", [])
    if isinstance(prompts, str):
        prompts = [prompts]
    if len(prompts) > 3:
        warn(f"{mwhere}: only the first 3 defaultPrompt entries are shown")
    for p in prompts:
        if len(p) > 128:
            err(f"{mwhere}: defaultPrompt over 128 characters will be truncated: {p[:40]}...")
    for key in ("composerIcon", "logo"):
        if key in ui and check_relative(ui[key], f"{mwhere}.interface.{key}") and not (root / ui[key]).is_file():
            err(f"{mwhere}.interface.{key}: {ui[key]} does not exist")
    for shot in ui.get("screenshots", []):
        if not shot.startswith("./assets/") or not shot.endswith(".png") or not (root / shot).is_file():
            err(f"{mwhere}: screenshot {shot!r} must be an existing PNG under ./assets/")

    skills_dir = root / manifest.get("skills", "./skills/")
    skill_dirs = sorted(p for p in skills_dir.iterdir() if p.is_dir()) if skills_dir.is_dir() else []
    if not skill_dirs:
        err(f"{rel(root)}: no skills found")
    for d in skill_dirs:
        check_skill(d)
    check_files(root)
    changelog_has(name, version)
    return name, version


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tag", help="release tag to check against the plugin version, e.g. sketch-to-prototype-v1.0.0")
    args = ap.parse_args()

    market = load_json(MARKETPLACE)
    versions = {}
    if market is not None:
        placeholders(market, "marketplace.json")
        if not market.get("name"):
            err("marketplace.json: name is required")
        plugins = market.get("plugins")
        if not isinstance(plugins, list) or not plugins:
            err("marketplace.json: plugins must be a non-empty list")
            plugins = []
        names = [p.get("name") for p in plugins]
        for dup in {n for n in names if names.count(n) > 1}:
            err(f"marketplace.json: duplicate plugin {dup!r}")
        for i, entry in enumerate(plugins):
            result = check_plugin(entry, i)
            if result:
                versions[result[0]] = result[1]
        listed = {(MARKETPLACE.parents[2] / p.get("source", {}).get("path", "")).resolve() for p in plugins}
        for folder in sorted((ROOT / "plugins").glob("*/")):
            if folder.resolve() not in listed:
                warn(f"{rel(folder)}: not listed in marketplace.json, so it will not be published")

    if args.tag:
        m = re.fullmatch(r"([a-z0-9-]+)-v(.+)", args.tag)
        if not m:
            err(f"tag {args.tag!r} must look like <plugin>-v<version>")
        elif m.group(1) not in versions:
            err(f"tag {args.tag!r} names an unknown plugin")
        elif versions[m.group(1)] != m.group(2):
            err(f"tag {args.tag!r} does not match {m.group(1)} version {versions[m.group(1)]}")

    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"error: {e}")
    summary = ", ".join(f"{n} {v}" for n, v in versions.items()) or "nothing"
    if errors:
        print(f"FAILED with {len(errors)} error(s)")
        return 1
    print(f"OK: {summary}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
