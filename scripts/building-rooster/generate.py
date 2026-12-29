"""Generate the Building Rooster series pages for elijahogunbiyi.com.

Usage: python3 generate.py <portfolio_root>
Reads posts.json (parsed from the author's Markdown) and writes
blog/building-rooster/index.html plus one page per post.
"""
import html as H
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from diagrams import DIAGRAMS  # noqa: E402
from extras import EXTRAS  # noqa: E402

ROOT = Path(sys.argv[1])
OUT = ROOT / "blog" / "building-rooster"
BASE = "https://elijahogunbiyi.com"
SERIES = "/blog/building-rooster/"
DATE, DATE_H = "2026-12-14", "14 December 2026"
POSTS = json.load(open(HERE / "posts.json"))
START_HERE = [1, 2, 7, 8, 14, 27, 36, 46, 72, 82]

# One accent per part, so each part of the series has its own colour.
PART_COLOR = {0: "#7c3aed", 1: "#0d9488", 2: "#be123c", 3: "#d97706", 4: "#2563eb",
              5: "#16a34a", 6: "#c026d3", 7: "#ea580c", 8: "#0891b2"}
PART_SHORT = {0: "Origin", 1: "Encryption", 2: "Calls", 3: "AI cost", 4: "Backend",
              5: "Social & workspace", 6: "Design", 7: "Shipping & growth", 8: "Android & on-device"}

# ---------------------------------------------------------------- text helpers

