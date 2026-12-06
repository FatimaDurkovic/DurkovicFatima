/* ------------------------------------------------------------------
   GRAPHICS — original, seeded SVG marks drawn in currentColor.

   Markup:  <span class="g" data-g="TYPE" data-seed="N"></span>

   thorn    branching stem with thorns (hand-drawn feel)
   burst    irregular starburst
   cells    a loose cluster of cell silhouettes with nuclei
   radial   concentric instrument dial: rings, ticks, spokes
   rabbit   small rabbit silhouette built from dots

   Lines carry class "ln"; inside a .g.draw element they are drawn on
   when scrolled into view (SVG stroke-dash animation).
------------------------------------------------------------------- */
window.Graphics = (function(){
'use strict';
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function f(n){ return n.toFixed(1); }
function svg(vb, body){ return '<svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+body+'</svg>'; }
function smooth(pts){                       /* closed Catmull-Rom → cubic Bézier */
  var n = pts.length, d = 'M'+f(pts[0][0])+' '+f(pts[0][1]);
  for(var i = 0; i < n; i++){
    var p0 = pts[(i-1+n)%n], p1 = pts[i], p2 = pts[(i+1)%n], p3 = pts[(i+2)%n];
    d += 'C'+f(p1[0]+(p2[0]-p0[0])/6)+' '+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+' '+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+' '+f(p2[1]);
  }
  return d+'Z';
}

function thorn(seed){
  var R = rng(seed), out = '';
  function branch(x, y, ang, len, width, depth){
    var segs = 7 + (R()*5|0), pts = [[x, y]], a = ang;
    for(var i = 0; i < segs; i++){
      a += (R() - .5) * .5;
      x += Math.cos(a) * len/segs; y += Math.sin(a) * len/segs;
      pts.push([x, y]);
      if(i > 0 && R() < .75){                             /* a thorn */
        var side = (i % 2 ? 1 : -1), ta = a + side * (0.9 + R()*.5), tl = width * (2.4 + R()*2.6);
        var bx = x - Math.cos(a) * width*1.3, by = y - Math.sin(a) * width*1.3;
        out += '<path d="M'+f(bx)+' '+f(by)+'L'+f(x+Math.cos(ta)*tl)+' '+f(y+Math.sin(ta)*tl)+'L'+f(x)+' '+f(y)+'Z" fill="currentColor"/>';
      }
      if(depth > 0 && i > 1 && R() < .28) branch(x, y, a + (R() < .5 ? -1 : 1) * (.6 + R()*.5), len * (.35 + R()*.25), width * .7, depth - 1);
    }
    var d = 'M'+pts.map(function(p){ return f(p[0])+' '+f(p[1]); }).join('L');
    out += '<path class="ln" d="'+d+'" fill="none" stroke="currentColor" stroke-width="'+f(width)+'" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  branch(10, 190, -.35 - R()*.25, 360, 3.2, 2);
  return svg('0 0 400 220', out);
}

function burst(seed){
  var R = rng(seed), n = 11 + (R()*7|0), pts = [];
  for(var i = 0; i < n*2; i++){
    var a = i / (n*2) * Math.PI*2 + (R() - .5) * .12;
    var r = i % 2 ? 22 + R()*16 : 62 + R()*36;
    pts.push([100 + Math.cos(a)*r, 100 + Math.sin(a)*r]);
  }
  return svg('0 0 200 200', '<path d="M'+pts.map(function(p){ return f(p[0])+' '+f(p[1]); }).join('L')+'Z" fill="currentColor"/>');
}

function blob(R, cx, cy, r, k, j){
  var pts = [];
  for(var i = 0; i < k; i++){ var a = i/k*Math.PI*2, rr = r * (1 - j/2 + R()*j); pts.push([cx + Math.cos(a)*rr, cy + Math.sin(a)*rr*.9]); }
  return smooth(pts);
}
function cells(seed){
  var R = rng(seed), out = '', placed = [];
  for(var t = 0; t < 60 && placed.length < 9; t++){
    var r = 26 + R()*30, x = 40 + R()*320, y = 40 + R()*220, ok = true;
    placed.forEach(function(p){ if(Math.hypot(p[0]-x, p[1]-y) < (p[2]+r)*.92) ok = false; });
    if(!ok) continue;
    placed.push([x, y, r]);
    out += '<path class="ln" d="'+blob(R, x, y, r, 9 + (R()*5|0), .32)+'" fill="none" stroke="currentColor" stroke-width="1.4"/>';
    out += '<path d="'+blob(R, x + (R()-.5)*r*.3, y + (R()-.5)*r*.3, r*.38, 7, .3)+'" fill="currentColor" opacity=".85"/>';
  }
  return svg('0 0 400 300', out);
}

function radial(seed){
  var R = rng(seed), out = '', c = 150;
  [140, 118, 96, 70, 46, 22].forEach(function(r, i){
    out += '<circle class="ln" cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke="currentColor" stroke-width="'+(i === 0 ? 1.6 : .9)+'"'+(i === 2 ? ' stroke-dasharray="2 5"' : '')+'/>';
  });
  for(var i = 0; i < 120; i++){
    var a = i/120*Math.PI*2, r1 = 140, r2 = i % 10 ? 133 : 124;
    out += '<line x1="'+f(c+Math.cos(a)*r1)+'" y1="'+f(c+Math.sin(a)*r1)+'" x2="'+f(c+Math.cos(a)*r2)+'" y2="'+f(c+Math.sin(a)*r2)+'" stroke="currentColor" stroke-width=".8"/>';
  }
  for(var s = 0; s < 12; s++){
    var b = s/12*Math.PI*2 + R()*.04;
    out += '<line class="ln" x1="'+f(c+Math.cos(b)*22)+'" y1="'+f(c+Math.sin(b)*22)+'" x2="'+f(c+Math.cos(b)*96)+'" y2="'+f(c+Math.sin(b)*96)+'" stroke="currentColor" stroke-width=".7"/>';
  }
  for(var k = 0; k < 18; k++){ var e = k/18*Math.PI*2; out += '<circle cx="'+f(c+Math.cos(e)*107)+'" cy="'+f(c+Math.sin(e)*107)+'" r="'+f(2 + (k%3))+'" fill="currentColor"/>'; }
  out += '<circle cx="'+c+'" cy="'+c+'" r="4" fill="currentColor"/>';
  return svg('0 0 300 300', out);
}

var RABBIT = [
  '...##..##...',
  '...##..##...',
  '...##..##...',
  '...##..##...',
  '..########..',
  '.##########.',
  '.###.##.###.',
  '.##########.',
  '..########..',
  '...######...',
  '..########..',
  '.##########.',
  '############',
  '############',
  '.###....###.'
];
function rabbit(){
  var out = '';
  RABBIT.forEach(function(row, y){ for(var x = 0; x < row.length; x++) if(row[x] === '#') out += '<circle cx="'+(x*10+5)+'" cy="'+(y*10+5)+'" r="3.6" fill="currentColor"/>'; });
  return svg('0 0 120 150', out);
}

var MAKERS = {thorn:thorn, burst:burst, cells:cells, radial:radial, rabbit:rabbit};
var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('drawn'); io.unobserve(e.target); } });
}, {threshold:.3}) : null;

function mount(el){
  var m = MAKERS[el.getAttribute('data-g')]; if(!m || el.firstChild) return;
  el.innerHTML = m(+(el.getAttribute('data-seed') || 1));
  if(el.classList.contains('draw')){
    Array.prototype.forEach.call(el.querySelectorAll('.ln'), function(p){ p.setAttribute('pathLength', '1'); });
    if(io) io.observe(el); else el.classList.add('drawn');
  }
}
function scan(root){ Array.prototype.forEach.call((root || document).querySelectorAll('[data-g]'), mount); }
return {scan:scan, mount:mount};
})();
