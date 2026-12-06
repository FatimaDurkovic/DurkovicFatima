/* ------------------------------------------------------------------
   INTRO — "Hello, I am ______."

   A small timeline (no library) drives a canvas that cycles through
   identities, breaks them into mosaic blocks as it speeds up, then
   resolves into the name. Everything is drawn with requestAnimationFrame.

   The mosaic is real pixelation: each word is drawn at full resolution,
   shrunk to a tiny canvas (which averages the pixels) and drawn back up
   with smoothing off. Horizontal bands of the word each get their own
   block size and offset, so letters break into rectangles of different
   sizes instead of one uniform filter.

   Timeline (ms from start)
     0–1000     "Hello, I am" + blinking underscore
     1000–3000  identities at a readable pace, vertical entry + blur
     3000–5000  accelerating; mosaic, fragments, afterimages, smears
     ~5000–5600 rapid deceleration
     NAME_T     name locks in and resolves from big blocks to sharp
     +450       "this is my site!"   +1350  "scroll down."

   Plays once per page load, only if the page opens on the home view.
   prefers-reduced-motion shows the final frame straight away.
------------------------------------------------------------------- */
(function(){
'use strict';
var root = document.getElementById('intro');
if(!root) return;
var cv = document.getElementById('introCv'), ctx = cv.getContext('2d');
var copy = document.getElementById('introCopy');
var sheet = document.getElementById('sheet');
var header = document.querySelector('.top');
var home = document.getElementById('v-home');
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FONT = "'Bricolage Grotesque','Helvetica Neue',Arial,sans-serif";
var NAME = 'Fatima Durkovic.';
var COND = 0.8;                 /* horizontal condensing, matches --cond in CSS */
var TRACK = -0.035;             /* letter-spacing in em, matches CSS */

var IDS = ['an artist','a scientist','a programmer','a philosopher','an animator','a researcher',
  'a designer','a biologist','a storyteller','an entrepreneur','an illustrator','a developer',
  'an inventor','a student','a filmmaker','a creative technologist','a human','a work in progress',
  'a pathobiologist','a translator','a collage maker','a night owl','a cell counter','a question mark',
  'a caregiver','a beginner'];

/* ---------------- layout ---------------- */
var dpr = 1, W = 0, H = 0, S = 0, base = 0, cache = {};
function measureS(){
  var m = document.createElement('canvas').getContext('2d');
  m.font = '800 100px '+FONT;
  if('letterSpacing' in m) m.letterSpacing = (TRACK*100)+'px';
  var w = m.measureText(NAME).width * COND / 100;          /* width per px of font size */
  var avail = copy.clientWidth;
  return Math.max(28, Math.min(avail / w * 0.985, innerHeight * 0.19, 210));
}
function layout(){
  S = measureS();
  root.style.setProperty('--S', S.toFixed(2)+'px');
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  var r = cv.getBoundingClientRect();
  W = Math.max(1, Math.round(r.width * dpr));
  H = Math.max(1, Math.round(S * 1.8 * dpr));
  cv.width = W; cv.height = H;
  base = Math.round((0.4 + 0.865) * S * dpr);               /* alphabetic baseline inside the canvas */
  cache = {};
  if(header) document.documentElement.style.setProperty('--hdr', header.offsetHeight+'px');
}

/* one canvas per word, white on transparent, condensed and fitted to width */
function word(txt, weight){
  var k = txt+'|'+weight;
  if(cache[k]) return cache[k];
  var c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d');
  x.font = weight+' '+(S*dpr)+'px '+FONT;
  if('letterSpacing' in x) x.letterSpacing = (TRACK*S*dpr)+'px';
  var m = x.measureText(txt).width, sx = COND;
  if(m*sx > W) sx = W/m;                                     /* long identities squeeze tighter */
  x.setTransform(sx,0,0,1,0,0);
  x.fillStyle = '#fff';
  x.fillText(txt, 0, base);
  c._w = m*sx;
  return (cache[k] = c);
}

/* shrink a word to blocks of size s (device px); returns the small canvas */
var tiny = document.createElement('canvas'), tx = tiny.getContext('2d');
function shrink(src, s){
  var w = Math.max(1, Math.ceil(W/s)), h = Math.max(1, Math.ceil(H/s));
  if(tiny.width !== w || tiny.height !== h){ tiny.width = w; tiny.height = h; } else tx.clearRect(0,0,w,h);
  tx.imageSmoothingEnabled = true;
  tx.drawImage(src, 0, 0, w, h);
  return tiny;
}
/* draw src as a mosaic of block size s, limited to the band y..y+h, offset by dx,dy */
function mosaicBand(src, s, y, h, dx, dy, a){
  ctx.globalAlpha = a;
  if(s < 1.5){ ctx.drawImage(src, 0, y, W, h, dx, y+dy, W, h); return; }
  var t = shrink(src, s);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(t, 0, y/s, t.width, h/s, dx, y+dy, t.width*s, h);
  ctx.imageSmoothingEnabled = true;
}

/* ---------------- timeline ---------------- */
var EV = [], NAME_T = 0;
function schedule(){
  var t = 1000, i = 0;
  function push(ms){ EV.push({t:t, w:IDS[i % IDS.length]}); i++; t += ms; }
  while(t < 3000) push(340);                                          /* exploration */
  while(t < 5000){ var q = (t-3000)/2000; push(Math.max(42, 250 - 210*Math.pow(q, .7))); }  /* acceleration */
  [55, 75, 105, 150, 210].forEach(push);                              /* deceleration */
  NAME_T = t;
  EV.push({t:t, w:NAME, name:true});
}
function intensity(t){
  if(t < 3000) return 0;
  if(t < 5000) return Math.pow((t-3000)/2000, 1.5);
  if(t < NAME_T) return 1;
  var k = Math.min(1, (t-NAME_T)/650);
  return Math.pow(1-k, 2);
}
function ease(k){ return 1 - Math.pow(1-k, 3); }
function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }

/* ---------------- effects state ---------------- */
var bands = [], bandsAt = -1e9, bits = [], lastIdx = -1, trail = [];
function makeBands(I){
  bands = [];
  var y = 0;
  while(y < H){
    var h = Math.round(H * (0.05 + Math.random() * 0.22));
    var pix = Math.random() < I * 0.9;
    bands.push({
      y: y, h: Math.min(h, H-y),
      s: pix ? Math.round(dpr * (3 + Math.pow(Math.random(), .8) * (6 + I * 40))) : 1,
      dx: Math.random() < I * 0.45 ? Math.round((Math.random()-.5) * I * 0.16 * W) : 0
    });
    y += h;
  }
}
/* letters breaking into rectangular blocks: sample where the word is filled */
function spawnBits(src, I, t){
  var g = Math.round(10 * dpr), sm = shrink(src, g);
  var d = tx.getImageData(0, 0, sm.width, sm.height).data, cells = [];
  for(var i = 0; i < d.length; i += 4) if(d[i+3] > 110) cells.push(i/4);
  var n = Math.round(I * 26);
  for(var k = 0; k < n && cells.length; k++){
    var c = cells[(Math.random()*cells.length)|0], cx = (c % sm.width) * g, cy = ((c / sm.width)|0) * g;
    bits.push({x:cx, y:cy, w:g*(.5+Math.random()*1.8), h:g*(.35+Math.random()*1.1),
      vx:(Math.random()-.5) * I * 1.6 * dpr, vy:(Math.random()-.65) * .5 * dpr, t0:t, life:110+Math.random()*260});
  }
  if(bits.length > 220) bits.splice(0, bits.length-220);
}

/* ---------------- drawing ---------------- */
function drawFrame(t){
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0,0,W,H);

  if(t < EV[0].t){                                       /* intro: blinking underscore */
    if(Math.floor(t/420) % 2 === 0) ctx.drawImage(word('_', 400), 0, 0);
    return;
  }
  var i = 0; while(i+1 < EV.length && EV[i+1].t <= t) i++;
  var ev = EV[i], prev = EV[i-1], next = EV[i+1];
  var I = intensity(t);
  var src = word(ev.w, ev.name ? 800 : 400);

  if(i !== lastIdx){                                     /* a new identity arrives */
    lastIdx = i;
    if(prev) trail.unshift({w:prev.w, x:(Math.random()-.5)*0.04*W});
    if(trail.length > 3) trail.length = 3;
    if(I > .2) spawnBits(src, I, t);
    bandsAt = -1e9;
  }
  if(t - bandsAt > 55 + (1-I)*80){ makeBands(I); bandsAt = t; }

  var span = next ? next.t - ev.t : 400;
  var enter = ev.name ? 120 : Math.max(35, Math.min(160, span * .7));
  var e = ease(clamp((t - ev.t) / enter));
  var lift = S * dpr * .55;
  var y = (1-e) * lift;                                  /* enters from below */
  var jx = I > .4 ? Math.round((Math.random()-.5) * I * 5 * dpr) : 0;

  /* afterimages of the last few identities */
  if(!ev.name || t - NAME_T < 500){
    var fade = ev.name ? 1 - (t-NAME_T)/500 : 1;
    trail.forEach(function(tr, k){
      var a = (.26 - k*.07) * Math.max(I, .12 * (1-e)) * fade;
      if(a > .01) mosaicBand(word(tr.w, 400), I > .3 ? Math.round(dpr*(8+I*18)) : 1, 0, H, tr.x, -lift*.12*(k+1)*I, a);
    });
  }
  /* outgoing word, smeared upward */
  if(prev && e < 1){
    var ps = word(prev.w, 400);
    for(var m = 0; m < 3; m++) mosaicBand(ps, 1, 0, H, 0, y - lift - m*lift*.12*(1-e), (1-e)*(.55 - m*.15));
  }
  /* directional motion blur on the incoming word */
  var blur = (1-e) * .5 + I * .35;
  if(blur > .04){
    for(var b = 1; b <= 4; b++) mosaicBand(src, 1, 0, H, jx, y + b * lift * .07 * blur, .14 * blur);
  }

  /* the word itself */
  if(ev.name){
    var k = clamp((t - NAME_T) / 650);                   /* resolve: big blocks → sharp */
    var s = Math.max(1, Math.round(dpr * 42 * Math.pow(1-ease(k), 1.4)));
    if(I > .05){
      bands.forEach(function(bd){ mosaicBand(src, Math.max(s, bd.s*(1-k)), bd.y, bd.h, Math.round(bd.dx*(1-k)), y, 1); });
    } else mosaicBand(src, s, 0, H, 0, y, 1);
  } else if(I > .05){
    bands.forEach(function(bd){ mosaicBand(src, bd.s, bd.y, bd.h, bd.dx + jx, y, 1); });
    if(I > .72 && Math.random() < (I-.72)*1.6) mosaicBand(src, Math.round(dpr*(30+I*30)), 0, H, jx, y, 1);   /* moments of illegibility */
  } else {
    mosaicBand(src, 1, 0, H, 0, y, 1);
  }
  ctx.globalAlpha = 1;

  /* loose blocks */
  ctx.fillStyle = '#fff';
  bits = bits.filter(function(p){
    var age = t - p.t0; if(age > p.life) return false;
    ctx.globalAlpha = 1 - age/p.life;
    ctx.fillRect(p.x + p.vx*age, p.y + p.vy*age, p.w, p.h);
    return true;
  });
  ctx.globalAlpha = 1;

  /* digital displacement: copy a strip of the canvas sideways */
  if(Math.random() < I * .3){
    var sy = Math.random() * H, sh = H * (.02 + Math.random()*.09);
    ctx.drawImage(cv, 0, sy, W, sh, (Math.random()-.5) * I * .3 * W, sy, W, sh);
  }
}
/* the settled name; once scrolled, it slowly pixelates again as the sheet covers it */
function drawName(p){
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0,0,W,H);
  var s = RM ? 1 : Math.max(1, Math.round(dpr * 34 * Math.pow(clamp(p*1.25), 2)));
  mosaicBand(word(NAME, 800), s, 0, H, 0, 0, 1);
}

