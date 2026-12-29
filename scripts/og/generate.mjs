// Generate all 1200x630 Open Graph preview cards for elijahogunbiyi.com:
//   - 11 non-post site & project cards in assets/img/og/og-<name>.jpg
//   - 88 post cards (3 standalone + 85 Building Rooster) in blog/og/<slug>.jpg
//
// Usage: node scripts/og/generate.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function loadPlaywright() {
  const candidates = [
    path.join(ROOT, 'package.json'),
    '/Users/elijahogunbiyi/Applications/Work/roostalabs-site-overhaul/package.json',
  ];
  for (const pkg of candidates) {
    if (!fs.existsSync(pkg)) continue;
    const req = createRequire(pkg);
    for (const mod of ['@playwright/test', 'playwright', 'playwright-core']) {
      try {
        return req(mod);
      } catch {}
    }
  }
  throw new Error('Playwright not found. Install playwright or @playwright/test to regenerate OG images.');
}

const { chromium } = loadPlaywright();

const ELI_MARK = `<svg width="34" height="34" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><path d="M5 11H29V20H14V27.5H33.5V11H42.5V53H33.5V36.5H14V44H29V53H5Z"/><path d="M48 11H57V20H48Z"/><path d="M48 25.5H57V53H48Z"/></svg>`;

const PART_COLOR = {
  0: '#7c3aed',
  1: '#0d9488',
  2: '#be123c',
  3: '#d97706',
  4: '#2563eb',
  5: '#16a34a',
  6: '#c026d3',
  7: '#ea580c',
  8: '#0891b2',
};

const PART_SHORT = {
  0: 'Origin',
  1: 'Encryption',
  2: 'Calls',
  3: 'AI cost',
  4: 'Backend',
  5: 'Social & workspace',
  6: 'Design',
  7: 'Shipping & growth',
  8: 'Android & on-device',
};

const SHOT_RULES = [
  [['call', 'webrtc', 'ring', 'in-call'], '/assets/shots/v2/group-md.webp'],
  [['workspace', 'organisation', 'permission'], '/assets/shots/v2/workspace-md.webp'],
  [['feed', 'status', 'social'], '/assets/shots/v2/status-md.webp'],
  [['ai', 'gemini', 'prompt', 'persona', 'llm'], '/assets/shots/v2/rooster-ai-md.webp'],
  [['encrypt', 'e2e', 'key', 'backup', 'recovery', 'device'], '/assets/shots/v2/group-md.webp'],
  [['onboarding', 'first-run', 'chat list', 'positioning'], '/assets/shots/v2/chats-md.webp'],
];

const PART_FALLBACK_SHOT = {
  0: '/assets/shots/v2/chats-md.webp',
  1: '/assets/shots/v2/group-md.webp',
  2: '/assets/shots/v2/group-dark-md.webp',
  3: '/assets/shots/v2/rooster-ai-md.webp',
  4: '/assets/shots/v2/workspace-md.webp',
  5: '/assets/shots/v2/status-md.webp',
  6: '/assets/shots/v2/chats-dark-md.webp',
  7: '/assets/shots/v2/photos-md.webp',
  8: '/assets/shots/v2/chats-md.webp',
};

