---
title: "Kinetiq update: exercise variations, and a full redesign"
date: 2026-12-17
tags: [Projects, Problems]
summary: A cable version of a dumbbell exercise turned into one rule about data, a handful of odd-looking decisions, and a new design for the whole app.
mood: 🏋️
discuss: https://www.linkedin.com/posts/kex03_productmanagement-buildinpublic-reactnative-ugcPost-7539188020747386880-s-pG
draft: false
---

Two weeks after the [first version of Kinetiq](/journal/building-kinetiq), I used it at the gym and hit a gap. Between 7 and 17 December I shipped the fix: you can now edit exercises and create variations of them. I also redesigned the whole app. As in the last entry, this is less about the features and more about the decisions behind them.

## Where it started

Mid-workout, I wanted to do a cable version of a dumbbell exercise and couldn't. I had two bad options:

- Log the cable sets under the dumbbell exercise. That mixes two lifts and makes the progress and PR charts meaningless.
- Create a new exercise from scratch, and lose the link to the original.

## The rule that shaped everything

Before writing any code, I settled on one rule:

- **Editing** changes how an exercise is _described_, so its history moves with it.
- A different **movement** is a variation, with its own history.
- Logged sets are never rewritten or moved, whatever the user does.

Almost every decision below follows from that.

## Decisions that look odd but were necessary

**The 56 built-in exercises are read-only.** They have fixed IDs, so the same exercise means the same thing on every device. That matters for future sync, and for translating names by ID. Letting users rename "Bench Press" would break both. So on a built-in exercise, "edit" becomes "create a variation".

**No foreign key on the variation link.** The new `variation_of` column deliberately has no database constraint. A backup restore, or a future sync, can deliver a variation before its original. A strict constraint would make the whole restore fail. Instead, the app treats a link to a missing exercise as no link.

**Old backups had to keep working.** Backups made before this change don't have the new column, so a missing value is read as "not a variation". A link that points to an exercise missing from the backup is quietly dropped, instead of rejecting the whole file. One broken link shouldn't cost someone all their data.

**Migrations are append-only.** The schema change is a new numbered migration. Migrations that have already shipped are never edited.

**Renaming to the same name with different capitals had to work.** The duplicate-name check skips the exercise being edited. Otherwise, renaming "bench press" to "Bench Press" was blocked as a duplicate of itself.

## Making variations take seconds, not a form

Between sets, nobody wants to fill in a form, so I designed the flow around that moment:

- "Create variation" opens with everything copied from the original.
- Picking different equipment suggests a name. "Dumbbell Lateral Raise" plus Cable becomes "Lateral Raise (Cable)". The original's equipment word is removed, so you don't get "Dumbbell Lateral Raise (Cable)".
- The suggestion stops as soon as you type your own name, so it never overwrites what you wrote.
- A variation created mid-workout goes straight into the workout:
  - If the original has no sets yet, the variation takes its place.
  - If it already has sets, the variation goes right below it, and those sets stay where they were logged.
  - Finished workouts are never changed.

## A bug the new feature didn't cause, but testing found

While re-testing import, restoring a backup suddenly failed with "Missing 'READ' permission". The file picker copied the chosen file into the app's cache, and in my setup the file system's permission check then refused to read that copy.

The fix was to stop copying and read the picked file directly. Android already grants access to a file you pick yourself. It had nothing to do with variations. It only showed up because I was testing the whole flow again, which is a good argument for doing that.

## The redesign: "Studio"

Alongside the feature, I gave the app a new design system, which I called Studio:

- **Monochrome, with one accent colour**, used only for progress bars and tiny indicator dots. Big, tight headlines, hairlines instead of boxes, no coloured badges and no shadows.
- **One tokens file.** Every colour, font and spacing value comes from it. The rule is no hex values in components.
- **One hook for light and dark mode.** The in-app setting wins over the phone's setting, and the hook works on the startup screen, before settings have even loaded.

## Redesign gotchas

- **Custom fonts on Android.** Each font weight is loaded as its own font family, and I never set `fontWeight` on that text. If you do, Android either fakes the weight or falls back to the system font.
- **A conflict inside my own design spec.** It said pills are 40 tall, and also that every tap target is at least 44. The gym-friendly rule won: 44.
- **A colour the spec didn't have.** A monochrome palette has no "danger" colour, but the app needs to say Delete and Discard, and show errors. I added one as text only, never as a fill.
- **"No coloured badges" meant rethinking existing UI.** The gold PR badge became a small accent dot next to the word "PR". The "Custom" and "Variation" badges became part of the grey details line.
- **Native components have limits.** The native Android tab bar can't have the hairline on top that the design asks for, so that's one place the design gave way.
- **The linter caught a subtle bug.** I first put `Date.now()` in the header date during render. That's impure, and the date would also freeze past midnight. It now lives in state and refreshes whenever the tab is opened.

## Shipping it to my phone

The new APK is about 120 MB, which looked alarming. It's a universal APK with native code for four processor types. A Play Store bundle (AAB) only sends each phone the code for its own processor, so real users would download a fraction of that. I decided to leave size optimisation until the first store release.

Updating keeps all your data, as long as the new build is signed with the same key as the old one. A build signed with a different key means uninstalling first, which wipes everything. That's why I exported a backup before updating.

## How I worked

I split the work into small phases, and tested each one on my phone before committing: database change, then editing, then variations, then the redesign. Each round of testing covered the edge cases too: kg and lb, dark mode, closing the app mid-save, and importing old backups.

## What I'm taking away

The feature itself is small: edit an exercise, or make a version of it. Most of the work was deciding what should _never_ happen: history getting mixed up, a restore failing over one broken link, a suggestion overwriting what someone typed. Writing that one rule down first made every later decision quicker.

Kinetiq is [free and open source](https://github.com/KEX-03/kinetiq), and contributions are welcome.
