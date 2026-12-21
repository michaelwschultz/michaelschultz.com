---
title: "Building Branches: A Political Skill Tree Backed by Real Senate Votes"
date: "2026-12-08"
tags:
  - civics
  - politics
  - development
draft: false
hero: /static/images/building-branches/hero.jpg
summary: >-
  I built Branches, an independent political skill tree where you spend 100
  points across real policy trade-offs, get a political archetype, and see how
  all 100 U.S. Senators actually vote with real roll-call receipts.
audio:
  url: >-
    https://pub-183ceb7cbc164dff808bacc413e70a04.r2.dev/thoughts/building-branches.f8c1bb6d.mp3
  timingsUrl: >-
    https://pub-183ceb7cbc164dff808bacc413e70a04.r2.dev/thoughts/building-branches.f8c1bb6d.timings.json
  duration: 456
  voice: qwen3-clone-michael
---

## TLDR: go build your tree!

If you want to skip straight to trying it out, you can spend your 100 points right now at [branches.build](https://branches.build). There's no account to create and no login wall. It's free, independent, and stays private in your browser.

> **Update (Dec 14, 2026):** Branches now includes the **U.S. House of Representatives** alongside the Senate! When you build your tree, you can compare your picks against sitting Congress members across both chambers—including your own House representative—backed by real roll-call votes.

## Why I built it

Most political quizzes have always felt a little off to me. You click through a list of loaded prompts, spot the partisan buzzwords right away, answer the way you already think of yourself, and get handed a broad label at the end. Not to mention, they treat politics like a wish list. You can mark "strongly agree" on everything that sounds nice without ever having to give anything up.

Real governing doesn't work like that. Budgets, Senate floor time, and political capital are all finite. Pushing hard on one priority means leaving something else on the table. And outside of election season, it's surprisingly hard for regular people to keep track of what's actually being voted on or who really aligns with the issues they care about.

This isn't my first time working in political tech either. Earlier in my career, I worked on **Sidewire**, a political discussion platform for politicians, journalists, and analysts. The goal was to let the public read the kinds of conversations that usually happen behind closed doors. It was a neat idea, and I learned a lot working on it, but one thing always bothered me: regular people didn't really have much of a voice in it.

A while back, the idea for Branches came from video games. If you've played games like _ARC Raiders_, _Path of Exile_, or _CrossCode_, you know how fun it is to plan out a skill tree. You can't take everything. Going deep down one branch means skipping something else, and the choices you make end up saying a lot about how you want to play. I started wondering what it would look like to lay out real U.S. policy ideas the same way, blur the lines between red and blue teams, and tie the whole thing to how senators actually vote.

## 100 points, five branches, and a few tries to get the UI right

In [Branches](https://branches.build), you get **100 points** to spend across five policy areas: The Economy, Civil Rights & Justice, Climate & Land, America & the World, and How Government Works.

Each branch climbs through five tiers, starting with smaller ideas at 5 points and scaling up to much bigger changes at 30 points. At every tier, you pick one of three distinct directions (75 policy ideas across the whole tree). Putting points into one tier unlocks the next ring outward, and you can mix and match viewpoints as you go. Every policy includes plain-English cases for and against it, along with context on why it's on the tree, who's talking about it, and how it polls. There are no party labels anywhere while you're building.

The catch is scarcity. Buying everything on the tree would cost 400 points, and maxing out a single branch from bottom to top takes 80. You can dump most of your budget into one big vision and only dabble elsewhere, or spread your points more evenly across all five areas. Either way, you actually have to decide what matters most to you.

Getting that interaction to feel right took a few attempts. The first version laid out each branch as a vertical column of cards, which worked fine, but felt too much like filling out a long form. Next I tried a swipeable card deck for phones, which was fun, but only seeing one card at a time made it hard to compare competing ideas or see your bigger trade-offs. Putting all five branches onto one interactive radial **Canopy** is where it finally clicked. You can zoom in to read the arguments for and against a single idea, zoom out to see your whole build at once, and watch your priorities take shape outward from the center.

![the Branches Canopy builder showing a 100-point build across all five policy branches](/static/images/building-branches/builder-canopy.jpg)

## Your archetype and dashboard

Once you've spent at least 70 points (or used all 100), Branches unlocks your personal dashboard and gives you a political archetype.

Your archetype comes from two things: where your weighted picks land on an Economy and Society map, and which of the five branches you put the most points into. Across 9 broad families (like _People First_, _Common Ground_, _Personal Freedom_, and _Watch the Budget_) and five focus branches, there are **45 everyday archetypes** with plain-English titles like _Clean-Future Builder_, _Red-Tape Cutter_, _Privacy Defender_, _Kitchen-Table Fixer_, and _Cost-of-Living Fighter_.

On your dashboard, you also get a 2D Senate constellation compass that plots your build right next to all 100 sitting senators, along with a visual breakdown of where your points went. One of my favorite parts is seeing how different people spend the same 100 points. You can export light or dark share cards, or just copy a link with your exact build encoded right in the URL so a friend can check out your picks and build their own tree to compare.

![the Branches dashboard showing the Clean-Future Builder archetype card, priority tree, 2D Senate compass, top matches, and active bills](/static/images/building-branches/archetype-reveal.jpg)

## Matching against the Senate (with receipts)

From there, Branches compares your build against all **100 sitting U.S. Senators**, based on how they actually vote on the Senate floor rather than campaign slogans or party labels.

Each senator's position comes from [Voteview](https://voteview.com/)'s two-axis DW-NOMINATE analysis of the 119th Congress. Every policy you backed is weighted by how many points you spent on it, so a 30-point centerpiece counts a lot more toward your match score than a 5-point starter pick. You'll see your closest Senate matches, the senator who votes least like you, and if you pick your home state, how your own two senators stack up.

![a senator's receipts page in Branches showing estimated stance bars alongside real 119th Senate Yea and Nay roll-call votes](/static/images/building-branches/senate-matches.jpg)

I didn't want to ask anyone to just take a percentage at face value, though. If you open any senator's page, you get two views side by side: a big-picture stance bar showing how their overall voting record leans on each idea you backed, and the actual receipts. Those receipts are real 119th Senate Yea/Nay roll-call votes grouped by official [Congress.gov](https://www.congress.gov/) topics, and you can tap any bill to see how all 100 senators voted on it.

I've also tried to keep the site honest about what this data can and can't tell you. A high match score just means similar voting patterns, not an endorsement or a recommendation on how to vote. Real legislation is messy, and a senator can lean your way on a topic overall while still voting _Nay_ on a specific bill because of everything else bundled into it. Showing both the pattern and the individual votes lets you judge for yourself.

## Making it useful after the first five minutes

Most quizzes are fun for five minutes and then you close the tab. I wanted [branches.build](https://branches.build) to stay useful after you finish your tree, and even if you just want to look up what Congress is up to:

- **Active 119th Congress Bills:** Your dashboard highlights bills currently moving in the Senate tied to your priorities, and the Bill Explorer lets you search and filter legislation (linking straight to the roll-call vote once one hits the floor).
- **Senator Explorer:** Browse or search all 100 sitting senators directly to look at their voting records and individual roll calls, even without building a tree first.
- **Senate Attendance:** A public day-by-day calendar and session tracker showing when the Senate actually met, scheduled breaks, and each senator's missed votes.

Your build stays saved locally in your browser, and the public Senate data behind the site refreshes regularly. That way, when you come back later, your matches and bills update to reflect what's actually happening in Congress now.

## Wrapping up

I know we all have biases, myself included, and I've done my best to keep Branches independent, non-partisan, and grounded in public voting records. If you're curious about more of the backstory or how the math works under the hood, I've got a small [blog right on the site](https://branches.build/blog) too.

If you've got a few minutes, go spend your 100 points at [branches.build](https://branches.build), see what archetype you land on, and check who in the Senate actually votes your way. Hopefully it leaves you feeling a little more engaged and better informed about what's moving in Congress today. I'd love to hear what you land on and whether any of your matches surprised you!
