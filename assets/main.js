// Progressive enhancement: every text, link and drawing works without this file.
import { dome, moonPath, phaseIndex, tonight } from './sky.js';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');
const press = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed', b === active));
const onceSeen = (el, run, threshold = .35) => {
  const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { seen.disconnect(); run(); } }, { threshold });
  seen.observe(el);
};

// The header takes the colours of the section under it.
const worlds = $$('main [data-world]');
let queued = false;
const followWorld = () => {
  queued = false;
  const line = $('.header').offsetHeight + 8;
  const under = worlds.filter(w => w.getBoundingClientRect().top <= line).at(-1) || worlds[0];
  document.documentElement.dataset.world = under.dataset.world;
};
const queueWorld = () => { if (!queued) { queued = true; requestAnimationFrame(followWorld); } };
addEventListener('scroll', queueWorld, { passive: true }); addEventListener('resize', queueWorld); followWorld();

// Switching language keeps the reader in the same section.
$$('.languages a').forEach(a => a.addEventListener('click', () => {
  const here = $$('main section[id]').filter(s => s.getBoundingClientRect().top <= innerHeight * .4).at(-1);
  if (here) a.hash = here.id;
}));

// OCR: play the four steps once, then let the reader choose.
const grid = $('.grid');
if (grid) {
  const stages = $$('[data-stage]', $('.stages')), finds = $$('[data-find]');
  let timer;
  const show = i => { grid.dataset.stage = i; press(stages, stages[i]); };
  const find = button => {
    clearTimeout(timer); show(3); press(finds, button);
    if (button) grid.dataset.found = button.dataset.find; else delete grid.dataset.found;
    $$('.g-marks path', grid).forEach(p => p.classList.toggle('on', p.dataset.word === button?.dataset.find));
  };
  const play = i => { show(i); if (i < 3) timer = setTimeout(play, [1100, 1500, 1500][i], i + 1); };
  stages.forEach((b, i) => b.addEventListener('click', () => { find(null); show(i); }));
  finds.forEach(b => b.addEventListener('click', () => find(b.getAttribute('aria-pressed') === 'true' ? null : b)));
  if (!calm.matches) { grid.dataset.stage = 0; press(stages, stages[0]); onceSeen(grid, () => play(0)); }
}

// Torch: a light that follows the pointer with a little weight.
$$('[data-torch]').forEach(scene => {
  const dark = $('.dark', scene);
  let x = .56, y = .42, tx = x, ty = y, held = false, visible = false, frame = 0;
  const paint = () => { dark.style.setProperty('--x', `${(x * 100).toFixed(2)}%`); dark.style.setProperty('--y', `${(y * 100).toFixed(2)}%`); };
  const tick = time => {
    if (!held) { tx = .55 + Math.sin(time / 1700) * .13; ty = .42 + Math.sin(time / 1100) * .07; }
    x += (tx - x) * .14; y += (ty - y) * .14; paint();
    frame = visible && !(held && Math.abs(tx - x) + Math.abs(ty - y) < .0005) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame && visible && !calm.matches) frame = requestAnimationFrame(tick); };
  const aim = (cx, cy) => {
    const r = scene.getBoundingClientRect();
    held = true; tx = (cx - r.left) / r.width; ty = (cy - r.top) / r.height;
    if (calm.matches) { x = tx; y = ty; paint(); } else wake();
  };
  scene.addEventListener('pointermove', e => aim(e.clientX, e.clientY), { passive: true });
  scene.addEventListener('pointerdown', e => aim(e.clientX, e.clientY), { passive: true });
  scene.addEventListener('focusin', e => { if (e.target.matches('.paper:focus-visible')) { const r = e.target.getBoundingClientRect(); aim(r.left + r.width / 2, r.top + r.height / 2); } });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(scene);
  paint();
});

