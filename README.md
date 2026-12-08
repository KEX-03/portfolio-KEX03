# portfolio-kex03

Vivek Sharma's portfolio, built as a macOS desktop that becomes an iOS home screen on phones.

**Live:** [portfolio-kex03.vercel.app](https://portfolio-kex03.vercel.app/)

This README explains the design and the main features, so you can use them as a reference for your own portfolio.

## The idea

Most portfolios are a long scrolling page. This one is an operating system you already know how to use. Each section is an "app": you open it from the dock, it appears as a window, and you close it to go back to the desktop. On a phone, the same site becomes an iOS home screen, with app icons and widgets, and each page opens full screen.

The goal is a site people want to click around, not just scroll past. The OS metaphor does the explaining, so the site needs almost no instructions.

## Design

### Every page is an app

| Route | App | What's there |
| --- | --- | --- |
| `/` | Finder (desktop) | Profile, About, live GitHub activity, Notes, Journal widget, draggable desktop files |
| `/projects` | App Store | Featured project and every project, with live and source links |
| `/experience` | Calendar | Timeline of roles with expandable details, plus education |
| `/open-source` | Terminal | Upstream pull requests, shown as a `git log` |
| `/journal` | Journal | Posts written in Markdown, with tags, moods and covers |

Each app is chosen so its look fits its content. A career is a timeline, so it's a Calendar. Code contributions are a `git log`, so they're a Terminal. Projects are things you can "get", so they're an App Store. If you build your own version, pick the app that already looks like your content.

The app list lives in [`src/shell/apps.ts`](src/shell/apps.ts). The menu bar shows the open app's name in bold, just like macOS.

### Desktop (wider than 768px)

- **Menu bar:** app name, live clock (IST), theme toggle, email and social links. Translucent, with a blur behind it.
- **Dock:** icons grow as the cursor moves past them, like the macOS dock (Framer Motion springs in [`Dock.tsx`](src/shell/Dock.tsx)).
- **Windows:** pages open in a window with traffic-light buttons ([`AppWindow.tsx`](src/shell/AppWindow.tsx)). They scale up when opening and fade out when closing.
- **Widgets:** the desktop is a grid of widgets, like macOS Sonoma: profile, about, GitHub, notes and journal.
- **Desktop files:** photos and folders sit on the desktop and can be dragged around. A Finder-style notification appears once to point that out, and hides as soon as the visitor drags something.

### Phone (768px and narrower)

- The desktop becomes an **iOS home screen**: an app icon grid, widgets, and a dock.
- Apps open **full screen**, and the dock hides while one is open.
- The window's back button goes to the right place. In a Journal post it returns to the post list, not the home screen.
- Spacing respects **safe areas** (`env(safe-area-inset-*)`), so nothing sits under the notch or home indicator.
- On phones the Journal uses **cards** like Apple's Journal app, with a cover, date, title and excerpt.

### Visual language

All design lives in one file, [`src/index.css`](src/index.css). Tailwind is used only for base styles.

- **Design tokens:** colors, shadows, fonts and layout sizes are CSS variables at the top of the file. Switching theme only swaps the variables.
- **Glass:** the menu bar, dock and widgets use translucent backgrounds with `backdrop-filter: blur(30px) saturate(180%)`, so the wallpaper shows through.
- **Wallpaper:** made in CSS, with no image. Layered radial gradients make soft purple dunes with a warm glow, and a faint dot pattern adds grain.
- **Accent colors:** a purple accent for the brand, and Apple's system colors (blue, green, orange, red) for buttons and status.
- **Type:** the system font stack (SF Pro on Apple devices, falling back to Inter or system UI), and JetBrains Mono for the Terminal and code.
- **Depth:** windows have a large, soft shadow, and widgets have a subtle inset highlight. In light mode, the shadows are tinted purple so they don't look grey.
- **Themes:** dark by default, with a light theme. The choice is saved in `localStorage`. The menu bar toggle and the iOS Settings icon share one hook ([`useTheme.ts`](src/hooks/useTheme.ts)), so they never disagree. The browser's `theme-color` updates too.

### Motion and accessibility

- Animations use Framer Motion springs, so they feel physical and don't use fixed timings.
- Respects **reduced motion**: with `prefers-reduced-motion` on, windows appear without animating, and CSS transitions are turned off.
- Clear blue focus outlines for keyboard users, and visible labels on icon-only buttons.
- Real links and routes everywhere, so the back button, refresh and shared URLs all work.

## Features worth borrowing

### Journal: a Markdown blog built into the site

Posts are Markdown files in [`src/content/journal/`](src/content/journal/). The file name becomes the URL: `building-kinetiq.md` is served at `/journal/building-kinetiq`. Copy [`_template.md`](src/content/journal/_template.md) to start one.

```yaml
---
title: Your entry title
date: 2026-12-04
tags: [Projects, Career]
summary: One sentence shown in the list and in link previews.
mood: 🙂
cover: /journal/my-image.jpg   # optional, put the image in public/journal/
discuss: https://www.linkedin.com/posts/...   # optional, where people can comment
draft: true                    # true = only visible in `npm run dev`
---
```

- **Drafts stay private.** Production builds leave out the text of draft posts entirely, not just hide them.
- **Link previews for every post.** At build time, a static page is written for each post, with its own title, summary and cover image. Shared links show the right preview on LinkedIn, X and Slack, even though the site is a single-page app.
- **A light home-screen widget.** The Journal widget only loads each post's title, date and summary, never the full text, so the home page stays fast.
- **"Thanks for reading" at the end of every post.** It links to the post's LinkedIn discussion (`discuss:`) or to the author's profile, and to email, with the post title as the subject.
- **Tags and reading time** are worked out from the frontmatter and word count.

The build plugins are in [`scripts/journal.ts`](scripts/journal.ts), and the Markdown parsing is in [`src/lib/frontmatter.ts`](src/lib/frontmatter.ts).

### Live GitHub widget with an offline fallback

The GitHub widget fetches your profile and recently pushed repos from GitHub's public API. If the request fails, for example when the rate limit is hit, it shows a saved snapshot from [`src/data/github.ts`](src/data/github.ts), so the widget is never empty.

### Content is data

Almost everything you'd change is in `src/data/`, not in components:

| To change | Edit |
| --- | --- |
| Name, email, links, résumé path | [`src/data/site.ts`](src/data/site.ts) |
| Jobs, education, open-source PRs | [`src/data/experience.ts`](src/data/experience.ts) |
| Projects (App Store and iOS app icons) | [`src/data/projects.ts`](src/data/projects.ts) |
| Journal posts | [`src/content/journal/`](src/content/journal/) |
| Notes checklist | [`src/widgets/NotesWidget.tsx`](src/widgets/NotesWidget.tsx) |
| Desktop files (photos, folders) | `FILES` in [`src/widgets/DesktopFiles.tsx`](src/widgets/DesktopFiles.tsx), with images in `src/assets/images/` |
| GitHub widget's offline fallback | [`src/data/github.ts`](src/data/github.ts) |
| Site URL and default link preview image | [`src/lib/siteMeta.ts`](src/lib/siteMeta.ts) |

The résumé is served from `public/Resume_Vivek.pdf`. Keep that exact file name, because the link is case-sensitive.

## Making your own version

1. Fork or clone the repo and run it (see below).
2. Replace the content in `src/data/`, the photos in `src/assets/images/`, the résumé in `public/`, and the posts in `src/content/journal/`.
3. Change the look by editing the tokens at the top of [`src/index.css`](src/index.css). The wallpaper colors are `--wall-1` to `--wall-4`, and the brand color is `--accent`.
4. Add or rename apps in [`src/shell/apps.ts`](src/shell/apps.ts), add a route in [`src/App.tsx`](src/App.tsx) and an icon in the dock.
5. Update `SITE_URL` in [`src/lib/siteMeta.ts`](src/lib/siteMeta.ts) so link previews point to your domain.

Please make it your own instead of copying it as it is. Replace all personal content and photos, and a credit link back here is appreciated. See [License](#license) for what you can reuse.

## Stack

React 19, TypeScript, Vite, React Router, Framer Motion, lucide-react, react-markdown, Tailwind v4 (base styles only), Vitest and Testing Library.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server (drafts are visible) |
| `npm run build` | Type-check and build to `dist/`, including the journal preview pages |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Run the tests once (`npm run test:watch` to watch) |

> On Windows, if PowerShell blocks `npm` ("running scripts is disabled"), use `npm.cmd run dev`, or run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.
>
> `npm test` runs Vitest through [`scripts/vitest.mjs`](scripts/vitest.mjs). It fixes a Windows problem where a
> lowercase drive letter (`e:\` instead of `E:\`) makes every test fail with "Vitest failed to find the runner".

## Project structure

```text
src/
  App.tsx            router and desktop shell
  shell/             MenuBar, Dock, AppWindow (window chrome), app list
  pages/             Home (desktop), Projects, Experience, Open Source, Journal, 404
  widgets/           Profile, About, GitHub, Notes, Journal, desktop files, drag tip, iOS app grid
  content/journal/   journal posts in Markdown
  data/              all other site content
  lib/               frontmatter parsing, dates, link preview tags
  hooks/             useTheme (shared light/dark), useClock (IST)
  components/        brand icons
  test/              Vitest setup and tests
  index.css          design tokens, all styles, responsive and iOS rules
scripts/
  journal.ts         build plugins: draft stripping, journal index, per-post preview pages
  vitest.mjs         test launcher (Windows drive-letter fix)
```

## Deployment

Deployed on Vercel. Every path is rewritten to `index.html` in `vercel.json`, so routes like `/experience` work on refresh. Journal posts have their own pre-built pages with preview tags, generated during `npm run build`.

## License

The code is released under the [MIT License](LICENSE). You're free to use, change and share it, as long as you keep the copyright notice.

The MIT License covers the code only. My personal content is not part of it: my name, photos, résumé, journal posts, and the text about my work and projects. Please replace these with your own.
