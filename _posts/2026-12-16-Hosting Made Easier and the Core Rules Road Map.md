---
layout: post
title: "Hosting Made Easier, and the Core Rules Road Map"
date: 2026-12-16
categories: [announcements, development]
author: Roundtop
tags: [megamek, mekhq, networking, upnp, development, rules, core-rules]
---

<style>
/*
 * Same frame as the Core Rules posts: card background, 8px radius,
 * 4px accent bar on the left. Colours come from the site theme
 * variables so light and dark both work.
 */
.corerules-callout,
.corerules-phase {
  background-color: var(--card-color);
  border-left: 4px solid var(--accent-color);
  border-radius: 8px;
  padding: 1.25rem 1.5rem;
  margin: 1.75rem auto;
  max-width: 900px;
}
.corerules-callout h3 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  font-size: 1.2rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.corerules-callout p:last-child,
.corerules-callout ol:last-child,
.corerules-phase p:last-child,
.corerules-phase ul:last-child {
  margin-bottom: 0;
}
.corerules-note {
  text-align: center;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.55;
}

/* Phase flowchart */
.corerules-phases {
  max-width: 900px;
  margin: 1.75rem auto;
}
.corerules-phase {
  margin: 0 auto;
}
.corerules-phase-label,
.corerules-phase-status {
  display: inline-block;
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-radius: 4px;
  padding: 0.15rem 0.65rem;
}
.corerules-phase-label {
  background-color: var(--accent-color);
  color: var(--background-color);
}
.corerules-phase-status {
  border: 1px solid var(--accent-color);
  margin-left: 0.4rem;
}
.corerules-phase h4 {
  margin: 0.6rem 0;
  font-size: 1.2rem;
}
.corerules-connector {
  text-align: center;
  color: var(--accent-color);
  font-size: 1.5rem;
  line-height: 1;
  margin: 0.5rem 0;
}
</style>

*By Roundtop*

Two things today. The first should put an end to one of the longest-running conversations on our Discord. The second is where the Core Rules stand now that 0.51.01 is out, and what's coming after it.

## Part One: Hosting a Network Game

"How do I host a game of MegaMek and have my friends connect to it?"

It's one of the questions we get asked most. And it almost always turns into a long thread about router settings, IP addresses and port forwarding, with somebody's network security getting nervous along the way.

We wanted to make that easier for you without making it any less safe. So we've made some changes.

### The Network Information Screen

MegaMek has had a **Network Information** screen since 0.51.0. If you haven't found it yet, it's on the **Game** menu.

<!-- Screenshot of the Network Information dialog goes here. -->

For the host, it shows you:

- **Local IP Address.** This is how the devices in your house find your computer. Someone on the same network as you, in the same house say, uses it to connect. It's also the address you need if you set up port forwarding by hand.
- **Public IP Address.** This is how the rest of the world finds your network. It's the one you give to friends who aren't in the room with you, or use to set up DNS forwarding. If an address starts with 192.168 or 10., it's a local one, and it only works inside your house.
- **Game Connected to.** Where you're connected right now. For a host this may say "localhost", but it could also be an IP address or a name like megamek.org.

There's a **Show/Hide** button on the addresses, just in case you're screen sharing or streaming. Nobody needs your home IP address turning up in a stream.

### Coming in the Next Patch: UPnP

UPnP, or Universal Plug and Play, is a router standard that's been around for a couple of decades now. One of the things it does is set up port forwarding for you. That's the link between your public IP address and your computer's local IP address, on the MegaMek port (2346, unless you've changed it). Starting in the next patch, MegaMek supports it, as long as your router does too and has it turned on.

It's off by default. We're not going to open a port on your router unless you ask us to. Only the host can turn it on, and only once you're hosting a game. Click **Enable/Disable UPnP** and MegaMek sets up the mapping. When you leave the game, MegaMek takes it down again. If you'd rather leave it in place, tick **Keep UPnP port mapping after MegaMek exits**.

MegaMek checks with your router every time you open the screen. If the mapping's already there, the status says **Enabled**, and the keep box is ticked for you, so MegaMek won't take down a mapping it didn't set up.

<div class="corerules-callout">
  <h3><i class="fas fa-bolt"></i> So What You're Saying Is...</h3>
  <ol>
    <li>Host a game, then open <strong>Game</strong>, then <strong>Network Information</strong>.</li>
    <li>Click <strong>Enable/Disable UPnP</strong>.</li>
    <li>Show your <strong>Public IP Address</strong>.</li>
    <li>Send that number to your friends.</li>
  </ol>
  <p>If UPnP was able to turn on, they can just connect to you. No other setup needed.</p>
