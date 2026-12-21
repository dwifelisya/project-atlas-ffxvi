const $ = s => document.querySelector(s);
const items = [...document.querySelectorAll('nav button')];
let current = 'load', sel = 0, muted = true, ready = false;

function show(id) {
  document.querySelectorAll('.screen').forEach(s => {
    const on = s.id === id, v = s.querySelector('video');
    s.classList.toggle('on', on);
    if (v) { v.muted = muted; on ? v.play().catch(() => {}) : v.pause(); }
  });
  current = id;
  if (id === 'menu') select(sel);
}
function select(i) {
  sel = (i + items.length) % items.length;
  items.forEach((b, n) => b.classList.toggle('sel', n === sel));
  items[sel].focus();
}
items.forEach((b, i) => {
  b.onmouseenter = () => select(i);
  b.onclick = () => show(b.dataset.go);
});
document.querySelectorAll('.back').forEach(b => b.onclick = () => show('menu'));

$('#sound').onclick = e => {
  muted = !muted;
  e.target.textContent = muted ? 'Sound off' : 'Sound on';
  const v = $('.screen.on video');
  if (v) v.muted = muted;
};

let p = 0;
const timer = setInterval(() => {
  p += 2;
  $('#bar').style.width = p + '%';
  $('#pct').textContent = 'Now loading… ' + p + '%';
  if (p >= 100) {
    clearInterval(timer);
    ready = true;
    $('#pct').textContent = 'Click or press Enter';
  }
}, 50);
const start = () => { if (ready && current === 'load') show('menu'); };
$('#load').onclick = start;

addEventListener('keydown', e => {
  if (current === 'load') {
    if (e.key === 'Enter') { e.preventDefault(); start(); }
  } else if (current === 'menu') {
    if (e.key === 'ArrowDown') select(sel + 1);
    if (e.key === 'ArrowUp') select(sel - 1);
  } else if (e.key === 'Escape') show('menu');
});