function shotForPost(post) {
  const hay = `${post.title} ${(post.tags || []).join(' ')}`.toLowerCase();
  for (const [keys, src] of SHOT_RULES) {
    if (keys.some((k) => hay.includes(k))) return src;
  }
  return PART_FALLBACK_SHOT[post.part] || '/assets/shots/v2/chats-md.webp';
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function smartTitle(s) {
  return esc(s)
    .replace(/(\w)'(\w)/g, '$1’$2')
    .replace(/'/g, '’');
}

function titleSize(text) {
  const len = text.length;
  if (len <= 34) return 54;
  if (len <= 56) return 46;
  if (len <= 82) return 40;
  return 34;
}

function shell(baseUrl, bodyCss, innerHtml) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: "IBM Plex Sans";
  src: url("${baseUrl}/assets/fonts/plex-sans-var.woff2") format("woff2");
  font-weight: 400 700;
  font-display: block;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1200px;
  height: 630px;
  overflow: hidden;
  font-family: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.card {
  position: relative;
  width: 1200px;
  height: 630px;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.domain {
  font-size: 19px;
  font-weight: 500;
  opacity: 0.65;
}
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  display: inline-block;
}
.phone-frame {
  border-radius: 28px;
  border: 6px solid #0d0e12;
  background: #0d0e12;
  overflow: hidden;
  box-shadow: 0 30px 60px -18px rgba(0,0,0,0.55);
}
.phone-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
.web-frame {
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,0.16);
  overflow: hidden;
  box-shadow: 0 28px 54px -20px rgba(0,0,0,0.52);
}
.web-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
${bodyCss}
</style>
</head>
<body>${innerHtml}</body>
</html>`;
}

// ---------- 11 Non-Post Site OG Cards ----------

function siteCards(baseUrl) {
  const darkBase = `background: #0b0d12; color: #f6f7f9;`;
  const lightBase = `background: #ffffff; color: #0b0d12;`;

  return [
    // 1. Home
    {
      out: 'assets/img/og/og-home.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(125deg, #ffffff 0%, #f8f5f6 52%, #6d1020 52.1%, #4a0a16 100%); color: #0b0d12; }
        .grid { display: grid; grid-template-columns: 520px 1fr; gap: 40px; align-items: center; flex: 1; }
        .portrait { width: 104px; height: 126px; border-radius: 16px; overflow: hidden; margin-bottom: 22px; box-shadow: 0 14px 28px -12px rgba(0,0,0,0.28); }
        .portrait img { width: 100%; height: 100%; object-fit: cover; }
        h1 { font-size: 54px; line-height: 1.04; font-weight: 600; letter-spacing: -0.036em; }
        .sub { margin-top: 16px; font-size: 22px; line-height: 1.45; color: #474d5a; }
        .phones { display: flex; gap: 18px; align-items: center; justify-content: flex-end; }
        .p1 { width: 220px; height: 430px; transform: translateY(18px); }
        .p2 { width: 220px; height: 430px; transform: translateY(-14px); }
        .top-bar .domain { color: rgba(255,255,255,0.86); opacity: 1; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com</span>
          </div>
          <div class="grid">
            <div>
              <div class="portrait"><img src="${baseUrl}/assets/img/portrait-640.jpg" alt=""></div>
              <h1>Web, mobile and AI products, end to end.</h1>
              <p class="sub">Full-stack &amp; AI engineer · Lagos</p>
            </div>
            <div class="phones">
              <div class="phone-frame p1"><img src="${baseUrl}/assets/shots/v2/chats-md.webp" alt=""></div>
              <div class="phone-frame p2"><img src="${baseUrl}/assets/shots/v2/status-md.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 2. About
    {
      out: 'assets/img/og/og-about.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${lightBase} }
        .grid { display: grid; grid-template-columns: 1fr 270px; gap: 52px; align-items: center; flex: 1; }
        h1 { font-size: 50px; line-height: 1.06; font-weight: 600; letter-spacing: -0.034em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.5; color: #474d5a; }
        .stats { margin-top: 30px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; border-top: 1px solid #e2e5eb; padding-top: 22px; }
        .stat strong { display: block; font-size: 32px; font-weight: 600; letter-spacing: -0.03em; }
        .stat span { font-size: 14px; color: #5c6370; }
        .portrait-big { width: 270px; height: 345px; border-radius: 20px; overflow: hidden; box-shadow: 0 24px 48px -20px rgba(0,0,0,0.28); }
        .portrait-big img { width: 100%; height: 100%; object-fit: cover; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/about</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#6d1020">About</p>
              <h1>Full-stack &amp; AI engineer in Lagos.</h1>
              <p class="sub">You deal with one person, from the first call to long after launch.</p>
              <div class="stats">
                <div class="stat"><strong>4+</strong><span>Years building</span></div>
                <div class="stat"><strong>4</strong><span>Live products</span></div>
                <div class="stat"><strong>78%</strong><span>Lower hosting bill</span></div>
                <div class="stat"><strong>5</strong><span>Projects</span></div>
              </div>
            </div>
            <div class="portrait-big"><img src="${baseUrl}/assets/img/portrait-640.jpg" alt=""></div>
          </div>
        </div>`
      ),
    },
    // 3. Journey
    {
      out: 'assets/img/og/og-journey.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${darkBase} background: radial-gradient(60% 80% at 88% 20%, rgba(163, 27, 50, 0.28), transparent 65%), #0b0d12; }
        h1 { font-size: 56px; line-height: 1.05; font-weight: 600; letter-spacing: -0.036em; max-width: 17ch; margin-top: 14px; }
        .sub { margin-top: 16px; font-size: 22px; color: #a7b0be; max-width: 48ch; }
        .steps { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; border-top: 1px solid rgba(255,255,255,0.16); padding-top: 24px; }
        .step-n { font-size: 15px; font-weight: 600; color: #f43f5e; }
        .step-l { margin-top: 6px; font-size: 15px; font-weight: 500; color: #e2e8f0; line-height: 1.3; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/journey</span>
          </div>
          <div>
            <p class="eyebrow" style="color:#fda4af">Journey · Eight steps</p>
            <h1>From building screens to designing systems.</h1>
            <p class="sub">How each project pushed the work one layer deeper, from first HTML page to production Android and AI systems.</p>
          </div>
          <div class="steps">
            <div><div class="step-n">01</div><div class="step-l">First HTML</div></div>
            <div><div class="step-n">02</div><div class="step-l">Frontend</div></div>
            <div><div class="step-n">03</div><div class="step-l">Backends</div></div>
            <div><div class="step-n">04</div><div class="step-l">Commerce</div></div>
            <div><div class="step-n">05</div><div class="step-l">AI pipelines</div></div>
            <div><div class="step-n">06</div><div class="step-l">Android</div></div>
            <div><div class="step-n">07</div><div class="step-l">Systems</div></div>
            <div><div class="step-n">08</div><div class="step-l">Solo ship</div></div>
          </div>
        </div>`
      ),
    },
    // 4. Services
    {
      out: 'assets/img/og/og-services.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${lightBase} }
        .grid { display: grid; grid-template-columns: 510px 1fr; gap: 44px; align-items: center; flex: 1; }
        h1 { font-size: 50px; line-height: 1.06; font-weight: 600; letter-spacing: -0.035em; margin-top: 12px; }
        .list { margin-top: 26px; display: grid; gap: 12px; border-top: 1px solid #e2e5eb; padding-top: 18px; font-size: 20px; font-weight: 500; color: #2b313d; }
        .collage { position: relative; height: 390px; }
        .w1 { position: absolute; left: 0; top: 10px; width: 410px; height: 256px; border: 1px solid #dde1e8; }
        .w2 { position: absolute; right: 0; bottom: 0; width: 350px; height: 220px; border: 1px solid #dde1e8; }
        .p1 { position: absolute; left: 26px; bottom: 0; width: 138px; height: 270px; border-radius: 22px; border-width: 5px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/services</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#6d1020">Services</p>
              <h1>Products built and kept running.</h1>
              <div class="list">
                <div>Web &amp; mobile applications</div>
                <div>AI workflows &amp; automation</div>
                <div>Backends, payments &amp; shipping</div>
              </div>
            </div>
            <div class="collage">
              <div class="web-frame w1"><img src="${baseUrl}/assets/shots/v3/ogascounty-shop-960.webp" alt=""></div>
              <div class="web-frame w2"><img src="${baseUrl}/assets/shots/v3/lettstv-technology-960.webp" alt=""></div>
              <div class="phone-frame p1"><img src="${baseUrl}/assets/shots/v2/chats-md.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 5. Contact
    {
      out: 'assets/img/og/og-contact.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${lightBase} }
        .grid { display: grid; grid-template-columns: 1fr 260px; gap: 48px; align-items: center; flex: 1; }
        h1 { font-size: 56px; line-height: 1.05; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 18px; font-size: 22px; line-height: 1.5; color: #474d5a; max-width: 38ch; }
        .avail { margin-top: 28px; display: inline-flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 600; color: #15803d; }
        .portrait-big { width: 260px; height: 332px; border-radius: 20px; overflow: hidden; box-shadow: 0 24px 48px -20px rgba(0,0,0,0.25); }
        .portrait-big img { width: 100%; height: 100%; object-fit: cover; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/contact</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#6d1020">Contact</p>
              <h1>Tell me what you are building.</h1>
              <p class="sub">Email, WhatsApp, or a short message. You deal directly with the person writing the code.</p>
              <p class="avail"><span class="dot" style="background:#16a34a"></span>Available for freelance work · Lagos</p>
            </div>
            <div class="portrait-big"><img src="${baseUrl}/assets/img/portrait-640.jpg" alt=""></div>
          </div>
        </div>`
      ),
    },
    // 6. CV
    {
      out: 'assets/img/og/og-cv.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${lightBase} }
        .grid { display: grid; grid-template-columns: 490px 1fr; gap: 56px; align-items: center; flex: 1; }
        h1 { font-size: 54px; line-height: 1.05; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.5; color: #474d5a; }
        .roles { border-top: 1px solid #d5dae3; }
        .role { display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #e2e5eb; font-size: 22px; font-weight: 600; color: #0b0d12; }
        .role span { font-size: 16px; font-weight: 500; color: #6d1020; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/cv</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#6d1020">Curriculum Vitae</p>
              <h1>One CV per role, ready to download.</h1>
              <p class="sub">Pick the role you are hiring for and get the tailored PDF with live proof.</p>
            </div>
            <div class="roles">
              <div class="role">Full-Stack Engineer <span>PDF</span></div>
              <div class="role">AI Engineer <span>PDF</span></div>
              <div class="role">Backend Engineer <span>PDF</span></div>
              <div class="role">Frontend Developer <span>PDF</span></div>
              <div class="role">Mobile Developer <span>PDF</span></div>
              <div class="role">Web Designer <span>PDF</span></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 7. Work
    {
      out: 'assets/img/og/og-work.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${darkBase} background: linear-gradient(135deg, #101218 0%, #1d1419 100%); }
        .grid { display: grid; grid-template-columns: 440px 1fr; gap: 44px; align-items: center; flex: 1; }
        h1 { font-size: 54px; line-height: 1.05; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.5; color: #b4bccb; }
        .shots { display: grid; grid-template-columns: 165px 1fr; gap: 18px; align-items: center; }
        .p1 { width: 165px; height: 345px; border-radius: 24px; border-width: 5px; }
        .stack { display: grid; gap: 16px; }
        .w { width: 100%; height: 170px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/work</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#fda4af">Selected work</p>
              <h1>Five real products, built end to end.</h1>
              <p class="sub">Rooster, Ogascounty, Bold Petals, LettsTV, and FREYA.</p>
            </div>
            <div class="shots">
              <div class="phone-frame p1"><img src="${baseUrl}/assets/shots/v2/chats-md.webp" alt=""></div>
              <div class="stack">
                <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/ogascounty-shop-960.webp" alt=""></div>
                <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/boldpetals-home-960.webp" alt=""></div>
              </div>
            </div>
          </div>
        </div>`
      ),
    },
    // 8. Blog
    {
      out: 'assets/img/og/og-blog.jpg',
      html: shell(
        baseUrl,
        `
        .card { ${lightBase} }
        h1 { font-size: 56px; line-height: 1.05; font-weight: 600; letter-spacing: -0.036em; max-width: 18ch; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 22px; color: #474d5a; max-width: 52ch; }
        .rows { border-top: 1px solid #d5dae3; }
        .row { display: flex; justify-content: space-between; align-items: baseline; padding: 14px 0; border-bottom: 1px solid #e2e5eb; font-size: 21px; font-weight: 600; }
        .row span { font-size: 16px; font-weight: 500; color: #5c6370; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">elijahogunbiyi.com/blog</span>
          </div>
          <div>
            <p class="eyebrow" style="color:#6d1020">Writing</p>
            <h1>Notes on building things that run themselves.</h1>
            <p class="sub">Architecture, AI systems, encryption, and the decisions behind live products.</p>
          </div>
          <div class="rows">
            <div class="row">Building Rooster: 85 posts in nine parts <span>Series</span></div>
            <div class="row">An AI newsroom that knows when to ask a human <span>LettsTV</span></div>
            <div class="row">Selling clothes that don’t exist yet <span>Ogascounty</span></div>
          </div>
        </div>`
      ),
    },
    // 9. Building Rooster Hub
    {
      out: 'assets/img/og/og-building-rooster.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #5d0d1c 0%, #3d0812 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 500px 1fr; gap: 40px; align-items: center; flex: 1; }
        h1 { font-size: 62px; line-height: 1.02; font-weight: 600; letter-spacing: -0.038em; margin-top: 12px; }
        .sub { margin-top: 18px; font-size: 22px; line-height: 1.48; color: rgba(255,255,255,0.84); }
        .phones { display: flex; gap: 16px; justify-content: flex-end; align-items: center; }
        .p { width: 170px; height: 350px; border-radius: 24px; border-width: 5px; }
        .p-mid { transform: translateY(-16px); width: 182px; height: 374px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain" style="opacity:0.82">elijahogunbiyi.com/blog/building-rooster</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#fda4af">85 posts · Nine parts</p>
              <h1>Building Rooster.</h1>
              <p class="sub">How a small Android chatbot became a full encrypted messaging app on Google Play in five months, built solo.</p>
            </div>
            <div class="phones">
              <div class="phone-frame p"><img src="${baseUrl}/assets/shots/v2/chats-md.webp" alt=""></div>
              <div class="phone-frame p p-mid"><img src="${baseUrl}/assets/shots/v2/status-md.webp" alt=""></div>
              <div class="phone-frame p"><img src="${baseUrl}/assets/shots/v2/workspace-md.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 10. Ogascounty (fresh v3 live screenshots)
    {
      out: 'assets/img/og/og-ogascounty.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #0c1322 0%, #16233d 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 440px 1fr; gap: 40px; align-items: center; flex: 1; }
        h1 { font-size: 56px; line-height: 1.04; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.48; color: rgba(255,255,255,0.8); }
        .pair { position: relative; height: 390px; }
        .w { position: absolute; left: 0; top: 18px; width: 520px; height: 325px; }
        .p { position: absolute; right: 0; bottom: 0; width: 158px; height: 316px; border-radius: 22px; border-width: 5px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain" style="opacity:0.82">elijahogunbiyi.com/work/ogascounty</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#93c5fd">Live online store · Print on demand</p>
              <h1>Ogascounty</h1>
              <p class="sub">Printify catalogue, Stripe checkout, live order tracking and AI shopping helpers.</p>
            </div>
            <div class="pair">
              <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/ogascounty-shop-960.webp" alt=""></div>
              <div class="phone-frame p"><img src="${baseUrl}/assets/shots/v3/ogascounty-product-phone-390.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 11. Bold Petals (fresh v3 live screenshots)
    {
      out: 'assets/img/og/og-boldpetals.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #27151f 0%, #442234 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 440px 1fr; gap: 40px; align-items: center; flex: 1; }
        h1 { font-size: 56px; line-height: 1.04; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.48; color: rgba(255,255,255,0.82); }
        .pair { position: relative; height: 390px; }
        .w { position: absolute; left: 0; top: 18px; width: 520px; height: 325px; }
        .p { position: absolute; right: 0; bottom: 0; width: 158px; height: 316px; border-radius: 22px; border-width: 5px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain" style="opacity:0.82">elijahogunbiyi.com/work/boldpetals</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#fbcfe8">Live marketplace · Beauty &amp; wellness</p>
              <h1>Bold Petals</h1>
              <p class="sub">Free booking times at a glance, Paystack checkout and dashboards for every provider.</p>
            </div>
            <div class="pair">
              <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/boldpetals-home-960.webp" alt=""></div>
              <div class="phone-frame p"><img src="${baseUrl}/assets/shots/v3/boldpetals-vendors-phone-390.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
    // 12. LettsTV (fresh v3 live screenshots)
    {
      out: 'assets/img/og/og-lettstv.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #160c10 0%, #2a121a 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 440px 1fr; gap: 40px; align-items: center; flex: 1; }
        h1 { font-size: 56px; line-height: 1.04; font-weight: 600; letter-spacing: -0.036em; margin-top: 12px; }
        .sub { margin-top: 16px; font-size: 21px; line-height: 1.48; color: rgba(255,255,255,0.82); }
        .pair { position: relative; height: 390px; }
        .w { position: absolute; left: 0; top: 18px; width: 520px; height: 325px; }
        .p { position: absolute; right: 0; bottom: 0; width: 158px; height: 316px; border-radius: 22px; border-width: 5px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain" style="opacity:0.82">elijahogunbiyi.com/work/lettstv</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#fda4af">Live news platform · AI newsroom</p>
              <h1>LettsTV</h1>
              <p class="sub">An AI reporter, four parallel AI editors over RabbitMQ, and human approval for sensitive stories.</p>
            </div>
            <div class="pair">
              <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/lettstv-technology-960.webp" alt=""></div>
              <div class="phone-frame p"><img src="${baseUrl}/assets/shots/v3/lettstv-sports-phone-390.webp" alt=""></div>
            </div>
          </div>
        </div>`
      ),
    },
  ];
}

// ---------- 3 Standalone Post OG Cards ----------

function standalonePostCards(baseUrl) {
  return [
    {
      out: 'blog/og/ai-newsroom-that-knows-when-to-ask-a-human.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #160c10 0%, #2a121a 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 540px 1fr; gap: 44px; align-items: center; flex: 1; }
        h1 { font-size: 46px; line-height: 1.08; font-weight: 600; letter-spacing: -0.032em; margin-top: 14px; }
        .meta { margin-top: 18px; font-size: 19px; color: rgba(255,255,255,0.72); }
        .w { width: 100%; height: 340px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">AI systems · LettsTV</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#fda4af"><span class="dot" style="background:#f43f5e"></span>Case note · 6 min read</p>
              <h1>An AI newsroom that knows when to ask a human</h1>
              <p class="meta">Small AI roles, cheap checks first, and human editors where mistakes hurt most.</p>
            </div>
            <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/lettstv-technology-960.webp" alt=""></div>
          </div>
        </div>`
      ),
    },
    {
      out: 'blog/og/selling-clothes-that-dont-exist-yet.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(135deg, #0c1322 0%, #16233d 100%); color: #ffffff; }
        .grid { display: grid; grid-template-columns: 540px 1fr; gap: 44px; align-items: center; flex: 1; }
        h1 { font-size: 48px; line-height: 1.07; font-weight: 600; letter-spacing: -0.032em; margin-top: 14px; }
        .meta { margin-top: 18px; font-size: 19px; color: rgba(255,255,255,0.74); }
        .w { width: 100%; height: 340px; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">E-commerce · Ogascounty</span>
          </div>
          <div class="grid">
            <div>
              <p class="eyebrow" style="color:#93c5fd"><span class="dot" style="background:#3b82f6"></span>Case note · 4 min read</p>
              <h1>Selling clothes that don’t exist yet</h1>
              <p class="meta">A switchboard between the shopper, Stripe webhooks, and the printer.</p>
            </div>
            <div class="web-frame w"><img src="${baseUrl}/assets/shots/v3/ogascounty-shop-960.webp" alt=""></div>
          </div>
        </div>`
      ),
    },
    {
      out: 'blog/og/when-the-free-plan-runs-out.jpg',
      html: shell(
        baseUrl,
        `
        .card { background: linear-gradient(145deg, #10131a 0%, #1d2332 100%); color: #ffffff; }
        h1 { font-size: 54px; line-height: 1.06; font-weight: 600; letter-spacing: -0.035em; margin-top: 14px; }
        .meta { margin-top: 16px; font-size: 21px; color: rgba(255,255,255,0.76); max-width: 48ch; }
        .flow { display: grid; grid-template-columns: 1fr auto 1fr auto 1fr; gap: 18px; align-items: center; margin-top: 32px; }
        .box { border-radius: 14px; padding: 20px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.18); }
        .box strong { display: block; font-size: 19px; font-weight: 600; }
        .box span { display: block; margin-top: 6px; font-size: 15px; color: rgba(255,255,255,0.72); }
        .arrow { font-size: 28px; color: #93c5fd; font-weight: 600; }
        `,
        `<div class="card">
          <div class="top-bar">
            <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
            <span class="domain">Infrastructure · Hosting</span>
          </div>
          <div>
            <p class="eyebrow" style="color:#93c5fd"><span class="dot" style="background:#60a5fa"></span>Infrastructure · 5 min read</p>
            <h1>When the free plan runs out</h1>
            <p class="meta">Finding what really ate the hosting quota, fixing caching inside the site, and moving cleanly.</p>
          </div>
          <div class="flow">
            <div class="box"><strong>Quota frozen</strong><span>Uncached SSR &amp; image proxy</span></div>
            <div class="arrow">&rarr;</div>
            <div class="box"><strong>Fix inside site</strong><span>Direct Cloudinary &amp; cache paths</span></div>
            <div class="arrow">&rarr;</div>
            <div class="box"><strong>Right host</strong><span>Cloudflare Workers &amp; own server</span></div>
          </div>
        </div>`
      ),
    },
  ];
}

// ---------- 85 Building Rooster Post OG Cards ----------

function roosterPostCard(baseUrl, post) {
  const color = PART_COLOR[post.part] || '#a31b32';
  const partName = PART_SHORT[post.part] || 'Building Rooster';
  const shot = shotForPost(post);
  const fz = titleSize(post.title);

  return {
    out: `blog/og/${post.slug}.jpg`,
    html: shell(
      baseUrl,
      `
      .card {
        background:
          radial-gradient(58% 92% at 96% 12%, ${color}44 0%, transparent 66%),
          linear-gradient(145deg, #0d0f14 0%, #141720 100%);
        color: #ffffff;
      }
      .accent-bar {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 10px;
        background: ${color};
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr 228px;
        gap: 48px;
        align-items: center;
        flex: 1;
      }
      .post-title {
        margin-top: 18px;
        font-size: ${fz}px;
        line-height: 1.09;
        font-weight: 600;
        letter-spacing: -0.03em;
        color: #ffffff;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .post-meta {
        margin-top: 22px;
        font-size: 19px;
        font-weight: 500;
        color: rgba(255,255,255,0.68);
      }
      .p {
        width: 222px;
        height: 444px;
        border-radius: 28px;
        border: 6px solid #090a0d;
      }
      `,
      `<div class="card">
        <div class="accent-bar"></div>
        <div class="top-bar">
          <div class="brand">${ELI_MARK}<span>Elijah Ogunbiyi</span></div>
          <span class="domain">Building Rooster · Post ${post.num} of 85</span>
        </div>
        <div class="grid">
          <div>
            <p class="eyebrow" style="color: #f4f5f7"><span class="dot" style="background: ${color}"></span>Part ${post.part}: ${esc(partName)}</p>
            <h1 class="post-title">${smartTitle(post.title)}</h1>
            <p class="post-meta">${post.mins} min read · elijahogunbiyi.com</p>
          </div>
          <div class="phone-frame p"><img src="${baseUrl}${shot}" alt=""></div>
        </div>
      </div>`
    ),
  };
}

// ---------- Static Server + Batch Render ----------

const MIME = {
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = path.join(ROOT, urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/building-rooster/posts.json'), 'utf8'));
const indexPosts = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/building-rooster/index.json'), 'utf8'));
const tagsByNum = new Map(posts.map((p) => [p.num, p.tags || []]));

const jobs = [
  ...siteCards(baseUrl),
  ...standalonePostCards(baseUrl),
  ...indexPosts.map((p) => roosterPostCard(baseUrl, { ...p, tags: tagsByNum.get(p.num) || [] })),
];

fs.mkdirSync(path.join(ROOT, 'assets/img/og'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'blog/og'), { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

let maxKB = 0;
let maxFile = '';
try {
  for (const job of jobs) {
    await page.setContent(job.html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const outPath = path.join(ROOT, job.out);
    await page.screenshot({ path: outPath, type: 'jpeg', quality: 82 });
    const kb = fs.statSync(outPath).size / 1024;
    if (kb > maxKB) {
      maxKB = kb;
      maxFile = job.out;
    }
  }
} finally {
  await ctx.close();
  await browser.close();
  server.close();
}

console.log(`OG: generated ${jobs.length} cards (max ${maxKB.toFixed(1)} KB: ${maxFile})`);
