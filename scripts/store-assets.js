#!/usr/bin/env node
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const { execFile } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'store-assets');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const run = promisify(execFile);

const SELLERS = [
  ['bramblewood-cards', 'Bramblewood Cards', 2341, '1.48', '#0ea5e9'],
  ['copper-kettle-games', 'Copper Kettle Games', 918, '1.52', '#f97316'],
  ['lantern-row-tcg', 'Lantern Row TCG', 12044, '1.55', '#6366f1'],
  ['northgate-singles', 'Northgate Singles', 433, '1.57', '#14b8a6'],
  ['quiet-owl', 'Quiet Owl Collectibles', 5120, '1.61', '#a855f7'],
  ['saltmarsh-cards', 'Saltmarsh Cards', 77, '1.64', '#eab308'],
  ['tidewater-tcg', 'Tidewater TCG', 1630, '1.69', '#64748b'],
];
const entry = (slug) => {
  const s = SELLERS.find((x) => x[0] === slug);
  return { slug, name: s[1] };
};

const BLOCKED = [entry('northgate-singles'), entry('saltmarsh-cards'), entry('tidewater-tcg')];
const PREFERRED = [entry('bramblewood-cards'), entry('lantern-row-tcg')];

const harness = (data, after = '') => `
  <link rel="stylesheet" href="/repo/content.css">
  <script src="/repo/shared.js"></script><script src="/repo/page.js"></script>
  <script>
    const data = ${JSON.stringify(data)};
    const listeners = new Set();
    MPSF.useStore({ get: async () => structuredClone(data), set: async (v) => { Object.assign(data, v); listeners.forEach((f) => f()); } });
    MPSF_PAGE({ alive: () => true, onChange: (cb) => listeners.add(cb) });
    ${after}
  </script>`;