/* ---------------- play ---------------- */
var done = false, t0 = 0, revealed = 0, run = 0;
function finish(){
  run++;                                  /* stops any loop still running */
  done = true;
  root.classList.add('show-site','show-scroll');
  drawName(progress());
}
/* each play gets its own loop; a newer play makes older loops stop */
function play(){
  if(RM){ finish(); return; }
  var my = ++run;
  EV.length = 0; schedule();
  bands = []; bandsAt = -1e9; bits = []; lastIdx = -1; trail = [];
  done = false; revealed = 0;
  root.classList.remove('show-site','show-scroll');
  root.classList.add('playing');
  t0 = performance.now();
  requestAnimationFrame(function loop(now){ if(my === run && tick(now)) requestAnimationFrame(loop); });
}
/* returns true while another frame is needed */
function tick(now){
  var t = now - t0;
  if(revealed < 1 && t >= NAME_T + 450){ root.classList.add('show-site'); revealed = 1; }
  if(revealed < 2 && t >= NAME_T + 1350){ root.classList.add('show-scroll'); revealed = 2; }
  if(t >= NAME_T + 700){
    if(!done){ done = true; drawName(progress()); }
    return revealed < 2;
  }
  drawFrame(t);
  return true;
}
function fontsReady(){
  if(!document.fonts || !document.fonts.load) return Promise.resolve();
  var f = Promise.all([document.fonts.load('400 100px "Bricolage Grotesque"'), document.fonts.load('800 100px "Bricolage Grotesque"')]);
  return Promise.race([f, new Promise(function(r){ setTimeout(r, 1200); })]);
}

