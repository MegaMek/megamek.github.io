---
layout: page
title: MegaMek 3D
permalink: /tycoon/
description: MegaMek 3D puts the BattleTech board in three dimensions. Videos, screenshots and development updates.
---

{% include rn-style.html %}

<style>
/* MegaMek 3D: the reveal trailer's look. Black ground, white title cards, gold sub-cards, in both site themes. */
main { overflow-x: clip; }
/* No site banner here: the trailer leads, and it already shows the same splash art. */
#header-carousel { display: none; }
main[role=main] > .container.top { margin-top: 0; }
.rn.m3d {
  --rn-accent: #ecbe28;
  --rn-amber: #ecbe28;
  --rn-line: rgba(240, 244, 246, 0.18);
  --accent-color: #ecbe28;
  --accent-color-alternate: #f5d873;
  --text-color: #dfe5e8;
  --card-color: #12181b;
  --background-color: #090c0e;
  color: #dfe5e8;
  background: #090c0e;
  margin: 0 calc(50% - 50vw);
  padding: 4.5rem max(1rem, calc(50vw - 34rem)) 4rem;
}
.rn.m3d > p, .rn.m3d > ul, .m3d-panel > p, .m3d-panel > ul, .m3d-panel > h4 { max-width: 46rem; margin-left: auto; margin-right: auto; }
.rn.m3d a { color: #ecbe28; }
.rn.m3d a:hover { color: #f5d873; }
.rn.m3d ::selection { background: #ecbe28; color: #090c0e; }
.rn.m3d :focus-visible { outline: 2px solid #ecbe28; outline-offset: 3px; }
.m3d-clip a { display: block; }
.m3d-clip a:hover img { outline: 2px solid #ecbe28; }
.m3d-hero { text-align: center; margin-bottom: 1.5rem; }
.m3d-hero h1 { margin: 0 0 0.6rem; }
.rn.m3d .m3d-hero img, .rn.m3d .m3d-card img, .rn.m3d .m3d-gold img, .rn.m3d .m3d-line img {
  display: inline-block; height: auto; margin: 0; border: 0; border-radius: 0; box-shadow: none; background: none;
}
.rn.m3d .m3d-tag img { width: min(27rem, 92%); }
/* Title cards */
.rn.m3d .m3d-card {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;
  min-height: min(34vh, 16rem);
  margin: 5.5rem calc(50% - 50vw) 2.5rem;
  padding: 2.5rem 1.25rem;
  background: radial-gradient(ellipse 60% 75% at 50% 55%, #1c262b 0%, #090c0e 100%);
  border: 0; clip-path: none; box-shadow: none; scroll-margin-top: 4rem;
}
.rn.m3d .m3d-card::before, .rn.m3d .m3d-card::after, .rn.m3d .m3d-gold::before, .rn.m3d .m3d-gold::after { content: none; }
.rn.m3d .m3d-gold { text-align: center; margin: 4rem 0 1.5rem; padding: 0; border: 0; background: none; line-height: 1; }
.rn.m3d .m3d-line { text-align: center; max-width: none; margin-bottom: 2rem; }
.rn.m3d h4 { color: #ecbe28; text-transform: none; font-size: 1.3rem; margin-top: 2.25rem; }
/* Footage */
.m3d-clip { margin: 2.25rem auto 3.25rem; }
.m3d-clip video { display: block; width: 100%; height: auto; max-height: 82vh; background: #000; }
.rn.m3d .m3d-clip img { display: block; width: 100%; height: auto; max-height: none; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
.m3d-clip figcaption { margin-top: 0.7rem; text-align: center; color: #b4bdc2; }
/* Tabs. Without JavaScript these are plain links down one long page. */
.m3d-tabs {
  position: sticky; top: var(--m3d-nav, 4rem); z-index: 5;
  display: flex; flex-wrap: wrap; justify-content: center;
  margin: 2.5rem calc(50% - 50vw) 0; padding: 0 1rem;
  background: #090c0e; border-block: 1px solid var(--rn-line);
}
.rn.m3d .m3d-tabs a {
  padding: 0.95rem 1.25rem; min-height: 2.75rem; color: #dfe5e8; text-decoration: none;
  font-family: var(--rn-display); font-size: 1.05rem; letter-spacing: 0.04em;
  border-bottom: 3px solid transparent; transition: color 160ms ease-out, border-color 160ms ease-out;
}
.rn.m3d .m3d-tabs a:hover { color: #f5d873; }
.rn.m3d .m3d-tabs a[aria-selected="true"] { color: #ecbe28; border-bottom-color: #ecbe28; }
.m3d-panel { scroll-margin-top: 8rem; }
.m3d-panel[hidden] { display: none; }
.rn.m3d .m3d-panel > .m3d-card:first-child { margin-top: 0; }
.rn.m3d .m3d-next { text-align: center; margin: 4rem auto 0; font-family: var(--rn-display); font-size: 1.15rem; }
.m3d-next a { display: inline-block; padding: 0.75rem 1.25rem; }
@media (max-width: 40rem) {
  .m3d-panel { scroll-margin-top: 14.5rem; }
  .m3d-tabs { position: static; display: grid; grid-template-columns: 1fr 1fr; }
  .rn.m3d .m3d-tabs a { text-align: center; padding: 0.8rem 0.4rem; }
}
/* Dates and credits */
.m3d-dates, .m3d-credits { text-align: center; margin: 0 auto 1.5rem; }
.m3d-dates > div { margin-bottom: 1.75rem; }
.m3d-dates dt, .m3d-credits dt { font-family: var(--rn-brand); font-size: 1.15rem; letter-spacing: 0.08em; text-transform: uppercase; color: #ecbe28; }
.m3d-dates dd { font-family: var(--rn-brand); font-size: clamp(1.3rem, 4vw, 2rem); line-height: 1.25; margin: 0.2rem 0 0; color: #f0f4f6; }
.m3d-credits { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 2rem; margin-bottom: 2.5rem; }
.m3d-credits dd { margin: 0.25rem 0 0; }
.rn.m3d .m3d-small { text-align: center; color: #b4bdc2; }
.m3d-updates { list-style: none; padding-left: 0; }
.rn .m3d-updates li::before { content: none; }
.m3d-updates time { display: inline-block; min-width: 7.5rem; opacity: 0.7; }
.m3d-pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); gap: 1.25rem; margin: 2rem 0 2.75rem; align-items: start; }
.m3d-pair .m3d-clip { margin: 0; }
.rn.m3d .m3d-pair img { aspect-ratio: 16 / 10; object-fit: cover; }
@media (min-width: 56rem) { .m3d-pair > .m3d-clip:last-child:nth-child(odd) { grid-column: 1 / -1; width: calc(50% - 0.625rem); justify-self: center; } }
.rn.m3d .m3d-pair video { aspect-ratio: 16 / 9; }
.rn.m3d .m3d-pair img[src*="movement-plan"] { object-position: bottom; }
</style>

<div class="rn m3d" markdown="1">

<div class="m3d-hero">
  <h1><picture><source srcset="/assets/images/megamek-3d/cards/logo-3d.png" media="(prefers-reduced-motion: reduce)"><img src="/assets/images/megamek-3d/cards/logo-3d.webp" alt="MegaMek 3D" width="1100" height="430" style="width:min(26rem,100%)"></picture></h1>
  <p class="m3d-tag"><img src="/assets/images/megamek-3d/tagline-a-new-way.png" alt="A new way to see the game" width="2496" height="99"></p>
</div>

<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1600" height="900" poster="/assets/images/megamek-3d/trailer-poster.jpg" aria-label="The MegaMek 3D reveal trailer">
    <source src="/assets/images/megamek-3d/trailer.mp4" type="video/mp4">
  </video>
  <figcaption>Turn your sound up for this one.</figcaption>
</figure>

We've been teasing Project Tycoon for months, and here it is. If you've watched the video, I'm sure you're wondering what's up. MegaMek is moving to 3D.

You may remember that earlier this year we started experimenting with a graphics library that gave us better isometric terrain. It worked, in a minimal sense, but it wasn't what we wanted. So the team put our heads together, and we've been completely reworking the engine under MegaMek so it can do what you just saw.

For twenty-five years, MegaMek has been a pretty boring top-down game. We did add an isometric view back in 2009, and it's never really worked right. Now we're finally bringing the game forward to what was once the vision. You can swing the camera around, get down behind a ridge, and see for yourself whether that *Awesome* has a shot at you. And after years of you asking to see the rounds as they land, you finally can.

The fun part is that the crunchy part of MegaMek is still under all of this. Movement, to-hit numbers, heat and damage all work the way they do today. We're going to keep adding to the rules too, both the Core Rules and any of the Tactical Operations rules we don't have yet.

**Everything you see on this page is alpha.** That goes for the video, the screenshots and the clips. None of it is final, and we're still building all of this, so some of it will look different by the time you get your hands on it.

**Now, I'm sure everybody's wondering: why meeples?** It's simple. We want to be respectful of the BattleTech IP, the people who hold it, and the imagery that goes with it. We've experimented behind the scenes with low-poly models, and they work, but we're not going to ship them.

So we're asking you to embrace the meeples. They're really quite fun, and we've got some interesting ideas for them, like gouging the damage right out of them, and better ways to show who and what they are.

{% assign m3d_address = site.posts | where: "title", "2027 State of the Universe" | first %}
{% if m3d_address %}
This is only one part of what we've been up to, and you can read about the rest of it in our [2027 State of the Universe]({{ m3d_address.url | relative_url }}).
{% endif %}

Here's some of what's in it today:

- **A battlefield you can look around.** You can take the camera from high above the map right down into the woods, where the trees are actual trees and the grass moves in the wind.
- **Your maps come along.** The maps you already have convert when you load them, and there's a new 3D map editor for when you want to build your own.
- **The weather you set is the weather you see.** Your planetary conditions now drive the light, the wind and whatever's falling out of the sky, so if you pick a moonless night, expect to have trouble seeing.
- **Combat you can watch.** Every shot, kick and death from above plays out on the board at whatever speed you like, and if you put enough artillery into a building you'll get to watch it come down hex by hex.
- **A new look from the first screen.** We rebuilt the start screen, the lobby, the settings and the in-game displays to match the new board.
- **Still the tabletop.** If you'd rather play from straight above, one key takes you to a Tactical View with flat unit icons, and you can stay there for the whole game.

<nav class="m3d-tabs" aria-label="MegaMek 3D">
  <a href="#battlefield">Battlefield</a>
  <a href="#playing">Playing in 3D</a>
  <a href="#fighting">Forces and Combat</a>
  <a href="#editor">Map Editor</a>
  <a href="#videos">Videos</a>
  <a href="#dates">Dates and Questions</a>
</nav>

<section class="m3d-panel" id="battlefield" markdown="1">

<h2 class="m3d-card" id="the-battlefield"><img src="/assets/images/megamek-3d/cards/the-battlefield.png" alt="The Battlefield" width="1139" height="70" style="width:min(36.8rem,100%)"></h2>

<h3 class="m3d-gold" id="hills-and-cliffs"><img src="/assets/images/megamek-3d/cards/hills-and-cliffs.png" alt="Hills and cliffs" width="777" height="48" style="width:min(20.6rem,100%)"></h3>

A one-level change is now a slope, and a big drop is a rock face with rubble at the bottom of it. You'll think differently about standing a ’Mek on the edge of one.

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/grassland.jpg"><img src="/assets/images/megamek-3d/grassland.jpg" alt="A lake below a rock cliff, with grassy hills and scattered trees" width="1600" height="869" loading="lazy"></a>
  <figcaption>The hills roll down to the lake on one side and drop straight off a cliff on the other, so pick your route carefully.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/rock-arch.jpg"><img src="/assets/images/megamek-3d/rock-arch.jpg" alt="A sandstone mesa between two rapids, with a natural rock arch over the water" width="1600" height="687" loading="lazy"></a>
  <figcaption>Rapids have cut this mesa off on both sides, and the only thing left spanning the water is an old sandstone arch.</figcaption>
</figure>
</div>

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/stepped-hills.jpg"><img src="/assets/images/megamek-3d/stepped-hills.jpg" alt="A grassy hill rising in steps beside a road" width="1600" height="884" loading="lazy"></a>
  <figcaption>Every step in this hillside is one level, so you can work out your climb without hovering over a single hex.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/rocky-outcrop.jpg"><img src="/assets/images/megamek-3d/rocky-outcrop.jpg" alt="A rocky outcrop with grass on top, standing on open ground" width="1404" height="873" loading="lazy"></a>
  <figcaption>If I had a sniper to hide, the top of this outcrop is the first place I’d look.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="woods-and-water"><img src="/assets/images/megamek-3d/cards/woods-and-water.png" alt="Woods and water" width="867" height="48" style="width:min(23.0rem,100%)"></h3>

Woods are made of trees now, in several species, and cold worlds get snowy ones. The grass moves when the wind blows. Rivers have currents and rapids, you can see the bottom in the shallows, and units leave a wake when they wade through. Farmland gets rows of crops, and marsh gets reeds and standing water.

<figure class="m3d-clip" style="max-width:54rem">
  <a href="/assets/images/megamek-3d/forest-waterfall.jpg"><img src="/assets/images/megamek-3d/forest-waterfall.jpg" alt="A river running through forest and over two waterfalls" width="1600" height="1413" loading="lazy"></a>
  <figcaption>This river winds down through heavy forest and goes over two waterfalls before it gets to the bottom.</figcaption>
</figure>

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/falls-stream.jpg"><img src="/assets/images/megamek-3d/falls-stream.jpg" alt="Water dropping from a raised pool into a stream" width="1600" height="884" loading="lazy"></a>
  <figcaption>When the ground drops a level, the river spills over the edge and carries on downstream.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/falls-and-river.jpg"><img src="/assets/images/megamek-3d/falls-and-river.jpg" alt="A waterfall filling a pool below it, with buildings nearby" width="1600" height="895" loading="lazy"></a>
  <figcaption>Those falls have filled a pool of their own at the bottom, right where somebody decided to put their buildings.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/river-crossing.jpg"><img src="/assets/images/megamek-3d/river-crossing.jpg" alt="A wide river with sandy banks and a road bridge over it" width="1600" height="900" loading="lazy"></a>
  <figcaption>With only one bridge across a river this wide, both sides are going to want to get there first.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/river-forest.jpg"><img src="/assets/images/megamek-3d/river-forest.jpg" alt="A river running past thick forest" width="1600" height="900" loading="lazy"></a>
  <figcaption>Pull the camera back and you can follow the river through miles of thick forest.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/farmland.jpg"><img src="/assets/images/megamek-3d/farmland.jpg" alt="Crop fields, a barn and a road beside a river" width="1600" height="900" loading="lazy"></a>
  <figcaption>Somebody worked hard on these fields, and your assault lance is about to walk straight through them.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="ice-and-magma"><img src="/assets/images/megamek-3d/cards/ice-and-magma.png" alt="Ice and magma" width="719" height="48" style="width:min(19.1rem,100%)"></h3>

Ice cracks and has ragged edges. Lava glows through its crust or runs, depending on what the map calls for. You can also have the whole lot on one map, if you're feeling mean.

<figure class="m3d-clip" style="max-width:54rem">
  <a href="/assets/images/megamek-3d/fire-and-ice.jpg"><img src="/assets/images/megamek-3d/fire-and-ice.jpg" alt="A small map with a snowy crater of lava, green slopes, a lake and a burning hex" width="1800" height="1349" loading="lazy"></a>
  <figcaption>We threw just about every kind of terrain we have onto one small map to see how it held up, then set part of it on fire.</figcaption>
</figure>

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/lava-field.jpg"><img src="/assets/images/megamek-3d/lava-field.jpg" alt="Lava running between rocky ridges with palms on them" width="1326" height="953" loading="lazy"></a>
  <figcaption>Lava runs through the low ground here, so anybody taking the shortcut had better have the heat sinks for it.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/snow-on-mars.jpg"><img src="/assets/images/megamek-3d/snow-on-mars.jpg" alt="A snow-covered mesa with a dome and landing pad on red ground" width="1450" height="687" loading="lazy"></a>
  <figcaption>Snow has settled on top of the mesa while the ground below it stays bare and red.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="other-worlds"><img src="/assets/images/megamek-3d/cards/other-worlds.png" alt="Other worlds" width="667" height="48" style="width:min(17.7rem,100%)"></h3>

BattleTech has a lot of planets, and they shouldn't all look like the same field. The tropics get palms, Mars gets mineral coral where the woods would be, and there are giant crystals and glowing fungi for the stranger places. Airless moons get bare rock and a sky full of stars.

<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/lunar-base-night.jpg"><img src="/assets/images/megamek-3d/lunar-base-night.jpg" alt="A moon base with lit windows and rooftop tanks on dark cratered ground" width="1084" height="674" loading="lazy"></a>
  <figcaption>The lights are on at this lunar base, and they’re about the only friendly thing for miles.</figcaption>
</figure>

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/fungal-ridge.jpg"><img src="/assets/images/megamek-3d/fungal-ridge.jpg" alt="Blue and purple ground with tall red fungi and two units" width="1600" height="798" loading="lazy"></a>
  <figcaption>On this world the woods are giant fungi, and some of them stand about as tall as the ’Meks walking between them.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/fungal-lasers.jpg"><img src="/assets/images/megamek-3d/fungal-lasers.jpg" alt="Units trading laser fire on blue and purple ground, with red fungi around them" width="1600" height="554" loading="lazy"></a>
  <figcaption>A firefight breaks out among the fungi, and the lasers light up the ground as they cross it.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/fungal-skyline.jpg"><img src="/assets/images/megamek-3d/fungal-skyline.jpg" alt="Units on blue and purple ridges running to the horizon" width="1600" height="702" loading="lazy"></a>
  <figcaption>These ridges run all the way to the horizon, which gives you plenty of places to lose a scout.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/cactus-hills.jpg"><img src="/assets/images/megamek-3d/cactus-hills.jpg" alt="Battle armor and a red unit on desert ground with cactus and palms" width="1600" height="798" loading="lazy"></a>
  <figcaption>An <em>Atlas</em> has wandered into the desert, and the battle armor has already noticed.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="cities-and-bases"><img src="/assets/images/megamek-3d/cards/cities-and-bases.png" alt="Cities and bases" width="796" height="48" style="width:min(21.1rem,100%)"></h3>

Buildings go up floor by floor, to whatever height the rules give them, so a row of light houses and a Castle Brian no longer look like cousins. When a unit goes inside, you'll see its outline through the walls. Hits leave marks, and when a building finally comes down it goes a hex at a time, in a cloud of dust.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/city-collapse-poster.jpg" aria-label="A missile hits a city and the buildings collapse in a cloud of dust">
    <source src="/assets/images/megamek-3d/city-collapse.mp4" type="video/mp4">
  </video>
  <figcaption>One missile hits the middle of a city, and you can watch the buildings come down all around it.</figcaption>
</figure>

<figure class="m3d-clip" style="max-width:48rem">
  <a href="/assets/images/megamek-3d/city.jpg"><img src="/assets/images/megamek-3d/city.jpg" alt="City buildings of different heights around a tall tower" width="1176" height="991" loading="lazy"></a>
  <figcaption>This is what a city looks like before anybody starts shooting at it, with every building standing at the height the map gives it.</figcaption>
</figure>

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/city-blocks.jpg"><img src="/assets/images/megamek-3d/city-blocks.jpg" alt="A dense city seen from above, running off in every direction" width="1600" height="900" loading="lazy"></a>
  <figcaption>This city runs off in every direction, and clearing it block by block would take you all night.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/towers.jpg"><img src="/assets/images/megamek-3d/towers.jpg" alt="Office towers and flat-roofed blocks around city streets" width="1306" height="1080" loading="lazy"></a>
  <figcaption>Bring the camera in low and the towers close in around you.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/courtyard.jpg"><img src="/assets/images/megamek-3d/courtyard.jpg" alt="A red unit in a courtyard between heavy stone buildings" width="1600" height="798" loading="lazy"></a>
  <figcaption>This <em>Griffin</em> has walked into a courtyard with heavy stone buildings on all sides, and I suspect the pilot is starting to regret it.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/town-canal.jpg"><img src="/assets/images/megamek-3d/town-canal.jpg" alt="A small town with a canal, bridges and several units" width="1600" height="758" loading="lazy"></a>
  <figcaption>The canal splits this town down the middle, so whoever holds the bridges gets to decide how the fight goes.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/canal-street.jpg"><img src="/assets/images/megamek-3d/canal-street.jpg" alt="A green unit beside a road and a canal" width="1600" height="798" loading="lazy"></a>
  <figcaption>A few streets over, one ’Mek has found itself a quiet spot beside the canal.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/refinery.jpg"><img src="/assets/images/megamek-3d/refinery.jpg" alt="A fuel tank and refinery beside a road" width="1600" height="884" loading="lazy"></a>
  <figcaption>We’d like to ask everyone very nicely not to shoot the fuel tank.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/refinery-close.jpg"><img src="/assets/images/megamek-3d/refinery-close.jpg" alt="A rusty fuel tank with pipes running to industrial buildings" width="1600" height="725" loading="lazy"></a>
  <figcaption>We also know our players, so we fully expect somebody to shoot the fuel tank.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/landing-pads.jpg"><img src="/assets/images/megamek-3d/landing-pads.jpg" alt="Landing pads and base buildings on grassland" width="1600" height="884" loading="lazy"></a>
  <figcaption>Your VTOLs finally have somewhere proper to land, with helipads laid out beside the base.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/castle-wall.jpg"><img src="/assets/images/megamek-3d/castle-wall.jpg" alt="A long dark fortress wall with towers on red ground" width="1600" height="884" loading="lazy"></a>
  <figcaption>This fortress wall runs right across the Martian desert, and getting past it is going to be your problem.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/mars-hangar.jpg"><img src="/assets/images/megamek-3d/mars-hangar.jpg" alt="A hangar between fenced walls on red ground" width="1600" height="884" loading="lazy"></a>
  <figcaption>The hangar sits behind its own fence, which should slow an assault ’Mek down for about a second.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="weather-and-light"><img src="/assets/images/megamek-3d/cards/weather-and-light.png" alt="Weather and light" width="908" height="48" style="width:min(24.1rem,100%)"></h3>

Set your planetary conditions and that's what you get. Rain wets the ground, snow falls, sandstorms roll through, and everything that can bend does so in the direction the game says the wind is blowing. A moonless night is properly dark, right up until somebody fires a PPC. If you're fighting in vacuum there's no weather at all, so you'll just have the stars for company.

<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/canyon-dusk.jpg"><img src="/assets/images/megamek-3d/canyon-dusk.jpg" alt="A waterfall and pool beneath cliffs at dusk" width="1600" height="952" loading="lazy"></a>
  <figcaption>The sun is going down over canyon country, and the cliffs are already throwing their shadows across the pool.</figcaption>
</figure>

<figure class="m3d-clip" style="max-width:48rem">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1080" height="810" poster="/assets/images/megamek-3d/meeple-sneak-poster.jpg" aria-label="Unit pieces on a desert map while dust blows past">
    <source src="/assets/images/megamek-3d/meeple-sneak.mp4" type="video/mp4">
  </video>
  <figcaption>A lance uses the blowing dust to creep up on somebody who hasn’t noticed them yet.</figcaption>
</figure>


<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/lava-beach.jpg"><img src="/assets/images/megamek-3d/lava-beach.jpg" alt="A dark beach and green water below rocky hills" width="1326" height="987" loading="lazy"></a>
  <figcaption>Late in the day the light drops low across the beach and the water turns a deep green.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/lava-base.jpg"><img src="/assets/images/megamek-3d/lava-base.jpg" alt="A base and landing pads between a waterfall and a pool of lava" width="1600" height="760" loading="lazy"></a>
  <figcaption>Whoever built this base got a lovely view of the waterfall, and then must have noticed the lava on the other side.</figcaption>
</figure>
</div>

<p class="m3d-next"><a href="#playing">Next: Playing in 3D</a></p>

</section>

<section class="m3d-panel" id="playing" markdown="1">

<h2 class="m3d-card" id="playing-in-3d"><img src="/assets/images/megamek-3d/cards/playing-in-3d.png" alt="Playing in 3D" width="939" height="70" style="width:min(30.3rem,100%)"></h2>

Here's a whole game against the bot, start to finish. It's about six and a half minutes, and it'll tell you more about how this plays than I can.

<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="770" poster="/assets/images/megamek-3d/gameplay-poster.jpg" aria-label="A full recorded game against the bot">
    <source src="/assets/images/megamek-3d/gameplay.mp4" type="video/mp4">
  </video>
  <figcaption>This runs from loading the map right through to the last shot, though we didn’t record any sound for it.</figcaption>
</figure>

You click a hex to plan a move, add waypoints if you want them, and drag to set your facing. A ghost of your unit stands where you'll end up, so there's no more counting twice to be sure.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/move-plan-poster.jpg" aria-label="A unit’s move being plotted across fungal ground, then carried out">
    <source src="/assets/images/megamek-3d/move-plan.mp4" type="video/mp4">
  </video>
  <figcaption>You plot the whole path first, and once you’re happy with it your unit walks it on the board.</figcaption>
</figure>

If you can't do something, the panel tells you why. Fighters get their own panel over a ground map, with thrust, velocity, altitude and how much further you have to fly before you can turn. When it's time to shoot, you'll see your to-hit numbers, what the heat will do to you, and lines to whatever you're aiming at. Line of sight can be checked between any two hexes, with the modifiers spelled out.

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/movement-plan.jpg"><img src="/assets/images/megamek-3d/movement-plan.jpg" alt="The movement panel for a prone unit with no gyro, with a menu of other actions open" width="1160" height="1138" loading="lazy"></a>
  <figcaption>This ’Mek has lost its gyro and can’t stand back up, and the panel tells you so instead of leaving you to guess.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/target-lines.jpg"><img src="/assets/images/megamek-3d/target-lines.jpg" alt="Colored lines running between three units on a rocky hillside" width="1555" height="900" loading="lazy"></a>
  <figcaption>The colored lines show you who’s shooting at whom, which helps a lot once a fight gets messy.</figcaption>
</figure>
</div>

Graphics quality can be Low, Medium or High, or you can set the shadows, water, terrain and grass yourself. There's a Classic setting too, with a much simpler board for older computers.

<h2 class="m3d-card" id="enhanced-imaging"><img src="/assets/images/megamek-3d/cards/initiate-enhanced-imaging.png" alt="Initiate Enhanced Imaging" width="1828" height="70" style="width:min(46rem,100%)"></h2>

If you grew up on the BattleTech cartoon, you've been waiting since 1994 for this one. Turn on the Enhanced Imaging Display and the ground, buildings and trees become green wireframes on a black background, while your ’Meks light up with the heat they're carrying. Blue means a unit is running cool, and the closer it gets to white, the hotter it is. Units that don't track heat glow a steady warm color instead, and your tactical overlays stay on top of it all.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/enhanced-imaging-poster.jpg" aria-label="Three units on a paved road, shown normally, then as heat signatures in a green wireframe world">
    <source src="/assets/images/megamek-3d/enhanced-imaging.mp4" type="video/mp4">
  </video>
  <figcaption>Switch it on and you can tell at a glance which of these three ’Meks has been running hot.</figcaption>
</figure>

<h2 class="m3d-card" id="a-new-lobby"><img src="/assets/images/megamek-3d/cards/a-new-lobby.png" alt="A New Lobby" width="912" height="70" style="width:min(29.4rem,100%)"></h2>

A new board in front of the old lobby would've looked odd, so the start screen, lobby, game options and settings have all been rebuilt to match. You can change your keys, pick a color-blind palette, turn the motion down, and make the whole interface bigger. The new lobby is still alpha too, so what you see here isn't the final look.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="748" poster="/assets/images/megamek-3d/transport-lobby-poster.jpg" aria-label="Units being loaded into a DropShip’s bays on the lobby’s Transport screen">
    <source src="/assets/images/megamek-3d/transport-lobby.mp4" type="video/mp4">
  </video>
  <figcaption>Loading a <em>Leopard</em> is a lot easier when each bay shows you what fits and how much room you’ve got left.</figcaption>
</figure>

<p class="m3d-next"><a href="#fighting">Next: Forces and Combat</a></p>

</section>

<section class="m3d-panel" id="fighting" markdown="1">

<h2 class="m3d-card" id="your-forces"><img src="/assets/images/megamek-3d/cards/your-forces.png" alt="Your Forces" width="875" height="70" style="width:min(28.3rem,100%)"></h2>

The name comes from the board game pieces. MegaMek has thousands of units, and every one of them already has art. Turning that art into a piece that stands on the board means nobody's favorite gets left behind, and your camo comes along with it.

Infantry and battle armor show up as groups of figures, and the group shrinks as it takes losses. Battle armor will ride on a ’Mek, hop off, and swarm somebody else's.

<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/meeple-woods.jpg"><img src="/assets/images/megamek-3d/meeple-woods.jpg" alt="A camouflaged unit piece standing in light woods, its hex outlined" width="1757" height="795" loading="lazy"></a>
  <figcaption>This meeple is standing in light woods and wearing its camo, so you can see how your own colors would look out on the board.</figcaption>
</figure>

<h2 class="m3d-card" id="combat"><img src="/assets/images/megamek-3d/cards/combat.png" alt="Combat" width="543" height="70" style="width:min(17.5rem,100%)"></h2>

You've always had to read the report to find out what happened, and now you get to watch it play out in front of you. Lasers, PPCs, autocannons, Gauss rifles and missiles each look like what they are, and so do the punches, the kicks and death from above. Space battles work as well, WarShips and all.

You can slow it to half speed, run it at up to four times, or skip straight to the results. If you missed something, pick it out of the log and play it again.

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/piloting-rolls.jpg"><img src="/assets/images/megamek-3d/piloting-rolls.jpg" alt="Two units side by side, each with a passed piloting roll shown above it" width="943" height="680" loading="lazy"></a>
  <figcaption>Piloting rolls now pop up over the unit making them, so you’ll know who kept their feet without digging through the report.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/critical-table.jpg"><img src="/assets/images/megamek-3d/critical-table.jpg" alt="A unit’s critical hit table and the battle report open beside the board" width="1600" height="931" loading="lazy"></a>
  <figcaption>When a hit gets through the armor, you can open the critical table right beside the board and see exactly what you’ve lost.</figcaption>
</figure>
</div>

<h2 class="m3d-card" id="damage"><img src="/assets/images/megamek-3d/cards/damage.png" alt="Damage" width="549" height="70" style="width:min(17.7rem,100%)"></h2>

<p class="m3d-line"><img src="/assets/images/megamek-3d/cards/and-yes-there-will-be-sound-effects.png" alt="And yes, there will be sound effects." width="1819" height="58" style="width:min(48.3rem,100%)"></p>

We're still working on the sound effects, and we don't have any samples we're ready to share yet.

The ground remembers what you did to it. Hits leave craters and burns, a big enough blast flattens the grass, and fires light up whatever's next to them while the smoke drifts off downwind.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/artillery-poster.jpg" aria-label="Artillery rounds throwing up dirt in a field, ending in a huge fireball">
    <source src="/assets/images/megamek-3d/artillery.mp4" type="video/mp4">
  </video>
  <figcaption>The first few rounds only throw up dirt, but the last one is a lot bigger, and I don’t think the farmer’s insurance covers it.</figcaption>
</figure>

<p class="m3d-next"><a href="#editor">Next: Map Editor</a></p>

</section>

<section class="m3d-panel" id="editor" markdown="1">

<h2 class="m3d-card" id="a-new-map-editor"><img src="/assets/images/megamek-3d/cards/a-new-map-editor.png" alt="A New Map Editor" width="1284" height="70" style="width:min(41.5rem,100%)"></h2>

The maps you already have will still work. They convert when you load them, and the trees and parked cars that used to be painted on become things standing on the board.

<figure class="m3d-clip" style="max-width:54rem">
  <a href="/assets/images/megamek-3d/classic-map.jpg"><img src="/assets/images/megamek-3d/classic-map.jpg" alt="A large existing map with rivers, woods and a walled edge shown in 3D" width="1600" height="1040" loading="lazy"></a>
  <figcaption>This is one of the maps you already have, and all we did was load it.</figcaption>
</figure>

You can also build your own in 3D, and the map makers among you are going to lose some evenings to this. Shape the ground, paint it, drag out roads, rail lines and walls, then place your buildings and scenery. Start from a blank map or a random one, or scan in a paper map and trace over it.

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/editor-build-poster.jpg" aria-label="A Mars map gaining craters, buildings and a long wall, sped up">
    <source src="/assets/images/megamek-3d/editor-build.mp4" type="video/mp4">
  </video>
  <figcaption>Watch a whole Martian base go up from an empty map, sped up so you’re not here all day.</figcaption>
</figure>

<figure class="m3d-clip">
  <video class="m3d-loop" controls muted loop playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/editor-town-poster.jpg" aria-label="A blank grass map filling up with roads, buildings, hills and a waterfall, sped up">
    <source src="/assets/images/megamek-3d/editor-town.mp4" type="video/mp4">
  </video>
  <figcaption>It took about ten minutes to turn this blank field into a town, and we’ve squeezed that into twenty seconds.</figcaption>
</figure>


<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/falls-island.jpg"><img src="/assets/images/megamek-3d/falls-island.jpg" alt="A waterfall and river with one water hex about to be placed" width="1600" height="884" loading="lazy"></a>
  <figcaption>You lay a river one hex at a time, and watch the banks and the waterfall take shape as you go.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/mars-base.jpg"><img src="/assets/images/megamek-3d/mars-base.jpg" alt="A finished base on Mars with a wall, craters and domes" width="1600" height="884" loading="lazy"></a>
  <figcaption>Here’s how that Martian base turned out once the wall, the domes and a few craters were in.</figcaption>
</figure>
</div>

<p class="m3d-next"><a href="#videos">Next: Videos</a></p>

</section>

<section class="m3d-panel" id="videos" markdown="1">

<h2 class="m3d-card" id="more-to-watch"><img src="/assets/images/megamek-3d/cards/more-to-watch.png" alt="More to watch" width="1109" height="70" style="width:min(35.8rem,100%)"></h2>

Here's the rest of what we've been recording lately. None of these have sound, and we've left the rough edges in.

<h3 class="m3d-gold" id="fights"><img src="/assets/images/megamek-3d/cards/fights.png" alt="Fights" width="297" height="48" style="width:min(7.9rem,100%)"></h3>

<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/tank-fight-poster.jpg" aria-label="Tanks and a Griffin fighting between large stone buildings">
    <source src="/assets/images/megamek-3d/tank-fight.mp4" type="video/mp4">
  </video>
  <figcaption>Tanks and a <em>Griffin</em> spend eight and a half minutes hunting each other through the streets of a city.</figcaption>
</figure>

<div class="m3d-pair">
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/fungal-fight-poster.jpg" aria-label="Units trading fire on blue and purple ground">
    <source src="/assets/images/megamek-3d/fungal-fight.mp4" type="video/mp4">
  </video>
  <figcaption>A pair of <em>Mad Cats</em> go hunting among the giant fungi.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/desert-fight-poster.jpg" aria-label="Battle armor jumping toward an Atlas in the desert, then swarming it">
    <source src="/assets/images/megamek-3d/desert-fight.mp4" type="video/mp4">
  </video>
  <figcaption>A Point of Elementals decides to take on an <em>Atlas</em> up close.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/city-fight-poster.jpg" aria-label="Weapons fire between units among roads, rivers and buildings">
    <source src="/assets/images/megamek-3d/city-fight.mp4" type="video/mp4">
  </video>
  <figcaption>Two sides trade fire across the canals, with a whole town caught in the middle.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="872" poster="/assets/images/megamek-3d/aerospace-flight-poster.jpg" aria-label="A fighter’s move being planned and flown over a red canyon map">
    <source src="/assets/images/megamek-3d/aerospace-flight.mp4" type="video/mp4">
  </video>
  <figcaption>A <em>Cheetah</em> pilot plans a run over the red canyons and then flies it.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/space-battle-poster.jpg" aria-label="Two groups of capital ships trading fire on a space map">
    <source src="/assets/images/megamek-3d/space-battle.mp4" type="video/mp4">
  </video>
  <figcaption>Two groups of WarShips slug it out in open space, with no terrain for anybody to hide behind.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="800" height="500" poster="/assets/images/megamek-3d/unit-destroyed-closeup-poster.jpg" aria-label="A unit piece blowing apart beside a lake">
    <source src="/assets/images/megamek-3d/unit-destroyed-closeup.mp4" type="video/mp4">
  </video>
  <figcaption>This <em>Archer</em> had a very bad turn beside the lake.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="the-land"><img src="/assets/images/megamek-3d/cards/the-land.png" alt="The land" width="434" height="48" style="width:min(11.5rem,100%)"></h3>

<div class="m3d-pair">
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/waterfall-poster.jpg" aria-label="Water pouring over a wide cliff into a pool">
    <source src="/assets/images/megamek-3d/waterfall.mp4" type="video/mp4">
  </video>
  <figcaption>This is the biggest waterfall we’ve made so far, and we may have got a bit carried away.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="1084" poster="/assets/images/megamek-3d/lava-poster.jpg" aria-label="The camera moving over a volcanic map with flowing lava, palms and a beach">
    <source src="/assets/images/megamek-3d/lava.mp4" type="video/mp4">
  </video>
  <figcaption>The camera flies over the lava fields and comes down at the beach on the far side.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/cliffs-poster.jpg" aria-label="The camera moving around a rocky cliff beside a road">
    <source src="/assets/images/megamek-3d/cliffs.mp4" type="video/mp4">
  </video>
  <figcaption>Take a slow swing around a cliff to see how the rock looks from every side.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/top-down-poster.jpg" aria-label="Units moving on a map seen from straight above">
    <source src="/assets/images/megamek-3d/top-down.mp4" type="video/mp4">
  </video>
  <figcaption>This is the same 3D board with the camera pointed straight down, for anybody who misses the old view.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="big-explosions"><img src="/assets/images/megamek-3d/cards/big-explosions.png" alt="Big explosions" width="683" height="48" style="width:min(18.1rem,100%)"></h3>

<div class="m3d-pair">
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/nuclear-poster.jpg" aria-label="A missile hits a city, the buildings collapse, a mushroom cloud rises, and only rubble is left">
    <source src="/assets/images/megamek-3d/nuclear.mp4" type="video/mp4">
  </video>
  <figcaption>Somebody brought a nuke to a city fight, and there isn’t much of the city left afterward.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/artillery-poster.jpg" aria-label="Artillery rounds landing in a field beside a river, ending in a huge fireball">
    <source src="/assets/images/megamek-3d/artillery.mp4" type="video/mp4">
  </video>
  <figcaption>An artillery barrage walks its way across some poor farmer’s field.</figcaption>
</figure>
</div>

<h3 class="m3d-gold" id="setting-up"><img src="/assets/images/megamek-3d/cards/setting-up.png" alt="Setting up" width="499" height="48" style="width:min(13.2rem,100%)"></h3>

<div class="m3d-pair">
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="720" poster="/assets/images/megamek-3d/lobby-tour-poster.jpg" aria-label="Units being searched for and added to a force in the new lobby">
    <source src="/assets/images/megamek-3d/lobby-tour.mp4" type="video/mp4">
  </video>
  <figcaption>You can search for your units and build your force without ever leaving the new lobby.</figcaption>
</figure>
<figure class="m3d-clip">
  <video controls playsinline preload="none" width="1280" height="686" poster="/assets/images/megamek-3d/game-start-poster.jpg" aria-label="A map finishing loading, then units entering from the edge">
    <source src="/assets/images/megamek-3d/game-start.mp4" type="video/mp4">
  </video>
  <figcaption>The map finishes loading, and then the tanks come rolling in from the edge.</figcaption>
</figure>
</div>

<p class="m3d-next"><a href="#dates">Next: Dates and Questions</a></p>

</section>

<section class="m3d-panel" id="dates" markdown="1">

<h2 class="m3d-card" id="when"><img src="/assets/images/megamek-3d/cards/when-you-can-play-it.png" alt="When You Can Play It" width="1571" height="70" style="width:min(50.7rem,100%)"></h2>

<dl class="m3d-dates">
  <div><dt>Today</dt><dd>Playable. Not yet public.</dd></div>
  <div><dt>Q1 2027</dt><dd>Experimental release</dd></div>
  <div><dt>March 2027</dt><dd>MegaMek 0.60.0, the full release</dd></div>
</dl>
<p class="m3d-small">Dates are targets and may change.</p>

You can already play a whole game in it, from the first screen to the last shot. We've just kept the code tucked away until we were ready to show you. In Q1 the code moves into our experimental branch, and that's your first chance to try it. You'll get it through the Launcher: turn on **Show Experimental releases** in the settings, and it'll show up alongside the version you already have. Just remember it's a test build, so things will break, and we'll want you to tell us when they do.

The full release is most likely in March, as MegaMek 0.60.0. That keeps us on our usual schedule, and it'll be our next big release. It's a big enough change to earn a major version jump, which is why the next Core release is 0.60.0 and not 0.51.02.

This is Drake's work first and foremost. He started it in September, and it's more than 2,800 commits deep.

<h2 class="m3d-card" id="questions"><img src="/assets/images/megamek-3d/cards/questions.png" alt="Questions" width="697" height="79" style="width:min(22.5rem,100%)"></h2>

#### I don't want 3D. Can I play from the top down?

Yes, and you can stay there all game. Press **T**, or pick Tactical View from the menu, and you're looking straight down at flat icons. Moving, shooting and watching the results all work from up there.

If you'd like it simpler again, go to **View > Renderer > Classic**. Put that together with Tactical View and it's as close as you'll get to the board you know today.

<div class="m3d-pair">
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/tactical-battle.jpg"><img src="/assets/images/megamek-3d/tactical-battle.jpg" alt="A battle seen from straight above, with round unit icons, labelled hexes and buildings shown as shaded blocks" width="1659" height="1366" loading="lazy"></a>
  <figcaption>This fight is being played in Tactical View, with flat icons and the hexes labelled the way you’re used to.</figcaption>
</figure>
<figure class="m3d-clip">
  <a href="/assets/images/megamek-3d/classic-top-down.jpg"><img src="/assets/images/megamek-3d/classic-top-down.jpg" alt="The same battle on a simpler desert board from straight above, with range lines around a selected unit" width="1627" height="1089" loading="lazy"></a>
  <figcaption>Here’s that fight again on the Classic board, which strips things back even further for older computers.</figcaption>
</figure>
</div>

There's one catch for now. The game doesn't remember your choice, so every game opens in 3D and you'll have to press T again. We're going to fix that so it does remember.

#### Can I use the old interface?

No. In 0.60.0, the new start screen, lobby and board replace the old ones, and there won't be a switch to bring them back. We'd rather you heard that from us now than found out in March. If you'd rather stay where you are, hang on to your copy of 0.51.01. It'll still run, but you'll only be able to play online with people who are on 0.51.01 too.

#### What will my computer need?

If it's from the last ten years or so, you're most likely fine. The game needs graphics that support Vulkan. If yours can do Vulkan 1.2 you're covered, and that works out to one of these:

- **A graphics card from 2012 or newer.** That's a GeForce GTX 600 or a Radeon HD 7000 series card, or anything after them.
- **Built-in graphics from 2017 or newer.** If yours is Intel, anything from the 6th generation Core chips on (the 6000 series) will do, even if it's a little older than that.

Keep your graphics driver up to date as well. Without Vulkan the new version won't start at all, and that goes for Tactical View and the Classic board too. Those are the numbers as they stand today, and they could move a little before the full release.

Going by Steam's numbers, fewer than 1 in 100 Windows machines get left out, and nearly all of those are old Intel Haswell computers with no separate graphics card. If that's yours, I'm sorry. Supporting it would mean building a second graphics engine and then fixing bugs in both, and we had to draw the line somewhere.

#### Can I pick which graphics card it uses?

Yes, if you're on a Windows laptop with both built-in graphics and an NVIDIA card. The game asks which one you'd like the first time you start it, and you can change your mind later under Display in the Client Settings. It'll need a restart to switch over. On anything else, it uses the card your system picks.

#### Does it work on Mac and Linux?

Yes. We've tested it on Windows, Mac and Linux.

On a Mac, the Vulkan driver comes with the game, so there's nothing extra to install. If your Mac can run MegaMek today, moving to Vulkan shouldn't lock it out. All the trouble we had with OpenGL, the older graphics system we tried first, was on Macs, so the move should help there.

#### Will there be 3D models, or can I add my own?

We're sticking with meeples, and we won't be shipping 3D models. Whether you'll be able to bring in your own isn't decided yet, and we do have some concerns about it.

#### Where does the art come from?

Most of our ground and building textures are free, openly licensed ones, and these are the two places we get them:

- **[Poly Haven](https://polyhaven.com/textures)**, free under [CC0](https://polyhaven.com/license). They say in [their FAQ](https://polyhaven.com/faq) that they don't use generative AI.
- **[ambientCG](https://ambientcg.com/)**, free under [CC0](https://docs.ambientcg.com/license/). They have a page on [how their textures are made](https://docs.ambientcg.com/creation-methods/).

Others are our own, made from photos or by mixing textures together. The unit sprites are made by hand, by Deadborder and other artists over the years, and MegaMek builds each meeple from its unit's sprite. If you want to see how it's done, or try one yourself, there's a guide on our wiki: [How to draw MegaMek Sprites the Deadborder way](https://github.com/MegaMek/megamek/wiki/How-to-draw-MegaMek-Sprites-the-Deadborder-way).

#### Did you use AI to write the code?

It follows our usual practices. Right now, every one of our developers uses AI in some capacity. When it helps with the code, that work is labelled and tested, and our rules call for another developer to review it. You can read the full rules in our [Guidelines for Developer-Led AI Tool Usage](https://github.com/MegaMek/megamek/wiki/Guidelines-for-Developer%E2%80%90Led-AI-Tool-Usage-in-MegaMek).

#### Will it work with MekHQ?

Yes, by the full release. It might not in the experimental version, so I wouldn't point your favorite campaign at it just yet.

#### Will it come to phones and tablets?

The new code gives us the opportunity to explore mobile options. We're not ready to say any more about that yet, so please don't read it as a promise.

#### Can I play with someone on an older version?

No, but that's nothing new. Everybody in a game has always needed to be on the same version.

{% assign m3d_updates = site.tags['megamek-3d'] %}
{% if m3d_updates and m3d_updates.size > 0 %}
<h2 class="m3d-card" id="updates"><img src="/assets/images/megamek-3d/cards/updates.png" alt="Updates" width="586" height="70" style="width:min(18.9rem,100%)"></h2>

<ul class="m3d-updates">
{% for post in m3d_updates %}
  <li><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%b %-d, %Y" }}</time> <a href="{{ post.url | relative_url }}">{{ post.title }}</a></li>
{% endfor %}
</ul>
{% endif %}

{% comment %} To add an update: write a normal blog post and give it the tag megamek-3d. This section appears by itself once there's one to show. {% endcomment %}

<h2 class="m3d-card" id="credits"><img src="/assets/images/megamek-3d/cards/credits.png" alt="Credits" width="520" height="70" style="width:min(16.8rem,100%)"></h2>

<dl class="m3d-credits">
  <div><dt>Coders</dt><dd>The MegaMek Team</dd></div>
  <div><dt>Artist</dt><dd>Saxarba</dd></div>
  <div><dt>Testers</dt><dd>Radar</dd><dd>Lanceman</dd><dd>Chomusake____</dd><dd>dgorsman</dd><dd>Mishra</dd><dd>Roundtop</dd><dd>SimonLandmine</dd></div>
</dl>

Want to help test it when the time comes? Join us on [Discord](https://discord.gg/megamek).

</section>

</div>

<script>
/* Tabs: each one has its own address, such as /tycoon/#editor, and Back works. */
(function () {
  var bar = document.querySelector('.m3d-tabs');
  var tabs = Array.prototype.slice.call(bar.querySelectorAll('a'));
  var panels = tabs.map(function (tab) { return document.querySelector(tab.hash); });
  bar.setAttribute('role', 'tablist');
  tabs.forEach(function (tab, index) {
    tab.id = 'tab-' + panels[index].id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
  });
  function fitBar() {
    var top = document.querySelector('.navbar');
    if (top) { bar.style.setProperty('--m3d-nav', top.offsetHeight + 'px'); }
  }
  function show(index) {
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      if (!on) { panels[i].querySelectorAll('video').forEach(function (video) { if (!video.paused) { video.dataset.auto = '1'; video.pause(); } }); }
      panels[i].hidden = !on;
    });
  }
  /* Finds the tab for the address, including links to a heading inside a tab. */
  function fromAddress(scroll) {
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    var index = target ? panels.findIndex(function (panel) { return panel.contains(target); }) : -1;
    if (index < 0) { if (!location.hash) { show(0); } return; }
    show(index);
    if (!scroll) { return; }
    var spot = panels.indexOf(target) >= 0 ? bar.previousElementSibling.getBoundingClientRect().bottom - document.querySelector('.navbar').offsetHeight : target.getBoundingClientRect().top - 140;
    window.scrollTo({ top: window.scrollY + spot, behavior: 'instant' });
  }
  bar.addEventListener('keydown', function (event) {
    var step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    var at = tabs.indexOf(document.activeElement);
    if (!step || at < 0) { return; }
    event.preventDefault();
    var next = tabs[(at + step + tabs.length) % tabs.length];
    next.focus({ preventScroll: true });
    next.click();
  });
  show(0);
  fitBar();
  if ('ResizeObserver' in window) { new ResizeObserver(fitBar).observe(document.querySelector('.navbar')); }
  window.addEventListener('load', fitBar);
  window.addEventListener('hashchange', function () { fromAddress(true); });
  fromAddress(true);
}());
/* Short clips play only while they're on screen, and never if the reader has asked for less motion. */
(function () {
  var clips = document.querySelectorAll('.m3d-loop');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting) {
        if (!video.dataset.stopped) { video.play().catch(function () {}); }
      } else if (!video.paused) {
        video.dataset.auto = '1';
        video.pause();
      }
    });
  }, { threshold: 0.4 });
  clips.forEach(function (video) {
    /* A pause the reader makes sticks. */
    video.addEventListener('pause', function () {
      if (video.dataset.auto) { delete video.dataset.auto; } else if (!video.ended) { video.dataset.stopped = '1'; }
    });
    video.addEventListener('play', function () { delete video.dataset.stopped; });
    watcher.observe(video);
  });
}());
</script>
