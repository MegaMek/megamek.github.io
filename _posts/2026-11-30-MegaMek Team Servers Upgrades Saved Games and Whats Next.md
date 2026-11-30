---
layout: post
title: "MegaMek Team Servers: Upgrades, Saved Games and What's Next"
date: 2026-11-30
tags:
- MegaMek
---

<style>
/*
 * Same frame as the Core Rules posts: 8px radius and an accent-coloured
 * border. Colours come from the site theme variables so light and dark
 * both work.
 */
.corerules-callout {
  background-color: var(--card-color);
  border-left: 4px solid var(--accent-color);
  border-radius: 8px;
  padding: 1.25rem 1.5rem;
  margin: 1.75rem auto;
  max-width: 900px;
}
.corerules-callout p:last-child {
  margin-bottom: 0;
}
</style>

*By Hammer*

## The Short Version

Last night we took all four MegaMek Team servers down for maintenance: SLDF, Hell's Horses,
Blackhearts and Wolverines. They're back up, and all four now run **0.51.01.15 (Core)**. That
includes SLDF, which moved up from 0.51.0, so update your client in the launcher before you join.

Your saved games are now online, each server restarts itself once a day when nobody is playing, and
the [server list](/dedicated-servers/) has had a makeover. Read on for how to save and load a game on
a server, and for what's coming next.

## Why We Did It

The servers were running an old version of their operating system that no longer gets free security
updates. Rather than patch around that, we moved all four onto the current long-term version and
changed how MegaMek runs on them. It now runs from our official Docker image, the same one anyone can
use to host a server. That makes updating to a new MegaMek version quicker, and it means the way we
run our servers is the way we tell you to run yours.

## What Changed on the Servers

- **Your saved games are online.** On the [server list](/dedicated-servers/), click a MegaMek Team
  server's name to browse and download its saves. Saves move to an `archive` folder after 30 days and
  are removed after 90, so download any you want to keep.
- **Saves from older versions are kept.** Each server moved the saves it already had into its archive,
  sorted by the version they were made in.
- **Each server restarts once a day, at 09:00 UTC, but only when nobody is on.** If someone is playing,
  it checks again every 15 minutes, and skips that day if the game is still going. A game in progress
  is never cut off. The first player to join after a restart may wait a minute or two while MegaMek
  loads its units.
- **Updates no longer interrupt games.** The servers install security updates by themselves, and an
  update no longer restarts MegaMek.

<div class="corerules-callout">
  <p><strong>Saves on these servers are public.</strong> Anyone can download them, and a save holds the
  whole game, including any names you typed. MegaMek also saves by itself at the start of every round,
  and those autosaves are public too. <strong>So in a double-blind game, anyone could see the hidden
  units while you play.</strong> Keep that in mind before playing double-blind on a public server.</p>
</div>

## Saving and Loading on a Dedicated Server

These commands are built into MegaMek, so they work on any server running your version. Type them in
the chat box, in the lobby or during a game.

### Save the game on the server

`/save mygame` saves it on the server as `mygame.sav.gz`.

### Load it again later

1. Everyone joins using the **same player names** you had when you saved. MegaMek matches players to
   the save by name.
2. One player types `/load mygame`. If the game restricts commands, observers can't.
3. You pick up where you left off.

### Keep a copy on your own PC

- `/localsave mygame` saves a copy into the `savegames` folder of your own MegaMek. A double-blind game
  can turn this off.
- `/localload mygame` sends that copy from your PC to the server and loads it. It replaces any save on
  the server with the same name. Use it for a save you downloaded from a saves page, or one you made on
  another server.

### Autosaves

MegaMek saves by itself at the start of every round. If a game drops, `/load autosave` takes you back
to the start of the last round.

### Other servers

Everything above about saves pages, the archive and the 30 and 90 days is how **our** servers are set
up. Other servers set their own rules. Some share their saves online and some don't, and they may keep
them for longer or shorter. Ask the server's owner.

A save may not load in a different MegaMek version, so play a game out on the version you started it
on.

## What Changed on the Website

- **The server list follows the new release names.** With 0.51.01 we moved to two kinds of release,
  Core and Experimental, as Illiani explained in the
  [MegaMek Launcher post](/2026/11/02/Feature-Highlight-The-MegaMek-Launcher.html). The list now has a
  Core section, an Experimental section, and Older Releases for servers still on 0.51.0.
- **A Restarts column** shows when each server next restarts, in your own time zone, with a countdown.
- **A Status column** is in place for our servers. More on that below.
- **Retired servers are gone**, and the community server listings are up to date.
- **megamek.games now sends you to megamek.org** for the server guides, so there's one set to keep
  current.

## Running Your Own Server

If you host a server, the [Installation](/dedicated-servers/install.html) and
[Docker](/dedicated-servers/docker.html) guides have been updated. They now come with the scripts we
used on our own servers. On a fresh server, three commands give you what ours have: MegaMek in Docker,
a secure saves page, a daily restart when nobody is playing, and the nightly save clean-up. The guides
also cover upgrading an older server's operating system, which is how we moved ours.

Before you run them, read what they set up and share. The guides say plainly what becomes public, what
goes to outside services, and what gets deleted on a schedule. Every piece can be turned off, either
when you set up or later.

## What's Coming

- **Live status.** A new option lets a server report whether it's in the lobby or mid-game, the round,
  and how many players, bots and observers are on. It shows counts only, never names. It's in
  MegaMek's development code now, and the Status column will light up once a release with it is out.
- **A public Experimental server.** When the first 0.51.02 Experimental build is released,
  **Blackhearts becomes our public Experimental server**. It will be the first to show live status.
  SLDF, Hell's Horses and Wolverines stay on Core.
- **The next 0.51.01 patch** is lined up, and we'll update the servers when it lands. Keep your
  client on the same version as the server you play on.

See you on the servers, MekWarriors.