def slugify(title):
    s = title.lower().replace("’", "").replace("'", "").replace('"', "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    words = s.split("-")
    out = []
    for w in words:
        if len("-".join(out + [w])) > 64:
            break
        out.append(w)
    return "-".join(out)


def smart(text):
    """Curly quotes and apostrophes, outside code spans only."""
    parts = re.split(r"(<code>.*?</code>)", text)
    for i, p in enumerate(parts):
        if p.startswith("<code>"):
            continue
        p = re.sub(r"(\w)'(\w)", "\\1’\\2", p)
        p = re.sub(r"(^|[\s(\[—–-])&quot;", "\\1“", p)
        p = p.replace("&quot;", "”")
        p = re.sub(r"(^|[\s(\[—–-])'", "\\1‘", p)
        p = p.replace("'", "’")
        parts[i] = p
    return "".join(parts)


def inline(md):
    t = H.escape(md, quote=True).replace("&#x27;", "'")
    t = re.sub(r"`([^`]+)`", lambda m: f"<code>{m.group(1)}</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*([^*\n]+)\*(?![\w*])", r"<em>\1</em>", t)
    return smart(t)


def plain(md):
    return re.sub(r"<[^>]+>", "", inline(md))


def words(p):
    return sum(len(x.split()) for x in p["paras"]) + len(p["hook"].split())


# Rewritten posts: rewrites/post-NN.md replaces the original body. A first line
# "Hook: ..." replaces the hook; "## " lines are subheadings, "> " lines quotes,
# and {{diagram}} / {{screenshot}} mark where those go. Rewritten posts carry no
# template boxes: explanations live in the prose.
REWRITES = HERE / "rewrites"


def load_rewrite(p):
    f = REWRITES / f"post-{p['num']:02d}.md"
    if not f.exists():
        return
    text = f.read_text().strip()
    while True:
        if text.startswith("Title:"):
            first, _, text = text.partition("\n")
            p["title"] = first[len("Title:"):].strip()
            p["custom_title"] = True
            text = text.lstrip("\n")
        elif text.startswith("Hook:"):
            first, _, text = text.partition("\n")
            p["hook"] = first[len("Hook:"):].strip()
            text = text.lstrip("\n")
        else:
            break
    blocks = []
    for raw in re.split(r"\n\s*\n", text.strip()):
        lines = [line.strip() for line in raw.strip().splitlines() if line.strip()]
        if not lines:
            continue
        if all(line.startswith("- ") for line in lines):
            blocks.append(("ul", [line[2:].strip() for line in lines]))
            continue
        b = " ".join(lines)
        if b.startswith("## "):
            blocks.append(("h2", b[3:]))
        elif b.startswith("> "):
            blocks.append(("quote", b[2:]))
        elif b in ("{{diagram}}", "{{screenshot}}"):
            blocks.append((b.strip("{}"), ""))
        else:
            blocks.append(("p", b))
    p["blocks"] = blocks
    p["paras"] = [
        (" ".join(t) if kind == "ul" else t)
        for kind, t in blocks
        if kind in ("p", "quote", "ul")
    ]


SLUGS_FILE = HERE / "slugs.json"
SLUGS = json.load(open(SLUGS_FILE)) if SLUGS_FILE.exists() else {}

for p in POSTS:
    load_rewrite(p)
    p["slug"] = SLUGS.get(str(p["num"])) or slugify(p["title"])
    p["path"] = f"{SERIES}{p['slug']}"
    p["mins"] = max(2, round((words(p) + 60) / 220))
assert len({p["slug"] for p in POSTS}) == len(POSTS), "duplicate slugs"
BY_NUM = {p["num"]: p for p in POSTS}

# ---------------------------------------------------------------- release schedule
# Three posts a week, Monday, Wednesday and Friday at 06:00 UTC (07:00 in Lagos),
# the ten start-here posts first, then the rest in series order. The Worker
# (worker/index.js) hides anything whose time has not come yet.
import datetime as _dt
FIRST_SLOT = _dt.datetime(2026, 12, 14, 6, 0, tzinfo=_dt.timezone.utc)  # a Monday
ORDER = START_HERE + [p["num"] for p in POSTS if p["num"] not in START_HERE]
for k, n in enumerate(ORDER):
    when = FIRST_SLOT + _dt.timedelta(weeks=k // 3, days=(0, 2, 4)[k % 3])
    BY_NUM[n]["release"] = when.strftime("%Y-%m-%dT%H:%M:%SZ")
    BY_NUM[n]["date"] = when.strftime("%Y-%m-%d")
    BY_NUM[n]["date_h"] = f"{when.day} {when.strftime('%B %Y')}"


def rel(p):
    return f' data-release="{p["release"]}"'

# ---------------------------------------------------------------- visuals

def cover_svg(part, big=True):
    """An abstract illustration per part, drawn in that part's colour."""
    motifs = {
        0: '<g class="cv-l">' + "".join(f'<circle cx="{120 + i * 160}" cy="{250 - (i % 2) * 70}" r="{14 + i * 3}"/>' for i in range(7)) +
           '<polyline points="' + " ".join(f"{120 + i * 160},{250 - (i % 2) * 70}" for i in range(7)) + '"/></g>',
        1: '<g class="cv-l">' + "".join(f'<circle cx="600" cy="200" r="{40 + i * 38}"/>' for i in range(6)) +
           '<rect x="560" y="190" width="80" height="64" rx="10" class="cv-f"/><path d="M576 190 v-22 a24 24 0 0 1 48 0 v22"/></g>',
        2: '<g class="cv-f">' + "".join(f'<rect x="{80 + i * 34}" y="{200 - h / 2}" width="16" height="{h}" rx="8"/>' for i, h in enumerate([30, 70, 120, 200, 150, 90, 240, 180, 110, 60, 140, 220, 160, 80, 40, 100, 190, 130, 70, 30, 60, 110, 170, 90, 50, 20, 40, 80, 120, 60, 30, 20, 40])) + "</g>",
        3: '<g class="cv-l"><polyline points="80,330 200,300 320,250 440,180 560,120 640,200 760,140 880,90 960,170 1100,110"/>' +
           '<line x1="80" y1="120" x2="1120" y2="120" stroke-dasharray="10 10"/></g>' +
           '<g class="cv-f">' + "".join(f'<circle cx="{x}" cy="{y}" r="9"/>' for x, y in [(200, 300), (440, 180), (640, 200), (880, 90), (1100, 110)]) + "</g>",
        4: '<g class="cv-l">' + "".join(f'<rect x="{430}" y="{70 + i * 70}" width="340" height="52" rx="10"/><circle cx="{470}" cy="{96 + i * 70}" r="7" class="cv-f"/><line x1="500" y1="{96 + i * 70}" x2="720" y2="{96 + i * 70}"/>' for i in range(4)) + "</g>",
        5: '<g class="cv-l">' + "".join(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}"/>' for a, b in [((200, 120), (420, 220)), ((420, 220), (640, 110)), ((640, 110), (860, 240)), ((420, 220), (560, 330)), ((860, 240), (1040, 150)), ((560, 330), (860, 240)), ((200, 120), (300, 320))]) + "</g>" +
           '<g class="cv-f">' + "".join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in [(200, 120, 18), (420, 220, 26), (640, 110, 16), (860, 240, 30), (560, 330, 14), (1040, 150, 20), (300, 320, 12)]) + "</g>",
        6: '<g class="cv-f">' + "".join(f'<rect x="{150 + c * 130}" y="{80 + r * 130}" width="100" height="100" rx="{50 if (r + c) % 2 else 18}" opacity="{0.25 + ((r * 7 + c) % 4) * 0.2}"/>' for r in range(2) for c in range(7)) + "</g>",
        7: '<g class="cv-l"><path d="M120 320 Q 600 -40 1080 320"/><path d="M220 320 Q 600 40 980 320"/><path d="M320 320 Q 600 120 880 320"/>' +
           '<line x1="80" y1="320" x2="1120" y2="320"/></g><g class="cv-f">' + "".join(f'<circle cx="{x}" cy="320" r="10"/>' for x in (120, 220, 320, 600, 880, 980, 1080)) + "</g>",
        8: '<g class="cv-l"><rect x="490" y="40" width="220" height="330" rx="34"/><rect x="540" y="150" width="120" height="110" rx="12" class="cv-f"/>' +
           "".join(f'<line x1="{555 + i * 22}" y1="138" x2="{555 + i * 22}" y2="150"/><line x1="{555 + i * 22}" y1="260" x2="{555 + i * 22}" y2="272"/>' for i in range(5)) + "</g>",
    }
    grid = "".join(f'<line class="cv-grid" x1="{x}" y1="0" x2="{x}" y2="400"/>' for x in range(0, 1201, 100))
    return (f'<svg class="part-cover-svg" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            f'{grid}{motifs[part]}</svg>')


SHOT_RULES = [
    (("call", "webrtc", "ring", "in-call"), "call", "A voice call in Rooster"),
    (("workspace", "organisation", "permission"), "workspace", "A Rooster Workspace for a team"),
    (("feed", "status", "social"), "status", "Rooster Status"),
    (("ai", "gemini", "prompt", "persona", "llm"), "ai", "Rooster AI planning a day"),
    (("encrypt", "e2e", "key", "backup", "recovery", "device"), "chat", "A one-to-one chat in Rooster"),
    (("onboarding", "first-run", "chat list", "positioning"), "chats", "Rooster’s chat list"),
]


def screenshot_for(p):
    hay = (p["title"] + " " + " ".join(p["tags"])).lower()
    for keys, name, alt in SHOT_RULES:
        if any(k in hay for k in keys):
            return name, alt
    return None


def shot_html(name, alt):
    return (f'<figure class="phone-shot"><picture><source type="image/webp" srcset="/assets/shots/rooster-{name}.webp">'
            f'<img src="/assets/shots/rooster-{name}.jpg" alt="{alt}" width="540" height="960" loading="lazy" decoding="async"></picture>'
            f'<figcaption class="meta mt-3">From Rooster’s Google Play listing</figcaption></figure>')

# ---------------------------------------------------------------- page shell

TEMPLATE = (ROOT / "blog" / "when-the-free-plan-runs-out.html").read_text()
LD = re.compile(r'(  <script type="application/ld\+json">\n)(.*?)(\n  </script>)', re.S)
BASE_GRAPH = [n for n in json.loads(LD.search(TEMPLATE).group(2))["@graph"] if n.get("@type") in ("Person", "Organization", "WebSite")]
HEAD = TEMPLATE[:TEMPLATE.index("<body")]
BODY = TEMPLATE[TEMPLATE.index("<body"):]
OLD_TITLE = re.search(r"<title>([^<]*)</title>", HEAD).group(1)
OLD_DESC = re.search(r'<meta name="description" content="([^"]*)"', HEAD).group(1)
OLD_PATH = "/blog/when-the-free-plan-runs-out"


def attr(s):
    return H.escape(s, quote=True)


def page(title, desc, path, graph, main, og_type="article"):
    h = HEAD.replace(OLD_TITLE, attr(title)).replace(OLD_DESC, attr(desc)).replace(f"{BASE}{OLD_PATH}\"", f"{BASE}{path}\"")
    h = h.replace('<meta property="og:type" content="article">', f'<meta property="og:type" content="{og_type}">')
    m = LD.search(h)
    ld = json.dumps({"@context": "https://schema.org", "@graph": BASE_GRAPH + graph}, indent=2, ensure_ascii=False)
    h = h[:m.start(2)] + "\n".join("  " + line for line in ld.split("\n")) + h[m.end(2):]
    b = BODY.replace('<body id="top">', '<body id="top" data-page-tint="rooster">', 1)
    b = b[:b.index('  <main id="main">')] + main + b[b.index("  </main>") + len("  </main>\n"):]
    return h + b


def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + u} for i, (n, u) in enumerate(items)]}

