import { readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { corridor, wordSearch, words } from './drawings.mjs';
import { dome, moonPath, phaseIndex } from '../assets/sky.js';

const root = fileURLToPath(new URL('../', import.meta.url)), out = path.join(root, 'dist');
const read = async file => JSON.parse(await readFile(path.join(root, 'content', file), 'utf8'));
const site = await read('site.json');
// PREVIEW=1 links to index.html files, for hosts that do not serve folders.
const folder = process.env.PREVIEW ? 'index.html' : '';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const list = (items, cls) => `<ul class="${cls}">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
const facts = (rows, cls) => `<dl class="${cls}">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const grid = wordSearch(), hall = corridor();
const PARIS = [48.8566, 2.3522];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
await writeFile(path.join(out, 'assets/corridor.svg'), hall.closed);
await writeFile(path.join(out, 'assets/corridor-open.svg'), hall.open);

const pages = { home: '', night: 'night-protocol/' };
const route = (lang, page) => (lang === 'fr' ? 'fr/' : '') + pages[page];

function shell({ lang, page, t, title, description, nav, brand, world, body }) {
  const here = route(lang, page), up = '../'.repeat(here.split('/').length - 1) || './';
  const to = (l, p) => up + route(l, p) + folder;
  const alternate = (l, code) => `<link rel="alternate" hreflang="${code}" href="${site.url}/${route(l, page)}">`;
  const language = (l, label) => `<a href="${to(l, page)}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!doctype html>
<html lang="${lang}" data-world="${world}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#111113">
<link rel="canonical" href="${site.url}/${here}">
${alternate('en', 'en')}${alternate('fr', 'fr')}${alternate('en', 'x-default')}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.url}/${here}"><meta property="og:locale" content="${lang === 'en' ? 'en_GB' : 'fr_FR'}">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}assets/fonts/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/style.css">
<script type="module" src="${up}assets/main.js"></script>
</head>
<body class="page-${page}">
<a class="skip" href="#main">${t.skip}</a>
<header class="header">
${brand({ up, to })}
<nav aria-label="${t.menu}">${nav.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join('')}</nav>
<div class="languages" role="group" aria-label="${t.language}">${language('en', 'EN')}${language('fr', 'FR')}</div>
</header>
<main id="main">
${body({ up, to })}
</main>
<footer class="footer"><p>${esc(t.footer)}</p><a href="#main">${t.top}</a></footer>
</body>
</html>
`;
}

const lesson = (t, c) => `<div class="lesson"><div><h3>${t.labels.mine}</h3><p>${esc(c.mine)}</p></div><div><h3>${t.labels.needed}</h3>${list(c.needed, 'chips')}</div><div><h3>${t.labels.gained}</h3>${list(c.gained, 'gains')}</div></div>`;

const contactLinks = (t, up) => [[site.email && `mailto:${site.email}`, site.email], [site.linkedin, 'LinkedIn'], [site.github, 'GitHub'], [site.cv && up + site.cv, t.contact.cv]]
  .filter(([url]) => url).map(([url, label]) => `<a class="button" href="${esc(url)}">${esc(label)}</a>`).join('');

function home(lang, t) {
  const drawnOn = new Date(site.sky.drawnOn), sky = dome(...PARIS, drawnOn, t.sky.cardinals);
  const places = [['Paris', ...PARIS, 'Europe/Paris'], ['New York', 40.7128, -74.006, 'America/New_York'], ['Sydney', -33.8688, 151.2093, 'Australia/Sydney']];
  const strings = { time: t.sky.time, stars: t.sky.stars, lit: t.sky.lit, percent: t.sky.percent, moonUp: t.sky.moonUp, moonDown: t.sky.moonDown, phases: t.sky.phases, cardinals: t.sky.cardinals, here: t.sky.here, denied: t.sky.denied };
  const n = t.nightCard;
  return shell({
    lang, page: 'home', t, title: t.meta, description: t.description, world: 'home',
    nav: [['work', t.nav.work], ['skills', t.nav.skills], ['journey', t.nav.journey], ['contact', t.nav.contact]],
    brand: () => `<a class="brand" href="#main" aria-label="${t.home}">Florian Moallic</a>`,
    body: ({ up, to }) => `
<section class="hero" data-world="home">
<div class="hero-text">
<p class="who">${esc(t.hero.who)}</p>
<h1>${esc(t.hero.title)}</h1>
<p class="lead">${esc(t.hero.intro)}</p>
${facts(t.hero.facts, 'facts')}
<div class="actions"><a class="button solid" href="#contact">${t.hero.contact}</a><a class="button" href="#work">${t.hero.projects}</a></div>
</div>
<nav class="worlds" aria-label="${t.hero.worlds}">
<a class="w-ocr" href="#ocr"><svg viewBox="70 40 260 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${grid}</svg><span>${t.ocr.name}</span></a>
<a class="w-night" href="#night"><img src="${up}assets/corridor.svg" alt="" width="1600" height="900"><span>${n.name}</span></a>
<a class="w-sky" href="#sky"><svg viewBox="-150 -260 300 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky.svg}</svg><span>${t.sky.name}</span></a>
</nav>
</section>

<section class="work-intro wrap" id="work" data-world="home"><h2>${esc(t.work.title)}</h2><p class="lead">${esc(t.work.intro)}</p></section>

<section class="project ocr" id="ocr" data-world="ocr" aria-labelledby="ocr-title">
<div class="wrap split">
<div class="project-head"><p class="kind">${t.labels.team}</p><h2 id="ocr-title">${t.ocr.name}</h2><p class="lead">${esc(t.ocr.lead)}</p>
<div class="needs-js"><div class="stages" role="group" aria-label="${t.ocr.stagesLabel}">${t.ocr.stages.map((s, i) => `<button type="button" data-stage="${i}" aria-pressed="${i === 3}">${s}</button>`).join('')}</div>
<p class="hint">${t.ocr.hint}</p><div class="words" role="group" aria-label="${t.ocr.words}">${words.map(w => `<button type="button" data-find="${w}" aria-pressed="false">${w}</button>`).join('')}</div></div>
</div>
<figure><svg class="grid" data-stage="3" viewBox="-6 -6 492 492" role="img" aria-label="${esc(t.ocr.alt)}">${grid}</svg><figcaption>${t.ocr.note}</figcaption></figure>
</div>
<div class="wrap">${lesson(t, t.ocr)}</div>
</section>

<section class="project night" id="night" data-world="night" aria-labelledby="night-title">
<div class="scene" data-torch>
<div class="stage"><img src="${up}assets/corridor.svg" alt="${esc(n.alt)}" width="1600" height="900" loading="lazy"></div><div class="dark"></div>
<div class="scene-text wrap"><p class="kind">${t.labels.team}</p><h2 id="night-title">${n.name}</h2><p class="lead">${esc(n.lead)}</p><a class="button solid" href="${to(lang, 'night')}">${n.enter}</a></div>
</div>
<div class="wrap">${lesson(t, n)}</div>
</section>

<section class="project sky" id="sky" data-world="sky" aria-labelledby="sky-title">
<div class="wrap split">
<figure><svg class="dome" viewBox="-345 -345 690 690" role="img" aria-label="${esc(t.sky.alt)}" data-strings="${esc(JSON.stringify(strings))}">${sky.svg}</svg><figcaption>${t.sky.note}</figcaption></figure>
<div class="project-head"><p class="kind">${t.labels.solo}</p><h2 id="sky-title">${t.sky.name}</h2><p class="lead">${esc(t.sky.lead)}</p>
<div class="needs-js"><div class="cities" role="group" aria-label="${t.sky.cities}">${places.map(([name, lat, lon, zone], i) => `<button type="button" data-lat="${lat}" data-lon="${lon}" data-zone="${zone}" aria-pressed="${i === 0}">${name}</button>`).join('')}<button type="button" data-locate aria-pressed="false">${t.sky.locate}</button></div></div>
<div class="readout" aria-live="polite"><svg class="moon" viewBox="-32 -32 64 64" aria-hidden="true"><circle r="30"/><path d="${moonPath(sky.moon.phase, 30)}"/></svg><div><p><strong data-phase>${t.sky.phases[phaseIndex(sky.moon.phase)]}</strong>, <span data-lit>${Math.round(sky.moon.lit * 100)}${t.sky.percent} ${t.sky.lit}</span>, <span data-up>${sky.moonUp ? t.sky.moonUp : t.sky.moonDown}</span></p><p><span data-count>${sky.up}</span> ${t.sky.stars}</p><p data-when>Paris, ${t.sky.drawn}</p></div></div>
<a class="button" href="${site.sky.repository}">${t.sky.repository}</a>
</div>
</div>
<div class="wrap">${lesson(t, t.sky)}</div>
</section>

<section class="next" id="next" data-world="next" aria-labelledby="next-title">
<div class="wrap split">
<div><p class="kind status">${t.next.status}</p><h2 id="next-title">${esc(t.next.title)}</h2><p class="lead">${esc(t.next.lead)}</p><p>${esc(t.next.text)}</p>
<h3>${t.next.practiceTitle}</h3>${list(t.next.practice, 'chips')}</div>
<div class="rag" role="img" aria-label="${esc(t.next.alt)}"><div class="ask"><code>SELECT * FROM orders<br>WHERE customer_id = 42;</code><p>${esc(t.next.question)}</p></div><div class="pages">${[0, 1, 2, 3, 4].map(i => `<div${i === 3 ? ' class="hit"' : ''}><i></i><i></i><i></i><i></i><i></i>${i === 3 ? `<b>${t.next.found}</b>` : ''}</div>`).join('')}</div><div class="answer"><span>${t.next.before}</span><i></i><span>${t.next.after}</span><i></i><b>${t.next.answer}</b></div></div>
</div>
</section>

<section class="wrap skills" id="skills" data-world="home"><h2>${esc(t.skills.title)}</h2>
<table><thead><tr>${t.skills.columns.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.skills.rows.map(([name, level, used]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(level)}</td><td>${used.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join('')}</td></tr>`).join('')}</tbody></table>
<p class="aside"><strong>${t.skills.aiTitle}.</strong> ${esc(t.skills.ai)}</p>
</section>

<section class="wrap journey" id="journey" data-world="home"><h2>${t.journey.title}</h2><ul>${t.journey.items.map(([when, what, text]) => `<li><span>${when}</span><h3>${esc(what)}</h3><p>${esc(text)}</p></li>`).join('')}</ul><p class="aside">${esc(t.journey.more)}</p></section>

<section class="contact" id="contact" data-world="contact"><div class="wrap"><h2>${esc(t.contact.title)}</h2><p class="lead">${esc(t.contact.text)}</p><div class="actions">${contactLinks(t, up)}</div></div></section>`
  });
}

function night(lang, t) {
  const n = t.night, digits = [4, 0, 7, 1];
  const strings = { found: n.found, lights: n.lights, dark: n.dark };
  // Creature diagram, one unit = 10 cm, so the ranges are to scale.
  const a = 75 * Math.PI / 180, cx = (350 * Math.cos(a)).toFixed(1), cy = (350 * Math.sin(a)).toFixed(1);
  return shell({
    lang, page: 'night', t, title: n.meta, description: n.description, world: 'night',
    nav: [['built', n.nav.built], ['creature', n.nav.creature], ['play', n.nav.play]],
    brand: ({ to }) => `<a class="brand" href="${to(lang, 'home')}#night"><span aria-hidden="true">←</span> ${n.back}</a>`,
    body: ({ up, to }) => `
<section class="scene game" data-torch data-game data-world="night" data-strings="${esc(JSON.stringify(strings))}">
<div class="stage"><img src="${up}assets/corridor.svg" alt="${esc(n.sceneAlt)}" width="1600" height="900"><img class="opened" src="${up}assets/corridor-open.svg" alt="" width="1600" height="900">
${digits.map((d, i) => `<button type="button" class="paper p${i}" data-digit="${d}" aria-label="${n.paper} ${i + 1}">${d}</button>`).join('')}</div>
<div class="dark"></div><div class="stage over" aria-hidden="true"><span class="eyes"></span></div>
<div class="scene-text wrap">
<h1>Night Protocol</h1><p class="lead">${esc(n.tagline)}</p>
<div class="needs-js"><div class="hud"><div class="code" aria-hidden="true">${digits.map(() => '<span></span>').join('')}</div><p data-status aria-live="polite">${esc(n.mission)} ${esc(n.move)}</p></div>
<div class="won" hidden tabindex="-1"><p><strong>${esc(n.out)}</strong> ${esc(n.outText)}</p></div>
<div class="actions"><a class="button solid" href="#play">${n.playTitle}</a><button type="button" class="button" data-lights aria-pressed="false">${n.lights}</button><button type="button" class="button" data-again hidden>${n.again}</button></div></div>
</div>
</section>

<section class="wrap moments" data-world="night"><h2>${esc(n.gameTitle)}</h2><ol>${n.game.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>

<section class="creature" id="creature" data-world="night"><div class="wrap split">
<div><h2>${esc(n.creatureTitle)}</h2><p class="lead">${esc(n.creatureText)}</p>
<form class="needs-js sneak" data-verdicts="${esc(JSON.stringify(n.verdicts))}"><fieldset><legend>${n.gait}</legend>${n.gaits.map((g, i) => `<label><input type="radio" name="gait" value="${[16, 6, 0][i]}"${i === 1 ? ' checked' : ''}><span>${g}</span></label>`).join('')}</fieldset>
<label class="range">${n.distance} <output>12 m</output><input type="range" name="distance" min="2" max="24" value="12"></label><p class="verdict" aria-live="polite">${n.verdicts.safe}</p></form></div>
<svg class="plan" viewBox="-255 -345 615 690" role="img" aria-label="${esc(n.creatureAlt)}"><path class="cone" d="M0 0L${cx} -${cy}A350 350 0 0 1 ${cx} ${cy}Z"/><circle class="r16" r="160"/><circle class="r6" r="60"/><circle class="r4" r="40"/><g class="beast"><circle r="15"/><circle class="eye" cx="7" cy="-5" r="2.6"/><circle class="eye" cx="7" cy="5" r="2.6"/></g><text x="190" y="6">${n.sight}</text><text x="0" y="-170" text-anchor="middle">16 m</text><text x="0" y="-68" text-anchor="middle">6 m</text><g class="you" transform="translate(-120 0)"><circle r="9"/></g></svg>
</div></section>

<section class="wrap built" id="built" data-world="night"><h2>${esc(n.builtTitle)}</h2><p class="lead">${esc(n.builtIntro)}</p>
<ul class="pairs">${n.built.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ul>
<div class="figures">${n.figures.map(([a, b]) => `<p><strong>${a}</strong> ${esc(b)}</p>`).join('')}</div>
<div class="lesson two"><div><h3>${n.gainedTitle}</h3>${list(n.gained, 'gains')}</div><div><h3>${n.teamTitle}</h3><p>${esc(n.team)}</p></div></div>
</section>

<section class="play" id="play" data-world="night"><div class="wrap split">
<div><h2>${esc(n.playTitle)}</h2>${site.night.download ? `<div class="actions"><a class="button solid" href="${esc(site.night.download)}">${n.download}</a></div>` : `<p class="lead">${esc(n.playSoon)}</p><div class="actions"><a class="button solid" href="${to(lang, 'home')}#contact">${n.ask}</a></div>`}${facts(n.specs, 'facts')}</div>
<div><h3>${n.controlsTitle}</h3><dl class="keys">${n.controls.map(([k, v]) => `<div><dt>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join('')}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
</div></section>

<a class="onward" href="${to(lang, 'home')}#sky" data-world="sky"><span class="wrap">${n.nextProject} <span aria-hidden="true">→</span></span></a>`
  });
}

// French punctuation and units never start a line on their own.
const french = v => typeof v === 'string' ? v.replace(/ ([?!:;%])/g, '\u00a0$1').replace(/(\d) (h|m|mètres)\b/g, '$1\u00a0$2').replace(/(\d) à (\d)/g, '$1\u00a0à\u00a0$2') : Array.isArray(v) ? v.map(french) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, french(x)])) : v;
for (const lang of ['en', 'fr']) {
  const t = lang === 'fr' ? french(await read('fr.json')) : await read('en.json');
  for (const [page, make] of [['home', home], ['night', night]]) {
    const dir = path.join(out, route(lang, page));
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), make(lang, t));
  }
}
const urls = ['en', 'fr'].flatMap(l => Object.keys(pages).map(p => `${site.url}/${route(l, p)}`));
await writeFile(path.join(out, '.nojekyll'), '');
await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${u}</loc></url>`).join('')}</urlset>\n`);
const missing = ['email', 'linkedin', 'cv'].filter(k => !site[k]);
console.log(`Built ${urls.length} pages in dist/.${missing.length ? ` Not provided yet in content/site.json: ${missing.join(', ')}.` : ''}`);