/* ---------------- scroll: the sheet slides over the blue ---------------- */
var lastP = -1, ticking = false;
function progress(){
  if(!sheet || home.hidden) return 1;
  var top = sheet.getBoundingClientRect().top;
  return clamp(1 - top / innerHeight);
}
var drifts = Array.prototype.slice.call(document.querySelectorAll('[data-drift]'));
function onScroll(){
  ticking = false;
  if(home.hidden){ header.classList.remove('on-blue'); return; }
  var p = progress();
  var sheetTop = sheet.getBoundingClientRect().top;
  header.classList.toggle('on-blue', sheetTop > header.offsetHeight);
  if(!RM && p !== lastP){
    root.style.setProperty('--p', p.toFixed(4));
    if(done && p < 1) drawName(p);
    lastP = p;
  }
  if(!RM) drifts.forEach(function(el){
    var r = el.getBoundingClientRect(), v = clamp((innerHeight - r.top) / (innerHeight * .6));
    el.style.transform = 'translateX('+((1-v) * +el.getAttribute('data-drift'))+'vw)';
  });
}
function requestScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }
addEventListener('scroll', requestScroll, {passive:true});
addEventListener('hashchange', function(){ setTimeout(requestScroll, 260); setTimeout(requestScroll, 600); });

var rs;
addEventListener('resize', function(){
  clearTimeout(rs);
  rs = setTimeout(function(){ layout(); if(done) drawName(progress()); requestScroll(); }, 120);
});

/* ---------------- start ---------------- */
var h = location.hash.replace(/^#/, '');
var opensOnIntro = (h === '' || h === 'home');
layout();
requestScroll();
var ready = false, pending = false;
fontsReady().then(function(){
  layout();
  ready = true;
  if(pending || (opensOnIntro && !RM)) play(); else finish();
});
/* the router calls this when a visitor returns to the top of the index */
window.Intro = {play: function(){ if(ready) play(); else pending = true; }};
})();