# ---------------------------------------------------------------- post pages

def related_posts(p):
    """Two related posts from the same part, ordered with earliest releases first."""
    same = [q for q in POSTS if q["part"] == p["part"] and q["num"] != p["num"]]
    same.sort(key=lambda q: (0 if q["release"] <= p["release"] else 1, abs(q["num"] - p["num"])))
    return same[:2]


def post_page(i, p):
    part, num, color = p["part"], p["num"], PART_COLOR[p["part"]]
    variant = num % 3
    title_html, hook_html = inline(p["title"]), inline(p["hook"])
    kicker = f'Building Rooster · Part {part}: {H.escape(PART_SHORT[part])}'
    meta = f'By Elijah Ogunbiyi · <time datetime="{p["date"]}">{p["date_h"]}</time> · {p["mins"]} min read · Post {num} of 85'
    back = f'<a href="{SERIES}" class="quiet-link">&larr; Building Rooster</a>'

    if variant == 0:  # hook as a pull quote, full-width cover below
        header = f'''      <header class="pad page-head">
        {back}
        <p class="part-kicker mt-5">{kicker}</p>
        <h1 class="page-h1">{title_html}</h1>
        <blockquote class="pull mt-6 max-w-[38rem]">{hook_html}</blockquote>
        <p class="meta mt-5">{meta}</p>
      </header>
      <div class="pad mt-2"><div class="part-cover">{cover_svg(part)}</div></div>'''
    elif variant == 1:  # two-column header with cover beside it, hook in summary callout
        header = f'''      <header class="pad page-head">
        {back}
        <div class="mt-5 grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <p class="part-kicker">{kicker}</p>
            <h1 class="page-h1">{title_html}</h1>
            <p class="meta mt-4">{meta}</p>
          </div>
          <div class="part-cover part-cover-square">{cover_svg(part)}</div>
        </div>
        <aside class="short-version mt-8 max-w-[42rem]"><p class="part-kicker">The short version</p><p class="mt-2">{hook_html}</p></aside>
      </header>'''
    else:  # editorial: hook as standfirst, slim cover band
        header = f'''      <header class="pad page-head">
        {back}
        <p class="part-kicker mt-5">{kicker}</p>
        <h1 class="page-h1">{title_html}</h1>
        <p class="page-lede">{hook_html}</p>
        <p class="meta mt-4">{meta}</p>
        <div class="part-cover part-cover-band mt-8">{cover_svg(part)}</div>
      </header>'''

    body = []
    diag = DIAGRAMS.get(num)
    shot = None if diag else screenshot_for(p)
    extra = None if p.get("blocks") else EXTRAS.get(num)
    if p.get("blocks"):
        for kind, text in p["blocks"]:
            if kind == "h2":
                body.append(f"<h2>{inline(text)}</h2>")
            elif kind == "quote":
                body.append(f"<blockquote>{inline(text)}</blockquote>")
            elif kind == "ul":
                items = "".join(f"<li>{inline(it)}</li>" for it in text)
                body.append(f"<ul>{items}</ul>")
            elif kind == "diagram" and diag:
                body.append(diag[1]())
            elif kind == "screenshot" and screenshot_for(p):
                body.append(shot_html(*screenshot_for(p)))
            elif kind == "p":
                body.append(f"<p>{inline(text)}</p>")
    for k, para in enumerate([] if p.get("blocks") else p["paras"]):
        body.append(f"<p>{inline(para)}</p>")
        if k == 0 and extra:
            body.append(f'<aside class="plain-terms"><p class="part-kicker">In plain terms</p><p class="mt-2">{H.escape(extra[0])}</p></aside>')
        if diag and k == diag[0]:
            body.append(diag[1]())
        if shot and k == 1:
            body.append(shot_html(*shot))
    if extra:
        body.append(f'<aside class="takeaway"><p class="part-kicker">The takeaway</p><p class="takeaway-line">{H.escape(extra[1])}</p></aside>')
    tags = "".join(f'<li>{H.escape(t)}</li>' for t in p["tags"])

    rel_list = related_posts(p)
    rel_section = ""
    if rel_list:
        rel_items = "".join(f'''
          <li{rel(q)}><a href="{q['path']}" class="series-item" style="--part: {PART_COLOR[q['part']]}">
            <span class="series-item-head"><span class="series-dot" aria-hidden="true"></span>Post {q['num']} &middot; {H.escape(PART_SHORT[q['part']])}</span>
            <span class="series-item-title">{inline(q['title'])}</span>
            <span class="series-item-meta">{q['mins']} min read</span>
          </a></li>''' for q in rel_list)
        first_rel = min(rel_list, key=lambda q: q["release"])
        rel_section = f'''
    <section class="pad mt-12"{rel(first_rel)} aria-labelledby="related-title">
      <p id="related-title" class="page-eyebrow mb-4">More in Part {part}: {H.escape(PART_SHORT[part])}</p>
      <ol class="series-list">{rel_items}
      </ol>
    </section>'''

    prev_p = POSTS[i - 1] if i > 0 else None
    next_p = POSTS[i + 1] if i < len(POSTS) - 1 else None
    def nav_card(q, label):
        if not q:
            return '<span aria-hidden="true"></span>'
        return (f'<a href="{q["path"]}"{rel(q)} class="blog-post-nav-link">'
                f'<span class="meta">{label} &middot; Post {q["num"]}</span>'
                f'<span class="blog-post-nav-title">{inline(q["title"])}</span></a>')

    main = f'''  <main id="main">
    <article class="series-post" style="--part: {color}" data-variant="{variant}">
{header}

      <div class="pad mt-10 sm:mt-14">
        <div class="prose-case">
{chr(10).join(body)}
        </div>
        <ul class="tag-list mt-12" aria-label="Topics">{tags}</ul>
      </div>
    </article>

    <section class="pad mt-14" aria-label="About the author">
      <div class="author-note">
        <p class="measure text-[1rem] leading-[1.68] text-muted"><strong class="font-semibold text-fg">Elijah Ogunbiyi</strong> built Rooster on his own, from the app on your phone to everything that runs behind it. This post is part of Building Rooster, the story of those five months in 85 posts.</p>
        <div class="author-note-links">
          <a href="/work/rooster" class="quiet-link">Read the Rooster case study &rarr;</a>
          <a href="{SERIES}" class="quiet-link">All Building Rooster posts &rarr;</a>
          <a href="/contact" class="quiet-link">Work with me &rarr;</a>
        </div>
      </div>
    </section>
{rel_section}
    <nav aria-label="Series navigation" class="pad mt-12 mb-12">
      <div class="blog-post-nav">{nav_card(prev_p, "&larr; Previous")}{nav_card(next_p, "Next &rarr;")}</div>
    </nav>
  </main>
'''
    desc = plain(p["hook"])
    graph = [{"@type": "BlogPosting", "@id": f"{BASE}{p['path']}#post", "headline": plain(p["title"]), "description": desc,
              "url": BASE + p["path"], "mainEntityOfPage": BASE + p["path"], "datePublished": p["date"], "dateModified": p["date"],
              "inLanguage": "en", "keywords": ", ".join(p["tags"]), "wordCount": words(p), "articleSection": p["part_title"],
              "image": f"{BASE}/assets/shots/rooster-{(shot or ('chats',))[0]}.jpg",
              "author": {"@id": f"{BASE}/#person"}, "publisher": {"@id": f"{BASE}/#person"},
              "isPartOf": [{"@id": f"{BASE}/blog/#blog"}, {"@id": f"{BASE}{SERIES}#series"}],
              "about": {"@id": f"{BASE}/work/rooster#project"}},
             crumbs([("Home", "/"), ("Blog", "/blog/"), ("Building Rooster", SERIES), (plain(p["title"]), p["path"])])]
    return page(f"{plain(p['title'])} | Building Rooster", desc, p["path"], graph, main)

