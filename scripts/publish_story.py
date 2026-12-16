"""Publish one Instagram post to the website as a story page.

Used by the daily auto-post tasks right after a post goes live on Instagram.
It reads a small JSON spec plus the post's caption and slides, writes
src/content/stories/<slug>.md, copies resized images into src/assets/,
checks that the site builds, then commits and pushes (GitHub Pages
publishes the site about 2 minutes later).

Usage (Python with Pillow):
  python scripts/publish_story.py <spec.json> [--no-push]

spec.json:
{
  "slug": "short-kebab-case-name",            # becomes /stories/<slug>/
  "desk": "india|world|money|gulf|sports",
  "title": "Headline in plain English",
  "highlight": "one word from the title",       # optional
  "date": "2026-12-17T09:12:00+03:00",          # Instagram timestamp, Bahrain time
  "instagram": "https://www.instagram.com/p/CODE/",
  "caption": "C:/.../out/<name>/caption.txt",
  "slides_dir": "C:/.../out/<name>",            # its 01.jpg, 02.jpg ... become "The original post"
  "cover": "C:/.../photos/<name>/photo.jpg",    # main photo (not a slide)
  "coverAlt": "What the photo shows",
  "credit": "Place, file photo · Author / CC BY-SA 4.0",
  "stats": [["7.9%", "GDP growth"], ["9.3%", "manufacturing"]],   # up to 3
  "answers": ["👍 Yes", "👎 No"],               # optional quick-vote buttons
  "fact": "Optional 'Did you know?' line"       # optional
}
"""
import json, os, re, subprocess, sys
from pathlib import Path
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
STORIES = SITE / "src/content/stories"
COVERS = SITE / "src/assets/covers"
POSTS = SITE / "src/assets/posts"
DESKS = {"india", "world", "money", "gulf", "sports"}
STRIP_ASK = re.compile(r"\s*(Tell us( your prediction)? (in the comments|below)[^.?!]*[.!]?|Comment [^.?!]*[.!]?|Yes or no\?)\s*👇?\s*$")


def fail(msg):
    print("ERROR:", msg)
    sys.exit(1)


def resize(src, dst, max_side, q=82):
    im = Image.open(src).convert("RGB")
    im.thumbnail((max_side, max_side))
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, quality=q, optimize=True, progressive=True)


def yq(s):  # JSON strings are valid YAML strings
    return json.dumps(s, ensure_ascii=False)


def parse(caption):
    lines = [l.strip() for l in caption.splitlines()]
    lines = [l for l in lines if l and not l.startswith("#")]
    hook = lines[0].lstrip("☕").strip()
    body, charcha, sources = [], "", ""
    for l in lines[1:]:
        if l.startswith("💬"):
            charcha = l.lstrip("💬").strip()
        elif re.match(r"^Sources?:", l):
            sources = re.sub(r"^Sources?:\s*", "", l)
        elif re.match(r"^Photos?:", l) or l.startswith("Swipe") or l.startswith("Follow"):
            continue
        else:
            body.append(l)
    return hook, body, STRIP_ASK.sub("", charcha).strip(), sources


def run(cmd):
    """cmd: a string runs through the shell (npx needs it on Windows); a list runs directly."""
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0")
    r = subprocess.run(cmd, cwd=SITE, shell=isinstance(cmd, str), capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def main():
    if len(sys.argv) < 2:
        fail(__doc__)
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    push = "--no-push" not in sys.argv

    for k in ("slug", "desk", "title", "date", "caption", "cover", "coverAlt", "credit"):
        if not spec.get(k):
            fail(f"spec is missing '{k}'")
    slug = spec["slug"]
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        fail("slug must be lower-case-kebab-case")
    if spec["desk"] not in DESKS:
        fail("desk must be one of " + ", ".join(sorted(DESKS)))
    md_path = STORIES / f"{slug}.md"
    if md_path.exists():
        print(f"SKIP: {slug} is already on the website")
        return

    hook, body, question, sources = parse(Path(spec["caption"]).read_text(encoding="utf-8"))
    if not body:
        fail("caption has no story lines")

    resize(Path(spec["cover"]), COVERS / f"{slug}.jpg", 1800)
    rel = []
    if spec.get("slides_dir"):
        for i, s in enumerate(sorted(Path(spec["slides_dir"]).glob("[0-9][0-9].jpg")), 1):
            resize(s, POSTS / slug / f"{i:02d}.jpg", 1080, 80)
            rel.append(f"../../assets/posts/{slug}/{i:02d}.jpg")

    md = []
    for l in body:
        if l.startswith("ℹ️"):
            md += ["", "> **Heads up:** " + l.lstrip("ℹ️").strip()]
        else:
            md.append("- " + l)

    fm = ["---", f"title: {yq(spec['title'])}"]
    if spec.get("highlight"):
        fm.append(f"highlight: {yq(spec['highlight'])}")
    fm += [f"dek: {yq(hook)}", f"desk: {spec['desk']}", f"date: {spec['date']}",
           f"cover: ../../assets/covers/{slug}.jpg", f"coverAlt: {yq(spec['coverAlt'])}",
           f"credit: {yq(spec['credit'])}", "stats:"]
    for v, lab in (spec.get("stats") or [])[:3]:
        fm += [f"  - value: {yq(v)}", f"    label: {yq(lab)}"]
    if question:
        fm.append(f"charcha: {yq(question)}")
    if spec.get("answers"):
        fm.append("answers:")
        fm += [f"  - {yq(a)}" for a in spec["answers"][:4]]
    if spec.get("fact"):
        fm.append(f"fact: {yq(spec['fact'])}")
    fm.append(f"sources: {yq(sources or 'See the Instagram post')}")
    if spec.get("instagram"):
        fm.append(f"instagram: {yq(spec['instagram'])}")
    if rel:
        fm.append("slides:")
        fm += [f"  - {r}" for r in rel]
    fm += ["draft: false", "---"]
    md_path.write_text("\n".join(fm) + "\n\n" + "\n".join(md) + "\n", encoding="utf-8")
    print(f"wrote {md_path.relative_to(SITE)} with {len(rel)} slides")

    code, out = run("npx astro build")
    if code != 0:
        # leave nothing half-done on the website
        md_path.unlink(missing_ok=True)
        (COVERS / f"{slug}.jpg").unlink(missing_ok=True)
        for p in (POSTS / slug).glob("*.jpg"):
            p.unlink()
        fail("site build failed, story removed again:\n" + out[-2000:])
    print("build ok")

    if not push:
        print("dry run: not committed or pushed")
        return
    files = [f"src/content/stories/{slug}.md", f"src/assets/covers/{slug}.jpg"] + ([f"src/assets/posts/{slug}"] if rel else [])
    cmds = [
        ["git", "add", *files],
        ["git", "commit", "--quiet", "-m", "Add story: " + spec["title"]],
        ["git", "pull", "--rebase", "--quiet", "origin", "main"],
        ["git", "push", "--quiet", "origin", "main"],
    ]
    for c in cmds:
        code, out = run(c)
        if code != 0:
            fail(f"'{' '.join(c[:2])}' failed:\n{out[-1500:]}")
    print(f"LIVE in ~2 min: https://chaiandcharcha.github.io/stories/{slug}/")


if __name__ == "__main__":
    main()
