/*
 * MegaMek's Universe Explorer page; today its Units section, which began as the RAT Probability Explorer. Runs RatGen (ratgen.js), the browser copy of MegaMek's RAT Generator, on
 * data/inputs.json.gz written by megamek.utilities.ratdata.RatInputExporter.
 *
 * Two engines are kept: "base" never changes and gives the published odds; "work" carries the person's test edits.
 */
(() => {
  'use strict';

  const root = document.getElementById('ratx');
  const DATA_URL = root.dataset.data || 'data/';
  const MAX_ROWS = 60;
  // MekBay palette on a dark ground: BT yellow, friendly blue, semantic cyan, enemy red, success green, focus lavender
  const SERIES_COLORS = ['#eaae3f', 'rgb(100, 180, 255)', '#17a2b8', 'rgb(220, 80, 80)', '#7dcc80', 'rgb(192, 192, 255)'];
  // Past the six colours above, lines also need two more colours and dash patterns to tell apart
  const EXTRA_COLORS = ['#ff8c42', '#e377c2'];
  const SERIES_DASHES = ['', '8 5', '2 4', '10 4 2 4'];
  // Whole-region tables (Inner Sphere, Clan, Periphery general): listed, but a group's tick-all leaves them out
  const GENERAL_FACTIONS = new Set(['IS', 'CLAN', 'Periphery']);
  const FACTION_GROUPS = ['Inner Sphere', 'Clans', 'Periphery', 'Minor and other'];
  const CHASSIS_SUFFIX = ' (all variants)';
  // The factions ticked when the page opens: a starting example, not a choice the person made
  const STARTER_FACTIONS = ['FS', 'LA', 'DC', 'CC', 'FWL'];
  // The Custom data tab is being finished: while this is false the tab is locked and nothing leads into it
  const CUSTOM_DATA_READY = false;
  const MAX_SUBJECTS = 5;
  // What a line measures: the chance per roll, or of at least one in a lance or a company of rolls
  const MEASURES = {
    roll: { rolls: 1, label: 'chance per roll' },
    lance: { rolls: 4, label: 'chance of at least one in a lance (4 rolls)' },
    company: { rolls: 12, label: 'chance of at least one in a company (12 rolls)' },
  };
  // The Roll table's and Compare factions' column headings for each measure
  const MEASURE_HEADINGS = { roll: 'Chance per roll', lance: 'At least one per lance', company: 'At least one per company' };
  /** A chance per roll turned into the chance of at least one in that many rolls: 1 - (1 - p)^n. */
  const atLeastOne = (perRoll, rolls) => (rolls === 1 ? perRoll : 100 * (1 - (1 - perRoll / 100) ** rolls));
  const BASELINE_STYLE = { color: '#9a9a9a', dash: '6 4', width: 1.75, fillOpacity: 0.5, baseline: true };
  const BIG_CHART = { width: 1200, height: 420, left: 64, right: 1150, top: 20, bottom: 370, font: 12, ticks: 9 };
  const SMALL_CHART = { width: 600, height: 330, left: 70, right: 585, top: 16, bottom: 286, font: 17, ticks: 5 };
  const WEIGHT_CLASS = ['Ultra light', 'Light', 'Medium', 'Heavy', 'Assault', 'Super heavy', 'Small craft',
    'Small DropShip', 'Medium DropShip', 'Large DropShip', 'Small WarShip', 'Large WarShip', 'Small support',
    'Medium support', 'Large support'];
  const CODE_PATTERN = /^(\d+[+-]?(:\d+)?|(![^!:]+:\d+)+)$/;

  const $ = (id) => document.getElementById(id);
  const esc = (text) => String(text).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (value) => (Math.abs(value) >= 10 ? value.toFixed(1) : value.toFixed(2));
  const roleLabel = (role) => role.replace(/_/g, ' ');

  // ---------------------------------------------------------------- links to MekBay
  const MEKBAY_URL = 'https://mekbay.com/';

  /**
   * MekBay's unit id, as MekBay's own buildMegaMekUnitName builds it (scripts/lib/megamek-unit-file-metadata.ts):
   * a type prefix, the chassis without any Clan name, "_", the model, keeping only letters, digits and underscores.
   */
  function mekbayId(model) {
    const support = Boolean(model.support);
    let prefix = '';
    switch (model.unitTypeName) {
      case 'Mek': prefix = model.unitSubType === 'Industrial' ? 'IM' : 'BM'; break;
      case 'ProtoMek': prefix = 'PM'; break;
      case 'Mobile Structure': prefix = 'MS'; break;
      case 'Tank': case 'VTOL': case 'Naval': prefix = support ? 'SV' : 'CV'; break;
      case 'Advanced Building': prefix = 'CV'; break;
      case 'Gun Emplacement': prefix = 'SV'; break;
      case 'BattleArmor': prefix = 'BA'; break;
      case 'Infantry': prefix = 'CI'; break;
      case 'Space Station': prefix = 'SS'; break;
      case 'Warship': prefix = 'WS'; break;
      case 'Jumpship': prefix = 'JS'; break;
      case 'Dropship': prefix = model.movementMode === 'SPHEROID' ? 'DS' : 'DA'; break;
      case 'Small Craft': prefix = 'SC'; break;
      case 'Conventional Fighter': prefix = support ? 'SV' : 'CF'; break;
      case 'AeroSpaceFighter': case 'Aero': prefix = 'AF'; break;
      default: prefix = '';
    }
    return `${prefix}${model.baseChassis || model.chassis}_${model.model}`
      .replace(/[^a-zA-Z0-9_]/g, '')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  /**
   * Whether MekBay's ?shareUnit= accepts a unit file UUID. Its force links (?units=) already do; a single-unit link
   * needs app.ts to try getUnitByUuid before getUnitByName. Until then links use MekBay's name id, which works today.
   */
  const MEKBAY_SHARE_ACCEPTS_UUID = false;

  /** A MekBay link that opens the unit; tab is General (stats) or Factions (availability). */
  function mekbayUrl(model, tab) {
    const unit = (MEKBAY_SHARE_ACCEPTS_UUID && model.uuid) ? model.uuid : mekbayId(model);
    return `${MEKBAY_URL}?${new URLSearchParams({ gs: 'cbt', shareUnit: unit, tab })}`;
  }

  let inputs = null;
  let base = null;
  let work = null;
  const factionByKey = new Map();
  const unitIndexByName = new Map();
  const chassisByLabel = new Map(); // "<chassis> (all variants)" -> entry of inputs.chassis
  const edits = new Map(); // "level|era|index|faction" -> { level, era, index, faction, before, after }
  let renderToken = 0;

  const state = {
    view: 'table', year: 3151, faction: 'IS', unitType: 0, ratings: ['C'], query: '', showAll: false,
    weights: [], motives: null, network: 0, roles: [], strictness: 2, editing: null, extraRows: { model: [], chassis: [] },
    showCommands: false, historyFactions: STARTER_FACTIONS.slice(), historySubjects: ['Atlas AS7-D'],
    historySameScale: true, historyCombine: false, historyStyle: 'lines', historyMeasure: 'roll', gamePreview: false, historyOpenGroups: new Set(),
    tableMeasure: 'roll', compareUnit: '', compareScope: 'all',
  };

  // ---------------------------------------------------------------- loading
  /** Fetches a JSON file from the data folder, unpacking it when the server sent it still gzipped. */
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

  const loadInputs = () => loadJson('inputs.json.gz');

  // ---------------------------------------------------------------- helpers
  const eras = () => inputs.eras;
  const firstYear = () => eras()[0];
  const lastYear = () => eras()[eras().length - 1];
  const clampYear = (year) => Math.min(lastYear(), Math.max(firstYear(), Math.round(year)));
  const floorEra = (year) => { let era = eras()[0]; for (const e of eras()) if (e <= year) era = e; return era; };
  const nextEraAfter = (year) => { for (const e of eras()) if (e > year) return e; return null; };

  function factionName(faction, year) {
    let name = faction.name;
    let best = -Infinity;
    for (const [changeYear, changedName] of Object.entries(faction.namesByYear || {})) {
      const numericYear = Number(changeYear);
      if (numericYear <= year && numericYear > best) { best = numericYear; name = changedName; }
    }
    return name;
  }

  /** The ratings a faction's tables can use, as MekHQ picks them: one pinned level, or each level of its system. */
  function ratingsFor(faction) {
    return faction.ratingLevels.length === 1 ? [faction.ratingLevels[0]] : faction.ratingSystem.slice();
  }
  const ratingArgument = (faction, rating) => (faction.ratingLevels.length === 1 ? null : rating);
  const middleRating = (faction) => { const list = ratingsFor(faction); return list[Math.floor((list.length - 1) / 2)]; };

  /**
   * The rating on another faction's scale at the same place as the one picked, so an Inner Sphere A lines up with a
   * Clan Keshik and a C with Second Line. MegaMek moves between rating systems by level the same way.
   *
   * @param faction    the faction the rating is for
   * @param wanted     the rating picked, from the selected faction's scale
   * @param sourceList the scale the picked rating comes from
   */
  function equivalentRating(faction, wanted, sourceList) {
    const list = ratingsFor(faction);
    if (list.includes(wanted)) return wanted;
    const position = sourceList.indexOf(wanted);
    if (position < 0 || list.length === 1 || sourceList.length < 2) return middleRating(faction);
    const fraction = position / (sourceList.length - 1);
    return list[Math.round(fraction * (list.length - 1))];
  }

  function isActive(faction, year) {
    for (const [first, last] of faction.activeYears) if (year >= first && year <= last) return true;
    return false;
  }

  function parseFactionInput(value) {
    const trimmed = String(value || '').trim();
    const bracketed = trimmed.match(/\(([^()]+)\)\s*$/);
    const key = bracketed ? bracketed[1] : trimmed;
    if (factionByKey.has(key)) return key;
    for (const faction of inputs.factions) {
      if (faction.key.toUpperCase() === key.toUpperCase() || faction.name.toLowerCase() === trimmed.toLowerCase()) return faction.key;
    }
    return null;
  }

  function parseFactionList(text, limit) {
    const keys = [];
    for (const part of String(text).split(/[,;\s]+/)) {
      const key = parseFactionInput(part);
      if (key && !keys.includes(key)) keys.push(key);
    }
    return keys.slice(0, limit);
  }

  function options() {
    return RatGen.filterOptions(state.unitType);
  }

  function motivesInUse() {
    const motiveOptions = options().motives;
    if (motiveOptions.length === 0) return [];
    if (state.motives === null) return motiveOptions.filter((m) => m.ticked).map((m) => m.mode);
    return state.motives.slice();
  }

  function tableParams(factionKey, rating, year, unitType) {
    const faction = factionByKey.get(factionKey);
    return {
      faction: factionKey, user: factionKey, year, unitType: unitType === undefined ? state.unitType : unitType,
      rating: ratingArgument(faction, rating), weightClasses: state.weights.slice(), movementModes: motivesInUse(),
      networkMask: state.network, roles: state.roles.slice(), roleStrictness: state.strictness,
    };
  }

  /** Chance per roll: salvage first (whole-number percentage), otherwise weight over the faction's own unit total. */
  function chances(table) {
    const units = new Map();
    const salvage = new Map();
    if (!table || table.error) return { units, salvage, salvagePct: 0, error: table ? table.error : null };
    const ownShare = (100 - table.salvagePct) / 100;
    for (const [unit, weight] of table.units) units.set(unit, (100 * ownShare * weight) / table.unitTotal);
    if (table.salvageTotal > 0) {
      for (const [key, weight] of table.salvage) salvage.set(key, (table.salvagePct * weight) / table.salvageTotal);
    }
    return { units, salvage, salvagePct: table.salvagePct, error: null };
  }

  // ---------------------------------------------------------------- URL state
  function readHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.has('view')) state.view = params.get('view');
    if (params.has('year')) state.year = Number(params.get('year')) || state.year;
    if (params.has('f')) state.faction = params.get('f');
    if (params.has('t')) { const index = inputs.unitTypes.indexOf(params.get('t')); if (index >= 0) state.unitType = index; }
    if (params.has('r')) state.ratings = params.get('r').split('~').filter(Boolean);
    if (params.has('q')) state.query = params.get('q');
    state.weights = params.has('w') ? params.get('w').split(',').filter(Boolean).map(Number) : [];
    state.motives = params.has('m') ? params.get('m').split(',').filter(Boolean) : null;
    state.network = params.has('n') ? Number(params.get('n')) || 0 : 0;
    state.roles = params.has('roles') ? params.get('roles').split(',').filter(Boolean) : [];
    state.strictness = params.has('s') ? Number(params.get('s')) || 2 : 2;
    state.showCommands = params.get('cmd') === '1';
    // unit holds up to five names split by "~"; older links hold one
    if (params.has('unit')) state.historySubjects = params.get('unit').split('~').map((name) => name.trim()).filter(Boolean).slice(0, MAX_SUBJECTS);
    state.historySameScale = params.get('hs') !== '0';
    state.historyCombine = params.get('hc') === '1';
    state.historyStyle = ['stacked', 'share'].includes(params.get('hst')) ? params.get('hst') : 'lines';
    state.historyMeasure = MEASURES[params.get('hm')] ? params.get('hm') : 'roll';
    if (params.has('hf')) state.historyFactions = parseFactionList(params.get('hf'), Infinity);
    if (params.has('cf')) $('c-factions').value = params.get('cf');
    state.tableMeasure = MEASURES[params.get('tm')] ? params.get('tm') : 'roll';
    state.compareUnit = params.get('cu') || '';
    state.compareScope = params.get('cs') || 'all';
    // edit=<unit name> opens that unit's code editor, so other pages can link straight to it
    if (params.has('edit')) {
      const index = unitIndexByName.get(params.get('edit'));
      if (index !== undefined) {
        state.editing = index;
        // Show the unit's own table: a Clan Cluster link names battle armor as well as 'Meks
        const unitType = work.models[index].unitType;
        state.unitType = unitType === 18 ? 9 : unitType;
      }
    }
  }

  function writeHash() {
    const params = new URLSearchParams();
    params.set('view', state.view);
    params.set('year', state.year);
    params.set('f', state.faction);
    params.set('t', inputs.unitTypes[state.unitType]);
    params.set('r', state.ratings.join('~'));
    if (state.query) params.set('q', state.query);
    if (state.weights.length) params.set('w', state.weights.join(','));
    if (state.motives !== null) params.set('m', state.motives.join(','));
    if (state.network) params.set('n', state.network);
    if (state.roles.length) params.set('roles', state.roles.join(','));
    if (state.strictness !== 2) params.set('s', state.strictness);
    if (state.showCommands) params.set('cmd', '1');
    if (state.view === 'history') { params.set('unit', state.historySubjects.join('~')); params.set('hf', state.historyFactions.join(',')); if (!state.historySameScale) params.set('hs', '0'); if (state.historyCombine) params.set('hc', '1'); if (state.historyStyle !== 'lines') params.set('hst', state.historyStyle); if (state.historyMeasure !== 'roll') params.set('hm', state.historyMeasure); }
    if (state.view === 'compare') {
      params.set('cf', $('c-factions').value);
      if (state.compareUnit) { params.set('cu', state.compareUnit); params.set('cs', state.compareScope); }
    }
    if ((state.view === 'table' || state.view === 'compare') && state.tableMeasure !== 'roll') params.set('tm', state.tableMeasure);
    if (state.editing !== null && work.models[state.editing]) params.set('edit', work.models[state.editing].key);
    // sec, fac, war and emp belong to the Factions, Wars and Contracts sections (universe.js); keep them when this page rewrites the address
    const current = new URLSearchParams(location.hash.slice(1));
    for (const kept of ['sec', 'fac', 'war', 'emp']) if (current.has(kept)) params.set(kept, current.get(kept));
    history.replaceState(null, '', `#${params}`);
  }

  // ---------------------------------------------------------------- filters
  function refreshFactionList() {
    const list = [];
    for (const faction of inputs.factions) {
      if (isActive(faction, state.year)) list.push(`<option value="${esc(`${factionName(faction, state.year)} (${faction.key})`)}"></option>`);
    }
    $('f-faction-list').innerHTML = list.join('');
    const current = factionByKey.get(state.faction);
    if (current && !picker.open) $('f-faction').value = factionLabel(current);
  }

  // ---- Faction picker: a searchable dropdown. Click shows every faction active in the year; typing filters by
  // name or code; arrows move, Enter picks, Escape puts the current faction back.
  const picker = { open: false, matches: [], active: -1 };

  function factionLabel(faction) {
    return `${factionName(faction, state.year)} (${faction.key})`;
  }

  /** A command or other sub-faction: its code has a dot, such as FWL.MM or BAN.HW. */
  const isCommand = (faction) => faction.key.includes('.');

  function factionMatches(text) {
    const query = text.trim().toLowerCase();
    const exactCode = [];
    const rest = [];
    for (const faction of inputs.factions) {
      if (!isActive(faction, state.year)) continue;
      const label = factionLabel(faction).toLowerCase();
      if (query && faction.key.toLowerCase() === query) exactCode.push(faction);
      // Commands are listed only when asked for, apart from the faction on show
      else if (isCommand(faction) && !state.showCommands && faction.key !== state.faction) continue;
      else if (!query || label.includes(query)) rest.push(faction);
    }
    rest.sort((a, b) => factionName(a, state.year).localeCompare(factionName(b, state.year)));
    return exactCode.concat(rest);
  }

  function drawFactionOptions() {
    const list = $('f-faction-options');
    if (!picker.matches.length) {
      list.innerHTML = '<li class="ratx-combo-empty" role="presentation">No faction active in this year matches.'
        + (state.showCommands ? '' : ' Tick Show commands to search commands too.') + '</li>';
      return;
    }
    list.innerHTML = picker.matches.map((faction, position) => `<li role="option" id="f-faction-option-${position}"`
      + ` data-key="${esc(faction.key)}" aria-selected="${position === picker.active}"`
      + ` class="${faction.key === state.faction ? 'is-current' : ''}${position === picker.active ? ' is-active' : ''}">`
      + `<span>${esc(factionName(faction, state.year))}</span><span class="ratx-combo-key">${esc(faction.key)}</span></li>`).join('');
    const input = $('f-faction');
    if (picker.active >= 0) {
      input.setAttribute('aria-activedescendant', `f-faction-option-${picker.active}`);
      const item = list.children[picker.active];
      if (item) item.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function openFactionPicker(filterText) {
    picker.open = true;
    picker.matches = factionMatches(filterText);
    const currentPosition = picker.matches.findIndex((faction) => faction.key === state.faction);
    picker.active = filterText ? (picker.matches.length ? 0 : -1) : currentPosition;
    $('f-faction-options').hidden = false;
    $('f-faction').setAttribute('aria-expanded', 'true');
    drawFactionOptions();
  }

  function closeFactionPicker(restoreText) {
    picker.open = false;
    $('f-faction-options').hidden = true;
    $('f-faction').setAttribute('aria-expanded', 'false');
    $('f-faction').removeAttribute('aria-activedescendant');
    const current = factionByKey.get(state.faction);
    if (restoreText && current) $('f-faction').value = factionLabel(current);
  }

  function pickFaction(key) {
    closeFactionPicker(false);
    if (key && key !== state.faction) {
      state.faction = key;
      render();
    }
    const current = factionByKey.get(state.faction);
    if (current) $('f-faction').value = factionLabel(current);
  }

  function wireFactionPicker() {
    const input = $('f-faction');
    const list = $('f-faction-options');
    input.addEventListener('focus', () => { input.select(); openFactionPicker(''); });
    input.addEventListener('click', () => { if (!picker.open) openFactionPicker(''); });
    input.addEventListener('input', () => openFactionPicker(input.value));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!picker.open) { openFactionPicker(''); return; }
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const count = picker.matches.length;
        if (count) picker.active = (picker.active + step + count) % count;
        drawFactionOptions();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const chosen = picker.matches[picker.active];
        pickFaction(chosen ? chosen.key : parseFactionInput(input.value));
      } else if (event.key === 'Escape') {
        closeFactionPicker(true);
        input.select();
      }
    });
    // mousedown, not click: it runs before the input loses focus and closes the list
    list.addEventListener('mousedown', (event) => {
      const item = event.target.closest('[data-key]');
      if (!item) return;
      event.preventDefault();
      pickFaction(item.dataset.key);
    });
    input.addEventListener('blur', () => {
      if (!picker.open) return;
      const typed = parseFactionInput(input.value);
      if (typed && typed !== state.faction) pickFaction(typed);
      else closeFactionPicker(true);
    });
  }

  /** The ratings picked before All was clicked, so a second click on All can put them back. */
  let ratingsBeforeAll = [];

  function refreshRatings() {
    const faction = factionByKey.get(state.faction);
    if (!faction) { $('f-ratings').innerHTML = ''; return; }
    const available = ratingsFor(faction);
    state.ratings = state.ratings.filter((rating) => available.includes(rating));
    if (state.ratings.length === 0) state.ratings = [middleRating(faction)];
    const multi = state.view === 'table' || state.view === 'history';
    if (!multi && state.ratings.length > 1) state.ratings = [state.ratings[0]];
    $('f-ratings').innerHTML = available.map((rating) =>
      `<button type="button" class="ratx-pill" data-rating="${esc(rating)}" aria-pressed="${state.ratings.includes(rating)}">${esc(rating)}</button>`).join('')
      + (multi && available.length > 1 ? `<button type="button" class="ratx-pill" data-rating="*all*" aria-pressed="${state.ratings.length === available.length}">All</button>` : '');
  }

  function refreshUnitTypes() {
    const faction = factionByKey.get(state.faction);
    const types = [];
    for (let type = 0; type < inputs.unitTypes.length; type++) {
      if (state.view === 'compare') { types.push(type); continue; }
      if (!faction) continue;
      const params = { faction: state.faction, user: state.faction, year: state.year, unitType: type,
        rating: ratingArgument(faction, middleRating(faction)), roleStrictness: 2 };
      if (work.findTable(params).units.length > 0) types.push(type);
    }
    if (types.length > 0 && !types.includes(state.unitType)) {
      state.unitType = types.includes(0) ? 0 : types[0];
      resetRatGenOptions();
    }
    $('f-type').innerHTML = types.map((type) => `<option value="${type}" ${type === state.unitType ? 'selected' : ''}>${esc(inputs.unitTypes[type])}</option>`).join('');
  }

  function resetRatGenOptions() {
    state.weights = [];
    state.motives = null;
    state.network = 0;
    state.roles = [];
  }

  function refreshRatGenOptions() {
    const opts = options();
    $('f-weights-box').hidden = opts.weightClasses.length === 0;
    $('f-weights').innerHTML = opts.weightClasses.map((w) =>
      `<label class="ratx-check"><input type="checkbox" data-weight="${w.value}" ${state.weights.includes(w.value) ? 'checked' : ''}> ${esc(w.label)}</label>`).join('');
    const motives = motivesInUse();
    $('f-motives-box').hidden = opts.motives.length === 0;
    $('f-motives').innerHTML = opts.motives.map((m) =>
      `<label class="ratx-check"><input type="checkbox" data-motive="${m.mode}" ${motives.includes(m.mode) ? 'checked' : ''}> ${esc(m.label)}</label>`).join('');
    $('f-network-box').hidden = opts.networks.length === 0;
    $('f-network').innerHTML = opts.networks.map((n) =>
      `<label class="ratx-check"><input type="radio" name="f-network" data-network="${n.mask}" ${state.network === n.mask ? 'checked' : ''}> ${esc(n.label)}</label>`).join('');
    const roles = inputs.roles.filter((role) => RatGen.roleFitsUnitType(role, state.unitType))
      .sort((a, b) => roleLabel(a).localeCompare(roleLabel(b)));
    state.roles = state.roles.filter((role) => roles.includes(role));
    $('f-roles').innerHTML = roles.map((role) =>
      `<label class="ratx-check"><input type="checkbox" data-role="${role}" ${state.roles.includes(role) ? 'checked' : ''}> ${esc(roleLabel(role))}</label>`).join('');
    $('f-strictness').value = String(state.strictness);

    const summary = [];
    if (state.weights.length) summary.push(state.weights.map((weightClass) => WEIGHT_CLASS[weightClass]).join(', '));
    const defaults = opts.motives.filter((m) => m.ticked).map((m) => m.mode).join(',');
    if (opts.motives.length && motives.join(',') !== defaults) summary.push(`motive: ${motives.length} of ${opts.motives.length}`);
    if (state.network) summary.push((opts.networks.find((n) => n.mask === state.network) || {}).label);
    if (state.roles.length) summary.push(`${state.roles.map(roleLabel).join(' + ')} (${['', 'low', 'medium', 'high'][state.strictness]})`);
    $('f-ratgen-summary').textContent = summary.length ? `· ${summary.join(' · ')}` : '· none set';
  }

  // ---- Where the selected faction's codes come from, in the order the RAT Generator looks
  /**
   * The codes a faction's own units are filed under, in the order the engine reads them (ratgen.js lineageCodes): the
   * name it went by in the year first, then its key, then its other names.
   */
  function ownCodes(faction, year) {
    const years = Object.keys(faction.aliasesByYear || {}).map(Number).sort((a, b) => a - b);
    if (years.length === 0) return [faction.key];
    let active = null;
    for (const aliasYear of years) if (aliasYear <= year) active = faction.aliasesByYear[aliasYear];
    const codes = [active !== null ? active : faction.key];
    if (!codes.includes(faction.key)) codes.push(faction.key);
    for (const aliasYear of years) {
      const code = faction.aliasesByYear[aliasYear];
      if (!codes.includes(code)) codes.push(code);
    }
    return codes;
  }

  function lineageLink(key) {
    const faction = factionByKey.get(key);
    if (!faction) return `<span class="ratx-lineage-step"><span class="ratx-combo-key">${esc(key)}</span></span>`;
    return `<a class="ratx-lineage-step" href="#" data-lineage-goto="${esc(key)}" title="Show ${esc(factionName(faction, state.year))}">`
      + `${esc(factionName(faction, state.year))} <span class="ratx-combo-key">${esc(key)}</span></a>`;
  }

  function refreshLineage() {
    const start = factionByKey.get(state.faction);
    if (!start) { $('f-lineage').innerHTML = ''; return; }
    const steps = [];
    const seen = new Set();
    let faction = start;
    let ending = null;
    while (faction && !seen.has(faction.key)) {
      seen.add(faction.key);
      const codes = ownCodes(faction, state.year);
      steps.push(lineageLink(faction.key)
        + (codes.length > 1 ? ` <span class="ratx-hint">(codes filed under ${codes.map(esc).join(', then ')})</span>` : ''));
      const parents = faction.parents || [];
      if (parents.length === 1) {
        faction = factionByKey.get(parents[0]);
        // "General" (or a code with no faction record) reads the General codes, as findChassisByKey does
        if (!faction) ending = '<span class="ratx-lineage-step">General</span>';
      } else if (parents.length > 1) {
        ending = `<span class="ratx-lineage-step">the average of ${parents.map(lineageLink).join(' and ')}</span>`
          + ' <span class="ratx-hint">(each with its own fallback)</span>';
        faction = null;
      } else {
        ending = '<span class="ratx-lineage-step">General</span>';
        faction = null;
      }
    }
    if (ending) steps.push(ending);
    const tip = 'For each chassis and model, the RAT Generator uses the first code it finds, left to right. '
      + "It reads the faction's own code first, then its parent faction's, and so on. A faction with several "
      + 'parents takes the average of their codes. General is the code for any faction with none of its own. '
      + 'A faction that changed its name reads the codes under its name for that year first, then its other names. '
      + 'Click a faction to show its table.';
    $('f-lineage').innerHTML = `${tipLabel('Codes come from', tip)} ${steps.join(' <span class="ratx-lineage-arrow" aria-hidden="true">&rarr;</span> ')}`;
  }

  function showFieldsForView() {
    for (const element of document.querySelectorAll('[data-views]')) element.hidden = !element.dataset.views.split(' ').includes(state.view);
    for (const tab of document.querySelectorAll('.ratx-tab')) tab.setAttribute('aria-pressed', String(tab.dataset.view === state.view));
    for (const view of ['table', 'history', 'compare', 'custom']) $(`view-${view}`).hidden = view !== state.view;
    // The Custom data tab has its own boxes; the shared filters belong to the three look-up tabs
    $('ratx-filters').hidden = state.view === 'custom';
  }

  function setNote(text) {
    $('ratx-note').hidden = !text;
    $('ratx-note').textContent = text || '';
  }

  // ---------------------------------------------------------------- edits
  const editKey = (level, era, index, faction) => `${level}|${era}|${index}|${faction}`;

  function originalCode(level, era, index, faction) {
    const found = base.getCodes(level, era, index).find((entry) => entry.faction === faction);
    return found ? found.code : '';
  }

  function applyEdit(level, era, index, faction, value) {
    const code = value.trim();
    if (code && !CODE_PATTERN.test(code)) throw new Error(`"${code}" is not an availability code. Use a number such as 6, 7+, 5-, 4:3055 or !A:6!B:4.`);
    suspendLayers();
    work.setCode(level, era, index, faction, code || null);
    const key = editKey(level, era, index, faction);
    const before = originalCode(level, era, index, faction);
    if (before === code) edits.delete(key);
    else edits.set(key, { level, era, index, faction, before, after: code });
  }

  function editLabel(edit) {
    const name = edit.level === 'model' ? work.models[edit.index].key : work.chassis[edit.index].name;
    return `${edit.era}.xml · ${edit.level} ${name} · ${edit.faction}: ${edit.before || '(none)'} → ${edit.after || '(removed)'}`;
  }

  function refreshEditsBanner() {
    $('ratx-edits').hidden = edits.size === 0;
    $('ratx-edits-count').textContent = `${edits.size} test edit${edits.size === 1 ? '' : 's'} active`;
    $('ratx-game-preview').checked = state.gamePreview;
    $('ratx-preview-count').textContent = state.gamePreview
      ? `· ${previewApplied.size} chassis code${previewApplied.size === 1 ? '' : 's'} changed by the preview`
      : '';
    $('ratx-edits-list').innerHTML = [...edits.values()].map((edit) =>
      `<li><span>${esc(editLabel(edit))}</span> <button type="button" class="ratx-button-quiet" data-undo="${esc(editKey(edit.level, edit.era, edit.index, edit.faction))}">Undo</button></li>`).join('');
  }

  // ---------------------------------------------------------------- export to unit files
  // MegaMek reads Force Generator availability from a unit's own file (megamek #8514): "availability:3050-3059 FS:7"
  // in a .mtf, or the same codes in an <availability> block in a .blk. The loader works era by era: a line covering an
  // era replaces that era's codes for the factions it names, and other eras keep canon. On a canon unit it replaces the
  // CHASSIS code for those factions too, with the same value (UnitFileAvailabilityLoader.addChassisAvailability). The
  // editor here sets model and chassis codes apart, so a pasted line can do more than the edit did. The game preview
  // applies those chassis codes, so the charts show what the pasted file really does.

  const previewApplied = new Map(); // editKey of a chassis cell -> { era, index, faction, prior } while the preview is on

  /** An era's last year, the year before the next era starts; {@code null} for the last era, which never ends. */
  const eraLastYear = (era) => { const next = nextEraAfter(era); return next === null ? null : next - 1; };

  /** A code with its faction in front, as a unit file wants it: FS:7, FS:5+:3055, or FS!A:6!B:4. */
  const unitFileCode = (faction, code) => (code.startsWith('!') ? `${faction}${code}` : `${faction}:${code}`);

  /** The plain number in a code such as 7, 7+ or 5:3055; {@code null} for the per-rating form or no code. */
  function codeNumber(code) {
    const match = /^(\d+)/.exec(code || '');
    return match ? Number(match[1]) : null;
  }

  /**
   * The model edits turned into unit-file lines, one entry per unit. Back-to-back eras with the same code for a faction
   * merge into one range, and factions sharing a range share a line. A removed code has no unit-file form: a unit file
   * cannot make a faction fall back to its parent's code. Those go in {@code eraFilesOnly}, with every chassis edit.
   */
  function unitFileExport() {
    const byModel = new Map();
    const eraFilesOnly = [];
    for (const edit of edits.values()) {
      if (edit.level !== 'model' || !edit.after) { eraFilesOnly.push(edit); continue; }
      if (!byModel.has(edit.index)) byModel.set(edit.index, new Map());
      const byFaction = byModel.get(edit.index);
      if (!byFaction.has(edit.faction)) byFaction.set(edit.faction, new Map());
      byFaction.get(edit.faction).set(edit.era, edit.after);
    }
    const units = [];
    for (const [modelIndex, byFaction] of byModel) {
      const lines = new Map(); // "start-end" -> { start, end, codes: [] }
      for (const [faction, codeByEra] of byFaction) {
        let run = null;
        const closeRun = () => {
          if (!run) return;
          const end = eraLastYear(run.lastEra);
          const range = `${run.start}-${end === null ? '' : end}`;
          if (!lines.has(range)) lines.set(range, { start: run.start, range, codes: [] });
          lines.get(range).codes.push(unitFileCode(faction, run.code));
          run = null;
        };
        for (const era of eras()) {
          const code = codeByEra.get(era);
          if (code !== undefined && run && run.code === code && nextEraAfter(run.lastEra) === era) { run.lastEra = era; continue; }
          closeRun();
          if (code !== undefined) run = { start: era, lastEra: era, code };
        }
        closeRun();
      }
      const sorted = [...lines.values()].sort((first, second) => first.start - second.start);
      units.push({ modelIndex, model: work.models[modelIndex], entries: sorted.map((line) => `${line.range} ${line.codes.join(',')}`), byFaction });
    }
    return { units, eraFilesOnly };
  }

  /**
   * The chassis codes the game sets from the exported lines: each edited model's code for that faction and era. Where
   * two edited variants of one chassis disagree, the game takes whichever file it loads last; the preview takes the
   * higher, and the export panel says they disagree.
   */
  function derivedChassisCodes() {
    const derived = new Map();
    for (const edit of edits.values()) {
      if (edit.level !== 'model' || !edit.after) continue;
      const chassisRecord = work.chassisByKey.get(work.models[edit.index].chassisKey);
      const key = editKey('chassis', edit.era, chassisRecord.index, edit.faction);
      const existing = derived.get(key);
      const conflict = Boolean(existing && existing.code !== edit.after);
      if (!existing || (codeNumber(edit.after) ?? -1) > (codeNumber(existing.code) ?? -1)) {
        derived.set(key, { era: edit.era, index: chassisRecord.index, faction: edit.faction, code: edit.after, conflict: conflict || (existing && existing.conflict) });
      } else if (conflict) {
        existing.conflict = true;
      }
    }
    return derived;
  }

  /** The chassis code in the work engine as the person left it, ignoring the preview. */
  function chassisCodeWithoutPreview(era, index, faction) {
    const applied = previewApplied.get(editKey('chassis', era, index, faction));
    if (applied) return applied.prior;
    const found = work.getCodes('chassis', era, index).find((entry) => entry.faction === faction);
    return found ? found.code : null;
  }

  /**
   * Takes the preview's chassis codes out, so the work engine holds only the person's own edits. Anything that reads or
   * writes codes as an edit calls this first; the next render puts the preview back.
   */
  function suspendGamePreview() {
    for (const applied of previewApplied.values()) work.setCode('chassis', applied.era, applied.index, applied.faction, applied.prior);
    previewApplied.clear();
  }

  /** Puts the preview's chassis codes in, or takes them out, so the work engine matches the switch and the edits. */
  function syncGamePreview() {
    suspendGamePreview();
    revertUnitFiles();
    applyUnitFiles();
    if (!state.gamePreview) return;
    for (const [key, cell] of derivedChassisCodes()) {
      const prior = chassisCodeWithoutPreview(cell.era, cell.index, cell.faction);
      previewApplied.set(key, { era: cell.era, index: cell.index, faction: cell.faction, prior });
      work.setCode('chassis', cell.era, cell.index, cell.faction, cell.code);
    }
  }

  /** What a pasted line does to the chassis beyond the edit itself, in words, one sentence per faction and range. */
  function chassisWarnings(unit, derived) {
    const chassisRecord = work.chassisByKey.get(unit.model.chassisKey);
    const warnings = [];
    for (const [faction, codeByEra] of unit.byFaction) {
      // Back-to-back eras that say the same thing share one sentence, as their lines share one range
      let run = null;
      const closeRun = () => {
        if (!run) return;
        const end = eraLastYear(run.lastEra);
        const when = `${run.start}-${end === null ? 'on' : end}`;
        if (run.conflict) {
          warnings.push(`${faction} ${when}: other edited ${chassisRecord.name} variants give a different code. The game uses whichever file it loads last.`);
        }
        if (run.prior !== run.code) {
          const before = codeNumber(run.prior);
          const after = codeNumber(run.code);
          let effect = '';
          if (before !== null && after !== null && before !== after) {
            const factor = 2 ** ((after - before) / 2);
            effect = factor > 1 ? ` That makes the whole ${chassisRecord.name} about ${factor.toFixed(1)}x as common.` : ` That makes the whole ${chassisRecord.name} about ${(1 / factor).toFixed(1)}x rarer.`;
          }
          warnings.push(`${faction} ${when}: also sets the ${chassisRecord.name} chassis to ${run.code} (now ${run.prior || 'none, falls back to a parent faction'}).${effect}`);
        }
        run = null;
      };
      for (const era of eras()) {
        const code = codeByEra.get(era);
        if (code === undefined) { closeRun(); continue; }
        const derivedCell = derived.get(editKey('chassis', era, chassisRecord.index, faction));
        const prior = chassisCodeWithoutPreview(era, chassisRecord.index, faction);
        const conflict = Boolean(derivedCell && derivedCell.conflict);
        const continues = run && run.code === code && run.prior === prior && run.conflict === conflict && nextEraAfter(run.lastEra) === era;
        if (continues) { run.lastEra = era; continue; }
        closeRun();
        run = { start: era, lastEra: era, code, prior, conflict };
      }
      closeRun();
    }
    return warnings;
  }

  function renderExportPanel() {
    const panel = $('ratx-export');
    if (panel.hidden) return;
    const { units, eraFilesOnly } = unitFileExport();
    const derived = derivedChassisCodes();
    const html = [];
    for (const unit of units) {
      const isMek = inputs.unitTypes[unit.model.unitType] === 'Mek';
      const text = isMek
        ? unit.entries.map((entry) => `availability:${entry}`).join('\n')
        : `<availability>\n${unit.entries.join('\n')}\n</availability>`;
      const warnings = chassisWarnings(unit, derived);
      html.push(`<div class="ratx-export-unit"><div class="ratx-export-head"><strong>${esc(unit.model.key)}</strong>`
        + ` <span class="ratx-hint">paste into the unit's ${isMek ? '.mtf' : '.blk'} file</span>`
        + `<button type="button" class="ratx-button-quiet" data-copy-export="${unit.modelIndex}">Copy</button></div>`
        + `<pre class="ratx-export-text" id="ratx-export-${unit.modelIndex}">${esc(text)}</pre>`
        + (warnings.length ? `<ul class="ratx-export-warn">${warnings.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>` : '')
        + '</div>');
    }
    if (units.length === 0) html.push('<p class="ratx-muted">No model codes changed yet. Only model edits can go in a unit file.</p>');
    // A line for a custom faction only works once that faction's file is installed
    const customCodes = new Set();
    for (const unit of units) for (const faction of unit.byFaction.keys()) if (customFactions.has(faction)) customCodes.add(faction);
    if (customCodes.size) {
      html.push(`<p class="ratx-cf-warning">${[...customCodes].map((code) => `<code>${esc(code)}</code>`).join(', ')}`
        + ` ${customCodes.size === 1 ? 'is a custom faction' : 'are custom factions'}. MegaMek ignores these lines until`
        + ` <code>data/universe/factions/CODE.yml</code> is in your user files directory with that exact <code>key:</code>.</p>`);
    }
    if (eraFilesOnly.length) {
      html.push('<div class="ratx-export-unit"><strong>Era files only</strong> <span class="ratx-hint">a unit file cannot hold these: chassis edits, and removed codes (a unit file cannot fall back to a parent faction)</span>'
        + `<ul class="ratx-export-other">${eraFilesOnly.map((edit) => `<li>${esc(editLabel(edit))}</li>`).join('')}</ul></div>`);
    }
    html.push('<p class="ratx-help">On a canon unit the line replaces canon for the factions and years it names, and MegaMek logs a [UnitAvailability] line saying so. After pasting: File &rarr; Units &rarr; Rebuild Unit Cache, then restart MegaMek. Details: docs/Customization/RAT and Force Generator Stuff/custom-unit-availability.txt.</p>');
    $('ratx-export-body').innerHTML = html.join('');
  }

  // ---------------------------------------------------------------- additions to the engines
  // ratgen.js is MegaMek's file (megamek/web/ratgen/ratgen.js): the nightly data job copies MegaMek's copy over the
  // site's whenever they differ, so nothing may be added to it here. The engine hands out the lists it works from
  // (factions, models, chassis, chassisByKey), so custom factions and units are added to those lists from this file.

  /** Adds a faction the data file does not have, or replaces one added before. It is shaped like an inputs.factions entry. */
  function engineAddFaction(engine, faction) {
    engine.factions.set(faction.key, { ...faction, aliasYears: [], activeYears: faction.activeYears });
  }

  /** Takes out a faction added with engineAddFaction. Codes that name it should be cleared first. */
  function engineRemoveFaction(engine, key) {
    engine.factions.delete(key);
  }

  /**
   * Adds a unit the data file does not have and returns its index. It takes the fields of an inputs.models entry. It
   * joins the chassis its chassisKey names, or starts a new one. The two engines share each chassis's list of models,
   * so the list is only added to once.
   */
  function engineAddModel(engine, fields) {
    let chassisRecord = engine.chassisByKey.get(fields.chassisKey);
    if (!chassisRecord) {
      chassisRecord = {
        key: fields.chassisKey, name: fields.chassis, unitType: fields.unitType, omni: fields.omni, clan: fields.clan,
        introYear: fields.introYear, models: [], index: engine.chassis.length,
      };
      engine.chassis.push(chassisRecord);
      engine.chassisByKey.set(chassisRecord.key, chassisRecord);
    }
    const index = engine.models.length;
    engine.models.push({ ...fields, index, roleSet: new Set(fields.roles) });
    if (!chassisRecord.models.includes(index)) chassisRecord.models.push(index);
    return index;
  }

  /** Changes a unit added with engineAddModel, such as its roles. Its chassis stays as it was. */
  function engineUpdateModel(engine, index, fields) {
    Object.assign(engine.models[index], fields, { index });
    engine.models[index].roleSet = new Set(engine.models[index].roles);
  }

  // ---------------------------------------------------------------- custom factions (this tab only)
  // A player's own faction is a .yml file in data/universe/factions under their user files directory; MegaMek and
  // MekHQ both read it through Factions2. Here a custom faction is typed into a form or read from that file, used in
  // this tab, and thrown away on reload. Nothing is uploaded: a loaded file is read in the browser.
  //
  // MegaMek gives such a faction no era settings of its own, so it borrows from its parents (fallBackFactions) the way
  // FactionRecord does: unit codes and the weight mix (parents added slot by slot), and the tech percentages (parents
  // averaged, rounded down). It gets no salvage (getPctSalvage has no fallback) and no Omni, tech or upgrade margin.

  const CUSTOM_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
  const YAML_LIST_KEYS = new Set(['tags', 'ratingLevels', 'fallBackFactions']);
  const customFactions = new Map(); // key -> { definition, fromFile }

  /** A YAML line without its comment; a # inside quotes is kept. */
  function stripYamlComment(line) {
    let quote = null;
    for (let position = 0; position < line.length; position++) {
      const character = line[position];
      if (quote) { if (character === quote) quote = null; continue; }
      if (character === '"' || character === "'") { quote = character; continue; }
      if (character === '#' && (position === 0 || /\s/.test(line[position - 1]))) return line.slice(0, position);
    }
    return line;
  }

  const unquoteYaml = (value) => {
    const trimmed = value.trim();
    const quoted = /^"(.*)"$/.exec(trimmed) || /^'(.*)'$/.exec(trimmed);
    return quoted ? quoted[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\') : trimmed;
  };

  /**
   * Reads the few fields the RAT Generator uses from a faction .yml: key, name, yearsActive, tags, ratingLevels and
   * fallBackFactions. Everything else in the file (leaders, colours, camos) is left alone, since only MegaMek needs it.
   */
  function parseFactionYaml(text) {
    const definition = { key: '', name: '', yearsActive: [], tags: [], ratingLevels: [], fallBackFactions: [] };
    let section = null;
    let currentRange = null;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = stripYamlComment(rawLine);
      if (!line.trim()) continue;
      const indent = line.length - line.trimStart().length;
      const trimmed = line.trim();
      if (indent === 0) {
        currentRange = null;
        const field = /^([A-Za-z]+):\s*(.*)$/.exec(trimmed);
        section = field ? field[1] : null;
        if (!field) continue;
        const value = field[2];
        if (section === 'key') definition.key = unquoteYaml(value);
        else if (section === 'name') definition.name = unquoteYaml(value);
        else if (YAML_LIST_KEYS.has(section) && value.trim().startsWith('[')) {
          definition[section] = value.trim().replace(/^\[|\]$/g, '').split(',').map(unquoteYaml).filter(Boolean);
        }
        continue;
      }
      const yearField = (text) => /^(start|end):\s*(\d+)/.exec(text);
      if (trimmed.startsWith('- ')) {
        const item = trimmed.slice(2).trim();
        if (section === 'yearsActive') {
          currentRange = {};
          definition.yearsActive.push(currentRange);
          const field = yearField(item);
          if (field) currentRange[field[1]] = Number(field[2]);
        } else if (YAML_LIST_KEYS.has(section)) {
          definition[section].push(unquoteYaml(item));
        }
        continue;
      }
      if (section === 'yearsActive' && currentRange) {
        const field = yearField(trimmed);
        if (field) currentRange[field[1]] = Number(field[2]);
      }
    }
    return definition;
  }

  /** A faction .yml MegaMek and MekHQ can load, holding only what the form asks for. */
  function factionYaml(definition) {
    const quote = (text) => `"${String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    const list = (name, values) => (values.length ? [`${name}:`, ...values.map((value) => `  - ${value.includes(':') || value.includes('#') ? quote(value) : value}`)] : []);
    const lines = [
      '# Custom faction, made with MegaMek\'s Universe Explorer.',
      `# Save it as data/universe/factions/${definition.key}.yml inside your user files directory`,
      '# (MegaMek: Client Settings, User Files Directory), then restart MegaMek or MekHQ.',
      `key: ${definition.key}`,
      `name: ${quote(definition.name)}`,
      'sucsCodes: []',
    ];
    if (definition.yearsActive.length) {
      lines.push('yearsActive:');
      for (const range of definition.yearsActive) {
        lines.push(`  - start: ${range.start}`);
        if (range.end) lines.push(`    end: ${range.end}`);
      }
    }
    lines.push(...list('tags', definition.tags), ...list('ratingLevels', definition.ratingLevels), ...list('fallBackFactions', definition.fallBackFactions));
    return `${lines.join('\n')}\n`;
  }

  /** The rating scale MegaMek uses for it: its own with two or more levels, else the first parent's that fits. */
  function customRatingSystem(definition) {
    if (definition.ratingLevels.length >= 2) return definition.ratingLevels.slice();
    for (const parentKey of definition.fallBackFactions) {
      const parent = factionByKey.get(parentKey);
      const parentSystem = parent ? parent.ratingSystem : [];
      const fits = definition.ratingLevels.length === 0 || parentSystem.includes(definition.ratingLevels[0]);
      if (parentSystem.length > 1 && fits) return parentSystem.slice();
    }
    return definition.ratingLevels.slice();
  }

  /**
   * Era settings borrowed from the parents, as FactionRecord resolves them for a faction with none of its own. The
   * parents' settings in the data file are already resolved, so one level of borrowing is the whole chain.
   */
  function inheritedEraSettings(parents, ratingCount) {
    const settingsByEra = {};
    for (const era of eras()) {
      const parentSettings = [];
      for (const parent of parents) parentSettings.push(parent.eras[String(era)] || {});
      // Tech percentages: findPctTech averages the parents that have a value, with integer division
      const pctTech = {};
      const categories = new Set();
      for (const settings of parentSettings) for (const category of Object.keys(settings.pctTech || {})) categories.add(category);
      for (const category of categories) {
        const byRating = [];
        for (let rating = 0; rating < Math.max(ratingCount, 1); rating++) {
          let total = 0;
          let count = 0;
          for (const settings of parentSettings) {
            const value = ((settings.pctTech || {})[category] || [])[rating];
            if (value !== null && value !== undefined) { total += value; count++; }
          }
          byRating.push(count ? Math.trunc(total / count) : null);
        }
        pctTech[category] = byRating;
      }
      // Weight mix: getWeightDistribution adds the parents slot by slot, and fails when a later list is shorter
      const weightDistribution = {};
      const weightDistributionFails = [];
      const unitTypes = new Set();
      for (const settings of parentSettings) {
        for (const unitType of Object.keys(settings.weightDistribution || {})) unitTypes.add(unitType);
        for (const unitType of settings.weightDistributionFails || []) unitTypes.add(String(unitType));
      }
      for (const unitType of unitTypes) {
        let sum = [];
        let fails = false;
        for (const settings of parentSettings) {
          if ((settings.weightDistributionFails || []).map(String).includes(unitType)) { fails = true; break; }
          const distribution = (settings.weightDistribution || {})[unitType];
          if (!distribution) continue;
          if (sum.length === 0) { sum = distribution.slice(); continue; }
          if (distribution.length < sum.length) { fails = true; break; }
          sum = sum.map((value, slot) => value + distribution[slot]);
        }
        if (fails) weightDistributionFails.push(Number(unitType));
        else if (sum.length) weightDistribution[unitType] = sum;
      }
      settingsByEra[String(era)] = {
        pctSalvage: null, salvage: {}, omniMargin: 0, techMargin: 0, upgradeMargin: 0, pctTech, weightDistribution,
        ...(weightDistributionFails.length ? { weightDistributionFails } : {}),
      };
    }
    return settingsByEra;
  }

  /** Problems that stop a definition being used, as sentences; empty when it is fine. */
  function customFactionProblems(definition) {
    const problems = [];
    if (!definition.key) problems.push('Give it a code.');
    else if (!CUSTOM_KEY_PATTERN.test(definition.key)) problems.push('The code can only hold letters, digits, dots, dashes and underscores, with no spaces.');
    else if (factionByKey.has(definition.key) && !customFactions.has(definition.key)) problems.push(`${definition.key} is already a faction in MegaMek. Pick a code of your own.`);
    if (!definition.name) problems.push('Give it a name.');
    for (const parentKey of definition.fallBackFactions) {
      if (!factionByKey.has(parentKey)) problems.push(`There is no faction with the code ${parentKey} to borrow from.`);
      else if (parentKey === definition.key) problems.push('A faction cannot borrow from itself.');
    }
    for (const range of definition.yearsActive) {
      if (range.end && range.start && range.end < range.start) problems.push(`The years ${range.start} to ${range.end} run backwards.`);
    }
    return problems;
  }

  /** Builds the faction in the shape of an inputs.factions entry. */
  function buildCustomFaction(definition) {
    const parents = definition.fallBackFactions.map((parentKey) => factionByKey.get(parentKey)).filter(Boolean);
    const ratingSystem = customRatingSystem(definition);
    const activeYears = definition.yearsActive.length
      ? definition.yearsActive.map((range) => [range.start || 0, range.end || 9999])
      : [[0, 9999]];
    return {
      key: definition.key, name: definition.name, namesByYear: {}, aliasesByYear: {},
      ratingLevels: definition.ratingLevels.slice(), ratingSystem, parents: definition.fallBackFactions.slice(),
      clan: definition.tags.includes('CLAN'), periphery: definition.tags.includes('PERIPHERY'), minor: definition.tags.includes('MINOR'),
      activeYears, eras: inheritedEraSettings(parents, ratingSystem.length), custom: true,
    };
  }

  /** Puts a custom faction into this tab, replacing one with the same code. Returns its problems, empty on success. */
  function addCustomFaction(definition, fromFile) {
    if (!CUSTOM_DATA_READY) return ['The Custom data tab is switched off while it is being finished.'];
    const problems = customFactionProblems(definition);
    if (problems.length) return problems;
    const faction = buildCustomFaction(definition);
    const existingIndex = inputs.factions.findIndex((entry) => entry.key === faction.key);
    if (existingIndex >= 0) inputs.factions[existingIndex] = faction; else inputs.factions.push(faction);
    factionByKey.set(faction.key, faction);
    engineAddFaction(base, faction);
    engineAddFaction(work, faction);
    customFactions.set(faction.key, { definition, fromFile });
    return [];
  }

  /** Takes a custom faction out of this tab, with every test edit that names it. */
  function removeCustomFaction(key) {
    suspendLayers();
    for (const entry of unitFiles.values()) entry.rows = entry.rows.filter((row) => row.faction !== key);
    for (const [editId, edit] of [...edits]) {
      if (edit.faction !== key) continue;
      work.setCode(edit.level, edit.era, edit.index, edit.faction, null);
      edits.delete(editId);
    }
    for (const level of ['model', 'chassis']) state.extraRows[level] = state.extraRows[level].filter((row) => row !== key);
    engineRemoveFaction(base, key);
    engineRemoveFaction(work, key);
    factionByKey.delete(key);
    const index = inputs.factions.findIndex((entry) => entry.key === key);
    if (index >= 0) inputs.factions.splice(index, 1);
    customFactions.delete(key);
    state.historyFactions = state.historyFactions.filter((picked) => picked !== key);
    if (state.faction === key) state.faction = 'FS';
  }

  /** The form's fields as a definition, in the same shape parseFactionYaml gives. */
  function readCustomFactionForm() {
    const splitList = (text) => text.split(/[,;]/).map((part) => part.trim()).filter(Boolean);
    const start = Number($('cf-start').value) || 0;
    const end = Number($('cf-end').value) || 0;
    const tags = [$('cf-group').value];
    if ($('cf-minor').checked) tags.push('MINOR');
    if ($('cf-playable').checked) tags.push('PLAYABLE');
    return {
      key: $('cf-key').value.trim(), name: $('cf-name').value.trim(),
      yearsActive: start || end ? [{ start: start || firstYear(), end: end || 0 }] : [],
      tags, ratingLevels: splitList($('cf-ratings').value), fallBackFactions: splitList($('cf-parents').value).map((code) => parseFactionInput(code) || code),
    };
  }

  /** Fills the form from a definition, so a loaded file can be read over before it is used. */
  function fillCustomFactionForm(definition) {
    $('cf-key').value = definition.key;
    $('cf-name').value = definition.name;
    const range = definition.yearsActive[0] || {};
    $('cf-start').value = range.start || '';
    $('cf-end').value = range.end || '';
    const group = ['CLAN', 'PERIPHERY', 'DEEP_PERIPHERY'].find((tag) => definition.tags.includes(tag)) || 'IS';
    $('cf-group').value = group;
    $('cf-minor').checked = definition.tags.includes('MINOR');
    $('cf-playable').checked = definition.tags.includes('PLAYABLE');
    $('cf-ratings').value = definition.ratingLevels.join(', ');
    $('cf-parents').value = definition.fallBackFactions.join(', ');
  }

  /** What a custom faction borrows and lacks, in words, for its row in the list. */
  function customFactionSummary(key) {
    const faction = factionByKey.get(key);
    const parentText = faction.parents.length
      ? `borrows unit codes, the weight mix and tech shares from ${faction.parents.join(' + ')}`
      : 'has no parent, so it fields only units you give it codes for';
    return `${parentText}; ratings ${faction.ratingSystem.join(' / ') || 'none'}; no salvage.`;
  }

  function renderCustomFactions() {
    const rows = [...customFactions.entries()].map(([key, entry]) => `<li><span><strong>${esc(factionByKey.get(key).name)} (${esc(key)})</strong>`
      + ` ${entry.fromFile ? '<span class="ratx-hint">from your file</span>' : ''} <span class="ratx-hint">${esc(customFactionSummary(key))}</span></span>`
      + `<span class="ratx-cf-actions"><button type="button" class="ratx-button-quiet" data-cf-edit="${esc(key)}">Edit</button>`
      + `<button type="button" class="ratx-button-quiet" data-cf-download="${esc(key)}">Download .yml</button>`
      + `<button type="button" class="ratx-button-quiet" data-cf-remove="${esc(key)}">Remove</button></span></li>`);
    $('cf-list').innerHTML = rows.join('');
    $('cf-list').hidden = rows.length === 0;
    const openLabel = customFactions.size ? `Custom factions (${customFactions.size})` : '+ Custom faction';
    $('cf-open').textContent = openLabel;
    for (const button of document.querySelectorAll('[data-cf-open]')) button.textContent = openLabel;
  }

  /** Hands the browser a .yml to save; nothing leaves the machine. */
  function downloadText(fileName, text) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/yaml' }));
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  // ---------------------------------------------------------------- custom data: unit files (this tab only)
  // The Custom data tab holds availability the way a unit's own file holds it (megamek #8514): rows of faction, year
  // range and code. The rows are applied to the work engine as MegaMek's UnitFileAvailabilityLoader applies them, so
  // every table and chart shows what the game will do once the lines are in the file:
  //   - a row covers each era file its years touch; where several rows of one faction land in one era, the one in
  //     effect at the era's own year wins (the later row among those), else the one that starts earliest;
  //   - a row that starts partway through an era keeps its start year, so the unit is held out until then;
  //   - a canon unit's rows replace the model code AND the chassis code for the factions they name;
  //   - a custom unit's rows set its model code, and set the chassis code only where no code exists for that faction
  //     yet, the highest value winning among custom variants. Canon chassis ratings are never changed by it.
  // The layers sit in this order: loaded data, test edits (era files), unit-file rows, then the game preview.

  const unitFiles = new Map();       // modelIndex -> { modelIndex, custom, rows: [{ faction, from, to, code }], roles: [] }
  const unitFileApplied = new Map(); // editKey -> { level, era, index, faction, code, prior, owner }
  let customUnitSelected = null;     // the modelIndex open in the tab's editor
  const hasChanges = () => edits.size > 0 || unitFileApplied.size > 0;
  const AVAILABILITY_WORDS = ['none', 'very rare', 'rare', 'rare', 'uncommon', 'uncommon', 'typical', 'typical', 'common', 'common', 'ubiquitous'];

  function currentCode(level, era, index, faction) {
    const found = work.getCodes(level, era, index).find((entry) => entry.faction === faction);
    return found ? found.code : null;
  }

  /** A code's parts: the code without a start year, that year if it has one, and its plain number. */
  function splitUnitFileCode(code) {
    const dated = /^(\d+[+-]?):(\d+)$/.exec(code);
    if (dated) return { plain: dated[1], year: Number(dated[2]), availability: codeNumber(dated[1]) };
    if (code.startsWith('!')) {
      let highest = 0;
      for (const match of code.matchAll(/:(\d+)/g)) highest = Math.max(highest, Number(match[1]));
      return { plain: code, year: null, availability: highest };
    }
    return { plain: code, year: null, availability: codeNumber(code) ?? 0 };
  }

  /** What stops a row being used, as a sentence; empty when it is fine. */
  function unitFileRowProblem(row) {
    if (!row.faction) return 'Pick a faction.';
    if (row.faction !== 'General' && !factionByKey.has(row.faction)) return `There is no faction with the code ${row.faction}.`;
    if (!row.code) return 'Give it a number from 0 to 10.';
    if (!CODE_PATTERN.test(row.code)) return `"${row.code}" is not an availability code. Use a number such as 6, or 7+, 5- or !A:6!B:4.`;
    if (row.from && row.to && row.to < row.from) return `The years ${row.from} to ${row.to} run backwards.`;
    return '';
  }

  /** Takes the unit-file rows back out of the work engine. */
  function revertUnitFiles() {
    for (const applied of unitFileApplied.values()) {
      try { work.setCode(applied.level, applied.era, applied.index, applied.faction, applied.prior); } catch { /* its faction was removed */ }
    }
    unitFileApplied.clear();
  }

  /** Takes out everything layered over the test edits, so code can read or change the edits themselves. */
  function suspendLayers() {
    suspendGamePreview();
    revertUnitFiles();
  }

  /** Puts every unit's rows into the work engine, era by era, as UnitFileAvailabilityLoader.loadEra does. */
  function applyUnitFiles() {
    const writes = new Map();
    for (const era of eras()) {
      const lastYearOfEra = eraLastYear(era);
      const eraEnd = lastYearOfEra === null ? Infinity : lastYearOfEra;
      for (const entry of unitFiles.values()) {
        const model = work.models[entry.modelIndex];
        const chassisRecord = work.chassisByKey.get(model.chassisKey);
        const ratings = new Map();
        for (const row of entry.rows) {
          if (row.canon || unitFileRowProblem(row)) continue;
          const start = row.from || model.introYear;
          const end = row.to || Infinity;
          if (start > eraEnd || end < era) continue;
          const parts = splitUnitFileCode(row.code);
          const candidate = {
            plain: parts.plain, availability: parts.availability, anchored: start <= era && end >= era,
            startYear: Math.max(start, parts.year === null ? era : parts.year),
          };
          const existing = ratings.get(row.faction);
          let beats = !existing;
          if (existing && candidate.anchored !== existing.anchored) beats = candidate.anchored;
          else if (existing) beats = candidate.anchored || candidate.startYear < existing.startYear;
          if (beats) ratings.set(row.faction, candidate);
        }
        for (const [faction, rating] of ratings) {
          const startsLater = rating.startYear > era && !rating.plain.startsWith('!');
          const code = startsLater ? `${rating.plain}:${rating.startYear}` : rating.plain;
          writes.set(editKey('model', era, entry.modelIndex, faction), { level: 'model', era, index: entry.modelIndex, faction, code, owner: entry.modelIndex });
          const chassisCell = editKey('chassis', era, chassisRecord.index, faction);
          if (entry.custom) {
            // Canon wins: a faction that already has a chassis code keeps it. Among custom variants the highest wins.
            if (currentCode('chassis', era, chassisRecord.index, faction) !== null) continue;
            const pending = writes.get(chassisCell);
            if (pending && pending.availability >= rating.availability) continue;
          }
          writes.set(chassisCell, { level: 'chassis', era, index: chassisRecord.index, faction, code, availability: rating.availability, owner: entry.modelIndex });
        }
      }
    }
    for (const [cell, write] of writes) {
      const prior = currentCode(write.level, write.era, write.index, write.faction);
      try { work.setCode(write.level, write.era, write.index, write.faction, write.code); } catch { continue; }
      unitFileApplied.set(cell, { ...write, prior });
    }
  }

  // ---- Unit-file text, out and in

  /** The rows as availability entries: rows sharing a year range share a line, as "3067-3085 FS:7,LA:6". */
  function unitFileEntries(entry) {
    const byRange = new Map();
    for (const row of entry.rows) {
      if (row.canon || unitFileRowProblem(row)) continue;
      const range = row.from || row.to ? `${row.from || ''}-${row.to || ''} ` : '';
      if (!byRange.has(range)) byRange.set(range, []);
      byRange.get(range).push(unitFileCode(row.faction, row.code));
    }
    return [...byRange.entries()].map(([range, codes]) => `${range}${codes.join(',')}`);
  }

  const isMtfUnit = (model) => inputs.unitTypes[model.unitType] === 'Mek';

  /** The lines to put in the unit's own file: availability: lines for a .mtf, blocks for a .blk. */
  function unitFileText(entry) {
    const model = work.models[entry.modelIndex];
    const entries = unitFileEntries(entry);
    const roles = entry.custom ? entry.roles : [];
    if (isMtfUnit(model)) {
      const lines = entries.map((line) => `availability:${line}`);
      if (roles.length) lines.push(`missionroles:${roles.join(',')}`);
      return lines.join('\n');
    }
    const blocks = [];
    if (entries.length) blocks.push(`<availability>\n${entries.join('\n')}\n</availability>`);
    if (roles.length) blocks.push(`<missionroles>\n${roles.join(',')}\n</missionroles>`);
    return blocks.join('\n\n');
  }

  /** One availability entry from a unit file, as rows: "3067-3085 FS:7,LA:6" gives two. */
  function parseAvailabilityEntry(line) {
    const trimmed = line.trim();
    if (!trimmed) return [];
    let from = 0;
    let to = 0;
    let codes = trimmed;
    const ranged = /^(\d{3,4})?\s*-\s*(\d{3,4})?[\s:]+(.+)$/.exec(trimmed);
    if (ranged && (ranged[1] || ranged[2])) {
      from = Number(ranged[1]) || 0;
      to = Number(ranged[2]) || 0;
      codes = ranged[3];
    }
    const rows = [];
    for (const part of codes.split(',')) {
      const text = part.trim();
      const cut = text.search(/[:!]/);
      if (cut <= 0) continue;
      const faction = text.slice(0, cut);
      rows.push({ faction, from, to, code: text[cut] === '!' ? text.slice(cut) : text.slice(cut + 1) });
    }
    return rows;
  }

  const BLK_UNIT_TYPES = {
    tank: 'Tank', supporttank: 'Tank', largesupporttank: 'Tank', vtol: 'VTOL', supportvtol: 'VTOL', battlearmor: 'BattleArmor',
    infantry: 'Infantry', protomek: 'ProtoMek', protomech: 'ProtoMek', aero: 'AeroSpaceFighter', aerospacefighter: 'AeroSpaceFighter',
    convfighter: 'Conventional Fighter', fixedwingsupport: 'Conventional Fighter', smallcraft: 'Small Craft', dropship: 'Dropship',
    jumpship: 'Jumpship', warship: 'Warship', spacestation: 'Space Station', gunemplacement: 'Gun Emplacement', mek: 'Mek',
  };
  const WATER_MOTIONS = new Set(['NAVAL', 'HYDROFOIL', 'SUBMARINE']);
  const DEFAULT_MOTION = { Mek: 'BIPED', Tank: 'TRACKED', VTOL: 'VTOL', Naval: 'NAVAL', BattleArmor: 'INF_LEG', Infantry: 'INF_LEG', ProtoMek: 'BIPED' };

  /** The weight class a tonnage gives, by unit type; {@code null} where tonnage does not decide it. */
  function weightClassForTons(typeName, tons) {
    if (!tons) return null;
    const pick = (limits) => { let index = 0; while (index < limits.length && tons > limits[index]) index++; return index; };
    if (typeName === 'Mek') return pick([19, 35, 55, 75, 100]);
    if (typeName === 'Tank' || typeName === 'VTOL' || typeName === 'Naval') return 1 + pick([39, 59, 79, 100]);
    if (typeName === 'AeroSpaceFighter' || typeName === 'Conventional Fighter') return 1 + pick([45, 70]);
    return null;
  }

  /**
   * Reads what the Force Generator needs from a unit file: its name, type, tonnage, intro year and tech base, plus
   * any availability and mission roles already in it. A .blk is told from a .mtf by its tags.
   */
  function parseUnitFile(text) {
    const unit = { chassis: '', model: '', typeName: 'Mek', tons: 0, introYear: 0, clan: false, omni: false, movementMode: null, rows: [], roles: [] };
    const roleList = (value) => value.split(',').map((role) => role.trim().toLowerCase()).filter(Boolean);
    if (/<\s*UnitType\s*>/i.test(text)) {
      const tags = new Map();
      for (const match of text.matchAll(/<\s*([A-Za-z_]+)\s*>([\s\S]*?)<\s*\/\s*\1\s*>/g)) tags.set(match[1].toLowerCase(), match[2].trim());
      const tag = (name) => tags.get(name) || '';
      unit.chassis = tag('name');
      unit.model = tag('model');
      const motion = tag('motion_type').toUpperCase().replace(/[^A-Z_]/g, '');
      unit.typeName = BLK_UNIT_TYPES[tag('unittype').toLowerCase()] || 'Tank';
      if (unit.typeName === 'Tank' && WATER_MOTIONS.has(motion)) unit.typeName = 'Naval';
      unit.movementMode = motion || null;
      unit.tons = Number(tag('tonnage')) || 0;
      unit.introYear = Number(tag('year')) || 0;
      unit.clan = /clan/i.test(tag('type'));
      unit.omni = tag('omni') === '1' || /true/i.test(tag('omni'));
      for (const line of tag('availability').split(/\r?\n/)) unit.rows.push(...parseAvailabilityEntry(line));
      unit.roles = roleList(tag('missionroles'));
      return unit;
    }
    for (const rawLine of text.split(/\r?\n/)) {
      const field = /^([A-Za-z ]+):(.*)$/.exec(rawLine.trim());
      if (!field) continue;
      const name = field[1].trim().toLowerCase();
      const value = field[2].trim();
      if (name === 'chassis') unit.chassis = value;
      else if (name === 'model') unit.model = value;
      else if (name === 'mass') unit.tons = Number(value) || 0;
      else if (name === 'era') unit.introYear = Number(value) || 0;
      else if (name === 'techbase') unit.clan = /^clan|clan chassis/i.test(value);
      else if (name === 'config') {
        unit.omni = /omni/i.test(value);
        if (/quad/i.test(value)) unit.movementMode = 'QUAD';
        else if (/tripod/i.test(value)) unit.movementMode = 'TRIPOD';
      } else if (name === 'availability') unit.rows.push(...parseAvailabilityEntry(value));
      else if (name === 'missionroles') unit.roles = roleList(value);
    }
    return unit;
  }

  // ---- Adding and removing units

  /** Fills the add-a-unit boxes from a parsed file, and keeps its rows and roles for when the unit is added. */
  let parsedUnitExtras = { rows: [], roles: [], movementMode: null };
  function fillCustomUnitForm(unit) {
    $('cu-chassis').value = unit.chassis;
    $('cu-model').value = unit.model;
    const typeIndex = inputs.unitTypes.indexOf(unit.typeName);
    $('cu-type').value = String(typeIndex >= 0 ? typeIndex : 0);
    const weightClass = weightClassForTons(unit.typeName, unit.tons);
    if (weightClass !== null) $('cu-weight').value = String(weightClass);
    $('cu-year').value = unit.introYear || '';
    $('cu-clan').checked = unit.clan;
    $('cu-omni').checked = unit.omni;
    parsedUnitExtras = { rows: unit.rows, roles: unit.roles, movementMode: unit.movementMode };
  }

  /** The chassis a custom unit joins: one with the same key, else one of the same name and type; {@code null} if new. */
  function findChassisFor(chassisName, unitType, chassisKey) {
    const exact = work.chassisByKey.get(chassisKey);
    if (exact) return exact;
    for (const record of work.chassis) if (record.name === chassisName && record.unitType === unitType) return record;
    return null;
  }

  /** Adds the unit in the boxes to both engines. Returns its problems as sentences; empty on success. */
  function addCustomUnit() {
    if (!CUSTOM_DATA_READY) return ['The Custom data tab is switched off while it is being finished.'];
    const chassisName = $('cu-chassis').value.trim();
    const modelName = $('cu-model').value.trim();
    const unitType = Number($('cu-type').value);
    const introYear = Number($('cu-year').value) || 0;
    const key = `${chassisName} ${modelName}`.trim();
    const problems = [];
    if (!chassisName) problems.push('Give it a chassis name.');
    if (!introYear) problems.push('Give it an intro year. The unit is only rolled from then on.');
    if (unitIndexByName.has(key)) {
      const existing = work.models[unitIndexByName.get(key)];
      problems.push(existing.custom
        ? `${key} is already in your list.`
        : `${key} is a canon unit. Use "Change a canon unit" for it, or give yours its own model name.`);
    }
    if (problems.length) return problems;

    const typeName = inputs.unitTypes[unitType];
    const clan = $('cu-clan').checked;
    const omni = $('cu-omni').checked;
    const builtKey = `${chassisName}[${typeName}]${omni ? (clan ? 'ClanOmni' : 'ISOmni') : ''}`;
    const chassisRecord = findChassisFor(chassisName, unitType, builtKey);
    // A variant of an existing chassis borrows a sibling's figures for the role filters; a new design gets neutral ones
    const sibling = chassisRecord && chassisRecord.models.length ? work.models[chassisRecord.models[0]] : null;
    const figures = sibling || { speed: 4, walkMp: 4, longRange: 0, flak: 0, ammoRequirement: 0, incendiary: false, apWeapons: false, magClamp: false, mechanizedBA: false, networkMask: 0 };
    const fields = {
      key, chassis: chassisName, model: modelName, chassisKey: chassisRecord ? chassisRecord.key : builtKey, unitType, introYear,
      weightClass: Number($('cu-weight').value), movementMode: parsedUnitExtras.movementMode || (sibling ? sibling.movementMode : (DEFAULT_MOTION[typeName] || 'NONE')),
      networkMask: figures.networkMask, speed: figures.speed, walkMp: figures.walkMp, longRange: figures.longRange, flak: figures.flak,
      ammoRequirement: figures.ammoRequirement, incendiary: figures.incendiary, apWeapons: figures.apWeapons, magClamp: figures.magClamp,
      mechanizedBA: figures.mechanizedBA, omni: chassisRecord ? chassisRecord.omni : omni, clan, starLeague: false, mixedOrClanTech: clan,
      roles: parsedUnitExtras.roles.slice(), excludedFactions: [], tons: 0, baseChassis: chassisName, unitTypeName: typeName,
      support: false, unitSubType: '', custom: true,
    };
    const index = engineAddModel(work, fields);
    engineAddModel(base, fields);
    unitIndexByName.set(key, index);
    unitFiles.set(index, { modelIndex: index, custom: true, rows: parsedUnitExtras.rows.map((row) => ({ ...row })), roles: parsedUnitExtras.roles.slice() });
    customUnitSelected = index;
    parsedUnitExtras = { rows: [], roles: [], movementMode: null };
    refreshUnitDatalist();
    return [];
  }

  /**
   * Starts a list of rows for a canon unit, so its canon numbers can be replaced.
   *
   * @param name the unit's full name, chassis and model
   * @param unitType the type picked above the unit box, or {@code undefined} for no check (the editor's own button)
   */
  function addCanonUnit(name, unitType) {
    if (!CUSTOM_DATA_READY) return ['The Custom data tab is switched off while it is being finished.'];
    const index = unitIndexByName.get(name);
    if (index === undefined || work.models[index].custom) return [`No canon unit called "${name}". Pick one from the list.`];
    const model = work.models[index];
    if (unitType !== undefined && model.unitType !== unitType) {
      return [`${name} is a ${inputs.unitTypes[model.unitType]}, not a ${inputs.unitTypes[unitType]}. Change the unit type first.`];
    }
    if (!unitFiles.has(index)) unitFiles.set(index, { modelIndex: index, custom: false, rows: canonRowsFor(index), roles: [] });
    customUnitSelected = index;
    return [];
  }

  /**
   * A canon unit's own numbers from the era files, as rows the player can see and change. Eras in a row with the
   * same code for a faction become one row. Each is marked canon: it is not in the player's file, and does not
   * touch the chassis, until they change it.
   */
  function canonRowsFor(index) {
    const rows = [];
    const open = new Map(); // faction -> the row still growing
    for (const era of eras()) {
      const seen = new Set();
      for (const entry of base.getCodes('model', era, index)) {
        seen.add(entry.faction);
        const running = open.get(entry.faction);
        if (running && running.code === entry.code) { running.to = eraLastYear(era) || 0; continue; }
        const row = { faction: entry.faction, from: era, to: eraLastYear(era) || 0, code: entry.code, canon: true };
        rows.push(row);
        open.set(entry.faction, row);
      }
      for (const faction of [...open.keys()]) if (!seen.has(faction)) open.delete(faction);
    }
    return rows.sort((first, second) => first.faction.localeCompare(second.faction) || first.from - second.from);
  }

  /** Takes a unit out of the list. A custom unit stays in the engine with no codes, so it never rolls. */
  function removeUnitFile(index) {
    const model = work.models[index];
    unitFiles.delete(index);
    if (model.custom) {
      unitIndexByName.delete(model.key);
      state.historySubjects = state.historySubjects.filter((name) => name !== model.key);
      if (state.editing === index) state.editing = null;
      refreshUnitDatalist();
    }
    if (customUnitSelected === index) customUnitSelected = unitFiles.size ? [...unitFiles.keys()][0] : null;
  }

  /** The canon unit picker: types that have units, then only that type's units. A chassis is never offered. */
  function fillCanonTypes() {
    const counts = new Map();
    for (const model of inputs.models) counts.set(model.unitType, (counts.get(model.unitType) || 0) + 1);
    $('cu-canon-type').innerHTML = inputs.unitTypes.map((name, index) => (counts.has(index)
      ? `<option value="${index}">${esc(name)} (${counts.get(index)})</option>` : '')).join('');
    fillCanonUnits();
  }

  function fillCanonUnits() {
    const unitType = Number($('cu-canon-type').value);
    const names = [];
    for (const model of inputs.models) if (model.unitType === unitType) names.push(model.key);
    names.sort((first, second) => first.localeCompare(second));
    $('cu-canon-list').innerHTML = names.map((name) => `<option value="${esc(name)}"></option>`).join('');
  }

  function refreshUnitDatalist() {
    const customNames = [...unitFiles.values()].filter((entry) => entry.custom).map((entry) => work.models[entry.modelIndex].key);
    $('h-unit-list').innerHTML = customNames.map((name) => `<option value="${esc(name)}"></option>`).join('')
      + [...chassisByLabel.keys()].map((label) => `<option value="${esc(label)}"></option>`).join('')
      + inputs.models.map((model) => `<option value="${esc(model.key)}"></option>`).join('');
  }

  // ---- The tab

  /** The chance one roll gives this unit for a faction in a year, at the rating matching the one picked. */
  function unitChanceFor(modelIndex, factionKey, year) {
    const faction = factionByKey.get(factionKey);
    const model = work.models[modelIndex];
    if (!faction || !isActive(faction, year)) return null;
    const selected = factionByKey.get(state.faction);
    const rating = equivalentRating(faction, state.ratings[0], selected ? selected.ratingSystem : []);
    const unitType = model.unitType === 18 ? 9 : model.unitType;
    return { rating, chance: chances(work.findTable(tableParams(factionKey, rating, year, unitType))).units.get(modelIndex) || 0 };
  }

  function renderCustomUnitList() {
    const rows = [...unitFiles.values()].map((entry) => {
      const model = work.models[entry.modelIndex];
      const usable = entry.rows.filter((row) => !row.canon && !unitFileRowProblem(row)).length;
      const kind = entry.custom ? 'your unit' : (usable ? 'canon unit, changed' : 'canon unit, no changes yet');
      return `<li class="${customUnitSelected === entry.modelIndex ? 'is-selected' : ''}"><span><strong>${esc(model.key)}</strong>`
        + ` <span class="ratx-hint">${kind} · ${esc(inputs.unitTypes[model.unitType])} · ${usable} availability row${usable === 1 ? '' : 's'}</span></span>`
        + `<span class="ratx-cf-actions"><button type="button" class="ratx-button-quiet" data-cu-select="${entry.modelIndex}">Edit</button>`
        + `<button type="button" class="ratx-button-quiet" data-cu-remove="${entry.modelIndex}">Remove</button></span></li>`;
    });
    $('cu-list').innerHTML = rows.join('');
    $('cu-list').hidden = rows.length === 0;
  }

  function renderCustomUnitEditor() {
    const entry = customUnitSelected === null ? null : unitFiles.get(customUnitSelected);
    if (!entry) {
      $('cu-editor').innerHTML = unitFiles.size ? '' : '<p class="ratx-muted">No units yet. Add your own unit, or pick a canon unit to change.</p>';
      return;
    }
    const model = work.models[entry.modelIndex];
    const chassisRecord = work.chassisByKey.get(model.chassisKey);
    const canonSiblings = chassisRecord.models.filter((index) => !work.models[index].custom).length;
    const canonCount = entry.rows.filter((row) => row.canon).length;
    let kindNote = `${model.key} is a canon unit. Rows marked canon are its numbers in MegaMek today (${canonCount} left unchanged). They are not in your file. Change a row, or add one, and that row goes in your file: it replaces canon for that faction and those years, for this model and for the whole ${chassisRecord.name} chassis. To take the unit away from a faction, set its number to 0.`;
    if (entry.custom && canonSiblings) kindNote = `${model.key} is your own variant of the canon ${chassisRecord.name}. Where a faction has its own ${chassisRecord.name} code in an era file, your number only decides how often a ${chassisRecord.name} is this variant. Where it has none of its own, even if it borrows a parent faction's, MegaMek takes your number for the whole chassis. Step 3 lists each place that happens.`;
    else if (entry.custom) kindNote = `${model.key} is a new design. Your numbers decide how often it shows up at all. Several variants of it share the highest number you give, not the sum.`;

    const rowHtml = entry.rows.map((row, rowIndex) => {
      const problem = unitFileRowProblem(row);
      const number = /^\d+$/.test(row.code) ? Number(row.code) : null;
      const words = number !== null && number <= 10 ? AVAILABILITY_WORDS[number] : '';
      const year = clampYear(Math.min(Math.max(state.year, row.from || model.introYear), row.to || lastYear()));
      const result = problem || row.faction === 'General' ? null : unitChanceFor(entry.modelIndex, row.faction, year);
      let effect = '';
      if (problem) effect = `<span class="ratx-cu-problem">${esc(problem)}</span>`;
      else if (row.faction === 'General') effect = '<span class="ratx-muted">every faction with no code of its own</span>';
      else if (!result) effect = `<span class="ratx-muted">${esc(row.faction)} does not exist in ${year}</span>`;
      else effect = `${year}, rating ${esc(result.rating)}: <strong>${pct(result.chance)}%</strong> per roll${result.chance > 0 ? ` <span class="ratx-muted">· 1 in ${Math.round(100 / result.chance)}</span>` : ''}`;
      const canonTag = row.canon ? ' <span class="ratx-cu-canon-tag" title="The number MegaMek has today, from the era files. Change it to put it in your file.">canon</span>' : '';
      return `<tr${row.canon ? ' class="is-canon"' : ''}><td><input data-row="${rowIndex}" data-field="faction" value="${esc(row.faction)}" list="f-faction-list" size="8" spellcheck="false" aria-label="Faction code" placeholder="e.g. FS"></td>`
        + `<td><input data-row="${rowIndex}" data-field="from" type="number" value="${row.from || ''}" placeholder="${model.introYear}" aria-label="From year"></td>`
        + `<td><input data-row="${rowIndex}" data-field="to" type="number" value="${row.to || ''}" placeholder="never stops" aria-label="To year"></td>`
        + `<td><input data-row="${rowIndex}" data-field="code" value="${esc(row.code)}" size="5" spellcheck="false" aria-label="How common, 0 to 10" placeholder="6"> <span class="ratx-hint">${esc(words)}</span></td>`
        + `<td class="ratx-cu-effect">${effect}${canonTag}</td>`
        // A canon row cannot be removed: canon stays whatever this list says. Set it to 0 to take the unit away
        + `<td>${row.canon ? '' : `<button type="button" class="ratx-hsubject-remove" data-row-remove="${rowIndex}" aria-label="Remove this row">&times;</button>`}</td></tr>`;
    }).join('');
    const head = `<tr><th scope="col">${tipLabel('Faction', 'The faction code, such as FS or CJF. IS, CLAN and Periphery cover whole regions; General covers everybody. A faction you name wins over its region.')}</th>`
      + `<th scope="col">${tipLabel('From', 'The first year. Blank means from the unit\'s intro year.')}</th>`
      + `<th scope="col">${tipLabel('To', 'The last year. Blank means it never stops.')}</th>`
      + `<th scope="col">${tipLabel('How common', '0 to 10. Every 2 points doubles how often it shows up: 2 rare, 4 uncommon, 6 typical, 8 common, 10 ubiquitous. Use 6 if unsure. Codes such as 7+ or !A:6!B:4 work too.')}</th>`
      + `<th scope="col">${tipLabel('What it gives', 'The chance one roll on that faction\'s table gives this unit, in the year set on the Roll table tab or the nearest year the row covers.')}</th><th></th></tr>`;
    const rolesHtml = entry.custom
      ? `<div class="ratx-field ratx-grow"><label for="cu-roles">Mission roles <span class="ratx-hint">· optional, comma between, e.g. fire_support, urban</span></label>`
        + `<input id="cu-roles" value="${esc(entry.roles.join(', '))}" spellcheck="false" autocomplete="off"></div>`
      : '';
    $('cu-editor').innerHTML = `<h3 class="ratx-editor-sub">${esc(model.key)} <span class="ratx-hint">· ${entry.custom ? 'your unit' : (canonCount < entry.rows.length ? 'canon unit, changed' : 'canon unit, no changes yet')}</span></h3>`
      + `<p class="ratx-help">${esc(kindNote)}</p>`
      + `<div class="ratx-scroll"><table class="ratx-table ratx-cu-rows"><thead>${head}</thead><tbody>${rowHtml || '<tr><td colspan="6" class="ratx-muted">No rows yet. Add one for each faction that fields this unit.</td></tr>'}</tbody></table></div>`
      + `<div class="ratx-cf-buttons"><button type="button" class="ratx-button-quiet" id="cu-row-add">+ Add a row</button>`
      + `<button type="button" class="ratx-button-quiet" data-cu-goto="table">See it on the Roll table</button>`
      + `<button type="button" class="ratx-button-quiet" data-cu-goto="history">See it across the years</button></div>${rolesHtml}`;
  }

  /** What a unit's rows do to its chassis beyond the model itself, one sentence per faction and run of eras. */
  function unitFileChassisNotes(entry) {
    const model = work.models[entry.modelIndex];
    const chassisRecord = work.chassisByKey.get(model.chassisKey);
    const notes = [];
    const factionsSeen = new Set();
    for (const applied of unitFileApplied.values()) {
      if (applied.level === 'chassis' && applied.owner === entry.modelIndex) factionsSeen.add(applied.faction);
    }
    for (const faction of factionsSeen) {
      let run = null;
      const closeRun = () => {
        if (!run) return;
        const end = eraLastYear(run.lastEra);
        const before = codeNumber(run.prior);
        const after = codeNumber(run.code);
        let effect = '';
        if (before !== null && after !== null && before !== after) {
          const factor = 2 ** ((after - before) / 2);
          effect = factor > 1 ? ` That makes the whole ${chassisRecord.name} about ${factor.toFixed(1)}x as common.` : ` That makes the whole ${chassisRecord.name} about ${(1 / factor).toFixed(1)}x rarer.`;
        }
        const was = run.prior === null ? 'no code of its own there, so a code borrowed from a parent faction stops counting' : run.prior;
        notes.push(`${faction} ${run.start}-${end === null ? 'on' : end}: sets the ${chassisRecord.name} chassis to ${run.code} (canon: ${was}).${effect}`);
        run = null;
      };
      for (const era of eras()) {
        const applied = unitFileApplied.get(editKey('chassis', era, chassisRecord.index, faction));
        const changes = applied && applied.owner === entry.modelIndex && applied.prior !== applied.code;
        if (!changes) { closeRun(); continue; }
        if (run && run.code === applied.code && run.prior === applied.prior && nextEraAfter(run.lastEra) === era) { run.lastEra = era; continue; }
        closeRun();
        run = { start: era, lastEra: era, code: applied.code, prior: applied.prior };
      }
      closeRun();
    }
    return notes;
  }

  function renderCustomFiles() {
    const html = [];
    for (const entry of unitFiles.values()) {
      const model = work.models[entry.modelIndex];
      const text = unitFileText(entry);
      const fileKind = isMtfUnit(model) ? '.mtf' : '.blk';
      // A canon override always sets the chassis; a custom variant of a canon chassis does where canon has no code
      const chassisOfUnit = work.chassisByKey.get(model.chassisKey);
      const hasCanonSiblings = chassisOfUnit.models.some((index) => !work.models[index].custom);
      const notes = !entry.custom || hasCanonSiblings ? unitFileChassisNotes(entry) : [];
      html.push(`<div class="ratx-export-unit"><div class="ratx-export-head"><strong>${esc(model.key)}</strong>`
        + ` <span class="ratx-hint">${text ? `add these lines to the unit's ${fileKind} file` : 'no usable rows yet'}</span>`
        + (text ? `<button type="button" class="ratx-button-quiet" data-cu-copy="${entry.modelIndex}">Copy</button>` : '')
        + '</div>'
        + (text ? `<pre class="ratx-export-text" id="cu-text-${entry.modelIndex}">${esc(text)}</pre>` : '')
        + (notes.length ? `<ul class="ratx-export-warn">${notes.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>` : '')
        + '</div>');
    }
    if (unitFiles.size === 0) html.push('<p class="ratx-muted">Nothing yet. Units you add in step 2 show their file lines here.</p>');
    else html.push('<p class="ratx-help">After changing a unit file: in MegaMek choose File &rarr; Units &rarr; Rebuild Unit Cache, then restart. A custom unit\'s file goes in your user files directory. MegaMek logs a [UnitAvailability] line for each canon unit a file overrides.</p>');

    if (customFactions.size) {
      html.push('<div class="ratx-export-unit"><div class="ratx-export-head"><strong>Faction files</strong>'
        + ' <span class="ratx-hint">save each as data/universe/factions/CODE.yml in your user files directory</span></div><div class="ratx-cf-actions">'
        + [...customFactions.keys()].map((key) => `<button type="button" class="ratx-button-quiet" data-cf-download="${esc(key)}">Download ${esc(key)}.yml</button>`).join('')
        + '</div></div>');
    }

    const eraEdits = [...edits.values()];
    html.push('<div class="ratx-export-unit"><div class="ratx-export-head"><strong>Era file changes</strong>'
      + ' <span class="ratx-hint">for developers: changes to the canon data itself, in data/forcegenerator in mm-data</span>'
      + (eraEdits.length ? '<button type="button" class="ratx-button-quiet" id="cu-era-copy">Copy</button>' : '') + '</div>'
      + (eraEdits.length
        ? `<pre class="ratx-export-text" id="cu-era-text">${esc(eraEdits.map(editLabel).join('\n'))}</pre>`
        : '<p class="ratx-muted">None. To change canon data in the era files, open a unit\'s <strong>Test</strong> editor on the Roll table tab; its changes are listed here.</p>')
      + '</div>');
    $('cu-files').innerHTML = html.join('');
  }

  function renderCustom() {
    $('ratx-title').textContent = 'Custom data';
    setNote('');
    renderCustomFactions();
    renderCustomUnitList();
    renderCustomUnitEditor();
    renderCustomFiles();
  }

  /** The slim bar that says custom data is changing the numbers on the other tabs. */
  function refreshCustomNote() {
    // Only units whose rows change something: a canon unit left on its canon rows, or a unit with no rows, changes nothing
    let unitCount = 0;
    for (const entry of unitFiles.values()) {
      if (entry.rows.some((row) => !row.canon && !unitFileRowProblem(row))) unitCount++;
    }
    const factionCount = customFactions.size;
    const note = $('ratx-custom-note');
    note.hidden = (unitCount === 0 && factionCount === 0) || state.view === 'custom';
    if (note.hidden) return;
    const parts = [];
    if (unitCount) parts.push(`${unitCount} unit${unitCount === 1 ? '' : 's'}`);
    if (factionCount) parts.push(`${factionCount} faction${factionCount === 1 ? '' : 's'}`);
    note.innerHTML = `<span>Your custom data is in use: ${parts.join(' and ')}. The numbers on this page include it.</span>`
      + ' <button type="button" class="ratx-link-button" data-goto-custom>Open Custom data</button>';
  }

  /** Opens the Custom data tab, scrolled to one of its panels. */
  function openCustomTab(panelId) {
    state.view = 'custom';
    render();
    const panel = $(panelId);
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------------------------------------------------------------- view: roll table
  function renderTable() {
    const faction = factionByKey.get(state.faction);
    $('ratx-title').textContent = faction ? `${factionName(faction, state.year)} · ${state.year} · ${inputs.unitTypes[state.unitType]}` : 'Pick a faction';
    if (!faction) { $('t-body').innerHTML = ''; return; }
    const showBefore = hasChanges();
    const after = state.ratings.map((rating) => chances(work.findTable(tableParams(state.faction, rating, state.year))));
    const before = showBefore ? state.ratings.map((rating) => chances(base.findTable(tableParams(state.faction, rating, state.year)))) : null;

    const notes = [];
    if (!isActive(faction, state.year)) notes.push(`${faction.key} is not active in ${state.year}, so MegaMek gives it no table.`);
    const errors = after.filter((result) => result.error).map((result) => result.error);
    if (errors.length) notes.push(`${errors[0]}. MegaMek's RAT Generator stops with an error for this request.`);
    setNote(notes.join(' '));

    const multi = after.length > 1;
    const rows = new Map();
    const addValues = (results, field) => {
      results.forEach((result, column) => {
        for (const [unit, chance] of result.units) {
          const key = `u${unit}`;
          if (!rows.has(key)) rows.set(key, { kind: 'unit', id: unit, values: new Array(after.length).fill(0), before: new Array(after.length).fill(0) });
          rows.get(key)[field][column] = chance;
        }
        for (const [salvageKey, chance] of result.salvage) {
          const key = `s${salvageKey}`;
          if (!rows.has(key)) rows.set(key, { kind: 'salvage', id: salvageKey, values: new Array(after.length).fill(0), before: new Array(after.length).fill(0) });
          rows.get(key)[field][column] = chance;
        }
      });
    };
    addValues(after, 'values');
    if (showBefore) addValues(before, 'before');
    const all = [...rows.values()];
    const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
    for (const row of all) { row.blend = mean(row.values); row.blendBefore = mean(row.before); row.change = row.blend - row.blendBefore; }
    all.sort((a, b) => (b.blend - a.blend) || (b.blendBefore - a.blendBefore));

    const unitRows = all.filter((row) => row.kind === 'unit' && row.blend > 0);
    const top = unitRows[0];
    const unitSum = unitRows.reduce((sum, row) => sum + row.blend, 0);
    const variety = unitSum > 0 ? (unitSum * unitSum) / unitRows.reduce((sum, row) => sum + row.blend * row.blend, 0) : 0;
    const salvageShare = mean(after.map((result) => result.salvagePct));
    const ratingLabel = multi ? `ratings ${state.ratings.join(', ')} blended` : `rating ${state.ratings[0]}`;
    const topExample = top ? `${work.models[top.id].key} comes up on ${pct(top.blend)}% of rolls, about 1 roll in ${Math.round(100 / top.blend)}.` : '';
    $('t-tiles').innerHTML = [
      ['Units on the table', unitRows.length, ratingLabel,
        `How many different units can come up on this table, not counting salvage.${multi ? ' With several ratings picked, a unit counts if it can come up at any of them.' : ''}`],
      ['Most likely single roll', top ? `${pct(top.blend)}%` : '-', top ? `${work.models[top.id].key} · about 1 in ${Math.round(100 / top.blend)}` : 'no units',
        `The unit with the best chance on a single roll. ${topExample}`],
      ['Effective variety', `≈ ${Math.round(variety)}`, 'equally likely units it behaves like',
        `How spread out the table is. If every unit were equally likely, about ${Math.round(variety)} units would give the same spread. A table where a few units come up most of the time scores low, even if it lists many units.`],
      ['Salvage', `${pct(salvageShare)}%`, 'of rolls go to another faction\'s table',
        'The share of rolls that go to another faction\'s table instead of this one. The RAT Generator rolls for salvage first; on a hit it rolls a salvage faction\'s table from five years earlier. The salvage rows in the table show which factions.'],
    ].map(([label, value, caption, tip]) => `<div class="ratx-tile">${tipLabel(label, tip)}<strong>${esc(value)}</strong><span>${esc(caption)}</span></div>`).join('');

    const query = state.query.trim().toLowerCase();
    let shown = all.filter((row) => row.blend > 0 || row.blendBefore > 0);
    if (query) {
      shown = shown.filter((row) => (row.kind === 'unit' ? work.models[row.id].key
        : `salvage ${factionByKey.get(row.id).name} ${row.id}`).toLowerCase().includes(query));
    }
    if (showBefore) {
      // Changed rows first, so the effect of an edit is in view
      shown.sort((a, b) => (Math.abs(b.change) > 0.005) - (Math.abs(a.change) > 0.005) || (b.blend - a.blend));
    }
    const total = shown.length;
    if (!state.showAll) shown = shown.slice(0, MAX_ROWS);
    // Show: per roll, or at least one in a lance or company. Sorting and "1 in" stay per roll
    const rolls = MEASURES[state.tableMeasure].rolls;
    const measured = (value) => atLeastOne(value, rolls);
    const maxValue = measured(all.reduce((max, row) => Math.max(max, ...row.values, row.blend, row.blendBefore), 0)) || 1;
    renderTableWhy(query, all, faction);

    const headCells = ['#', 'Unit', 'Weight', 'Roles', 'Intro'];
    state.ratings.forEach((rating) => headCells.push(multi ? rating : `${MEASURE_HEADINGS[state.tableMeasure]} · ${rating}`));
    if (multi) headCells.push('Blended');
    if (showBefore) headCells.push('Before', 'Change');
    headCells.push('1 in', '');
    $('t-head').innerHTML = `<tr>${headCells.map((cell) => `<th scope="col">${tipLabel(cell, columnTip(cell, multi))}</th>`).join('')}</tr>`;
    const filterBits = [];
    if (state.roles.length) filterBits.push(state.roles.map(roleLabel).join(' + '));
    if (state.weights.length) filterBits.push(state.weights.map((weightClass) => WEIGHT_CLASS[weightClass]).join(', '));
    const measureBit = state.tableMeasure === 'roll' ? '' : ` · ${MEASURES[state.tableMeasure].label}`;
    $('t-heading').textContent = `Roll chances · ${ratingLabel}${measureBit}${filterBits.length ? ` · ${filterBits.join(' · ')}` : ''}`;
    $('t-measure').value = state.tableMeasure;

    const bar = (perRoll, isBlend) => {
      const value = measured(perRoll);
      return `<div class="ratx-bar"><div class="ratx-bar-track"><div class="ratx-bar-fill${isBlend ? ' is-blend' : ''}" style="width:${(100 * value / maxValue).toFixed(1)}%"></div></div><span class="ratx-num">${value > 0 ? `${pct(value)}%` : '—'}</span></div>`;
    };
    $('t-body').innerHTML = shown.map((row, rank) => {
      let cells = row.values.map((value) => `<td>${bar(value, false)}</td>`).join('') + (multi ? `<td>${bar(row.blend, true)}</td>` : '');
      if (showBefore) {
        const change = measured(row.blend) - measured(row.blendBefore);
        const changeClass = change > 0.005 ? 'is-up' : (change < -0.005 ? 'is-down' : '');
        const changeText = Math.abs(change) > 0.005 ? `${change > 0 ? '+' : '−'}${pct(Math.abs(change))}` : '—';
        cells += `<td class="ratx-num ratx-muted">${row.blendBefore > 0 ? `${pct(measured(row.blendBefore))}%` : '—'}</td><td class="ratx-num ratx-change ${changeClass}">${changeText}</td>`;
      }
      const oneIn = row.blend > 0 ? Math.round(100 / row.blend) : '—';
      if (row.kind === 'salvage') {
        const salvageFaction = factionByKey.get(row.id);
        return `<tr class="ratx-salvage-row"><td class="ratx-num ratx-muted">${rank + 1}</td>
          <td><span class="ratx-unit-name">Salvage</span> <span class="ratx-muted">re-roll on</span>
          <a class="ratx-link" href="#" data-goto="${esc(row.id)}">${esc(factionName(salvageFaction, state.year - 5))}</a>
          <span class="ratx-muted">(${state.year - 5})</span></td><td></td><td></td><td></td>${cells}<td class="ratx-num ratx-muted">${oneIn}</td><td></td></tr>`;
      }
      const model = work.models[row.id];
      const nameHtml = model.custom
        ? `${esc(model.chassis)} <span class="ratx-custom-tag">yours</span>`
        : `<a class="ratx-link" href="${esc(mekbayUrl(model, 'General'))}" target="_blank" rel="noopener" title="Open ${esc(model.key)} in MekBay">${esc(model.chassis)}</a>`;
      const editingClass = state.editing === row.id ? ' is-editing' : '';
      return `<tr class="${editingClass}"><td class="ratx-num ratx-muted">${rank + 1}</td>
        <td><span class="ratx-unit-name">${nameHtml}</span> <span class="ratx-muted">${esc(model.model)}</span></td>
        <td class="ratx-muted">${esc(WEIGHT_CLASS[model.weightClass] || '')}</td>
        <td class="ratx-muted">${esc(model.roles.map(roleLabel).join(', '))}</td>
        <td class="ratx-num ratx-muted">${model.introYear}</td>
        ${cells}<td class="ratx-num ratx-muted">${oneIn}</td>
        <td class="ratx-row-actions"><button type="button" class="ratx-button-quiet" data-edit="${row.id}" aria-label="Test weights for ${esc(model.key)}">Test</button>`
        + `<button type="button" class="ratx-button-quiet" data-years="${row.id}" aria-label="Chart ${esc(model.key)} across years" title="Open Unit across years with this unit and this faction">Years</button></td></tr>`;
    }).join('') || `<tr><td colspan="${headCells.length}" class="ratx-muted">No units on this table.</td></tr>`;
    $('t-foot').textContent = `Showing ${shown.length} of ${total} rows${query ? ` matching "${state.query}"` : ''}. `
      + 'Unit names open the unit in MekBay. Press Test to change its availability codes. Salvage factions open their own table.';
    renderEditor();
  }

  // ---------------------------------------------------------------- test weights editor
  const TEST_NOTICE_KEY = 'ratx-test-notice-seen';
  let testNoticeShownThisPage = false;

  /** Explains, once per browser, that test edits are for planning and cannot be exported. */
  function showTestNoticeOnce() {
    if (testNoticeShownThisPage) return;
    testNoticeShownThisPage = true;
    try {
      if (localStorage.getItem(TEST_NOTICE_KEY)) return;
      localStorage.setItem(TEST_NOTICE_KEY, '1');
    } catch (error) {
      // Storage is blocked (private mode): show it once per page load instead
    }
    const notice = $('test-notice');
    if (typeof notice.showModal === 'function') notice.showModal();
  }

  /** After the notice closes, put the keyboard back in the editor the user just opened. */
  function focusEditorAfterNotice() {
    const firstCell = document.querySelector('#t-editor input');
    if (firstCell) firstCell.focus({ preventScroll: true });
  }

  function renderEditor() {
    const modelIndex = state.editing;
    $('t-editor').hidden = modelIndex === null;
    if (modelIndex === null) return;
    const model = work.models[modelIndex];
    const chassisRecord = work.chassisByKey.get(model.chassisKey);
    $('e-title').textContent = model.key;
    const links = [
      `<a class="ratx-button-quiet" href="${esc(mekbayUrl(model, 'General'))}" target="_blank" rel="noopener">Stats in MekBay</a>`,
      `<a class="ratx-button-quiet" href="${esc(mekbayUrl(model, 'Factions'))}" target="_blank" rel="noopener">Availability in MekBay</a>`,
    ];
    const unitFileLink = `<button type="button" class="ratx-button-quiet" data-unit-file-for="${modelIndex}">Set it in the unit file instead</button>`;
    $('e-links').innerHTML = (model.custom ? '' : links.join('')) + (CUSTOM_DATA_READY ? unitFileLink : '');
    $('e-model-key').textContent = `· ${model.key}`;
    $('e-chassis-key').textContent = `· ${chassisRecord.name} (shared by ${chassisRecord.models.length} model${chassisRecord.models.length === 1 ? '' : 's'})`;

    const era = floorEra(state.year);
    const next = eras().includes(state.year) ? null : nextEraAfter(state.year);
    const describe = (level, index, year) => {
      const found = work.explain(level, year, index, state.faction, year);
      return found ? `${found.faction}=${found.code}` : 'no code (not fielded)';
    };
    let source = `For ${state.faction} in ${state.year}: chassis ${describe('chassis', chassisRecord.index, era)}, model ${describe('model', modelIndex, era)} from the ${era} era file`;
    if (next) source += `, blending toward ${next} (chassis ${describe('chassis', chassisRecord.index, next)}, model ${describe('model', modelIndex, next)})`;
    $('e-source').textContent = `${source}. Codes for a faction's parents count when it has none of its own.`;

    drawGrid('model', modelIndex, $('e-model-grid'), era, next);
    drawGrid('chassis', chassisRecord.index, $('e-chassis-grid'), era, next);
  }

  // ---- Explanations for the tile and column headings: a "?" after the heading, shown on hover or keyboard focus
  /** A heading with an explanation; plain text when there is none. */
  function tipLabel(label, tip) {
    if (!tip) return `<span>${esc(label)}</span>`;
    return `<span class="ratx-tip-target" tabindex="0" data-tip="${esc(tip)}">${esc(label)}`
      + '<span class="ratx-tip-mark" aria-hidden="true">?</span></span>';
  }

  /** What a roll-table column shows, by its heading. */
  function columnTip(heading, multi) {
    switch (heading) {
      case '#': return 'Rank by chance per roll, highest first.';
      case 'Unit': return 'Chassis and model. The name opens the unit in MekBay.';
      case 'Weight': return 'The unit\'s weight class.';
      case 'Roles': return 'Mission roles the unit carries in the RAT Generator data. The mission role filters in RAT Generator options use them.';
      case 'Intro': return 'The year the unit enters service. In that year its code counts 1 lower, so it comes up less often.';
      case 'Blended': return 'The average of the picked ratings\' chances, as if each rating were equally likely.';
      case 'Before': return 'The chance with the published codes, before your test edits.';
      case 'Change': return 'After your edits minus before, in percentage points.';
      case '1 in': return 'On average, how many rolls it takes to get this unit once (100 divided by its chance per roll).';
      case '': return null;
      default:
        if (heading.startsWith('Chance per roll')) {
          return 'The chance that one roll on this faction\'s table gives this unit. The units plus the salvage rows add up to 100%.';
        }
        if (heading.startsWith('At least one')) return measureTip();
        return multi ? `${state.tableMeasure === 'roll' ? 'The chance per roll' : `The ${MEASURES[state.tableMeasure].label}`} at equipment rating ${heading}.` : null;
    }
  }

  const helpTip = document.createElement('div');
  helpTip.className = 'ratx-code-tip ratx-help-tip';
  helpTip.id = 'ratx-help-tip';
  helpTip.setAttribute('role', 'tooltip');
  helpTip.hidden = true;
  document.body.appendChild(helpTip);

  function showHelpTip(target) {
    helpTip.textContent = target.dataset.tip;
    helpTip.hidden = false;
    target.setAttribute('aria-describedby', 'ratx-help-tip');
    const box = target.getBoundingClientRect();
    const tipBox = helpTip.getBoundingClientRect();
    const below = box.bottom + 6;
    const top = (below + tipBox.height > window.innerHeight) ? Math.max(6, box.top - tipBox.height - 6) : below;
    const left = Math.min(Math.max(6, box.left), window.innerWidth - tipBox.width - 6);
    helpTip.style.top = `${top}px`;
    helpTip.style.left = `${left}px`;
  }

  function hideHelpTip(target) {
    helpTip.hidden = true;
    if (target && target.removeAttribute) target.removeAttribute('aria-describedby');
  }

  document.addEventListener('mouseover', (event) => {
    const target = event.target.closest('.ratx-tip-target');
    if (target) showHelpTip(target);
  });
  document.addEventListener('mouseout', (event) => {
    const target = event.target.closest('.ratx-tip-target');
    if (target && !target.contains(event.relatedTarget) && document.activeElement !== target) hideHelpTip(target);
  });
  document.addEventListener('focusin', (event) => { if (event.target.matches('.ratx-tip-target')) showHelpTip(event.target); });
  document.addEventListener('focusout', (event) => { if (event.target.matches('.ratx-tip-target')) hideHelpTip(event.target); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') hideHelpTip(document.activeElement); });
  window.addEventListener('scroll', () => hideHelpTip(null), { passive: true });
  // A "?" inside a label would otherwise tick its checkbox or open its details when clicked
  document.addEventListener('click', (event) => { if (event.target.closest('.ratx-tip-only')) event.preventDefault(); });

  // ---- A "?" tip on every field, keyed by the field's id. One place for the words, so they stay consistent.
  const FIELD_TIPS = {
    // Shared filters
    'f-year': 'The year the table is for. Between two era files MegaMek blends them, so the odds shift a little every year.',
    'f-faction': 'Whose table to roll on. Type a name or code. A faction with no code of its own for a unit falls back to its parent faction, then to a general table.',
    'f-show-commands': 'Also list commands and other sub-factions, such as FWL.MM. Typing a command\'s exact code finds it either way.',
    'f-type': 'Which kind of unit the table holds: Meks, vehicles, aerospace fighters and so on. Each type is its own table.',
    'f-ratings': 'The force\'s equipment rating. Higher ratings get more advanced designs. Factions use different scales: C in the Inner Sphere matches Second Line for a Clan. Pick several to see each one side by side on the Roll table, or blended into one average line on Unit across years.',
    'f-query': 'Show only units whose chassis or model contains this text. It hides rows; it does not change any odds.',
    'f-ratgen': 'The same filters the RAT Generator has in MegaMek and MekHQ. They change which units the table holds, so they change every chance on the page.',
    'f-weights-box': 'Keep only these weight classes. None ticked means every class. With two or more, MegaMek rebalances to the faction\'s usual weight mix.',
    'f-motives-box': 'Keep only these kinds of movement, such as tracked, wheeled or hover. Shown for vehicle tables.',
    'f-network-box': 'Keep only units with this C3 or Nova CEWS network.',
    'f-roles-box': 'Favour units with these mission roles, as the Force Generator does when it builds a lance for a job.',
    'f-strictness': 'How hard the ticked roles push. Higher makes units with the roles more likely and units without them less likely.',
    // Roll table
    't-show-all': 'List every unit on the table instead of the first 60.',
    'e-chassis-add': 'Add a row for a faction with no chassis code yet, so you can give it one.',
    'e-model-add': 'Add a row for a faction with no model code yet, so you can give it one.',
    'ratx-game-preview': 'A unit-file line on a canon unit also sets its chassis code for the factions it names. Tick this so every number on the page shows that, as MegaMek will load it.',
    // Unit across years
    'h-unit': 'What to chart. Pick a model, such as Atlas AS7-D, or a whole chassis: the line ending in "(all variants)". Add up to five to compare them.',
    'h-from': 'The first year on the chart.',
    'h-to': 'The last year on the chart.',
    'h-factions-label': 'Which factions to chart. Click a group to open it; tick its box to tick the whole group. Only factions that exist between From and To are listed.',
    'h-faction-filter': 'Show only factions whose name or code contains this text. It hides rows; ticked factions stay ticked.',
    'h-measure': 'Per roll: the chance one roll gives this unit. Per lance or company: the chance of at least one in 4 or 12 rolls, which is closer to how often a player meets it.',
    'h-style': 'Lines: each variant on its own. Stacked: the variants piled up, so the top edge is the whole chassis. Stacked share: stretched to 100%, so each band is that variant\'s share.',
    'h-combine': 'One chart instead of one per faction. Each line is the average across the ticked factions; one that never rolls it counts as zero.',
    'h-same-scale': 'On: every chart shares one scale, so heights compare across factions. Off: each chart fits its own lines, so small ones stay readable.',
    // Compare factions
    'c-factions': 'The factions to compare side by side, as codes separated by commas, up to 8.',
    'c-unit': 'Pick a unit, or a whole chassis (the line ending in "(all variants)"), to rank every faction by how often it rolls it this year, and see why the rest never do. Leave it blank for the most common units across the factions in the box.',
    'c-scope': 'Which factions to rank: every faction that exists this year, one group of them, or only the codes typed in the Factions box.',
    'c-measure': 'Chance per roll, or the chance of at least one in a lance (4 rolls) or a company (12 rolls). The more rolls, the likelier a rare unit turns up.',
    't-measure': 'Chance per roll, or the chance of at least one in a lance (4 rolls) or a company (12 rolls). The order and the "1 in" column stay per roll.',
    'c-group': 'Chassis adds up all of a design\'s models into one row. Model gives each model its own row.',
    'c-rating': 'Which rating each faction uses. Scales differ, so this picks the same place on each: its lowest, middle or highest.',
    // Custom factions
    'cf-key': 'The faction\'s code: the key line in its .yml. Unit-file lines name the faction by it, so it must match exactly. Letters, digits, dots, dashes and underscores only.',
    'cf-name': 'The name MegaMek and MekHQ show for it.',
    'cf-parents': 'The faction(s) it borrows from when it has no code of its own for a unit. It also borrows their weight mix and tech shares. Separate several with commas.',
    'cf-group': 'Which part of the map it belongs to. MegaMek uses this to group factions and to treat Clans as Clans.',
    'cf-start': 'The first year it exists. Blank means always.',
    'cf-end': 'The last year it exists. Blank means it never ends.',
    'cf-ratings': 'Its own rating scale, lowest first, such as F, D, C, B, A. Blank uses the parent\'s scale. One value pins it at that level of the parent\'s scale.',
    'cf-minor': 'Marks it as a minor power, like the other small states.',
    'cf-playable': 'Lets a MekHQ campaign be started as this faction.',
    // Factions section
    'ux-year': 'The year the page is for. Names, capitals, leaders and wars are shown as they were then. The Units section uses the same year.',
    'ux-search': 'Show only factions whose name or code contains this text.',
    'ux-active-only': 'Hide factions that do not exist in the chosen year. Untick it to list every faction in the data.',
    // Wars and alliances section
    'uw-year': 'The year to look at. The cards show what is happening then, and the line on the timeline marks it.',
    'uw-search': 'Show only entries that involve this faction, or whose name contains this text. A code such as CJF matches exactly.',
    'uw-kind-wars': 'Wars: groups of factions fighting each other.',
    'uw-kind-alliances': 'Alliances: groups of factions on the same side.',
    'uw-kind-contained': 'Factions that sit inside the borders of another faction without holding worlds there, such as a rebel group.',
    'uw-kind-rivalries': 'Rivalries: pairs of factions with a standing grudge. Most have no dates, so they have cards for the year but no bars on the timeline.',
    'uw-kind-neutral': 'Factions the game treats as neutral, and the few they are not neutral towards.',
    // Contracts section
    'uc-year': 'The year to check. Wars, alliances and rivalries are read as they stand that year. The other sections use the same year.',
    'uc-employer': 'The faction that hires you. Type part of a name or a code, then pick from the list. Only factions that exist in the chosen year are listed.',
    'uc-systems': 'How many star systems this faction holds within the contract search radius of your unit. MekHQ counts these for you; here you type a number to see the sum.',
    'uc-relation': 'How the diplomacy files tie this faction to the employer in that year. No tie means its tickets are just its systems.',
    'uc-covert': 'Tick for a contract run in secret. It only changes the sum for an ally, which then gets 1 ticket instead of none.',
    // Custom data: units
    'cu-chassis': 'The design\'s name. Use a canon chassis name, such as Atlas, to make your own variant of it; a new name starts a new design.',
    'cu-model': 'The variant\'s own name, such as GRM-1A. Chassis and model together must not match a canon unit.',
    'cu-type': 'Which table it rolls on. A Mek uses a .mtf file; everything else uses a .blk.',
    'cu-weight': 'Its weight class. Filled from the tonnage when the file gives it. The weight class filter and the faction\'s weight mix use it.',
    'cu-year': 'The year it enters service. It is not rolled before then, and rows with no From year start here.',
    'cu-clan': 'Built with Clan technology. Factions limit how much Clan tech they field at each rating.',
    'cu-omni': 'An OmniMek or other Omni unit. Factions limit how many Omnis they field at each rating.',
    'cu-canon-type': 'The kind of unit to change. The box beside it then lists only canon units of this type. The number is how many there are.',
    'cu-canon': 'A unit MegaMek already has, of the type picked. Type part of its name, then pick it from the list. Your rows replace its canon numbers for the factions and years you list.',
  };

  /**
   * The standing rule: every box, list and tick box a person can use has a "?" tip. This lists the ones that do not,
   * by id, so a check in the browser console (ratxFieldsWithoutTips()) catches a field added without one. Buttons say
   * what they do in their own words and need none; boxes inside a table are covered by their column heading's tip.
   */
  function fieldsWithoutTips() {
    const missing = [];
    for (const field of root.querySelectorAll('input, select, textarea')) {
      if (field.type === 'hidden' || field.closest('table') || field.closest('[data-tips-by-heading]')) continue;
      if (field.type === 'range' || field.type === 'file') continue; // the slider and the file picker sit under a tipped label
      const host = field.id && FIELD_TIPS[field.id] ? tipHost(field) : null;
      if (host && host.querySelector('.ratx-tip-only')) continue;
      // A tick box in a group is covered by the tip on the group's heading
      const group = field.closest('fieldset');
      const groupHeading = group ? group.querySelector('legend') : null;
      if (groupHeading && groupHeading.querySelector('.ratx-tip-only')) continue;
      missing.push(field.id || `${field.tagName.toLowerCase()} with no id in #${(field.closest('[id]') || root).id}`);
    }
    return missing;
  }
  window.ratxFieldsWithoutTips = fieldsWithoutTips;

  /** Where a field's "?" goes: its label, a group's legend, a details' summary, or the label wrapped round it. */
  function tipHost(element) {
    if (element.tagName === 'FIELDSET') return element.querySelector('legend');
    if (element.tagName === 'DETAILS') return element.querySelector('summary');
    if (element.classList.contains('ratx-label')) return element;
    const labelFor = element.id ? document.querySelector(`label[for="${element.id}"]`) : null;
    if (labelFor) return labelFor;
    const wrappingLabel = element.closest('label');
    if (wrappingLabel) return wrappingLabel;
    const fieldset = element.closest('fieldset');
    return fieldset ? fieldset.querySelector('legend') : null;
  }

  /** Puts a "?" after the words of each field's label, once. Labels that lead with words get it right after them. */
  function attachFieldTips() {
    for (const [id, tip] of Object.entries(FIELD_TIPS)) {
      const element = $(id);
      const host = element ? tipHost(element) : null;
      if (!host || host.querySelector('.ratx-tip-only')) continue;
      const mark = document.createElement('span');
      mark.className = 'ratx-tip-target ratx-tip-only';
      mark.tabIndex = 0;
      mark.dataset.tip = tip;
      mark.setAttribute('role', 'button');
      mark.setAttribute('aria-label', `Help: ${tip}`);
      mark.innerHTML = '<span class="ratx-tip-mark" aria-hidden="true">?</span>';
      let firstWords = null;
      for (const node of host.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) continue;
        firstWords = node.nodeType === Node.TEXT_NODE ? node : null;
        break;
      }
      if (firstWords) host.insertBefore(mark, firstWords.nextSibling); else host.appendChild(mark);
    }
  }

  // ---- Code tooltip for the editor grids: the whole code, and what it gives at each equipment rating
  const codeTip = document.createElement('div');
  codeTip.className = 'ratx-code-tip';
  codeTip.setAttribute('role', 'tooltip');
  codeTip.hidden = true;
  document.body.appendChild(codeTip);

  /**
   * Reads a grid code the way the RAT Generator does. Ratings are listed best first.
   * Returns { error } for text the RAT Generator would not read, or { summary, ratings, startYear }.
   */
  function readCode(text, ratingNames) {
    let body = text.trim();
    let startYear = null;
    if (!body.startsWith('!')) {
      const yearMatch = body.match(/^(\d+[+-]?):(\d+)$/);
      if (yearMatch) { body = yearMatch[1]; startYear = Number(yearMatch[2]); }
    }
    const bestFirst = ratingNames.slice().reverse();
    if (body.startsWith('!')) {
      const given = new Map();
      for (const part of body.split('!').slice(1)) {
        const fields = part.split(':');
        if (fields.length !== 2 || !/^-?\d+$/.test(fields[1])) return { error: `"${part}" is not a rating:code pair.` };
        given.set(fields[0], Number(fields[1]));
      }
      const ratings = bestFirst.map((name) => [name, given.has(name) ? given.get(name) : 0]);
      for (const [name, value] of given) if (!ratingNames.includes(name)) ratings.push([`${name} (not a rating of this faction)`, value]);
      return { summary: 'A separate code for each equipment rating. Ratings not listed get 0.', ratings, startYear };
    }
    const match = body.match(/^(\d+)([+-]?)$/);
    if (!match) return { error: 'Not a code the RAT Generator reads. Examples: 6, 7+, 5-, 4:3055, !A:6!B:4' };
    const base = Number(match[1]);
    const count = ratingNames.length;
    // ratingNames runs worst to best, as the faction's rating system does
    const valueAt = (position) => (match[2] === '+' ? base - (count - 1 - position) : (match[2] === '-' ? base - position : base));
    const ratings = ratingNames.map((name, position) => [name, valueAt(position)]).reverse();
    const summary = match[2] === '+' ? `${base} at the best rating, 1 lower for each rating below it.`
      : (match[2] === '-' ? `${base} at the worst rating, 1 lower for each rating above it.` : `${base} at every rating.`);
    return { summary, ratings, startYear };
  }

  function showCodeTip(input) {
    if (editorContext) return;
    const { level, era, index, faction } = input.dataset;
    const record = factionByKey.get(faction) || factionByKey.get(state.faction);
    const ratingNames = record ? record.ratingSystem : [];
    const text = input.value.trim();
    const lines = [`<div class="ratx-code-tip-head">${esc(faction)} · ${esc(era)} · ${level === 'chassis' ? 'chassis' : 'model'} code</div>`];
    const edit = edits.get(editKey(level, Number(era), Number(index), faction));
    if (!text) {
      lines.push('<div class="ratx-code-tip-code">(no code)</div>');
      const inherited = faction === 'General' ? null : work.explain(level, Number(era), Number(index), faction, Number(era));
      lines.push(inherited
        ? `<p>No code of its own: it uses ${esc(inherited.faction)}'s code <code>${esc(inherited.code)}</code>.</p>`
        : '<p>No code: this faction does not field it in this era, apart from salvage.</p>');
    } else {
      lines.push(`<div class="ratx-code-tip-code">${esc(text)}</div>`);
      const reading = readCode(text, ratingNames);
      if (reading.error) {
        lines.push(`<p class="ratx-code-tip-error">${esc(reading.error)}</p>`);
      } else {
        lines.push(`<p>${esc(reading.summary)}</p>`);
        if (reading.ratings.length > 1 || text.startsWith('!')) {
          lines.push(`<table>${reading.ratings.map(([name, value]) =>
            `<tr><th>${esc(name)}</th><td>${value > 0 ? value : '<span class="ratx-muted">not fielded</span>'}</td></tr>`).join('')}</table>`);
        } else if (reading.ratings.length === 1 && reading.ratings[0][1] <= 0) {
          lines.push('<p>0 or less: not fielded.</p>');
        }
        if (reading.startYear !== null) lines.push(`<p>Only from ${reading.startYear}; earlier years in this era do not use it.</p>`);
      }
    }
    if (edit) lines.push(`<p class="ratx-muted">Published: <code>${esc(edit.before || '(no code)')}</code></p>`);
    lines.push('<p class="ratx-muted">0 removes it from this faction\'s own table. An empty cell uses the parent faction\'s code.</p>');
    codeTip.innerHTML = lines.join('');
    codeTip.hidden = false;
    const box = input.getBoundingClientRect();
    const tipBox = codeTip.getBoundingClientRect();
    const below = box.bottom + 6;
    const top = (below + tipBox.height > window.innerHeight) ? Math.max(6, box.top - tipBox.height - 6) : below;
    const left = Math.min(Math.max(6, box.left), window.innerWidth - tipBox.width - 6);
    codeTip.style.top = `${top}px`;
    codeTip.style.left = `${left}px`;
  }

  function hideCodeTip() {
    codeTip.hidden = true;
  }

  // ---- Right-click code editor: - and + per rating, quick buttons, and the chance before and after, live
  const codeEditor = document.createElement('div');
  codeEditor.className = 'ratx-code-editor';
  codeEditor.setAttribute('role', 'dialog');
  codeEditor.setAttribute('aria-label', 'Edit availability code');
  codeEditor.hidden = true;
  document.body.appendChild(codeEditor);
  let editorContext = null;

  /** Splits a code into something the buttons can change: no code, one value (with +/- and a year), or one per rating. */
  function codeToDraft(text, ratingNames) {
    const value = text.trim();
    if (!value) return { kind: 'none' };
    if (value.startsWith('!')) {
      const perRating = new Map(ratingNames.slice().reverse().map((name) => [name, 0]));
      for (const part of value.split('!').slice(1)) {
        const [name, number] = part.split(':');
        perRating.set(name, Number(number) || 0);
      }
      return { kind: 'rated', perRating };
    }
    const match = value.match(/^(\d+)([+-]?)(?::(\d+))?$/);
    if (!match) return { kind: 'none' };
    return { kind: 'plain', base: Number(match[1]), shift: match[2], startYear: match[3] ? Number(match[3]) : null };
  }

  function draftToCode(draft) {
    if (draft.kind === 'none') return '';
    if (draft.kind === 'rated') {
      let code = '';
      for (const [name, value] of draft.perRating) if (value > 0) code += `!${name}:${value}`;
      return code || '0';
    }
    return `${draft.base}${draft.shift}${draft.startYear !== null ? `:${draft.startYear}` : ''}`;
  }

  /** The edited unit's chance on the selected faction's table, at each picked rating, with this cell set to code. */
  function chancesWithCode(code) {
    const { level, era, index, faction } = editorContext;
    const current = work.getCodes(level, era, index).find((entry) => entry.faction === faction);
    work.setCode(level, era, index, faction, code || null);
    const result = state.ratings.map((rating) =>
      chances(work.findTable(tableParams(state.faction, rating, state.year))).units.get(state.editing) || 0);
    work.setCode(level, era, index, faction, current ? current.code : null);
    return result;
  }

  function drawCodeEditor() {
    const context = editorContext;
    const draft = context.draft;
    const code = draftToCode(draft);
    const after = chancesWithCode(code);
    const stepper = (key, value, label) => `<div class="ratx-ce-row"><span class="ratx-ce-name">${esc(label)}</span>`
      + `<button type="button" data-step="${esc(key)}" data-by="-1" aria-label="${esc(`${label} lower`)}">−</button>`
      + `<span class="ratx-ce-value">${value}</span>`
      + `<button type="button" data-step="${esc(key)}" data-by="1" aria-label="${esc(`${label} higher`)}">+</button>`
      + `<span class="ratx-ce-note">${value > 0 ? '' : 'not fielded'}</span></div>`;
    let body;
    if (draft.kind === 'rated') {
      body = [...draft.perRating].map(([name, value]) => stepper(name, value, name)).join('');
    } else if (draft.kind === 'plain') {
      const shiftButton = (shift, label) => `<button type="button" data-shift="${shift}" aria-pressed="${draft.shift === shift}">${label}</button>`;
      body = stepper('*base*', draft.base, 'Code')
        + `<div class="ratx-ce-row ratx-ce-shift"><span class="ratx-ce-name">By rating</span>${shiftButton('', 'Same')}${shiftButton('+', 'Higher at best')}${shiftButton('-', 'Higher at worst')}</div>`
        + `<button type="button" class="ratx-ce-link" data-action="split">Set each rating separately</button>`;
    } else {
      const inherited = context.faction === 'General' ? null : work.explain(context.level, context.era, context.index, context.faction, context.era);
      body = `<p>${inherited ? `No code of its own: it uses ${esc(inherited.faction)}'s code <code>${esc(inherited.code)}</code>.` : 'No code: not fielded in this era.'}</p>`
        + `<button type="button" class="ratx-ce-link" data-action="own">Give ${esc(context.faction)} its own code</button>`;
    }
    const rows = state.ratings.map((rating, position) => {
      const change = after[position] - context.before[position];
      const changeText = Math.abs(change) < 0.005 ? 'no change' : `${change > 0 ? '+' : ''}${change.toFixed(2)} pts`;
      return `<tr><th>${esc(rating)}</th><td>${pct(context.before[position])}%</td><td>→</td><td><strong>${pct(after[position])}%</strong></td><td class="${change > 0 ? 'ratx-up' : (change < 0 ? 'ratx-down' : 'ratx-muted')}">${changeText}</td></tr>`;
    }).join('');
    const selected = factionByKey.get(state.faction);
    codeEditor.innerHTML = `<div class="ratx-code-tip-head">${esc(context.faction)} · ${esc(context.era)} · ${context.level} code · ${esc(context.name)}</div>`
      + `<div class="ratx-ce-body">${body}</div>`
      + '<div class="ratx-ce-quick"><button type="button" data-action="down2">−2</button><button type="button" data-action="up2">+2</button>'
      + '<button type="button" data-action="zero">Remove (0)</button><button type="button" data-action="clear">Clear cell</button>'
      + `<button type="button" data-action="published"${context.published === code ? ' disabled' : ''}>Published</button></div>`
      + `<div class="ratx-ce-code">Code: <code>${esc(code || '(no code)')}</code>${context.published !== code ? ` <span class="ratx-muted">published: ${esc(context.published || '(no code)')}</span>` : ''}</div>`
      + `<div class="ratx-ce-preview"><div class="ratx-muted">${esc(work.models[state.editing].key)} on the ${esc(selected ? factionName(selected, state.year) : state.faction)} ${state.year} table</div><table>${rows}</table></div>`
      + '<div class="ratx-ce-actions"><button type="button" class="ratx-ce-apply" data-action="apply">Apply</button><button type="button" data-action="cancel">Cancel</button></div>';
  }

  function openCodeEditor(input) {
    hideCodeTip();
    const { level, era, index, faction } = input.dataset;
    const record = factionByKey.get(faction) || factionByKey.get(state.faction);
    const ratingNames = record ? record.ratingSystem : [];
    const eraNumber = Number(era);
    const indexNumber = Number(index);
    editorContext = {
      input, level, era: eraNumber, index: indexNumber, faction, ratingNames,
      name: level === 'chassis' ? work.chassis[indexNumber].name : work.models[indexNumber].key,
      published: originalCode(level, eraNumber, indexNumber, faction),
      draft: codeToDraft(input.value, ratingNames),
    };
    editorContext.before = chancesWithCode(input.value.trim());
    codeEditor.hidden = false;
    drawCodeEditor();
    const box = input.getBoundingClientRect();
    const editorBox = codeEditor.getBoundingClientRect();
    const fitsBelow = box.bottom + 6 + editorBox.height <= window.innerHeight;
    const top = fitsBelow ? box.bottom + 6 : Math.max(6, box.top - editorBox.height - 6);
    const left = Math.min(Math.max(6, box.left), window.innerWidth - editorBox.width - 6);
    codeEditor.style.top = `${top + window.scrollY}px`;
    codeEditor.style.left = `${left + window.scrollX}px`;
    const firstButton = codeEditor.querySelector('button');
    if (firstButton) firstButton.focus();
  }

  function closeCodeEditor(returnFocus) {
    if (!editorContext) return;
    const input = editorContext.input;
    codeEditor.hidden = true;
    editorContext = null;
    if (returnFocus && document.body.contains(input)) input.focus();
  }

  codeEditor.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !editorContext) return;
    const context = editorContext;
    const draft = context.draft;
    const asPlain = (base) => ({ kind: 'plain', base: Math.max(0, base), shift: '', startYear: null });
    if (button.dataset.step) {
      const by = Number(button.dataset.by);
      if (button.dataset.step === '*base*') draft.base = Math.max(0, draft.base + by);
      else draft.perRating.set(button.dataset.step, Math.max(0, draft.perRating.get(button.dataset.step) + by));
    } else if (button.dataset.shift !== undefined) {
      draft.shift = button.dataset.shift;
    } else {
      switch (button.dataset.action) {
        case 'split': {
          const reading = readCode(draftToCode(draft), context.ratingNames);
          context.draft = { kind: 'rated', perRating: new Map(reading.ratings.map(([name, value]) => [name, Math.max(0, value)])) };
          break;
        }
        case 'own': {
          const inherited = work.explain(context.level, context.era, context.index, context.faction, context.era);
          context.draft = inherited ? codeToDraft(inherited.code, context.ratingNames) : asPlain(0);
          if (context.draft.kind === 'none') context.draft = asPlain(0);
          break;
        }
        case 'down2':
        case 'up2': {
          const by = button.dataset.action === 'up2' ? 2 : -2;
          if (draft.kind === 'none') {
            // Start from the code the cell inherits, so -2 and +2 work on an empty cell too
            const inherited = work.explain(context.level, context.era, context.index, context.faction, context.era);
            const start = inherited ? codeToDraft(inherited.code, context.ratingNames) : asPlain(0);
            context.draft = start.kind === 'none' ? asPlain(0) : start;
          }
          const target = context.draft;
          if (target.kind === 'rated') for (const [name, value] of target.perRating) target.perRating.set(name, value > 0 ? Math.max(0, value + by) : value);
          else if (target.kind === 'plain') target.base = Math.max(0, target.base + by);
          break;
        }
        case 'zero': context.draft = asPlain(0); break;
        case 'clear': context.draft = { kind: 'none' }; break;
        case 'published': context.draft = codeToDraft(context.published, context.ratingNames); break;
        case 'apply':
          try {
            applyEdit(context.level, context.era, context.index, context.faction, draftToCode(context.draft));
            setNote('');
            closeCodeEditor(false);
            render();
          } catch (error) {
            setNote(error.message);
          }
          return;
        case 'cancel': closeCodeEditor(true); return;
        default: return;
      }
    }
    drawCodeEditor();
  });
  codeEditor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); closeCodeEditor(true); }
  });
  document.addEventListener('mousedown', (event) => {
    if (editorContext && !codeEditor.contains(event.target)) closeCodeEditor(false);
  });

  function drawGrid(level, index, table, era, next) {
    const rowsByFaction = new Map();
    for (const e of eras()) {
      for (const entry of work.getCodes(level, e, index)) {
        if (!rowsByFaction.has(entry.faction)) rowsByFaction.set(entry.faction, new Map());
        rowsByFaction.get(entry.faction).set(e, entry.code);
      }
    }
    for (const extra of state.extraRows[level]) if (!rowsByFaction.has(extra)) rowsByFaction.set(extra, new Map());
    const factions = [...rowsByFaction.keys()].sort((a, b) => (a === 'General') - (b === 'General') || a.localeCompare(b));
    const head = `<tr><th scope="col">Faction</th>${eras().map((e) => `<th scope="col" class="${e === era ? 'is-current' : (e === next ? 'is-next' : '')}">${e}</th>`).join('')}</tr>`;
    const body = factions.map((faction) => {
      const highlight = faction === state.faction ? ' class="is-current-faction"' : '';
      const cells = eras().map((e) => {
        const value = rowsByFaction.get(faction).get(e) || '';
        const edited = edits.has(editKey(level, e, index, faction));
        // A chassis cell the game preview set is shown but locked: it follows the model edit, not the person
        const fromUnitFile = unitFileApplied.has(editKey(level, e, index, faction));
        const previewed = fromUnitFile || (level === 'chassis' && previewApplied.has(editKey(level, e, index, faction)));
        const column = e === era ? ' is-current' : (e === next ? ' is-next' : '');
        let lock = '';
        if (fromUnitFile) lock = ' readonly title="Set by a unit file row on the Custom data tab. Change it there."';
        else if (previewed) lock = ' readonly title="Set by the game preview from your model edit. Untick the preview to edit this cell."';
        return `<td class="${edited ? 'is-edited' : ''}${previewed ? ' is-previewed' : ''}${column}"><input value="${esc(value)}" size="4"${lock} data-level="${level}" data-era="${e}" data-index="${index}" data-faction="${esc(faction)}" aria-label="${esc(`${level} code for ${faction} in ${e}`)}"></td>`;
      }).join('');
      return `<tr${highlight}><th scope="row">${esc(faction)}</th>${cells}</tr>`;
    }).join('');
    table.innerHTML = `<thead>${head}</thead><tbody>${body || `<tr><td class="ratx-muted" colspan="${eras().length + 1}">No codes yet. Add a faction row below.</td></tr>`}</tbody>`;
    const current = table.querySelector('th.is-current');
    if (current) {
      const scroller = table.parentElement;
      scroller.scrollLeft = Math.max(0, current.offsetLeft - scroller.clientWidth / 2);
    }
  }

  // ---------------------------------------------------------------- view: unit across years
  // Up to five units or chassis, charted over the years on each ticked faction's table.
  //   one model:          one chart, one line per faction
  //   one chassis:        one chart per faction, one line per variant
  //   two to five picks:  one chart per faction, one line per pick (a chassis line is all its variants added up)
  // With a single faction ticked, the "one chart per faction" layouts draw one full-size chart.

  function historyYears() {
    const first = clampYear(Number($('h-from').value) || firstYear());
    const last = clampYear(Number($('h-to').value) || lastYear());
    return first <= last ? { from: first, to: last } : { from: last, to: first };
  }

  function historyGroup(faction) {
    if (faction.clan) return 'Clans';
    if (faction.periphery) return 'Periphery';
    if (faction.minor) return 'Minor and other';
    return 'Inner Sphere';
  }

  function activeBetween(faction, from, to) {
    for (const [first, last] of faction.activeYears) if (first <= to && last >= from) return true;
    return false;
  }

  /** Each group's factions: those active in the chart's years (commands only when Show commands is on), plus any ticked. */
  function historyGroupMembers(from, to) {
    const groups = new Map(FACTION_GROUPS.map((name) => [name, []]));
    for (const faction of inputs.factions) {
      const ticked = state.historyFactions.includes(faction.key);
      const listed = activeBetween(faction, from, to) && (state.showCommands || !isCommand(faction));
      if (ticked || listed) groups.get(historyGroup(faction)).push(faction);
    }
    for (const list of groups.values()) list.sort((first, second) => factionName(first, to).localeCompare(factionName(second, to)));
    return groups;
  }

  /** What a group's tick-all box covers: its factions active in the chart's years, less commands and general tables. */
  function tickAllMembers(members, from, to) {
    const covered = [];
    for (const faction of members) {
      if (!isCommand(faction) && !GENERAL_FACTIONS.has(faction.key) && activeBetween(faction, from, to)) covered.push(faction);
    }
    return covered;
  }

  function renderHistoryPicker() {
    const { from, to } = historyYears();
    const query = $('h-faction-filter').value.trim().toLowerCase();
    const picked = new Set(state.historyFactions);
    const html = [];
    for (const [group, members] of historyGroupMembers(from, to)) {
      const covered = tickAllMembers(members, from, to);
      let tickedCount = 0;
      for (const faction of covered) if (picked.has(faction.key)) tickedCount++;
      const shown = [];
      for (const faction of members) {
        const label = `${factionName(faction, to)} (${faction.key})`;
        if (!query || label.toLowerCase().includes(query)) shown.push({ faction, label });
      }
      if (shown.length === 0) continue;
      const allTicked = covered.length > 0 && tickedCount === covered.length;
      const someTicked = tickedCount > 0 && !allTicked;
      // Collapsed until opened; a filter opens every group with a match. The header names what is ticked inside.
      const isOpen = Boolean(query) || state.historyOpenGroups.has(group);
      const tickedCodes = members.filter((faction) => picked.has(faction.key)).map((faction) => faction.key);
      const tickedText = tickedCodes.length > 8 ? `${tickedCodes.slice(0, 8).join(', ')} +${tickedCodes.length - 8} more` : tickedCodes.join(', ');
      html.push(`<details class="ratx-group ratx-hgroup" data-group-box="${esc(group)}"${isOpen ? ' open' : ''}><summary>`
        + `<label class="ratx-check"><input type="checkbox" data-group="${esc(group)}"${allTicked ? ' checked' : ''}${someTicked ? ' data-partial="1"' : ''}`
        + `${covered.length ? '' : ' disabled'}> All ${esc(group === 'Minor and other' ? 'minor and other' : group)}</label>`
        + ` <span class="ratx-hint">${tickedCount} of ${covered.length}</span>`
        + (covered.length ? ` <button type="button" class="ratx-link-button" data-group-only="${esc(group)}" title="Untick everything else and tick just this group">only</button>` : '')
        + (tickedText ? ` <span class="ratx-hgroup-picked">${esc(tickedText)}</span>` : '')
        + '</summary><div class="ratx-checks">'
        + shown.map(({ faction, label }) => `<label class="ratx-check"><input type="checkbox" data-faction="${esc(faction.key)}"${picked.has(faction.key) ? ' checked' : ''}> ${esc(label)}</label>`).join('')
        + '</div></details>');
    }
    $('h-faction-groups').innerHTML = html.join('') || '<p class="ratx-muted">No faction matches that filter.</p>';
    for (const box of $('h-faction-groups').querySelectorAll('[data-partial]')) box.indeterminate = true;
    const count = state.historyFactions.length;
    $('h-picked-count').textContent = `· ${count} ticked`;
  }

  /** The faction codes a tick-all covers: one group's, or every group's when group is {@code null}. */
  function coveredFactionKeys(group) {
    const { from, to } = historyYears();
    const keys = [];
    for (const [name, members] of historyGroupMembers(from, to)) {
      if (group !== null && name !== group) continue;
      for (const faction of tickAllMembers(members, from, to)) keys.push(faction.key);
    }
    return keys;
  }

  /** Ticks or unticks every faction a group's box covers; newly ticked ones go on the end so existing colours stay put. */
  function setGroupTicked(group, ticked) {
    const { from, to } = historyYears();
    const covered = tickAllMembers(historyGroupMembers(from, to).get(group) || [], from, to);
    const coveredKeys = new Set(covered.map((faction) => faction.key));
    if (ticked) {
      for (const faction of covered) if (!state.historyFactions.includes(faction.key)) state.historyFactions.push(faction.key);
    } else {
      state.historyFactions = state.historyFactions.filter((key) => !coveredKeys.has(key));
    }
  }

  // ---- Units or chassis to chart

  /** The datalist label for each chassis with more than one model; a name shared by several chassis gets its type added. */
  function buildChassisLabels() {
    const nameCount = new Map();
    for (const chassis of inputs.chassis) {
      if (chassis.models.length > 1) nameCount.set(chassis.name, (nameCount.get(chassis.name) || 0) + 1);
    }
    for (const chassis of inputs.chassis) {
      if (chassis.models.length < 2) continue;
      let label = `${chassis.name}${CHASSIS_SUFFIX}`;
      if (nameCount.get(chassis.name) > 1) {
        // The key reads like "Mad Cat (Timber Wolf)[Mek]ClanOmni": the part after the name tells them apart
        const detail = chassis.key.slice(chassis.name.length).replace(/[[\]]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
        label = `${chassis.name} - ${detail}${CHASSIS_SUFFIX}`;
      }
      if (!chassisByLabel.has(label)) chassisByLabel.set(label, chassis);
    }
  }

  /** What one name in the Units box stands for, or {@code null} when it names neither a model nor a chassis. */
  function historySubject(name) {
    const modelIndex = unitIndexByName.get(name);
    if (modelIndex !== undefined) {
      const model = work.models[modelIndex];
      return { name, label: model.key, models: [modelIndex], unitType: model.unitType, chassis: false };
    }
    const chassis = chassisByLabel.get(name);
    if (chassis) return { name, label: chassis.name, models: chassis.models.slice(), unitType: chassis.unitType, chassis: true };
    return null;
  }

  function addHistorySubject() {
    const name = $('h-unit').value.trim();
    if (!name) return;
    if (!historySubject(name)) { setNote(`No unit or chassis called "${name}". Pick one from the list.`); return; }
    if (state.historySubjects.includes(name)) { $('h-unit').value = ''; return; }
    if (state.historySubjects.length >= MAX_SUBJECTS) { setNote(`Up to ${MAX_SUBJECTS} units or chassis. Remove one first.`); return; }
    state.historySubjects.push(name);
    $('h-unit').value = '';
    render();
  }

  function renderHistorySubjects() {
    $('h-subjects').innerHTML = state.historySubjects.map((name, index) =>
      `<span class="ratx-hsubject"><span class="ratx-swatch-line">${lineSwatch(seriesStyle(index))}</span>${esc(name)}`
      + `<button type="button" class="ratx-hsubject-remove" data-remove-subject="${index}" aria-label="Remove ${esc(name)}">&times;</button></span>`).join('');
    $('h-add').disabled = state.historySubjects.length >= MAX_SUBJECTS;
  }

  // ---- Series maths

  function seriesStyle(index) {
    const colors = SERIES_COLORS.concat(EXTRA_COLORS);
    const round = Math.floor(index / colors.length);
    // Fills cannot carry a dash, so on a stacked chart each round of colours is a step fainter instead
    return {
      color: colors[index % colors.length], dash: SERIES_DASHES[round % SERIES_DASHES.length],
      fillOpacity: [0.9, 0.6, 0.4, 0.25][round % 4],
    };
  }

  /**
   * Each model's chance per roll on one faction's table, year by year; {@code null} in years the faction does not
   * exist. One table look-up per year and rating serves every model asked about.
   *
   * @param rating one rating, or a list of them: with several, each year is the average of their chances, as the
   *               Roll table's Blended column works it out
   */
  function factionPoints(engine, factionKey, rating, years, unitType, modelIndexes) {
    const faction = factionByKey.get(factionKey);
    const ratings = Array.isArray(rating) ? rating : [rating];
    const points = modelIndexes.map(() => []);
    for (const year of years) {
      if (!isActive(faction, year)) {
        for (const list of points) list.push(null);
        continue;
      }
      const totals = modelIndexes.map(() => 0);
      for (const oneRating of ratings) {
        const units = chances(engine.findTable(tableParams(factionKey, oneRating, year, unitType))).units;
        modelIndexes.forEach((modelIndex, i) => { totals[i] += units.get(modelIndex) || 0; });
      }
      modelIndexes.forEach((modelIndex, i) => points[i].push(totals[i] / ratings.length));
    }
    return points;
  }

  /** "rating C", or "ratings C + B, blended" for several. */
  const ratingText = (rating) => (Array.isArray(rating) && rating.length > 1 ? `ratings ${rating.join(' + ')}, blended` : `rating ${rating}`);

  /** Adds several year-by-year lists together, keeping {@code null} where the faction does not exist. */
  function sumPoints(lists) {
    return lists[0].map((value, yearIndex) => {
      if (value === null) return null;
      let total = 0;
      for (const list of lists) total += list[yearIndex];
      return total;
    });
  }

  const peakOf = (points) => { let peak = 0; for (const value of points || []) if (value !== null && value > peak) peak = value; return peak; };

  /** One faction's lines for every subject: per variant for a lone chassis, otherwise one line per pick. */
  function subjectLines(engine, factionKey, rating, years, subjects, unitType, variantOrder) {
    if (variantOrder) return factionPoints(engine, factionKey, rating, years, unitType, variantOrder);
    return subjects.map((subject) => sumPoints(factionPoints(engine, factionKey, rating, years, unitType, subject.models)));
  }

  // ---- Render

  function renderHistory() {
    renderHistorySubjects();
    renderHistoryPicker();
    $('h-missing').hidden = true;
    $('h-same-scale-box').hidden = true;
    $('h-same-scale').checked = state.historySameScale;
    $('h-combine-box').hidden = true;
    $('h-combine').checked = state.historyCombine;
    $('h-style-box').hidden = true;
    $('h-style-hint').hidden = true;
    $('h-measure-box').hidden = true;
    $('h-measure').value = state.historyMeasure;
    chartRegistry.length = 0;
    hideChartReadout();
    const subjects = [];
    const unknown = [];
    for (const name of state.historySubjects) {
      const subject = historySubject(name);
      if (subject) subjects.push(subject); else unknown.push(name);
    }
    const keys = state.historyFactions.filter((key) => factionByKey.has(key));
    if (subjects.length === 0) {
      clearHistoryChart(unknown.length ? `No unit or chassis called "${unknown[0]}". Pick one from the list.` : 'Add a unit or chassis to chart.');
      return;
    }
    if (keys.length === 0) {
      clearHistoryChart('Tick at least one faction to chart.');
      return;
    }
    const notes = [];
    if (unknown.length) notes.push(`Left out "${unknown.join('", "')}": no unit or chassis by that name.`);

    // Each table is for one unit type, so a pick of another type than the first is left out
    const unitType = subjects[0].unitType === 18 ? 9 : subjects[0].unitType;
    const sameType = subjects.filter((subject) => (subject.unitType === 18 ? 9 : subject.unitType) === unitType);
    if (sameType.length < subjects.length) {
      notes.push(`Left out ${subjects.filter((subject) => !sameType.includes(subject)).map((subject) => `"${subject.label}"`).join(', ')}: every pick must be the same unit type as the first (${inputs.unitTypes[unitType]}).`);
    }
    // The weight classes ticked under RAT Generator options shrink the table, so a unit outside them never rolls
    const filteredOut = state.weights.length ? sameType.filter((subject) => subject.models.every((index) => !state.weights.includes(work.models[index].weightClass))) : [];
    if (filteredOut.length) {
      const verb = filteredOut.length === 1 ? 'rolls' : 'roll';
      notes.push(`${filteredOut.map((subject) => subject.label).join(', ')} never ${verb} here: RAT Generator options limit the table to ${state.weights.map((weightClass) => WEIGHT_CLASS[weightClass]).join(', ')}.`);
    }
    setNote(notes.join(' '));
    const { from, to } = historyYears();
    const years = [];
    for (let year = from; year <= to; year++) years.push(year);
    const selected = factionByKey.get(state.faction);
    const typeName = inputs.unitTypes[unitType];
    // Each picked rating, on each faction's own scale. Two picks can land on the same level of a shorter scale
    const factions = keys.map((key) => {
      const faction = factionByKey.get(key);
      const rating = [];
      for (const picked of state.ratings) {
        const matching = equivalentRating(faction, picked, selected ? selected.ratingSystem : []);
        if (!rating.includes(matching)) rating.push(matching);
      }
      return { faction, rating };
    });
    $('ratx-title').textContent = `${sameType.map((subject) => subject.label).join(', ')} across years`;

    if (sameType.length === 1 && !sameType[0].chassis) {
      renderLinePerFaction(sameType[0], factions, years, unitType, typeName);
    } else {
      renderChartPerFaction(sameType, factions, years, unitType, typeName);
    }
  }

  function clearHistoryChart(message) {
    setNote(message);
    $('h-chart').innerHTML = '';
    $('h-legend').innerHTML = '';
  }

  /** One model: one chart with a line per faction, as the page has always drawn it. */
  function renderLinePerFaction(subject, factions, years, unitType, typeName) {
    const lastYearShown = years[years.length - 1];
    let series = [];
    const baselines = [];
    const missing = [];
    const everyFaction = []; // every ticked faction's line, never-rolling ones included, for the average
    for (const { faction, rating } of factions) {
      const points = factionPoints(work, faction.key, rating, years, unitType, subject.models)[0];
      const before = hasChanges() ? factionPoints(base, faction.key, rating, years, unitType, subject.models)[0] : null;
      everyFaction.push({ series: [{ ...seriesStyle(0), name: subject.label, shortName: subject.label, points, before }] });
      if (peakOf(points) === 0 && peakOf(before) === 0) { missing.push(faction); continue; }
      const name = `${factionName(faction, lastYearShown)} (${faction.key}) · ${ratingText(rating)}`;
      // A general table is the fallback for factions with no codes of their own, not one a faction rolls on, so it is a
      // grey reference line drawn underneath and takes no faction colour
      if (GENERAL_FACTIONS.has(faction.key)) baselines.push({ ...BASELINE_STYLE, name: `${name} · baseline`, shortName: faction.key, points, before });
      else series.push({ ...seriesStyle(series.length), name, shortName: faction.key, points, before });
    }
    series = series.concat(baselines);
    // Combined: one line, the average over every ticked faction; one that never rolls it counts as zero
    const combine = state.historyCombine && factions.length > 1;
    $('h-combine-box').hidden = factions.length < 2;
    $('h-style-hint').hidden = false;
    if (combine) {
      series = averageSeries(everyFaction).map((line) => ({ ...line, name: averageCaption(factions) }));
    }
    // Keep the old picture of a flat line when nothing rolls it at all, so the note above explains an empty chart
    if (series.length === 0 && !$('ratx-note').textContent) {
      setNote(`${subject.label} never rolls on the ticked factions' tables in these years.`);
    }
    if (missing.length && series.length) {
      const names = missing.map((faction) => `${factionName(faction, lastYearShown)} (${faction.key})`).join(', ');
      $('h-missing').hidden = false;
      $('h-missing').textContent = combine
        ? `Never rolled in these years, so they count as zero in the average: ${names}.`
        : `Never rolled in these years, so not charted: ${names}.`;
    }
    applyMeasure(series, 'lines');
    $('h-measure-box').hidden = false;
    const tableText = combine ? `average of ${factions.length} factions' ${typeName} tables` : `each faction's ${typeName} table`;
    $('h-heading').textContent = `${subject.label}: ${measureLabel('lines')} on ${tableText}${beforeNote()}`;
    $('h-chart').className = 'ratx-chart';
    $('h-chart').innerHTML = chartSvg(years, series, seriesMax(series), BIG_CHART);
    $('h-legend').innerHTML = legendHtml(series);
  }

  /**
   * A lone chassis (a line per variant) or several picks (a line per pick): one chart per faction, all on the same
   * scale so heights compare across charts. Factions where every line stays at zero are listed under the charts.
   */
  function renderChartPerFaction(subjects, factions, years, unitType, typeName) {
    const byVariant = subjects.length === 1;
    let lineNames = subjects.map((subject) => (subject.chassis ? `${subject.label} (all)` : subject.label));
    let variantOrder = null;
    const perFaction = factions.map(({ faction, rating }) => ({ faction, rating }));
    if (byVariant) {
      // Order variants by how common they are overall, so the commonest get the clearest colours; drop any never rolled
      const models = subjects[0].models;
      const totals = new Map(models.map((modelIndex) => [modelIndex, 0]));
      for (const entry of perFaction) {
        entry.raw = factionPoints(work, entry.faction.key, entry.rating, years, unitType, models);
        models.forEach((modelIndex, i) => { for (const value of entry.raw[i]) if (value) totals.set(modelIndex, totals.get(modelIndex) + value); });
      }
      variantOrder = models.filter((modelIndex) => totals.get(modelIndex) > 0).sort((first, second) => totals.get(second) - totals.get(first));
      lineNames = variantOrder.map((modelIndex) => work.models[modelIndex].model || work.models[modelIndex].key);
    }
    const allCharts = [];
    const charts = [];
    const missing = [];
    for (const entry of perFaction) {
      const points = byVariant
        ? variantOrder.map((modelIndex) => entry.raw[subjects[0].models.indexOf(modelIndex)])
        : subjectLines(work, entry.faction.key, entry.rating, years, subjects, unitType, null);
      const before = hasChanges() ? subjectLines(base, entry.faction.key, entry.rating, years, subjects, unitType, variantOrder) : null;
      const series = points.map((list, index) => ({
        ...seriesStyle(index), name: lineNames[index], shortName: lineNames[index], points: list, before: before ? before[index] : null,
      }));
      const chart = { ...entry, series };
      allCharts.push(chart);
      if (series.every((line) => peakOf(line.points) === 0 && peakOf(line.before) === 0)) missing.push(entry);
      else charts.push(chart);
    }
    const combine = state.historyCombine && factions.length > 1;
    // Combined: every ticked faction counts, a never-rolling one as zero, so the average is over what was ticked
    const drawn = combine ? [{ series: averageSeries(allCharts) }] : charts;
    const shown = trimToRolledYears(years, drawn);
    const subjectText = byVariant ? `${subjects[0].label}, each variant` : subjects.map((subject) => subject.label).join(' vs ');
    const trimNote = shown.length < years.length ? ` · ${shown[0]}-${shown[shown.length - 1]}, the years it rolls` : '';
    const tableText = combine ? `average of ${factions.length} factions' ${typeName} tables` : `each faction's ${typeName} table`;
    // Stacking only makes sense for the variants of one chassis: they add up to the chassis total
    const style = byVariant ? state.historyStyle : 'lines';
    for (const chart of drawn) applyMeasure(chart.series, style);
    $('h-measure-box').hidden = style !== 'lines';
    $('h-heading').textContent = style === 'share'
      ? `${subjects[0].label}: each variant's share of the chassis's rolls on ${tableText}${trimNote}`
      : `${subjectText}: ${measureLabel(style)}${style === 'stacked' ? ', stacked,' : ''} on ${tableText}${trimNote}${style === 'lines' ? beforeNote() : ''}`;
    const legendSeries = lineNames.map((name, index) => ({ ...seriesStyle(index), name, area: style !== 'lines' }));
    $('h-legend').innerHTML = legendHtml(legendSeries);
    $('h-style-box').hidden = !byVariant;
    $('h-style').value = state.historyStyle;
    $('h-combine-box').hidden = factions.length < 2;
    $('h-same-scale-box').hidden = combine || charts.length < 2 || style === 'share';
    // A caption's peak is the chassis total when stacked, since that is the top edge of the pile
    const captionPeak = (series) => (style === 'lines' ? seriesMax(series) : chartPeak(series, 'stacked'));
    const peakLabel = style === 'lines' ? 'peak' : 'chassis peak';
    if (combine) {
      $('h-chart').className = 'ratx-chart';
      $('h-chart').innerHTML = `<p class="ratx-chart-caption">${esc(averageCaption(factions))}`
        + ` <span class="ratx-hint">ratings: ${esc(ratingSummary(factions))}</span></p>${chartSvg(shown, drawn[0].series, chartPeak(drawn[0].series, style), BIG_CHART, style)}`;
    } else if (charts.length === 0) {
      $('h-chart').className = 'ratx-chart';
      $('h-chart').innerHTML = '<p class="ratx-muted">None of the ticked factions rolls this in these years.</p>';
    } else if (charts.length === 1) {
      $('h-chart').className = 'ratx-chart';
      $('h-chart').innerHTML = `<p class="ratx-chart-caption">${esc(chartCaption(charts[0], shown))}</p>${chartSvg(shown, charts[0].series, chartPeak(charts[0].series, style), BIG_CHART, style)}`;
    } else {
      let sharedMax = 0;
      for (const chart of charts) sharedMax = Math.max(sharedMax, chartPeak(chart.series, style));
      $('h-chart').className = 'ratx-chart ratx-chart-grid';
      // Every ticked faction gets a panel: the ones that never roll it get a short card after the charts, so a long
      // list such as All Clans shows each faction rather than hiding most of them in one sentence
      const neverCards = missing.map((entry) => `<figure class="ratx-small-chart ratx-small-empty"><figcaption>${esc(chartCaption(entry, shown))}</figcaption>`
        + `<p>Never rolls ${esc(byVariant ? subjects[0].label : 'any of these')} in these years at this rating.</p></figure>`);
      $('h-chart').innerHTML = charts.map((chart) => `<figure class="ratx-small-chart"><figcaption>${esc(chartCaption(chart, shown))}`
        + ` <span class="ratx-hint">${peakLabel} ${pct(captionPeak(chart.series))}%</span></figcaption>`
        + `${chartSvg(shown, chart.series, state.historySameScale ? sharedMax : chartPeak(chart.series, style), SMALL_CHART, style, chartCaption(chart, shown))}</figure>`).join('')
        + neverCards.join('');
    }
    const shownAsCards = !combine && charts.length >= 2;
    if (missing.length && shownAsCards) {
      $('h-missing').hidden = false;
      $('h-missing').textContent = `${charts.length} of ${factions.length} factions roll this in these years. The other ${missing.length} have a card each after the charts; a different rating or year range may change that.`;
    } else if (missing.length) {
      const names = missing.map(({ faction }) => `${factionName(faction, years[years.length - 1])} (${faction.key})`).join(', ');
      $('h-missing').hidden = false;
      $('h-missing').textContent = combine
        ? `Never rolled in these years, so they count as zero in the average: ${names}.`
        : `Never rolled in these years, so not charted: ${names}.`;
    }
  }

  /** "Average of 32 factions (AML, BAN, CBS, CB, CCC +27 more)": a long list is cut, so the caption stays one line. */
  function averageCaption(factions) {
    const codes = factions.map(({ faction }) => faction.key);
    const listed = codes.length > 6 ? `${codes.slice(0, 5).join(', ')} +${codes.length - 5} more` : codes.join(', ');
    return `Average of ${codes.length} factions (${listed})`;
  }

  /** The ratings in use, counted: "Second Line x26, C x5, Solahma x1". */
  function ratingSummary(factions) {
    const counts = new Map();
    for (const { rating } of factions) {
      const text = rating.join(' + ');
      counts.set(text, (counts.get(text) || 0) + 1);
    }
    return [...counts.entries()].sort((first, second) => second[1] - first[1])
      .map(([rating, count]) => (factions.length === 1 ? rating : `${rating} x${count}`)).join(', ');
  }

  /**
   * One line per series, each the mean across the factions' charts. A year counts only the factions that exist then,
   * so a Clan founded in 3060 does not drag down the years before it.
   */
  function averageSeries(charts) {
    const mean = (lists) => {
      if (lists.some((list) => !list)) return null;
      return lists[0].map((first, yearIndex) => {
        let total = 0;
        let count = 0;
        for (const list of lists) if (list[yearIndex] !== null) { total += list[yearIndex]; count++; }
        return count ? total / count : null;
      });
    };
    return charts[0].series.map((line, index) => ({
      ...line,
      points: mean(charts.map((chart) => chart.series[index].points)),
      before: mean(charts.map((chart) => chart.series[index].before)),
    }));
  }

  /**
   * Cuts the years down to the span where any chart has a line above zero, with a small margin, and trims every
   * series to match. Returns the years kept. A chassis that first appears in 3050 then fills the chart width.
   */
  function trimToRolledYears(years, charts) {
    let first = years.length;
    let last = -1;
    for (const chart of charts) {
      for (const line of chart.series) {
        for (const list of [line.points, line.before || []]) {
          list.forEach((value, index) => { if (value) { first = Math.min(first, index); last = Math.max(last, index); } });
        }
      }
    }
    if (last < 0) return years;
    const margin = Math.max(2, Math.round((last - first) * 0.03));
    first = Math.max(0, first - margin);
    last = Math.min(years.length - 1, last + margin);
    for (const chart of charts) {
      for (const line of chart.series) {
        line.points = line.points.slice(first, last + 1);
        if (line.before) line.before = line.before.slice(first, last + 1);
      }
    }
    return years.slice(first, last + 1);
  }

  /**
   * Turns each line's chance per roll into what the Show selector asks for: the chance of at least one in a lance
   * (4 rolls) or a company (12), which is 1 - (1 - p)^n. The per-roll values stay on the line for the hover readout.
   * A stacked chart always shows chance per roll: chances of "at least one" do not add up, so they cannot be stacked.
   */
  function applyMeasure(series, style) {
    const rolls = style === 'lines' ? MEASURES[state.historyMeasure].rolls : 1;
    const convert = (list) => (list ? list.map((value) => (value === null ? null : 100 * (1 - (1 - value / 100) ** rolls))) : null);
    for (const line of series) {
      line.perRoll = line.points;
      if (rolls === 1) continue;
      line.points = convert(line.points);
      line.before = convert(line.before);
    }
  }

  /** The heading's words for what the lines measure. */
  const measureLabel = (style) => (style === 'lines' ? MEASURES[state.historyMeasure].label : 'chance per roll');

  const chartCaption = (chart, years) => `${factionName(chart.faction, years[years.length - 1])} (${chart.faction.key}) · ${ratingText(chart.rating)}`
    + (GENERAL_FACTIONS.has(chart.faction.key) ? ' · general fallback table' : '');
  const beforeNote = () => (hasChanges() ? ' (thin faint lines: before your changes)' : '');

  function seriesMax(series) {
    let maxValue = 0;
    for (const line of series) maxValue = Math.max(maxValue, peakOf(line.points), peakOf(line.before));
    return maxValue;
  }

  function lineSwatch(style) {
    if (style.area) {
      return `<svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" fill="${style.color}" fill-opacity="${style.fillOpacity}"/></svg>`;
    }
    return `<svg width="28" height="10" aria-hidden="true"><line x1="1" x2="27" y1="5" y2="5" stroke="${style.color}" stroke-width="3"${style.dash ? ` stroke-dasharray="${style.dash}"` : ''}/></svg>`;
  }

  function legendHtml(series) {
    return series.map((line, index) => `<span class="ratx-legend-item" data-series="${index}" tabindex="0">${lineSwatch(line)}${esc(line.name)}</span>`).join('');
  }

  /** Dims every line but one, in every chart, while its legend entry or the line itself is pointed at. */
  function highlightSeries(index) {
    const view = $('view-history');
    for (const element of view.querySelectorAll('#h-chart [data-series], #h-legend [data-series]')) {
      element.classList.toggle('is-dim', index !== null && element.dataset.series !== index);
    }
  }

  /**
   * Stacks the series bottom to top, series 0 at the bottom. Each layer is the band between the running total below
   * it and above it. With share, every year is scaled to 100%, so a band's height is that series' share of the total;
   * a year where nothing rolls is a gap. Years where the faction does not exist are gaps in every layer.
   */
  function stackedLayers(series, share) {
    const yearCount = series.length ? series[0].points.length : 0;
    const totals = [];
    for (let yearIndex = 0; yearIndex < yearCount; yearIndex++) {
      let total = 0;
      let exists = false;
      for (const line of series) {
        if (line.points[yearIndex] !== null) { total += line.points[yearIndex]; exists = true; }
      }
      totals.push(exists && !(share && total === 0) ? total : null);
    }
    const running = totals.map((total) => (total === null ? null : 0));
    return series.map((line) => {
      const lower = running.slice();
      for (let yearIndex = 0; yearIndex < yearCount; yearIndex++) {
        if (running[yearIndex] === null) continue;
        const value = line.points[yearIndex] || 0;
        running[yearIndex] += share ? (100 * value) / totals[yearIndex] : value;
      }
      return { lower, upper: running.slice() };
    });
  }

  /** The top of the y axis a chart needs: the tallest line, or for a stacked chart the tallest total. */
  function chartPeak(series, style) {
    if (style === 'share') return 100;
    if (style !== 'stacked' || series.length === 0) return seriesMax(series);
    return peakOf(stackedLayers(series, false)[series.length - 1].upper);
  }

  // ---- Hover readout: point at a chart for every line's value in that year, sorted, with a crosshair
  const chartRegistry = []; // index = an svg's data-chart; { years, series, style, layout, title }, refilled each draw
  const chartReadout = document.createElement('div');
  chartReadout.className = 'ratx-chart-readout';
  chartReadout.setAttribute('role', 'tooltip');
  chartReadout.hidden = true;
  document.body.appendChild(chartReadout);

  function hideChartReadout() {
    chartReadout.hidden = true;
    for (const crosshair of document.querySelectorAll('#h-chart .ratx-crosshair')) crosshair.setAttribute('visibility', 'hidden');
  }

  /** One readout row's words for a line in a year, by chart style and Show setting. */
  function readoutValues(line, yearIndex, style, total) {
    const perRoll = (line.perRoll || line.points)[yearIndex];
    const oneIn = perRoll > 0 ? `1 in ${Math.round(100 / perRoll)} rolls` : 'never rolled';
    if (style === 'share') {
      const share = total > 0 ? (100 * perRoll) / total : 0;
      return { sortValue: share, main: `${pct(share)}% of the chassis`, detail: `${pct(perRoll)}% per roll` };
    }
    if (style === 'stacked' || state.historyMeasure === 'roll') return { sortValue: perRoll, main: `${pct(perRoll)}%`, detail: oneIn };
    const shown = line.points[yearIndex];
    return { sortValue: shown, main: `${pct(shown)}%`, detail: `${pct(perRoll)}% per roll, ${oneIn}` };
  }

  function showChartReadout(svg, clientX, clientY) {
    const chart = chartRegistry[Number(svg.dataset.chart)];
    if (!chart) return;
    const { years, series, style, layout, title } = chart;
    const box = svg.getBoundingClientRect();
    const viewX = ((clientX - box.left) / box.width) * layout.width;
    const fraction = (viewX - layout.left) / (layout.right - layout.left);
    if (fraction < -0.02 || fraction > 1.02 || years.length === 0) { hideChartReadout(); return; }
    const yearIndex = Math.min(years.length - 1, Math.max(0, Math.round(fraction * (years.length - 1))));
    const crosshairX = layout.left + (yearIndex / Math.max(1, years.length - 1)) * (layout.right - layout.left);
    const crosshair = svg.querySelector('.ratx-crosshair');
    crosshair.setAttribute('x1', crosshairX);
    crosshair.setAttribute('x2', crosshairX);
    crosshair.setAttribute('visibility', 'visible');

    let total = 0;
    const rows = [];
    for (const line of series) {
      const perRoll = (line.perRoll || line.points)[yearIndex];
      if (perRoll === null || perRoll === undefined) continue;
      total += perRoll;
      rows.push(line);
    }
    const valued = rows.map((line) => ({ line, ...readoutValues(line, yearIndex, style, total) })).sort((first, second) => second.sortValue - first.sortValue);
    // Many lines: list the ones that roll, and count the rest
    const rolling = valued.filter((row) => row.sortValue > 0);
    const zeroCount = valued.length - rolling.length;
    const listed = valued.length > 10 ? rolling : valued;
    const rowHtml = listed.map((row) => `<tr><td>${lineSwatch(row.line)}</td><td>${esc(row.line.name)}</td>`
      + `<td class="ratx-num">${esc(row.main)}</td><td class="ratx-muted">${esc(row.detail)}</td></tr>`).join('');
    const totalRow = style === 'stacked' ? `<tr class="ratx-readout-total"><td></td><td>All variants</td><td class="ratx-num">${pct(total)}%</td><td class="ratx-muted">${total > 0 ? `1 in ${Math.round(100 / total)} rolls` : ''}</td></tr>` : '';
    const zeroRow = valued.length > 10 && zeroCount ? `<tr><td></td><td class="ratx-muted" colspan="3">and ${zeroCount} more at 0%</td></tr>` : '';
    chartReadout.innerHTML = `<div class="ratx-readout-year">${years[yearIndex]}${title ? ` · ${esc(title)}` : ''}</div>`
      + `<table>${totalRow}${rowHtml || '<tr><td class="ratx-muted">No faction exists this year.</td></tr>'}${zeroRow}</table>`;
    chartReadout.hidden = false;
    // Beside the pointer, flipped to the other side near the window's edge
    const tipBox = chartReadout.getBoundingClientRect();
    const leftSide = clientX + 16 + tipBox.width > window.innerWidth ? clientX - 16 - tipBox.width : clientX + 16;
    const topSide = Math.min(Math.max(8, clientY - tipBox.height / 2), window.innerHeight - tipBox.height - 8);
    chartReadout.style.left = `${Math.max(8, leftSide)}px`;
    chartReadout.style.top = `${topSide}px`;
  }

  function chartSvg(years, series, peak, layout, style = 'lines', title = '') {
    const { width, height, left, right, top, bottom, font, ticks } = layout;
    const chartId = chartRegistry.push({ years, series, style, layout, title }) - 1;
    const crosshairLine = `<line class="ratx-crosshair" x1="${left}" x2="${left}" y1="${top}" y2="${bottom}" visibility="hidden" pointer-events="none"/>`;
    const isStacked = style === 'stacked' || style === 'share';
    let maxValue = peak > 0 ? peak * 1.1 : 1;
    if (style === 'share') maxValue = 100;
    const x = (year) => left + ((year - years[0]) / Math.max(1, years[years.length - 1] - years[0])) * (right - left);
    const y = (value) => bottom - (value / maxValue) * (bottom - top);
    const parts = [];
    for (let i = 0; i <= 5; i++) {
      const value = (maxValue / 5) * i;
      parts.push(`<line x1="${left}" x2="${right}" y1="${y(value)}" y2="${y(value)}" stroke="#333"/><text x="${left - 8}" y="${y(value) + font / 3}" text-anchor="end" font-size="${font}" fill="#888">${pct(value)}%</text>`);
    }
    for (const era of eras()) {
      if (era >= years[0] && era <= years[years.length - 1]) {
        parts.push(`<line x1="${x(era)}" x2="${x(era)}" y1="${top}" y2="${bottom}" stroke="#262626"/>`);
      }
    }
    const tickEvery = Math.max(1, Math.ceil(years.length / ticks));
    years.forEach((year, index) => {
      const isLast = index === years.length - 1;
      // The last label sits flush right so it is not clipped; skip the tick before it when the two would touch
      const crowdsLast = !isLast && index % tickEvery === 0 && (years.length - 1 - index) < tickEvery / 2;
      if ((index % tickEvery === 0 || isLast) && !crowdsLast) {
        parts.push(`<text x="${x(year)}" y="${bottom + font * 2}" text-anchor="${isLast ? 'end' : 'middle'}" font-size="${font}" fill="#888">${year}</text>`);
      }
    });
    const path = (points) => {
      let d = '';
      let penDown = false;
      points.forEach((value, index) => {
        if (value === null) { penDown = false; return; }
        d += `${penDown ? 'L' : 'M'}${x(years[index]).toFixed(1)} ${y(value).toFixed(1)} `;
        penDown = true;
      });
      return d;
    };
    if (isStacked) {
      // One closed shape per run of years that exist: along the band's top left to right, back along its bottom
      const area = (lower, upper) => {
        let pathData = '';
        let start = -1;
        const close = (end) => {
          if (start < 0) return;
          for (let i = start; i <= end; i++) pathData += `${i === start ? 'M' : 'L'}${x(years[i]).toFixed(1)} ${y(upper[i]).toFixed(1)} `;
          for (let i = end; i >= start; i--) pathData += `L${x(years[i]).toFixed(1)} ${y(lower[i]).toFixed(1)} `;
          pathData += 'Z ';
          start = -1;
        };
        upper.forEach((value, index) => {
          if (value === null) close(index - 1);
          else if (start < 0) start = index;
        });
        close(upper.length - 1);
        return pathData;
      };
      const layers = stackedLayers(series, style === 'share');
      layers.forEach((layer, index) => {
        const line = series[index];
        const title = `<title>${esc(line.name)}, peak ${pct(peakOf(line.points))}% per roll</title>`;
        parts.push(`<g data-series="${index}"><path d="${area(layer.lower, layer.upper)}" fill="${line.color}" fill-opacity="${line.fillOpacity}"`
          + ` stroke="#1e1e1e" stroke-width="0.6" stroke-linejoin="round">${title}</path></g>`);
      });
      const unit = style === 'share' ? 'share of the chassis by year' : 'chance per roll by year, stacked';
      return `<svg viewBox="0 0 ${width} ${height}" role="img" data-chart="${chartId}" aria-label="Stacked area chart of each variant's ${unit}. Faint vertical lines mark era files.">${parts.join('')}${crosshairLine}</svg>`;
    }
    // Draw the first series last, so the commonest line sits on top
    for (let index = series.length - 1; index >= 0; index--) {
      const line = series[index];
      const dash = line.dash ? ` stroke-dasharray="${line.dash}"` : '';
      const title = `<title>${esc(line.name)}, peak ${pct(peakOf(line.points))}%</title>`;
      parts.push(`<g data-series="${index}">`);
      if (line.before) parts.push(`<path d="${path(line.before)}" fill="none" stroke="${line.color}" stroke-width="1.25" opacity="0.45"${dash}/>`);
      parts.push(`<path d="${path(line.points)}" fill="none" stroke="transparent" stroke-width="10" pointer-events="stroke">${title}</path>`);
      parts.push(`<path d="${path(line.points)}" fill="none" stroke="${line.color}" stroke-width="${line.width || 2.5}" stroke-linejoin="round"${dash} pointer-events="none"/>`);
      parts.push('</g>');
    }
    const summary = series.map((line) => `${line.shortName || line.name} peaks at ${pct(peakOf(line.points))}%`).join(', ');
    return `<svg viewBox="0 0 ${width} ${height}" role="img" data-chart="${chartId}" aria-label="Line chart of the ${esc(measureLabel(style))} by year. ${esc(summary)}. Faint vertical lines mark era files.">${parts.join('')}${crosshairLine}</svg>`;
  }

  // ---------------------------------------------------------------- shared: measures and why a unit is missing
  /** The tip for an "At least one per ..." heading. */
  function measureTip() {
    const rolls = MEASURES[state.tableMeasure].rolls;
    return `The chance of at least one in ${rolls} rolls on this table, as when a whole ${state.tableMeasure} is rolled: 1 minus (1 minus the chance per roll) to the power ${rolls}. 2% per roll is about 8% for a lance and 22% for a company.`;
  }

  /** True when any RAT Generator option is set away from its default, so it may be what keeps a unit off a table. */
  function ratGenOptionsInUse() {
    return state.weights.length > 0 || state.roles.length > 0 || state.network !== 0 || state.motives !== null;
  }

  /**
   * Why one model never comes up on a faction's table: a short reason, grouped by kind so a long list can be summed
   * up. Checked in the order MegaMek would stop: wrong table, faction gone, not built yet, excluded, no code, a
   * RAT Generator option, and last a code that still gives nothing at this rating.
   *
   * @param ratings the ratings asked for, on the faction's own scale
   * @return {@code { kind, text }}
   */
  function whyNotRolled(modelIndex, factionKey, ratings, year, unitType) {
    const model = work.models[modelIndex];
    const faction = factionByKey.get(factionKey);
    const ownType = model.unitType === 18 ? 9 : model.unitType;
    if (ownType !== unitType) {
      return { kind: 'type', text: `it is a ${inputs.unitTypes[model.unitType]}, and this is the ${inputs.unitTypes[unitType]} table. Change the unit type to see it.` };
    }
    if (!isActive(faction, year)) return { kind: 'inactive', text: `${faction.key} does not exist in ${year}.` };
    if (model.introYear > year) return { kind: 'intro', text: `it enters service in ${model.introYear}.` };
    if (model.excludedFactions.includes(factionKey)) return { kind: 'excluded', text: `its unit data rules out ${factionKey}.` };
    const era = floorEra(year);
    const chassisRecord = work.chassisByKey.get(model.chassisKey);
    const chassisCode = work.explain('chassis', era, chassisRecord.index, factionKey, year);
    const borrowed = (found) => (found.faction !== factionKey ? `, borrowed from ${found.faction}` : '');
    if (!chassisCode) {
      return { kind: 'no-chassis', text: `the ${era} era file has no ${chassisRecord.name} code for ${factionKey} or any faction it borrows from.` };
    }
    if (parseFloat(chassisCode.code) === 0) {
      return { kind: 'zero', text: `its ${chassisRecord.name} code is 0 (${chassisCode.faction}=0${borrowed(chassisCode)}) in the ${era} era file.` };
    }
    const chassisRatings = ratingsInCode(chassisCode.code);
    if (chassisRatings && !ratings.some((rating) => chassisRatings.includes(rating))) {
      return { kind: 'rating', text: `its ${chassisRecord.name} code (${chassisCode.faction}=${chassisCode.code}${borrowed(chassisCode)}) only covers ${listRatings(chassisRatings)}, not ${ratings.join(' or ')}.` };
    }
    const modelCode = work.explain('model', era, modelIndex, factionKey, year);
    if (!modelCode) {
      return { kind: 'no-model', text: `${factionKey} has a ${chassisRecord.name} code (${chassisCode.faction}=${chassisCode.code}${borrowed(chassisCode)}), but no code for this model in the ${era} era file.` };
    }
    if (parseFloat(modelCode.code) === 0) {
      return { kind: 'zero', text: `its model code is 0 (${modelCode.faction}=0${borrowed(modelCode)}) in the ${era} era file.` };
    }
    const modelRatings = ratingsInCode(modelCode.code);
    if (modelRatings && !ratings.some((rating) => modelRatings.includes(rating))) {
      return { kind: 'rating', text: `its model code (${modelCode.faction}=${modelCode.code}${borrowed(modelCode)}) only covers ${listRatings(modelRatings)}, not ${ratings.join(' or ')}.` };
    }
    if (ratGenOptionsInUse()) {
      if (state.weights.length && !state.weights.includes(model.weightClass)) {
        return { kind: 'options', text: `its weight class, ${WEIGHT_CLASS[model.weightClass]}, is not ticked in RAT Generator options.` };
      }
      const open = { ...tableParams(factionKey, ratings[0], year, unitType), weightClasses: [], movementModes: [], networkMask: 0, roles: [] };
      if ((chances(work.findTable(open)).units.get(modelIndex) || 0) > 0) {
        return { kind: 'options', text: 'the RAT Generator options (mission roles, C3 network or motive) filter it out. Clear them to see it.' };
      }
    }
    return { kind: 'rating', text: `it has codes (chassis ${chassisCode.faction}=${chassisCode.code}, model ${modelCode.faction}=${modelCode.code}), but they give nothing at ${ratings.length > 1 ? 'ratings' : 'rating'} ${ratings.join(', ')}.` };
  }

  /**
   * The ratings a per-rating code gives anything at, such as ["B"] for "!B:1" or ["A", "B"] for "!A:6!B:4!C:0";
   * {@code null} for a plain code, which covers every rating.
   */
  function ratingsInCode(code) {
    if (!String(code).startsWith('!')) return null;
    const covered = [];
    for (const part of String(code).split('!')) {
      const [level, value] = part.split(':');
      if (level && parseFloat(value) > 0) covered.push(level);
    }
    return covered;
  }

  const listRatings = (list) => (list.length === 0 ? 'no rating' : `rating${list.length === 1 ? '' : 's'} ${list.join(', ')}`);

  /** Under the Roll table: when the Find unit box names units that are not on the table, say why for each. */
  function renderTableWhy(query, rows, faction) {
    const box = $('t-why');
    box.hidden = true;
    if (!query || !isActive(faction, state.year)) return;
    const onTable = new Set();
    for (const row of rows) if (row.kind === 'unit' && row.blend > 0) onTable.add(row.id);
    const missing = [];
    work.models.forEach((model, index) => {
      if (!onTable.has(index) && model.key.toLowerCase().includes(query)) missing.push(index);
    });
    if (missing.length === 0) return;
    const shownLimit = 8;
    const ratings = state.ratings;
    const lines = missing.slice(0, shownLimit).map((index) => {
      const reason = whyNotRolled(index, faction.key, ratings, state.year, state.unitType);
      return `<li><strong>${esc(work.models[index].key)}</strong>: ${esc(reason.text)}</li>`;
    });
    const more = missing.length > shownLimit ? `<p class="ratx-hint">And ${missing.length - shownLimit} more. Type more of the name to narrow it down.</p>` : '';
    box.innerHTML = `<p class="ratx-why-head">Not on ${esc(faction.key)}'s table in ${state.year}:</p><ul>${lines.join('')}</ul>${more}`;
    box.hidden = false;
  }

  // ---------------------------------------------------------------- view: compare factions, one unit
  /** The factions the unit ranking covers: every faction active in the year, one group, or the codes typed in the box. */
  function compareScopeFactions() {
    if (state.compareScope === 'listed') {
      return parseFactionList($('c-factions').value || 'FS, LA, DC, CC, FWL', Infinity).map((key) => factionByKey.get(key)).filter(Boolean);
    }
    const factions = [];
    for (const faction of inputs.factions) {
      if (isCommand(faction) || GENERAL_FACTIONS.has(faction.key) || !isActive(faction, state.year)) continue;
      if (state.compareScope !== 'all' && historyGroup(faction) !== state.compareScope) continue;
      factions.push(faction);
    }
    return factions;
  }

  /** The rating Compare factions uses for a faction: its lowest, middle or highest. */
  function compareRating(faction) {
    const list = ratingsFor(faction);
    const choice = $('c-rating').value;
    return choice === 'top' ? list[list.length - 1] : (choice === 'bottom' ? list[0] : middleRating(faction));
  }

  /** "Who fields it": every faction in scope ranked by its chance of rolling the unit, and why the rest never do. */
  function renderCompareUnit(subject) {
    const unitType = subject.unitType === 18 ? 9 : subject.unitType;
    const rolls = MEASURES[state.tableMeasure].rolls;
    const factions = compareScopeFactions();
    const rolled = [];
    const never = [];
    for (const faction of factions) {
      const rating = compareRating(faction);
      let perRoll = 0;
      if (isActive(faction, state.year)) {
        const units = chances(work.findTable(tableParams(faction.key, rating, state.year, unitType))).units;
        for (const modelIndex of subject.models) perRoll += units.get(modelIndex) || 0;
      }
      if (perRoll > 0) rolled.push({ faction, rating, perRoll });
      else never.push({ faction, rating });
    }
    rolled.sort((first, second) => second.perRoll - first.perRoll);
    const label = subject.chassis ? `${subject.label} (all variants)` : subject.label;
    $('ratx-title').textContent = `${state.year} · who fields the ${label}`;
    $('c-unit-heading').textContent = `${label} in ${state.year} · ${MEASURES[state.tableMeasure].label}`;
    $('c-unit-count').textContent = `${rolled.length} of ${factions.length} factions roll it`;
    const top = rolled.length ? atLeastOne(rolled[0].perRoll, rolls) : 1;
    $('c-unit-head').innerHTML = `<tr><th scope="col">#</th><th scope="col">Faction</th><th scope="col">Group</th><th scope="col">Rating</th>`
      + `<th scope="col">${tipLabel(MEASURE_HEADINGS[state.tableMeasure], state.tableMeasure === 'roll' ? 'The chance that one roll on the faction’s table gives this unit, at the rating shown.' : measureTip())}</th>`
      + `<th scope="col">${tipLabel('1 in', 'On average, how many rolls it takes to get this unit once (100 divided by its chance per roll).')}</th><th scope="col"></th></tr>`;
    $('c-unit-body').innerHTML = rolled.map((entry, rank) => {
      const value = atLeastOne(entry.perRoll, rolls);
      return `<tr><td class="ratx-num ratx-muted">${rank + 1}</td>`
        + `<td>${esc(factionName(entry.faction, state.year))} <span class="ratx-muted">(${esc(entry.faction.key)})</span></td>`
        + `<td class="ratx-muted">${esc(historyGroup(entry.faction))}</td><td class="ratx-muted">${esc(entry.rating)}</td>`
        + `<td><div class="ratx-bar"><div class="ratx-bar-track"><div class="ratx-bar-fill" style="width:${(100 * value / top).toFixed(1)}%"></div></div><span class="ratx-num">${pct(value)}%</span></div></td>`
        + `<td class="ratx-num ratx-muted">${Math.round(100 / entry.perRoll)}</td>`
        + `<td class="ratx-row-actions"><button type="button" class="ratx-button-quiet" data-c-table="${esc(entry.faction.key)}" title="Open this faction's Roll table for ${state.year}, found on this unit">Table</button>`
        + `<button type="button" class="ratx-button-quiet" data-c-years="${esc(entry.faction.key)}" title="Open Unit across years with this unit and this faction">Years</button></td></tr>`;
    }).join('') || `<tr><td colspan="7" class="ratx-muted">No faction here rolls it in ${state.year}.</td></tr>`;
    renderCompareWhy(subject, never, unitType);
  }

  /** Under the ranking: the factions that never roll the unit, grouped by why. */
  function renderCompareWhy(subject, never, unitType) {
    const box = $('c-unit-why');
    box.hidden = never.length === 0;
    if (never.length === 0) return;
    const headings = {
      intro: 'Not in service yet', 'no-chassis': 'No code for this chassis', 'no-model': subject.chassis ? 'A chassis code, but none for its models in service' : 'A chassis code, but none for this model',
      zero: 'Code set to 0', excluded: 'Ruled out by the unit data', options: 'Filtered out by RAT Generator options',
      rating: 'Not at this rating', inactive: 'Not in existence', type: 'Another unit type',
    };
    const groups = new Map();
    for (const entry of never) {
      // A chassis counts as one: the first of its models in service whose reason is not "no model code" speaks for it,
      // since a chassis code with no model code on any variant is its own case
      const inService = subject.models.filter((index) => work.models[index].introYear <= state.year);
      let reason = null;
      for (const modelIndex of (inService.length ? inService : subject.models.slice(0, 1))) {
        reason = whyNotRolled(modelIndex, entry.faction.key, [entry.rating], state.year, unitType);
        if (reason.kind !== 'no-model') break;
      }
      const kind = reason.kind;
      if (!groups.has(kind)) groups.set(kind, { sample: reason.text, factions: [] });
      groups.get(kind).factions.push(entry.faction);
    }
    const items = [...groups.entries()].sort((first, second) => second[1].factions.length - first[1].factions.length).map(([kind, group]) => {
      const codes = group.factions.map((faction) => `<abbr title="${esc(factionName(faction, state.year))}">${esc(faction.key)}</abbr>`).join(', ');
      const example = group.factions.length === 1 ? ` <span class="ratx-hint">${esc(group.sample)}</span>` : '';
      return `<li><strong>${esc(headings[kind] || kind)}</strong> <span class="ratx-hint">${group.factions.length}</span>: ${codes}${example}</li>`;
    });
    box.innerHTML = `<p class="ratx-why-head">Never roll it in ${state.year} (${never.length} factions):</p><ul>${items.join('')}</ul>`
      + '<p class="ratx-hint">Open a faction’s Roll table and type the unit in Find unit for the full reason.</p>';
  }

  // ---------------------------------------------------------------- view: compare factions
  function renderCompare() {
    // A unit in the Unit box turns the page into "who fields it"; blank keeps the most common units across factions
    const subject = state.compareUnit ? historySubject(state.compareUnit) : null;
    $('c-unit').value = state.compareUnit;
    $('c-scope').value = state.compareScope;
    $('c-measure').value = state.tableMeasure;
    $('c-scope-box').hidden = !subject;
    $('c-group-box').hidden = Boolean(subject);
    $('c-factions-box').hidden = Boolean(subject) && state.compareScope !== 'listed';
    $('c-unit-panel').hidden = !subject;
    $('c-top-panel').hidden = Boolean(subject);
    if (subject) {
      setNote('');
      renderCompareUnit(subject);
      return;
    }
    $('c-unit-why').hidden = true;
    setNote(state.compareUnit ? `No unit or chassis called "${state.compareUnit}". Pick one from the list.` : '');
    const rolls = MEASURES[state.tableMeasure].rolls;
    const keys = parseFactionList($('c-factions').value || 'FS, LA, DC, CC, FWL', 8);
    const groupBy = $('c-group').value;
    const ratingChoice = $('c-rating').value;
    const columns = keys.map((key) => {
      const faction = factionByKey.get(key);
      const list = ratingsFor(faction);
      const rating = ratingChoice === 'top' ? list[list.length - 1] : (ratingChoice === 'bottom' ? list[0] : middleRating(faction));
      const table = work.findTable(tableParams(key, rating, state.year));
      return { faction, rating, result: chances(table), hasTable: table.units.length > 0 };
    });
    setNote('');
    $('ratx-title').textContent = `${state.year} · ${inputs.unitTypes[state.unitType]} by faction`;
    const groups = new Map();
    columns.forEach((column, index) => {
      for (const [unit, chance] of column.result.units) {
        const label = groupBy === 'chassis' ? work.models[unit].chassis : work.models[unit].key;
        if (!groups.has(label)) groups.set(label, new Array(columns.length).fill(0));
        groups.get(label)[index] += chance;
      }
    });
    const ranked = [...groups.entries()].map(([label, values]) => ({ label, values, mean: values.reduce((a, b) => a + b, 0) / values.length }))
      .sort((a, b) => b.mean - a.mean).slice(0, 20);
    const maxValue = atLeastOne(ranked.reduce((max, row) => Math.max(max, ...row.values), 0), rolls) || 1;
    $('c-max').textContent = `${pct(maxValue)}%`;
    $('c-heading').textContent = `${ranked.length} most common ${groupBy === 'chassis' ? 'chassis' : 'models'} across ${columns.length} factions${state.tableMeasure === 'roll' ? '' : ` · ${MEASURES[state.tableMeasure].label}`}`;
    $('c-head').innerHTML = `<tr><th scope="col">${groupBy === 'chassis' ? 'Chassis' : 'Model'}</th>${columns.map((column) =>
      `<th scope="col" style="text-align:center"><abbr title="${esc(factionName(column.faction, state.year))}, rating ${esc(column.rating)}" style="text-decoration:none">${esc(column.faction.key)}</abbr></th>`).join('')}</tr>`;
    $('c-body').innerHTML = ranked.map((row) => `<tr><th scope="row">${esc(row.label)}</th>${row.values.map((value, index) => {
      if (!columns[index].hasTable) return '<td class="ratx-muted">n/a</td>';
      const shown = atLeastOne(value, rolls);
      const color = heatColor(shown / maxValue);
      return `<td class="ratx-num" style="background:${color.background};color:${color.text}">${pct(shown)}%</td>`;
    }).join('')}</tr>`).join('') || '<tr><td class="ratx-muted">No tables for these factions.</td></tr>';
  }

  function heatColor(fraction) {
    const stops = [[38, 38, 38], [104, 84, 15], [234, 174, 63]]; // dark to BT yellow
    const t = Math.min(Math.max(fraction, 0), 1);
    const segment = t < 0.5 ? 0 : 1;
    const local = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    const rgb = stops[segment].map((channel, i) => Math.round(channel + (stops[segment + 1][i] - channel) * local));
    const linear = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const luminance = 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
    return { background: `rgb(${rgb.join(',')})`, text: luminance < 0.183 ? '#ffffff' : '#000000' };
  }

  // ---------------------------------------------------------------- render loop
  function render() {
    const token = ++renderToken;
    try {
      syncGamePreview();
      showFieldsForView();
      $('f-year').value = state.year;
      $('f-year-range').value = state.year;
      refreshFactionList();
      $('f-show-commands').checked = state.showCommands;
      refreshRatings();
      refreshUnitTypes();
      refreshRatGenOptions();
      refreshLineage();
      refreshEditsBanner();
      renderExportPanel();
      if (token !== renderToken) return;
      writeHash();
      if (state.view === 'table') renderTable();
      if (state.view === 'history') renderHistory();
      if (state.view === 'compare') renderCompare();
      if (state.view === 'custom') renderCustom();
      refreshCustomNote();
      $('ratx-status').textContent = '';
    } catch (error) {
      $('ratx-status').textContent = `Something went wrong: ${error.message}`;
      throw error;
    }
  }

  let queryTimer = null;
  function wireEvents() {
    for (const tab of document.querySelectorAll('.ratx-tab')) tab.addEventListener('click', () => { state.view = tab.dataset.view; render(); });
    const setYear = (value) => { state.year = clampYear(Number(value) || state.year); render(); };
    $('f-year').addEventListener('change', (event) => setYear(event.target.value));
    $('f-year-range').addEventListener('change', (event) => setYear(event.target.value));
    $('f-year-range').addEventListener('input', (event) => { $('f-year').value = event.target.value; });
    wireFactionPicker();
    $('f-type').addEventListener('change', (event) => { state.unitType = Number(event.target.value); resetRatGenOptions(); state.editing = null; render(); });
    $('f-ratings').addEventListener('click', (event) => {
      const button = event.target.closest('[data-rating]');
      if (!button) return;
      const faction = factionByKey.get(state.faction);
      const available = ratingsFor(faction);
      const rating = button.dataset.rating;
      if (rating === '*all*') {
        // All is a toggle: a second click puts back the ratings picked before it
        const allPicked = state.ratings.length === available.length;
        if (!allPicked) {
          ratingsBeforeAll = state.ratings.slice();
          state.ratings = available.slice();
        } else {
          const previous = ratingsBeforeAll.filter((r) => available.includes(r));
          state.ratings = (previous.length && previous.length < available.length) ? previous : [middleRating(faction)];
        }
      }
      else if (state.view !== 'table' && state.view !== 'history') state.ratings = [rating];
      else if (state.ratings.includes(rating)) { if (state.ratings.length > 1) state.ratings = state.ratings.filter((r) => r !== rating); }
      else state.ratings = available.filter((r) => r === rating || state.ratings.includes(r));
      render();
    });
    $('f-query').addEventListener('input', (event) => { clearTimeout(queryTimer); queryTimer = setTimeout(() => { state.query = event.target.value; render(); }, 150); });

    // RAT Generator options
    $('f-weights').addEventListener('change', (event) => {
      const value = Number(event.target.dataset.weight);
      state.weights = event.target.checked ? [...state.weights, value].sort((a, b) => a - b) : state.weights.filter((w) => w !== value);
      render();
    });
    $('f-motives').addEventListener('change', (event) => {
      const current = motivesInUse();
      const mode = event.target.dataset.motive;
      const order = options().motives.map((m) => m.mode);
      state.motives = (event.target.checked ? [...current, mode] : current.filter((m) => m !== mode)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
      render();
    });
    $('f-network').addEventListener('change', (event) => { state.network = Number(event.target.dataset.network); render(); });
    $('f-roles').addEventListener('change', (event) => {
      const role = event.target.dataset.role;
      state.roles = event.target.checked ? [...state.roles, role] : state.roles.filter((r) => r !== role);
      render();
    });
    $('f-strictness').addEventListener('change', (event) => { state.strictness = Number(event.target.value); render(); });
    $('f-ratgen-reset').addEventListener('click', () => { resetRatGenOptions(); render(); });
    $('f-show-commands').addEventListener('change', (event) => {
      state.showCommands = event.target.checked;
      writeHash();
      if (picker.open) openFactionPicker('');
      if (state.view === 'history') renderHistoryPicker();
    });
    $('f-lineage').addEventListener('click', (event) => {
      const link = event.target.closest('[data-lineage-goto]');
      if (!link) return;
      event.preventDefault();
      state.faction = link.dataset.lineageGoto;
      render();
    });

    $('t-show-all').addEventListener('change', (event) => { state.showAll = event.target.checked; render(); });
    $('t-body').addEventListener('click', (event) => {
      const link = event.target.closest('[data-goto]');
      if (link) {
        event.preventDefault();
        state.faction = link.dataset.goto;
        state.year = clampYear(state.year - 5);
        render();
        return;
      }
      // Years: chart this unit over time, starting from the faction being looked at
      const yearsButton = event.target.closest('[data-years]');
      if (yearsButton) {
        state.historySubjects = [work.models[Number(yearsButton.dataset.years)].key];
        if (!state.historyFactions.includes(state.faction)) state.historyFactions.unshift(state.faction);
        state.view = 'history';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const editButton = event.target.closest('[data-edit]');
      if (editButton) {
        state.editing = Number(editButton.dataset.edit);
        state.extraRows = { model: [], chassis: [] };
        render();
        $('t-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
        showTestNoticeOnce();
      }
    });

    // Editor
    $('test-notice').addEventListener('close', () => focusEditorAfterNotice());
    $('e-close').addEventListener('click', () => { state.editing = null; render(); });
    const commitCell = (input) => {
      const { level, era, index, faction } = input.dataset;
      const current = work.getCodes(level, Number(era), Number(index)).find((entry) => entry.faction === faction);
      if ((current ? current.code : '') === input.value.trim()) return;
      try {
        applyEdit(level, Number(era), Number(index), faction, input.value);
        setNote('');
        render();
      } catch (error) {
        setNote(error.message);
        input.focus();
      }
    };
    for (const grid of [$('e-model-grid'), $('e-chassis-grid')]) {
      grid.addEventListener('change', (event) => { if (event.target.matches('input')) commitCell(event.target); });
      grid.addEventListener('keydown', (event) => { if (event.key === 'Enter' && event.target.matches('input')) { event.preventDefault(); commitCell(event.target); } });
      grid.addEventListener('contextmenu', (event) => { if (event.target.matches('input') && !event.target.readOnly) { event.preventDefault(); openCodeEditor(event.target); } });
      grid.addEventListener('mouseover', (event) => { if (event.target.matches('input')) showCodeTip(event.target); });
      grid.addEventListener('mouseout', (event) => { if (event.target.matches('input') && document.activeElement !== event.target) hideCodeTip(); });
      grid.addEventListener('focusin', (event) => { if (event.target.matches('input')) showCodeTip(event.target); });
      grid.addEventListener('focusout', () => hideCodeTip());
      grid.addEventListener('input', (event) => { if (event.target.matches('input')) showCodeTip(event.target); });
    }
    window.addEventListener('scroll', () => hideCodeTip(), { passive: true });
    for (const button of document.querySelectorAll('[data-add]')) {
      button.addEventListener('click', () => {
        const level = button.dataset.add;
        const input = $(`e-${level}-add`);
        const key = parseFactionInput(input.value) || (input.value.trim() === 'General' ? 'General' : null);
        if (!key) { setNote(`No faction "${input.value}".`); return; }
        state.extraRows[level].push(key);
        input.value = '';
        render();
      });
    }

    // Edits banner
    $('ratx-edits-show').addEventListener('click', () => {
      const list = $('ratx-edits-list');
      list.hidden = !list.hidden;
      $('ratx-edits-show').textContent = list.hidden ? 'Show changes' : 'Hide changes';
    });
    $('ratx-edits-copy').addEventListener('click', async () => {
      const text = [...edits.values()].map(editLabel).join('\n');
      try { await navigator.clipboard.writeText(text); $('ratx-status').textContent = 'Copied the list of changes.'; }
      catch { $('ratx-status').textContent = text; }
    });
    $('ratx-export-show').addEventListener('click', () => {
      const panel = $('ratx-export');
      panel.hidden = !panel.hidden;
      $('ratx-export-show').setAttribute('aria-expanded', String(!panel.hidden));
      $('ratx-export-show').textContent = panel.hidden ? 'Export to unit files' : 'Hide export';
      renderExportPanel();
    });
    $('ratx-export').addEventListener('click', async (event) => {
      const button = event.target.closest('[data-copy-export]');
      if (!button) return;
      const text = $(`ratx-export-${button.dataset.copyExport}`).textContent;
      try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; }
      catch { $('ratx-status').textContent = 'Could not reach the clipboard. Select the text and copy it by hand.'; }
    });
    $('ratx-game-preview').addEventListener('change', (event) => { state.gamePreview = event.target.checked; render(); });

    // Custom factions
    const showCustomFactionMessage = (lines, isProblem) => {
      $('cf-problems').hidden = lines.length === 0;
      $('cf-problems').classList.toggle('is-ok', !isProblem);
      $('cf-problems').innerHTML = lines.map((line) => `<span>${esc(line)}</span>`).join('');
    };
    const useCustomFaction = (definition, fromFile) => {
      const problems = addCustomFaction(definition, fromFile);
      if (problems.length) { showCustomFactionMessage(problems, true); return; }
      state.faction = definition.key;
      showCustomFactionMessage([`${definition.name} (${definition.key}) is in use in this tab. Pick a unit and give it codes for ${definition.key} in the test weights editor.`], false);
      renderCustomFactions();
      render();
    };
    $('cf-open').addEventListener('click', () => openCustomTab('cf-panel'));
    for (const button of document.querySelectorAll('[data-cf-open]')) button.addEventListener('click', () => openCustomTab('cf-panel'));
    // Custom data tab
    const showCustomUnitMessage = (lines, isProblem) => {
      $('cu-problems').hidden = lines.length === 0;
      $('cu-problems').classList.toggle('is-ok', !isProblem);
      $('cu-problems').innerHTML = lines.map((line) => `<span>${esc(line)}</span>`).join('');
    };
    /** Redraws after the browser has moved focus, then puts focus back on the same box of the rows table. */
    const redrawKeepingFocus = () => setTimeout(() => {
      const focused = document.activeElement;
      const spot = focused && focused.dataset ? { row: focused.dataset.row, field: focused.dataset.field, id: focused.id } : null;
      render();
      if (!spot) return;
      const again = spot.row !== undefined
        ? $('cu-editor').querySelector(`[data-row="${spot.row}"][data-field="${spot.field}"]`)
        : (spot.id ? $(spot.id) : null);
      if (again) again.focus({ preventScroll: true });
    }, 0);
    const readUnitFileText = (text) => {
      const unit = parseUnitFile(text);
      fillCustomUnitForm(unit);
      const found = [];
      if (unit.rows.length) found.push(`${unit.rows.length} availability row${unit.rows.length === 1 ? '' : 's'}`);
      if (unit.roles.length) found.push('mission roles');
      showCustomUnitMessage(unit.chassis
        ? [`Read ${`${unit.chassis} ${unit.model}`.trim()}${found.length ? `, with its ${found.join(' and ')}` : ''}. Check the boxes, then add it.`]
        : ['Could not find a chassis name in that file. Fill in the boxes by hand.'], !unit.chassis);
    };
    $('cu-file').addEventListener('change', async (event) => {
      const file = event.target.files[0];
      event.target.value = '';
      if (!file) return;
      const text = await file.text();
      readUnitFileText(text);
    });
    $('cu-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const problems = addCustomUnit();
      if (problems.length) { showCustomUnitMessage(problems, true); return; }
      $('cu-form').reset();
      showCustomUnitMessage(['Added. Give it a row for each faction that fields it.'], false);
      render();
      $('cu-editor').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('cu-clear').addEventListener('click', () => {
      $('cu-form').reset();
      parsedUnitExtras = { rows: [], roles: [], movementMode: null };
      showCustomUnitMessage([], false);
      // Also drop the rows added to the unit open below: a canon unit goes back to its canon rows, your own unit to none
      const entry = customUnitSelected === null ? null : unitFiles.get(customUnitSelected);
      if (entry) {
        entry.rows = entry.custom ? [] : canonRowsFor(entry.modelIndex);
        render();
      }
    });
    const addCanonFromBox = () => {
      const problems = addCanonUnit($('cu-canon').value.trim(), Number($('cu-canon-type').value));
      if (problems.length) { setNote(problems[0]); return; }
      $('cu-canon').value = '';
      render();
      $('cu-editor').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('cu-canon-add').addEventListener('click', addCanonFromBox);
    $('cu-canon-type').addEventListener('change', () => { $('cu-canon').value = ''; fillCanonUnits(); });
    $('cu-canon').addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); addCanonFromBox(); } });
    $('cu-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-cu-select], [data-cu-remove]');
      if (!button) return;
      if (button.dataset.cuSelect) customUnitSelected = Number(button.dataset.cuSelect);
      else removeUnitFile(Number(button.dataset.cuRemove));
      render();
    });
    $('cu-editor').addEventListener('change', (event) => {
      const entry = unitFiles.get(customUnitSelected);
      const input = event.target;
      if (!entry) return;
      if (input.id === 'cu-roles') {
        entry.roles = input.value.split(',').map((role) => role.trim().toLowerCase().replace(/\s+/g, '_')).filter(Boolean);
        engineUpdateModel(work, entry.modelIndex, { roles: entry.roles.slice() });
        engineUpdateModel(base, entry.modelIndex, { roles: entry.roles.slice() });
        redrawKeepingFocus();
        return;
      }
      const row = entry.rows[Number(input.dataset.row)];
      if (!row) return;
      const typed = input.value.trim();
      if (input.dataset.field === 'faction') row.faction = typed === 'General' ? 'General' : (parseFactionInput(typed) || typed);
      else if (input.dataset.field === 'code') row.code = typed;
      else row[input.dataset.field] = Number(typed) || 0;
      // Once changed it is the player's row: it goes in the file and replaces canon
      delete row.canon;
      redrawKeepingFocus();
    });
    $('cu-editor').addEventListener('click', (event) => {
      const entry = unitFiles.get(customUnitSelected);
      if (!entry) return;
      const model = work.models[entry.modelIndex];
      if (event.target.closest('#cu-row-add')) {
        entry.rows.push({ faction: '', from: 0, to: 0, code: '6' });
        render();
        const newest = $('cu-editor').querySelector(`[data-row="${entry.rows.length - 1}"][data-field="faction"]`);
        if (newest) newest.focus();
        return;
      }
      const removeButton = event.target.closest('[data-row-remove]');
      if (removeButton) { entry.rows.splice(Number(removeButton.dataset.rowRemove), 1); render(); return; }
      const gotoButton = event.target.closest('[data-cu-goto]');
      if (!gotoButton) return;
      // Look at this unit on another tab, for the factions its rows name
      const rowFactions = [];
      for (const row of entry.rows) {
        if (!unitFileRowProblem(row) && row.faction !== 'General' && !rowFactions.includes(row.faction)) rowFactions.push(row.faction);
      }
      state.unitType = model.unitType === 18 ? 9 : model.unitType;
      if (gotoButton.dataset.cuGoto === 'table') {
        if (rowFactions.length) state.faction = rowFactions[0];
        state.query = model.model || model.chassis;
        state.showAll = true;
        state.view = 'table';
      } else {
        state.historySubjects = [model.key];
        if (rowFactions.length) state.historyFactions = rowFactions;
        state.view = 'history';
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('cu-files').addEventListener('click', async (event) => {
      const copy = async (button, text) => {
        try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; }
        catch { $('ratx-status').textContent = 'Could not reach the clipboard. Select the text and copy it by hand.'; }
      };
      const copyButton = event.target.closest('[data-cu-copy]');
      if (copyButton) { await copy(copyButton, $(`cu-text-${copyButton.dataset.cuCopy}`).textContent); return; }
      if (event.target.closest('#cu-era-copy')) { await copy(event.target.closest('#cu-era-copy'), $('cu-era-text').textContent); return; }
      const factionButton = event.target.closest('[data-cf-download]');
      if (factionButton) {
        const entry = customFactions.get(factionButton.dataset.cfDownload);
        if (entry.fromFile) downloadText(entry.fromFile.fileName, entry.fromFile.text);
        else downloadText(`${factionButton.dataset.cfDownload}.yml`, factionYaml(entry.definition));
      }
    });
    $('ratx-custom-note').addEventListener('click', (event) => { if (event.target.closest('[data-goto-custom]')) openCustomTab('cu-panel'); });
    $('e-links').addEventListener('click', (event) => {
      const button = event.target.closest('[data-unit-file-for]');
      if (!button) return;
      const modelIndex = Number(button.dataset.unitFileFor);
      // A unit of the player's own is already in the list; a canon one starts a list with its canon rows
      if (work.models[modelIndex].custom) customUnitSelected = modelIndex;
      else addCanonUnit(work.models[modelIndex].key);
      openCustomTab('cu-panel');
    });

    $('cf-file').addEventListener('change', async (event) => {
      const file = event.target.files[0];
      event.target.value = ''; // so loading the same file again still fires
      if (!file) return;
      const text = await file.text();
      const definition = parseFactionYaml(text);
      fillCustomFactionForm(definition);
      useCustomFaction(definition, { fileName: file.name, text });
    });
    $('cf-form').addEventListener('submit', (event) => {
      event.preventDefault();
      useCustomFaction(readCustomFactionForm(), null);
    });
    $('cf-download').addEventListener('click', () => {
      const definition = readCustomFactionForm();
      const problems = customFactionProblems(definition);
      if (problems.length) { showCustomFactionMessage(problems, true); return; }
      downloadText(`${definition.key}.yml`, factionYaml(definition));
      showCustomFactionMessage([`Saved ${definition.key}.yml. Put it in data/universe/factions in your user files directory.`], false);
    });
    $('cf-clear').addEventListener('click', () => { $('cf-form').reset(); showCustomFactionMessage([], false); });
    $('cf-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-cf-edit], [data-cf-download], [data-cf-remove]');
      if (!button) return;
      const key = button.dataset.cfEdit || button.dataset.cfDownload || button.dataset.cfRemove;
      const entry = customFactions.get(key);
      if (button.dataset.cfEdit) {
        fillCustomFactionForm(entry.definition);
        if (entry.fromFile) showCustomFactionMessage(['Saving from the form makes a new file with only these fields. Your own file keeps its other lines (leaders, colours, camos).'], false);
      } else if (button.dataset.cfDownload) {
        // A loaded file goes back exactly as it came in; a typed one is written from the form
        if (entry.fromFile) downloadText(entry.fromFile.fileName, entry.fromFile.text);
        else downloadText(`${key}.yml`, factionYaml(entry.definition));
      } else {
        removeCustomFaction(key);
        showCustomFactionMessage([`Removed ${key} and its test edits from this tab.`], false);
        renderCustomFactions();
        render();
      }
    });
    $('ratx-edits-reset').addEventListener('click', () => { previewApplied.clear(); unitFileApplied.clear(); edits.clear(); work.resetEdits(); render(); });
    $('ratx-edits-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-undo]');
      if (!button) return;
      suspendLayers();
      const edit = edits.get(button.dataset.undo);
      work.setCode(edit.level, edit.era, edit.index, edit.faction, edit.before || null);
      edits.delete(button.dataset.undo);
      render();
    });

    $('h-go').addEventListener('click', render);
    $('h-add').addEventListener('click', addHistorySubject);
    $('h-unit').addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); addHistorySubject(); } });
    // Picking a name from the list adds it straight away; typed text waits for Add or Enter
    $('h-unit').addEventListener('input', (event) => { if (event.inputType !== 'insertText' && historySubject(event.target.value.trim())) addHistorySubject(); });
    $('h-subjects').addEventListener('click', (event) => {
      const button = event.target.closest('[data-remove-subject]');
      if (!button) return;
      state.historySubjects.splice(Number(button.dataset.removeSubject), 1);
      render();
    });
    for (const id of ['h-from', 'h-to']) $(id).addEventListener('change', render);
    $('h-same-scale').addEventListener('change', (event) => { state.historySameScale = event.target.checked; render(); });
    $('h-combine').addEventListener('change', (event) => { state.historyCombine = event.target.checked; render(); });
    $('h-style').addEventListener('change', (event) => { state.historyStyle = event.target.value; render(); });
    $('h-measure').addEventListener('change', (event) => { state.historyMeasure = event.target.value; render(); });
    $('h-faction-filter').addEventListener('input', renderHistoryPicker);
    $('h-clear').addEventListener('click', () => { state.historyFactions = []; render(); });
    $('h-all').addEventListener('click', () => { state.historyFactions = coveredFactionKeys(null); render(); });
    // Opening a group is kept in state, since every redraw rebuilds the list; the tick-all box in a header does not toggle it
    $('h-faction-groups').addEventListener('click', (event) => {
      // "only": this group and nothing else, so All Clans is the Clans alone rather than the Clans plus earlier picks
      const onlyButton = event.target.closest('[data-group-only]');
      if (onlyButton) {
        event.preventDefault();
        state.historyFactions = coveredFactionKeys(onlyButton.dataset.groupOnly);
        render();
        return;
      }
      const summary = event.target.closest('summary');
      if (!summary || event.target.closest('label')) return;
      event.preventDefault();
      const group = summary.parentElement.dataset.groupBox;
      if (state.historyOpenGroups.has(group)) state.historyOpenGroups.delete(group); else state.historyOpenGroups.add(group);
      summary.parentElement.open = state.historyOpenGroups.has(group);
    });
    $('h-faction-groups').addEventListener('change', (event) => {
      const box = event.target;
      if (box.dataset.group) {
        // Still on the starter picks: ticking a whole group means "show me this group", so the starters go.
        // After the person has changed the picks themselves, a group box adds to them.
        const onStarters = state.historyFactions.length === STARTER_FACTIONS.length
          && STARTER_FACTIONS.every((key) => state.historyFactions.includes(key));
        if (box.checked && onStarters) state.historyFactions = [];
        setGroupTicked(box.dataset.group, box.checked);
      } else if (box.dataset.faction) {
        const key = box.dataset.faction;
        state.historyFactions = state.historyFactions.filter((picked) => picked !== key);
        if (box.checked) state.historyFactions.push(key);
      }
      render();
    });
    const legendOrLine = (event) => event.target.closest('#h-legend [data-series], #h-chart [data-series]');
    $('view-history').addEventListener('mouseover', (event) => { const item = legendOrLine(event); highlightSeries(item ? item.dataset.series : null); });
    $('view-history').addEventListener('focusin', (event) => { const item = legendOrLine(event); highlightSeries(item ? item.dataset.series : null); });
    $('view-history').addEventListener('mouseleave', () => highlightSeries(null));
    $('h-chart').addEventListener('mousemove', (event) => {
      const svg = event.target.closest('svg[data-chart]');
      if (svg) showChartReadout(svg, event.clientX, event.clientY); else hideChartReadout();
    });
    $('h-chart').addEventListener('mouseleave', hideChartReadout);
    window.addEventListener('scroll', hideChartReadout, { passive: true });
    $('view-history').addEventListener('focusout', () => highlightSeries(null));
    for (const id of ['c-factions', 'c-group', 'c-rating']) $(id).addEventListener('change', render);
    $('c-unit').addEventListener('change', (event) => {
      state.compareUnit = event.target.value.trim();
      // The unit decides the table type, so the Unit type box follows it
      const subject = historySubject(state.compareUnit);
      const unitType = subject ? (subject.unitType === 18 ? 9 : subject.unitType) : state.unitType;
      if (unitType !== state.unitType) { state.unitType = unitType; resetRatGenOptions(); }
      render();
    });
    $('c-scope').addEventListener('change', (event) => { state.compareScope = event.target.value; render(); });
    for (const id of ['c-measure', 't-measure']) $(id).addEventListener('change', (event) => { state.tableMeasure = event.target.value; render(); });
    $('c-unit-body').addEventListener('click', (event) => {
      const tableButton = event.target.closest('[data-c-table]');
      const yearsButton = event.target.closest('[data-c-years]');
      if (!tableButton && !yearsButton) return;
      const subject = historySubject(state.compareUnit);
      if (!subject) return;
      const factionKey = (tableButton || yearsButton).dataset[tableButton ? 'cTable' : 'cYears'];
      if (tableButton) {
        // The faction's table, found on this unit, at the rating Compare used
        state.faction = factionKey;
        state.unitType = subject.unitType === 18 ? 9 : subject.unitType;
        state.ratings = [compareRating(factionByKey.get(factionKey))];
        state.query = subject.chassis ? subject.label : work.models[subject.models[0]].key;
        $('f-query').value = state.query;
        state.view = 'table';
      } else {
        state.historySubjects = [state.compareUnit];
        if (!state.historyFactions.includes(factionKey)) state.historyFactions.unshift(factionKey);
        state.view = 'history';
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('hashchange', () => { readHash(); state.year = clampYear(state.year); render(); });
  }

  async function start() {
    inputs = await loadInputs();
    base = RatGen.create(inputs);
    work = RatGen.create(inputs);
    inputs.factions.forEach((faction) => factionByKey.set(faction.key, faction));
    work.models.forEach((model) => unitIndexByName.set(model.key, model.index));

    readHash();
    state.year = clampYear(state.year);
    if (!factionByKey.has(state.faction)) state.faction = 'FS';
    $('f-year').min = $('f-year-range').min = firstYear();
    $('f-year').max = $('f-year-range').max = lastYear();
    $('f-year-range').value = state.year;
    $('h-from').value ||= Math.max(firstYear(), 2750);
    $('h-to').value ||= lastYear();
    $('c-factions').value ||= 'FS, LA, DC, CC, FWL';
    buildChassisLabels();
    // Chassis first, so typing "Timber Wolf" shows the all-variants line above the single models
    refreshUnitDatalist();
    $('cu-type').innerHTML = inputs.unitTypes.map((name, index) => `<option value="${index}">${esc(name)}</option>`).join('');
    fillCanonTypes();
    $('cu-weight').innerHTML = WEIGHT_CLASS.slice(0, 6).map((name, index) => `<option value="${index}"${index === 2 ? ' selected' : ''}>${esc(name)}</option>`).join('');
    const buildFacts = [['Data built', inputs.generatedAt.slice(0, 10)],
      ['MegaMek', `${inputs.megamekVersion}${inputs.buildId ? ` (${inputs.buildId})` : ''}`],
      ['Years', `${firstYear()}–${lastYear()}`]];
    $('ratx-build').innerHTML = buildFacts.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');
    $('ratx-filters').hidden = false;
    attachFieldTips();
    // The Factions section (universe.js) offers a jump to a faction's Roll table only when the unit data has it
    window.ratxUnitFactionKeys = new Set(factionByKey.keys());
    window.dispatchEvent(new Event('ratx-units-ready'));
    wireEvents();
    render();
    if (state.editing !== null) $('t-editor').scrollIntoView({ block: 'start' });
  }

  start().catch((error) => { $('ratx-status').textContent = `Could not load the RAT data: ${error.message}`; });
})();
