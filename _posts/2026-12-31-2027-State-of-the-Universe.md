---
layout: post
title: "2027 State of the Universe"
date: 2026-12-31
---

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Chakra+Petch:wght@600;700&display=swap" rel="stylesheet">

<style>
/*
 * 0.51.01 release notes: a "tactical readout" skin on top of the site theme.
 * Light mode is the default; [data-theme="dark"] (set by the site's toggle)
 * swaps the palette. Everything is scoped to .rn so the site chrome and the
 * draft's working notes outside the wrapper are untouched.
 */
.rn {
  --rn-accent: var(--accent-color);
  --rn-alt: var(--accent-color-alternate);
  --rn-amber: #a65800;
  --rn-amber-soft: rgba(230, 140, 0, 0.13);
  --rn-line: rgba(0, 0, 160, 0.28);
  --rn-panel: rgba(255, 255, 255, 0.38);
  --rn-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
  /* Chakra Petch is the big "cockpit" face, kept to the hero title and the
     program nameplates. Its D and O are near-identical in capitals, so every
     smaller label uses Barlow Semi Condensed, which keeps them distinct. */
  --rn-brand: "Chakra Petch", "Source Sans Pro", "Trebuchet MS", sans-serif;
  --rn-display: "Barlow Semi Condensed", "Source Sans Pro", "Trebuchet MS", sans-serif;
  counter-reset: rn-fig;
}
[data-theme="dark"] .rn {
  --rn-amber: #f89406;
  --rn-amber-soft: rgba(248, 148, 6, 0.12);
  --rn-line: rgba(255, 250, 205, 0.22);
  --rn-panel: rgba(0, 0, 0, 0.22);
  --rn-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
}

/* ---------- Hero: always dark, like the site header ---------- */
.rn-hero {
  position: relative;
  margin: 0.5rem 0 2.5rem;
  padding: 2rem 1.75rem 2.25rem;
  color: #dadfe1;
  background-image: url("{{ '/assets/images/site/backgrounds/hexellence.png' | relative_url }}"),
    linear-gradient(135deg, #0d1117 0%, #1b2430 60%, #2a2416 100%);
  clip-path: polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 32px 100%, 0 calc(100% - 32px));
  box-shadow: var(--rn-shadow);
  text-align: center;
}
.rn-hero::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 7px;
  background: repeating-linear-gradient(-45deg, #f89406 0 12px, #14171c 12px 24px);
}
.rn-hero-kicker {
  font-family: var(--rn-display);
  font-weight: 600;
  font-size: 0.85rem;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: #f89406;
  margin-bottom: 0.35rem;
}
.rn-hero-title {
  font-family: var(--rn-brand);
  font-weight: 700;
  font-size: clamp(2.4rem, 8vw, 4.2rem);
  line-height: 1;
  color: #fffacd;
  letter-spacing: 0.04em;
  text-shadow: 0 0 18px rgba(255, 215, 0, 0.25);
  margin: 0;
}
.rn-hero-sub {
  font-family: var(--rn-display);
  font-weight: 500;
  font-size: clamp(1rem, 3vw, 1.35rem);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0.6rem 0 0.4rem;
}

/* ---------- Headings ---------- */
.rn h2,
.rn h3,
.rn h4 {
  font-family: var(--rn-display);
  scroll-margin-top: 90px;
}
/* App nameplates */
.rn h2 {
  font-family: var(--rn-brand);
  position: relative;
  margin: 3.25rem 0 1.5rem;
  padding: 0.7rem 1.25rem 0.6rem;
  font-weight: 700;
  font-size: clamp(1.5rem, 4.5vw, 2.1rem);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--rn-accent);
  background: var(--card-color);
  border-top: 3px solid var(--rn-amber);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%);
  box-shadow: var(--rn-shadow);
}
/* Program nameplates carry the program's hex logo */
.rn h2.rn-app {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}
.rn h2.rn-app::before {
  content: "";
  flex: 0 0 auto;
  width: 72px;
  height: 72px;
  background: center / contain no-repeat;
}
#megamek.rn-app::before { background-image: url("{{ '/assets/images/site/icons/launcher/MegaMek.png' | relative_url }}"); }
#megameklab.rn-app::before { background-image: url("{{ '/assets/images/site/icons/launcher/MegaMekLab.png' | relative_url }}"); }
#mekhq.rn-app::before { background-image: url("{{ '/assets/images/site/icons/launcher/MekHQ.png' | relative_url }}"); }
.rn h3 {
  margin: 2.25rem 0 0.9rem;
  padding: 0.15rem 0 0.15rem 0.75rem;
  font-weight: 600;
  font-size: 1.3rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-left: 4px solid var(--rn-amber);
}
.rn h4 {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 1.75rem 0 0.6rem;
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rn-alt);
}
.rn h4::before {
  content: "";
  flex: 0 0 auto;
  width: 0.8em;
  height: 0.9em;
  background: var(--rn-amber);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
.rn h4::after {
  content: "";
  flex: 1 1 auto;
  height: 1px;
  background: var(--rn-line);
}

/* The site's crosshair bullets need Font Awesome's solid weight to draw */
.rn ul li::before {
  font-weight: 900;
  font-size: 0.8em;
  color: var(--rn-amber);
}
/* Bold lead-ins on list points read like readout labels */
.rn li > strong:first-child {
  color: var(--rn-accent);
}
.rn li {
  margin-bottom: 0.3rem;
}

/* Section break: segmented rail */
.rn hr {
  height: 4px;
  margin: 2.75rem 0;
  border: 0;
  opacity: 1;
  background: repeating-linear-gradient(90deg, var(--rn-line) 0 28px, transparent 28px 36px);
}

/* ---------- Callouts ---------- */
.corerules-callout {
  position: relative;
  max-width: 900px;
  margin: 1.75rem auto;
  padding: 1.15rem 1.5rem 1.25rem;
  background-color: var(--card-color);
  border: 1px solid var(--rn-line);
  border-left: 4px solid var(--rn-accent);
  clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);
  box-shadow: var(--rn-shadow);
}
.corerules-callout > :last-child {
  margin-bottom: 0;
}
.corerules-callout-title {
  font-family: var(--rn-display);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--rn-accent);
  margin-bottom: 0.6rem;
}
.corerules-callout.release-warning {
  border-left-color: var(--rn-amber);
  background-image: linear-gradient(var(--rn-amber-soft), var(--rn-amber-soft));
}
.corerules-callout.release-warning .corerules-callout-title {
  color: var(--rn-amber);
}
.corerules-callout.release-warning .release-questions p {
  font-style: italic;
  margin-bottom: 0.35rem;
}

/* ---------- Figures: targeting brackets ---------- */
.corerules-figure {
  counter-increment: rn-fig;
  max-width: 900px;
  margin: 2rem auto;
  padding: 10px;
  background:
    linear-gradient(var(--rn-amber), var(--rn-amber)) left top / 22px 2px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) left top / 2px 22px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) right top / 22px 2px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) right top / 2px 22px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) left bottom / 22px 2px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) left bottom / 2px 22px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) right bottom / 22px 2px no-repeat,
    linear-gradient(var(--rn-amber), var(--rn-amber)) right bottom / 2px 22px no-repeat;
}
.corerules-figure img,
.corerules-figure video {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--rn-line);
  background: #000;
}
.corerules-caption {
  margin: 0.65rem 0 0;
  font-size: 0.92em;
  font-style: italic;
  text-align: center;
}
.corerules-caption::before {
  content: "Fig. " counter(rn-fig) " //";
  margin-right: 0.45rem;
  font-family: var(--rn-display);
  font-style: normal;
  font-weight: 600;
  font-size: 0.85em;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rn-amber);
}

/* ---------- By-the-numbers readout ---------- */
.release-numbers-wrap {
  overflow-x: auto;
  margin: 1.75rem 0;
}
.release-numbers {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid var(--rn-line);
  border-top: 3px solid var(--rn-amber);
  font-variant-numeric: tabular-nums;
  background: var(--rn-panel);
}
.release-numbers caption {
  caption-side: bottom;
  padding-top: 0.55rem;
  font-style: italic;
  text-align: center;
  color: inherit;
  opacity: 0.85;
}
.release-numbers th,
.release-numbers td {
  padding: 0.55rem 0.9rem;
  border-bottom: 1px solid var(--rn-line);
  white-space: nowrap;
}
.release-numbers thead th {
  font-family: var(--rn-display);
  font-weight: 600;
  font-size: 0.85rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-align: right;
  color: var(--rn-accent);
  background-color: var(--card-color);
}
.release-numbers th[scope="row"],
.release-numbers thead th:first-child {
  text-align: left;
}
.release-numbers td {
  text-align: right;
  font-family: var(--rn-display);
  font-weight: 500;
}
.release-numbers tfoot th,
.release-numbers tfoot td {
  font-weight: 700;
  color: var(--rn-accent);
  background-color: var(--card-color);
  border-bottom: none;
}