const MOCK_CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; background: #f6f7f9; color: #1f2733; }
  .top { display: flex; align-items: center; gap: 12px; padding: 14px 28px; background: #fff; border-bottom: 1px solid #e5e7eb; font-weight: 700; }
  .top span { color: #6b7280; font-weight: 500; }
  main { padding: 22px 28px; }
  h2 { margin: 0 0 14px; font-size: 20px; }
  .btn { padding: 8px 14px; border: 1px solid #d1d5db; border-radius: 8px; background: #fff; color: #1f2733; font: 600 14px system-ui, sans-serif; cursor: pointer; }
`;

const listingPage = () => `<!doctype html><meta charset="utf-8"><style>${MOCK_CSS}
  .list { display: grid; gap: 8px; }
  .row { display: grid; grid-template-columns: 1fr 60px 70px 120px; align-items: center; gap: 12px; padding: 8px 14px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; }
  .seller { display: flex; align-items: center; gap: 10px; } .seller a.sales { display: block; }
  .avatar span { display: block; width: 32px; height: 32px; border-radius: 50%; }
  .seller a { color: #1f2733; text-decoration: none; font-weight: 600; } .seller a.sales { font-weight: 400; color: #6b7280; font-size: 13px; }
  .price { font-weight: 700; }
</style><div class="top">Sol Ring <span>Commander 2021 · 263</span></div><main><section><h2>${SELLERS.length} listings</h2><div class="list">${SELLERS.map(
  ([slug, name, sales, price, color]) =>
    `<div class="row"><div class="seller"><a class="avatar" href="/shop/${slug}"><span style="background:${color}"></span></a><div><a href="/shop/${slug}">${name}</a><a class="sales" href="/shop/${slug}">${sales.toLocaleString('en-US')} sales</a></div></div><div>NM</div><div class="price">$${price}</div><button class="btn">Add to cart</button></div>`,
).join('')}</div></section></main>${harness(
  { settings: { display: 'minimize' }, blocked: BLOCKED.slice(0, 2) },
  `setTimeout(() => document.querySelector('[aria-label="Hide seller Tidewater TCG"]').click(), 500);`,
)}`;

const optimizerPage = () => `<!doctype html><meta charset="utf-8"><style>${MOCK_CSS}
  .grid { display: grid; grid-template-columns: 1fr 300px; gap: 20px; }
  .card { padding: 18px; background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; }
  .opt { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .badge { padding: 2px 10px; border-radius: 999px; background: #eef2ff; color: #3730a3; font-size: 13px; font-weight: 600; }
  .line { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f1f4; }
  .total { font-size: 22px; font-weight: 700; }
  .mpsf-toast { position: fixed; }
</style><div class="top">Cart optimizer</div><main><div class="grid"><div class="card"><h2>Optimize price</h2>
  <div class="opt"><button class="btn">Sellers &amp; shipping options</button><span class="badge">3 sellers excluded</span></div>
  ${['Sol Ring', 'Arcane Signet', 'Command Tower', 'Swords to Plowshares', 'Counterspell'].map((n, i) => `<div class="line"><span>${n}</span><span>$${(1.2 + i * 0.37).toFixed(2)}</span></div>`).join('')}
  </div><div class="card"><h2>Summary</h2><div class="line"><span>Cards</span><span>5</span></div><div class="line"><span>Sellers</span><span>2</span></div><p class="total">$9.74</p></div></div></main>
  <div class="mpsf-toast" role="status"><span>Pool Filter: Excluded 3 sellers.</span></div>${harness({ settings: { optimizerMode: 'exclude' }, blocked: BLOCKED })}`;

const popupPage = (data) => {
  const stub = `<script>window.chrome={storage:{sync:{get:async()=>(${JSON.stringify(data)}),set:async()=>{}},onChanged:{addListener(){}}},runtime:{openOptionsPage(){}},tabs:{getCurrent:async()=>undefined,query:async()=>[]}};</script>`;
  return fs
    .readFileSync(path.join(ROOT, 'popup/popup.html'), 'utf8')
    .replace('href="popup.css"', 'href="/repo/popup/popup.css"')
    .replace('<script src="../shared.js"></script>', `${stub}<script src="/repo/shared.js"></script>`)
    .replace('<script src="settings.js"></script>', '<script src="/repo/popup/settings.js"></script>')
    .replace('<script src="popup.js"></script>', '<script src="/repo/popup/popup.js"></script>')
    .replace('<body>', '<body style="overflow:hidden">');
};

const BASE_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body { font-family: "Avenir Next", system-ui, sans-serif; color: #f4f6f9; background: linear-gradient(135deg, #0b1220, #0c2f4d); overflow: hidden; position: relative; }
  .wave { position: absolute; inset: auto 0 0 0; height: 80px; background: #0369a1; opacity: .22; clip-path: path('M0 40c80-26 160-26 240 0s160 26 240 0 160-26 240 0 160 26 240 0 160-26 240 0 160 26 240 0 160-26 240 0V80H0z'); }
  h1 { margin: 0; font-size: 52px; line-height: 1.08; font-weight: 700; letter-spacing: -1px; }
  p { margin: 0; font-size: 24px; line-height: 1.4; color: #e0f2fe; font-weight: 500; }
  .tag { color: #7dd3fc; font-size: 18px; font-weight: 600; letter-spacing: .5px; text-transform: uppercase; }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 700; }
  .brand img { width: 48px; height: 48px; }
  .shot { border-radius: 14px; overflow: hidden; box-shadow: 0 24px 60px rgb(0 0 0 / .45); border: 1px solid #ffffff22; }
  iframe { display: block; border: 0; }
`;

const ICON = '/repo/icons/src/icon-large.svg';
const brand = `<div class="brand"><img src="${ICON}" alt=""> Pool Filter</div>`;

const wide = (title, body, src, frameHeight) => `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
  body { width: 1280px; height: 800px; padding: 40px 70px; display: grid; gap: 24px; align-content: start; }
  .top { display: grid; gap: 12px; }
  iframe { width: 1140px; height: ${frameHeight}px; background: #f6f7f9; }
</style><div class="wave"></div><div class="top">${brand}<h1 style="font-size:44px">${title}</h1><p>${body}</p></div><div class="shot"><iframe src="${src}"></iframe></div>`;

const side = (tag, title, body, src, frameHeight) => `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
  body { width: 1280px; height: 800px; display: grid; grid-template-columns: 1fr 360px; gap: 70px; padding: 40px 90px; align-items: center; }
  .shot iframe { max-height: 720px; }
  .copy { display: grid; gap: 22px; align-content: center; }
  iframe { width: 360px; height: ${frameHeight}px; background: #12161d; }
</style><div class="wave"></div><div class="copy">${brand}<span class="tag">${tag}</span><h1>${title}</h1><p>${body}</p></div><div class="shot"><iframe src="${src}"></iframe></div>`;

const PAGES = {
  '/card/sol-ring': listingPage,
  '/optimizer': optimizerPage,
  '/popup.html': () => popupPage({ settings: { display: 'minimize', optimizerMode: 'exclude' }, blocked: BLOCKED, preferred: PREFERRED }),
};

const JOBS = [
  {
    file: 'screenshot-1-listings.png', w: 1280, h: 800,
    html: wide('Hide the sellers you don’t want to buy from', 'Click the eye next to a seller, and their listings shrink to a bar or disappear.', '/card/sol-ring', 530),
  },
  {
    file: 'screenshot-2-popup.png', w: 1280, h: 800,
    html: side('Your list, your rules', 'Manage every hidden seller in one place', 'Remove sellers, add them by name, choose how hidden listings look, and back up your list to a file.', '/popup.html', 720),
  },
  {
    file: 'screenshot-3-optimizer.png', w: 1280, h: 800,
    html: wide('Keep them out of the cart optimizer too', 'One click applies your list, and Pool Filter re-applies it if the optimizer resets.', '/optimizer', 530),
  },
  {
    file: 'promo-small.png', w: 440, h: 280,
    html: `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
      body { width: 440px; height: 280px; display: grid; place-content: center; justify-items: center; gap: 14px; text-align: center; }
      img { width: 96px; height: 96px; } h1 { font-size: 40px; } p { font-size: 17px; max-width: 340px; }
    </style><div class="wave" style="height:44px"></div><img src="${ICON}" alt=""><h1>Pool Filter</h1><p>Hide sellers on Mana Pool</p>`,
  },
  {
    file: 'promo-marquee.png', w: 1400, h: 560,
    html: `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
      body { width: 1400px; height: 560px; display: flex; align-items: center; gap: 70px; padding: 0 130px; }
      img { width: 260px; height: 260px; } h1 { font-size: 96px; letter-spacing: -2px; } p { font-size: 32px; margin-top: 14px; }
    </style><div class="wave"></div><img src="${ICON}" alt=""><div><h1>Pool Filter</h1><p>Hide the sellers you don’t want on Mana Pool,<br>and keep them out of the cart optimizer.</p></div>`,
  },
];

const serve = () =>
  new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://x');
      const page = PAGES[url.pathname];
      const job = JOBS.find((j) => url.pathname === `/frame/${j.file}`);
      const types = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
      if (page || job) {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(page ? page() : job.html);
      }
      if (url.pathname.startsWith('/repo/')) {
        const file = path.join(ROOT, path.normalize(url.pathname.slice(6)));
        if (file.startsWith(ROOT) && fs.existsSync(file)) {
          res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
          return res.end(fs.readFileSync(file));
        }
      }
      res.writeHead(404);
      res.end();
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });

if (require.main === module) {
  (async () => {
    if (!process.argv.includes('--write')) {
      for (const j of JOBS) console.log(`would write store-assets/${j.file} (${j.w}×${j.h})`);
      console.log('Dry run. Add --write to render them.');
      return;
    }
    fs.mkdirSync(OUT, { recursive: true });
    const server = await serve();
    const { port } = server.address();
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pool-filter-assets-'));
    try {
      for (const j of JOBS) {
        await run(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`, '--force-device-scale-factor=1', '--force-dark-mode', '--blink-settings=preferredColorScheme=0', '--virtual-time-budget=4000', `--window-size=${j.w},${j.h}`, `--screenshot=${path.join(OUT, j.file)}`, `http://127.0.0.1:${port}/frame/${j.file}`]);
        console.log(`wrote store-assets/${j.file} (${j.w}×${j.h})`);
      }
    } finally {
      server.close();
    }
  })();
}
