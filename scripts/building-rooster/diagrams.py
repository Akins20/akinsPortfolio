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
    stages = [["Chatbot"], ["Mini-app", "platform"], ["Research", "agent"], ["Messenger"], ["Calls"], ["Social", "feed"], ["Organisation", "layer"]]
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
    s.append('<text x="10" y="160" font-size="13" class="muted">Each stage reused the one before it:</text>')
    chain = [["Orchestrator"], ["Research", "agent"], ["Assistant", "in chat"], ["Assistant", "in calls"]]
    x = 10
    for i, c in enumerate(chain):
        s.append(_box(x, 175, 170, 58, c, "box acc-line", 14))
        if i < 3:
            s.append(_arrow(x + 170, 204, x + 200, 204, "arr acc"))
        x += 202
    return wrap("".join(s), "Rooster's five-month arc, and how each stage reused the last",
                "From a chatbot to an organisation layer in five months. The same orchestrator carried through every stage.", "0 0 800 250")


def d_fanout():
    s = []
    s.append('<text x="10" y="22" font-size="14" font-weight="600">Before: the whole message, once per phone</text>')
    s.append(_box(10, 40, 140, 56, ["Message", "+ photo preview"], "box", 13))
    for i in range(4):
        y = 30 + i * 22
        s.append(_arrow(150, 68, 214, y + 9, "arr"))
        s.append(f'<rect class="box" x="216" y="{y}" width="150" height="18" rx="5"/><text x="291" y="{y + 13}" font-size="11" text-anchor="middle">full copy, phone {i + 1}</text>')
    s.append('<text x="10" y="138" font-size="12" class="muted">Capped groups at 50 devices</text>')
    s.append('<text x="420" y="22" font-size="14" font-weight="600">After: encrypt once, fan out only the key</text>')
    s.append(_box(420, 40, 160, 56, ["Body sealed once", "with a one-message key"], "box acc-line", 13))
    for i in range(4):
        y = 30 + i * 22
        s.append(_arrow(580, 68, 644, y + 9, "arr acc"))
        s.append(f'<rect class="box acc-fill" x="646" y="{y}" width="144" height="18" rx="5"/><text x="718" y="{y + 13}" font-size="11" text-anchor="middle">key only, phone {i + 1}</text>')
    s.append('<text x="420" y="138" font-size="12" class="muted">Up to 250 devices when every phone reads the new format</text>')
    s.append('<text x="10" y="182" font-size="14" font-weight="600">Before opening anything, the receiver runs three checks</text>')
    checks = [["Body hash in each slice", "binds it to the sender"], ["Key committed in the clear", "so no one gets a different key"], ["Room, sender, device, id", "and revision bound in"]]
    for i, c in enumerate(checks):
        s.append(_box(10 + i * 262, 196, 250, 58, c, "box", 13))
    s.append('<text x="10" y="282" font-size="12" class="muted">A failed check is a hard refusal, never retried.</text>')
    return wrap("".join(s), "Group encryption before and after content-key fan-out",
                "The fix sent the body once and only the key per device. The three checks closed the forgery that revision 1 opened.", "0 0 800 295")


def d_billing():
    s = []
    left, top, w, h = 60, 20, 700, 200
    s.append(f'<line class="axis" x1="{left}" y1="{top + h}" x2="{left + w}" y2="{top + h}"/><line class="axis" x1="{left}" y1="{top}" x2="{left}" y2="{top + h}"/>')
    s.append(f'<text x="{left + w}" y="{top + h + 22}" font-size="12" text-anchor="end" class="muted">turns in the conversation</text>')
    s.append(f'<text x="14" y="{top + 10}" font-size="12" class="muted">tokens</text><text x="14" y="{top + 26}" font-size="12" class="muted">billed</text><text x="14" y="{top + 42}" font-size="12" class="muted">per turn</text>')
    # uncapped: grows every turn
    pts = " ".join(f"{left + i * 35},{top + h - i * 9.5}" for i in range(21))
    s.append(f'<polyline class="line muted-line" points="{pts}"/>')
    s.append(f'<text x="{left + 330}" y="{top + 38}" font-size="12" class="muted">uncapped: grows without bound</text>')
    # capped sawtooth between 3000 and 6000
    y6, y3 = top + h - 120, top + h - 60
    s.append(f'<line class="guide" x1="{left}" y1="{y6}" x2="{left + w}" y2="{y6}"/><text x="{left + w - 4}" y="{y6 - 6}" font-size="12" text-anchor="end" class="muted">trigger: 6,000</text>')
    s.append(f'<line class="guide" x1="{left}" y1="{y3}" x2="{left + w}" y2="{y3}"/><text x="{left + w - 4}" y="{y3 + 16}" font-size="12" text-anchor="end" class="muted">target: 3,000</text>')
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
    s.append(f'<text x="{left + 230}" y="{y3 + 44}" font-size="12" class="acc-text">sliding-window cap keeps each turn bounded</text>')
    return wrap("".join(s), "Why live voice AI cost grows every turn, and how a context cap bounds it",
                "Every turn is billed for the whole conversation so far. Capping the context window turns an endless climb into a bounded sawtooth.", "0 0 800 250")