/* ---------- Thank You panel ---------- */
.rn-thanks {
  margin: 2.5rem 0;
  padding: 0.25rem 1.75rem 1.5rem;
  background-color: var(--rn-panel);
  border: 1px solid var(--rn-line);
  border-top: 3px solid var(--rn-amber);
  clip-path: polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px));
  box-shadow: var(--rn-shadow);
}
.rn .rn-thanks h2 {
  margin-top: 1.25rem;
}
.rn-thanks-sign {
  margin: 1.25rem 0 0;
  text-align: right;
  font-family: var(--rn-display);
  font-weight: 600;
  font-size: 1.15rem;
  letter-spacing: 0.08em;
  color: var(--rn-accent);
}
.rn-thanks-sign::before {
  content: "- ";
}

/* ---------- One more thing: an intercepted transmission ---------- */
.rn-onemore {
  max-width: 720px;
  margin: 2rem auto 1rem;
  padding: 1.25rem 1.5rem 1.4rem;
  color: #ffd27a;
  background-color: #0d1117;
  background-image: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 3px);
  border: 1px solid rgba(248, 148, 6, 0.55);
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px));
  box-shadow: 0 0 18px rgba(248, 148, 6, 0.18);
  text-align: center;
}
.rn-onemore-kicker {
  margin: 0;
  font-family: var(--rn-display);
  font-weight: 600;
  font-size: 0.78rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #f89406;
}
.rn-onemore-title {
  margin: 0.2rem 0 0.9rem;
  font-family: var(--rn-brand);
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fffacd;
}
.rn-onemore-text {
  margin: 0;
  padding: 0;
  background: none;
  border: 0;
  color: inherit;
  font-family: "Courier New", Consolas, monospace;
  font-size: 1rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  text-align: left;
  display: inline-block;
}

/* ---------- Sign-off ---------- */
.rn-signoff {
  margin: 2.5rem 0 1rem;
  text-align: center;
  font-family: var(--rn-display);
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--rn-amber);
}

@media (max-width: 576px) {
  .rn-hero {
    padding: 1.5rem 1rem 1.9rem;
  }
  .rn-hero-kicker {
    font-size: 0.72rem;
    letter-spacing: 0.16em;
  }
  .rn h2 {
    letter-spacing: 0.08em;
  }
  .rn h2.rn-app::before {
    width: 50px;
    height: 50px;
  }
  .corerules-callout {
    padding: 1rem 1.1rem 1.1rem;
  }
}
</style>

<style>
/* State of the Universe additions on top of the release-notes skin */
#mekbay.rn-app::before { background-image: url("{{ '/assets/images/site/mekbay-logo.png' | relative_url }}"); }
.release-numbers.rn-text td { text-align: left; white-space: normal; }
.release-numbers.rn-text thead th { text-align: left; }
.release-numbers.rn-wrap th[scope="row"] { white-space: normal; width: 50%; }
.release-numbers.rn-wrap th, .release-numbers.rn-wrap td { padding-left: 0.6rem; padding-right: 0.6rem; }
.rn-quote {
  max-width: 760px;
  margin: 2rem auto;
  padding: 1.35rem 1.75rem;
  background-color: var(--card-color);
  background-image: linear-gradient(var(--rn-amber-soft), var(--rn-amber-soft));
  border: 2px solid var(--rn-amber);
  box-shadow: var(--rn-shadow);
  font-family: var(--rn-display);
  font-weight: 600;
  font-size: 1.45rem;
  line-height: 1.35;
  text-align: center;
  color: var(--rn-accent);
}
@media (max-width: 600px) { .rn-quote { font-size: 1.2rem; padding: 1rem; } }
.corerules-figure.rn-small { max-width: 540px; margin-left: auto; margin-right: auto; }
</style>

<div class="rn" markdown="1">

<div class="rn-hero">
  <div class="rn-hero-kicker">State of the Universe · December 2026</div>
  <p class="rn-hero-title">2027</p>
  <p class="rn-hero-sub">25 Years of MegaMek</p>
</div>

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2025/2025-02-18-2025-state-of-the-universe/MMek_Awardceremony_finfull.jpg' | relative_url }}"
    alt="Soldiers lined up in a ’Mek hangar for an award ceremony"
  />
</div>

*Written by Hammer for the MegaMek Team*

