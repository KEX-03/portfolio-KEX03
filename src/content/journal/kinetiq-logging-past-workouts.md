---
title: "The workout Kinetiq couldn't log"
date: 2026-12-23
tags: [Projects, Ideas]
summary: A dead phone on a Sunday showed me that Kinetiq assumes every workout is logged live, and that real life doesn't always work that way.
mood: 🪫
discussion: https://www.linkedin.com/posts/kex03_productmanagement-buildinpublic-reactnative-share-7541399140199546880-Mk1p
draft: false
---

On Sunday I was about to leave for the gym when I saw my phone was out of battery. I didn't want to skip the workout or push it back, because I had somewhere to be later. So I plugged the phone in, left it at home, and trained without it.

The workout happened. [Kinetiq](https://github.com/KEX-03/kinetiq) just doesn't know about it.

## The gap

Right now, Kinetiq has one way to record a workout: start it, and log your sets while you're doing them. That covers most days. It doesn't cover the day your phone is dead, or sitting on a charger at home.

In theory, I could have come home, started a workout, and logged every exercise after the fact. In practice, I was in a hurry to get somewhere, and afterwards I was too tired to remember. By the time I thought of it, it was too late to start a "live" workout that made any sense: it would have been dated today, with a duration of however long it took me to type it in.

That's when it clicked. The app assumes logging happens in the moment. Real life doesn't always agree.

## Why one missing workout matters

One workout sounds like a small thing to lose, but in a tracker it isn't:

- **The history has a hole in it.** Looking back, it looks like I skipped Sunday. I didn't.
- **"Last time" is wrong.** Kinetiq shows last time's numbers next to every set, so you know what to beat. Next time I do those exercises, it will compare me to an older session.
- **Progress charts and PRs are incomplete.** If I'd hit a personal record that day, it would simply not exist.
- **It chips away at trust.** A tracker is only useful if it's complete. Once I know there are gaps, I trust the charts a little less.

And a dead phone isn't the only case. You might forget to press start, train somewhere you'd rather not bring your phone, or want to add workouts from before you installed the app, from a notebook or another tracker.

## The feature: log a past workout

The idea is simple: let users add a workout for a day that has already passed. Pick a date, add exercises and sets, save. Before building it, though, there are questions I want to answer first, because "simple" features tend to hide the interesting decisions.

**When did it happen?** A past workout needs a date and probably a start time. Should it also have a duration, or is that optional? Future dates should clearly be blocked.

**Where does it show up?** History should be ordered by when the workout _happened_, not when it was _entered_. A workout logged on Wednesday for Sunday belongs on Sunday.

**What does "last time" mean now?** If "last time" is based on the order workouts were saved, a backdated workout would show up as the most recent one, even if it's older. It has to be based on the workout's date.

**What happens to PRs?** Records are worked out from all logged sets in date order, so if a backdated workout has the heavier lift, it gets the PR. The sets themselves never change, only which one holds the record. The [rule from the last update](/journal/kinetiq-variations-and-redesign) still applies here: logged sets are never rewritten. Adding a past workout adds history, it doesn't change any.

**How do you make it quick?** If I'm entering a workout from memory, I don't want to rebuild it from scratch. Starting from a previous workout, or a routine, and adjusting the numbers would make it take a minute instead of five.

**What should it leave out?** The rest timer and its notifications make no sense for a workout that's already over. The live-workout screen shouldn't simply be reused as is.

## What I'm taking away

I've been the only user of Kinetiq so far, and I still designed it around the ideal day: phone charged, app open, every set logged on time. It took one bad Sunday to notice that assumption.

That's the part I find interesting from a product point of view. The feature itself isn't hard. The useful bit was noticing that a whole category of real situations, "I trained, but I couldn't log it", had nowhere to go.

Next up: answering those questions, then building it. Kinetiq is [free and open source](https://github.com/KEX-03/kinetiq), and if you've hit the same gap, or have ideas for how this should work, I'd like to hear them.
