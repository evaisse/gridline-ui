#!/usr/bin/env node
/**
 * Visual lint: renders every Storybook story in a real browser and checks the Gridline drawing rules.
 *
 *   double-rule   (pixels) two 1px lines side by side, i.e. a 2px rule made of two borders that touch.
 *                 Found on the screenshot, in light and dark, so it catches what CSS alone cannot see.
 *   thick-border  (DOM)    a border wider than 1px.
 *   off-scale     (DOM)    a padding or gap that is not on the 4px scale (0, 4, 8, 12, 16, 24, 40, 64).
 *   misaligned    (DOM)    the header, body, toolbar and footer of one block start text at different x.
 *
 * Existing findings are recorded in scripts/visual-lint.baseline.json. The run fails only when a story gets
 * a finding that the baseline does not hold (a ratchet): fix old ones at your pace, never add new ones.
 *
 *   npm run build && npm run test:visual                  check storybook-static/
 *   node scripts/visual-lint.mjs --filter=card            only stories whose id contains "card"
 *   node scripts/visual-lint.mjs --update-baseline        accept the current findings
 *
 * The report (report.md, report.json and annotated screenshots) goes to visual-report/.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return fallback;
  return hit.includes('=') ? hit.slice(hit.indexOf('=') + 1) : true;
};

const STATIC_DIR = resolve(root, arg('dir', 'storybook-static'));
const REPORT_DIR = resolve(root, arg('out', 'visual-report'));
const BASELINE = join(root, 'scripts/visual-lint.baseline.json');
const FILTER = arg('filter', '');
const THEMES = String(arg('themes', 'light,dark')).split(',');
const WORKERS = Number(arg('workers', 6));
const UPDATE = Boolean(arg('update-baseline', false));

/** Pixel thresholds, tuned on the tokens: a 14 % rule differs from paper by ≥ 24 on some channel, surface-1 by < 10. */
const LINE_DELTA = 14; // a pixel belongs to a line if it differs this much from the ground on both sides
const MIN_RUN = 20; // shortest double rule reported, in px; shorter runs are glyphs or icons

// Freeze the page and hide what is not a CSS rule: glyphs, SVG (icons, charts), media and motion.
const NEUTRALISE = `
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
  * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
  svg, canvas, img, video, iframe { visibility: hidden !important; }
  ::placeholder { color: transparent !important; }
`;

// ---------------------------------------------------------------------------------------------------- serve

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };

function serve(dir) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = join(dir, path.endsWith('/') ? `${path}index.html` : path);
    if (!file.startsWith(dir)) return res.writeHead(403).end();
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

// ---------------------------------------------------------------------------------------------------- pixels

/** Finds runs of two adjacent ink lines, each standing out from the pixel line beside it. `paper` is [r, g, b]. */
function findDoubleRules(png, paper) {
  const { width: W, height: H, data } = png;
  const at = (x, y) => (y * W + x) * 4;
  const delta = (i, j) => Math.max(Math.abs(data[i] - data[j]), Math.abs(data[i + 1] - data[j + 1]), Math.abs(data[i + 2] - data[j + 2]));
  // b and c are the two candidate lines, a and d their outer neighbours. Both must be ink, not paper (a strip
  // of paper is a gap, such as the space between a focus ring and its swatch), and each must stand out from its
  // outer neighbour (otherwise it is the edge of a fill). The grounds on either side may differ.
  const ink = (i) => Math.max(Math.abs(data[i] - paper[0]), Math.abs(data[i + 1] - paper[1]), Math.abs(data[i + 2] - paper[2])) >= LINE_DELTA;
  const isDouble = (a, b, c, d) => ink(b) && ink(c) && delta(b, a) >= LINE_DELTA && delta(c, d) >= LINE_DELTA;
  const found = [];

  for (let y = 1; y < H - 2; y++) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const hit = x < W && isDouble(at(x, y - 1), at(x, y), at(x, y + 1), at(x, y + 2));
      if (hit && start < 0) start = x;
      if (!hit && start >= 0) {
        if (x - start >= MIN_RUN) found.push({ dir: 'horizontal', x: start, y, length: x - start });
        start = -1;
      }
    }
  }
  for (let x = 1; x < W - 2; x++) {
    let start = -1;
    for (let y = 0; y <= H; y++) {
      const hit = y < H && isDouble(at(x - 1, y), at(x, y), at(x + 1, y), at(x + 2, y));
      if (hit && start < 0) start = y;
      if (!hit && start >= 0) {
        if (y - start >= MIN_RUN) found.push({ dir: 'vertical', x, y: start, length: y - start });
        start = -1;
      }
    }
  }
  return found;
}

