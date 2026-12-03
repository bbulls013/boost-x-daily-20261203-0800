// Entry program for the make.fun boost-x-daily-20261203-0800 bounty (Node 22, standard library only).
//
// The entry itself is a post on X: @MazidRubbi quoted one of make.fun's newest posts, in its own words
// carrying @makefunai and this bounty's play code, and liked the make.fun post it answers. This program's
// only job is to hand the post's address to the grader: it reads POSTS.json from the repository root,
// checks that it is a well-formed list of X post addresses, and writes the same bytes to the output
// directory, exiting 0. Nothing it writes is scored; the house reads POSTS.json from the repository and
// the post's reposts, quotes and likes from X.
//
// Locally, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${botDir}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  fail('POSTS.json must hold a "posts" list of 1 to 4 X post addresses.');
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)) {
    fail(`not an X post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('POSTS.json names the same post address twice.');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