// Night Protocol: four papers, one code, one door.
const game = $('[data-game]');
if (game) {
  const text = JSON.parse(game.dataset.strings), papers = $$('.paper', game), slots = $$('.code span', game);
  const status = $('[data-status]', game), won = $('.won', game), lights = $('[data-lights]', game), again = $('[data-again]', game), intro = status.textContent;
  let found = 0;
  papers.forEach((paper, i) => paper.addEventListener('click', () => {
    slots[i].textContent = paper.dataset.digit; paper.hidden = true; found++;
    status.textContent = `${found} / 4 ${text.found}`;
    if (found === 2 && !calm.matches) { game.classList.add('watched'); setTimeout(() => game.classList.remove('watched'), 1600); }
    if (found === 4) { game.classList.add('open'); $('.hud', game).hidden = true; won.hidden = false; again.hidden = false; lights.hidden = true; won.focus({ preventScroll: true }); }
    else if (document.activeElement === document.body || document.activeElement === paper) papers.find(p => !p.hidden).focus({ preventScroll: true });
  }));
  lights.addEventListener('click', () => { const on = game.classList.toggle('lit'); lights.setAttribute('aria-pressed', on); lights.textContent = on ? text.dark : text.lights; });
  again.addEventListener('click', () => {
    found = 0; papers.forEach(p => p.hidden = false); slots.forEach(s => s.textContent = '');
    game.classList.remove('open', 'lit'); $('.hud', game).hidden = false; won.hidden = again.hidden = true; lights.hidden = false;
    lights.setAttribute('aria-pressed', false); lights.textContent = text.lights; status.textContent = intro;
  });
}

// The creature: same thresholds as in the game (4 m all around, 6 m walking, 16 m running).
const sneak = $('.sneak');
if (sneak) {
  const verdicts = JSON.parse(sneak.dataset.verdicts), plan = $('.plan'), line = $('.verdict', sneak);
  const judge = () => {
    const metres = +sneak.elements.distance.value, ear = +sneak.elements.gait.value;
    const result = metres < 4 ? 'near' : metres <= ear ? 'heard' : 'safe';
    $('output', sneak).textContent = `${metres} m`; $('.you', plan).setAttribute('transform', `translate(${-metres * 10} 0)`);
    plan.dataset.result = line.dataset.result = result; plan.dataset.ear = ear;
    if (line.textContent !== verdicts[result]) line.textContent = verdicts[result];
  };
  sneak.addEventListener('input', judge); sneak.addEventListener('submit', e => e.preventDefault()); judge();
}

// Tonight's Sky: the sky at 22:00 local time, for a city or for the visitor.
const map = $('.dome');
if (map) {
  const s = JSON.parse(map.dataset.strings), buttons = $$('.cities button'), when = $('[data-when]');
  let place = { lat: 48.8566, lon: 2.3522 }, frame;
  const draw = (lat, lon, date) => { const view = dome(lat, lon, date, s.cardinals); map.innerHTML = view.svg; return view; };
  const go = (lat, lon, zone, name) => {
    const date = tonight(zone), from = place, start = performance.now();
    cancelAnimationFrame(frame);
    const finish = () => {
      place = { lat, lon };
      const v = draw(lat, lon, date);
      $('.moon path').setAttribute('d', moonPath(v.moon.phase, 30));
      $('[data-phase]').textContent = s.phases[phaseIndex(v.moon.phase)];
      $('[data-lit]').textContent = `${Math.round(v.moon.lit * 100)}${s.percent} ${s.lit}`;
      $('[data-up]').textContent = v.moonUp ? s.moonUp : s.moonDown;
      $('[data-count]').textContent = v.up;
      when.textContent = `${name}, ${s.time.charAt(0).toLowerCase()}${s.time.slice(1)}`;
    };
    if (calm.matches || (from.lat === lat && from.lon === lon)) return finish();
    const step = now => {
      const p = Math.min(1, (now - start) / 1400), k = p * p * (3 - 2 * p);
      if (p === 1) return finish();
      place = { lat: from.lat + (lat - from.lat) * k, lon: from.lon + (lon - from.lon) * k };
      draw(place.lat, place.lon, date); frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    if (!('locate' in b.dataset)) { press(buttons, b); return go(+b.dataset.lat, +b.dataset.lon, b.dataset.zone, b.textContent); }
    const fail = () => { when.textContent = s.denied; };
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(p => { press(buttons, b); go(p.coords.latitude, p.coords.longitude, Intl.DateTimeFormat().resolvedOptions().timeZone, s.here.charAt(0).toUpperCase() + s.here.slice(1)); }, fail, { timeout: 8000 });
  }));
  go(48.8566, 2.3522, 'Europe/Paris', 'Paris');
  if (!calm.matches) { map.classList.add('waiting'); onceSeen(map, () => { map.classList.remove('waiting'); map.classList.add('tracing'); setTimeout(() => map.classList.remove('tracing'), 2600); }); }
}
