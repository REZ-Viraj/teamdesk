#!/usr/bin/env node
// Prints the final GitHub body of one issue: node scripts/render-issue.mjs 14
import { loadIssues, renderIssueBody } from './lib/issues.mjs';

const id = Number(process.argv[2]);
const issues = loadIssues();
const issue = issues.find((i) => i.meta.id === id);
if (!issue) {
  console.error(`Issue ${process.argv[2]} not found`);
  process.exit(1);
}
process.stdout.write(renderIssueBody(issue, issues));
