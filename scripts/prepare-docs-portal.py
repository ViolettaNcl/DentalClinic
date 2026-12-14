"""Stage a curated public handbook; canonical source remains docs/."""
from collections import defaultdict
from pathlib import Path
import json
import posixpath
import re
import shutil
import subprocess
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
STAGE = ROOT / ".portal-src"
CONFIG = ROOT / ".portal-mkdocs.yml"
BASE = "https://github.com/ViolettaNcl/DentalClinic"
REVISION = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
ENTRIES = json.loads((ROOT / "portal/navigation.json").read_text(encoding="utf-8"))
MAPPING = {entry["source"]: entry["dest"] for entry in ENTRIES}
if len(MAPPING) != len(ENTRIES) or len(set(MAPPING.values())) != len(ENTRIES):
    raise ValueError("Duplicate portal source or destination")
for source, dest in MAPPING.items():
    if not (ROOT / source).is_file() or not (source.startswith("docs/") or source == "portal/index.md"):
        raise ValueError(f"Unapproved or missing portal source: {source}")
    if Path(dest).is_absolute() or ".." in Path(dest).parts or not dest.endswith(".md"):
        raise ValueError(f"Unsafe destination: {dest}")

def github_link(rel, fragment="", directory=False):
    mode = "tree" if directory else "blob"
    return f"{BASE}/{mode}/{REVISION}/{quote(rel, safe='/')}" + (f"#{fragment}" if fragment else "")

def rewrite(value, source, dest, image=False):
    parts = urlsplit(value)
    if parts.scheme or parts.netloc or not parts.path or value.startswith("/"):
        return value
    rel = posixpath.normpath(posixpath.join(posixpath.dirname(source), unquote(parts.path)))
    if rel.startswith("../") or rel == "..":
        raise ValueError(f"Link leaves repository: {source}: {value}")
    candidate = ROOT / rel
    if not candidate.exists():
        raise FileNotFoundError(f"{source}: {value} -> {rel}")
    suffix = f"#{parts.fragment}" if parts.fragment else ""
    if rel in MAPPING and not parts.query:
        return posixpath.relpath(MAPPING[rel], posixpath.dirname(dest) or ".") + suffix
    if image and candidate.is_file() and candidate.suffix.lower() in {".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico"}:
        # Only tracked docs assets and intentional public site images are copied.
        if not (rel.startswith("docs/") or rel.startswith("wwwroot/assets/images/")):
            raise ValueError(f"Image outside public asset scope: {rel}")
        target = STAGE / "media" / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(candidate, target)
        return posixpath.relpath("media/" + rel, posixpath.dirname(dest) or ".") + suffix
    return github_link(rel, parts.fragment, candidate.is_dir())

# Inline Markdown destinations and HTML attributes used in canonical docs.
# Fenced examples are kept verbatim, not rewritten.
MD = re.compile(r'(!?\[[^\]\n]*\]\()([^\s)]+)(\))')
HTML = re.compile(r'\b(src|href)=(["\'])([^"\']+)\2')
FENCE = re.compile(r"^\s*(`{3,}|~{3,})")
def convert(text, source, dest):
    result = []
    opened = None
    for line in text.splitlines(keepends=True):
        match = FENCE.match(line)
        if match:
            marker = match[1]
            if opened is None:
                opened = marker
            elif marker[0] == opened[0] and len(marker) >= len(opened):
                opened = None
            result.append(line)
            continue
        if opened is None:
            line = MD.sub(lambda m: m[1]+rewrite(m[2], source, dest, m[1].startswith("!"))+m[3], line)
            line = HTML.sub(lambda m: m[1]+"="+m[2]+rewrite(m[3], source, dest, m[1]=="src")+m[2], line)
        result.append(line)
    return "".join(result)

if STAGE.exists():
    shutil.rmtree(STAGE)
STAGE.mkdir()
if re.fullmatch(r"[a-f0-9]{40}", REVISION) is None:
    raise ValueError("Expected complete Git revision for the portal")
# Public, reproducible provenance marker. No environment or deployment secrets.
(STAGE / "revision.json").write_text(json.dumps({"schemaVersion": 1, "revision": REVISION}, sort_keys=True) + "\n", encoding="utf-8")
for source, dest in MAPPING.items():
    target = STAGE / dest
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(convert((ROOT/source).read_text(encoding="utf-8-sig"), source, dest), encoding="utf-8")
shutil.copytree(ROOT/"portal/stylesheets", STAGE/"stylesheets")
shutil.copytree(ROOT/"portal/javascripts", STAGE/"javascripts")
# Copy only the installed diagram runtime, not node_modules or app configuration.
package = ROOT/"portal/node_modules/mermaid"
dist = package/"dist"
if not (dist/"mermaid.esm.min.mjs").is_file():
    raise FileNotFoundError("Install the pinned portal runtime: npm ci --prefix portal --ignore-scripts")
vendor = STAGE/"vendor/mermaid"
shutil.copytree(dist, vendor, ignore=shutil.ignore_patterns(
    "*.map", "*.md", "*.d.ts", "*.d.mts", "*.ts", "*.mts",
    "mermaid.js", "mermaid.min.js", "mermaid.esm.mjs"))
license_file = next((p for p in (package/"LICENSE", package/"LICENSE.md", package/"LICENSE.txt") if p.is_file()), None)
if license_file is None:
    raise FileNotFoundError("Mermaid package license is missing")
shutil.copyfile(license_file, vendor/"LICENSE.txt")

groups = defaultdict(list)
for entry in ENTRIES:
    groups[entry["section"]].append({entry["title"]: entry["dest"]})
nav = [{section: items} for section, items in groups.items()]
# JSON flow syntax is valid YAML. Preserve the MkDocs Python fence formatter.
base = (ROOT/"portal/mkdocs.base.yml").read_text(encoding="utf-8")
CONFIG.write_text(base + "\nnav: " + json.dumps(nav, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Staged {len(ENTRIES)} handbook pages at {REVISION[:12]}.")