[MegaMek turns 25](https://sourceforge.net/blog/potm-2003-06/) in February. Last January we closed the State of the Universe by saying we were hopeful we'd have something worth celebrating by the time the 25th came around, and we're happy to say we do. 2026 was the biggest year these projects have ever had, by almost any number you want to pick.

We still call ourselves alpha software, in the sense that we're still developing, adding and refining new features. But you can't be 25 years old, do everything these programs can do, and not ask yourself: maybe we're beta? Version 1.0 is still due before the end of the century. Last year we joked that we might need to pick up the pace a bit, and it turns out we took ourselves seriously.

This is the team's look back at the year: what we built, what we said we'd do and didn't, where the team stands, and what's coming in 2027. If something isn't answered, ask us on [the Discord](https://discord.gg/megamek). First, though, a few words from Hammer about AI, the polls, and why he's staying.

---

## From Hammer

This part's just me, so the opinions are mine and I'm not speaking for anybody else. On December 10, [I stepped down as project lead of MegaMek](/announcements/2026/12/10/Stepping-Down.html), and I meant every word of that post. I said what I needed to say there, so I'm not going to go back over it here. I'd rather tell you where I've landed since then, and what comes next.

After I posted, the messages started coming in, and the ones that really hit home were the ones telling me what MegaMek did for them. I heard from best friends who still play BattleTech together, even though they live thousands of miles apart, and from people who were posted overseas, serving their country, with nobody to play tabletop with. You can't read that many of those and not start asking yourself whether you're doing the right thing. So I've had some time and some distance to think it over.

<p class="rn-quote">I've decided, upon reflection, that I'm not going anywhere.</p>

I'm not going to come charging back in, though. My plan is to return slowly at the beginning of January, and it's going to take me some time to get back up to full speed. The first thing I'll do is take the projects that are basically complete, finish the testing and get them in. I'm not likely to start anything new until near the end of the first quarter, and more realistically the second.

We lost good people in 2026, Illiani among them, and you can't just pick up that kind of development time somewhere else. I'll have lost three or four months of coding myself by the time I'm back up to full speed. So 2027 is going to look different from 2026, and that's alright. We'll build it with the people we have.

I'm still stepping back as project lead. I've been actively involved with these programs longer than anybody else, and a lot of you know my name, so I know people are naturally going to look to me. But I don't want to be seen as the person who makes all the decisions. I want us to talk things through and get there together. The way I'd rather think of it is first among equals, because every one of our developers is a leader. They're my peers, and in plenty of ways they're my betters.

As for AI, here's where I stand. To be honest with you, I still think it's a tool, and for a small team of volunteers it's a force multiplier. It doesn't decide what gets built and it doesn't decide what goes in, because people do both of those. I'm not blind to the rest of it, either. AI is costing people jobs and it's hard on the environment, and it's also helping doctors catch cancers they would've missed. Two things can be true at once. But we're a little project of volunteers making a game, to give people some enjoyment in a world that doesn't have a lot of it right now, and for us I think using it outweighs the risks and the costs.

You do get a say in the parts you can see, though, and that means the portraits and the unit fluff. The portraits are already an optional download. We still plan to take the AI-written fluff out, but we've decided to ask you first. We're planning two polls on our Discord, one for each, and both will give you the same five choices:

- Include it and turn it on by default.
- Include it, but leave it turned off.
- Take it out and offer it as a separate download.
- Take it out and never offer it again.
- I don't mind either way.

The polls are how we'll find out where our players really stand, and we'll decide what happens to the portrait pack and the unit fluff from the results. That decision belongs to the people who play these programs and talk to us on our Discord. It won't be made by whoever shouts the loudest somewhere else.

So I've got one ask for the year ahead, and it's a rule from our Discord: **challenge ideas, never people.** Tell us a feature is bad, or that we've got our priorities backwards, and be as honest as you need to be. And remember that we can disagree without being ignorant and rude to each other, and without anybody being harassed, attacked or threatened. There's a civility to it. You can hate a decision and still be decent to the person who made it, and that's the kind of community I want to come back to.

*Hammer*

---

<div class="rn-thanks" markdown="1">

## Some Thank You's

<div class="corerules-figure rn-small">
  <img
    src="{{ '/assets/images/wiki/first_campaign_mhq/Mmek_Mercpeace_500x350.jpg' | relative_url }}"
    alt="Two MekWarriors shaking hands"
    loading="lazy"
  />
  <p class="corerules-caption">Every year starts with a thank you.</p>
</div>

We say this every year, and every year it's still true. On behalf of the development team, thank you:

- To the creators of [BattleTech](https://battletech.com/), past and present, whose universe and rules give us something worth building.
- To our emeritus developers, whose work made everything we do today possible.
- To the contributors and the Test Pilots, who give their time and keep raising the bar.
- And most of all to our players. Your games, your bug reports and your stories keep these programs alive.

The Test Pilots get a second mention this year, because they carried more of the load in 2026 than ever before. Objectives and Victory Points, for one, was built a piece at a time with them, and every piece was played before the next one started.

One thank-you is new this year. Thank you to everyone behind the Core Rules: the writers, the testers, the playtesters, and everybody in the community whose feedback went into them.

And thank you to Illiani, who led MekHQ. A large share of what you'll read under MekHQ is her work.

</div>

---

## 2026 in Review

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/after-the-battle.jpg' | relative_url }}"
    alt="Salvage crews working among damaged ’Meks and vehicles after a battle"
    loading="lazy"
  />
  <p class="corerules-caption">It was that kind of year.</p>
</div>

We thought 2025 had set the bar pretty high, and then 2026 went right over it. There wasn't one big feature behind that. We had a new tabletop ruleset to build, a new way for you to install the programs, a new release model, and a MekHQ release so large that we gave up trying to describe it in one post.

The team had a big year too. New developers joined, including a new user interface lead and a new lead for the Core Rules work. Over the summer we had more developers working on the projects at once than at any time in their history.

### By the Numbers

A few words you'll see in this section, if they're new to you. A **repository** is where a project's code and its history are kept, and each of our programs has its own. A **commit** is one saved change to the code or the data. It can be anything from a one-line fix to a whole new feature. A **pull request**, or PR, is a set of commits put forward for review. Once another developer has reviewed it, it's merged, which means it becomes part of the program. An **issue** is a bug report or a feature request.

Around **52 people** put commits into our repositories in 2026. Between them they merged **over 1,600 bug fixes** and closed **1,164 bug reports as fixed**. The three programs gained just over **1.5 million lines**, and **438,688 of those lines are tests**. On the other end of all that work, MegaMek, MegaMekLab and MekHQ have now been downloaded **more than 541,000 times** from GitHub since February 2016. The counts are updated every day on our [download stats page](/download-stats.html).

On the content side, we added **890 new unit files**, including **114 new ’Meks**, **106 Advanced Buildings** and **643 infantry units**, along with **962 new planetary system files** and **38 new map boards**. Boards were well down on last year's 433.

Here's the year in commits, merged pull requests and closed issues, one repository at a time.

<div class="release-numbers-wrap">
  <table class="release-numbers">
    <caption>January 1 to mid-December 2026. Data (mm-data) and MekBay got their own repositories in 2025, and the Launcher in 2026.</caption>
    <thead>
      <tr><th scope="col">Repository</th><th scope="col">Commits 2024</th><th scope="col">Commits 2025</th><th scope="col">Commits 2026</th><th scope="col">Merged PRs 2026</th><th scope="col">Issues closed 2026</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">MegaMek</th><td>3,520</td><td>4,708</td><td>5,932</td><td>1,137</td><td>1,287</td></tr>
      <tr><th scope="row">MekHQ</th><td>4,771</td><td>8,265</td><td>7,664</td><td>1,675</td><td>1,612</td></tr>
      <tr><th scope="row">MegaMekLab</th><td>630</td><td>1,418</td><td>902</td><td>234</td><td>127</td></tr>
      <tr><th scope="row">Data (mm-data)</th><td>-</td><td>670</td><td>1,791</td><td>425</td><td>133</td></tr>
      <tr><th scope="row">MekBay</th><td>-</td><td>1,148</td><td>3,396</td><td>102</td><td>115</td></tr>
      <tr><th scope="row">Launcher</th><td>-</td><td>-</td><td>421</td><td>92</td><td>27</td></tr>
    </tbody>
    <tfoot>
      <tr><th scope="row">Total</th><td>8,921</td><td>16,209</td><td>20,106</td><td>3,665</td><td>3,301</td></tr>
    </tfoot>
  </table>
</div>

### Releases

<div class="release-numbers-wrap">
  <table class="release-numbers rn-text">
    <caption>The year's releases</caption>
    <thead>
      <tr><th scope="col">Release</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Headline</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">v0.50.12</th><td>Development</td><td>Mar 28</td><td>Advanced Buildings, prosthetics, temporary crews</td></tr>
      <tr><th scope="row">v0.51.0</th><td>Development</td><td>Jun 6</td><td>Java 21, FrankenMeks, Planetary System Editor</td></tr>
      <tr><th scope="row">v0.51.0</th><td>Milestone</td><td>Jun 23</td><td>Our last Milestone</td></tr>
      <tr><th scope="row">v0.51.00.1</th><td>Core Rules Edition</td><td>Aug 14</td><td>MegaMek only</td></tr>
      <tr><th scope="row">v0.51.01</th><td>Core</td><td>Nov 24</td><td>First Core release, first Launcher release</td></tr>
    </tbody>
  </table>
</div>

*Last year Gradle refused to build anything ending in .08 or .09. This year we had to teach the programs to read a version number with four parts in it. We're starting to think the version numbers are the real final boss.*

### Community Reach

Our Discord finished 2026 with **6,711 members**, up from 5,109 a year earlier. That's over 1,600 new people in a year, and it's more than double the 3,300 we had when we wrote the first of these addresses.

In 2026, people clicked through to megamek.org from Google Search **55,626 times**, from **154 countries and territories**. That's a steady 4,600 or so a month, and Google showed us in search results more than half a million times. Our biggest audiences are the same as ever: the United States, Canada, Germany, the UK and Australia, followed by Russia, Spain and Poland.

Apart from our own names, the thing people type into Google most often to find us is "battletech online". Our new-player guides are pulling their weight too. The first game and first campaign walkthroughs brought in more than 3,000 visits from Google on their own.

### What We Said Last Year

Every time we make a commitment and don't keep it, we take it personally. So here's how we did against what we told you twelve months ago.

#### What We Delivered

- **Java 21.** We said "sometime in the winter of 2026", and it shipped early, in June, with 0.51.0.
- **A new company generator.** It became the Command Generator, one of the biggest pieces of 0.51.01.
- **The Systems Editor.** This one was on our misses list last year, and it came back in 0.51.0 as the Planetary System Editor.
- **Princess back to Blackjack.** Princess got real work on hidden units, artillery and fire control, and then CASPAR came back too, which nobody saw coming last January.
- **TO:AR Advanced Buildings and base defense.** These arrived in MegaMek with 0.50.12, and we reworked them in 0.51.01.
- **"Four or five releases."** We shipped four versions: 0.50.12, 0.51.0, the MegaMek-only 0.51.00.1 and 0.51.01.
- **Blob Crews.** They arrived in March with 0.50.12, under the name temporary crews.
- **MekBay's custom units and MUL files.** Last year these were plans, and both are live now. There's more under MekBay.
- **The big variable.** Last year we said a lot depended on what Catalyst did with the next ruleset. That turned out to be the Core Rules, and they released it. You'll find a whole section on that below.
- **Announcing less.** We said we'd announce less until things were well under way, and we mostly kept to it. The feature highlights only covered work that was already built. The one thing we teased early, Project Tycoon, we've kept to riddles.

#### What We Didn't

Several of these were Illiani's projects, and with her gone, most of them have stopped.

- **The Advanced Character Builder.** We made a little progress on the groundwork, but it isn't finished. It's an integral part of MekHQ, and it was going to be a critical part of some of our future plans. It was Illiani's vision that drove it. This one isn't dead, and Looking Ahead has what happens next.
- **The ranks rework.** It was due to start in January 2027, and for now it's effectively dead. Some of the plans were written down, so we can likely pick it up at some point.
- **The Espionage system.** There's some early work on it in a branch outside the main code. The developer behind it has been on a break from the projects, and we're not sure they're coming back.
- **Better data flow between MegaMek and MekHQ.** Last year we called this the new Damage Manager, which wasn't really the right name. It's post-battle resolution, and it's about improving how game results move back and forth between the two programs. It had some planning, and it was scheduled for 2027 as a project for a few developers. Most of it would have fallen on Illiani, though, and now we don't know.
- **Moving equipment files to YAML.** This is part of a bigger job: getting our equipment out of hard-coded Java and into files you can edit. That's what opens the door to the long-awaited custom equipment. Drake is leading it, and he's also been deep in MekBay. It has to happen at some point, but we don't have an ETA for you.
- **Story Arcs.** These are effectively dead. The developer behind them hasn't returned, and so much code has changed in MegaMek and MekHQ since that there's not much we can pick up. We've recently started the process of pulling the code out of MekHQ. If you're playing one now, keep your original save, and finish it in the version of MekHQ you have today. We're huge fans of Story Arcs, though, and we might see what we can do with them in 2027.
- **Gothic.** We've decided to move it down the priority list. We know Catalyst will keep producing alternate universes like it, and we'd like to support them. But we need to put our resources into the main lines of BattleTech, which means the rules we haven't implemented yet, and Project Tycoon.
- **Java 25.** We've tested it a lot, it's giving us some challenges, and we're staying on Java 21 for now.

---

## BattleTech Core Rules

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2026/2026-07-30-battletech-core-rules-and-the-old-ones/core-products-lineup.png' | relative_url }}"
    alt="The BattleTech Starter Box, Core Box and Core Rulebook"
    loading="lazy"
  />
  <p class="corerules-caption">Catalyst’s new BattleTech line: the Starter Box, the Core Box and the Core Rulebook.</p>
</div>

Catalyst released the BattleTech Core Rules in 2026, and they replace Total Warfare as the heart of the game. We committed in July to implementing them in their entirety and making them the default in MegaMek. Where we can keep an older rule as an option, we do, but some of the old rules just aren't going to survive.

Catalyst considers Total Warfare deprecated, and so do we. MegaMek still carries both, and one drop-down switches between them, but you have to pick one or the other, because the two don't mix.

It's been a fast five months. MegaMek's Core Rules Edition arrived on August 14 as a MegaMek-only release, carrying Phase 1: about 136 rule differences from Total Warfare. 0.51.01 brought more of the rules, walk-on deployment and the first Core errata.

Roundtop, who leads the Core Rules work, laid out where each phase stands in December's [Core Rules road map](/announcements/development/2026/12/16/Hosting-Made-Easier-and-the-Core-Rules-Road-Map.html). Here's the short version.

- **Phase 1, Gameplay.** This one's done, and it's in 0.51.01. It covers everything you need to play a game, from movement and weapons to damage and the charts behind them.
- **Phase 2, Environment and Terrain.** The [first pull request](https://github.com/MegaMek/megamek/pull/10073) for this one, the planetary conditions rules, was opened on December 30, and we expect to have all of Phase 2 in over the coming months. It covers weather, planetary conditions, light, terrain and urban combat.
- **Phase 3, Missions.** We've already started, and you can play the first missions today. The next part picks up later in the first quarter, with a release tentatively planned for the end of it.
- **Phase 4, Battlefield Support and Assets.** We don't have a timeline for this one yet. When Catalyst releases the Core vehicle rules, those come first.

We'll keep going back to refine the earlier phases as we go. If something in Phase 1 looks wrong to you, use the new Report a Bug button and tell us.

If you want the why behind all of this, [BattleTech Core Rules, and the Old Ones](/announcements/development/2026/07/30/BattleTech-Core-Rules-and-the-Old-Ones.html) is where it starts. It was also the post people found most on Google in 2026, ahead of every release announcement.

---

## The Launcher, and How We Release

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/launcher-with-mekbay.webp' | relative_url }}"
    alt="The MegaMek Launcher home screen, with the latest news, launch buttons for MekHQ, MegaMek and MegaMekLab, and a button that opens MekBay"
    loading="lazy"
  />
  <p class="corerules-caption">One window for all three programs, with MekBay a click away.</p>
</div>

For years, the hardest part of MegaMek was getting it installed. You had to find the right Java, unzip everything into the right folder, and move your campaigns across without breaking anything. A lot of new players hit that wall and bounced right off.

The Launcher takes that wall down. It installs MegaMek, MegaMekLab and MekHQ from one place, with Java included, and it'll upgrade them at the press of a button while keeping any older versions you want to hang on to. It runs on Windows, macOS and Linux, and it can bring in the copies you already have. Alitar, our user interface lead, built it, and it shipped with 0.51.01. It's now the main way to get the programs, and it's been downloaded nearly 9,000 times in its first five weeks.

We also have a little teaser for you. The Launcher is getting a brand new splash screen, made just for it, and Florian "SpOoKy777" Mellies is working on it now. You've seen [SpOoKy777's art](https://www.deviantart.com/spooky777) in our programs before, so you know it's going to look great.

<div class="corerules-callout" markdown="1">
<p class="corerules-callout-title">Set up a user folder</p>

This one's a game changer. You can now set a **User directory** in the Launcher's Settings and keep your custom units, camos, portraits, fluff images and fonts in there. Every version you install shares that one folder, so you don't have to copy your custom files across each time you upgrade.
</div>

If you take one thing away from this year, make it this: **the Launcher changes how the programs work.** The install button is nice, but what really matters is what it lets us do after a release is out.

A single release used to be one or two big features and some bug fixes, and now it's thousands of changes. The more we change, the more likely it is that something slips through. Until now, when something did, you lived with it until the next release, three or four months away.

You might remember last January, when a couple of small data bugs turned up in the 0.50.11 Milestone. To fix them, we posted patch files on Discord and asked you to either re-download the whole suite or unzip it over your old folder, carefully, and only for that one release. This November went a lot better. 0.51.01 shipped on November 24, its first patch went out four days later, a second followed on December 5, and a third on December 24. All you had to do for each of them was press a button.

<div class="corerules-callout" markdown="1">
<p class="corerules-callout-title">We can patch now</p>

A bug that breaks your campaign no longer has to wait four months for the next release.
</div>

Small fixes now go to the current release as well as the next one. The groundwork is also in for updates that download only what changed, rather than the whole suite.

The Launcher also came with a new way of releasing. In 2024 the first State of the Universe introduced the Milestone system. Milestones were our way of telling you which development release was safe, and three years later we've retired them in favor of two streams. **Core** releases come every four months, with patches in between. **Experimental** builds come weekly, for the Test Pilots and anyone who wants to help us test. You no longer have to guess which version is the stable one, and you no longer have to choose between old bugs and new ones.

We also added a Report a Bug button to all three programs. It bundles up your logs and opens a pre-filled report, and our issue trackers have never been cleaner. And if you don't want a GitHub account, there's now a special bug reporting channel on [our Discord](https://discord.gg/megamek). We still need the zip file and the same information from you, but it's one less login to have.

The Launcher is now code-signed for both Windows and macOS, which is how your computer knows it really came from us and that nobody has tampered with it. You may still see a warning on Windows for a while, though. Think of the signature as ID and trust as a reputation. Windows can see who we are, but it doesn't know us yet, and [Microsoft says that trust builds](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation) as more people download and install the program safely. That takes time, and there's no way for us to skip the line. The more of you who use it, the sooner those warnings go away.

If you want the full tour, it's in [Feature Highlight: The MegaMek Launcher](/2026/11/02/Feature-Highlight-The-MegaMek-Launcher.html).

---

## MegaMek: The Digital Battlefield
{: #megamek .rn-app}

### What's New in 2026

The Core Rules got most of the attention, but there was a lot more to the year than that. MegaMek shipped in all four releases this year, and every one of them changed how the game plays. We did far too much in 2026 to recap all of it here, so these are strictly the highlights, the ones we're most excited about.

**The bots.** Princess got a lot smarter this year, and CASPAR came back from the dead. Last year we called CASPAR our biggest miss. We've since rebuilt it on top of Princess, so every fix to Princess reaches CASPAR too, and it's now in your hands as an experimental opponent. In head-to-head fighter battles, it finished with more of its force than Princess in 25 of 29 games over a ground map and 28 of 30 on a low-altitude map. Both bots are better at the basics too: crossing water, managing heat, closing to melee, laying minefields, and allowing for weather and gravity. You can tell CASPAR to attack, defend or work it out for itself. Both bots now take orders through the new Bot Control Panel, including artillery fire missions, and both follow the rules of honor: they spare ejected pilots and stop shooting at units that have given up.

**Winning differently.** Objectives and Victory Points arrived in alpha, with a Victory Setup phase, six ways to score, and scanning missions for your scouts. A game no longer has to end when one side is wiped out.

**Boots on the ground.** Infantry fighting inside buildings was rebuilt to the book, and 67 infantry weapons were corrected along the way. The bots know how to fight you for a building too, room by room. Advanced Buildings gave us real fortresses, turrets and gun emplacements, now with crews. Engineers can build bridges, fight fires and dig trenches, bridge-layer vehicles really lay their bridges, and infantry can deploy already dug in.

The platoons themselves got plenty as well. They can carry disposable weapons like LAWs, hit the deck, and pick Standard or Inferno for their SRMs before the battle, and mortar teams can fire indirectly without a spotter. Prosthetic wings mean some of them can even fly. The force generator can give you just the kind of infantry you want, from foot to jump to beast-mounted. Crews can carry armor kits and sidearms that still count after they bail out, which matters more now that the air itself can be tainted or toxic.

Some of the other highlights:

- **Game Master tools** rebuilt, with the GM role granted by a vote, damage edited right on the unit's armor diagram, and new players brought into a game in progress. The GM can order bot units to withdraw or fight to the death, and in alpha, reshape the battlefield mid-game: paint terrain, raise hills, add or flatten buildings, and undo it all.
- **Game Options** rebuilt, with search, help on every option, and a badge showing which book each rule comes from.
- **Fighter squadrons and space.** We've been going back through the squadron rules in *Strategic Operations: Advanced Aerospace Rules*. A critical hit now damages one fighter's weapons and not the whole squadron's, weapon groups can cause critical hits on capital fighters, and squadrons load, launch and join up without coming apart.
- **Off switches that really work.** Turn off your probe, ECM, C3 or Gauss rifle, and it actually stops.
- **Edge** can now save you from jams, breaches, failed ejections and some aerospace criticals.
- **C3 Network Manager.** Drag and drop your networks, and the old limit of two masters is gone.
- **FrankenMeks, trains, prosthetics and cockpit mods**, plus new rules from Mountain Troops and chainsaws to Ghost Targets, climbing and Recon Cameras. You can abandon your ’Mek, and combat vehicles can mount escape pods.
- **New ways to ruin someone's day**: Incendiary LRMs, Magnetic Pulse missiles, EMP mines, tripwires and pitfalls.
- **Force Generation** learned to build Clan Stars and Binaries and ComStar Level IIs properly, on availability data that's been brought up to date. It goes up to Heroic and Legendary skill levels, and one button drops the result into your game. It's the foundation of the Command Generator you'll read about under MekHQ.
- **Better answers at a glance.** An Analysis tab shows a unit's damage by range and direction, one ruler now gives you a side view of the ground between you and your target, and the quirk and pilot ability lists tell you which ones MegaMek really implements. The readout can also show several fluff images per unit. The images themselves will come later, as a separate download.

There's also plenty of work you'll never see. MegaMek alone merged around 550 bug fixes this year, alongside a long run of speed and memory improvements. Double-blind games had been leaking 400 to 600 MB of memory every round, thanks to a change made in 2020, and that's finally fixed. In a 12 against 12 test game with C3 networks, working out Battle Value went from more than a third of the program's processor time to almost nothing, so the bots think a lot faster.

The feature highlights cover the big three properly: [Princess and CASPAR](/2026/11/15/Feature-Highlight-Princess-and-CASPAR-Round-Two.html), [Objectives and Victory Points](/2026/10/23/Feature-Highlight-Objectives-and-Victory-Points.html), and [Boots on the Ground](/2026/10/30/Feature-Highlight-Boots-on-the-Ground.html).

---

## MegaMekLab: The Engineering Bay
{: #megameklab .rn-app}

### What's New in 2026

MegaMekLab didn't get nearly as much attention this year as MegaMek and MekHQ, but it still picked up some big features, and a few of them are things players have been requesting for years. This isn't the full list, just the ones we're excited about.

- **Availability for your custom units.** This is probably the one players have wanted the longest. The new Availability tab lets you say which factions field your design, and how often, and the force generators pick it up. Roll up a force, and your own ’Mek might just turn up in it.
- **Battlefield Support Assets.** Build them, attach them to a unit or make standalone cards, and print them with the rest of your force.
- **Record sheets for your ruleset.** Pick Core Rules or Total Warfare, and the sheet prints to match. ProtoMek sheets were redrawn too, and they're much easier to read.
- **FrankenMeks.** Build a ’Mek from mismatched salvage, then take it into MegaMek.
- **An Analysis tab** in every unit editor, showing your design's damage at each range and in each direction. Swap a weapon and watch the curves change.
- **A sourcebook reference library.** Each unit links to the book it was published in, and from there to the store.
- ***Interstellar Operations* construction**: prosthetics, augmentations, and cockpit modifications like the Direct Neural Interface. Infantry platoons can carry disposable weapons as well.
- **Omnis that behave.** Fixed equipment stays fixed when you edit the pods, which in MekHQ means a pod swap stays a pod swap instead of turning into a full refit.

Add to that new chassis modifications for vehicles and conventional fighters, auto-assigned lifeboats and escape pods for large craft, more than one enhancement on a weapon, and a long list of fixes by unit type. A lot of that work came from a new outside contributor, **WellBattle6**. Thank you.

So where does MegaMekLab go from here? Over the next few years, we're moving all of our programs away from the old Java style that makes them look like a spreadsheet from the year 2000, and toward something much more modern. You can already see it starting to emerge in MekHQ. The goal is one look and feel that lines the programs up with MekBay. It won't be quick, and MegaMekLab will likely be the last of them to make the change. MegaMek and MekHQ get the most use, so they have to come first.

---

## MekHQ: The Command Center
{: #mekhq .rn-app}

### What's New in 2026

When Illiani first left, early in the year, we told you MekHQ would slow down significantly. She was its primary developer, and we expected little more than bug fixes for a while. Then she came back, and by November MekHQ had changed more than half a million lines in a single release cycle. There's simply no way to recap all of that, so here are some of the highlights we're excited about:

- **The Contract Overhaul.** The contract market from 2014 was replaced outright. The new one is built on *Hot Spots: Draconis Reach*, with covert operations, negotiation and five salvage models. Merchants, nobles, local governments and pirates are all hiring now. With 22 contract characteristics and some intel kept from you, two contracts rarely feel the same. Your characters earn reputations of their own, and GMs can write, edit and share contracts inside the market.
- **StratCon rebuilt**, with fewer, larger sectors drawn from the planet's own data, a map you can pan and zoom, deployment orders, facilities you can take, hold or burn, and every scenario template rewritten.
- **The economy rebalanced** around what makes a mercenary command hard to run. That's where last year's talk about the power curve finally landed.
- **The Command Generator**, replacing the old Company Generator, with full combined-arms support.
- **Fabrication**, so your techs can machine their own replacement parts and ammo, and a big rules pass on repairs and refits. Careful salvage takes longer, with far fewer accidents.
- **A roleplay engine** with an in-game journal, and the Warrior's Almanac, a new issue every in-game year.
- **More of the setting.** Faction ultimatums can carry your campaign from the Star League Civil War, through the Exodus, to the birth of the Clans. You can also travel between planets in the same system.
- **New ways for characters to grow and survive**: Natural Aptitudes for every skill, Chassis Familiarity, armor kits and toolkits, and Edge that can cheat death. Same-sex couples can now adopt.
- **Less paperwork.** Every unit keeps its own history of kills, crews, deployments and repairs. Training formations show you their progress, crews and techs have a new assignment screen, and one Administrator role does the work of the old four.
- **A new look**, starting with the interstellar map Alitar rebuilt, and a fully searchable Glossary. Campaign Options were rebuilt with search, and tutorials have started to appear inside the new screens.

And underneath it all, the issue tracker was effectively cleaned out. Apart from a few feature requests, every open MekHQ bug was checked and tested.

That's Illiani's work, and the work of everyone who built it with her, and it tells you how much we've lost. If she'd kept up that pace through 2027, we might've had another release like 0.51.01, maybe even two, along with everything else she had planned. We won't get to see that version of MekHQ now.

From here, MekHQ is primarily in Alitar's hands, with Psikomonkie alongside if and when they return from their break. That's a small crew for a program this size, so expect fixes and smaller improvements first, and bigger projects to take longer.

If you're coming back to MekHQ after a while, start a new campaign. So much has changed that a fresh start is the best way to see it. The details are in [The Contract Overhaul Project](/2026/10/20/Feature-Highlight-The-Contract-Overhaul-Project.html), [Balancing Gameplay and Economics](/2026/11/07/Feature-Highlight-Balancing-Gameplay-and-Economics.html) and [The Command Generator](/2026/11/21/Feature-Highlight-The-Command-Generator.html).

### In the Works: Portraits That Grow Up

There's one more piece of MekHQ we want to tell you about. It's brand new, and it isn't in a release yet. We've been building a portrait builder for MegaMek and MekHQ. It puts a face together from parts, so every person in your campaign can have a portrait of their own. The faces, hair and beards are 3D models from [MakeHuman](https://www.makehumancommunity.org/), a free, open source project for making human characters, and we turned them into portrait parts with [Blender](https://www.blender.org/). It's in testing now, in three open pull requests for [MegaMek](https://github.com/MegaMek/megamek/pull/10069), [MekHQ](https://github.com/MegaMek/mekhq/pull/11691) and [the art](https://github.com/MegaMek/mm-data/pull/888), and we're not putting a date on it.

{% include carousel.html
id="portrait-carousel"
folder="/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/portraits/" %}
<style>#portrait-carousel .slide img { height: 70vh; object-fit: contain; background: #14181c; }</style>
<p class="corerules-caption">The builder window, six people from 16 to 75, three generations of one family, and ten people the builder rolled by itself.</p>

- **Build a face.** You choose the face, hair, facial hair, glasses, hat, scars, tattoos, implants, uniform and background, from 55 people to start with. Randomize rolls a whole new person, and you can hold on to the parts you like.
- **They age.** Someone who's 16 looks like a teenager and grows into their adult face by 22. After that the face changes a little on every birthday, and the hair slowly turns grey.
- **Families look like families.** Children take after the parents they were born to, and relatives almost never end up with the same face. The family tree shows bigger portraits too, so you can see it.
- **The portrait keeps up with the person.** Change someone's role and they keep their face and get the new uniform. Implants show up when they're fitted, and pilots can wear a neurohelmet.
- **It works in MegaMek as well.** Pilots in the lobby can get a random portrait, one at a time or all at once.

---

## MekBay: The Web Evolution
{: #mekbay .rn-app}

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/mekbay-unit-builder.jpg' | relative_url }}"
    alt="MekBay's unit builder, with a new ’Mek design, its armor and slots, and the equipment list"
    loading="lazy"
  />
  <p class="corerules-caption">MekBay’s new unit builder, right in your browser.</p>
</div>

MekBay is the web side of the suite, where you build your forces and play from record sheets in your browser. Here's where it stands, next to what we told you last year. It's had nine times as many forces built, and two and a half times as many people on at once.

<div class="release-numbers-wrap">
  <table class="release-numbers rn-wrap">
    <caption>MekBay in mid-December 2026, next to what we reported last year</caption>
    <thead>
      <tr><th scope="col"></th><th scope="col">End of 2025</th><th scope="col">December 2026</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Forces built</th><td>24,000</td><td>about 218,000</td></tr>
      <tr><th scope="row">Most people on at once</th><td>275</td><td>702</td></tr>
      <tr><th scope="row">Most sessions open at once</th><td></td><td>910</td></tr>
      <tr><th scope="row">People who've spent at least an hour in it</th><td></td><td>about 47,000</td></tr>
      <tr><th scope="row">...and came back in the last 30 days</th><td></td><td>about 13,400</td></tr>
      <tr><th scope="row">Signed-in accounts</th><td></td><td>about 3,300</td></tr>
      <tr><th scope="row">Custom units built (by December 30)</th><td></td><td>about 9,000</td></tr>
    </tbody>
  </table>
</div>

### What's New in 2026

MekBay is the one part of the suite you'll rarely read about on this blog, because it doesn't wait for a release. Drake pushes changes out as they're ready, often within hours of someone asking for them on Discord. Its repository took nearly 3,400 commits this year, which is far more than we can cover here, so these are just the highlights we're excited about.

**Build your own units.** The newest version of MekBay adds unit construction, so you can design custom units right in your browser, on whatever device you have with you, and then use them in your forces alongside everything else. It's the custom unit support we promised last year, and it's the biggest thing to land in MekBay since it launched. You clearly love it, too. There were about 2,000 custom units in mid-December, and by the end of the month there were about 9,000.

**A better electronic record sheet.** A lot of MekBay's players use it at the table, in place of paper. This year Drake put a great deal of work into turn handling for both Classic BattleTech and Alpha Strike: phase and turn tracking, firing straight from the sheet with range modifiers shown, piloting roll modifiers in the turn summary, dice and critical hits rolled inside the sheet, and a screen that stays awake while you play.

**First to the Core Rules.** MekBay had the Core Rules live on July 29, weeks ahead of MegaMek, and they're now its default.

**More for Alpha Strike.** Alpha Strike support arrived just before last year's address. Since then it has gained formations and Special Command Abilities, and printing with a force summary page.

**Forces that know their organization.** MekBay can now generate forces to fit a real formation, a Clan Star or Nova, or an Inner Sphere lance, and it recognizes the formation you've built. Official Force Packs, from the Starter Box and Core Box up, are a click away.

**Find it, own it, share it.** Search got a lot smarter, so you can type in what you're after, ranges included, instead of clicking through filters. The collection manager tracks the minis you own and can hold generated forces to what's on your shelf. When you've built something you like, share it with a link or a QR code.

**Play together.** An Operation saves several forces together, friendly and hostile, so you can load a whole battle in one go, and players have saved 433 of them. Since the summer you can also open a lobby: share a four-character code, and everyone at the table joins with their own device. The host sets the rules and the initiative, players are dragged onto the friendly or hostile side, and everyone shares the same turn. At the busiest moment so far, ten lobbies were running at once.

**Your whole command, on one page.** The TO&E view lays your forces out as an organization chart, grouped the way your unit is actually organized, from a lance up to a regiment. Players have saved 746 of them.

**It talks to the rest of the suite.** Forces load from and save to MegaMek's .mul files, so a force you build in MekBay can come over to MegaMek, and availability now follows the Master Unit List.

Its data refreshes every couple of days, which is faster than any of our desktop releases can manage. If you tried MekBay last year and haven't been back, it's a very different program now. Go and show Drake some love.

Last year we said that, for the record, we had no plans for a web-based MegaMek, and that's still the answer today.

---

## Technical Updates

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/site/splash-repairs.jpg' | relative_url }}"
    alt="Technicians repairing a BattleMek in a repair bay"
    loading="lazy"
  />
  <p class="corerules-caption">Back in the repair bay.</p>
</div>

Now for the stuff that makes the techs happy.

### Java 21

We moved to Java 21 with 0.51.0 in June. That's why the version number jumped: 0.50 was our move to Java 17, and 0.51 is our move to Java 21, so you can tell at a glance when our Java requirement changed. The move itself was pretty straightforward. We'd supported both versions since March, so you had a few months to switch before it was required.

Java 25 is a different story. It's presenting us with some challenges, which is why we're staying with Java 21 for now. Java 21 is supported for years yet, so there's no hurry.

What matters more is that the Launcher has completely changed how we use Java. It comes down to this: if you only need Java to run MegaMek, MegaMekLab and MekHQ, all you need is the Launcher. It brings its own Java and looks after it for you, so when we do move to a newer version, you won't have to do anything. If you have other programs that run on Java, or you install ours by hand, you'll still need Java installed on your computer.

### Hosting Made Easier

"How do I host a game and have my friends connect?" is one of the questions we get asked most. Since March's 0.50.12, MegaMek has had a Network Information screen on the Game menu that shows the host the addresses their friends need, with a Show/Hide button so your home address doesn't turn up on a stream. Since the December 24 patch, MegaMek can also set up the port forwarding on your router for you, using UPnP. It's off by default, and only the host can turn it on. Roundtop covered it in [Hosting Made Easier](/announcements/development/2026/12/16/Hosting-Made-Easier-and-the-Core-Rules-Road-Map.html).

### Our Data

Our data doesn't make many headlines, but it got plenty of work in 2026.

- **Planetary ownership**, brought up to date in 0.51.0 with the [SUCS team on Sarna](https://www.sarna.net/wiki/Information:System_coordinates#External_References), our first refresh since 2022. A second update followed in September and touched 3,174 star systems.
- **New maps**, including the boards from Map Pack Volcanic, a set from SimonLandmine, and two *Gothic* palace boards.
- **New infantry platoons** for the Federated Suns and the Capellans, then for mercenaries, the Periphery and pirates.
- **Availability**, reworked for Clan ’Meks from 3067 to 3160 and Inner Sphere assault ’Meks from 2900 to 3067.
- **Missing sourcebooks**, including five of the FASA Field Manuals and the new Core and Starter boxes.

In June we added a licensing window that you'll see when you first start the programs. It says what's always been true: the suite is unofficial and fan-made, and it isn't a canon source. Units can now list every sourcebook they appear in, and the unit selector can show you canon units only. [Java 21, Version 0.51.0, and a Few Words on Our Data](/2026/06/05/Java-21-Version-0.51.0-and-Our-Data.html) has the rest.

### Under the Hood

Here's what changed under the surface in 2026.

- **Tests.** More than a quarter of the lines we added this year are tests. They run on every change, so an old bug can't quietly come back.
- **Tech debt.** We paid a lot of it down alongside the Core Rules work. Rules that were scattered across the code now live in one place per ruleset, which is what lets Core and Total Warfare sit side by side.
- **Shared settings.** The rebuilt Game Options dialog in MegaMek runs on the same settings framework as MekHQ, so improvements to one reach the other.
- **Campaign upgrades.** Moving a MekHQ campaign to a new version no longer needs step-by-step instructions. MekHQ handles it in game, and backs up your campaign for you first.
- **Release tooling.** Mark a fix for the current release, and our tooling builds the patch version of it for us. That's the plumbing behind the patches we talked about under the Launcher.
- **Docker.** Our dedicated-server image builds itself with each release, both Core and Experimental, and supports user folders for custom content. With Docker installed, you get it straight from GitHub by running `docker pull ghcr.io/megamek/megamek:core`. Swap `core` for `experimental` to get the newest Experimental release, or for a version such as `v0.51.01.17` to match the one your players are on. Our [Docker guide](/dedicated-servers/docker.html) walks you through setting up a server from start to finish, and the scripts we use on our own servers are in [the Docker repo](https://github.com/MegaMek/megamek-docker-image).

---

## Where the Team Is

<div class="corerules-figure rn-small">
  <img
    src="{{ '/assets/images/wiki/first_campaign_mhq/Mmek_Tensediplomacy_500x350.jpg' | relative_url }}"
    alt="Officers facing each other across a negotiating table"
    loading="lazy"
  />
  <p class="corerules-caption">We talk things through.</p>
</div>

### The Team Today

Ten people carry the title of developer on the MegaMek team right now. Five of them are away from the projects, and a sixth is only just easing back in. That leaves four doing the work day to day, and one of those four works almost entirely on our data, the unit files and the rest, and writes very little code. So when it comes to the programs themselves, three people are writing the code.

That isn't as alarming as it sounds, and it's worth explaining how it works. Developers take breaks. They have jobs, families and lives, and when they step away, they keep the title for a while so they can come back without having to start over. Our rule of thumb is six months. If a developer hasn't done anything in that time, we remove them. It's nothing personal, and the door stays open. We just need to keep a firm hand on who has access to the code.

Alongside the developers, we have two outside contributors we call engineers. They aren't on the development team, and they work on whatever interests them. But they've earned a level of trust with us over time, and we trust what they bring.

It also helps to know how the work gets divided, because it isn't handed out. Developers gravitate to a program. Most pick the one they know best, or the one they want to focus on, and a few work across all three. We've never had a master plan that says this program gets that feature in this window. The commitment has always been simpler: get everything done eventually, and fix what comes up along the way. And there's one rule everyone follows.

<p class="rn-quote">If you implement it, you maintain it.</p>

That's why losing a developer hurts more than the number suggests. When someone leaves, the things they built and looked after don't get handed to someone with spare time, because nobody has spare time. That work stops until someone can pick it up.

Most of 2026's work was carried by very few people. Across all of our repositories, three people wrote about three quarters of the year's commits. In the three programs and our data, just two people wrote two thirds. One of those two, Illiani, has left the project. MekBay and the Launcher each rest on one person. A project this size really is held up by a handful of volunteers.

### What It Means for 2027

Things will be slower in 2027 than they were in 2026, because we did 2026 with a bigger team. Being able to patch takes a lot of the pressure off, though. If something is broken, we can fix the release you already have, and let the next one take the time it needs. What that means for the release schedule is under The Big Variables.

For perspective, at its lowest point, years ago, this project had a single active developer, and we came back from that. We've got three committed coders, help on the data and one more easing back in, so we're in much better shape than we were then.

### What We Need

More than anything else, we need Test Pilots. The Test Pilots are the unsung heroes of this project. We started leaning on them about a year and a half ago, and we lean on them more every release. They're a select group of players who play the programs a lot and really get to know them, and when a developer says "can you help me test something?", they're the ones who say yes.

What does it take to be one? The requirements are pretty simple:

- Be an active part of our Discord.
- Be willing to help other players there and on social media, and help people find their answers.
- Show the programs in the best light.
- When a developer asks for help testing something, give it a go. You'll get access to special builds, and mostly we just want you to play them and tell us what you find.

<div class="corerules-callout" markdown="1">
<p class="corerules-callout-title">Want to be a Test Pilot?</p>

If that sounds like you, come and find us on [the Discord](https://discord.gg/megamek).
</div>

### Joining Us

We're always interested in people who want to contribute to the projects, but there's a process, and it has to be followed. We don't just accept developers. You earn your place by showing us you meet everything else in this section, and that starts with being happy to start small, learn the code and grow into the team.

We're also going to be far more selective about the outside contributions we accept. We won't compromise our mission, which is to faithfully recreate the BattleTech experience in a digital environment, and we won't compromise our rules about how and what gets contributed.

We're seeing more and more people with no background in the programs show up out of nowhere and submit code, and we're going to reject it. If you're not willing to take the time to join the community, learn to play BattleTech and talk to the players, then we don't know you, and we're not going to just take whatever you send us. And if you do join, you'll start by writing your code by hand. Our AI rules, which come next, are for established developers only.

### How We Use AI

Right now, every one of our developers uses AI in some capacity, and every program in the project is built with its help in some way. We're going to keep using it. When it helps with the code, it's AI-assisted coding, which means the AI helps a human developer and doesn't replace one. That work is labelled and tested, and our rules call for another developer to review it. In 2026, about 43% of our merged pull requests carried the AI label. We don't take generative AI art, and that isn't changing. The pilot portraits from 2020 came in before that rule, and they're now an optional download. Some of our unit fluff was written with AI too, and what happens to it is in From Hammer, near the top. The full rules are in our [Guidelines for Developer-Led AI Tool Usage](https://github.com/MegaMek/megamek/wiki/Guidelines-for-Developer%E2%80%90Led-AI-Tool-Usage-in-MegaMek).

### Moving Forward

We're the keepers of the code, and it's our job to keep moving these programs forward. MegaMek isn't built the way it was in 2002, and it never stood still. Every year brings new tools and new techniques, and every new version of Java gives us better ways to do things. We can't protect 25-year-old code forever. We have to modernize, and as software development changes, we're going to change with it.

We know AI-assisted development won't sit well with everybody, and neither will our new look and feel. We respect that, but we can't make these programs everything for everybody. Nobody has to update, and the older versions are still on GitHub, free to download and play. [Version 0.49.4](https://github.com/MegaMek/megamek/releases/tag/v0.49.4), from October 2021, was the last release before we used any AI coding tools. If you'd rather go back before the portraits as well, that's [version 0.47.11](https://github.com/MegaMek/megamek/releases/tag/v0.47.11).

### Talking to Us

Criticism is still welcome here. We expect commentary to be honest, and it can be critical, but it also has to be respectful. Our Discord rules already say where the line is, and what's changing is how firmly we'll hold to them. We'll act faster, on Discord, on our social media and in our DMs, and we'll keep weighing up which social media platforms we use at all. We're still an open community, and we still want to talk to you.

---

## Looking Ahead to 2027

<div class="corerules-figure rn-small">
  <img
    src="{{ '/assets/images/site/splash-liftoff.jpg' | relative_url }}"
    alt="A DropShip lifting off from a snowy moon under northern lights"
    loading="lazy"
  />
  <p class="corerules-caption">Next stop, 2027.</p>
</div>

### On the Roadmap

Project Tycoon is going to take up a lot of our resources, probably for the first half of the year. The rest of the Core Rules carries on alongside it, in the order set out in the Core Rules section. The new look carries on too, one program at a time.

Here's what we're looking at for MegaMek in 2027. The work that's basically complete comes first, which means finishing the testing and getting it in.

- **The nuclear weapons rework.** It brings them up to the current rules in *Interstellar Operations: Alternate Eras*. It's written, and it needs code reviews and testing.
- **The Scenario Editor.** This one has been started, and it'll let you build a scenario inside MegaMek instead of typing out a file by hand. It's a very high priority, because finishing it opens the door for us to go back to the Scenario Overhaul in MekHQ, and that's what drives future improvements to StratCon.
- **CASPAR.** The big one is getting CASPAR to play turn over turn, so it's looking ahead and not just at the turn in front of it. That matters even more in double-blind games, where it can't see everything you've got, and we want it to get better at those too. It also needs to get better at playing in space. An airstrike menu and, eventually, Special Command Abilities are on the list as well.
- **Princess.** We'll keep fixing her bugs.
- **Sprayers.** We'd like to finally get them working.

<div class="corerules-callout" markdown="1">
<p class="corerules-callout-title">What about MegaMekLab and MekHQ?</p>

Beyond what we've already promised, we're still determining what's on the list for both MegaMekLab and MekHQ as of the time of this writing.
</div>

Mobile Structures get a different answer this year. We made real progress on them in 2026, and we fully expect them to be supported and playable later in 2027. That's what lets us start looking at Large Naval Craft, and at the unit everybody's been asking for lately, airships. And yes, we still want space-to-surface play, and that one gets the same answer we give every year, which is that it's not coming soon.

### What Happens to What We Promised

We told you a lot was coming after 0.51.01, and since then the team has gotten smaller. So here's where those promises stand.

- **Objectives, and bots that play them.** A lot of the objectives work is already in, and one of the big pieces left is teaching Princess and CASPAR to go after them. We'd hoped to finish these in the first quarter, and the second is more realistic now.
- **Advanced Buildings construction in MegaMekLab.** The same goes for this one.
- **Repair and refit work in MekHQ.** This continues through 2027, and we have about half of what we want done. Still on the list are queuing up repair jobs so your techs move on to the next one by themselves, ordering parts ahead of time for repeated refits, putting several tech teams on one job, and tracking parts for battle armor.
- **Planetary Bases.** For now, we're sticking to fixing what's there.
- **New MekHQ features, like sidearms and running several contracts at once.** These are parked. Apart from the repair and refit work, the focus in MekHQ is largely going to be on bugs while Alitar gets to know the full codebase, and truthfully, we're not sure yet which developers will be coming back to do what.
- **The Scenario Overhaul.** It's completely in limbo, and we need the Scenario Editor finished before we can get back to it. After that, we need to sit down, talk about it and make some plans, and we wouldn't expect to see it until later in 2027.
- **Force Generation 4.** We do want to get to it, but it depends on who we have to do the work.
- **The Advanced Character Builder.** Illiani has graciously decided to hand over the code. Everybody really wants this one, so we're going to look at what's there and work out whether we can get it across the finish line. But we can't commit to when in 2027 we'll be able to do it.

### Bringing Your Players into MekHQ

MekHQ does have one piece of good news. We have a working prototype of a MekHQ that runs over a network. A GM can host the campaign, and the players can connect to it from their own computers. They get read-only access, so they can look around, check on things for themselves and dig through the statistics, but they can't change anything.

<div class="corerules-figure">
  <video controls muted playsinline preload="none" width="2554" height="1526" poster="{{ '/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/networked-mekhq-poster.jpg' | relative_url }}" aria-label="A GM's MekHQ window beside a player's read-only view of the same campaign">
    <source src="{{ '/assets/images/posts/2027/2027-01-07-2027-state-of-the-universe/networked-mekhq.mp4' | relative_url }}" type="video/mp4">
  </video>
  <p class="corerules-caption">The GM is on the left and a player is on the right. When the GM points at something, the player can jump straight to it.</p>
</div>

There's a good reason for that limit, and it's called a concurrency error. That's what happens when two people change the same thing at the same time. Say you assign a tech to fix your *Atlas* at the same moment the GM sends that tech off to work on something else. Both of you think it worked, but MekHQ can only keep one answer, and if it gets that wrong it can damage the campaign. MekHQ was built for one person at a time, and making it safe for a whole group to change things at once is too difficult for us to fix. So the GM makes the changes, and everybody else can see them.

Even so, this is the first time your players will be able to look around the campaign for themselves, more like sitting at a table together than telling the GM, "I need you to go here." It's working today, but it still needs a lot of work and a lot of testing. We'll have more news about it sometime in the first half of 2027.

### The Big Variables

The biggest variable for a volunteer project is always who has the time, and in 2027 that's even harder to predict than usual. After that, it's whatever Catalyst does next with the Core Rules and the books that build on them.

All of that affects how many releases you'll see. We can't guarantee anything, but we're going to aim for three Core releases in 2027, with patches in between when something needs fixing. A lot of it's going to depend on Project Tycoon and how its launch goes. It's part of the first of the three, and if it needs more of our time once it's out, the other two will have to wait.

### 25 Years

February 18 marks 25 years since the first release of MegaMek went up on SourceForge. We've got a couple of ideas for it, and they're all about finding a way for you to tell everyone what MegaMek means to you. We've got some things to sort out first, so we'll tell you more when we're ready.

---

## Closing Reflections

<div class="corerules-figure rn-small">
  <img
    src="{{ '/assets/images/site/Mmek_StrategyMeeting_500x350.jpg' | relative_url }}"
    alt="Officers arguing over a plan around a glowing map table"
    loading="lazy"
  />
  <p class="corerules-caption">Twenty-five years in, and still planning the next move.</p>
</div>

MegaMek started with a conversation between friends. Around February 2001, Ben Mazur was on instant messenger with some old gaming buddies who no longer lived near him, and they got talking about how nice it'd be to play their favorite games together online. So he started a little project that would let them play BattleTech against each other. He worked on it on and off for about a year, and the first release went up on SourceForge on February 18, 2002. The story is in [SourceForge's Project of the Month interview](https://sourceforge.net/blog/potm-2003-06/) from June 2003.

Twenty-five years later, the messages that came in this December were telling the same story, with friends thousands of miles apart who are still playing together. That one idea has grown into a suite of programs built entirely by volunteers, and in 2026 people in more than 150 countries came looking for it.

If you haven't looked at the programs in a while, now's the time. The Launcher makes it easy to get started, and MekHQ is finally starting to lose its 2000s accounting software look, which we admitted last year it still had in places.

And to those of you who've stayed with us through all of it: thank you. Every game you've played, every bug you've reported, and every time you've told us "this doesn't match the rulebook" has helped keep this project alive for 25 years, and we're not going anywhere.

<p class="rn-signoff"><em>Seyla!</em></p>

*Drop by our [Discord](https://discord.gg/megamek) to share your battle stories, report bugs, or talk BattleTech. There's a place for you here.*

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/site/splash-ceremony.jpg' | relative_url }}"
    alt="MekWarriors assembled at an award ceremony"
    loading="lazy"
  />
  <p class="corerules-caption">Here's to the next 25.</p>
</div>

---

## One More Thing

We've been dropping riddles about Project Tycoon for months. Some of you guessed it, and we told you that wasn't it. Sorry about that! It was really hard to deflect the close calls, so a shout-out to Boreas for some dangerously close ones and for keeping us on our toes. Thank you as well to ursur1minorr, who heard about it early and whose first thought was not to spoil it for everybody else. Now it's time we showed you. We consider MegaMek's birthday to be the day the code went live on [SourceForge](https://sourceforge.net/blog/potm-2003-06/), so call this an early present for its 25th. Turn your sound up for this one.

<div class="corerules-figure">
  <video controls playsinline preload="none" width="1600" height="900" poster="/assets/images/megamek-3d/trailer-poster.jpg" aria-label="The Project Tycoon reveal trailer">
    <source src="/assets/images/megamek-3d/trailer.mp4" type="video/mp4">
  </video>
  <p class="corerules-caption"><a href="/tycoon/"><strong>Watched it? Here's everything else you'll want to know.</strong></a></p>
</div>

*Everything in the trailer is alpha, so expect it to look different by the time you get your hands on it.*

---

*The statistics in this post were compiled in the second half of December 2026, from GitHub, Git logs, the SourceForge issue trackers, Google Search Console, our Discord and MekBay's own figures.*

</div>