function annotate(png, segments) {
  for (const s of segments) {
    for (let k = 0; k < s.length; k++) {
      for (const w of [-4, -3, 4, 5]) { // bracket the two lines, leave them visible
        const x = s.dir === 'horizontal' ? s.x + k : s.x + w;
        const y = s.dir === 'horizontal' ? s.y + w : s.y + k;
        if (x < 0 || y < 0 || x >= png.width || y >= png.height) continue;
        const i = (y * png.width + x) * 4;
        png.data[i] = 255; png.data[i + 1] = 0; png.data[i + 2] = 0; png.data[i + 3] = 255;
      }
    }
  }
  return PNG.sync.write(png);
}

// ---------------------------------------------------------------------------------------------------- DOM

/** Runs in the page. Names the elements that draw each pixel line of a double rule. */
function culprits(segments) {
  const name = (el) => {
    const gl = [...el.classList].filter((c) => c.startsWith('gl-'));
    const pick = gl.find((c) => !c.includes('--')) ?? gl[0];
    return pick ? `.${pick}` : el.tagName.toLowerCase();
  };
  // The element whose own edge sits on this pixel line, else the topmost element there.
  const owner = (x, y, dir) => {
    const stack = document.elementsFromPoint(x, y).filter((el) => el.closest('#storybook-root'));
    const edge = stack.find((el) => {
      const r = el.getBoundingClientRect();
      return dir === 'horizontal'
        ? Math.abs(r.top - y) < 1 || Math.abs(r.bottom - 1 - y) < 1
        : Math.abs(r.left - x) < 1 || Math.abs(r.right - 1 - x) < 1;
    });
    return edge ?? stack[0];
  };
  return segments.map((s) => {
    const midX = s.dir === 'horizontal' ? s.x + s.length / 2 : s.x;
    const midY = s.dir === 'horizontal' ? s.y : s.y + s.length / 2;
    const pairs = s.dir === 'horizontal' ? [[midX, midY], [midX, midY + 1]] : [[midX, midY], [midX + 1, midY]];
    const names = pairs.map(([x, y]) => {
      const el = owner(x, y, s.dir);
      return el ? name(el) : '?';
    });
    return names.join(' + ');
  });
}

