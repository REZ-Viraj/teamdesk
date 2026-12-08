// Shared helpers: load issue files, validate them, and render the final GitHub issue body.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ISSUES_DIR = join(ROOT, 'issues');

export const MILESTONES = {
  w1: 'Week 1 – Backend and Architecture',
  w2: 'Week 2 – Frontend and Integration',
};
export const OLD_MILESTONES = { [MILESTONES.w1]: 'Week 1 – Backend', [MILESTONES.w2]: 'Week 2 – Frontend' };

export const PRIORITIES = {
  P0: 'Must finish: the MVP demo path breaks without it',
  P1: 'Should finish: part of the MVP, can slip by a day without breaking the demo',
  P2: 'Optional stretch: only with spare time and mentor permission',
};
export const TYPES = ['frontend', 'backend', 'database', 'architecture', 'testing', 'documentation', 'learning'];
export const OTHER_LABELS = {
  'good-first-issue': 'Gentle starting point',
  blocked: 'Waiting on another issue or a decision',
  'review-required': 'PR is open and needs the other intern’s review',
};
// Extra helper labels kept from the first version of the backlog.
export const UTILITY_LABELS = {
  'api-change': 'Changes the API contract (update docs/04 and openapi.yaml)',
  bug: 'Something does not work as documented',
  'intern-a': 'Owned by Intern A',
  'intern-b': 'Owned by Intern B',
};
export const OBSOLETE_LABELS = ['devops', 'docs', 'optional', 'auth', 'projects', 'tasks', 'comments', 'users', 'dashboard', 'good-first-review'];

export const REQUIRED_KEYS = ['id', 'title', 'day', 'priority', 'type', 'labels', 'milestone', 'assignee', 'reviewer', 'hours', 'depends_on', 'stories', 'branch', 'pr_title'];
export const REQUIRED_SECTIONS = [
  'Description', 'Business context', 'Technical requirements', 'References', 'Implementation hints',
  'Acceptance criteria', 'Expected files / modules', 'Out of scope',
];
export const OWNER_TEXT = {
  A: 'Intern A', B: 'Intern B', 'A+B': 'Intern A and Intern B (pair)', 'Mentor+A': 'Mentor with Intern A', unassigned: 'Unassigned (optional, needs mentor permission)',
};