</div>

If it doesn't turn on, your router either doesn't support UPnP or has it switched off. Check your router's settings, or set up port forwarding by hand. Forward port 2346 to the Local IP Address the screen shows you. Give that computer a reserved address in your router, so it doesn't change and break the forward, and let MegaMek through your firewall. Either way, you're no longer digging through command prompts to find the numbers.

The full steps are on the [Installing and Updating]({{ '/installing_and_updating.html#upnp' | relative_url }}) page. And if your network just won't cooperate, you don't have to host at all. Find a game on one of the [community dedicated servers]({{ '/dedicated-servers/' | relative_url }}) instead.

## Part Two: The Core Rules Road Map

MegaMek 0.51.01 has the first stage of the Catalyst Game Labs Core Rules in it. It's a huge job, so we've broken it into phases. As we work through them, we'll go back and refine the earlier phases where they need it.

Back in July, Hammer laid out the plan in [BattleTech Core Rules, and the Old Ones](https://megamek.org/announcements/development/2026/07/30/BattleTech-Core-Rules-and-the-Old-Ones.html). That post is still the place to go for the why. This one is the where-are-we-now.

### Total Warfare and Core, Side by Side

Right now, both the Total Warfare rules and the Core Rules live in MegaMek and MekHQ. Where the two disagree, we let you choose wherever our architecture allows it. Sometimes it can't.

<div class="corerules-callout corerules-note">
  When a conflict can't be resolved in a way that lets you pick, the Core Rules replace the Total Warfare rule.
</div>

### The Phases

<div class="corerules-phases">

  <div class="corerules-phase">
    <span class="corerules-phase-label">Phase 1</span><span class="corerules-phase-status">In 0.51.01</span>
    <h4>Gameplay</h4>
    <p>This is everything you need to play a game of BattleTech: movement, equipment, weapons, attacks, damage, and the charts behind them. It also brought in things like walk-on deployment.</p>
    <p>Just this phase took thousands of lines of code changes and several hundred rule changes. It's in 0.51.01 and every release after it.</p>
  </div>

  <div class="corerules-connector"><i class="fas fa-chevron-down"></i></div>

  <div class="corerules-phase">
    <span class="corerules-phase-label">Phase 2</span><span class="corerules-phase-status">Next release</span>
    <h4>Environment and Terrain</h4>
    <p>Weather, planetary conditions, light levels, terrain, and urban combat, which means how buildings work and how you move on and in them. We're planning this for the release after 0.51.01.</p>
  </div>

  <div class="corerules-connector"><i class="fas fa-chevron-down"></i></div>

  <div class="corerules-phase">
    <span class="corerules-phase-label">Phase 3</span><span class="corerules-phase-status">Started</span>
    <h4>Missions</h4>
    <p>We want to bring in the standard mission systems from the Core Rules, and we've already started. You can play the first missions right now. Some come straight from the Core Rules, and some are mission types of our own. <a href="{{ '/2026/10/23/Feature-Highlight-Objectives-and-Victory-Points.html' | relative_url }}">Objectives and Victory Points</a> covers what's there today.</p>
    <p>The second part of the Missions project picks up later in Q1 2027, and we're tentatively planning a release at the end of Q1. Missions will also tie into the Scenario Project. We're expanding <a href="https://github.com/MegaMek/megamek/issues/9834">Scenario V2</a>, MegaMek's scenario format, so one file can describe a whole battle: who fights, where, on what ground, and how it's won. Alongside it we're building a <a href="https://github.com/MegaMek/megamek/issues/9817">Scenario Editor</a>, so you can make and share scenarios without hand-editing files, then hit <strong>Test Play</strong> to load yours straight into a game. Mission objectives and victory conditions will be something you can set up as a scenario.</p>
  </div>

  <div class="corerules-connector"><i class="fas fa-chevron-down"></i></div>

  <div class="corerules-phase">
    <span class="corerules-phase-label">Phase 4</span><span class="corerules-phase-status">No timeline</span>
    <h4>Battlefield Support and Assets</h4>
    <p>Outside of printing and construction, MegaMek doesn't handle Battlefield Support or Assets at all today. This phase would add them. There's no timeline for it, and when Catalyst releases the Core vehicle rules, those come first.</p>
  </div>

</div>

Phase 1 is the one you're playing right now. If something in it looks wrong to you, use **Report a Bug** and tell us. That's how the refinements happen.

---

One question off the Discord, and one road map on the table. When the patch lands, go host a game.

Seyla!

---

*For the latest updates, join our [Discord](https://discord.gg/megamek) and follow along with development.*