def d_guest():
    s = []
    s.append('<rect class="zone" x="10" y="20" width="330" height="200" rx="14"/><text x="26" y="44" font-size="13" font-weight="600">Caller’s phone (host)</text>')
    s.append(_box(30, 60, 140, 60, ["Host mic", "+ consented voices"], "box", 13))
    s.append(_arrow(170, 90, 196, 90, "arr acc"))
    s.append(_box(198, 60, 126, 60, ["AI “guest”", "hears the mix"], "box acc-line", 13, 600))
    s.append('<text x="30" y="150" font-size="12" class="muted">Mixed on the phone from the</text><text x="30" y="166" font-size="12" class="muted">host’s mic and the remote sinks</text><text x="30" y="182" font-size="12" class="muted">of people who consented.</text>')
    s.append(_box(420, 70, 150, 60, ["Relay", "“listen” sockets"], "box", 13, 600))
    s.append(_arrow(324, 100, 418, 100, "arr acc"))
    s.append('<text x="330" y="88" font-size="11" class="acc-text">AI’s voice</text>')
    for i, y in enumerate((30, 110, 190)):
        s.append(_box(650, y, 140, 46, [f"Participant {i + 1}", "plays it locally"], "box", 12))
        s.append(_arrow(570, 100, 648, y + 23, "arr"))
    s.append('<text x="420" y="160" font-size="12" class="muted">The AI’s audio crosses the server</text><text x="420" y="176" font-size="12" class="muted">relay: a privacy seam, labelled</text><text x="420" y="192" font-size="12" class="muted">honestly, not papered over.</text>')
    return wrap("".join(s), "The in-call AI as a guest hosted on the caller's phone",
                "With the injection hook dead, the AI’s voice reaches others through the relay, and each phone plays it locally.", "0 0 800 245")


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
    s.append(stack(10, "Before", [("System instruction + per-step lines", "box warn"), ("Tool schemas", "box rebill"), ("Whole history", "box rebill"), ("New question", "box")],
                   "A changed line at the top re-bills everything after it.", False))
    s.append(stack(440, "After", [("System instruction: day + app guides", "box acc-fill"), ("Tool schemas", "box acc-fill"), ("Recent history", "box acc-fill"), ("Last turn + step note (never saved)", "box acc-line")],
                   "The stable prefix stays cached; only the end changes.", True))
    s.append(_arrow(360, 120, 430, 120, "arr acc"))
    return wrap("".join(s), "How per-step prompt lines broke the cache, before and after the fix",
                "Moving the changing lines from the top of the request to a step note at the end kept the expensive prefix cached.", "0 0 800 250")


def d_persist():
    s = []
    s.append('<text x="10" y="22" font-size="14" font-weight="600">Before</text>')
    s.append(_box(10, 36, 120, 52, ["Every", "request"], "box", 13))
    s.append(_arrow(130, 62, 160, 62))
    s.append(_box(162, 36, 150, 52, ["TouchSession", "persist()"], "box", 13))
    s.append(_arrow(312, 62, 342, 62))
    s.append(_box(344, 36, 250, 52, ["Rewrite the whole 2.3 MB", "account file, holding the lock"], "box warn", 13))
    s.append('<text x="610" y="58" font-size="12" class="muted">every other request</text><text x="610" y="74" font-size="12" class="muted">waits in line</text>')
    s.append('<text x="10" y="128" font-size="14" font-weight="600">After</text>')
    s.append(_box(10, 142, 120, 52, ["Every", "request"], "box", 13))
    s.append(_arrow(130, 168, 160, 168, "arr acc"))
    s.append(_box(162, 142, 150, 52, ["Update last-seen", "in memory"], "box acc-line", 13))
    s.append(_arrow(312, 168, 342, 168, "arr acc"))
    s.append(_box(344, 142, 250, 52, ["One flusher writes once a", "second, coalescing changes"], "box acc-fill", 13))
    s.append('<text x="610" y="160" font-size="12" class="muted">accounts, tokens and</text><text x="610" y="176" font-size="12" class="muted">passwords still write</text><text x="610" y="192" font-size="12" class="muted">immediately</text>')
    s.append('<text x="10" y="236" font-size="13" font-weight="600">Median send at 3,000 people online</text>')
    s.append('<rect class="bar-muted" x="10" y="248" width="700" height="20" rx="4"/><text x="718" y="263" font-size="12">1,346 ms</text>')
    s.append('<rect class="bar-acc" x="10" y="276" width="6" height="20" rx="3"/><text x="24" y="291" font-size="12" class="acc-text">1.6 ms after the fix</text>')
    return wrap("".join(s), "A full-file write on every request, before and after coalescing",
                "The ceiling was never CPU or sockets. It was one function rewriting the whole account store on every request.", "0 0 800 305")


DIAGRAMS = {1: (2, d_arc), 9: (3, d_fanout), 18: (2, d_billing), 19: (2, d_guest), 27: (1, d_cache), 36: (1, d_persist)}
