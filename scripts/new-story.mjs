#!/usr/bin/env node
// Create a new story file (and copy its cover photo) in one go.
//
//   npm run new -- "Headline of the story" <desk> [path/to/cover.jpg] [path/to/slide1.jpg ...]
//
// desk = india | world | money | gulf | sports
// The story is created with `draft: true`. Fill it in, then set `draft: false` to publish.
import { mkdirSync, copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const DESKS = ['india', 'world', 'money', 'gulf', 'sports'];
const [title, desk, cover, ...slides] = process.argv.slice(2);

if (!title || !DESKS.includes(desk)) {
  console.error('Usage: npm run new -- "Headline" <' + DESKS.join('|') + '> [cover.jpg] [slide1.jpg ...]');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .split('-').slice(0, 7).join('-');

const file = join('src/content/stories', `${slug}.md`);
if (existsSync(file)) {
  console.error(`A story called ${file} already exists. Pick a different headline.`);
  process.exit(1);
}

// Bahrain time, e.g. 2026-12-16T09:00:00+03:00
const now = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 16) + ':00+03:00';

let coverRef = '../../assets/covers/REPLACE-ME.jpg';
if (cover) {
  mkdirSync('src/assets/covers', { recursive: true });
  const dest = `src/assets/covers/${slug}${extname(cover).toLowerCase() || '.jpg'}`;
  copyFileSync(cover, dest);
  coverRef = '../../' + dest.replace(/^src\//, '');
}

const slideRefs = slides.map((s, i) => {
  const dir = `src/assets/posts/${slug}`;
  mkdirSync(dir, { recursive: true });
  const dest = `${dir}/${String(i + 1).padStart(2, '0')}${extname(s).toLowerCase() || '.jpg'}`;
  copyFileSync(s, dest);
  return '  - ../../' + dest.replace(/^src\//, '');
});

const md = `---
title: "${title.replace(/"/g, '\\"')}"
highlight: ""            # one word from the title to highlight (optional)
dek: "One-line hook that makes people want to read."
desk: ${desk}
date: ${now}
cover: ${coverRef}
coverAlt: "What the photo shows"
credit: "Place, file photo · Author / CC BY-SA 4.0"
stats:                   # up to 3 big numbers (optional)
  - value: "₹0"
    label: "what the number means"
charcha: "The question you ask readers at the end?"
answers:                 # optional quick-vote buttons (up to 4)
  - "👍 Yes"
  - "👎 No"
fact: ""                 # optional "Did you know?" line for the homepage
sources: "Source one, Source two"
instagram: "https://www.instagram.com/p/POST_CODE/"
slides:${slideRefs.length ? '\n' + slideRefs.join('\n') : ' []'}
draft: true              # change to false to publish
---

- 📰 First point of the story.
- 📊 Second point, with the key number.
- 🤔 Why it matters to you.

> **Heads up:** Optional note, e.g. figures may change.
`;

writeFileSync(file, md);
console.log(`✅ Created ${file}`);
console.log('   Fill it in, set draft: false, then run "npm run dev" to see it.');
