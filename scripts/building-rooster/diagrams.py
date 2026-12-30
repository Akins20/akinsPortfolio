import zlib

# Inline SVG diagrams for the Building Rooster series. Colours come from CSS
# classes (see .dg in main.css) so they follow the light/dark theme and each
# part's accent (--part). Every label is taken from the post it illustrates.

def _box(x, y, w, h, lines, cls="box", size=14, weight=None):
    out = [f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="10"/>']
    n = len(lines)
    lh = size + 4
    start = y + h / 2 - (n - 1) * lh / 2 + size * 0.35
    fw = f' font-weight="{weight}"' if weight else ""
    for i, t in enumerate(lines):
        out.append(f'<text x="{x + w / 2}" y="{start + i * lh}" text-anchor="middle" font-size="{size}"{fw}>{t}</text>')
    return "".join(out)


def _arrow(x1, y1, x2, y2, cls="arr"):
    return f'<line class="{cls}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" marker-end="url(#ah)"/>'


DEFS = ('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        '<path d="M0,0 L10,5 L0,10 z" class="ahead"/></marker></defs>')


def wrap(svg, title, caption, vb):
    uid = zlib.crc32(title.encode()) % 99999  # stable across runs, unlike hash()
    return (f'<figure class="diagram"><svg class="dg" viewBox="{vb}" role="img" aria-labelledby="dgt-{uid}">'
            f'<title id="dgt-{uid}">{title}</title>{DEFS}{svg}</svg>'
            f'<figcaption class="meta mt-4">{caption}</figcaption></figure>')


def d_arc():
    stages = [["Chatbot"], ["A few small", "apps"], ["Research", "helper"], ["Chat"], ["Calls"], ["Posts and", "a feed"], ["Teams"]]
    s = []
    x = 10
    for i, st in enumerate(stages):
        cls = "box acc-fill" if i in (0, 6) else "box"
        s.append(_box(x, 40, 98, 64, st, cls, 14, 600))
        if i < 6:
            s.append(_arrow(x + 98, 72, x + 110, 72))
        x += 112
    s.append('<text x="10" y="24" font-size="13" class="muted">July 2026</text>')
    s.append('<text x="790" y="24" font-size="13" text-anchor="end" class="muted">December 2026</text>')
    s.append('<text x="10" y="160" font-size="13" class="muted">The same AI helper, moving house:</text>')
    chain = [["In the", "chatbot"], ["In the research", "helper"], ["In your", "chats"], ["In your", "calls"]]
    x = 10
    for i, c in enumerate(chain):
        s.append(_box(x, 175, 170, 58, c, "box acc-line", 14))
        if i < 3:
            s.append(_arrow(x + 170, 204, x + 200, 204, "arr acc"))
        x += 202
    return wrap("".join(s), "How Rooster grew in five months",
                "Five months, from left to right. The AI helper from the chatbot moved along each time.", "0 0 800 250")


def d_fanout():
    s = []
    s.append('<text x="10" y="22" font-size="14" font-weight="600">Before: a full copy for every phone</text>')
    s.append(_box(10, 40, 140, 56, ["Your message", "and photo"], "box", 13))
    for i in range(4):
        y = 30 + i * 22
        s.append(_arrow(150, 68, 214, y + 9, "arr"))
        s.append(f'<rect class="box" x="216" y="{y}" width="150" height="18" rx="5"/><text x="291" y="{y + 13}" font-size="11" text-anchor="middle">full copy, phone {i + 1}</text>')
    s.append('<text x="10" y="138" font-size="12" class="muted">Fine for up to 50 phones</text>')
    s.append('<text x="420" y="22" font-size="14" font-weight="600">Now: one copy, and a small key each</text>')
    s.append(_box(420, 40, 160, 56, ["One locked copy", "for everybody"], "box acc-line", 13))
    for i in range(4):
        y = 30 + i * 22
        s.append(_arrow(580, 68, 644, y + 9, "arr acc"))
        s.append(f'<rect class="box acc-fill" x="646" y="{y}" width="144" height="18" rx="5"/><text x="718" y="{y + 13}" font-size="11" text-anchor="middle">key for phone {i + 1}</text>')
    s.append('<text x="420" y="138" font-size="12" class="muted">Up to 250 phones</text>')
    return wrap("".join(s), "Sending a group message, before and now",
                "The heavy part is sent once. Each phone only gets the small key that opens it.", "0 0 800 150")


def d_billing():
    s = []
    left, top, w, h = 60, 20, 700, 200
    s.append(f'<line class="axis" x1="{left}" y1="{top + h}" x2="{left + w}" y2="{top + h}"/><line class="axis" x1="{left}" y1="{top}" x2="{left}" y2="{top + h}"/>')
    s.append(f'<text x="{left + w}" y="{top + h + 22}" font-size="12" text-anchor="end" class="muted">answers in the call</text>')
    s.append(f'<text x="14" y="{top + 10}" font-size="12" class="muted">cost</text><text x="14" y="{top + 26}" font-size="12" class="muted">of each</text><text x="14" y="{top + 42}" font-size="12" class="muted">answer</text>')
    # uncapped: grows every turn
    pts = " ".join(f"{left + i * 35},{top + h - i * 9.5}" for i in range(21))
    s.append(f'<polyline class="line muted-line" points="{pts}"/>')
    s.append(f'<text x="{left + 330}" y="{top + 38}" font-size="12" class="muted">no limit: every answer costs more</text>')
    # capped sawtooth between 3000 and 6000
    y6, y3 = top + h - 120, top + h - 60
    s.append(f'<line class="guide" x1="{left}" y1="{y6}" x2="{left + w}" y2="{y6}"/><text x="{left + w - 4}" y="{y6 - 6}" font-size="12" text-anchor="end" class="muted">too long: forget the oldest part</text>')
    s.append(f'<line class="guide" x1="{left}" y1="{y3}" x2="{left + w}" y2="{y3}"/><text x="{left + w - 4}" y="{y3 + 16}" font-size="12" text-anchor="end" class="muted">back to the last few minutes</text>')
    saw = [f"{left},{top + h}"]
    x, y = left, top + h
    step = 35
    while x < left + w - step:
        x += step
        y -= 9.5  # same climb as the uncapped line until the cap kicks in
        if y <= y6:
            saw.append(f"{x},{y6}")
            saw.append(f"{x},{y3}")
            y = y3
        else:
            saw.append(f"{x},{y}")
    s.append(f'<polyline class="line acc" points="{" ".join(saw)}"/>')
    s.append(f'<text x="{left + 230}" y="{y3 + 44}" font-size="12" class="acc-text">with a limit, the cost stays in a range</text>')
    return wrap("".join(s), "Why a long call with an AI gets more expensive",
                "For every answer you pay for the whole conversation again. Letting it forget the oldest part keeps that in check.", "0 0 800 250")


def d_guest():
    s = []
    s.append('<rect class="zone" x="10" y="20" width="330" height="180" rx="14"/><text x="26" y="44" font-size="13" font-weight="600">The phone that invited the AI</text>')
    s.append(_box(30, 60, 140, 60, ["Everyone who", "said yes"], "box", 13))
    s.append(_arrow(170, 90, 196, 90, "arr acc"))
    s.append(_box(198, 60, 126, 60, ["The AI", "hears them"], "box acc-line", 13, 600))
    s.append('<text x="30" y="154" font-size="12" class="muted">Voices are put together on this phone,</text><text x="30" y="170" font-size="12" class="muted">so the AI is a guest in the call.</text>')
    s.append(_box(420, 70, 150, 60, ["My server", "passes it on"], "box", 13, 600))
    s.append(_arrow(324, 100, 418, 100, "arr acc"))
    s.append('<text x="330" y="88" font-size="11" class="acc-text">its answer</text>')
    for i, y in enumerate((20, 86, 152)):
        s.append(_box(650, y, 140, 46, [f"Person {i + 1}", "hears the AI"], "box", 12))
        s.append(_arrow(570, 100, 648, y + 23, "arr"))
    return wrap("".join(s), "How everyone in the call hears the AI",
                "The AI sits on one phone. Its answers go through my server, and each phone plays them.", "0 0 800 210")


def d_cache():
    s = []
    def stack(x, title, rows, note, good):
        o = [f'<text x="{x}" y="22" font-size="14" font-weight="600">{title}</text>']
        y = 36
        for label, cls in rows:
            o.append(f'<rect class="{cls}" x="{x}" y="{y}" width="340" height="38" rx="8"/><text x="{x + 14}" y="{y + 24}" font-size="13">{label}</text>')
            y += 44
        o.append(f'<text x="{x}" y="{y + 16}" font-size="12" class="{"acc-text" if good else "muted"}">{note}</text>')
        return "".join(o)
    s.append(stack(10, "Before", [("Instructions, and what it is busy with", "box warn"), ("What it can do", "box rebill"), ("Your conversation so far", "box rebill"), ("Your question", "box")],
                   "The top changes every time, so all of it is full price.", False))
    s.append(stack(440, "Now", [("Instructions", "box acc-fill"), ("What it can do", "box acc-fill"), ("Your conversation so far", "box acc-fill"), ("Your question, and what it is busy with", "box")],
                   "The coloured part stays the same, so it is cheap.", True))
    s.append(_arrow(360, 120, 430, 120, "arr acc"))
    return wrap("".join(s), "What the AI reads before it answers, before and after the change",
                "The lines that keep changing moved from the top to the bottom.", "0 0 800 250")


def d_persist():
    s = []
    s.append('<text x="10" y="22" font-size="14" font-weight="600">Before</text>')
    s.append(_box(10, 36, 150, 52, ["Somebody", "checks in"], "box", 13))
    s.append(_arrow(160, 62, 200, 62))
    s.append(_box(202, 36, 300, 52, ["Write out the whole list", "of 6,000 people again"], "box warn", 13))
    s.append('<text x="520" y="58" font-size="12" class="muted">everybody else</text><text x="520" y="74" font-size="12" class="muted">waits in line</text>')
    s.append('<text x="10" y="128" font-size="14" font-weight="600">Now</text>')
    s.append(_box(10, 142, 150, 52, ["Somebody", "checks in"], "box", 13))
    s.append(_arrow(160, 168, 200, 168, "arr acc"))
    s.append(_box(202, 142, 140, 52, ["Make a", "quick note"], "box acc-line", 13))
    s.append(_arrow(342, 168, 382, 168, "arr acc"))
    s.append(_box(384, 142, 240, 52, ["Once a second, write", "everything down"], "box acc-fill", 13))
    s.append('<text x="640" y="164" font-size="12" class="muted">nobody has</text><text x="640" y="180" font-size="12" class="muted">to wait</text>')
    s.append('<text x="10" y="236" font-size="13" font-weight="600">Sending a message with 3,000 people online</text>')
    s.append('<rect class="bar-muted" x="10" y="248" width="670" height="20" rx="4"/><text x="690" y="263" font-size="12">1.3 seconds</text>')
    s.append('<rect class="bar-acc" x="10" y="276" width="6" height="20" rx="3"/><text x="24" y="291" font-size="12" class="acc-text">under two thousandths of a second</text>')
    return wrap("".join(s), "Why sending was slow, and what changed",
                "It used to rewrite the whole list each time. Now it takes notes and saves them once a second.", "0 0 800 305")


DIAGRAMS = {1: (2, d_arc), 9: (3, d_fanout), 18: (2, d_billing), 19: (2, d_guest), 27: (1, d_cache), 36: (1, d_persist)}