function parseValue(raw) {
  const v = raw.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner === '' ? [] : inner.split(',').map((s) => parseValue(s));
  }
  if (v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1).replace(/\\"/g, '"');
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

export function loadIssues() {
  const files = readdirSync(ISSUES_DIR).filter((f) => /^\d{2}-.+\.md$/.test(f)).sort();
  const issues = [];
  for (const file of files) {
    const text = readFileSync(join(ISSUES_DIR, file), 'utf8');
    const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`${file}: missing front matter`);
    const meta = {};
    for (const line of m[1].split('\n')) {
      if (!line.trim()) continue;
      const i = line.indexOf(':');
      meta[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
    }
    issues.push({ file, meta, body: m[2].replace(/^\n+/, '').replace(/\s+$/, '') + '\n' });
  }
  return issues.sort((a, b) => a.meta.id - b.meta.id);
}

export const blocksOf = (issues, id) => issues.filter((i) => (i.meta.depends_on ?? []).includes(id)).map((i) => i.meta.id);
export const hoursEach = (m, who) => (m.assignee === 'A+B' ? m.hours : m.assignee === who || (who === 'A' && m.assignee === 'Mentor+A') ? m.hours : 0);
export const ownerLabels = (a) => (a === 'A' || a === 'Mentor+A' ? ['intern-a'] : a === 'B' ? ['intern-b'] : a === 'A+B' ? ['intern-a', 'intern-b'] : []);
export const allLabelsOf = (m) => [...m.labels, ...ownerLabels(m.assignee)];

export function renderIssueBody(issue, issues) {
  const m = issue.meta;
  const byId = new Map(issues.map((i) => [i.meta.id, i]));
  const ref = (id) => `#${id} ${byId.get(id).meta.title}`;
  const deps = m.depends_on ?? [];
  const blocks = blocksOf(issues, m.id);
  const reviewer = m.reviewer;
  const fe = m.type === 'frontend';
  const head = `> **Priority:** ${m.priority} · **Type:** ${m.type} · **Estimate:** ${m.hours} h · **Day:** ${m.day} · **Owner:** ${OWNER_TEXT[m.assignee]} · **Reviewer:** ${reviewer}`;
  const generated = [
    '## Dependencies',
    deps.length ? '**Blocked by** (start only after these are merged into `develop`):\n' + deps.map((d) => `- ${ref(d)}`).join('\n') : '**Blocked by:** nothing, you can start right away.',
    blocks.length ? '\n**Blocks:**\n' + blocks.map((d) => `- ${ref(d)}`).join('\n') : '',
    '',
    '## Estimated effort',
    `${m.hours} hours (focused work, not counting the review of your teammate's PRs). If you pass ${(m.hours * 1.5).toFixed(1)} hours without a working result, stop and ask the mentor.`,
    '',
    '## Assignment',
    `- **Primary owner:** ${OWNER_TEXT[m.assignee]}`,
    `- **Reviewer:** ${reviewer}`,
    '- **Approver:** Mentor (required before merge)',
    '',
    '## Git and pull request',
    `- **Branch:** \`${m.branch}\` (created from the latest \`develop\`)`,
    `- **Expected PR title:** \`${m.pr_title}\``,
    `- **PR target:** \`develop\`. Never commit directly to \`main\` or \`develop\`.`,
    '- **The PR must:**',
    `  - [ ] reference this issue in the description (\`Closes #${m.id}\`)`,
    '  - [ ] include step-by-step **testing instructions** (which account, which URL or request, what you should see)',
    fe ? '  - [ ] include **screenshots** of every new or changed screen (desktop and 375 px, plus loading / empty / error states)' : '  - [ ] include the exact requests a reviewer can run (Swagger or curl) and the expected responses',
    '  - [ ] be reviewed by the other intern (label `review-required` while waiting)',
    '  - [ ] be approved by the mentor before merging (squash merge)',
    '',
  ].filter((l) => l !== undefined).join('\n');
  return `${head}\n\n${issue.body.trimEnd()}\n\n${generated}`;
}

export function validate(issues) {
  const errors = [];
  const warnings = [];
  const err = (f, m) => errors.push(`${f}: ${m}`);
  const warn = (f, m) => warnings.push(`${f}: ${m}`);
  const stories = new Set([...readFileSync(join(ROOT, 'docs/01-requirements.md'), 'utf8').matchAll(/US-[A-Z]+\d+/g)].map((x) => x[0]));
  const ids = new Set(issues.map((i) => i.meta.id));
  const byId = new Map(issues.map((i) => [i.meta.id, i]));
  for (const { file, meta: m, body } of issues) {
    for (const k of REQUIRED_KEYS) if (!(k in m)) err(file, `missing key "${k}"`);
    if (String(m.id).padStart(2, '0') !== file.slice(0, 2)) err(file, 'id does not match filename');
    if (!['P0', 'P1', 'P2'].includes(m.priority)) err(file, `bad priority ${m.priority}`);
    if (!TYPES.includes(m.type)) err(file, `bad type ${m.type}`);
    for (const l of [m.priority, m.type, `day-${m.day}`]) if (!(m.labels ?? []).includes(l)) err(file, `labels must include ${l}`);
    if (typeof m.hours !== 'number' || m.hours < 1.5 || m.hours > 5) err(file, `hours must be 1.5-5 (got ${m.hours})`);
    const wantMs = m.day <= 5 && m.priority !== 'P2' ? MILESTONES.w1 : MILESTONES.w2;
    if (m.milestone !== wantMs) err(file, `milestone should be "${wantMs}"`);
    if (!['A', 'B', 'A+B', 'Mentor+A', 'unassigned'].includes(m.assignee)) err(file, `bad assignee ${m.assignee}`);
    if (m.priority === 'P2' && m.assignee !== 'unassigned' && m.id !== 11 && m.id !== 23 && m.id !== 39 && m.id !== 41) warn(file, 'P2 issue is assigned');
    for (const d of m.depends_on ?? []) {
      if (!ids.has(d)) err(file, `depends_on #${d} does not exist`);
      else if (byId.get(d).meta.day > m.day) err(file, `depends_on #${d} is planned on day ${byId.get(d).meta.day}, after day ${m.day}`);
      else if (m.priority !== 'P2' && byId.get(d).meta.priority === 'P2') err(file, `non-P2 issue depends on P2 issue #${d}`);
    }
    for (const s of m.stories ?? []) if (!stories.has(s)) err(file, `unknown story ${s}`);
    if (!/^feature\/\d+-[a-z0-9-]+$/.test(m.branch ?? '') || !String(m.branch).startsWith(`feature/${m.id}-`)) err(file, 'branch must be feature/<issue-number>-short-description');
    if (m.pr_title !== m.title) warn(file, 'pr_title differs from title');
    if (!/^(feat|fix|refactor|test|docs|chore)(\([a-z-]+\))?: .+/.test(m.title ?? '')) err(file, 'title is not a conventional commit');
    let last = -1;
    for (const s of REQUIRED_SECTIONS) {
      const idx = body.search(new RegExp(`^## ${s.replace(/[/]/g, '\\/')}\\s*$`, 'm'));
      if (idx < 0) err(file, `missing section "## ${s}"`);
      else if (idx < last) err(file, `section "## ${s}" is out of order`);
      else last = idx;
    }
    for (const bad of ['Context', 'Requirements', 'Hints', 'Git']) if (new RegExp(`^## ${bad}\\s*$`, 'm').test(body)) err(file, `old section "## ${bad}" must be removed/renamed`);
    const boxes = (body.match(/^- \[ \]/gm) ?? []).length;
    if (boxes < 4) err(file, `only ${boxes} acceptance checkboxes`);
    if (!body.includes(`Closes #${m.id}`)) warn(file, `body should mention "Closes #${m.id}"`);
    if (/\b(S|M|L) (estimate|size)\b/.test(body)) warn(file, 'body mentions T-shirt size');
  }
  for (let n = 1; n <= issues.length; n++) if (!ids.has(n)) err('issues/', `id ${n} missing`);
  // cycle check
  const state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) { errors.push(`dependency cycle: ${[...trail, id].map((x) => '#' + x).join(' -> ')}`); return; }
    state.set(id, 1);
    for (const d of byId.get(id)?.meta.depends_on ?? []) if (byId.has(d)) visit(d, [...trail, id]);
    state.set(id, 2);
  };
  for (const id of ids) visit(id, []);
  return { errors, warnings };
}
