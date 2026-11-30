/*
 * MegaMek's Universe Explorer: the section bar, the Factions section, the Wars and alliances section and the
 * "Try it" panel of the Contracts section.
 *
 * Reads rat/data/universe/universe.json.gz, built from MegaMek/mm-data by .github/scripts/build_universe_data.py. The
 * bundle holds every faction, command and diplomacy file with every key as written and every value as text. This
 * file never drops a key: a faction's page ends with an "All fields" table that lists each one, known here or not.
 *
 * The Units section is rat.js. The two share only the page address: this file owns "sec" and "fac", rat.js owns the
 * rest and keeps these when it rewrites the address ("war" too, the entry open on the timeline). The year is rat.js's "year", so both sections agree on it.
 */
(() => {
  'use strict';

  const root = document.getElementById('ratx');
  const DATA_URL = root.dataset.data || 'data/';
  const MM_DATA_FILE = 'https://github.com/MegaMek/mm-data/blob/main/';
  // Camo pictures stay in mm-data and are fetched from it when a camo strip is opened
  const MM_DATA_RAW = 'https://raw.githubusercontent.com/MegaMek/mm-data/main/';
  const GROUPS = ['Inner Sphere', 'Clans', 'Periphery', 'Minor and other'];
  const DEFAULT_YEAR = 3151;
  const FIRST_YEAR = 2100;
  const LAST_YEAR = 3160;
  const CAMO_FIRST_SHOWN = 48;

  const $ = (id) => document.getElementById(id);
  const esc = (text) => String(text).replace(/[&<>"']/g,
    (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

  // ---------------------------------------------------------------- what each key and tag means
  // Checked against megamek.common.universe.Faction2 and FactionTag, and mekhq.campaign.universe.Faction.
  const KEY_NOTES = {
    key: 'The faction\'s code. Era files, unit files and saved games name the faction by it.',
    name: 'Its name. Later names are in nameChanges.',
    sucsCodes: 'Its codes in the SUCS star-map data. Used by the tool that imports that data. An empty list means none is known.',
    nameChanges: 'The year a new name starts, and the name.',
    aliases: 'The year, and another code this same faction went by after a rename. Not used for mergers of two factions.',
    capital: 'Its capital world.',
    capitalChanges: 'The year the capital moved, and the new capital.',
    yearsActive: 'When it exists. Not set means it always exists.',
    successor: 'The faction that follows it.',
    tags: 'Labels the game reads. Each one is explained under Tags above.',
    color: 'Its colour on the star map.',
    icon: 'Its logo, a file in data/images/universe/factions.',
    iconChanges: 'The year the logo changes, and the new file.',
    logo: 'An older key for the logo. The game reads icon first.',
    logoChanges: 'An older key for logo changes.',
    background: 'The background picture for its force icons, in data/images/force/Pieces/Backgrounds.',
    backgroundChanges: 'The year that background changes, and the new file.',
    camos: 'Its default camo: a folder, or one picture, in data/images/camo.',
    camosChanges: 'The year the default camo changes, and the new folder or picture.',
    nameGenerator: 'Which name lists give its people their random names.',
    eraMods: 'One number per era, from the Age of War on. MekHQ adds it to repair, refit and maintenance rolls. A year past the end of the list uses the last number.',
    ratingLevels: 'Its equipment rating scale, lowest first. Not set: it uses a parent faction\'s scale. One value: it sits at that level of the parent\'s scale.',
    fallBackFactions: 'The factions it borrows from when it has no data of its own, such as unit availability. Tried in this order.',
    preInvasionHonorRating: 'Its honour rating before the Clan Invasion.',
    postInvasionHonorRating: 'Its honour rating after the Clan Invasion.',
    formationBaseSize: 'How many units make its smallest formation: a lance, a Star or a Level II. Not set: its parent\'s value, else 5 for a Clan and 4 for anyone else.',
    formationGrouping: 'How many formations make the next size up, such as lances in a company. Not set: its parent\'s value.',
    rankSystem: 'Which rank table its people use. Not set: CLAN for a Clan, SLDF for anyone else.',
    factionLeaders: 'Its leaders over time.',
    usesMercenaries: 'The year, and whether it hires mercenaries from then. MekHQ checks it when it picks employers and targets for contracts.',
    aresConventionsSignatory: 'The year, and whether it follows the Ares Conventions from then. Not set means it does not.',
  };
  const TAG_NOTES = {
    IS: 'Inner Sphere.',
    PERIPHERY: 'Periphery.',
    DEEP_PERIPHERY: 'Deep Periphery.',
    CLAN: 'A Clan.',
    PIRATE: 'Pirates.',
    MERC: 'A major mercenary band.',
    TRADER: 'A major trading company.',
    SUPER: 'A super power, such as the Terran Hegemony or the first Star League.',
    MAJOR: 'A major power, such as a Great House or an Inner Sphere Clan.',
    MINOR: 'Limited to one star system, or part of one planet.',
    SMALL: 'An independent world or small state.',
    REBEL: 'In rebellion against its parent faction.',
    INACTIVE: 'Not openly acting in politics or war, like ComStar before the Clan Invasion.',
    ABANDONED: 'Stands for empty space.',
    CHAOS: 'Stands for space with no single government.',
    GENERATED: 'Made on the fly for one campaign.',
    HIDDEN: 'Hidden from view in the game.',
    SPECIAL: 'A code not meant for players to pick.',
    PLAYABLE: 'A campaign can be played as this faction.',
    NOBLE: 'An independent noble.',
    PLANETARY_GOVERNMENT: 'An independent planetary government.',
    CORPORATION: 'An independent corporation.',
    STINGY: 'Tends to pay less for contracts.',
    GENEROUS: 'Tends to pay more for contracts.',
    CONTROLLING: 'Keeps tight command rights over mercenaries.',
    LENIENT: 'Gives mercenaries looser command rights.',
    BATCHALL: 'Performs batchall.',
    AGGREGATE: 'Stands for many separate groups at once, as "pirates" stands for every pirate band.',
    MILITIA: 'A planetary defence militia. Its forces are generated as garrisons.',
  };
  const DIPLOMACY_WORDS = {
    wars: { title: 'Wars', verb: 'at war with' },
    alliances: { title: 'Alliances', verb: 'allied with' },
    rivalries: { title: 'Rivalries', verb: 'rival of' },
  };
  const IMAGE_FILE = /\.(png|jpe?g|gif|svg|webp)$/i;

  // ---------------------------------------------------------------- the page address
  const hashParams = () => new URLSearchParams(location.hash.slice(1));

  /** Changes address parameters; a null value removes one. rat.js and this file both react to the change. */
  function setHash(changes) {
    const params = hashParams();
    for (const [name, value] of Object.entries(changes)) {
      if (value === null || value === undefined || value === '') params.delete(name);
      else params.set(name, value);
    }
    location.hash = params.toString();
  }

  const currentSection = () => {
    const section = hashParams().get('sec');
    return ['factions', 'wars', 'contracts'].includes(section) ? section : 'units';
  };
  const clampYear = (year) => Math.min(LAST_YEAR, Math.max(FIRST_YEAR, Math.round(year)));
  const currentYear = () => clampYear(Number(hashParams().get('year')) || DEFAULT_YEAR);

  // ---------------------------------------------------------------- the bundle
  let universe = null;
  const entryByKey = new Map(); // code -> { key, data, file, isCommand }
  let diplomacy = [];           // { kind, name, start, end, factions: [codes], file }
  let contained = [];           // { host, contained, start, end, fraction, opponents, file }
  let neutrals = [];            // { faction, exceptions: [[codes]], exceptionParties: [{ factions, start, end }], file }

  async function loadJson(fileName) {
    const response = await fetch(`${DATA_URL}${fileName}`);
    if (!response.ok) throw new Error(`Could not load ${fileName}`);
    let bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  const asList = (value) => (Array.isArray(value) ? value : []);
  const yearOf = (dateText) => (dateText ? Number(String(dateText).slice(0, 4)) : null);

  /**
   * Flattens the diplomacy files. In a war, alliance or rivalry each "party" is a group of factions that are all at
   * war with, allied with or rivals of each other (MekHQ's FactionDiplomacyLoader); a party may carry its own dates.
   */
  function indexDiplomacy() {
    for (const file of universe.diplomacy) {
      for (const kind of ['wars', 'alliances']) {
        for (const entry of asList(file.data[kind])) {
          for (const party of asList(entry.parties)) {
            diplomacy.push({
              kind, name: entry.name || '', start: party.start || entry.start || '', end: party.end || entry.end || '',
              factions: asList(party.factions), file: file.file,
            });
          }
        }
      }
      for (const rivalry of asList(file.data.rivalries)) {
        diplomacy.push({ kind: 'rivalries', name: '', start: rivalry.start || '', end: rivalry.end || '', factions: asList(rivalry.factions), file: file.file });
      }
      for (const entry of asList(file.data.containedFactions)) contained.push({ ...entry, file: file.file });
      for (const entry of asList(file.data.neutralFactions)) {
        neutrals.push({
          faction: entry.faction, exceptions: asList(entry.exceptions).map((party) => asList(party.factions)),
          exceptionParties: asList(entry.exceptions).map((party) => ({ factions: asList(party.factions), start: party.start || '', end: party.end || '' })),
          file: file.file,
        });
      }
    }
  }

  function indexBundle() {
    for (const [list, isCommand] of [[universe.factions, false], [universe.commands, true]]) {
      for (const entry of list) {
        const key = entry.data.key;
        if (key) entryByKey.set(key, { key, data: entry.data, file: entry.file, isCommand });
      }
    }
    indexDiplomacy();
    indexDiplomacyEntries();
  }

  // ---------------------------------------------------------------- reading a faction for a year
  /** The value in effect in a year from a "year: value" map, or the fallback before the first year. */
  function valueInYear(changes, year, fallback) {
    let value = fallback;
    let best = -Infinity;
    for (const [changeYear, changed] of Object.entries(changes || {})) {
      const numericYear = Number(changeYear);
      if (numericYear <= year && numericYear > best) { best = numericYear; value = changed; }
    }
    return value;
  }

  const nameIn = (entry, year) => valueInYear(entry.data.nameChanges, year, entry.data.name || entry.key);

  /** Whether it exists in a year. No yearsActive means always, as the game reads it. */
  function existsIn(entry, year) {
    const ranges = asList(entry.data.yearsActive);
    if (ranges.length === 0) return true;
    for (const range of ranges) {
      const start = Number(range.start) || -Infinity;
      const end = Number(range.end) || Infinity;
      if (year >= start && year <= end) return true;
    }
    return false;
  }

  function yearsText(entry) {
    const ranges = asList(entry.data.yearsActive);
    if (ranges.length === 0) return 'always (no years set)';
    return ranges.map((range) => `${range.start || 'the start'} to ${range.end || 'the end of the data'}`).join(', and ');
  }

  function groupOf(entry) {
    const tags = asList(entry.data.tags);
    if (tags.includes('CLAN')) return 'Clans';
    if (tags.includes('PERIPHERY') || tags.includes('DEEP_PERIPHERY')) return 'Periphery';
    if (tags.includes('MINOR')) return 'Minor and other';
    return 'Inner Sphere';
  }

  /** A command belongs to the faction whose code comes before its first dot: FWL.MM belongs to FWL. */
  const parentOfCommand = (key) => key.slice(0, key.indexOf('.'));
  function commandsOf(key) {
    const commands = [];
    for (const entry of entryByKey.values()) if (entry.isCommand && parentOfCommand(entry.key) === key) commands.push(entry);
    return commands;
  }

  function colorOf(entry) {
    const color = entry.data.color;
    if (!color || color.red === undefined) return null;
    return `rgb(${Number(color.red) || 0}, ${Number(color.green) || 0}, ${Number(color.blue) || 0})`;
  }

  /** The logo for a year, if the bundle has the file; a command without one shows its faction's. */
  function logoOf(entry, year) {
    const file = valueInYear(entry.data.iconChanges, year, entry.data.icon);
    if (file && universe.images.logos.includes(file)) return `${DATA_URL}universe/logos/${encodeURIComponent(file)}`;
    if (entry.isCommand) {
      const parent = entryByKey.get(parentOfCommand(entry.key));
      if (parent) return logoOf(parent, year);
    }
    return null;
  }

  /** A logo, or the faction's colour as a square, or a plain square. */
  function emblem(entry, year, sizeClass) {
    const logo = logoOf(entry, year);
    if (logo) return `<img class="ux-emblem ${sizeClass}" src="${esc(logo)}" alt="" loading="lazy">`;
    const color = colorOf(entry);
    return `<span class="ux-emblem ux-swatch ${sizeClass}" style="background:${color || '#555'}" aria-hidden="true"></span>`;
  }

  function leaderIn(entry, year) {
    for (const leader of asList(entry.data.factionLeaders)) {
      const start = Number(leader.startYear) || -Infinity;
      const end = Number(leader.endYear) || Infinity;
      if (year >= start && year < end) return leader;
    }
    return null;
  }
  const leaderName = (leader) => [leader.title, leader.firstName, leader.surname].filter(Boolean).join(' ');

  // ---------------------------------------------------------------- the list
  function renderList() {
    const year = currentYear();
    const query = $('ux-search').value.trim().toLowerCase();
    const activeOnly = $('ux-active-only').checked;
    const picked = hashParams().get('fac');
    const groups = new Map(GROUPS.map((name) => [name, []]));
    for (const entry of entryByKey.values()) {
      if (entry.isCommand) continue; // commands are reached from their faction's page
      if (activeOnly && !existsIn(entry, year) && entry.key !== picked) continue;
      const label = `${nameIn(entry, year)} (${entry.key})`;
      if (query && !label.toLowerCase().includes(query) && !String(entry.data.name || '').toLowerCase().includes(query)) continue;
      groups.get(groupOf(entry)).push({ entry, label });
    }
    const html = [];
    let total = 0;
    for (const [group, members] of groups) {
      if (members.length === 0) continue;
      total += members.length;
      members.sort((first, second) => first.label.localeCompare(second.label));
      html.push(`<h3 class="ux-group">${esc(group)} <span class="ratx-hint">${members.length}</span></h3><ul>`
        + members.map(({ entry, label }) => `<li><button type="button" class="ux-item${entry.key === picked ? ' is-current' : ''}${existsIn(entry, year) ? '' : ' is-gone'}" data-faction="${esc(entry.key)}">`
          + `${emblem(entry, year, 'is-small')}<span>${esc(label)}</span></button></li>`).join('')
        + '</ul>');
    }
    $('ux-list').innerHTML = html.join('') || '<p class="ratx-muted">No faction matches.</p>';
    return total;
  }

  // ---------------------------------------------------------------- a faction's page
  const link = (key, year) => {
    const entry = entryByKey.get(key);
    if (!entry) return `<span class="ux-code" title="No file for this code in the data">${esc(key)}</span>`;
    return `<a href="#" class="ux-link" data-faction="${esc(key)}">${esc(nameIn(entry, year))} <span class="ux-code">${esc(key)}</span></a>`;
  };

  /** The chain of factions it borrows from: its own list, then each of theirs, without going round in circles. */
  function borrowChain(entry, year) {
    const seen = new Set([entry.key]);
    const steps = [];
    let current = asList(entry.data.fallBackFactions);
    while (current.length && steps.length < 8) {
      steps.push(current.map((key) => link(key, year)).join(' + '));
      const next = [];
      for (const key of current) {
        if (seen.has(key)) continue;
        seen.add(key);
        const parent = entryByKey.get(key);
        for (const parentKey of asList(parent ? parent.data.fallBackFactions : [])) if (!seen.has(parentKey) && !next.includes(parentKey)) next.push(parentKey);
      }
      current = next;
    }
    return steps;
  }

  function fact(label, valueHtml) {
    return `<div><dt>${esc(label)}</dt><dd>${valueHtml}</dd></div>`;
  }

  function summaryHtml(entry, year) {
    const data = entry.data;
    const facts = [];
    facts.push(fact('Exists', esc(yearsText(entry)) + (existsIn(entry, year) ? '' : ` <span class="ux-gone">not in ${year}</span>`)));
    const capital = valueInYear(data.capitalChanges, year, data.capital);
    if (capital) facts.push(fact(`Capital in ${year}`, esc(capital)));
    const leader = leaderIn(entry, year);
    if (leader) facts.push(fact(`Leader in ${year}`, esc(leaderName(leader))));
    if (entry.isCommand) {
      const parent = parentOfCommand(entry.key);
      facts.push(fact('Command of', link(parent, year)));
    }
    const scale = asList(data.ratingLevels);
    facts.push(fact('Equipment ratings', scale.length ? esc(scale.join(' · ')) : '<span class="ratx-muted">not set: it uses a parent\'s scale</span>'));
    if (data.successor) facts.push(fact('Followed by', link(data.successor, year)));
    if (data.rankSystem) facts.push(fact('Rank table', esc(data.rankSystem)));
    const hires = valueInYear(data.usesMercenaries, year, null);
    if (hires !== null) facts.push(fact(`Hires mercenaries in ${year}`, hires === 'true' ? 'yes' : 'no'));
    return `<dl class="ux-facts">${facts.join('')}</dl>`;
  }

  function tagsHtml(entry) {
    const tags = asList(entry.data.tags);
    if (tags.length === 0) return '';
    return `<section class="ratx-panel"><h2>Tags</h2><ul class="ux-tags">`
      + tags.map((tag) => `<li><span class="ux-tag">${esc(tag)}</span> ${esc(TAG_NOTES[tag] || 'No note for this tag yet.')}</li>`).join('')
      + '</ul></section>';
  }

  function borrowHtml(entry, year) {
    const steps = borrowChain(entry, year);
    if (steps.length === 0) return '';
    return `<section class="ratx-panel"><h2>Borrows from</h2>`
      + '<p class="ratx-help">Where it has no data of its own, such as a unit\'s availability, the game uses these factions\' data, nearest first.</p>'
      + `<p class="ux-chain">${steps.join(' <span class="ratx-lineage-arrow" aria-hidden="true">&rarr;</span> ')}</p></section>`;
  }

  function leadersHtml(entry, year) {
    const leaders = asList(entry.data.factionLeaders);
    if (leaders.length === 0) return '';
    const current = leaderIn(entry, year);
    return `<section class="ratx-panel ratx-flush"><div class="ratx-panel-head"><h2>Leaders</h2><span class="ratx-hint">${leaders.length}</span></div>`
      + '<div class="ratx-scroll ux-scroll-short"><table class="ratx-table"><thead><tr><th scope="col">From</th><th scope="col">To</th><th scope="col">Title</th><th scope="col">Name</th></tr></thead><tbody>'
      + leaders.map((leader) => `<tr class="${leader === current ? 'is-editing' : ''}"><td class="ratx-num">${esc(leader.startYear || '')}</td><td class="ratx-num">${esc(leader.endYear || '')}</td>`
        + `<td>${esc(leader.title || '')}</td><td>${esc([leader.firstName, leader.surname].filter(Boolean).join(' '))}</td></tr>`).join('')
      + '</tbody></table></div></section>';
  }

  function commandsHtml(entry, year) {
    const commands = commandsOf(entry.key);
    if (commands.length === 0) return '';
    commands.sort((first, second) => nameIn(first, year).localeCompare(nameIn(second, year)));
    return `<section class="ratx-panel"><h2>Commands <span class="ratx-hint">${commands.length}</span></h2><ul class="ux-chips">`
      + commands.map((command) => `<li><a href="#" class="ux-chip${existsIn(command, year) ? '' : ' is-gone'}" data-faction="${esc(command.key)}">${esc(nameIn(command, year))} <span class="ux-code">${esc(command.key)}</span></a></li>`).join('')
      + '</ul></section>';
  }

  const datesText = (start, end) => {
    if (!start && !end) return 'always';
    return `${start || 'the start'} to ${end || 'the end of the data'}`;
  };
  const inYear = (start, end, year) => (yearOf(start) === null || yearOf(start) <= year) && (yearOf(end) === null || yearOf(end) >= year);

  function diplomacyHtml(entry, year) {
    const key = entry.key;
    const blocks = [];
    for (const [kind, words] of Object.entries(DIPLOMACY_WORDS)) {
      const rows = diplomacy.filter((item) => item.kind === kind && item.factions.includes(key))
        .sort((first, second) => String(first.start).localeCompare(String(second.start)));
      if (rows.length === 0) continue;
      blocks.push(`<h3 class="ratx-editor-sub">${words.title} <span class="ratx-hint">${rows.length}</span></h3><div class="ratx-scroll ux-scroll-short"><table class="ratx-table"><thead><tr>`
        + `<th scope="col">When</th><th scope="col">Name</th><th scope="col">${esc(words.verb[0].toUpperCase() + words.verb.slice(1))}</th></tr></thead><tbody>`
        + rows.map((item) => `<tr class="${happeningIn(item.factions, item.start, item.end, year) ? 'is-editing' : ''}"><td>${esc(datesText(item.start, item.end))}</td><td>${esc(item.name)}</td>`
          + `<td>${item.factions.filter((other) => other !== key).map((other) => link(other, year)).join(', ') || '<span class="ratx-muted">no other faction: an internal one</span>'}</td></tr>`).join('')
        + '</tbody></table></div>');
    }
    const hosts = contained.filter((item) => item.contained === key);
    const guests = contained.filter((item) => item.host === key);
    if (hosts.length || guests.length) {
      const line = (item, other, words) => `<li class="${happeningIn([item.host, item.contained], item.start, item.end, year) ? 'ux-now' : ''}">${words} ${link(other, year)}, ${esc(datesText(item.start, item.end))}`
        + `${item.fraction ? `, taking ${esc(item.fraction)} of its border` : ''}${asList(item.opponents).length ? `, fighting only ${asList(item.opponents).map((code) => link(code, year)).join(', ')}` : ''}</li>`;
      blocks.push('<h3 class="ratx-editor-sub">Inside another faction\'s borders</h3><ul class="ux-plain">'
        + hosts.map((item) => line(item, item.host, 'Sits inside')).join('') + guests.map((item) => line(item, item.contained, 'Hosts')).join('') + '</ul>');
    }
    const neutral = neutrals.find((item) => item.faction === key);
    if (neutral) {
      const exceptions = [...new Set(neutral.exceptions.flat())];
      blocks.push(`<h3 class="ratx-editor-sub">Neutral</h3><p class="ux-plain">Treated as neutral${exceptions.length ? `, except towards ${exceptions.map((code) => link(code, year)).join(', ')}` : ''}.</p>`);
    }
    if (blocks.length === 0) return '';
    return `<section class="ratx-panel"><div class="ux-panel-title"><h2>Wars and alliances</h2>`
      + `<button type="button" class="ratx-button-quiet" data-wars-for="${esc(key)}">See them on the timeline</button></div>`
      + `<p class="ratx-help">From the faction diplomacy files, which MekHQ reads. Rows in effect in ${year} are highlighted.</p>${blocks.join('')}</section>`;
  }

  /** The camo pictures a "camos" value names: every picture in that folder, or the one picture. */
  function camoFiles(value) {
    if (!value) return [];
    if (IMAGE_FILE.test(value)) return universe.images.camos.includes(value) ? [value] : [];
    const prefix = `${value}/`;
    return universe.images.camos.filter((path) => path.startsWith(prefix));
  }

  function camoHtml(entry, year) {
    const folder = valueInYear(entry.data.camosChanges, year, entry.data.camos);
    const files = camoFiles(folder);
    if (files.length === 0) return '';
    return `<section class="ratx-panel"><details class="ux-camo" data-camo="${esc(folder)}"><summary><h2>Camo</h2> `
      + `<span class="ratx-hint">${files.length} pattern${files.length === 1 ? '' : 's'} in ${esc(folder)} · click to load them from mm-data</span></summary>`
      + '<div class="ux-camo-strip"></div></details></section>';
  }

  /** Fills a camo strip when it is first opened, so the pictures are only fetched when asked for. */
  function fillCamoStrip(details, showAll) {
    const strip = details.querySelector('.ux-camo-strip');
    const folder = details.dataset.camo;
    const files = camoFiles(folder);
    const shown = showAll ? files : files.slice(0, CAMO_FIRST_SHOWN);
    const base = `${MM_DATA_RAW}${universe.images.camoFolder}/`;
    const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/');
    const label = (path) => {
      const inFolder = IMAGE_FILE.test(folder) ? path.split('/').pop() : path.slice(folder.length + 1);
      return inFolder.replace(IMAGE_FILE, '').replace(/\//g, ' / ');
    };
    strip.innerHTML = shown.map((path) => `<figure><img src="${esc(base + encodePath(path))}" alt="" loading="lazy" width="84" height="72">`
      + `<figcaption>${esc(label(path))}</figcaption></figure>`).join('')
      + (files.length > shown.length ? `<button type="button" class="ratx-button-quiet" data-camo-all>Show all ${files.length}</button>` : '');
    details.dataset.filled = '1';
  }

  /** Any value from the files as HTML: text, a list, a "name: value" map, or a list of those. */
  function valueHtml(value, depth = 0) {
    if (value === null || value === undefined || value === '') return '<span class="ratx-muted">empty</span>';
    if (Array.isArray(value)) {
      if (value.length === 0) return '<span class="ratx-muted">empty list</span>';
      if (value.every((item) => typeof item !== 'object' || item === null)) return esc(value.join(', '));
      return `<ol class="ux-value-list">${value.map((item) => `<li>${valueHtml(item, depth + 1)}</li>`).join('')}</ol>`;
    }
    if (typeof value === 'object') {
      const pairs = Object.entries(value);
      if (pairs.length === 0) return '<span class="ratx-muted">empty</span>';
      const flat = pairs.every(([, item]) => typeof item !== 'object' || item === null);
      if (flat && depth > 0) return pairs.map(([name, item]) => `<span class="ux-pair"><span class="ux-pair-name">${esc(name)}</span> ${esc(item)}</span>`).join(' ');
      return `<dl class="ux-value-map">${pairs.map(([name, item]) => `<div><dt>${esc(name)}</dt><dd>${valueHtml(item, depth + 1)}</dd></div>`).join('')}</dl>`;
    }
    return esc(value);
  }

  function allFieldsHtml(entry) {
    const rows = Object.entries(entry.data).map(([key, value]) => {
      let shown = valueHtml(value);
      if (key === 'color' && colorOf(entry)) shown = `<span class="ux-emblem ux-swatch is-small" style="background:${colorOf(entry)}"></span> ${shown}`;
      const note = KEY_NOTES[key] ? esc(KEY_NOTES[key]) : '<span class="ratx-muted">No note for this key yet. Its value is shown as the file has it.</span>';
      return `<tr><th scope="row"><code>${esc(key)}</code></th><td class="ux-value">${shown}</td><td class="ux-note">${note}</td></tr>`;
    }).join('');
    // Keys the file leaves out where the game is known to fill something in
    const defaults = [];
    if (!('yearsActive' in entry.data)) defaults.push(['yearsActive', 'the game treats it as always existing']);
    if (!('ratingLevels' in entry.data)) defaults.push(['ratingLevels', 'the game uses a parent faction\'s scale']);
    if (!('rankSystem' in entry.data)) defaults.push(['rankSystem', `the game uses ${asList(entry.data.tags).includes('CLAN') ? 'CLAN' : 'SLDF'}`]);
    if (!('color' in entry.data)) defaults.push(['color', 'the game uses light grey']);
    const defaultRows = defaults.map(([key, text]) => `<tr class="ux-default"><th scope="row"><code>${esc(key)}</code></th><td class="ux-value"><span class="ratx-muted">not set (${esc(text)})</span></td><td class="ux-note">${esc(KEY_NOTES[key] || '')}</td></tr>`).join('');
    return `<section class="ratx-panel ratx-flush"><div class="ratx-panel-head"><h2>All fields</h2>`
      + `<a class="ratx-button-quiet" href="${esc(MM_DATA_FILE + entry.file.split('/').map(encodeURIComponent).join('/'))}" target="_blank" rel="noopener">Open ${esc(entry.file.split('/').pop())} on GitHub</a></div>`
      + '<p class="ratx-help ux-fields-help">Every key in this faction\'s file, in file order, with its value as written. Nothing is left out.</p>'
      + '<div class="ratx-scroll"><table class="ratx-table ux-fields"><thead><tr><th scope="col">Key</th><th scope="col">Value</th><th scope="col">What the game uses it for</th></tr></thead>'
      + `<tbody>${rows}${defaultRows}</tbody></table></div></section>`;
  }

  function renderDetail() {
    const year = currentYear();
    const key = hashParams().get('fac');
    const entry = key ? entryByKey.get(key) : null;
    if (!entry) {
      $('ux-title').textContent = 'Factions';
      $('ux-detail').innerHTML = `<div class="ratx-panel"><p class="ratx-muted">${key ? `There is no faction or command with the code ${esc(key)}.` : 'Pick a faction from the list.'}</p></div>`;
      return;
    }
    const name = nameIn(entry, year);
    $('ux-title').textContent = name;
    const unitKeys = window.ratxUnitFactionKeys;
    const rollButton = unitKeys && unitKeys.has(entry.key)
      ? `<button type="button" class="ratx-button" data-roll-table="${esc(entry.key)}">Open its Roll table</button>`
      : '';
    const era = eraBadge(year);
    $('ux-detail').innerHTML = `<section class="ratx-panel ux-head">${emblem(entry, year, 'is-large')}<div class="ux-head-text">`
      + `<p class="ratx-eyebrow">${entry.isCommand ? 'Command' : esc(groupOf(entry))} · ${esc(entry.key)}</p><h2 class="ux-name">${esc(name)}</h2>`
      + `${name !== entry.data.name && entry.data.name ? `<p class="ratx-hint">In the file as ${esc(entry.data.name)}</p>` : ''}</div>`
      + `<div class="ux-head-side">${era}${rollButton}</div>${summaryHtml(entry, year)}</section>`
      + tagsHtml(entry) + borrowHtml(entry, year) + commandsHtml(entry, year) + leadersHtml(entry, year)
      + diplomacyHtml(entry, year) + camoHtml(entry, year) + allFieldsHtml(entry);
  }

  /**
   * The era a year falls in, from the game's own eras.xml: each era runs up to, not including, its "end" year, and
   * the one with no end is the last. Its badge is shown when the era names one the bundle has.
   */
  function eraBadge(year) {
    const eras = universe.eras ? asList(universe.eras.list) : [];
    const era = eras.find((candidate) => !candidate.end || year < Number(String(candidate.end).slice(0, 4)));
    if (!era) return '';
    const hasBadge = era.icon && universe.images.eraBadges.includes(era.icon);
    return `<span class="ux-era">${hasBadge ? `<img src="${esc(`${DATA_URL}universe/eras/${era.icon}`)}" alt="" loading="lazy">` : ''}${esc(era.name)}</span>`;
  }

  // ---------------------------------------------------------------- the Wars and alliances section
  // Each war, alliance and "inside another faction" entry of the diplomacy files, as one row of a timeline and one
  // card in the list for the chosen year. Rivalries and neutral factions mostly have no dates, so they have cards
  // for the year but no bars on the timeline.
  const TIMELINE_KINDS = {
    wars: { label: 'Wars', one: 'War' },
    alliances: { label: 'Alliances', one: 'Alliance' },
    contained: { label: 'Inside another faction', one: 'Inside another faction' },
  };
  const ENTRY_KEY_NOTES = {
    name: 'Its name. An entry can have none.',
    start: 'Its first day. Not set means no start limit.',
    end: 'Its last day. Not set means it has no end.',
    parties: 'Each party is a group of factions that are all at war with, or all allied with, each other. A party can carry its own start and end.',
    factions: 'The faction codes in this group.',
    host: 'The faction whose space it is.',
    contained: 'The faction that sits inside the host\'s space without holding worlds there.',
    fraction: 'The share of the host\'s border given to the contained faction.',
    opponents: 'If set, the contained faction only fights these factions.',
  };
  let diplomacyEntries = []; // { id, kind, name, parties: [{ factions, start, end }], start, end, file, raw }

  /** A date as a point on the year axis: 3052-08-01 is a little past halfway through 3052. */
  function yearPoint(dateText) {
    const parts = String(dateText).split('-').map(Number);
    return parts[0] + ((parts[1] || 1) - 1) / 12 + ((parts[2] || 1) - 1) / 365;
  }

  /** Whole entries, as the files hold them, each with the span its parties cover. An open side is an empty text. */
  function indexDiplomacyEntries() {
    const spanOf = (parties) => {
      const starts = parties.map((party) => party.start);
      const ends = parties.map((party) => party.end);
      return {
        start: starts.some((start) => !start) ? '' : starts.slice().sort()[0],
        end: ends.some((end) => !end) ? '' : ends.slice().sort().pop(),
      };
    };
    for (const file of universe.diplomacy) {
      const fileName = file.file.split('/').pop().replace(/\.ya?ml$/i, '');
      for (const kind of ['wars', 'alliances']) {
        asList(file.data[kind]).forEach((entry, position) => {
          const parties = asList(entry.parties).map((party) => ({
            factions: asList(party.factions), start: party.start || entry.start || '', end: party.end || entry.end || '',
          }));
          if (parties.length === 0) return;
          diplomacyEntries.push({ id: `${fileName}.${kind}.${position}`, kind, name: entry.name || '', parties, ...spanOf(parties), file: file.file, raw: entry });
        });
      }
      asList(file.data.containedFactions).forEach((entry, position) => {
        const parties = [{ factions: [entry.host, entry.contained], start: entry.start || '', end: entry.end || '' }];
        diplomacyEntries.push({ id: `${fileName}.contained.${position}`, kind: 'contained', name: '', parties, ...spanOf(parties), file: file.file, raw: entry });
      });
    }
    diplomacyEntries.sort((first, second) => (first.start || '0').localeCompare(second.start || '0') || first.id.localeCompare(second.id));
  }

  const nameOfCode = (key, year) => (entryByKey.has(key) ? nameIn(entryByKey.get(key), year) : key);

  /** What to call an entry: its own name, or its factions when it has none. */
  function entryTitle(entry, year, onlyThisYear = false) {
    if (entry.kind === 'contained') return `${nameOfCode(entry.raw.contained, year)} inside ${nameOfCode(entry.raw.host, year)}`;
    if (entry.name) return entry.name;
    // An unnamed entry is called by its factions; on a card for one year, by the ones taking part that year
    const parties = onlyThisYear ? entry.parties.filter((party) => partyHappening(party, year)) : entry.parties;
    const everyCode = [...new Set(parties.flatMap((party) => party.factions))];
    const codes = onlyThisYear ? presentIn(everyCode, year) : everyCode;
    return codes.map((code) => nameOfCode(code, year)).join(entry.kind === 'wars' ? ' vs ' : ' and ');
  }

  /** The factions of a group that exist in a year. A code with no file is taken to exist, since nothing says otherwise. */
  function presentIn(factions, year) {
    return factions.filter((key) => !entryByKey.has(key) || existsIn(entryByKey.get(key), year));
  }

  /**
   * Whether a group of factions is really at war, allied or rivals in a year: its dates cover the year and its
   * factions exist then. Two must exist for it to mean anything between factions; one is enough for an internal war.
   * The files give some entries no dates, which would otherwise show an alliance between factions not yet founded.
   */
  function happeningIn(factions, start, end, year) {
    if (!inYear(start, end, year)) return false;
    return presentIn(factions, year).length >= Math.min(2, factions.length);
  }

  const partyHappening = (party, year) => happeningIn(party.factions, party.start, party.end, year);
  const entryInYear = (entry, year) => entry.parties.some((party) => partyHappening(party, year));

  /** Whether an entry passes the kind boxes and the faction filter. */
  function entryShown(entry, year) {
    if (!$(`uw-kind-${entry.kind}`).checked) return false;
    const query = $('uw-search').value.trim().toLowerCase();
    if (!query) return true;
    if (entryTitle(entry, year).toLowerCase().includes(query)) return true;
    for (const party of entry.parties) {
      for (const code of party.factions) {
        if (code.toLowerCase() === query || nameOfCode(code, year).toLowerCase().includes(query)) return true;
      }
    }
    return false;
  }

  const factionChip = (key, year) => {
    const entry = entryByKey.get(key);
    if (!entry) return `<span class="uw-faction"><span class="ux-code">${esc(key)}</span></span>`;
    // The files can name a faction in years it does not exist, most often in an entry with no dates; say so
    const gone = existsIn(entry, year) ? '' : ' is-gone';
    // The title carries the full name, for a name cut short by a narrow column
    const name = nameIn(entry, year);
    return `<a href="#" class="uw-faction${gone}" data-faction="${esc(key)}" title="${esc(gone ? `${name}: does not exist in ${year}` : name)}">${emblem(entry, year, 'is-small')}<span>${esc(name)}</span></a>`;
  };

  /** One party as words: who, and its own dates when they differ from the entry's. */
  /** More rows than this and a card takes the full width, with its rows in columns, so nothing scrolls inside it. */
  const WIDE_CARD_ROWS = 6;

  /**
   * One line of factions joined by a word: "A vs B", "A and B". Two factions sit in fixed columns so a list of
   * pairs lines up; more than two wrap. The dates, when given, sit at the end of the same line.
   */
  function factionRowHtml(codes, joinWord, year, options = {}) {
    const chips = codes.map((key) => factionChip(key, year));
    const joiner = `<span class="uw-versus">${esc(joinWord)}</span>`;
    // Years only on the row, so the names keep their room; the full dates show on hover
    const dates = options.start || options.end
      ? `<span class="uw-dates" title="${esc(datesText(options.start, options.end))}">${esc(yearsShort(options.start, options.end))}</span>`
      : '';
    const note = options.note ? `<span class="uw-versus">${esc(options.note)}</span>` : '';
    const classes = `uw-party${codes.length === 2 ? ' is-pair' : ''}${options.off ? ' is-off' : ''}`;
    return `<div class="${classes}">${chips.join(joiner)}${note}${dates}</div>`;
  }

  /** A span of dates as years: "2830-2864", "until 3057", "from 3059". */
  function yearsShort(start, end) {
    const first = yearOf(start);
    const last = yearOf(end);
    if (first !== null && last !== null) return first === last ? String(first) : `${first}-${last}`;
    return first !== null ? `from ${first}` : `until ${last}`;
  }

  /**
   * The rows of a card, and whether there are enough of them to make the card wide. When any row has dates, every
   * row keeps a date column, so the names line up down the card.
   */
  function cardRows(rows) {
    const hasDates = rows.some((row) => row.includes('class="uw-dates"'));
    return { html: `<div class="uw-pairs${hasDates ? ' has-dates' : ''}">${rows.join('')}</div>`, wide: rows.length > WIDE_CARD_ROWS ? ' is-wide' : '' };
  }

  function partyHtml(entry, party, year, onlyThisYear) {
    const ownDates = (party.start !== entry.start || party.end !== entry.end) && entry.parties.length > 1;
    const factions = [...new Set(onlyThisYear ? presentIn(party.factions, year) : party.factions)];
    return factionRowHtml(factions, entry.kind === 'wars' ? 'vs' : 'and', year, {
      // The files write a faction at war with itself by naming it twice
      note: factions.length === 1 && entry.kind === 'wars' ? 'an internal war' : '',
      start: ownDates ? party.start : '', end: ownDates ? party.end : '',
      off: !partyHappening(party, year),
    });
  }

  function entryCardHtml(entry, year, selectedId) {
    // A card is about the chosen year: only the groups in effect then, and only the factions that exist then
    let rows = entry.parties.filter((party) => partyHappening(party, year)).map((party) => partyHtml(entry, party, year, true));
    if (entry.kind === 'contained') rows = [factionRowHtml([entry.raw.contained, entry.raw.host], 'inside', year)];
    const body = cardRows(rows);
    return `<li class="uw-card is-${entry.kind}${body.wide}${entry.id === selectedId ? ' is-current' : ''}"><button type="button" class="uw-card-head" data-war="${esc(entry.id)}">`
      + `<span class="uw-kind">${esc(TIMELINE_KINDS[entry.kind].one)}</span><strong>${esc(entryTitle(entry, year, true))}</strong>`
      + `<span class="ratx-hint">${esc(datesText(entry.start, entry.end))}</span></button>${body.html}</li>`;
  }

  /** Whether any of these factions matches the search box, by exact code or part of its name. An empty box matches all. */
  function factionsMatchSearch(codes, year) {
    const query = $('uw-search').value.trim().toLowerCase();
    if (!query) return true;
    return codes.some((code) => code.toLowerCase() === query || nameOfCode(code, year).toLowerCase().includes(query));
  }

  /** Rivalries in effect, as one card of pairs: most have no name or dates of their own to make a card each. */
  function rivalryCardHtml(year) {
    const rivals = diplomacy.filter((item) => item.kind === 'rivalries'
      && happeningIn(item.factions, item.start, item.end, year) && factionsMatchSearch(item.factions, year));
    if (rivals.length === 0) return { count: 0, html: '' };
    const body = cardRows(rivals.map((item) => factionRowHtml(presentIn(item.factions, year), 'and', year,
      { start: item.start, end: item.end })));
    return {
      count: rivals.length,
      html: `<li class="uw-card is-rivalries${body.wide}"><div class="uw-card-head"><span class="uw-kind">Rivalry</span>`
        + `<strong>${rivals.length} pair${rivals.length === 1 ? '' : 's'} of rivals</strong></div>${body.html}</li>`,
    };
  }

  /** Neutral factions that exist this year, a card each, with the factions they are not neutral towards that year. */
  function neutralCardsHtml(year) {
    const cards = [];
    for (const item of neutrals) {
      if (presentIn([item.faction], year).length === 0 || !entryByKey.has(item.faction)) continue;
      // An exception can carry its own dates: ComStar's towards the invading Clans starts in 3052
      const inEffect = item.exceptionParties.filter((party) => inYear(party.start, party.end, year)).flatMap((party) => party.factions);
      const exceptions = presentIn([...new Set(inEffect)], year);
      if (!factionsMatchSearch([item.faction, ...exceptions], year)) continue;
      const wide = exceptions.length > WIDE_CARD_ROWS ? ' is-wide' : '';
      cards.push(`<li class="uw-card is-neutral${wide}"><div class="uw-card-head"><span class="uw-kind">Neutral</span>`
        + `<strong>${esc(nameOfCode(item.faction, year))}</strong>`
        + `<span class="ratx-hint">${exceptions.length ? `neutral, except towards ${exceptions.length} faction${exceptions.length === 1 ? '' : 's'}` : 'neutral towards everyone'}</span></div>`
        + `${exceptions.length ? `<div class="uw-pairs">${exceptions.map((key) => `<div class="uw-party">${factionChip(key, year)}</div>`).join('')}</div>` : ''}</li>`);
    }
    return { count: cards.length, html: cards.join('') };
  }

  function renderWarsYear(year, selectedId) {
    const groups = [];
    for (const [kind, words] of Object.entries(TIMELINE_KINDS)) {
      const entries = diplomacyEntries.filter((entry) => entry.kind === kind && entryShown(entry, year) && entryInYear(entry, year));
      groups.push({ kind, label: words.label, count: entries.length, html: entries.map((entry) => entryCardHtml(entry, year, selectedId)).join('') });
    }
    if ($('uw-kind-rivalries').checked) groups.push({ kind: 'rivalries', label: 'Rivalries', ...rivalryCardHtml(year) });
    if ($('uw-kind-neutral').checked) groups.push({ kind: 'neutral', label: 'Neutral factions', ...neutralCardsHtml(year) });
    let total = 0;
    for (const group of groups) total += group.count;
    $('uw-year-heading').textContent = `In ${year}`;
    $('uw-year-count').textContent = `${total} in effect`;
    $('uw-year-list').innerHTML = groups.filter((group) => group.count > 0)
      .map((group) => `<h3 class="uw-group is-${group.kind}">${esc(group.label)} <span class="ratx-hint">${group.count}</span></h3><ul class="uw-cards">${group.html}</ul>`).join('')
      || '<p class="ratx-muted">Nothing in the data is in effect this year with these filters.</p>';
  }

  function renderWarsTimeline(year, selectedId) {
    const rows = diplomacyEntries.filter((entry) => entryShown(entry, year));
    let axisStart = LAST_YEAR;
    for (const entry of rows) if (entry.start) axisStart = Math.min(axisStart, Number(entry.start.slice(0, 4)));
    axisStart = Math.floor(Math.min(axisStart, year) / 50) * 50;
    const axisEnd = LAST_YEAR + 1;
    const place = (point) => (100 * (Math.min(Math.max(point, axisStart), axisEnd) - axisStart)) / (axisEnd - axisStart);
    const ticks = [];
    for (let tick = Math.ceil(axisStart / 100) * 100; tick <= LAST_YEAR; tick += 100) ticks.push(`<span style="left:${place(tick).toFixed(2)}%">${tick}</span>`);
    $('uw-axis').innerHTML = ticks.join('');
    $('uw-count').textContent = `${rows.length} entr${rows.length === 1 ? 'y' : 'ies'}`;
    $('uw-rows').style.setProperty('--now', (place(year + 0.5) / 100).toFixed(4));
    $('uw-rows').innerHTML = rows.map((entry) => {
      const left = place(entry.start ? yearPoint(entry.start) : axisStart);
      const right = place(entry.end ? yearPoint(entry.end) : axisEnd);
      const classes = `uw-row is-${entry.kind}${entry.id === selectedId ? ' is-current' : ''}${entryInYear(entry, year) ? ' is-now' : ''}`;
      const title = `${entryTitle(entry, year)}: ${datesText(entry.start, entry.end)}`;
      return `<button type="button" class="${classes}" data-war="${esc(entry.id)}" title="${esc(title)}"><span class="uw-label">${esc(entryTitle(entry, year))}</span>`
        + `<span class="uw-track"><span class="uw-bar${entry.end ? '' : ' is-open'}" style="left:${left.toFixed(2)}%;width:${Math.max(right - left, 0.4).toFixed(2)}%"></span></span></button>`;
    }).join('') || '<p class="ratx-muted">No entry matches these filters.</p>';
  }

  function renderWarDetail(year, selectedId) {
    const entry = diplomacyEntries.find((candidate) => candidate.id === selectedId);
    $('uw-detail').hidden = !entry;
    if (!entry) return;
    const rows = Object.entries(entry.raw).map(([key, value]) => `<tr><th scope="row"><code>${esc(key)}</code></th><td class="ux-value">${valueHtml(value)}</td>`
      + `<td class="ux-note">${ENTRY_KEY_NOTES[key] ? esc(ENTRY_KEY_NOTES[key]) : '<span class="ratx-muted">No note for this key yet. Its value is shown as the file has it.</span>'}</td></tr>`).join('');
    const fileLink = MM_DATA_FILE + entry.file.split('/').map(encodeURIComponent).join('/');
    // The details are about the whole entry, so every group is listed; ones not in effect this year are greyed
    let who = entry.parties.map((party) => partyHtml(entry, party, year, false)).join('');
    if (entry.kind === 'contained') who = factionRowHtml([entry.raw.contained, entry.raw.host], 'inside', year);
    $('uw-detail').innerHTML = `<div class="ratx-panel-head"><div><p class="ratx-eyebrow">${esc(TIMELINE_KINDS[entry.kind].one)} · ${esc(datesText(entry.start, entry.end))}</p>`
      + `<h2>${esc(entryTitle(entry, year))}</h2></div><div class="uw-detail-actions">`
      + `${entry.start ? `<button type="button" class="ratx-button-quiet" data-war-year="${Number(entry.start.slice(0, 4))}">Go to ${Number(entry.start.slice(0, 4))}</button>` : ''}`
      + `<a class="ratx-button-quiet" href="${esc(fileLink)}" target="_blank" rel="noopener">Open ${esc(entry.file.split('/').pop())} on GitHub</a>`
      + '<button type="button" class="ratx-button-quiet" data-war-close>Close</button></div></div>'
      + `<div class="uw-detail-who uw-pairs">${who}</div>`
      + '<p class="ratx-help ux-fields-help">Every key of this entry, as the file has it.</p>'
      + '<div class="ratx-scroll"><table class="ratx-table ux-fields"><thead><tr><th scope="col">Key</th><th scope="col">Value</th><th scope="col">What it means</th></tr></thead>'
      + `<tbody>${rows}</tbody></table></div>`;
  }

  function renderWars() {
    if (!universe || currentSection() !== 'wars') return;
    const year = currentYear();
    const selectedId = hashParams().get('war');
    $('uw-year').value = year;
    $('uw-year-range').value = year;
    renderWarsYear(year, selectedId);
    renderWarDetail(year, selectedId);
    renderWarsTimeline(year, selectedId);
  }

  // ---------------------------------------------------------------- the Contracts section
  // The words of the section are in index.html. This is its "Try it" panel: for one employer and year, every faction
  // sorted by what the diplomacy files do to its odds of being the enemy. The rules are MekHQ's
  // RandomFactionGenerator.buildEnemyMap and adjustEnemyWeight, and FactionHints for the ties themselves.
  const DEFAULT_EMPLOYER = 'FS';
  const PIRATE_EMPLOYERS = ['PIR', 'BAN'];
  const MERCENARY_BOARDS = ['MG', 'MRB', 'MRBC', 'MBA'];
  const PLACEHOLDER_FACTIONS = ['???', 'UND', 'ABN', 'NONE'];
  // MekHQ takes the Republic of the Sphere out from 1 November 3135 to 1 January 3149; these are the whole years inside
  const FORTRESS_YEARS = { code: 'ROS', first: 3136, last: 3148 };
  const WAR_FLOOR = 10;
  const WAR_TIMES = 4;
  const RIVAL_TIMES = 2;

  /** Whether one group of a diplomacy entry ties two factions. A faction is tied to itself only if listed twice. */
  function groupTies(factions, first, second) {
    if (first !== second) return factions.includes(first) && factions.includes(second);
    return factions.indexOf(first) !== factions.lastIndexOf(first);
  }

  /** Whether the files tie two factions in a year: by dates only, as MekHQ reads them. */
  function tiedIn(kind, first, second, year) {
    for (const item of diplomacy) {
      if (item.kind === kind && inYear(item.start, item.end, year) && groupTies(item.factions, first, second)) return true;
    }
    return false;
  }

  const currentEmployer = () => {
    const key = hashParams().get('emp');
    return key && entryByKey.has(key) && !entryByKey.get(key).isCommand ? key : DEFAULT_EMPLOYER;
  };
  const employerLabel = (entry, year) => `${nameIn(entry, year)} (${entry.key})`;
  const hasTag = (entry, tag) => asList(entry.data.tags).includes(tag);

  /** Factions that can be in a draw in a year: real ones that exist then. */
  function factionsIn(year) {
    const list = [];
    for (const entry of entryByKey.values()) {
      if (entry.isCommand || PLACEHOLDER_FACTIONS.includes(entry.key) || !existsIn(entry, year)) continue;
      if (entry.key === FORTRESS_YEARS.code && year >= FORTRESS_YEARS.first && year <= FORTRESS_YEARS.last) continue;
      list.push(entry);
    }
    return list.sort((first, second) => nameIn(first, year).localeCompare(nameIn(second, year)));
  }

  /** The faction a typed name or code means: "Name (CODE)", a code, or the first name that contains the text. */
  function employerFromText(text, year) {
    const typed = text.trim();
    if (!typed) return null;
    const inBrackets = typed.match(/\(([^()]+)\)\s*$/);
    if (inBrackets && entryByKey.has(inBrackets[1])) return inBrackets[1];
    const lower = typed.toLowerCase();
    for (const entry of entryByKey.values()) if (!entry.isCommand && entry.key.toLowerCase() === lower) return entry.key;
    for (const entry of factionsIn(year)) if (nameIn(entry, year).toLowerCase().includes(lower)) return entry.key;
    return null;
  }

  /**
   * Sorts every faction of a year by its tie to an employer, in the order MekHQ checks them: a neutral employer
   * first, then the employer itself, then allies (unless at war), then wars and rivalries.
   */
  function enemyGroups(employerKey, year) {
    const groups = { war: [], rival: [], ally: [], sharedAlly: [], blocked: [], other: [] };
    const neutralRule = neutrals.find((item) => item.faction === employerKey);
    const exceptionCodes = new Set();
    for (const party of neutralRule ? neutralRule.exceptionParties : []) {
      if (inYear(party.start, party.end, year)) for (const code of party.factions) exceptionCodes.add(code);
    }
    // MekHQ looks for a shared ally among every faction named in an alliance, whether or not it exists that year
    const alliesOfEmployer = new Set();
    for (const item of diplomacy) {
      if (item.kind !== 'alliances' || !inYear(item.start, item.end, year) || !item.factions.includes(employerKey)) continue;
      for (const code of item.factions) if (code !== employerKey) alliesOfEmployer.add(code);
    }
    for (const entry of factionsIn(year)) {
      const key = entry.key;
      const atWar = tiedIn('wars', employerKey, key, year);
      if (key === employerKey) {
        if (atWar) groups.war.push({ key, note: 'itself: a civil war' });
        continue;
      }
      if (neutralRule && !exceptionCodes.has(key) && !atWar) { groups.blocked.push({ key }); continue; }
      if (!atWar && alliesOfEmployer.has(key)) { groups.ally.push({ key }); continue; }
      if (!atWar) {
        const through = [...alliesOfEmployer].find((shared) => shared !== key && tiedIn('alliances', shared, key, year));
        if (through) { groups.sharedAlly.push({ key, note: `through ${nameOfCode(through, year)}` }); continue; }
      }
      const rival = tiedIn('rivalries', employerKey, key, year);
      if (atWar) groups.war.push({ key, note: rival ? 'also a rival' : '' });
      else if (rival) groups.rival.push({ key });
      else groups.other.push({ key });
    }
    return { groups, isNeutral: Boolean(neutralRule) };
  }

  /** What the page can say about the employer itself before any enemy is drawn. */
  function employerNotes(entry, year) {
    const notes = [];
    const name = nameIn(entry, year);
    if (PIRATE_EMPLOYERS.includes(entry.key)) {
      notes.push(`As a pirate employer, ${name} skips diplomacy. Every faction with a system near you gets 1 ticket.`);
    }
    if (hasTag(entry, 'AGGREGATE') || MERCENARY_BOARDS.includes(entry.key)) {
      notes.push(`${name} is never drawn from the area around you as an employer. It is the employer only when the contract kind names it.`);
    }
    if (String(valueInYear(entry.data.usesMercenaries, year, 'true')) === 'false') {
      notes.push(`${name} does not hire mercenaries in ${year}, so a mercenary unit is not offered its contracts. Its own units still are.`);
    }
    return notes;
  }

  function enemyGroupHtml(kind, heading, effect, members, year) {
    if (members.length === 0) return '';
    const rows = members.map((member) => `<div class="uw-party">${factionChip(member.key, year)}`
      + `${member.note ? `<span class="uw-versus">${esc(member.note)}</span>` : ''}</div>`);
    const wide = members.length > WIDE_CARD_ROWS ? ' is-wide' : '';
    return `<li class="uw-card is-${kind}${wide}"><div class="uw-card-head"><span class="uw-kind">${esc(heading)}</span>`
      + `<strong>${members.length} faction${members.length === 1 ? '' : 's'}</strong>`
      + `<span class="ratx-hint">${esc(effect)}</span></div><div class="uw-pairs">${rows.join('')}</div></li>`;
  }

  /**
   * Cards as lists that each fill the panel's width. A full-width card in the same grid as narrow ones keeps every
   * column open, which leaves the narrow cards' row part empty; so each full-width card gets a list of its own.
   */
  function cardRuns(cardsHtml) {
    const holder = document.createElement('ul');
    holder.innerHTML = cardsHtml;
    const runs = [];
    let narrowRun = [];
    const closeRun = () => { if (narrowRun.length) runs.push(narrowRun.join('')); narrowRun = []; };
    for (const card of holder.children) {
      if (card.classList.contains('is-wide')) { closeRun(); runs.push(card.outerHTML); } else narrowRun.push(card.outerHTML);
    }
    closeRun();
    return runs.map((run) => `<ul class="uw-cards">${run}</ul>`).join('');
  }

  function renderEnemies() {
    const year = currentYear();
    const employerKey = currentEmployer();
    const entry = entryByKey.get(employerKey);
    const field = $('uc-employer');
    if (document.activeElement !== field) field.value = entry ? employerLabel(entry, year) : '';
    $('uc-employer-list').innerHTML = factionsIn(year).map((faction) => `<option value="${esc(employerLabel(faction, year))}"></option>`).join('');
    if (!entry) { $('uc-result').innerHTML = '<p class="ratx-muted">Pick an employer.</p>'; $('uc-count').textContent = ''; return; }
    const name = nameIn(entry, year);
    const head = `<div class="uc-employer">${emblem(entry, year, 'is-large')}<div><p class="ratx-eyebrow">Employer in ${year}</p>`
      + `<h3><a href="#" class="ux-link" data-faction="${esc(entry.key)}">${esc(name)}</a> <span class="ux-code">${esc(entry.key)}</span></h3></div>`
      + `<button type="button" class="ratx-button-quiet" data-wars-for="${esc(entry.key)}">Its wars and alliances</button></div>`;
    if (!existsIn(entry, year)) {
      $('uc-count').textContent = '';
      $('uc-result').innerHTML = `${head}<p class="uc-note">${esc(name)} does not exist in ${year} (${esc(yearsText(entry))}), so it hires no one that year.</p>`;
      return;
    }
    const { groups, isNeutral } = enemyGroups(employerKey, year);
    const notes = employerNotes(entry, year);
    if (isNeutral) notes.push(`${name} is neutral. It is only sent against the factions on its exception list, and ones it is at war with.`);
    const isPirate = PIRATE_EMPLOYERS.includes(employerKey);
    let cards = '';
    if (!isPirate) {
      cards = enemyGroupHtml('wars', 'At war', `at least ${WAR_FLOOR * WAR_TIMES} tickets each, near you or not`, groups.war, year)
        + enemyGroupHtml('rivalries', 'Rival', `tickets times ${RIVAL_TIMES}`, groups.rival, year)
        + enemyGroupHtml('alliances', 'Ally', 'left out; 1 ticket each on a covert contract', groups.ally, year)
        + enemyGroupHtml('alliances', 'Shares an ally', 'counts as an ally: left out; 1 ticket each on a covert contract', groups.sharedAlly, year)
        // A neutral employer: the short list is who it can be sent against, so that is the card; the rest is a count
        + (isNeutral ? enemyGroupHtml('neutral', 'On its exception list', 'one ticket per system near you', groups.other, year) : '');
    }
    const others = isPirate ? groups.war.length + groups.rival.length + groups.ally.length + groups.sharedAlly.length + groups.other.length : groups.other.length;
    const factionCount = (count) => `${count} other faction${count === 1 ? '' : 's'}`;
    let rest;
    if (isPirate) rest = `${factionCount(others)} exist in ${year}. Each one near you gets 1 ticket.`;
    else if (isNeutral) rest = `${factionCount(groups.blocked.length)} exist in ${year}. ${name} is neutral towards them, so they are left out.`;
    else rest = `${factionCount(others)} with no tie to it in the files exist in ${year}. Each gets one ticket per system it holds near you, and none if it holds nothing there.`;
    rest = `<p class="uc-note">${esc(rest)}</p>`;
    const noTies = !isPirate && !cards ? `<p class="uc-note">The files tie ${esc(name)} to no faction in ${year}: no war, rival or ally.</p>` : '';
    $('uc-count').textContent = isPirate ? '' : `${groups.war.length} at war · ${groups.rival.length} rival${groups.rival.length === 1 ? '' : 's'} · ${groups.ally.length + groups.sharedAlly.length} allied`;
    $('uc-result').innerHTML = head + notes.map((note) => `<p class="uc-note">${esc(note)}</p>`).join('')
      + cardRuns(cards) + noTies + rest;
  }

  /** The ticket sum: one faction's weight in the standard draw, with the steps written out. */
  function renderTicketSum() {
    const systems = Math.max(0, Math.round(Number($('uc-systems').value) || 0));
    const relation = $('uc-relation').value;
    const covert = $('uc-covert').checked;
    const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
    let text;
    if (relation === 'ally') {
      text = covert ? 'An ally on a covert contract: 1 ticket, whatever it holds.' : 'An ally: left out of the draw. 0 tickets.';
    } else {
      const steps = [`${plural(systems, 'system')} near you: ${plural(systems, 'ticket')}.`];
      let tickets = systems;
      if (relation === 'war' || relation === 'war-rival') {
        if (tickets < WAR_FLOOR) { steps.push(`At war, so raised to ${WAR_FLOOR}.`); tickets = WAR_FLOOR; }
        steps.push(`At war: ${tickets} times ${WAR_TIMES} is ${tickets * WAR_TIMES}.`);
        tickets *= WAR_TIMES;
      }
      if (relation === 'rival' || relation === 'war-rival') {
        steps.push(`A rival: ${tickets} times ${RIVAL_TIMES} is ${tickets * RIVAL_TIMES}.`);
        tickets *= RIVAL_TIMES;
      }
      steps.push(tickets > 0 ? `Result: ${plural(tickets, 'ticket')} in the draw.` : 'Result: 0 tickets, so it is not in the draw.');
      text = steps.join(' ');
    }
    $('uc-sum').textContent = text;
  }

  function renderContracts() {
    if (!universe || currentSection() !== 'contracts') return;
    const year = currentYear();
    $('uc-year').value = year;
    $('uc-year-range').value = year;
    renderEnemies();
    renderTicketSum();
  }

  function fillContractCounts() {
    const count = (tag) => universe.factions.filter((faction) => asList(faction.data.tags).includes(tag)).length;
    const words = (number) => (number === 0 ? 'none' : String(number));
    $('uc-count-corporation').textContent = words(count('CORPORATION'));
    $('uc-count-noble').textContent = words(count('NOBLE'));
  }

  // ---------------------------------------------------------------- sections and wiring
  function showSection() {
    const section = currentSection();
    $('section-units').hidden = section !== 'units';
    $('section-factions').hidden = section !== 'factions';
    $('section-wars').hidden = section !== 'wars';
    $('section-contracts').hidden = section !== 'contracts';
    for (const button of document.querySelectorAll('.ratx-section[data-section]')) {
      const isCurrent = button.dataset.section === section;
      button.classList.toggle('is-current', isCurrent);
      if (isCurrent) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    }
    // The "how the numbers are made" notes are about the roll tables; the data credits below them apply to both
    for (const part of document.querySelectorAll('.ratx-about-grid, #ratx-about-title')) part.hidden = section !== 'units';
  }

  function renderFactions() {
    if (!universe || currentSection() !== 'factions') return;
    const year = currentYear();
    $('ux-year').value = year;
    $('ux-year-range').value = year;
    renderList();
    renderDetail();
  }

  function fillFacts() {
    let entries = 0;
    for (const file of universe.diplomacy) for (const list of Object.values(file.data)) entries += Array.isArray(list) ? list.length : 0;
    const rows = [['Universe data', `mm-data ${String(universe.source.commit).slice(0, 7) || 'unknown'}`],
      ['Factions', universe.factions.length], ['Commands', universe.commands.length],
      ['Wars, alliances and other diplomacy entries', entries], ['Faction logos', universe.images.logos.length],
      ['Camo patterns', asList(universe.images.camos).length]];
    $('ratx-universe-build').innerHTML = rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');
  }

  function wire() {
    for (const button of document.querySelectorAll('.ratx-section[data-section]')) {
      button.addEventListener('click', () => {
        if (button.dataset.section === 'factions') setHash({ sec: 'factions', fac: hashParams().get('fac') || hashParams().get('f') });
        else if (button.dataset.section === 'wars') setHash({ sec: 'wars' });
        else if (button.dataset.section === 'contracts') setHash({ sec: 'contracts' });
        else setHash({ sec: null });
      });
    }
    const setYear = (value) => setHash({ year: clampYear(Number(value) || currentYear()) });
    $('ux-year').min = $('ux-year-range').min = FIRST_YEAR;
    $('ux-year').max = $('ux-year-range').max = LAST_YEAR;
    $('ux-year').addEventListener('change', (event) => setYear(event.target.value));
    // "change", not "input": each new year redraws the Units section too, which is too much work per drag step
    $('ux-year-range').addEventListener('change', (event) => setYear(event.target.value));
    $('ux-search').addEventListener('input', renderList);
    $('ux-active-only').addEventListener('change', renderList);
    // Any element naming a faction opens that faction's page; a command opens its own
    $('section-factions').addEventListener('click', (event) => {
      const rollButton = event.target.closest('[data-roll-table]');
      if (rollButton) { setHash({ sec: null, view: 'table', f: rollButton.dataset.rollTable }); window.scrollTo({ top: 0 }); return; }
      const warsFor = event.target.closest('[data-wars-for]');
      if (warsFor) { $('uw-search').value = warsFor.dataset.warsFor; setHash({ sec: 'wars', war: null }); window.scrollTo({ top: 0 }); return; }
      const camoAll = event.target.closest('[data-camo-all]');
      if (camoAll) { fillCamoStrip(camoAll.closest('.ux-camo'), true); return; }
      const target = event.target.closest('[data-faction]');
      if (!target) return;
      event.preventDefault();
      setHash({ fac: target.dataset.faction });
      if (target.closest('.ux-detail')) $('ux-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('section-factions').addEventListener('toggle', (event) => {
      const details = event.target;
      if (details.classList && details.classList.contains('ux-camo') && details.open && !details.dataset.filled) fillCamoStrip(details, false);
    }, true);
    // Wars and alliances
    $('uw-year').min = $('uw-year-range').min = FIRST_YEAR;
    $('uw-year').max = $('uw-year-range').max = LAST_YEAR;
    $('uw-year').addEventListener('change', (event) => setYear(event.target.value));
    $('uw-year-range').addEventListener('change', (event) => setYear(event.target.value));
    $('uw-search').addEventListener('input', renderWars);
    for (const kind of [...Object.keys(TIMELINE_KINDS), 'rivalries', 'neutral']) $(`uw-kind-${kind}`).addEventListener('change', renderWars);
    $('section-wars').addEventListener('click', (event) => {
      if (event.target.closest('[data-war-close]')) { setHash({ war: null }); return; }
      const yearButton = event.target.closest('[data-war-year]');
      if (yearButton) { setHash({ year: clampYear(Number(yearButton.dataset.warYear)) }); return; }
      const factionLink = event.target.closest('[data-faction]');
      if (factionLink) { event.preventDefault(); setHash({ sec: 'factions', fac: factionLink.dataset.faction }); window.scrollTo({ top: 0 }); return; }
      const warButton = event.target.closest('[data-war]');
      if (!warButton) return;
      setHash({ war: warButton.dataset.war });
      $('uw-detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    // Contracts: the "Try it" panel
    $('uc-year').min = $('uc-year-range').min = FIRST_YEAR;
    $('uc-year').max = $('uc-year-range').max = LAST_YEAR;
    $('uc-year').addEventListener('change', (event) => setYear(event.target.value));
    $('uc-year-range').addEventListener('change', (event) => setYear(event.target.value));
    $('uc-employer').addEventListener('focus', (event) => event.target.select());
    $('uc-employer').addEventListener('change', (event) => {
      const key = employerFromText(event.target.value, currentYear());
      event.target.blur();
      if (key && key !== currentEmployer()) setHash({ emp: key }); else renderEnemies();
    });
    for (const id of ['uc-systems', 'uc-relation', 'uc-covert']) $(id).addEventListener('input', renderTicketSum);
    $('section-contracts').addEventListener('click', (event) => {
      const warsFor = event.target.closest('[data-wars-for]');
      if (warsFor) { $('uw-search').value = warsFor.dataset.warsFor; setHash({ sec: 'wars', war: null }); window.scrollTo({ top: 0 }); return; }
      const factionLink = event.target.closest('[data-faction]');
      if (!factionLink) return;
      event.preventDefault();
      setHash({ sec: 'factions', fac: factionLink.dataset.faction });
      window.scrollTo({ top: 0 });
    });
    window.addEventListener('hashchange', () => { showSection(); renderFactions(); renderWars(); renderContracts(); });
    // The unit data can arrive after a faction's page is drawn; redraw so its Roll table button appears
    window.addEventListener('ratx-units-ready', renderFactions);
  }

  async function start() {
    wire();
    showSection();
    try {
      universe = await loadJson('universe/universe.json.gz');
    } catch (error) {
      $('ux-status').textContent = `Could not load the faction data: ${error.message}`;
      $('uw-status').textContent = `Could not load the diplomacy data: ${error.message}`;
      $('uc-status').textContent = `Could not load the diplomacy data, so the "Try it" panel is off: ${error.message}`;
      $('ratx-universe-build').innerHTML = `<div><dt>Universe data</dt><dd>not loaded (${esc(error.message)})</dd></div>`;
      return;
    }
    indexBundle();
    fillFacts();
    $('ux-status').hidden = true;
    $('ux-layout').hidden = false;
    $('uw-status').hidden = true;
    $('uw-layout').hidden = false;
    $('uc-status').hidden = true;
    $('uc-try').hidden = false;
    fillContractCounts();
    renderFactions();
    renderWars();
    renderContracts();
  }

  start();
})();
