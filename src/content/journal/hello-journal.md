---
title: Hello, journal
date: 2026-12-04
tags: [Ideas]
summary: A sample entry that shows every Markdown element the Journal supports.
mood: 👋
cover: /journal/hello-journal.svg
draft: true
---

This is a **sample entry** for testing. It is a draft, so it only shows up while running `npm run dev` and never on the live site. Delete it once you've written your first real entry.

## Headings and text

Paragraphs wrap at a comfortable reading width. You can use **bold**, _italic_, ~~strikethrough~~, `inline code`, [an external link](https://github.com/KEX-03) that opens in a new tab, and [an internal link](/projects) that stays in the site.

### Lists

- A bullet point
- Another one, with a nested list:
  - Nested item

1. Numbered step one
2. Numbered step two

- [x] A finished task
- [ ] A task still to do

> A quote, for when something someone said stuck with you.

## Code

```ts
function estimateOneRepMax(weight: number, reps: number) {
  return weight * (1 + reps / 30); // Epley formula
}
```

## Tables

| Approach      | Good                 | Not so good        |
| ------------- | -------------------- | ------------------ |
| Markdown repo | Free, versioned      | Needs a redeploy   |
| Headless CMS  | Write in the browser | Another service    |

---

That's everything.
