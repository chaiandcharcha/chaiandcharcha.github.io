# Chai & Charcha · website

The website for the Instagram news page [@chaiandcharcha.news](https://www.instagram.com/chaiandcharcha.news/).
Built with [Astro](https://astro.build). Every story is a small Markdown file, and the site is plain static HTML, so it can be hosted for free on GitHub Pages.

> **Live at:** https://hadiaman-svg.github.io/chaiandcharcha/

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install      # first time only
npm run dev      # opens a live preview at http://localhost:4321
```

Edits to stories and styles show up instantly in the preview.

---

## Publish a new story

**1. Create the file** (this also copies the cover photo and the Instagram slides):

```bash
npm run new -- "Dubai approves its biggest-ever budget" gulf  C:/path/cover.jpg  C:/path/slide1.jpg C:/path/slide2.jpg
```

Desks: `india`, `world`, `money`, `gulf`, `sports`.

**2. Fill it in.** Open the new file in `src/content/stories/`:

| Field | What to write |
|---|---|
| `title` | The headline. |
| `highlight` | One word from the headline to colour with the orange marker (optional). |
| `dek` | One-line hook under the headline. |
| `desk` | `india`, `world`, `money`, `gulf` or `sports`. |
| `date` | Publish time, Bahrain time (`+03:00`). Newest story becomes the lead on the homepage. |
| `cover`, `coverAlt`, `credit` | The photo, what it shows, and its credit (author + licence). |
| `stats` | Up to 3 big numbers shown as chips. |
| `charcha` | The question at the end of the story. |
| `answers` | Optional quick-vote buttons (they point readers to the Instagram comments). |
| `fact` | Optional "Did you know?" line used on the homepage. |
| `sources` | Where the facts came from. |
| `instagram` | Link to the Instagram post. |
| `slides` | The post's images, shown as "The original post". |
| `draft` | `true` hides the story. Set `false` to publish. |

Below the `---`, write the story as bullet points. Start each line with an emoji: it becomes the icon of that "sip".
Flag emojis (🇮🇳 🇦🇪) automatically show as neat country-code badges. A line starting with `> **Heads up:**` becomes a yellow note.

**3. Check it** with `npm run dev`, then commit and push.

### Fix or remove a story
- **Correction:** edit the file, and add a line like `> **Correction (17 Dec):** we first said X; it is Y.`
- **Hide it:** set `draft: true`.

---

## Change the look

- Colours, fonts and shapes: the variables at the top of `src/styles/global.css`.
- Desk names and descriptions, Instagram/Facebook links, posting times: `src/lib/site.ts`.
- Pages: `src/pages/` (homepage `index.astro`, story page `stories/[slug].astro`).
- Social share image: `public/og.png` (1200×630).

---

## Deploy to GitHub Pages (when you are ready)

The site is **not deployed yet**. When you want to go live:

1. Create a new **public** repository on GitHub (for example `chaiandcharcha`).
   Put **only this `website` folder** in it. Never add `.secrets/`, tokens or the posting scripts (the `.gitignore` already blocks them).
2. Push the code:
   ```bash
   git init
   git add .
   git commit -m "Chai & Charcha website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. **Actions → Deploy to GitHub Pages → Run workflow.**
   The site appears at `https://<your-username>.github.io/<repo>/`. Links adjust to that address automatically.
5. After that, every push to `main` publishes the site automatically.

**Custom domain later** (e.g. `chaiandcharcha.com`): add it in Settings → Pages, and the workflow picks it up.

---

## How the contact form works

There is no server and nothing is stored. The form builds a message, copies it to the visitor's clipboard and opens our Instagram DM (`ig.me`) or Facebook Messenger (`m.me`) chat. The visitor pastes and sends.

## Folder map

```
src/content/stories/   one .md file per story
src/assets/covers/     cover photos (auto-resized and converted to WebP at build)
src/assets/posts/      Instagram slides per story
src/pages/             pages and URLs
src/components/        story card, charcha box, contact form, logo
src/styles/global.css  the whole design
public/                favicon, share image, robots.txt
```