# ---------------------------------------------------------------- series hub

def hub_page():
    start = "".join(f'''
          <li{rel(BY_NUM[n])}><a href="{BY_NUM[n]['path']}" class="series-item" style="--part: {PART_COLOR[BY_NUM[n]['part']]}">
            <span class="series-item-head"><span class="series-dot" aria-hidden="true"></span>Post {n} &middot; {H.escape(PART_SHORT[BY_NUM[n]['part']])}</span>
            <span class="series-item-title">{inline(BY_NUM[n]['title'])}</span>
            <span class="series-item-meta">{BY_NUM[n]['mins']} min read</span>
          </a></li>''' for n in START_HERE)
    parts = []
    for part in range(9):
        ps = [p for p in POSTS if p["part"] == part]
        items = "".join(f'''
              <li{rel(p)}><a href="{p['path']}" class="part-post"><span class="meta">{p['num']:02d}</span><span class="part-post-title">{inline(p['title'])}</span><span class="meta hidden sm:inline">{p['mins']} min</span></a></li>''' for p in ps)
        parts.append(f'''
      <section id="part-{part}"{rel(min(ps, key=lambda q: q["release"]))} class="pad part-block" style="--part: {PART_COLOR[part]}" aria-labelledby="part-{part}-title">
        <div class="part-cover part-cover-band">{cover_svg(part)}</div>
        <div class="mt-8 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
          <div>
            <p class="part-kicker">Part {part}</p>
            <h2 id="part-{part}-title" class="section-h2 mt-2">{H.escape(ps[0]['part_title'])}</h2>
            <p class="mt-3 text-muted">{inline(ps[0]['part_desc'])}</p>
          </div>
          <ol class="part-list">{items}
          </ol>
        </div>
      </section>''')
    first = {k: min((q for q in POSTS if q["part"] == k), key=lambda q: q["release"]) for k in range(9)}
    toc = "".join(f'<a href="#part-{k}"{rel(first[k])} style="--part: {PART_COLOR[k]}"><span class="series-dot" aria-hidden="true"></span><span>{k} &middot; {H.escape(PART_SHORT[k])}</span></a>' for k in range(9))
    main = f'''  <main id="main">
    <header class="pad page-head">
      <a href="/blog/" class="quiet-link">&larr; All posts</a>
      <p class="page-eyebrow mt-5">A series in nine parts</p>
      <h1 class="page-h1">Building Rooster</h1>
      <p class="page-lede">In July 2026 I started building a small Android chatbot, and by December it had grown into a messaging app with calls, a social feed and spaces for teams, available on Google Play. I built it on my own, with an AI coding assistant as my only help, and these posts tell how it actually went, including the wrong turns, the bugs that fooled me and the decisions I’d make differently. You don’t need to be a developer to follow along, because every technical idea is explained as it comes up, and a new post arrives every Monday, Wednesday and Friday.</p>
      <nav class="series-toc mt-8" aria-label="Parts">{toc}</nav>
    </header>

    <section class="pad mt-4" aria-labelledby="start-title">
      <h2 id="start-title" class="section-h2">Start here</h2>
      <p class="mt-2 text-muted">Ten posts that read well with no context.</p>
      <ol class="series-list mt-6">{start}
      </ol>
    </section>
{''.join(parts)}
    <div class="pad mt-12 mb-12"></div>
  </main>
'''
    graph = [{"@type": "CreativeWorkSeries", "@id": f"{BASE}{SERIES}#series", "name": "Building Rooster", "url": BASE + SERIES,
              "description": "How Rooster, an Android chat, calls and social app, was built solo in five months, in 85 posts.",
              "author": {"@id": f"{BASE}/#person"}, "isPartOf": {"@id": f"{BASE}/blog/#blog"}},
             crumbs([("Home", "/"), ("Blog", "/blog/"), ("Building Rooster", SERIES)])]
    return page("Building Rooster: an 85-post engineering series | Elijah Ogunbiyi",
                "How Rooster, an Android chat, calls and social app, was built solo in five months: encryption, calls, AI cost, backend, design and shipping, in 85 short posts.",
                SERIES, graph, main, "website")


