---
title: Building Kinetiq, and why "works on my phone" isn't done
date: 2026-12-04
tags: [Projects, Problems]
summary: Four days building a free, offline gym tracker in React Native, and the Android timer bug that taught me the most.
mood: 💪
discuss: https://www.linkedin.com/posts/kex03_softwareengineering-mobiledevelopment-activity-7533931588091572224-wl7_
draft: false
---

I wanted a gym tracker that does one thing well: log my sets. Most apps I tried wanted an account before I could log anything, showed ads between sets, or put basic charts behind a subscription. So I built my own: [Kinetiq](https://github.com/KEX-03/kinetiq), a free, open-source gym app that works fully offline. No account, no ads, no tracking. Your data stays on your phone.

The first working version took four days, from the first commit on 25 November to a standalone Android build on the 28th. This entry is less about the features and more about what went wrong along the way.

## What it does

- Log workouts in a few taps, with last time's numbers next to every set so you know what to beat.
- A rest timer that starts on its own after each set and alerts you on the lock screen.
- Personal records and estimated one-rep-max charts for every exercise.
- Body weight logging with a 7-day trend line.
- Export everything to a JSON file and import it on another phone.

It's built with Expo and React Native in TypeScript, with SQLite on the device for storage.

## Decisions I made early

**Offline first, but ready for sync.** Even though there's no cloud yet, every table has a UUID, an `updated_at` timestamp and a `deleted` flag. Rows are never really removed, only marked as deleted. Even the 56 built-in exercises use fixed IDs, so they match across devices. It cost almost nothing on day one and should make adding sync later much less painful.

**Store when the rest ends, not how long is left.** My first instinct for the rest timer was a countdown that ticks every second. That breaks as soon as the phone locks or the app is closed. Instead, the app saves the moment the rest ends and works out the remaining time from that. Close the app, reopen it, and the timer is still right.

## The bug that taught me the most

On my phone, the rest timer worked perfectly. Then I tested it like a real user would: phone locked, screen off, between sets. The "rest over" alert arrived late, sometimes well after the rest had ended. For a rest timer, a late alert means it doesn't do its job.

The cause: since Android 12, apps can't schedule alerts at an exact time without a special permission. Without it, Android groups alerts together to save battery and delivers them when it suits the system. My notification was a normal, inexact one, so Android was free to delay it.

The fix had three parts:

1. Schedule the alert as an alarm-clock alarm, the kind Android treats as time-critical.
2. Declare the exact-alarm permission, and explain once, the first time a rest starts, why the app needs it.
3. If the permission is turned off, show a card in Settings saying so, instead of silently being late.

Nothing in my code was wrong in the usual sense. It just didn't account for how real phones behave: battery savers, permissions, and rules that change between Android versions. Testing on my own phone with the app open wasn't the same as using it at the gym.

## Smaller things that tripped me up

- **The build failed while everything worked locally.** Expo's cloud build (EAS) failed while bundling, because a web setting for server-side output was switched on. Switching it off fixed it. It's an easy one to lose an hour to.
- **Permissions I never asked for.** The starter template and some libraries add Android permissions on their own, such as microphone access from the audio library I only use for a short beep. I removed every permission the app doesn't need. Nobody should have to wonder why a gym timer wants their microphone.
- **Restoring a backup safely.** Importing a backup either works completely or changes nothing. A half-finished restore that leaves your history mixed up would be worse than an error message.

## Why Android only, for now

Kinetiq runs on iOS in development, but putting it on an iPhone, even just for testing, needs a paid Apple Developer account at $99 a year. For a free side project, that's a real barrier, so Android came first. If you know of student or learning programs that give access to Apple's developer tools, I'd love to hear about them.

## What's next

- **Optional account and cloud sync** across devices. That's what the data model was set up for.
- **iOS release**, once the Apple account question is solved.
- Later: nutrition tracking, an AI workout buddy, and more languages. Translations are a great first contribution: every string lives in one file.

## What I'm taking away

Getting an app to run is the easy part. Making it reliable on real phones, in a real gym, with real battery settings, is the actual work, and I learned more from the timer bug than from any of the features.

Kinetiq is [free and open source](https://github.com/KEX-03/kinetiq), and contributions are welcome. I also wrote about it [on LinkedIn](https://www.linkedin.com/posts/kex03_softwareengineering-mobiledevelopment-activity-7533931588091572224-wl7_).