/** Runs in the page. Border widths, spacing scale and block alignment. */
function domChecks() {
  const SCALE = new Set([0, 4, 8, 12, 16, 24, 40, 64]);
  const PARTS = /__(header|content|body|footer|toolbar|legend|panel|label)$/;
  const rootEl = document.querySelector('#storybook-root');
  if (!rootEl) return [];
  const findings = [];
  const name = (el) => {
    const gl = [...el.classList].filter((c) => c.startsWith('gl-'));
    return gl.length ? `.${gl.find((c) => !c.includes('--')) ?? gl[0]}` : null;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  for (const el of rootEl.querySelectorAll('*')) {
    if (el instanceof SVGElement || !visible(el)) continue;
    const who = name(el);
    if (!who) continue; // story scaffolding, not the library
    const cs = getComputedStyle(el);

    for (const side of ['top', 'right', 'bottom', 'left']) {
      const w = parseFloat(cs[`border-${side}-width`]);
      if (w > 1 && cs[`border-${side}-style`] !== 'none' && cs[`border-${side}-color`] !== 'rgba(0, 0, 0, 0)') {
        findings.push({ check: 'thick-border', key: `${who} border-${side} ${w}px` });
      }
    }
    const spacing = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'].map((p) => [p, cs[p]]);
    if (/flex|grid/.test(cs.display)) {
      const [row, col] = [cs.rowGap, cs.columnGap];
      if (row === col) spacing.push(['gap', row]);
      else spacing.push(['row-gap', row], ['column-gap', col]);
    }
    for (const [prop, raw] of spacing) {
      if (raw === 'normal') continue;
      const v = Math.round(parseFloat(raw) * 10) / 10;
      if (SCALE.has(v) || (v === 1 && prop.includes('gap'))) continue; // a 1px gap is Grid's shared-border technique
      findings.push({ check: 'off-scale', key: `${who} ${prop} ${v}px` });
    }

    // A block's parts must start their text at the same x (shared inline padding).
    const block = [...el.classList].find((c) => c.startsWith('gl-') && !c.includes('__') && !c.includes('--'));
    if (block) {
      const parts = [...el.children].filter((c) => [...c.classList].some((k) => k.startsWith(`${block}__`) && PARTS.test(k)) && visible(c));
      if (parts.length > 1) {
        // Measure where the content of each part starts: the leftmost child box or text. A child that fills
        // the part edge to edge (a full-bleed block, rule 9) is looked into rather than counted.
        const contentLeft = (node) => {
          const box = node.getBoundingClientRect();
          let left = Infinity;
          for (const child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
              if (!child.textContent.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(child);
              for (const r of range.getClientRects()) if (r.width > 0) left = Math.min(left, r.left);
            } else if (child.nodeType === Node.ELEMENT_NODE && visible(child)) {
              const r = child.getBoundingClientRect();
              const fullBleed = Math.abs(r.left - box.left) < 1 && Math.abs(r.right - box.right) < 1;
              left = Math.min(left, fullBleed ? contentLeft(child) : r.left);
            }
          }
          return left;
        };
        const starts = parts
          .map((p) => ({ part: [...p.classList].find((k) => k.startsWith(`${block}__`)), x: Math.round(contentLeft(p)) }))
          .filter((s) => Number.isFinite(s.x));
        const xs = new Set(starts.map((s) => s.x));
        const spread = Math.max(...xs) - Math.min(...xs);
        // 2–24px is a padding mismatch; a wider spread is a layout choice (a logo, a centred title).
        if (spread > 1 && spread <= 24) {
          const left = Math.min(...starts.map((s) => s.x));
          findings.push({ check: 'misaligned', key: `.${block} ${starts.map((s) => `${s.part.split('__')[1]}+${s.x - left}`).join(' ')}` });
        }
      }
    }
  }
  return findings;
}

// ---------------------------------------------------------------------------------------------------- run

async function checkStory(page, base, story, theme) {
  const url = `${base}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&globals=theme:${theme}`;
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const r = document.querySelector('#storybook-root');
    return r && r.childElementCount > 0;
  }, null, { timeout: 15000 }).catch(() => {});
  await page.addStyleTag({ content: NEUTRALISE });
  await page.evaluate(() => document.fonts.ready);
  // Grow the viewport to the whole page so elementsFromPoint can name what is drawn anywhere on the shot.
  const height = await page.evaluate(() => Math.min(document.documentElement.scrollHeight, 6000));
  if (height > 800) await page.setViewportSize({ width: 1280, height });
  await page.waitForTimeout(150);

  const buffer = await page.screenshot({ animations: 'disabled' });
  const png = PNG.sync.read(buffer);
  const paper = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;background:var(--gl-paper)';
    document.body.append(probe);
    const rgb = getComputedStyle(probe).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
    probe.remove();
    return rgb;
  });
  const segments = findDoubleRules(png, paper);
  const names = segments.length ? await page.evaluate(culprits, segments) : [];
  const findings = segments.map((s, i) => ({ check: 'double-rule', key: `${s.dir} ${names[i]}`, at: s }));
  if (theme === THEMES[0]) findings.push(...(await page.evaluate(domChecks)));
  const image = segments.length ? annotate(png, segments) : null;
  return { findings, image };
}

