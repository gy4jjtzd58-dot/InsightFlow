/* Adapted from DawnUI (csuyincs-creator/dawnui @ adbee9041d7f74d7f44da250656eef1cdcaa86be)
Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)
https://polyformproject.org/licenses/noncommercial/1.0.0
*/
const ICONS = {
  home: '<path d="M4 11l8-6.5 8 6.5v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
  bookmark: '<path d="M6.5 3.5h11v17l-5.5-4.5-5.5 4.5z"/>',
  share: '<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 13v7h14v-7"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  plane: '<path d="M21 3L3 10.5l7.2 3.3L13.5 21z"/><path d="M21 3L10.2 13.8"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/>',
  pause: '<rect x="5.5" y="4.5" width="4.5" height="15" rx="1.2"/><rect x="14" y="4.5" width="4.5" height="15" rx="1.2"/>',
  bag: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7 18.5z"/>',
  up: '<path d="M12 17V8M8 11.5L12 7.5l4 4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  chevron: '<path d="M6 9.5l6 6 6-6"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
};
const icon = (n, s = 16, o = {}) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'currentColor'}" stroke-width="${o.sw || 2}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

const SPRING = 'cubic-bezier(.34,1.56,.64,1)';
function stretch(el, L, R, dir, fast = .28, slow = .5, extra = '') {
  const e = 'cubic-bezier(.5,0,.2,1)';
  const lead = dir > 0 ? 'right' : 'left', trail = dir > 0 ? 'left' : 'right';
  el.style.transition = `${lead} ${fast}s ${e}, ${trail} ${slow}s ${SPRING} .08s${extra ? ', ' + extra : ''}`;
  el.style.left = L + 'px';
  el.style.right = R + 'px';
}

function select(c, k, active) {
  c.querySelectorAll(k).forEach((el,i) => el.setAttribute('aria-pressed', String(i === active)));
}
function reveal(el) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{opacity:.35, transform:'translateY(3px)'}, {}], {duration:260, easing:'ease-out'});
}
function roll(box, v, d = 1) {
  const o = box.lastElementChild, n = document.createElement('span'); n.textContent=v;
  box.append(n);
  const e = { duration: 360, easing: 'cubic-bezier(.3,.7,.3,1)' };
  o.animate([{ transform: 'none' }, { transform: `translateY(${-d * 100}%)`, opacity: 0 }], e).onfinish = () => o.remove();
  n.animate([{ transform: `translateY(${d * 100}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], e);
}
function pageSlots(cur,N){if(N<=7)return Array.from({length:N},(_,i)=>i+1);
const slots = cur => (cur <= 4 ? [1, 2, 3, 4, 5, 'a', N] : cur >= N - 3 ? [1, 'b', N - 4, N - 3, N - 2, N - 1, N] : [1, 'b', cur - 1, cur, cur + 1, 'a', N]);
return slots(cur)}
function nextDay(v,d,seconds){
const MIN = 1, MAX = 100, GEARS = [1, 5, 25], SHIFT = [.9, 2.1], DELAY = .38, RATE = [.13, .11, .12];
    const gearAt = t => (t < SHIFT[0] ? 0 : t < SHIFT[1] ? 1 : 2);
const g=gearAt(seconds);
      const size = GEARS[g];
      let n = v + d * size;
      if (g > 0 && v % size) n = d > 0 ? Math.ceil(v / size) * size : Math.floor(v / size) * size;   // snap to the gear's multiple first
return Math.min(MAX,Math.max(MIN,n))}
function orderState(){let pri=null,sec=null;return ci=>{
      if (pri?.c === ci) {
        if (pri.d > 0) pri.d = -1;
        else { pri = null; sec = null; }
      } else {
        if (pri) sec = { ...pri };
        if (sec?.c === ci) sec = null;
        pri = { c: ci, d: 1 };   // sizes start largest first, text A–Z
      }
return [pri,sec]}}
const eyeSVG='<svg viewBox="0 0 24 24" width="17" height="17"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/>\n      <circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/></svg>'
const topSVG='<svg viewBox="0 0 36 36" width="36" height="36"><circle class="t" cx="18" cy="18" r="16"/><circle class="p" cx="18" cy="18" r="16" pathLength="1"/></svg>\n      <svg class="a" viewBox="0 0 24 24" width="16" height="16"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
const dropSVG='<svg aria-hidden="true" width="100%" height="100%"><rect x="2" y="2" width="100%" height="100%" rx="14"/></svg>'