OUT.mkdir(parents=True, exist_ok=True)
for old in OUT.glob("*.html"):
    old.unlink()
(OUT / "index.html").write_text(hub_page())
for i, p in enumerate(POSTS):
    (OUT / f"{p['slug']}.html").write_text(post_page(i, p))
print(f"wrote hub + {len(POSTS)} posts to {OUT}")

schedule = {p["path"]: p["release"] for p in sorted(POSTS, key=lambda q: q["release"])}
(ROOT / "worker" / "rooster-schedule.json").write_text(json.dumps(schedule, indent=1) + "\n")

seo_pages_path = ROOT / "src" / "seo" / "pages.json"
if seo_pages_path.exists():
    seo_pages = json.loads(seo_pages_path.read_text())
    seo_changed = False
    for p in POSTS:
        if p.get("custom_title"):
            entry = {"title": plain(p["title"]), "description": plain(p["hook"])}
            if seo_pages.get(p["path"]) != entry:
                seo_pages[p["path"]] = entry
                seo_changed = True
    if seo_changed:
        seo_pages_path.write_text(json.dumps(seo_pages, indent=1, ensure_ascii=False) + "\n")

band_posts = [BY_NUM[n] for n in ORDER[:6]]
cards = "".join(f'''
            <li{rel(p)}><a href="{p['path']}" class="series-item" style="--part: {PART_COLOR[p['part']]}">
              <span class="series-item-head"><span class="series-dot" aria-hidden="true"></span>Post {p['num']} &middot; {H.escape(PART_SHORT[p['part']])}</span>
              <span class="series-item-title">{inline(p['title'])}</span>
              <span class="series-item-meta">{p['mins']} min read</span>
            </a></li>''' for p in band_posts)
