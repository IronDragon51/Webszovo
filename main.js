/* Small runtime: replaces the design-canvas runtime. */
class DCLogic {
  constructor(props) { this.props = props || {}; }
  setState(patch) { this.state = Object.assign({}, this.state, patch); this._render(); }
  _render() {
    var v = this.renderVals();
    document.querySelectorAll('[data-text]').forEach(function (el) { var t = v[el.getAttribute('data-text')]; el.textContent = t == null ? '' : t; });
    document.querySelectorAll('[data-attr-pressed]').forEach(function (el) { el.setAttribute('aria-pressed', v[el.getAttribute('data-attr-pressed')]); });
  }
}

class Component extends DCLogic {
state = { sel: 8, sent: false, year: false };
h() {
if (this._h) return this._h;
var self = this;
this._P = [["Kovász Pékség", "Koncept · Pékség"], ["Autószaki", "Élő ügyféloldal · Autószerviz"], ["Dr. Németh Fogászat", "Mintaoldal · Fogorvosi rendelő"], ["FERRO Borbélyszalon", "Mintaoldal · Borbély"], ["Fagyiliget", "Mintaoldal · Fagyizó"], ["Kovács Villamosság", "Mintaoldal · Villanyszerelő"], ["Lendület", "Koncept · Edzőterem"], ["Kőkert Étterem", "Mintaoldal · Étterem"], ["Csepp Vízszerelés", "Koncept · Vízszerelő"], ["A te vállalkozásod", "Ingyenes minta 48 órán belül"]];
this._ry = 0; this._v = 0.12; this._drag = false; this._tgt = null; this._hold = 0; this._fields = [];
this._h = {
setRoot: function (el) { if (el) self._root = el; },
setHx: function (el) { if (el) self._hx = el; },
setSt: function (el) { if (el) self._st = el; },
setForm: function (el) { if (el) self._form = el; },
down: function (e) { self._drag = true; self._moved = 0; self._dt = e.target; self._px = e.clientX; self._v = 0; self._tgt = null; },
move: function (e) {
if (!self._drag) return;
var dx = e.clientX - self._px; self._px = e.clientX; self._moved += Math.abs(dx);
self._v = dx * 0.3; self._ry += self._v; self.lay();
},
up: function (e) {
var was = self._drag; self._drag = false;
if (was && e && e.type === 'pointerup' && self._moved < 8 && self._dt && self._dt.closest) {
var c = self._dt.closest('.hc');
if (c && self._cards) {
var i = parseInt(c.getAttribute('data-i'), 10), N = self._cards.length;
var pm = (((i + self._ry / 40) % N) + N) % N;
self._tgt = self._ry - (pm - 13) * 40; self._v = 0; self._hold = 240;
}
}
},
prev: function () { self.step(40); },
next: function () { self.step(-40); },
fmove: function (e) {
var f = self._fields[parseInt(e.currentTarget.getAttribute('data-f'), 10)]; if (!f) return;
var r = e.currentTarget.getBoundingClientRect(); f.mx = e.clientX - r.left; f.my = e.clientY - r.top;
},
fleave: function (e) {
var f = self._fields[parseInt(e.currentTarget.getAttribute('data-f'), 10)]; if (f) { f.mx = -9999; f.my = -9999; }
},
choose: function (e) {
var k = e.currentTarget.getAttribute('data-pk');
if (self._form) { var r = self._form.querySelector('input[value="' + k + '"]'); if (r) r.checked = true; }
},
setMonth: function () { self.setState({ year: false }); },
setYear: function () { self.setState({ year: true }); },
spot: function (e) { var t = e.currentTarget, r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px'); },
send: function (e) {
e.preventDefault();
var form = e.currentTarget, btn = form.querySelector('button[type=submit]');
btn.disabled = true;
fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
.then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); self.setState({ sent: 'ok' }); form.querySelectorAll('input, textarea, button').forEach(function (el) { el.disabled = true; }); })
.catch(function () { btn.disabled = false; self.setState({ sent: 'err' }); });
}
};
return this._h;
}
step(d) {
var base = this._tgt !== null ? this._tgt : Math.round(this._ry / 40) * 40;
this._tgt = base + d; this._v = 0; this._hold = 240;
}
lay() {
var cs = this._cards; if (!cs) return;
var N = cs.length, best = -1, bs = -9;
for (var i = 0; i < N; i++) {
var pm = (((i + this._ry / 40) % N) + N) % N, k = pm - 13;
var a = k * 40, f = Math.cos(a * Math.PI / 180);
var ot = Math.min(1, Math.max(0, (f + 0.05) / 0.6)), o = 0.07 + 0.93 * ot * ot * (3 - 2 * ot);
cs[i].style.transform = 'translateY(calc(var(--R) * ' + (k * 0.09).toFixed(4) + ')) rotateY(' + a.toFixed(2) + 'deg) translateZ(calc(var(--R) * 0.95))';
cs[i].style.opacity = o.toFixed(2);
cs[i].style.pointerEvents = f > 0.35 ? 'auto' : 'none';
cs[i].style.zIndex = f > 0.35 ? '2' : '1';
var s = f - Math.abs(k) * 0.12;
if (s > bs) { bs = s; best = i; }
}
var p = best >= 0 ? parseInt(cs[best].getAttribute('data-p'), 10) : this.state.sel;
if (best >= 0 && p !== this.state.sel) this.setState({ sel: p });
}
segs() {
var s = [];
var L = function (a, b, c, d) { s.push([a, b, c, d]); };
var R = function (a, b, c, d) { L(a, b, c, b); L(c, b, c, d); L(c, d, a, d); L(a, d, a, b); };
R(0, 0, 1, 1); L(0, 0.09, 1, 0.09);
L(0.03, 0.045, 0.09, 0.045); L(0.7, 0.045, 0.78, 0.045); L(0.81, 0.045, 0.89, 0.045); R(0.91, 0.025, 0.975, 0.065);
L(0.07, 0.22, 0.56, 0.22); L(0.07, 0.3, 0.44, 0.3); L(0.07, 0.4, 0.34, 0.4); L(0.07, 0.44, 0.3, 0.44);
R(0.07, 0.5, 0.22, 0.58); R(0.64, 0.18, 0.93, 0.58); L(0.64, 0.58, 0.78, 0.36); L(0.78, 0.36, 0.86, 0.48); L(0.86, 0.48, 0.93, 0.4);
R(0.07, 0.68, 0.34, 0.93); R(0.365, 0.68, 0.635, 0.93); R(0.66, 0.68, 0.93, 0.93);
return s;
}
build(f) {
var r = f.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
var W = Math.max(1, r.width), H = Math.max(1, r.height);
f.cv.width = Math.round(W * dpr); f.cv.height = Math.round(H * dpr);
f.W = W; f.H = H; f.dpr = dpr;
var pts = [], mk = function (tx, ty) {
pts.push({ tx: tx, ty: ty, sx: Math.random() * W, sy: Math.random() * H, ph: Math.random() * 6.283, sp: 0.3 + Math.random() * 0.7, d: Math.random() * 0.35, a: pts.length % 9 === 0, ox: 0, oy: 0 });
};
if (f.mode === 'morph') {
var fw = Math.min(W * 0.9, 1240), fh = Math.min(H * 0.8, fw * 0.62), fx = (W - fw) / 2, fy = (H - fh) / 2;
var segs = this.segs(), total = 0, lens = [];
for (var i = 0; i < segs.length; i++) { var g = segs[i], l = Math.hypot((g[2] - g[0]) * fw, (g[3] - g[1]) * fh); lens.push(l); total += l; }
var N = W < 700 ? 480 : 1200;
for (var i = 0; i < segs.length; i++) {
var g = segs[i], n = Math.max(2, Math.round(N * lens[i] / total));
for (var k = 0; k < n; k++) { var t = k / (n - 1); mk(fx + (g[0] + (g[2] - g[0]) * t) * fw, fy + (g[1] + (g[3] - g[1]) * t) * fh); }
}
} else {
var M = W < 700 ? 120 : 300;
for (var j = 0; j < M; j++) mk(0, 0);
}
f.pts = pts;
}
draw(f, now) {
var pts = f.pts; if (!pts) return;
var ctx = f.cv.getContext('2d'), W = f.W, H = f.H, base = 0;
if (f.mode === 'morph') {
var c = ((now - this._t0) % 11000) / 11000;
if (this._reduce) base = 1; else if (c < 0.12) base = 0; else if (c < 0.42) base = (c - 0.12) / 0.3; else if (c < 0.8) base = 1; else base = 1 - (c - 0.8) / 0.2;
}
var acc = this.props.accent || '#9CC8FF', s = this._reduce ? 0 : now / 1000;
ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0); ctx.clearRect(0, 0, W, H);
for (var i = 0; i < pts.length; i++) {
var p = pts[i], m = Math.min(1, Math.max(0, base * 1.35 - p.d)); m = m * m * (3 - 2 * m);
var dx = p.sx + Math.cos(s * p.sp * 0.4 + p.ph) * 46, dy = p.sy + Math.sin(s * p.sp * 0.33 + p.ph * 1.7) * 46;
var x = dx + (p.tx - dx) * m, y = dy + (p.ty - dy) * m;
var qx = x - f.mx, qy = y - f.my, q = qx * qx + qy * qy, ax = 0, ay = 0;
if (q < 19600) { var dd = Math.sqrt(q) || 1, w = (140 - dd) / 140; ax = qx / dd * w * 46; ay = qy / dd * w * 46; }
p.ox += (ax - p.ox) * 0.12; p.oy += (ay - p.oy) * 0.12; x += p.ox; y += p.oy;
ctx.globalAlpha = p.a ? 0.5 + 0.4 * m : 0.18 + 0.4 * m;
ctx.fillStyle = p.a ? acc : '#F4F4F1';
var z = p.a ? 2.6 : 1.8; ctx.fillRect(x - z / 2, y - z / 2, z, z);
}
ctx.globalAlpha = 1;
}
componentDidMount() {
var self = this, root = this._root; if (!root) return;
window.wsReady = true;
var reduce = this._reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
this._t0 = performance.now();
var els = root.querySelectorAll('.rv');
var showAll = function () { for (var i = 0; i < els.length; i++) els[i].classList.add('in'); };
root.classList.add('anim');
if (!('IntersectionObserver' in window)) showAll();
else {
var seen = false;
this._io = new IntersectionObserver(function (en) {
seen = true;
en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); self._io.unobserve(x.target); } });
}, { threshold: 0.1 });
for (var i = 0; i < els.length; i++) this._io.observe(els[i]);
this._safe = setTimeout(function () { if (!seen) showAll(); }, 2500);
}
var cvs = root.querySelectorAll('canvas.fx');
for (var c = 0; c < cvs.length; c++) { var f = { cv: cvs[c], mode: cvs[c].getAttribute('data-mode'), mx: -9999, my: -9999 }; this._fields.push(f); this.build(f); }
this._cards = this._hx ? this._hx.querySelectorAll('.hc') : null;
var sws = this._st ? this._st.querySelectorAll('.sw') : [];
this._ly = window.scrollY;
var secIds = ['top', 'services', 'process', 'prices', 'contact', 'gyik'], secs = [], dots = root.querySelectorAll('.snav a');
var cta = root.querySelector('.nav-cta');
for (var si = 0; si < secIds.length; si++) { var se = root.querySelector('#' + secIds[si]); if (se) secs.push(se); }
this._onSec = function () {
var cur = 0, lim = window.innerHeight * 0.45;
for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top < lim) cur = i;
for (var j = 0; j < dots.length; j++) dots[j].classList.toggle('on', j === cur);
if (cta && secs[0]) cta.classList.toggle('live', secs[0].getBoundingClientRect().bottom < window.innerHeight * 0.3);
};
window.addEventListener('scroll', this._onSec, { passive: true });
this._onSec();
this._onScroll = function () {
var y = window.scrollY, d = y - self._ly; self._ly = y;
if (!reduce && self._tgt === null) self._v += Math.max(-3, Math.min(3, d * 0.03));
if (self._st && sws.length) {
var r = self._st.getBoundingClientRect(), vh = window.innerHeight;
var p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.25)));
for (var i = 0; i < sws.length; i++) {
var o = Math.min(1, Math.max(0, p * sws.length * 1.1 - i));
sws[i].style.opacity = reduce ? '1' : (0.16 + 0.84 * o).toFixed(3);
}
}
};
window.addEventListener('scroll', this._onScroll, { passive: true });
this._onResize = function () { for (var i = 0; i < self._fields.length; i++) { self.build(self._fields[i]); if (reduce) self.draw(self._fields[i], performance.now()); } self._onScroll(); };
window.addEventListener('resize', this._onResize);
this._onScroll(); this.lay();
if (reduce) { for (var q = 0; q < this._fields.length; q++) this.draw(this._fields[q], performance.now()); }
var vis = function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
var tick = function (now) {
if (!reduce) for (var i = 0; i < self._fields.length; i++) if (vis(self._fields[i].cv)) self.draw(self._fields[i], now);
if (self._hx && vis(self._hx.parentNode) && !self._drag) {
if (self._tgt !== null) {
var d = self._tgt - self._ry; self._ry += d * 0.1;
if (Math.abs(d) < 0.05) { self._ry = self._tgt; self._tgt = null; }
self.lay();
} else if (self._hold > 0) { self._hold--; }
else if (self._hx.querySelector('.hc:hover')) {
self._v *= 0.93;
if (Math.abs(self._v) > 0.001) { self._ry += self._v; self.lay(); }
}
else {
var idle = reduce ? 0 : 0.12;
self._v += (idle - self._v) * 0.04;
if (Math.abs(self._v) > 0.001) { self._ry += self._v; self.lay(); }
}
}
self._raf = requestAnimationFrame(tick);
};
this._raf = requestAnimationFrame(tick);
if (!reduce && this._cards) {
var fake = function () {
var cs = self._cards, cur = self._fh;
if (cur) { cur.classList.remove('fh'); self._fh = null; }
var busy = self._drag || (self._hx && self._hx.parentNode.matches(':hover'));
var r = self._hx ? self._hx.parentNode.getBoundingClientRect() : null;
if (!busy && r && r.bottom > 0 && r.top < window.innerHeight) {
var pool = [];
for (var i = 0; i < cs.length; i++) if (parseFloat(cs[i].style.opacity) > 0.85 && cs[i] !== cur && cs[i].querySelector('img.shot')) pool.push(cs[i]);
if (pool.length) {
var c = pool[Math.floor(Math.random() * pool.length)];
c.classList.add('fh'); self._fh = c;
self._fht = setTimeout(function () { if (self._fh === c) { c.classList.remove('fh'); self._fh = null; } }, 3600);
}
}
self._fhl = setTimeout(fake, 4200 + Math.random() * 3000);
};
this._fhl = setTimeout(fake, 3500);
}
}
componentWillUnmount() {
if (this._onSec) window.removeEventListener('scroll', this._onSec);
clearTimeout(this._fhl); clearTimeout(this._fht);
if (this._io) this._io.disconnect();
if (this._raf) cancelAnimationFrame(this._raf);
if (this._safe) clearTimeout(this._safe);
if (this._onScroll) window.removeEventListener('scroll', this._onScroll);
if (this._onResize) window.removeEventListener('resize', this._onResize);
}
renderVals() {
var h = this.h(), p = this._P[this.state.sel];
return {
isMonth: this.state.year ? 'false' : 'true', isYear: this.state.year ? 'true' : 'false', basic: this.state.year ? '4.167' : '5.000', plus: this.state.year ? '10.000' : '12.000', per: '/ hó', bnote: this.state.year ? 'évente egyben: 50.000 Ft' : 'havonta fizetve', pnote: this.state.year ? 'évente egyben: 120.000 Ft' : 'havonta fizetve', setMonth: h.setMonth, setYear: h.setYear, spot: h.spot,
accent: this.props.accent ?? '#9CC8FF', selName: p[0], selMeta: p[1],
status: this.state.sent === 'ok' ? 'Megkaptuk! 48 órán belül jelentkezünk.' : this.state.sent === 'err' ? 'Most nem sikerült elküldeni. Hívj minket: +36 20 941 1055, vagy írj: contact@webszovo.hu' : '',
setRoot: h.setRoot, setHx: h.setHx, setSt: h.setSt, setForm: h.setForm,
down: h.down, move: h.move, up: h.up, prev: h.prev, next: h.next, fmove: h.fmove, fleave: h.fleave, choose: h.choose, send: h.send
};
}
}

document.addEventListener('DOMContentLoaded', function () {
  var c = new Component({ accent: '#9CC8FF' });
  var v = c.renderVals();
  document.querySelectorAll('[data-ref]').forEach(function (el) { var f = v[el.getAttribute('data-ref')]; if (f) f(el); });
  document.querySelectorAll('*').forEach(function (el) {
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name.indexOf('data-on-') === 0) { var f = v[a.value]; if (f) el.addEventListener(a.name.slice(8), f); }
    }
  });
  c._render();
  c.componentDidMount();
  // Phone "Részletek" toggles (hidden on desktop by CSS)
  document.querySelectorAll('.more').forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); });
  });
  // In-page links: drop the href after load so the browser shows no URL in the
  // bottom-left corner on hover. The HTML keeps the href for no-JS and crawlers.
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    a.removeAttribute('href');
    a.setAttribute('role', 'link');
    a.setAttribute('tabindex', '0');
    a.style.cursor = 'pointer';
    var go = function () { var t = document.getElementById(id); if (t) t.scrollIntoView(); };
    a.addEventListener('click', go);
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  });
});
