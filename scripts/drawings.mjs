// Drawings generated at build time: the word search and the school corridor.
const N = 12;
// word, column, row, column step, row step
const placed = [['NEURON', 1, 0, 1, 0], ['PIXEL', 0, 2, 1, 1], ['LETTER', 11, 1, 0, 1], ['IMAGE', 2, 8, 1, 0], ['GRID', 10, 10, -1, 0], ['SOLVE', 5, 2, 1, 1]];

export const words = placed.map(([word]) => word);
export function wordSearch() {
  const cells = Array.from({ length: N }, () => Array(N).fill(''));
  for (const [word, x, y, dx, dy] of placed) [...word].forEach((letter, i) => {
    const row = y + dy * i, col = x + dx * i;
    if (cells[row][col] && cells[row][col] !== letter) throw new Error(`Word search conflict on ${word}`);
    cells[row][col] = letter;
  });
  let seed = 7;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const filler = 'ABCDFGHKLMOPQSTUVWYZ', c = 40, at = i => i * c + c / 2;
  const tilt = () => ((random() - .5) * 16).toFixed(1);
  let boxes = '', letters = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    boxes += `<rect x="${x * c + 4}" y="${y * c + 4}" width="32" height="32" style="--d:${x + y}"/>`;
    letters += `<text x="${at(x)}" y="${at(y) + 8}" style="--d:${x + y};--t:${tilt()}deg">${cells[y][x] || filler[Math.floor(random() * filler.length)]}</text>`;
  }
  const marks = placed.map(([word, x, y, dx, dy], i) => `<path data-word="${word}" style="--d:${i}" pathLength="1" d="M${at(x)} ${at(y)}L${at(x + dx * (word.length - 1))} ${at(y + dy * (word.length - 1))}"/>`).join('');
  return `<g class="g-marks">${marks}</g><g class="g-boxes">${boxes}</g><g class="g-letters">${letters}</g><path class="g-scan" d="M0 0H480"/>`;
}

// A corridor in one-point perspective. Units are metres, the eye is 1.55 m high.
export function corridor() {
  const F = 900, end = 12, half = 2, high = 3;
  const p = (x, y, z) => `${(800 + x * F / z).toFixed(1)} ${(430 + (1.55 - y) * F / z).toFixed(1)}`;
  const shade = (hex, z) => { const k = 1.15 / (1 + Math.max(0, z - 1) * .085); return '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join(''); };
  const quad = (points, fill, extra = '') => `<path fill="${fill}" ${extra} d="M${points.map(q => p(...q)).join('L')}Z"/>`;
  const wall = (x, y1, y2, z1, z2, fill) => quad([[x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]], shade(fill, (z1 + z2) / 2));
  const flat = (x1, x2, y, z1, z2, fill) => quad([[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]], shade(fill, (z1 + z2) / 2));
  let s = '';
  for (let z = 1; z < end; z++) {
    for (let x = -2; x < 2; x++) s += flat(x, x + 1, 0, z, z + 1, (x + z) % 2 ? '#8b867b' : '#6d695f');
    for (let x = -2; x < 2; x++) s += flat(x, x + 1, high, z, z + 1, (x + z) % 2 ? '#8f9089' : '#85867f');
    for (const x of [-half, half]) { s += wall(x, 1.1, high, z, z + 1, '#b9b5a4'); s += wall(x, .12, 1.1, z, z + 1, '#6b2b3e'); s += wall(x, 0, .12, z, z + 1, '#2a2426'); }
  }
  for (let z = 2; z < end; z += 3) s += flat(-.5, .5, high - .01, z, z + 1.3, '#d9d8cc');
  const door = (x, z) => { const i = x > 0 ? x - .02 : x + .02; s += wall(i, 0, 2.25, z - .1, z + 1.1, '#3a3431') + wall(i, 0, 2.15, z, z + 1, '#8a6a4a') + wall(i, 1.25, 1.95, z + .3, z + .7, '#20282a') + wall(i, .98, 1.06, z + .06, z + .2, '#d8c9a0'); };
  door(-half, 3.2); door(half, 6.4); door(-half, 8.4);
  const lockers = (x, z1, count) => { const i = x > 0 ? x - .4 : x + .4; for (let k = 0; k < count; k++) { const z = z1 + k * .5; s += wall(i, .05, 1.95, z, z + .47, k % 2 ? '#4d6a72' : '#56757e'); for (const y of [1.6, 1.68, 1.76]) s += wall(i, y, y + .03, z + .12, z + .35, '#1d2a2e'); s += wall(i, .95, 1.1, z + .06, z + .1, '#c9d0cd'); } s += quad([[i, 1.95, z1], [x, 1.95, z1], [x, 1.95, z1 + count * .5], [i, 1.95, z1 + count * .5]], '#3a5057'); s += quad([[i, .05, z1], [i, 1.95, z1], [x, 1.95, z1], [x, .05, z1]], '#31454b'); };
  lockers(-half, 5.2, 4); lockers(half, 3, 5);
  // Notice board and posters
  s += wall(half - .02, 1.3, 2.2, 8, 10, '#5b4630'); for (const z of [8.2, 8.8, 9.4]) s += wall(half - .03, 1.5, 2.05, z, z + .4, '#dcd8c8');
  s += wall(-half + .02, 1.45, 2.15, 4.55, 5, '#c9a24a');
  // Far wall, exit sign and barricaded door
  const far = (x1, x2, y1, y2, fill, cls = '') => quad([[x1, y1, end], [x2, y1, end], [x2, y2, end], [x1, y2, end]], fill, cls);
  s += far(-2, 2, 0, 3, '#5d5b52') + far(-2, 2, 0, 1.1, '#3b1a25') + far(-.95, .95, 0, 2.4, '#1c1a1a') + far(-.85, -.02, 0, 2.3, '#7c2a2a') + far(.02, .85, 0, 2.3, '#7c2a2a') + far(-.62, -.25, 1.3, 1.95, '#161b1d') + far(.25, .62, 1.3, 1.95, '#161b1d') + far(-.2, -.1, 1, 1.12, '#d6c691') + far(.1, .2, 1, 1.12, '#d6c691');
  s += far(-.5, .5, 2.52, 2.86, '#1f8f55') + `<text x="800" y="352" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="19" fill="#eafff2">EXIT</text>`;
  const plank = (y1, y2) => `<path fill="#a47c4b" stroke="#4b3318" stroke-width="1.5" d="M${p(-1.1, y1, end)}L${p(1.1, y2, end)}L${p(1.1, y2 + .22, end)}L${p(-1.1, y1 + .22, end)}Z"/>` + [-.98, -.88, .88, .98].map(x => { const [cx, cy] = p(x, y1 + .11 + (y2 - y1) * (x + 1.1) / 2.2, end).split(' '); return `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#26190c"/>`; }).join('');
  const planks = plank(.75, 1) + plank(1.75, 1.45);
  const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" shape-rendering="geometricPrecision">${body}</svg>\n`;
  const [l, t] = p(-.85, 2.3, end).split(' '), [r, b] = p(.85, 0, end).split(' ');
  const open = `<path fill="#cfe6ff" d="M${l} ${t}H${r}V${b}H${l}Z"/><path fill="#7c2a2a" d="M${l} ${t}l-26 -12V${+b + 14}L${l} ${b}ZM${r} ${t}l26 -12V${+b + 14}L${r} ${b}Z"/><path fill="#cfe6ff" opacity=".28" d="M${l} ${b}H${r}L1180 900H420Z"/>`;
  return { closed: svg(s + planks), open: svg(s + open) };
}