band = f'''<!-- rooster-band -->
    <section class="section-band" aria-labelledby="series-title">
      <div class="pad">
        <div class="closing-grid mb-8">
          <div>
            <p class="page-eyebrow">Series &middot; new posts Monday, Wednesday and Friday</p>
            <h2 id="series-title" class="section-h2 mt-2">Building Rooster</h2>
            <p class="page-lede mt-3">How a small Android chatbot grew into a full messaging app on Google Play in five months, built by one person and told with the wrong turns left in, so you can follow it without being a developer.</p>
          </div>
          <a href="{SERIES}" class="btn-primary">Read the series</a>
        </div>
        <ol class="series-list">{cards}
        </ol>
      </div>
    </section>
    <!-- /rooster-band -->'''
blog_index = ROOT / "blog" / "index.html"
text = blog_index.read_text()
text = re.sub(r"<!-- rooster-band -->.*?<!-- /rooster-band -->", lambda m: band, text, flags=re.S)
blog_index.write_text(text)
print("first releases:", [(p["num"], p["release"]) for p in sorted(POSTS, key=lambda q: q["release"])[:4]],
      "last:", max(p["release"] for p in POSTS))
json.dump([{k: p[k] for k in ("num", "part", "title", "slug", "path", "mins", "hook")} for p in POSTS],
          open(HERE / "index.json", "w"), indent=1, ensure_ascii=False)
