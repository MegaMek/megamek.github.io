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

/* Figures - same radius and accent edge as the boxes */
.corerules-figure {
  max-width: 900px;
  margin: 1.75rem auto;
}
.corerules-figure img {
  display: block;
  width: 100%;
  height: auto;
}
.corerules-caption {
  text-align: center;
  font-size: 0.9em;
  font-style: italic;
  margin-top: 0.6rem;
  margin-bottom: 0;
}

/* Screenshots: shown at their own size, with the accent frame */
.corerules-figure-narrow {
  max-width: 575px;
}
.corerules-figure-shot img {
  border: 1px solid var(--accent-color);
  border-radius: 8px;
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

<div class="corerules-figure corerules-figure-narrow corerules-figure-shot">
  <img
    src="{{ '/assets/images/posts/2026/2026-12-16-hosting-made-easier-and-the-core-rules-road-map/network-information.png' | relative_url }}"
    alt="The Network Information screen with the local and public addresses blacked out, UPnP Status Disabled, and a message saying UPnP could not be set up"
  />
  <p class="corerules-caption">The Network Information screen, addresses blacked out. That message is what you'll see if your router won't do UPnP.</p>
</div>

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

*Peace of Blake be with your packets, MekWarrior!*

## Part Two: The Core Rules Road Map

MegaMek 0.51.01 has the first stage of the Catalyst Game Labs Core Rules in it. It's a huge job, so we've broken it into phases. As we work through them, we'll go back and refine the earlier phases where they need it.

Back in July, Hammer laid out the plan in [BattleTech Core Rules, and the Old Ones](https://megamek.org/announcements/development/2026/07/30/BattleTech-Core-Rules-and-the-Old-Ones.html). That post is still the place to go for the why. This one is the where-are-we-now.

<div class="corerules-figure">
  <img
    src="{{ '/assets/images/posts/2026/2026-07-30-battletech-core-rules-and-the-old-ones/core-products-lineup.png' | relative_url }}"
    alt="The BattleTech Starter Box, Core Box, and Core Rulebook"
  />
  <p class="corerules-caption">Want the rules MegaMek is following at your own table? Catalyst has the <a href="https://store.catalystgamelabs.com/products/battletech-starter-box">Starter Box</a>, the <a href="https://store.catalystgamelabs.com/products/battletech-core-box">Core Box</a>, and the <a href="https://store.catalystgamelabs.com/products/battletech-core-rulebook?variant=52285663445280">Core Rulebook</a>.</p>
</div>

### Total Warfare and Core, Side by Side

Right now, both the Total Warfare rules and the Core Rules live in MegaMek and MekHQ. A quick refresher on how that works: open **Game Options**, and the **Rules System** drop-down is on the **Basic** tab. Core is the default. Total Warfare is one click away. Options that don't apply under Core are greyed out rather than hidden, so you can see what's in play at a glance.

Where the two rulesets disagree, we let you choose wherever our architecture allows it. Sometimes it can't.

<div class="corerules-callout corerules-note">
  When a conflict can't be resolved in a way that lets you pick, the Core Rules replace the Total Warfare rule.
</div>

### A Core Rules Refresher

If you play MekHQ or MegaMekLab, 0.51.01 was the first time the Core Rules reached you, so you may have skipped the [Core Rules Release](https://megamek.org/2026/08/14/MegaMek-Core-Rules-Release-0.51.00.1.html) back in August. Here are the parts of it you'll run into at the table.

#### Calls We Made

- **The Bombast Laser fully replaces the old one, under Core and Total Warfare alike.** Its rules changed so much that we couldn't carry both. In the Ranged Attack Phase, a **Charge Laser** button lights up on the bottom menu. Take maximum damage now and wear the +2 to hit, or charge it and fire clean next turn.
- Armor Piercing AC and Precision AC ammo use the new Core shot counts, whichever ruleset you pick.
- Light and Heavy Plasma Rifles are available in every ruleset.
- A unit built with Extended LRMs and Artemis IV works under Total Warfare too.
- Charge with both a Lance and a Shield and the Lance wins, if it's working. You only get the one.
- The half-ammo tick box in the Configure Mek screen works under every ruleset.
- The Weapon Attack Phase is now the **Ranged Attack Phase**, and the Physical Phase is now the **Physical Attack Phase**.

#### Things You'll Want to Know

- Declare MRM Apollo Saturation attacks by right-clicking the hex.
- Changing the ruleset changes which ammunition you can pick in the Configure Mek screen.
- Declare a charge with a shield equipped and you'll be asked whether to raise it.
- Core uses front-loaded initiative.
- Initiative streak compensation is an official optional rule under Core, so it isn't marked Unofficial any more.

#### Options That Grey Out

These Game Options don't apply under Core, so they're greyed out with Core selected, and set the way Core needs them. Pick Total Warfare and they all come back.

- **Flamers per BattleMech Manual.** On.
- **TacOps Minefields / BMM Minefield Support.** On. Core uses Asset minefields, but minefields are meant to exist.
- **(Unofficial) Alternate "Better" MASC/Supercharger**, and its Enhanced version. Off.
- **TacOps Enhanced Missile Defense.** On.
- **TacOps Charge Damage.** Off. Charge damage changes a lot under Core.
- **TacOps Retractable Blades.** On.
- **(Unofficial) Unjam Ultra Autocannons.** Off. UACs don't jam any more.
- **(Unofficial) CASE/CASEII reduces pilot damage on ammo explosion.** Core already does this.
- **TacOps Backward Movement (Expanded).** On.
- **Front load initiative.** On.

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
    <p>Weather, planetary conditions, light levels, terrain, and urban combat, which means how buildings work and how you move on and in them. We're planning this for the release after 0.51.01. One Phase 1 rule waits on it too: Active Probes removing the Fog modifier.</p>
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

Phase 1 is the one you're playing right now. If something in it looks wrong to you, use **Report a Bug** and tell us. That's how the refinements happen. If it's a question about how a Core rule is meant to work, take it to the [Core Rulebook forum](https://www.battletech.com/forums/index.php/board,109.0.html) instead. We're learning these rules alongside everyone else, and we can't hand out rulings.

---

One question off the Discord, and one road map on the table. When the patch lands, go host a game.

Seyla!

---

*For the latest updates, join our [Discord](https://discord.gg/megamek) and follow along with development.*
