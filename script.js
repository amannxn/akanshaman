'use strict';
const $ = s => document.querySelector(s);
const make = (tag, props) => Object.assign(document.createElement(tag), props);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* THE STORY: [chapter] or [clip number, title, words]. Reorder lines to change the order. */
const STORY = [
  ['Before the dates'],
  [7, 'Qutub Minar', 'A random one of us, from before any of the date videos.'],
  [9, 'Gurpurab',  'we went to the gurdwara on Guru Parv.'],
  ['Our first date'],
  [5, 'The cab ride', 'On our way to our best date. The best, most movie-like one.'],
  [6, 'The same ride, slower', 'I swear to god you look like a movie babe.'],
  [1, 'The day I proposed', 'IK I HAVENT GOT YOU PROPOSAL DONE YET , BUT YEAH ANYWAYS'],
  [2, 'Mirror, mirror', 'I WISH I COULD TAKE MY EYES OFF YOU FOR A SECOND BUT FAILED MISERABLY '],
  [3, 'Fit check in CP', 'AYE IF MY BABEY IS SHOWING YOU TS SITE , still NOOO DON LOOK.'],
  ['Everything after'],
  [8, 'Our shadows', 'Long after our dates, one random day, I recorded our shadows.'],
  [12, 'Just one more', 'You were staying at my home and I kept kissing you. You were a lil pissed. It was so cute.'],
  [11, 'Your little vlog', 'I was sleeping, and you recorded the cutest vlog.'],
  [10, 'In the market', 'A random, recent one. Still ours.']
];
/* music: no buttons. It starts on the first tap and changes at the sky */
const songs = ['madhubala', 'gallan4'].map(n => make('audio', { src: `assets/music/${n}.mp3`, loop: true, preload: 'none' }));
let song = 0, started = false;
function playSong() {
  songs.forEach((a, i) => { if (i !== song) a.pause(); });
  if (started && !$('#viewer').open) songs[song].play().catch(() => {});
}
addEventListener('click', () => { if (!started) { started = true; playSong(); } }, true);
$('#open').onclick = () => $('#story').scrollIntoView({ behavior: 'smooth' });
function view(node) {
  $('#stage').replaceChildren(node); $('#viewer').showModal();
  songs.forEach(a => a.pause());
}
$('#close').onclick = () => $('#viewer').close();
$('#viewer').onclose = () => { $('#stage').replaceChildren(); playSong(); };

const watch = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
  const v = target.querySelector('video');
  if (!isIntersecting) return v.pause();
  if (!still) v.play().catch(() => {});
}), { threshold: .5 });
STORY.forEach(([n, title, words]) => {
  if (!title) { const h = make('div', { className: 'chapter reveal' }); h.append(make('h2', { textContent: n })); return $('#story').append(h); }
  const src = `assets/videos/m${n}.mp4`, card = make('article', { className: 'scene-card reveal' + (n === 5 ? ' best' : '') });
  const frame = make('button', { className: 'frame', ariaLabel: 'Play ' + title + ' with sound' }), text = make('div');
  frame.append(make('video', { src, poster: `assets/images/memories/m${n}.webp`, muted: true, loop: true, playsInline: true, preload: 'none' }));
  frame.onclick = () => view(make('video', { src, controls: true, autoplay: true, playsInline: true }));
  text.append(make('h3', { textContent: title }), make('p', { textContent: words }));
  card.append(frame, text); $('#story').append(card); watch.observe(frame);
});
for (let i = 0; i < 18; i++) {
  const src = `assets/images/photos/p${i % 9 + 1}.webp`, b = make('button', { ariaLabel: 'View photo ' + (i % 9 + 1) });
  b.append(make('img', { src, alt: '' })); b.onclick = () => view(make('img', { src, alt: '' }));
  if (i > 8) { b.tabIndex = -1; b.ariaHidden = true; }
  $('#strip').append(b);
}
PARTS.forEach(p => {
  const part = make('section', { className: 'part' }), pics = make('div', { className: 'pics' });
  p.photos.forEach(n => pics.append(make('img', { src: `assets/images/photos/p${n}.webp`, alt: '', loading: 'lazy' })));
  part.append(make('h3', { textContent: p.title }), pics, make('p', { textContent: p.text }));
  $('#paper').append(part);
});
$('#envelope').onclick = e => {
  const open = $('#paper').hidden; $('#paper').hidden = !open; e.currentTarget.ariaExpanded = open;
};


const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => show.observe(el));
new IntersectionObserver(([e]) => { song = e.isIntersecting ? 1 : 0; playSong(); }, { rootMargin: '-45% 0px -45% 0px' }).observe($('#sky'));
addEventListener('scroll', () => { $('#bar').style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`; }, { passive: true });

/* stargazing background */
const canvas = $('#stars'), c = canvas.getContext('2d');
let W, H, stars, shot = null, frame = 0, more = false;
function resize() {
  const d = Math.min(devicePixelRatio, 1.5); W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: 900 }, (_, i) => {
    const x = Math.random() * W, band = i % 3 === 0;
    return { x, y: band ? H * .75 - x / W * H * .5 + (Math.random() + Math.random() - 1) * H * .1 : Math.random() * H, r: Math.random() * (i % 40 ? .9 : 1.8) + .2, p: Math.random() * 6, depth: .02 + Math.random() * .08 };
  });
  draw(0);
}
function draw(t) {
  c.clearRect(0, 0, W, H); c.fillStyle = '#fff6e0';
  for (let i = 0; i < (more ? 900 : 550); i++) {
    const s = stars[i], y = ((s.y - scrollY * s.depth) % H + H) % H;
    c.globalAlpha = .55 + .4 * Math.sin(t / 800 + s.p); c.beginPath(); c.arc(s.x, y, s.r, 0, 7); c.fill();
  }
  if (!still && !shot && Math.random() < (more ? .02 : .006)) shot = { x: Math.random() * W + 80, y: Math.random() * H * .5, l: 1 };
  if (shot) {
    const g = c.createLinearGradient(shot.x, shot.y, shot.x + 100, shot.y - 40); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0');
    c.globalAlpha = Math.max(shot.l, 0); c.strokeStyle = g; c.lineWidth = 1.5; c.beginPath(); c.moveTo(shot.x, shot.y); c.lineTo(shot.x + 100, shot.y - 40); c.stroke();
    shot.x -= 9; shot.y += 3.6; if ((shot.l -= .02) <= 0) shot = null;
  }
}
const loop = t => { draw(t); frame = requestAnimationFrame(loop); };
function run() { cancelAnimationFrame(frame); if (!still && !document.hidden) frame = requestAnimationFrame(loop); }
addEventListener('resize', resize); document.addEventListener('visibilitychange', run); resize(); run();
$('#stay').onclick = () => {
  more = !more; $('#couple').toggleAttribute('hidden', more); $('#dance').hidden = !more;
  $('#stay').textContent = more ? 'Sit with me again' : 'Stay a little longer'; if (still) draw(0);
};
