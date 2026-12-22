/* Progressive enhancement: all content and navigation work without this file. */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(pointer: fine) and (hover: hover)');
const progress = document.querySelector('.progress');
const projects = [...document.querySelectorAll('.project')];
const cursor = document.querySelector('.cursor');
let scheduled = false;
function update() {
 const max = document.documentElement.scrollHeight - innerHeight;
 progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
 projects.forEach(project => {
  const rect = project.getBoundingClientRect();
  const distance = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight * .8)));
  project.style.setProperty('--entry', reduced.matches ? 1 : distance);
 });
 scheduled = false;
}
function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
update();
document.querySelectorAll('.languages a').forEach(link => {
 link.addEventListener('click', () => {
  const section = [...document.querySelectorAll('main section[id], article.project')].filter(el=>el.getBoundingClientRect().top <= innerHeight * .45).at(-1);
  if(section) link.hash = section.id;
 });
});
addEventListener('pointermove', event => {
 if (!fine.matches || reduced.matches || event.pointerType !== 'mouse') return;
 cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
 cursor.classList.add('visible');
 cursor.classList.toggle('over-link', !!event.target.closest('a'));
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
addEventListener('keydown', event => { if (event.key === 'Tab') cursor.classList.remove('visible'); });
