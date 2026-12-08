#!/usr/bin/env node
// Builds docs/viewer/index.html — a single self-contained HTML viewer for README, docs/*.md, openapi.yaml and issues/*.md.
// Usage: node scripts/build-viewer.mjs     (no dependencies, Node 18+)
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
import { loadIssues, renderIssueBody } from './lib/issues.mjs';
const issueFiles = readdirSync(join(ROOT, 'issues')).filter((f) => /^\d{2}-.+\.md$/.test(f)).sort();
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

// ------------------------------------------------------------------ sources
const docFiles = readdirSync(join(ROOT, 'docs')).filter((f) => /^\d{2}-.+\.md$/.test(f)).sort();

/** @type {{id:string,title:string,group:string,md:string,kind:'md'|'yaml'|'issue',meta?:Record<string,unknown>}[]} */
const sections = [];
sections.push({ id: 'readme', title: 'README', group: 'Start here', md: read('README.md'), kind: 'md' });
for (const f of docFiles) {
  const md = read(`docs/${f}`);
  const title = (md.match(/^# (.+)$/m) ?? [, f])[1];
  sections.push({ id: f.replace(/\.md$/, ''), title, group: 'Design documents', md, kind: 'md' });
}
sections.push({ id: 'openapi', title: 'openapi.yaml', group: 'Design documents', md: read('docs/openapi.yaml'), kind: 'yaml' });
sections.push({ id: 'issues-index', title: 'Issues index', group: 'Issues', md: read('issues/README.md'), kind: 'md' });
const allIssues = loadIssues();
for (const issue of allIssues) {
  const meta = { ...issue.meta, depends_on: (issue.meta.depends_on ?? []).map((d) => '#' + d).join(', ') || '–', stories: (issue.meta.stories ?? []).join(', ') || '–', labels: (issue.meta.labels ?? []).join(', ') };
  const id = String(issue.meta.id).padStart(2, '0');
  sections.push({ id: `issue-${id}`, title: `#${id} ${issue.meta.title}`, group: 'Issues', md: renderIssueBody(issue, allIssues), kind: 'issue', meta, rawTitle: issue.meta.title });
}

// ------------------------------------------------------------------ markdown
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');

const knownIds = new Set(sections.map((s) => s.id));
const headingIds = new Set();
const brokenLinks = [];

function resolveHref(href, curId) {
  if (/^https?:\/\//.test(href) || href.startsWith('mailto:')) return { href, external: true };
  if (href.startsWith('#')) return { href: `#${curId}--${href.slice(1)}`, check: `${curId}--${href.slice(1)}` };
  const [pathRaw, anchor] = href.split('#');
  const path = pathRaw.replace(/^(\.\/|\.\.\/)+/, '').replace(/^(docs|issues)\//, (m0) => (m0 === 'issues/' ? 'issues/' : ''));
  const file = path.split('/').pop() ?? '';
  let target = null;
  if (file === 'README.md' && path.startsWith('issues/')) target = 'issues-index';
  else if (file === 'README.md') target = curId.startsWith('issue') ? 'issues-index' : 'readme';
  else if (/^\d{2}-.+\.md$/.test(file) && issueFiles.includes(file)) target = `issue-${file.slice(0, 2)}`;
  else if (/^\d{2}-.+\.md$/.test(file) && docFiles.includes(file)) target = file.replace(/\.md$/, '');
  else if (file === 'openapi.yaml') target = 'openapi';
  else if (path === 'issues/' || path === 'issues' || path === '') target = path === '' && !anchor ? null : 'issues-index';
  if (!target && /prototype\/index\.html$/.test(path)) return { href: '../prototype/index.html', external: true };
  if (!target) return { href: null };
  if (anchor) return { href: `#${target}--${anchor}`, check: `${target}--${anchor}` };
  return { href: `#${target}`, check: target };
}

function inline(text, curId) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(`<code>${esc(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const r = resolveHref(href.replace(/&amp;/g, '&'), curId);
    if (r.href === null) return `<span class="deadlink" title="${esc(href)}">${label}</span>`;
    if (r.check) brokenLinks.push({ from: curId, to: r.check, href });
    return r.external ? `<a href="${r.href}" target="_blank" rel="noopener">${label}</a>` : `<a href="${r.href}">${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)]);
  return s;
}

const splitRow = (line) => {
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells = [];
  let cur = '';
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\' && t[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (t[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += t[i];
  }
  cells.push(cur.trim());
  return cells;
};
const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.includes('-');

const listMarker = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

function renderList(lines, start, curId) {
  // returns [html, nextIndex]
  const first = lines[start].match(listMarker);
  const baseIndent = first[1].length;
  const ordered = /\d+\./.test(first[2]);
  let html = ordered ? '<ol>' : '<ul>';
  let i = start;
  while (i < lines.length) {
    const m = lines[i].match(listMarker);
    if (!m || m[1].length < baseIndent) break;
    if (m[1].length > baseIndent) break; // handled as nested below
    let text = m[3];
    let task = '';
    const t = text.match(/^\[( |x|X)\]\s+(.*)$/);
    if (t) {
      task = `<input type="checkbox" disabled ${t[1] === ' ' ? '' : 'checked'}> `;
      text = t[2];
    }
    i++;
    let extra = '';
    // continuation lines (indented, not list markers) and nested lists
    while (i < lines.length) {
      const nm = lines[i].match(listMarker);
      if (nm && nm[1].length > baseIndent) {
        const [sub, next] = renderList(lines, i, curId);
        extra += sub;
        i = next;
      } else if (lines[i].trim() !== '' && !nm && /^\s{2,}\S/.test(lines[i]) && !/^\s*```/.test(lines[i])) {
        text += ' ' + lines[i].trim();
        i++;
      } else break;
    }
    html += `<li${task ? ' class="task"' : ''}>${task}${inline(text, curId)}${extra}</li>`;
  }
  html += ordered ? '</ol>' : '</ul>';
  return [html, i];
}

const erSvg = buildErSvg();

function renderMd(md, curId, headings) {
  const lines = md.replace(/\r/g, '').split('\n');
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '' || /^\s*<!--.*-->\s*$/.test(line)) {
      i++;
      continue;
    }
    // fenced code
    const fence = line.match(/^(\s*)```(\w*)\s*$/);
    if (fence) {
      const lang = fence[2];
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const code = buf.join('\n');
      if (lang === 'mermaid' && curId === '03-database-design') {
        html += `<figure class="er">${erSvg}<figcaption>Entity-relationship diagram (hand-drawn SVG, works offline).</figcaption></figure>`;
        html += `<details><summary>Mermaid source (paste into mermaid.live or a GitHub .md file to render)</summary><pre><code>${esc(code)}</code></pre></details>`;
      } else {
        html += `<pre${lang ? ` data-lang="${lang}"` : ''}><code>${esc(code)}</code></pre>`;
      }
      continue;
    }
    // heading
    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) {
      const level = h[1].length;
      const slug = slugify(h[2]);
      const id = `${curId}--${slug}`;
      headingIds.add(id);
      if (level >= 2 && level <= 3) headings.push({ level, id, text: h[2].replace(/`/g, '') });
      html += `<h${level} id="${id}">${inline(h[2], curId)}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${level}>`;
      i++;
      continue;
    }
    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
      html += '<hr>';
      i++;
      continue;
    }
    // blockquote
    if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      html += `<blockquote>${renderMd(buf.join('\n'), curId, [])}</blockquote>`;
      continue;
    }
    // table
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') rows.push(splitRow(lines[i++]));
      html += '<div class="table-wrap"><table><thead><tr>' + head.map((c) => `<th>${inline(c, curId)}</th>`).join('') + '</tr></thead><tbody>';
      for (const r of rows) html += '<tr>' + r.map((c) => `<td>${inline(c, curId)}</td>`).join('') + '</tr>';
      html += '</tbody></table></div>';
      continue;
    }
    // list
    if (listMarker.test(line)) {
      const [l, next] = renderList(lines, i, curId);
      html += l;
      i = next;
      continue;
    }
    // paragraph
    const buf = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s|\s*```|\s*>|\s*(---|\*\*\*)\s*$)/.test(lines[i]) &&
      !listMarker.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))
    ) {
      buf.push(lines[i++]);
    }
    html += `<p>${inline(buf.join(' '), curId)}</p>`;
  }
  return html;
}

// ------------------------------------------------------------------ ER diagram
function buildErSvg() {
  const W = 270;
  const ROW = 20;
  const HEAD = 30;
  const entities = {
    USERS: { x: 20, y: 20, fields: [['id', 'uuid', 'PK'], ['email', 'varchar', 'UK'], ['password_hash', 'varchar', ''], ['full_name', 'varchar', ''], ['is_active', 'boolean', ''], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', '']] },
    ORGANIZATION_MEMBERS: { x: 350, y: 20, fields: [['id', 'uuid', 'PK'], ['organization_id', 'uuid', 'FK'], ['user_id', 'uuid', 'FK'], ['role', 'ADMIN|MEMBER', ''], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', ''], ['UNIQUE(organization_id, user_id)', '', '']] },
    ORGANIZATIONS: { x: 680, y: 20, fields: [['id', 'uuid', 'PK'], ['name', 'varchar', ''], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', '']] },
    COMMENTS: { x: 20, y: 290, fields: [['id', 'uuid', 'PK'], ['task_id', 'uuid', 'FK'], ['author_id', 'uuid', 'FK'], ['body', 'text', ''], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', '']] },
    TASKS: { x: 350, y: 290, fields: [['id', 'uuid', 'PK'], ['project_id', 'uuid', 'FK'], ['title', 'varchar', ''], ['description', 'text', ''], ['status', 'enum', ''], ['priority', 'enum', ''], ['due_date', 'date', ''], ['assignee_id', 'uuid', 'FK?'], ['created_by_id', 'uuid', 'FK'], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', '']] },
    PROJECTS: { x: 680, y: 290, fields: [['id', 'uuid', 'PK'], ['organization_id', 'uuid', 'FK'], ['name', 'varchar', ''], ['description', 'varchar', ''], ['status', 'ACTIVE|ARCHIVED', ''], ['created_by_id', 'uuid', 'FK'], ['created_at', 'timestamptz', ''], ['updated_at', 'timestamptz', ''], ['UNIQUE(organization_id, name)', '', '']] },
  };
  const h = (e) => HEAD + e.fields.length * ROW + 8;
  let out = '';
  for (const [name, e] of Object.entries(entities)) {
    out += `<g><rect class="ent" x="${e.x}" y="${e.y}" width="${W}" height="${h(e)}" rx="8"/><rect class="entHead" x="${e.x}" y="${e.y}" width="${W}" height="${HEAD}" rx="8"/><rect class="entHeadFill" x="${e.x}" y="${e.y + 16}" width="${W}" height="${HEAD - 16}"/><text class="entName" x="${e.x + 12}" y="${e.y + 20}">${name.toLowerCase()}</text>`;
    e.fields.forEach(([f, t, flag], idx) => {
      const y = e.y + HEAD + 18 + idx * ROW;
      out += `<text class="fld${flag === 'PK' ? ' pk' : ''}" x="${e.x + 12}" y="${y}">${esc(f)}</text>`;
      if (t) out += `<text class="typ" x="${e.x + 150}" y="${y}">${esc(t)}</text>`;
      if (flag) out += `<text class="flag" x="${e.x + W - 10}" y="${y}" text-anchor="end">${flag}</text>`;
    });
    out += '</g>';
  }
  const line = (d) => `<path class="rel" d="${d}"/>`;
  const lab = (x, y, t, a = 'middle') => `<text class="card" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
  const note = (x, y, t) => `<text class="note" x="${x}" y="${y}">${t}</text>`;
  let rel = '';
  rel += line('M290 60 H350') + lab(298, 52, '1') + lab(342, 52, 'N');
  rel += line('M620 60 H680') + lab(672, 52, '1') + lab(628, 52, 'N');
  rel += line('M815 134 V290') + lab(823, 150, '1', 'start') + lab(823, 282, 'N', 'start');
  rel += line('M680 330 H620') + lab(672, 322, '1') + lab(628, 322, 'N');
  rel += line('M350 330 H290') + lab(342, 322, '1') + lab(298, 322, 'N');
  rel += line('M60 192 V290') + lab(52, 208, '1', 'end') + lab(52, 282, 'N', 'end') + note(66, 244, 'author_id');
  rel += line('M200 192 V252 H420 V290') + lab(192, 208, '1', 'end') + lab(428, 282, 'N', 'start') + note(208, 246, 'assignee_id (0..1) / created_by_id');
  rel += line('M140 192 V272 H760 V290') + lab(132, 208, '1', 'end') + lab(768, 282, 'N', 'start') + note(446, 268, 'created_by_id (projects)');
  rel += note(398, 80, 'role lives here');
  rel += note(700, 160, 'owns');
  const height = 290 + h(entities.TASKS) + 20;
  return `<svg viewBox="0 0 980 ${height}" role="img" aria-label="Entity relationship diagram of TeamDesk" xmlns="http://www.w3.org/2000/svg"><title>TeamDesk ER diagram</title>${rel}${out}</svg>`;
}

// ------------------------------------------------------------------ build
const bodies = [];
const tocs = new Map();
for (const s of sections) {
  const headings = [];
  let inner;
  if (s.kind === 'yaml') {
    inner = `<h1 id="${s.id}--top">openapi.yaml</h1><p>Machine-readable twin of the <a href="#04-api-contract">API contract</a>. Paste it into <a href="https://editor.swagger.io" target="_blank" rel="noopener">editor.swagger.io</a> to explore it interactively.</p><pre data-lang="yaml"><code>${esc(s.md)}</code></pre>`;
  } else if (s.kind === 'issue') {
    const m = s.meta;
    const chips = [`Day ${m.day}`, `Owner: ${m.assignee}`, `Reviewer: ${m.reviewer}`, `${m.hours} h`, m.priority];
    inner =
      `<h1 id="${s.id}--top">${esc(s.title)}</h1><div class="chips">${chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` +
      `<p class="metaline"><strong>Labels:</strong> ${esc(String(m.labels ?? ''))} · <strong>Milestone:</strong> ${esc(String(m.milestone ?? ''))} · <strong>Depends on:</strong> ${esc(String(m.depends_on ?? ''))} · <strong>Stories:</strong> ${esc(String(m.stories ?? ''))} · <strong>Branch:</strong> <code>${esc(String(m.branch ?? ''))}</code></p>` +
      renderMd(s.md, s.id, headings);
  } else {
    inner = renderMd(s.md, s.id, headings);
  }
  const toc = headings.filter((h) => h.level === 2);
  const tocHtml = toc.length > 3 ? `<details class="toc"><summary>On this page</summary><ul>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ul></details>` : '';
  tocs.set(s.id, tocHtml);
  bodies.push(`<section class="doc" id="${s.id}" data-title="${esc(s.title)}"><article>${inner.replace(/(<\/h1>)/, `$1${tocHtml}`)}</article></section>`);
}

// link validation
const unresolved = brokenLinks.filter((l) => !knownIds.has(l.to) && !headingIds.has(l.to) && !l.to.endsWith('--top'));
if (unresolved.length) {
  console.warn(`⚠ ${unresolved.length} internal link(s) do not resolve:`);
  for (const l of unresolved.slice(0, 40)) console.warn(`  ${l.from}: ${l.href}`);
}

const groups = [...new Set(sections.map((s) => s.group))];
const nav = groups
  .map((g) => {
    const items = sections.filter((s) => s.group === g);
    const issueGroup = g === 'Issues';
    const links = items
      .map((s) => `<a href="#${s.id}" data-doc="${s.id}"${s.id.startsWith('issue-') ? ' class="sub"' : ''}>${esc(s.id.startsWith('issue-') ? s.title : s.title.replace(/^\d+\s*[–-]\s*/, ''))}</a>`)
      .join('');
    return issueGroup
      ? `<details class="navgroup"><summary>${g}</summary>${links}</details>`
      : `<div class="navgroup"><div class="navtitle">${g}</div>${links}</div>`;
  })
  .join('');

const css = `
:root{--bg:#fff;--fg:#1f2430;--muted:#5b6475;--card:#f6f7f9;--line:#d8dde6;--accent:#2563eb;--accent-fg:#fff;--code:#f0f2f6;--head:#eef1f6;--ok:#15803d;--warn:#b45309;--side:#f9fafb}
@media (prefers-color-scheme:dark){:root{--bg:#0f1218;--fg:#e6e9ef;--muted:#9aa4b5;--card:#171b24;--line:#2b3140;--accent:#7aa2ff;--accent-fg:#0b0f17;--code:#1b2030;--head:#1d2331;--ok:#4ade80;--warn:#fbbf24;--side:#12161e}}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,"Helvetica Neue",Arial,sans-serif;overflow-x:hidden}
a{color:var(--accent)}
.layout{display:flex;min-height:100vh}
aside{width:290px;flex:none;background:var(--side);border-right:1px solid var(--line);position:sticky;top:0;height:100vh;overflow-y:auto;padding:16px 12px 40px}
aside .brand{font-weight:700;font-size:18px;margin:4px 8px 12px}
aside .brand small{display:block;font-weight:400;color:var(--muted);font-size:12px}
.navtitle,.navgroup>summary{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:16px 8px 4px;cursor:default}
.navgroup>summary{cursor:pointer}
aside a{display:block;padding:5px 8px;border-radius:6px;color:var(--fg);text-decoration:none;font-size:14px;line-height:1.35}
aside a.sub{font-size:13px;color:var(--muted)}
aside a:hover{background:var(--head)}
aside a.active{background:var(--accent);color:var(--accent-fg)}
main{flex:1;min-width:0;padding:32px clamp(16px,4vw,56px) 80px}
.doc{display:none;max-width:980px;margin:0 auto}
.doc.active{display:block}
.topbar{display:none}
h1,h2,h3,h4,h5{line-height:1.25;margin:1.6em 0 .5em}
h1{font-size:2rem;margin-top:0;overflow-wrap:anywhere}
h2{font-size:1.45rem;border-bottom:1px solid var(--line);padding-bottom:.25em}
h3{font-size:1.15rem}
h4{font-size:1.02rem}
.anchor{opacity:0;margin-left:.4em;text-decoration:none;font-weight:400}
h1:hover .anchor,h2:hover .anchor,h3:hover .anchor,h4:hover .anchor{opacity:.6}
p,li{overflow-wrap:anywhere}
code{background:var(--code);padding:.1em .35em;border-radius:4px;font:0.88em ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;overflow-wrap:anywhere}
pre{background:var(--code);border:1px solid var(--line);border-radius:8px;padding:12px 14px;overflow-x:auto;max-width:100%;line-height:1.45}
pre code{background:none;padding:0;overflow-wrap:normal;font-size:.84rem;white-space:pre}
blockquote{margin:1em 0;padding:.2em 1em;border-left:4px solid var(--accent);background:var(--card);border-radius:0 8px 8px 0;color:var(--fg)}
blockquote p{margin:.5em 0}
.table-wrap{overflow-x:auto;max-width:100%;margin:1em 0;border:1px solid var(--line);border-radius:8px}
table{border-collapse:collapse;width:100%;font-size:.92rem}
th,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{background:var(--head);white-space:nowrap}
tr:last-child td{border-bottom:0}
td code{white-space:normal}
li.task{list-style:none;margin-left:-1.2em}
li.task input{margin-right:.5em}
hr{border:0;border-top:1px solid var(--line);margin:2em 0}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:.4em 0}
.chip{background:var(--head);border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:.8rem}
.metaline{color:var(--muted);font-size:.9rem}
.deadlink{border-bottom:1px dotted var(--muted)}
details.toc{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:6px 12px;margin:1em 0}
details.toc ul{columns:2;column-gap:24px;margin:.4em 0;padding-left:1.1em}
details.toc summary,details>summary{cursor:pointer}
figure.er{margin:1em 0;border:1px solid var(--line);border-radius:10px;background:var(--card);padding:10px;overflow-x:auto}
figure.er svg{min-width:720px;width:100%;height:auto}
figcaption{color:var(--muted);font-size:.85rem;margin-top:6px}
svg .ent{fill:var(--bg);stroke:var(--line);stroke-width:1.5}
svg .entHead,svg .entHeadFill{fill:var(--accent)}
svg .entName{fill:var(--accent-fg);font:700 13px ui-monospace,Menlo,Consolas,monospace}
svg .fld{fill:var(--fg);font:12px ui-monospace,Menlo,Consolas,monospace}
svg .fld.pk{font-weight:700}
svg .typ{fill:var(--muted);font:11px ui-monospace,Menlo,Consolas,monospace}
svg .flag{fill:var(--accent);font:700 10px ui-monospace,Menlo,Consolas,monospace}
svg .rel{fill:none;stroke:var(--muted);stroke-width:1.6}
svg .card{fill:var(--fg);font:700 12px sans-serif}
svg .note{fill:var(--muted);font:italic 11px sans-serif}
.menu{display:none}
@media (max-width:900px){
  aside{position:fixed;left:0;top:0;z-index:20;transform:translateX(-105%);transition:transform .2s;width:min(86vw,320px);box-shadow:0 0 30px rgba(0,0,0,.3)}
  body.nav-open aside{transform:none}
  .topbar{display:flex;align-items:center;gap:10px;position:sticky;top:0;z-index:10;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 14px}
  .menu{display:inline-block;background:var(--accent);color:var(--accent-fg);border:0;border-radius:6px;padding:6px 12px;font-size:15px}
  main{padding:16px 14px 60px}
  h1{font-size:1.6rem}
  details.toc ul{columns:1}
}
@media print{aside,.topbar{display:none}.doc{display:block!important;page-break-after:always}}
`;

const js = `
(function(){
  var docs=[].slice.call(document.querySelectorAll('section.doc'));
  var links=[].slice.call(document.querySelectorAll('aside a[data-doc]'));
  var topTitle=document.getElementById('topTitle');
  function show(){
    var h=decodeURIComponent(location.hash.slice(1))||'readme';
    var target=document.getElementById(h);
    var sec=target?(target.classList.contains('doc')?target:target.closest('section.doc')):document.getElementById('readme');
    if(!sec) sec=document.getElementById('readme');
    docs.forEach(function(d){d.classList.toggle('active',d===sec)});
    links.forEach(function(a){a.classList.toggle('active',a.getAttribute('data-doc')===sec.id)});
    var act=document.querySelector('aside a.active');
    if(act){var det=act.closest('details'); if(det) det.open=true;}
    if(topTitle) topTitle.textContent=sec.getAttribute('data-title');
    document.title=sec.getAttribute('data-title')+' – TeamDesk docs';
    document.body.classList.remove('nav-open');
    if(target && target!==sec){target.scrollIntoView();} else {window.scrollTo(0,0);}
  }
  window.addEventListener('hashchange',show);
  document.getElementById('menu').addEventListener('click',function(){document.body.classList.toggle('nav-open')});
  show();
})();
`;

const generated = new Date().toISOString().slice(0, 10);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>TeamDesk – Intern Training Docs</title>
<style>${css}</style>
</head>
<body>
<div class="topbar"><button class="menu" id="menu" aria-label="Toggle navigation">☰ Menu</button><strong id="topTitle">TeamDesk</strong></div>
<div class="layout">
<aside aria-label="Documentation navigation">
<div class="brand">TeamDesk<small>Intern training docs · generated ${generated}</small></div>
${nav}
</aside>
<main>
${bodies.join('\n')}
</main>
</div>
<script>${js}</script>
</body>
</html>
`;

mkdirSync(join(ROOT, 'docs/viewer'), { recursive: true });
writeFileSync(join(ROOT, 'docs/viewer/index.html'), html);
console.log(`✔ docs/viewer/index.html written (${sections.length} sections, ${(html.length / 1024).toFixed(0)} KB)`);
if (unresolved.length) process.exitCode = 0;