async function main() {
  if (!existsSync(join(STATIC_DIR, 'index.json'))) {
    console.error(`No Storybook build in ${STATIC_DIR}. Run \`npm run build\` first.`);
    process.exit(2);
  }
  const index = JSON.parse(await readFile(join(STATIC_DIR, 'index.json'), 'utf8'));
  const stories = Object.values(index.entries)
    .filter((e) => e.type === 'story' && !(e.tags ?? []).includes('planned'))
    .filter((e) => !FILTER || e.id.includes(FILTER));

  const server = await serve(STATIC_DIR);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  await rm(REPORT_DIR, { recursive: true, force: true });
  await mkdir(join(REPORT_DIR, 'shots'), { recursive: true });

  const jobs = stories.flatMap((story) => THEMES.map((theme) => ({ story, theme })));
  const results = [];
  let done = 0;
  async function worker() {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    while (jobs.length) {
      const { story, theme } = jobs.shift();
      try {
        const { findings, image } = await checkStory(page, base, story, theme);
        if (image) await writeFile(join(REPORT_DIR, 'shots', `${story.id}--${theme}.png`), image);
        results.push({ id: story.id, title: `${story.title} / ${story.name}`, theme, findings });
      } catch (error) {
        results.push({ id: story.id, title: `${story.title} / ${story.name}`, theme, error: String(error.message ?? error) });
      }
      if (++done % 50 === 0) process.stdout.write(`  ${done} / ${stories.length * THEMES.length}\n`);
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));
  await browser.close();
  server.close();

  // Count findings per story, theme, check and culprit; compare with the baseline.
  const counts = {};
  const seenIn = {};
  for (const r of results) {
    for (const f of r.findings ?? []) {
      // Double rules depend on the layout of a story: count them per story and theme.
      // DOM findings come from a component's CSS: record each once, whatever the story.
      if (f.check === 'double-rule') {
        // Keyed by direction only: which element elementsFromPoint names can change with sub-pixel layout
        // (it differed between this machine and CI), so the culprits go to the report, not the key.
        const key = `${r.id} | ${r.theme} | ${f.check} | ${f.at.dir}`;
        counts[key] = (counts[key] ?? 0) + 1;
        (seenIn[key] ??= new Set()).add(f.key.slice(f.at.dir.length + 1));
      } else {
        counts[`* | * | ${f.check} | ${f.key}`] = 1;
        (seenIn[`* | * | ${f.check} | ${f.key}`] ??= new Set()).add(r.id);
      }
    }
  }
  const sorted = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
  // With --filter, only the double rules of the filtered stories are in scope; DOM findings are global.
  const scoped = (key) => !FILTER || key.split(' | ')[0].includes(FILTER);
  const baseline = existsSync(BASELINE) ? JSON.parse(await readFile(BASELINE, 'utf8')) : {};
  const added = Object.entries(sorted).filter(([k, n]) => n > (baseline[k] ?? 0));
  const ranTheme = (key) => key.startsWith('*') || THEMES.includes(key.split(' | ')[1]);
  const fixed = Object.entries(baseline).filter(([k, n]) => (FILTER ? scoped(k) && !k.startsWith('*') : true) && ranTheme(k) && (sorted[k] ?? 0) < n);
  const errors = results.filter((r) => r.error);

  const byCheck = {};
  for (const [k, n] of Object.entries(sorted)) byCheck[k.split(' | ')[2]] = (byCheck[k.split(' | ')[2]] ?? 0) + n;

  const lines = [
    '# Visual lint', '',
    `${stories.length} stories × ${THEMES.join(', ')} · ${Object.values(sorted).reduce((a, b) => a + b, 0)} findings`, '',
    '| Check | Findings |', '|---|---|', ...Object.entries(byCheck).map(([c, n]) => `| ${c} | ${n} |`), '',
    `## New (${added.length})`, '', ...added.map(([k, n]) => `- ${k} ×${n} (baseline ${baseline[k] ?? 0})${seenIn[k] && !k.startsWith('*') ? ` — ${[...seenIn[k]].join('; ')}` : ''}`), '',
    `## Fixed (${fixed.length})`, '', ...fixed.map(([k, n]) => `- ${k} (baseline ${n}, now ${sorted[k] ?? 0})`), '',
    `## Errors (${errors.length})`, '', ...errors.map((r) => `- ${r.id} ${r.theme}: ${r.error}`), '',
    '## All findings', '', ...Object.entries(sorted).map(([k, n]) => {
      const list = seenIn[k] ? [...seenIn[k]] : [];
      const more = list.length > 3 ? ` +${list.length - 3}` : '';
      return k.startsWith('*') ? `- ${k} (in ${list.slice(0, 3).join(', ')}${more})` : `- ${k} ×${n} (${list.slice(0, 3).join('; ')}${more})`;
    }), '',
    'Annotated screenshots of double rules: `shots/` (each double rule is bracketed in red).',
  ];
  await writeFile(join(REPORT_DIR, 'report.md'), lines.join('\n'));
  await writeFile(join(REPORT_DIR, 'report.json'), JSON.stringify({ counts: sorted, results }, null, 2));

  if (UPDATE) {
    const next = FILTER
      ? { ...Object.fromEntries(Object.entries(baseline).filter(([k]) => !scoped(k) || k.startsWith('*'))), ...sorted }
      : sorted;
    const ordered = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(BASELINE, `${JSON.stringify(ordered, null, 2)}\n`);
    console.log(`Baseline updated: ${Object.keys(ordered).length} entries.`);
    return;
  }

  console.log(`\n${stories.length} stories × ${THEMES.length} themes. Findings by check: ${JSON.stringify(byCheck)}`);
  console.log(`Report: ${join(REPORT_DIR, 'report.md')}`);
  if (fixed.length) console.log(`${fixed.length} baseline entries improved: run with --update-baseline to lock them in.`);
  if (errors.length) console.log(`${errors.length} stories failed to render.`);
  if (added.length) {
    console.error(`\n${added.length} new findings:`);
    for (const [k, n] of added.slice(0, 40)) console.error(`  ${k} ×${n}${seenIn[k] && !k.startsWith('*') ? ` — ${[...seenIn[k]].join('; ')}` : ''}`);
    process.exit(1);
  }
  if (errors.length) process.exit(1);
  console.log('No new findings.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
