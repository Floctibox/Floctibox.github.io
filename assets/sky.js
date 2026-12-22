// The sky above a place at a given time, drawn as a dome: zenith in the centre, horizon on the rim.
// Used twice: by the build (static drawing, no JavaScript needed) and by the page (live drawing).
import { stars, lines } from './sky-data.js';
const rad = Math.PI / 180, R = 300;
const mod = (value, n) => ((value % n) + n) % n;
const days = date => date.getTime() / 86400000 + 2440587.5 - 2451545;

export function horizontal(ra, dec, lat, lon, date) {
  const sidereal = mod(280.46061837 + 360.98564736629 * days(date) + lon, 360);
  const h = (sidereal - ra) * rad, d = dec * rad, p = lat * rad;
  const alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(h));
  const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(h));
  return { alt: alt / rad, az: mod(az / rad, 360) };
}

// Low-precision formulas of the Astronomical Almanac: about 0.3 degree for the Moon.
export function moon(date) {
  const n = days(date), t = n / 36525, s = x => Math.sin(x * rad), c = x => Math.cos(x * rad);
  const g = 357.528 + 0.9856003 * n;
  const sun = 280.46 + 0.9856474 * n + 1.915 * s(g) + 0.02 * s(2 * g);
  const lon = 218.32 + 481267.881 * t + 6.29 * s(135 + 477198.87 * t) - 1.27 * s(259.3 - 413335.36 * t) + 0.66 * s(235.7 + 890534.22 * t) + 0.21 * s(269.9 + 954397.74 * t) - 0.19 * s(357.5 + 35999.05 * t) - 0.11 * s(186.5 + 966404.03 * t);
  const lat = 5.13 * s(93.3 + 483202.02 * t) + 0.28 * s(228.2 + 960400.89 * t) - 0.28 * s(318.3 + 6003.15 * t) - 0.17 * s(217.6 - 407332.21 * t);
  const e = 23.439 - 0.0000004 * n;
  const x = c(lat) * c(lon), y = c(e) * c(lat) * s(lon) - s(e) * s(lat), z = s(e) * c(lat) * s(lon) + c(e) * s(lat);
  const phase = mod(lon - sun, 360);
  const lit = (1 - c(lat) * Math.cos((lon - sun) * rad)) / 2;
  return { ra: mod(Math.atan2(y, x) / rad, 360), dec: Math.asin(z) / rad, phase, lit };
}
// Eight names, in order from the new Moon.
// New, full and quarter Moons are kept to the day around the exact instant.
export const phaseIndex = phase => {
  const quarter = Math.round(phase / 90) * 90;
  return Math.abs(phase - quarter) < 7 ? (quarter / 45) % 8 : Math.floor(phase / 90) * 2 + 1;
};

export function moonPath(phase, r) {
  const k = Math.cos(phase * rad), waxing = phase < 180, side = waxing ? 1 : 0;
  const bulge = k > 0 ? 1 - side : side;
  return `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${Math.abs(k * r).toFixed(2)} ${r} 0 0 ${bulge} 0 ${-r}Z`;
}

const project = ({ alt, az }) => {
  const r = (90 - alt) / 90 * R;
  return [-Math.sin(az * rad) * r, -Math.cos(az * rad) * r];
};
const named = { Ori: 'Orion', UMa: 'Ursa Major', Cas: 'Cassiopeia', Cyg: 'Cygnus', Leo: 'Leo', Tau: 'Taurus', Gem: 'Gemini', Sco: 'Scorpius', Cru: 'Crux', Cen: 'Centaurus', Peg: 'Pegasus', Lyr: 'Lyra', Aql: 'Aquila', Vir: 'Virgo', CMa: 'Canis Major', Boo: 'Boötes', Car: 'Carina', Eri: 'Eridanus' };

export function dome(lat, lon, date, cardinals) {
  const at = stars.map(([, ra, dec]) => horizontal(ra, dec, lat, lon, date));
  const xy = at.map(project), f = v => v.toFixed(1);
  const sizes = [[1, 7], [2, 5], [3, 3.4], [4, 2.3], [9, 1.5]].map(([limit, width]) => ({ limit, width, d: '' }));
  let up = 0;
  stars.forEach(([mag], i) => {
    if (at[i].alt < 0) return;
    up++;
    sizes.find(s => mag <= s.limit).d += `M${f(xy[i][0])} ${f(xy[i][1])}h0`;
  });
  let figures = '', labels = '';
  for (const [code, ra, dec, ...pairs] of lines) {
    for (let i = 0; i + 1 < pairs.length; i += 2) {
      const a = pairs[i], b = pairs[i + 1];
      if (a < 0 || b < 0 || at[a].alt < 0 || at[b].alt < 0) continue;
      figures += `M${f(xy[a][0])} ${f(xy[a][1])}L${f(xy[b][0])} ${f(xy[b][1])}`;
    }
    const centre = horizontal(ra, dec, lat, lon, date);
    if (named[code] && centre.alt > 18) { const [x, y] = project(centre); labels += `<text x="${f(x)}" y="${f(y)}">${named[code]}</text>`; }
  }
  const m = moon(date), place = horizontal(m.ra, m.dec, lat, lon, date), [mx, my] = project(place);
  const disc = place.alt > 0 ? `<g class="dome-moon" transform="translate(${f(mx)} ${f(my)})"><circle r="11"/><path d="${moonPath(m.phase, 11)}"/></g>` : '';
  const [n, e, s, w] = cardinals;
  return { up, moonUp: place.alt > 0, moon: m, svg: `<circle class="dome-sky" r="${R}"/><circle class="dome-ring" r="100"/><circle class="dome-ring" r="200"/><path class="dome-lines" d="${figures}"/>${sizes.map(z => `<path class="dome-stars" stroke-width="${z.width}" d="${z.d}"/>`).join('')}<g class="dome-names">${labels}</g>${disc}<g class="dome-cardinals"><text y="-312">${n}</text><text y="326">${s}</text><text x="-320" y="5">${e}</text><text x="320" y="5">${w}</text></g>` };
}

// The instant when clocks in this time zone show 22:00 today.
export function tonight(timeZone, now = new Date()) {
  const parts = date => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(date).map(p => [p.type, +p.value]));
  const p = parts(now), target = Date.UTC(p.year, p.month - 1, p.day, 22);
  let guess = target;
  for (let i = 0; i < 2; i++) { const q = parts(new Date(guess)); guess += target - Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute); }
  return new Date(guess);
}
