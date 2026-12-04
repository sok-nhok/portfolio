// Skill city: skills as pins on a real vector map (MapLibre GL + OpenFreeMap, no API key).
// Loaded on demand by main.js when the map section comes near the viewport.
import * as ml from './vendor/maplibre/maplibre-gl.mjs';

const STYLES = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};
// Each district is a real Phnom Penh neighbourhood (sangkat), as a block aligned with the street grid.
// rect: [west, south, east, north]. All of them are on land, away from the Bassac river.
const GROUPS = {
  front: { name: 'Front end', where: 'Front-end Old Town', area: 'Boeung Keng Kang 1', c: '--orange', rect: [104.9233, 11.5418, 104.9279, 11.5521] },
  back: { name: 'Back end', where: 'Back-end Harbor', area: 'Tonle Bassac', c: '--blue', rect: [104.9287, 11.5458, 104.9332, 11.5521] },
  data: { name: 'Data & maps', where: 'Data Park', area: 'Boeung Keng Kang 3', c: '--green', rect: [104.9182, 11.5414, 104.9223, 11.5456] },
  flow: { name: 'Quality & docs', where: 'Quality Hills', area: 'Boeung Keng Kang 2', c: '--violet', rect: [104.9182, 11.5476, 104.9223, 11.5521] },
};
// District outlines, traced along the real streets around each district's pins (whole city blocks from
// OpenStreetMap, © OpenStreetMap contributors). If pins move to another area, trace these again.
const OUTLINES = {
  front: [[104.92244,11.54419],[104.92111,11.55287],[104.92348,11.55321],[104.92338,11.55386],[104.92638,11.55429],[104.92647,11.55365],[104.92974,11.55412],[104.92964,11.55306],[104.92879,11.55308],[104.92812,11.54587],[104.92902,11.54585],[104.92902,11.54569],[104.92936,11.54569],[104.92936,11.54511],[104.93012,11.54491],[104.92933,11.54427],[104.92952,11.54415],[104.92951,11.54300],[104.92911,11.54301],[104.92910,11.54265],[104.92917,11.54212],[104.92865,11.54198],[104.92782,11.54189],[104.92791,11.54119],[104.92829,11.54125],[104.92833,11.54094],[104.92825,11.54070],[104.92825,11.54045],[104.92799,11.54041],[104.92792,11.54082],[104.92691,11.54078],[104.92663,11.54089],[104.92664,11.54050],[104.92561,11.54054],[104.92561,11.54153],[104.92548,11.54157],[104.92533,11.54171],[104.92503,11.54169],[104.92526,11.53907],[104.92440,11.53904],[104.92428,11.53907],[104.92394,11.54165],[104.92355,11.54163],[104.92362,11.54119],[104.92334,11.54115],[104.92340,11.54077],[104.92316,11.54074],[104.92294,11.54080],[104.92288,11.54122],[104.92304,11.54124],[104.92301,11.54139],[104.92306,11.54161],[104.92282,11.54160],[104.92252,11.54360],[104.92262,11.54367],[104.92328,11.54371],[104.92321,11.54417],[104.92309,11.54420],[104.92244,11.54419]],
  back: [[104.92812,11.54587],[104.92879,11.55308],[104.93173,11.55300],[104.93170,11.55257],[104.93221,11.55254],[104.93269,11.55434],[104.93319,11.55438],[104.93329,11.55431],[104.93348,11.55431],[104.93351,11.55322],[104.93364,11.55310],[104.93368,11.55275],[104.93400,11.55276],[104.93398,11.55600],[104.93348,11.55599],[104.93335,11.55632],[104.93487,11.55636],[104.93505,11.55623],[104.93492,11.55610],[104.93489,11.55601],[104.93498,11.55578],[104.93514,11.55579],[104.93519,11.55378],[104.93490,11.55369],[104.93504,11.55350],[104.93505,11.55335],[104.93520,11.55335],[104.93519,11.55276],[104.93528,11.55246],[104.93430,11.54936],[104.93643,11.54941],[104.93552,11.54835],[104.93494,11.54752],[104.93459,11.54694],[104.93416,11.54590],[104.93367,11.54452],[104.93225,11.54502],[104.93177,11.54549],[104.93107,11.54446],[104.93019,11.54477],[104.93000,11.54494],[104.92936,11.54511],[104.92936,11.54569],[104.92902,11.54569],[104.92902,11.54585],[104.92812,11.54587]],
  data: [[104.91616,11.54395],[104.91612,11.54549],[104.91701,11.54551],[104.91707,11.54575],[104.91738,11.54643],[104.91741,11.54669],[104.91941,11.54677],[104.91943,11.54621],[104.92126,11.54625],[104.92135,11.54564],[104.92208,11.54574],[104.92215,11.54526],[104.92227,11.54528],[104.92244,11.54419],[104.92309,11.54420],[104.92321,11.54417],[104.92328,11.54371],[104.92262,11.54367],[104.92252,11.54360],[104.92293,11.54090],[104.92281,11.54088],[104.92301,11.53961],[104.92117,11.53931],[104.92090,11.54122],[104.91987,11.54118],[104.91984,11.54175],[104.91953,11.54174],[104.91956,11.54063],[104.91740,11.54057],[104.91737,11.54168],[104.91679,11.54167],[104.91673,11.54405],[104.91648,11.54404],[104.91616,11.54395]],
  flow: [[104.91609,11.54666],[104.91604,11.54859],[104.91672,11.54861],[104.91671,11.54913],[104.91602,11.54911],[104.91601,11.54967],[104.91661,11.54968],[104.91659,11.55023],[104.91599,11.55021],[104.91596,11.55144],[104.91661,11.55146],[104.91657,11.55266],[104.91593,11.55264],[104.91591,11.55326],[104.92017,11.55342],[104.92338,11.55386],[104.92348,11.55321],[104.92111,11.55287],[104.92219,11.54576],[104.92135,11.54564],[104.92126,11.54625],[104.91943,11.54621],[104.91941,11.54677],[104.91609,11.54666]],
};
// Khmer text for the map (the page's language switch sets <html lang="km">)
const KM_GROUPS = {
  front: { name: 'ផ្នែកខាងមុខ', where: 'សង្កាត់ Front-end', area: 'បឹងកេងកង ១' },
  back: { name: 'ផ្នែកខាងក្រោយ', where: 'កំពង់ផែ Back-end', area: 'ទន្លេបាសាក់' },
  data: { name: 'ទិន្នន័យ និងផែនទី', where: 'សួនទិន្នន័យ', area: 'បឹងកេងកង ៣' },
  flow: { name: 'គុណភាព និងឯកសារ', where: 'ភ្នំគុណភាព', area: 'បឹងកេងកង ២' },
};
const KM_TEXT = {
  all: 'ជំនាញទាំងអស់', here: 'អ្នកនៅទីនេះ', daily: 'ប្រើរាល់ថ្ងៃ', ready: 'ត្រៀមរួចជាស្រេច',
  usedFor: 'ប្រើសម្រាប់',
  selfRated: 'វាយតម្លៃខ្លួនឯង', dailyNote: 'ប្រើស្ទើររាល់ថ្ងៃ', readyNote: 'បានប្រើក្នុងគម្រោងពិត',
};
const EN_TEXT = {
  all: 'All skills', here: 'You are here', daily: 'Daily driver', ready: 'Ready to ship',
  usedFor: 'Used for',
  selfRated: 'self-rated', dailyNote: 'Used almost every day', readyNote: 'Used in real projects',
};
const isKm = () => document.documentElement.lang === 'km';
const G = (g, k) => (isKm() ? KM_GROUPS[g][k] : GROUPS[g][k]);
const TX = (k) => (isKm() ? KM_TEXT : EN_TEXT)[k];
// Side-panel details for each skill (key = the pin's data-name). level is a self-rating out of 5: edit freely.
const SKILLS = {
  Vue: { level: 4.8, url: 'https://vuejs.org', about: 'My home framework: single-file components, the Composition API and Vite.', uses: ['Admin dashboards', 'Government web apps', 'Reusable components'] },
  JavaScript: { level: 4.7, url: 'https://developer.mozilla.org/docs/Web/JavaScript', about: 'Modern ES modules, async code and the browser APIs underneath every framework.', uses: ['Interactive UI', 'Maps and charts', 'Tooling scripts'] },
  Tailwind: { level: 4.6, url: 'https://tailwindcss.com', about: 'Utility-first CSS for building layouts quickly and keeping them consistent.', uses: ['Responsive layouts', 'Design systems', 'Dark mode'] },
  Bootstrap: { level: 4.0, url: 'https://getbootstrap.com', about: 'Grid, components and utilities for building responsive admin screens quickly.', uses: ['Admin screens', 'Responsive layouts', 'Forms'] },
  Figma: { level: 3.5, url: 'https://www.figma.com', about: 'Reading and inspecting designs to build screens that match them, and sketching simple layouts myself.', uses: ['Design handoff', 'Layout mockups', 'Spacing and colours'] },
  TypeScript: { level: 3.0, url: 'https://www.typescriptlang.org', about: 'Typed Vue components and API models, used on the CEYFA social platform.', uses: ['Typed components', 'API models', 'Safer refactors'] },
  Pinia: { level: 4.4, url: 'https://pinia.vuejs.org', about: 'State management for Vue apps, kept small and typed.', uses: ['App-wide state', 'Auth and session', 'Caching API data'] },
  'HTML & CSS': { level: 4.7, url: 'https://developer.mozilla.org/docs/Web/HTML', about: 'Semantic, accessible markup with grid, flexbox, custom properties and animation, like the ones on this page.', uses: ['Accessible pages', 'Layouts and theming', 'Animation'] },
  React: { level: 3.6, url: 'https://react.dev', about: 'Components and hooks, used for a customer project built in Next.js.', uses: ['Component UI', 'Hooks', 'Client apps'] },
  'Next.js': { level: 3.6, url: 'https://nextjs.org', about: 'Built an agriculture solar-system web app on my own in Next.js, at the customer’s request.', uses: ['Routing', 'Server rendering', 'Customer web apps'] },
  'Map performance': { level: 4.5, url: '', about: 'Loading a huge number of map markers without freezing or crashing the browser, as on the national internet connection points map.', uses: ['Large marker sets', 'Nationwide data', 'No browser freezes'] },
  'Front-end architecture': { level: 4.3, url: '', about: 'Setting up the front-end structure of whole systems: folders, state, API layers and shared components that a team can grow.', uses: ['Project structure', 'Shared components', 'State and API layers'] },
  'Laravel · PHP': { level: 4.0, url: 'https://laravel.com', about: 'PHP and Laravel for APIs and server-rendered apps: Eloquent, queues and auth. Used end to end on the Sana fuel trip order system.', uses: ['REST back ends', 'Admin systems', 'Scheduled jobs'] },
  'ASP.NET · Entity Framework': { level: 3.0, url: 'https://dotnet.microsoft.com/apps/aspnet', about: 'Back-end APIs in ASP.NET with Entity Framework, written for the CEYFA social platform.', uses: ['Web APIs', 'Data models', 'Migrations'] },
  'Node.js': { level: 3.0, url: 'https://nodejs.org', about: 'JavaScript on the server, for small services, scripts and build tooling.', uses: ['Small APIs', 'Build tools', 'Automation scripts'] },
  Python: { level: 3.0, url: 'https://www.python.org', about: 'Scripts and data work: cleaning, converting and moving data around.', uses: ['Data scripts', 'Scraping', 'Automation'] },
  'REST APIs': { level: 3.0, url: 'https://developer.mozilla.org/docs/Web/HTTP', about: 'Building REST APIs in Laravel with the Eloquent ORM, and consuming them cleanly from the front end.', uses: ['API design', 'Eloquent ORM', 'Auth tokens'] },
  'SQL & DB design': { level: 4.3, url: 'https://www.postgresql.org/docs/', about: 'SQL, relational schemas, indexes and migrations that keep data tidy as apps grow.', uses: ['Schema design', 'Queries and reports', 'Migrations'] },
  OpenStreetMap: { level: 4.2, url: 'https://www.openstreetmap.org', about: 'Open map data and vector tiles, the base of this very map.', uses: ['Vector maps', 'Geocoding', 'Custom map styles'] },
  'Google Maps': { level: 4.3, url: 'https://developers.google.com/maps', about: 'Maps JavaScript API for markers, places and directions.', uses: ['Store locators', 'Place search', 'Directions'] },
  GeoServer: { level: 3.9, url: 'https://geoserver.org', about: 'Environmental data layers served from GeoServer and drawn on OpenStreetMap.', uses: ['WMS layers', 'Map data services', 'Layer styling'] },
  'AI-assisted dev': { level: 4.3, url: '', about: 'I use AI to speed up routine work. Every change is reviewed and tested by me, and no private or customer data goes into AI tools.', uses: ['Code generation', 'Research assistant'] },
  'Testing & linting': { level: 3.0, url: '', about: 'Unit tests for core logic, plus custom lint rules that keep the code in shape. On CEYFA, the lint rules kept AI-written code following the project’s own patterns.', uses: ['Logic tests', 'Custom lint rules', 'Keeping AI code on track'] },
  'Feature reports': { level: 4.0, url: '', about: 'After a feature is done, I write a clear report of what was built, how it works and how to test it, for the team and the client.', uses: ['Feature handover', 'Test steps'] },
  Git: { level: 4.5, url: 'https://git-scm.com', about: 'Everyday version control with the team: feature branches, clean commits, merge requests and resolving conflicts.', uses: ['Feature branches', 'Merge requests', 'Code review'] },
  Mentoring: { level: 4.0, url: '', about: 'Helping developers who are new to the front end when they get stuck: pairing on the problem, explaining the why, and pointing them to the patterns the project already uses.', uses: ['Pairing on bugs', 'Explaining patterns', 'Onboarding new devs'] },
};
const EN_LABEL = ['coalesce', ['get', 'name:en'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];

export function initSkillMap({ root: map, reduce, isDark }) {
  const el = document.getElementById('smMap');
  const vp = document.getElementById('smViewport');
  const card = document.getElementById('smCard');
  const [clat, clng] = el.dataset.center.split(',').map(Number);
  const Z = Number(el.dataset.zoom) || 14;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  const HOME = [clng, clat];
  const cosLat = Math.cos((clat * Math.PI) / 180);

  // ---------- Map ----------
  const lmap = new ml.Map({
    container: el,
    style: isDark() ? STYLES.dark : STYLES.light,
    center: HOME, zoom: Z, minZoom: Z - 3, maxZoom: 19,
    cooperativeGestures: true,      // plain wheel scrolls the page; ctrl/⌘ + wheel or two fingers move the map
    attributionControl: false,
    dragRotate: false, pitchWithRotate: false, touchPitch: false,
    fadeDuration: reduce ? 0 : 200,
  });
  lmap.touchZoomRotate.disableRotation();
  lmap.keyboard.disableRotation();
  lmap.addControl(new ml.ScaleControl({ maxWidth: 110, unit: 'metric' }), 'bottom-left');

  // ---------- Skills as point features, spread evenly inside their real district ----------
  const pinEls = [...map.querySelectorAll('.sm-pins .pin')];
  const byGroup = {};
  pinEls.forEach((p) => (byGroup[p.dataset.group] ||= []).push(p));
  const spot = {};
  const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * cosLat, (a[1] - b[1]) * 110540);
  Object.entries(byGroup).forEach(([g, list]) => {
    const [w, sth, e, n] = GROUPS[g].rect;
    // keep pins off the edges; pins point down at their spot, so leave more room at the top
    // margins in metres: pins rise ~140 m above their spot at the default zoom, so the top needs the most room
    const mLat = (m) => m / 110540;
    const x0 = w + (e - w) * 0.2, x1 = e - (e - w) * 0.2, y0 = sth + mLat(45), y1 = n - mLat(150);
    // one column per ~180 m of usable width (a pin and its label need about that at the default zoom)
    const cols = Math.max(1, Math.min(list.length, 1 + Math.floor(metres([x0, y0], [x1, y0]) / 180)));
    // Lay out a grid with spare cells, skip any cell that would sit on "You are here", keep the first ones
    const homeInside = HOME[0] > w && HOME[0] < e && HOME[1] > sth && HOME[1] < n;
    const rows = Math.ceil(list.length / cols) + (homeInside ? 1 : 0);
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      cells.push([x0 + (x1 - x0) * (cols === 1 ? 0.5 : c / (cols - 1)), y1 - (y1 - y0) * (rows === 1 ? 0.5 : r / (rows - 1))]);
    }
    let free = cells.filter((cell) => metres(cell, HOME) > 140);
    if (free.length < list.length) free = cells;
    // center a short last row under the others
    const use = free.slice(0, list.length);
    const lastY = use[use.length - 1][1], last = use.filter((u) => u[1] === lastY);
    if (last.length < cols && last.length === 1 && cols > 1) last[0][0] = (x0 + x1) / 2;
    // Nudge each pin off its grid cell so the layout looks like real places, not a table.
    // The offset comes from the skill's name, so every visit shows the same layout.
    const dx = cols > 1 ? (x1 - x0) / (cols - 1) : (x1 - x0) / 2;
    const dy = rows > 1 ? (y1 - y0) / (rows - 1) : (y1 - y0) / 2;
    const rnd = (str, salt) => { let h = 2166136261 ^ salt; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000 - 0.5; };
    list.forEach((p, k) => {
      const [cx, cy] = use[k], name = p.dataset.name;
      const moved = [
        Math.min(e - (e - w) * 0.1, Math.max(w + (e - w) * 0.1, cx + rnd(name, 1) * dx * 0.9 + (k % 2 ? 0.15 : -0.15) * dx)),
        Math.min(n - mLat(130), Math.max(sth + mLat(35), cy + rnd(name, 2) * dy * 0.95)),
      ];
      spot[name] = metres(moved, HOME) > 140 ? moved : use[k];
    });
  });
  // Push apart any pins whose icon + label would overlap at the default desktop zoom.
  // Each pin is a box in metres: the icon rises ~72px above its spot, the label hangs
  // ~24px below and is as wide as its text. Boxes that overlap move apart along the
  // shorter overlap; "You are here" (dot + label to its right) stays put.
  {
    const mpp = (40075016.686 * cosLat) / (512 * 2 ** Z);   // metres per pixel at the start zoom
    const toXY = (ll) => [(ll[0] - HOME[0]) * 111320 * cosLat, (ll[1] - HOME[1]) * 110540];
    const toLL = ([x, y]) => [HOME[0] + x / (111320 * cosLat), HOME[1] + y / 110540];
    const GAP = 10;   // px of air between boxes
    const boxes = pinEls.map((p) => {
      const big = p.dataset.status === 'Daily' ? 1.2 : 1;
      const label = p.querySelector('.pin__label').textContent.length * 6.9 + 22;
      const wPx = Math.max(66 * big, label) + GAP, hPx = 72 * big + 26 + GAP;
      const [x, y] = toXY(spot[p.dataset.name]);
      return { p, x, y, hw: (wPx / 2) * mpp, hh: (hPx / 2) * mpp, up: (hPx / 2 - 26) * mpp };
    });
    const home = { x: 60 * mpp, y: 0, hw: 75 * mpp, hh: 18 * mpp, up: 0, fixed: true };
    const all = [...boxes, home];
    for (let pass = 0; pass < 300; pass++) {
      let moved = false;
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        const A = all[a], B = all[b];
        const dx = B.x - A.x, dy = (B.y + B.up) - (A.y + A.up);
        const ox = A.hw + B.hw - Math.abs(dx), oy = A.hh + B.hh - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        const share = A.fixed || B.fixed ? 1 : 0.5;
        // push sideways when that is the smaller fix (keeps rows tidy-ish), else up/down
        if (ox < oy) {
          const s = (dx || (a % 2 ? 1 : -1)) > 0 ? 1 : -1;
          if (!A.fixed) A.x -= s * ox * share;
          if (!B.fixed) B.x += s * ox * share;
        } else {
          const s = (dy || (b % 2 ? 1 : -1)) > 0 ? 1 : -1;
          if (!A.fixed) A.y -= s * oy * share;
          if (!B.fixed) B.y += s * oy * share;
        }
      }
      if (!moved) break;
    }
    boxes.forEach((bx) => { spot[bx.p.dataset.name] = toLL([bx.x, bx.y]); });
    // Grow each district so it still wraps its pins (icon above, label below)
    Object.entries(byGroup).forEach(([g, list]) => {
      const r = GROUPS[g].rect, pad = 30 * mpp;
      list.forEach((p) => {
        const bx = boxes.find((o) => o.p === p);
        const [lw, ls] = toLL([bx.x - bx.hw - pad, bx.y - 26 * mpp - pad]);
        const [le, ln] = toLL([bx.x + bx.hw + pad, bx.y + 2 * bx.up + 26 * mpp + pad]);
        r[0] = Math.min(r[0], lw); r[1] = Math.min(r[1], ls); r[2] = Math.max(r[2], le); r[3] = Math.max(r[3], ln);
      });
    });
  }
  const feats = pinEls.map((p, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'sm-marker';
    wrap.append(p);
    const ll = spot[p.dataset.name];
    const marker = new ml.Marker({ element: wrap, anchor: 'center' }).setLngLat(ll).addTo(lmap);
    return { i, ll, g: p.dataset.group, name: p.dataset.name, status: p.dataset.status, head: p.querySelector('.pin__head').innerHTML, pin: p, wrap, marker, checked: false };
  });
  map.querySelector('.sm-pins').remove();

  const layers = {};
  Object.keys(GROUPS).forEach((g) => {
    const own = feats.filter((f) => f.g === g);
    const [w, , e] = GROUPS[g].rect;
    const poly = OUTLINES[g];
    const bounds = poly.reduce((b, p) => b.extend(p), new ml.LngLatBounds(poly[0], poly[0]));
    const lab = document.createElement('div');
    lab.className = 'sm-district';
    lab.innerHTML = `<span>${G(g, 'where')}<small>${G(g, 'area')}</small></span>`;
    // The name tag sits on the outline's top edge, above the middle of the pins
    const mid = (w + e) / 2;
    const top = Math.max(...poly.slice(1).map((q, k) => {
      const o = poly[k];
      return (o[0] - mid) * (q[0] - mid) <= 0 && o[0] !== q[0] ? o[1] + (q[1] - o[1]) * (mid - o[0]) / (q[0] - o[0]) : -90;
    }));
    const label = new ml.Marker({ element: lab, anchor: 'bottom', offset: [0, -4] }).setLngLat([mid, top]).addTo(lmap);
    layers[g] = { own, poly, bounds, label, on: true };
  });

  const districtData = () => ({
    type: 'FeatureCollection',
    features: Object.entries(layers).map(([g, l]) => ({ type: 'Feature', properties: { g, color: css(GROUPS[g].c) }, geometry: { type: 'Polygon', coordinates: [l.poly] } })),
  });

  // The tint covers everything outside the chosen district: a world-sized polygon with the district cut out
  const WORLD = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  const maskData = () => ({
    type: 'FeatureCollection',
    features: districtData().features.map((f) => ({ ...f, geometry: { type: 'Polygon', coordinates: [WORLD, ...f.geometry.coordinates] } })),
  });

  // "You are here"
  const homeEl = document.createElement('div');
  homeEl.className = 'sm-home';
  homeEl.innerHTML = `<span></span><b>${TX('here')}</b>`;
  new ml.Marker({ element: homeEl, anchor: 'center' }).setLngLat(HOME).addTo(lmap);

  // ---------- Our layers on top of the basemap (re-added after a theme/style switch) ----------
  let focusGroup = 'all', routeLine = [], routeColor = '#000';
  const restyle = () => {
    if (!lmap.getLayer('sm-district-fill')) return;
    const on = Object.keys(layers).filter((g) => layers[g].on);
    const filter = ['in', ['get', 'g'], ['literal', on]];
    // District areas stay hidden on the overview; a filter outlines just that one district and tints around it
    const op = (a) => (focusGroup === 'all' ? 0 : ['case', ['==', ['get', 'g'], focusGroup], a, 0]);
    lmap.getSource('sm-districts').setData(districtData());
    lmap.getSource('sm-mask').setData(maskData());
    lmap.setFilter('sm-district-fill', filter);
    lmap.setFilter('sm-district-line', filter);
    lmap.setPaintProperty('sm-district-fill', 'fill-opacity', op(isDark() ? 0.28 : 0.22));
    lmap.setPaintProperty('sm-district-line', 'line-opacity', op(0.95));
  };
  const addOverlays = () => {
    const style = lmap.getStyle();
    // English names, so labels read the same as the rest of the site
    for (const layer of style.layers) {
      // Hide the basemap's own markers (shops, cafés, bus stops, airports, peaks, road
      // number shields) in both styles, so only the skill pins show
      if (['poi', 'aerodrome_label', 'mountain_peak'].includes(layer['source-layer']) || /shield/.test(layer.id)) { lmap.setLayoutProperty(layer.id, 'visibility', 'none'); continue; }
      if (layer.type === 'symbol' && /[{"]name/.test(JSON.stringify(layer.layout?.['text-field'] ?? ''))) {
        lmap.setLayoutProperty(layer.id, 'text-field', EN_LABEL);
      }
    }
    const beforeId = style.layers.find((l) => l.type === 'symbol')?.id;
    lmap.addSource('sm-districts', { type: 'geojson', data: districtData() });
    lmap.addSource('sm-mask', { type: 'geojson', data: maskData() });
    lmap.addLayer({ id: 'sm-district-fill', type: 'fill', source: 'sm-mask', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0, 'fill-opacity-transition': { duration: 400 } } }, beforeId);
    lmap.addLayer({ id: 'sm-district-line', type: 'line', source: 'sm-districts', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.8, 17, 4], 'line-opacity': 0, 'line-opacity-transition': { duration: 400 } } }, beforeId);
    lmap.addSource('sm-route', { type: 'geojson', data: lineData(routeLine) });
    lmap.addLayer({ id: 'sm-route-halo', type: 'line', source: 'sm-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': css('--card') || '#fff', 'line-width': 9, 'line-opacity': 0.85 } });
    lmap.addLayer({ id: 'sm-route', type: 'line', source: 'sm-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': routeColor, 'line-width': 5 } });
    restyle();
  };
  const lineData = (coords) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords.length > 1 ? coords : [] } });
  lmap.on('style.load', addOverlays);
  // Tell the page when a new (theme) style has been drawn, so the theme sweep can include the map
  lmap.on('style.load', () => lmap.once('idle', () => document.dispatchEvent(new Event('skillmap:styled'))));
  map.classList.add('has-map');
  // Hide the skeleton once the basemap has drawn (or after 8 s, so it never sticks)
  const ready = () => vp.classList.remove('is-loading');
  lmap.once('load', ready);
  setTimeout(ready, 8000);

  // Safety net: if a pin lands on water in the real basemap, walk it toward its district's middle
  const waterLayers = () => lmap.getStyle().layers.filter((l) => l['source-layer'] === 'water' && l.type === 'fill').map((l) => l.id);
  const keepOnLand = () => {
    const ids = waterLayers();
    if (!ids.length) return;
    const w = vp.clientWidth, h = vp.clientHeight;
    for (const f of feats) {
      if (f.checked) continue;
      const pt = lmap.project(f.ll);
      if (pt.x < 0 || pt.y < 0 || pt.x > w || pt.y > h) continue;   // only what is on screen can be tested
      f.checked = true;
      const [ww, ss, ee, nn] = GROUPS[f.g].rect, mid = [(ww + ee) / 2, (ss + nn) / 2];
      for (let step = 0; step < 8 && lmap.queryRenderedFeatures(lmap.project(f.ll), { layers: ids }).length; step++) {
        f.ll = [f.ll[0] + (mid[0] - f.ll[0]) * 0.3, f.ll[1] + (mid[1] - f.ll[1]) * 0.3];
        f.marker.setLngLat(f.ll);
      }
    }
  };
  lmap.on('idle', keepOnLand);
  lmap.on('style.load', () => feats.forEach((f) => { f.checked = false; }));

  // Follow the site theme
  let darkNow = isDark();
  const syncTheme = () => {
    // Phones: wait until the theme wave has finished, so the map's heavy restyle doesn't stutter it
    if (document.documentElement.classList.contains('theme-defer-map')) {
      document.addEventListener('theme:wave-done', syncTheme, { once: true });
      return;
    }
    if (isDark() === darkNow) { restyle(); return; }
    darkNow = isDark();
    lmap.setStyle(darkNow ? STYLES.dark : STYLES.light, { diff: false });
  };
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncTheme);

  // ---------- Route from "You are here" ----------
  const roads = new Map();
  const curve = (a, b) => {
    const pa = lmap.project(a), pb = lmap.project(b);
    const dx = pb.x - pa.x, dy = pb.y - pa.y, len = Math.hypot(dx, dy) || 1, bend = Math.min(120, len * 0.25);
    const mx = (pa.x + pb.x) / 2 - (dy / len) * bend, my = (pa.y + pb.y) / 2 + (dx / len) * bend;
    const out = [];
    for (let t = 0; t <= 1.001; t += 0.05) {
      const x = (1 - t) ** 2 * pa.x + 2 * (1 - t) * t * mx + t * t * pb.x;
      const y = (1 - t) ** 2 * pa.y + 2 * (1 - t) * t * my + t * t * pb.y;
      out.push(lmap.unproject([x, y]).toArray());
    }
    return out;
  };
  // Cached per pin and per spot (keepOnLand may move a pin after its route was fetched).
  // The first request to the router pays for DNS + TLS, so give it time instead of
  // giving up early; a failed request is forgotten so the next click retries.
  const roadRoute = (f) => {
    const key = `${f.i}@${f.ll}`;
    if (roads.has(key)) return roads.get(key);
    const url = `https://router.project-osrm.org/route/v1/foot/${HOME[0]},${HOME[1]};${f.ll[0]},${f.ll[1]}?overview=full&geometries=geojson`;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    const end = f.ll;
    const p = fetch(url, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => [HOME, ...j.routes[0].geometry.coordinates, end])
      .catch(() => { roads.delete(key); return null; })
      .finally(() => clearTimeout(t));
    roads.set(key, p);
    return p;
  };
  // Draw the line growing from home to the pin
  let routeAnim = 0;
  const drawRoute = (coords, color) => {
    cancelAnimationFrame(routeAnim);
    routeColor = color;
    if (lmap.getLayer('sm-route')) lmap.setPaintProperty('sm-route', 'line-color', color);
    const seg = [0];
    for (let i = 1; i < coords.length; i++) seg.push(seg[i - 1] + Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]));
    const total = seg[seg.length - 1] || 1;
    const set = (c) => { routeLine = c; const s = lmap.getSource('sm-route'); if (s) s.setData(lineData(c)); };
    if (reduce) { set(coords); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = 1 - Math.pow(1 - Math.min((now - t0) / 900, 1), 3);
      const d = k * total;
      let i = 1;
      while (i < coords.length && seg[i] < d) i++;
      const out = coords.slice(0, i);
      if (i < coords.length) {
        const r = (d - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
        out.push([coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * r, coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * r]);
      }
      set(out);
      if (k < 1) routeAnim = requestAnimationFrame(step);
    };
    routeAnim = requestAnimationFrame(step);
  };
  const clearRoute = () => { cancelAnimationFrame(routeAnim); routeLine = []; const s = lmap.getSource('sm-route'); if (s) s.setData(lineData([])); };

  // ---------- Detail side panel (left on wide screens, bottom sheet on phones) ----------
  let selected = null, routeToken = null;
  const $ =(q) => card.querySelector(q);
  const wide = () => vp.clientWidth >= 720;
  const relabel = () => card.querySelectorAll('[data-t]').forEach((n) => { n.textContent = TX(n.dataset.t); });
  const fill = (f) => {
    const d = SKILLS[f.name] || { level: 4, url: '', about: '', uses: [] };
    card.style.setProperty('--c', `var(${GROUPS[f.g].c})`);
    $('.sm-panel__icon').innerHTML = f.head;
    $('.sm-panel__name').textContent = f.name;
    $('.sm-panel__score').textContent = d.level.toFixed(1);
    const full = Math.round(d.level);
    $('.sm-panel__stars').innerHTML = [1, 2, 3, 4, 5].map((k) => `<i class="${k <= full ? 'on' : ''}">★</i>`).join('');
    $('.sm-panel__since').textContent = `· ${TX('selfRated')}`;
    $('.sm-panel__cat').textContent = G(f.g, 'name');
    $('.sm-panel__status').textContent = f.status === 'Daily' ? TX('daily') : TX('ready');
    $('.sm-panel__statusnote').textContent = f.status === 'Daily' ? TX('dailyNote') : TX('readyNote');
    const site = $('.sm-panel__site');
    site.textContent = d.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    site.href = d.url; site.parentElement.hidden = !d.url;
    $('.sm-panel__blurb').textContent = d.about;
    $('.sm-panel__tags').innerHTML = d.uses.map((u) => `<li>${u}</li>`).join('');
    relabel();
  };
  // Wait for the real road route; the drawn curve is only a fallback when the router fails
  const route = (f) => {
    clearRoute();
    const token = (routeToken = {});
    roadRoute(f).then((pts) => {
      if (selected !== f || routeToken !== token) return;
      drawRoute(pts || curve(HOME, f.ll), css(GROUPS[f.g].c));
    });
  };
  const select = (f) => {
    feats.forEach((o) => o.pin.classList.toggle('is-on', o === f));
    selected = f;
    map.classList.toggle('has-card', !!f);
    // Low-focus mode: everything but the chosen pin (and its district) fades back
    f?.wrap.parentElement?.append(f.wrap);   // draw the chosen pin above its neighbours
    const active = f ? f.g : focusGroup;
    Object.entries(layers).forEach(([g, l]) => l.label.getElement().classList.toggle('is-dim', active !== 'all' && g !== active));
    restyle();
    if (!f) { card.hidden = true; clearRoute(); return; }
    fill(f);
    card.hidden = false;
    card.querySelector('.sm-panel__scroll').scrollTop = 0;
    route(f);
    // Keep the pin in view next to the panel, like map apps do
    const off = wide() ? [card.offsetWidth / 2 + 8, 30] : [0, -card.offsetHeight / 2 + 20];
    lmap.easeTo({ center: f.ll, offset: off, duration: reduce ? 0 : 600 });
  };
  feats.forEach((f) => {
    f.pin.addEventListener('click', (e) => { e.stopPropagation(); select(selected === f ? null : f); });
    f.wrap.addEventListener('mousedown', (e) => e.stopPropagation());
    // Start fetching the route before the click lands: after a short hover (so sweeping
    // the mouse across the map doesn't flood the router), on press, or on keyboard focus
    let hover;
    f.pin.addEventListener('pointerenter', () => { hover = setTimeout(() => roadRoute(f), 120); });
    f.pin.addEventListener('pointerleave', () => clearTimeout(hover));
    f.pin.addEventListener('pointerdown', () => roadRoute(f));
    f.pin.addEventListener('focus', () => roadRoute(f));
  });
  lmap.on('click', () => select(null));
  $('.sm-panel__x').addEventListener('click', () => select(null));
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') select(null); });

  // ---------- Camera ----------
  // Fit the district outlines (not just the pins), so no district is cut at the edge
  const allBounds = () => Object.values(layers).reduce((b, l) => b.extend(l.bounds), new ml.LngLatBounds(HOME, HOME));
  // Leave room for the dataset panel (bottom right) and the zoom buttons
  const padding = () => {
    if (vp.clientWidth < 720) return { top: 70, bottom: 60, left: 20, right: 20 };
    const side = 16;   // controls and the dataset panel sit at the map's right edge
    return { top: 60, bottom: 20, left: side + 10, right: side + 270 };
  };
  const camera = (bounds) => {
    if (vp.clientWidth >= 720) return lmap.cameraForBounds(bounds, { padding: padding(), maxZoom: Z + 1.6 });
    // Narrow screens: fill the height and let people pan sideways
    const c = bounds.getCenter();
    const tall = new ml.LngLatBounds([c.lng, bounds.getSouth()], [c.lng, bounds.getNorth()]);
    const cam = lmap.cameraForBounds(tall, { padding: { top: 70, bottom: 60, left: 0, right: 0 }, maxZoom: Z + 1.6 });
    return cam && { ...cam, center: c };
  };
  // The overview sits a little closer than a strict fit; the edges fade out anyway
  const fly = (bounds, boost = 0) => { const cam = camera(bounds); if (cam) lmap.flyTo({ ...cam, zoom: cam.zoom + boost, duration: reduce ? 0 : 1100, curve: 1.3, essential: true }); };
  // Phones see a little more (about a 400 m scale) so more than one district fits on screen
  const homeZoom = () => (vp.clientWidth < 720 ? Z - 0.9 : Z);
  const showAll = () => lmap.jumpTo({ center: HOME, zoom: homeZoom() });

  // ---------- District list (bottom-right panel) ----------
  const list = document.getElementById('smLayers');
  const toggleLayer = (g, on) => {
    layers[g].on = on;
    layers[g].own.forEach((f) => { f.wrap.style.display = on ? '' : 'none'; });
    layers[g].label.getElement().style.display = on ? '' : 'none';
    const box = list.querySelector(`[data-layer="${g}"] input`);
    if (box) box.checked = on;
    if (!on && selected && selected.g === g) select(null);
    restyle();
    document.getElementById('smCount').textContent = feats.filter((f) => layers[f.g].on).length;
  };
  const row = (g, name, count, c) => {
    const li = document.createElement('li');
    li.dataset.layer = g;
    li.style.setProperty('--c', c);
    li.innerHTML = `<button type="button" class="sm-fly${g === 'all' ? ' is-on' : ''}" data-fly="${g}"><i aria-hidden="true"></i><span>${name}</span><em class="mono">${count}</em></button>`
      + (g === 'all' ? '' : `<label class="sm-vis" title="Show or hide ${name}"><input type="checkbox" checked aria-label="Show ${name} on the map" /><b aria-hidden="true"></b></label>`);
    list.append(li);
    const box = li.querySelector('input');
    if (box) box.addEventListener('change', (e) => toggleLayer(g, e.target.checked));
  };
  row('all', TX('all'), feats.length, 'var(--ink)');
  Object.entries(GROUPS).forEach(([g, d]) => row(g, G(g, 'name'), layers[g].own.length, `var(${d.c})`));
  // Language switch: relabel districts, the list, "You are here" and an open card
  document.addEventListener('lang:change', () => {
    Object.keys(GROUPS).forEach((g) => { layers[g].label.getElement().innerHTML = `<span>${G(g, 'where')}<small>${G(g, 'area')}</small></span>`; });
    list.querySelectorAll('li').forEach((li) => { const g = li.dataset.layer; li.querySelector('.sm-fly span').textContent = g === 'all' ? TX('all') : G(g, 'name'); });
    homeEl.querySelector('b').textContent = TX('here');
    if (selected) fill(selected);
    relabel();
  });
  const chips = [...map.querySelectorAll('[data-fly]')];
  const focus = (g) => {
    chips.forEach((c) => c.classList.toggle('is-on', c.dataset.fly === g));
    focusGroup = g;
    select(null);
    map.classList.toggle('is-filtered', g !== 'all');
    feats.forEach((f) => f.pin.classList.toggle('is-match', f.g === g));
    restyle();
    if (g === 'all') return lmap.flyTo({ center: HOME, zoom: homeZoom(), duration: reduce ? 0 : 1100, curve: 1.3, essential: true });
    if (!layers[g].on) toggleLayer(g, true);
    fly(layers[g].bounds);
  };
  chips.forEach((chip) => chip.addEventListener('click', () => focus(chip.dataset.fly)));

  // Full screen. iPhones can't put an element in real full screen, so there the map just covers the page.
  const fullBtn = map.querySelector('[data-zoom="full"]');
  const isFull = () => document.fullscreenElement === vp || vp.classList.contains('is-full');
  const syncFull = () => {
    const on = isFull();
    fullBtn.setAttribute('aria-pressed', on);
    fullBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    document.documentElement.classList.toggle('sm-locked', vp.classList.contains('is-full'));
    // nothing to scroll past in full screen, so the plain wheel and one finger move the map
    lmap.cooperativeGestures[on ? 'disable' : 'enable']();
  };
  const coverPage = (on) => { vp.classList.toggle('is-full', on); syncFull(); };
  const toggleFull = () => {
    if (document.fullscreenElement === vp) return document.exitFullscreen();
    if (vp.classList.contains('is-full')) return coverPage(false);
    if (!vp.requestFullscreen) return coverPage(true);
    vp.requestFullscreen().catch(() => coverPage(true));
  };
  document.addEventListener('fullscreenchange', syncFull);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && vp.classList.contains('is-full')) coverPage(false); });

  // Zoom buttons
  map.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.zoom === 'full') return toggleFull();
    b.dataset.zoom === 'in' ? lmap.zoomIn({ duration: 350 }) : lmap.zoomOut({ duration: 350 });
  }));

  // Readouts
  const cursor = document.getElementById('smCursor'), zl = document.getElementById('smZoomLvl');
  const fmt = (ll) => `${Math.abs(ll.lat).toFixed(4)}° ${ll.lat >= 0 ? 'N' : 'S'}, ${Math.abs(ll.lng).toFixed(4)}° ${ll.lng >= 0 ? 'E' : 'W'}`;
  const showZoom = () => { zl.textContent = `z${lmap.getZoom().toFixed(1)}`; };
  lmap.on('mousemove', (e) => { cursor.textContent = fmt(e.lngLat); });
  el.addEventListener('mouseleave', () => { cursor.textContent = fmt(lmap.getCenter()); });
  lmap.on('zoom', showZoom);
  // Zoomed out: hide pin name tags and shorten district labels, like map apps do, so nothing collides
  const syncFar = () => map.classList.toggle('is-far', lmap.getZoom() < Z - 0.45);
  lmap.on('zoom', syncFar);
  lmap.on('moveend', () => { if (!matchMedia('(hover: hover)').matches) cursor.textContent = fmt(lmap.getCenter()); });

  const panel = document.getElementById('smData');
  const fold = panel.querySelector('.sm-data__fold');
  const setFold = (open) => { panel.classList.toggle('is-folded', !open); fold.setAttribute('aria-expanded', open); fold.textContent = open ? '−' : '+'; };
  fold.addEventListener('click', () => setFold(panel.classList.contains('is-folded')));
  if (vp.clientWidth < 720) setFold(false);   // phones start with the panel folded, so the map has room

  showAll();
  cursor.textContent = fmt(lmap.getCenter());
  showZoom();
  syncFar();
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!selected && focusGroup === 'all') showAll(); }, 150); });

  return { map: lmap, feats };
}
