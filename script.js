'use strict';
const MOMENTS = [1,2,3,4,5,6,7,8,9,10,11,12]; /* order of the clips */
const $ = s => document.querySelector(s);
const make = (tag, props) => Object.assign(document.createElement(tag), props);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* music: no buttons. It starts on the first tap and changes at the sky */
const songs = ['madhubala', 'gallan4'].map(n => make('audio', { src: `assets/music/${n}.mp3`, loop: true, preload: 'none' }));
let song = 0, started = false;
function playSong() {
  songs.forEach((a, i) => { if (i !== song) a.pause(); });
  if (started && !$('#viewer').open) songs[song].play().catch(() => {});
}
addEventListener('click', () => { if (!started) { started = true; playSong(); } }, true);
$('#open').onclick = () => $('#moments').scrollIntoView({ behavior: 'smooth' });

function view(node) {
  $('#stage').replaceChildren(node); $('#viewer').showModal();
  songs.forEach(a => a.pause());
}
$('#close').onclick = () => $('#viewer').close();
$('#viewer').onclose = () => { $('#stage').replaceChildren(); playSong(); };

const watch = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
  const v = target.querySelector('video');
  if (!isIntersecting) return v.pause();
  target.classList.add('in'); if (!still) v.play().catch(() => {});
}), { threshold: .45 });
MOMENTS.forEach((n, i) => {
  const src = `assets/videos/m${n}.mp4`;
  const b = make('button', { className: 'reel', ariaLabel: 'Play moment ' + (i + 1) });
  b.append(make('video', { src, poster: `assets/images/memories/m${n}.webp`, muted: true, loop: true, playsInline: true, preload: 'none' }), make('span', { textContent: i + 1 }));
  b.onclick = () => { const v = make('video', { src, controls: true, autoplay: true, playsInline: true }); view(v); };
  $('#reels').append(b); watch.observe(b);
});
for (let n = 1; n <= 9; n++) {
  const src = `assets/images/photos/p${n}.webp`, b = make('button', { ariaLabel: 'View photo ' + n });
  b.append(make('img', { src, alt: '', loading: 'lazy' }));
  b.onclick = () => view(make('img', { src, alt: '' }));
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

const sky = $('#sky'), canvas = $('canvas'), c = canvas.getContext('2d');
let stars = [], W, H, frame = 0, on = false, more = false, shot = null;
function resize() {
  const d = Math.min(devicePixelRatio, 1.5); W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: 1500 }, (_, i) => {
    const x = Math.random() * W, band = i % 2;
    return [x, band ? H * .6 - x / W * H * .45 + (Math.random() + Math.random() - 1) * H * .08 : Math.random() * H * .85, Math.random() * (band ? 1.2 : 2), Math.random() * 6];
  });
  draw(0);
}
function draw(t) {
  c.clearRect(0, 0, W, H); c.fillStyle = '#fff';
  for (let i = 0; i < (more ? 1500 : 700); i++) {
    const [x, y, s, p] = stars[i];
    c.globalAlpha = .45 + .45 * Math.sin(t / 900 + p); c.fillRect(x, y, s, s);
  }
  if (!still && !shot && Math.random() < .006) shot = { x: Math.random() * W, y: Math.random() * H * .4, l: 1 };
  if (shot) {
    c.globalAlpha = Math.max(shot.l, 0); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(shot.x, shot.y); c.lineTo(shot.x - 70, shot.y - 28); c.stroke();
    shot.x += 8; shot.y += 3; if ((shot.l -= .025) <= 0) shot = null;
  }
}
const loop = t => { draw(t); frame = requestAnimationFrame(loop); };
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([e]) => {
  on = e.isIntersecting; cancelAnimationFrame(frame);
  if (on && !still) frame = requestAnimationFrame(loop);
}).observe(sky);
new IntersectionObserver(([e]) => {
  song = e.isIntersecting ? 1 : 0; if (e.isIntersecting) sky.classList.add('seen'); playSong();
}, { rootMargin: '-45% 0px -45% 0px' }).observe(sky);
$('#stay').onclick = () => {
  more = !more; $('#couple').toggleAttribute('hidden', more); $('#dance').hidden = !more;
  $('#stay').textContent = more ? 'Sit with me again' : 'Stay a little longer'; if (still) draw(0);
};
