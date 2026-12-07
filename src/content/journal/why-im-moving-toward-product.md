---
title: Why I'm moving from engineering toward product
date: 2026-12-07
tags: [Career, Ideas]
summary: I still love building software, but the part I care about most is getting people to use it, and I want to work closer to them.
mood: 🧭
draft: false
---

I've been thinking about this for a while, so I'm writing it down: I'm looking to move from software development into product management.

This isn't me leaving software behind. I still love building things, and I'll keep building as a hobby. But over time I've noticed that the part of the work I care about most isn't writing the code. It's whether people actually use what I've built, and whether it feels natural when they do.

I'm a little under two years into engineering, and I know some people will say that's early. I'd rather make this move while I'm still early, with recent hands-on experience of how things get built, than ten years in when it's harder to change direction.

## What I've enjoyed most as a frontend engineer

Frontend work puts you right where the user meets the product. The best part of my job has never been a clever component or a tidy state setup. It's been imagining someone moving through the app: where they land, what they're trying to do, where they hesitate, and what would make the next step feel obvious.

When I build a screen, I'm usually asking questions like:

- What does the user expect to happen when they tap this?
- What are they trying to get done, and what's in the way?
- If this flow feels slow or confusing, is the fix in the UI, or is the flow itself wrong?

Those questions are product questions. I've been asking them from the engineering side, and I want to ask them full time.

## The layer between me and the user

As a developer, there's usually a product manager between me and the people using the product. That's how most teams work, and for good reason. But it means I often get a user's need second hand, already turned into a ticket. By the time it reaches me, the "why" has been answered for me, and my job is the "how".

I want to be part of the "why". I like talking to users, figuring out what they actually need (which isn't always what they ask for), and then working out how to deliver it. If it can be built, great. If it can't, I want to be the one looking for another way to solve the problem, not just the one saying it isn't possible.

## Where the hard questions are moving

I use AI tools every day, and they've made me faster at the "how". There's still plenty of hard engineering to do, but more and more of the difficult, interesting questions are about what to build, for whom, and why. Getting those wrong is expensive no matter how quickly the code gets written.

Those are the questions I want to own. And that's where product management sits.

## Finding the problem by using the product

The clearest example I have comes from [Kinetiq](/journal/building-kinetiq), the gym tracker I'm building.

While using it at the gym, I wanted to do a cable version of a dumbbell exercise. Kinetiq ships with a set of built-in exercises, and I realised there was no way to adapt one. I couldn't edit an exercise, and I couldn't make a variation of it. My only option was to log the cable sets under the dumbbell exercise, which would mix two different lifts in the same history and make the progress charts useless, or create a new exercise from scratch.

The code to fix this isn't hard. What I found interesting was everything before the code:

- **What do people actually want here?** Sometimes it's a new variation that sits next to the original, like a cable version of a dumbbell exercise. Sometimes it's just fixing or renaming the original. Those are two different features.
- **What happens to the history?** If you edit an exercise you've already logged, should your past sets change with it? For a typo, yes. For a different movement, definitely not.
- **How does it feel in the moment?** At the gym, between sets, nobody wants a form. Making a variation should take a couple of taps from the exercise you're already looking at.

I didn't find this by planning. I found it by using the app the way a real user would, and then thinking it through from their side. That's the work I want to do every day, for products with a lot more users than one.

## What I bring from engineering

I don't think I'm starting from zero. A few things I expect to carry over:

- **I know what's hard to build and what isn't.** That helps when weighing what a feature is worth against what it costs.
- **I think in user journeys already.** Designing screens has trained me to look at the whole flow, not just a single feature.
- **I test like a user, not like a developer.** The Kinetiq bug that taught me the most, a rest timer alert arriving late, only showed up when I used the app with my phone locked between sets. Things work on my desk all the time. What counts is whether they work for the person using them.

## What's next

I'm reading, learning, and looking for chances to do more product work: talking to users, defining problems, and deciding what gets built. I'm open to roles that sit between the two sides too, like product engineer or associate product manager, or moving into product within a team I already know. I'll keep shipping side projects either way, because building is still how I think through ideas.

If you've made the same move from engineering into product, or you're hiring for a role where both sides matter, I'd love to talk.
