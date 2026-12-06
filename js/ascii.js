/* ASCII + generative graphics. All lightweight, no dependencies.
   Everything animated here respects prefers-reduced-motion and pauses
   when offscreen or when the tab is hidden. */
(function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* run fn(t) ~20fps only while el is visible */
function loop(el, fn, fps){
  var vis = true, last = 0, step = 1000/(fps||20);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){ vis = e[0].isIntersecting; }, {rootMargin:'80px'}).observe(el);
  }
  function tick(ts){
    if(vis && !document.hidden && ts-last>=step){ last=ts; fn(ts/1000); }
    requestAnimationFrame(tick);
  }
  fn(0);
  if(!RM) requestAnimationFrame(tick);
}

/* ---------- rotating ASCII sphere ---------- */
var RAMPS = [' .:-=+*#%@', ' .\'`^",:;Il!i><~+_-?]}{1)(|', ' .oO0@', ' ·∙•●'];
window.asciiSphere = function(pre, opts){
  opts = opts||{};
  var W = opts.w||44, H = opts.h||22, ri = 0, mx = 0, my = 0;
  pre.addEventListener('click', function(){ ri=(ri+1)%RAMPS.length; if(RM) draw(0); });
  window.addEventListener('pointermove', function(e){
    mx = (e.clientX/innerWidth-.5); my=(e.clientY/innerHeight-.5);
  }, {passive:true});
  function draw(t){
    var ramp = RAMPS[ri], n = ramp.length-1, out = '', rot = t*.5 + mx*1.2, tilt = .35 + my*.5;
    var ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(rot), sr = Math.sin(rot);
    for(var j=0;j<H;j++){
      for(var i=0;i<W;i++){
        var x = (i-W/2+.5)/(W/2), y = (j-H/2+.5)/(H/2);
        var d = x*x + y*y;
        if(d>1){ out+=' '; continue; }
        var z = Math.sqrt(1-d);
        var x1 = x*cr + z*sr, z1 = -x*sr + z*cr;
        var y1 = y*ct - z1*st, z2 = y*st + z1*ct;
        var lon = Math.atan2(x1,z2), lat = Math.asin(Math.max(-1,Math.min(1,y1)));
        var tex = Math.sin(lon*7)*Math.sin(lat*9);
        var spot = tex>.72 ? .35 : 0;
        var light = Math.max(0, x*-.35 + y*-.45 + z*.82);
        var v = Math.min(1, light*.95 + spot + (Math.abs(Math.sin(lon*14))<.05?.12:0));
        out += ramp.charAt(Math.max(0,Math.min(n, Math.round(v*n))));
      }
      out += '\n';
    }
    pre.textContent = out;
  }
  loop(pre, draw, 18);
};

/* ---------- DNA helix (vertical, scrolling) ---------- */
window.asciiHelix = function(pre, opts){
  opts = opts||{};
  var H = opts.h||14, A = opts.a||9;
  loop(pre, function(t){
    var out='';
    for(var r=0;r<H;r++){
      var p = r*.62 + t*1.6, s = Math.sin(p), c = Math.cos(p);
      var x1 = Math.round(A + s*A), x2 = Math.round(A - s*A);
      var row = new Array(2*A+3).join(' ').split('');
      var lo = Math.min(x1,x2), hi = Math.max(x1,x2);
      if(Math.abs(s) < .85){ for(var k=lo+1;k<hi;k++) row[k] = (k%2?'-':'='); }
      row[x1] = c>0 ? 'O' : 'o';
      row[x2] = c>0 ? 'o' : 'O';
      out += row.join('') + '\n';
    }
    pre.textContent = out;
  }, 14);
};

/* ---------- seeded random ---------- */
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* ---------- CytoQuant: schematic cell field (illustration, not a result) ---------- */
window.cellField = function(canvas){
  var ctx = canvas.getContext('2d'), R = rng(7), cells = [], mouse = null, W=0, H=0, dpr=1, lastT=0;
  var blue = '#3568C9', ink = '#171717';
  function layout(){
    var b = canvas.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio||1);
    W = Math.max(280,b.width); H = Math.max(180,b.height);
    canvas.width = W*dpr; canvas.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    R = rng(7); cells = [];
    var n = Math.round(W*H/9000);
    for(var i=0;i<n*4 && cells.length<n;i++){
      var r = 12 + R()*20, x = r+R()*(W-2*r), y = r+R()*(H-2*r), ok = true;
      for(var k=0;k<cells.length;k++){ var c=cells[k]; if(Math.hypot(c.x-x,c.y-y) < c.r+r+4){ok=false;break;} }
      if(ok) cells.push({x:x,y:y,r:r,nuc:r*(.35+R()*.2),a:R()*6.28,id:cells.length+1});
    }
    draw(lastT);
  }
  function draw(t){
    lastT = t;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = 'rgba(36,36,33,.16)';
    for(var y=8;y<H;y+=16) for(var x=8;x<W;x+=16) ctx.fillRect(x,y,1.5,1.5);
    var scan = RM ? -1 : (t*60) % (W+80) - 40;
    for(var i=0;i<cells.length;i++){
      var c = cells[i], d = mouse ? Math.hypot(mouse.x-c.x, mouse.y-c.y) : 1e9;
      var hot = d < c.r+46 || Math.abs(c.x - scan) < 14;
      ctx.fillStyle = hot ? 'rgba(121,172,128,.32)' : 'rgba(36,36,33,.05)';
      ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r,c.r*.9,c.a,0,6.283); ctx.fill();
      ctx.strokeStyle = hot ? blue : 'rgba(36,36,33,.45)'; ctx.lineWidth = hot ? 1.6 : .8;
      ctx.setLineDash(hot ? [] : [2,3]);
      ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r,c.r*.9,c.a,0,6.283); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = hot ? blue : 'rgba(36,36,33,.5)';
      ctx.beginPath(); ctx.arc(c.x+Math.cos(c.a)*2,c.y+Math.sin(c.a)*2,c.nuc*.5,0,6.283); ctx.fill();
      if(hot){
        ctx.font = '10px ui-monospace,Menlo,monospace'; ctx.fillStyle = ink;
        ctx.fillText('C'+(c.id<10?'0':'')+c.id, c.x+c.r*.7, c.y-c.r*.8);
      }
    }
    if(scan>-1){ ctx.fillStyle='rgba(53,104,201,.35)'; ctx.fillRect(scan,0,1,H); }
  }
  canvas.addEventListener('pointermove', function(e){ var b=canvas.getBoundingClientRect(); mouse={x:e.clientX-b.left,y:e.clientY-b.top}; if(RM) draw(0); });
  canvas.addEventListener('pointerleave', function(){ mouse=null; if(RM) draw(0); });
  var rs; window.addEventListener('resize', function(){ clearTimeout(rs); rs=setTimeout(layout,120); });
  layout();
  loop(canvas, draw, 24);
};

/* ---------- ChromatoLab: schematic chromatogram (made up, NOT data) ---------- */
window.chromatogram = function(svg){
  var W = 900, H = 520, padL=44, padB=54, padT=28, padR=20;
  var peaks = [[.12,.14,.012],[.27,.58,.014],[.41,.30,.018],[.55,.86,.016],[.60,.34,.012],[.78,.50,.022]];
  function gs(x,m,s){ var d=(x-m)/s; return Math.exp(-.5*d*d); }
  function bl(x){ return .06 + .05*x + .008*Math.sin(x*18); }
  var pts=[], bpts=[], N=520, sc=(H-padB-padT)*.95;
  for(var i=0;i<=N;i++){
    var x=i/N, y=bl(x), px=padL + x*(W-padL-padR);
    bpts.push([px, H-padB-y*sc]);
    for(var k=0;k<peaks.length;k++) y += peaks[k][1]*gs(x,peaks[k][0],peaks[k][2]);
    pts.push([px, H-padB-y*sc]);
  }
  function path(a){ return 'M'+a.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('L'); }
  var s = '';
  for(var gx=0;gx<=10;gx++){ var X=padL+gx*(W-padL-padR)/10; s+='<line x1="'+X+'" y1="'+padT+'" x2="'+X+'" y2="'+(H-padB)+'" stroke="#171717" stroke-opacity=".12"/><line x1="'+X+'" y1="'+(H-padB)+'" x2="'+X+'" y2="'+(H-padB+6)+'" stroke="#171717"/>'; }
  for(var gy=0;gy<=5;gy++){ var Y=padT+gy*(H-padB-padT)/5; s+='<line x1="'+padL+'" y1="'+Y+'" x2="'+(W-padR)+'" y2="'+Y+'" stroke="#171717" stroke-opacity=".12"/>'; }
  s+='<line x1="'+padL+'" y1="'+(H-padB)+'" x2="'+(W-padR)+'" y2="'+(H-padB)+'" stroke="#171717"/><line x1="'+padL+'" y1="'+padT+'" x2="'+padL+'" y2="'+(H-padB)+'" stroke="#171717"/>';
  s+='<path d="'+path(bpts)+'" fill="none" stroke="#171717" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>';
  s+='<path class="trace" d="'+path(pts)+'" fill="none" stroke="#193DDC" stroke-width="2" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(RM?0:1)+'"/>';
  for(var q=0;q<peaks.length;q++){
    var p = pts[Math.round(peaks[q][0]*N)];
    s+='<line x1="'+p[0]+'" y1="'+(p[1]-8)+'" x2="'+p[0]+'" y2="'+(p[1]-24)+'" stroke="#171717"/><text x="'+p[0]+'" y="'+(p[1]-30)+'" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="12" fill="#171717">P'+(q+1)+'</text>';
  }
  s+='<text x="'+padL+'" y="'+(H-padB+30)+'" font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#171717">TIME →</text>';
  s+='<text x="'+(W-padR)+'" y="'+(H-padB+30)+'" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#171717">BASELINE - - -   SIGNAL ──</text>';
  s+='<text x="'+(padL+8)+'" y="'+(padT+14)+'" font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#171717">DETECTOR RESPONSE</text>';
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.innerHTML = s;
  var tr = svg.querySelector('.trace');
  if(!RM && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(e){ if(e[0].isIntersecting){ tr.style.transition='stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1)'; tr.style.strokeDashoffset=0; io.disconnect(); } },{threshold:.3});
    io.observe(svg);
  } else tr.style.strokeDashoffset = 0;
  setTimeout(function(){ tr.style.strokeDashoffset = 0; }, 4000);
};

/* ---------- PathoScape: concept strata (a diagram idea, NOT anatomy) ---------- */
window.strata = function(svg){
  var W=800,H=720,s='';
  for(var i=0;i<7;i++){
    var y0=140+i*70, d='M0 '+y0;
    for(var x=0;x<=W;x+=20){ d+='L'+x+' '+(y0+Math.sin(x*.012+i*.9)*(7+i*2)).toFixed(1); }
    s+='<path d="'+d+'" fill="none" stroke="#171717" stroke-width="'+(i%3===0?1.6:.8)+'" opacity="'+(.9-i*.08)+'"/>';
  }
  s+='<circle cx="400" cy="160" r="26" fill="#193DDC" fill-opacity=".85" stroke="#171717"/>';
  s+='<ellipse cx="402" cy="310" rx="46" ry="38" fill="#193DDC" fill-opacity=".35" stroke="#171717" stroke-dasharray="3 4"/>';
  s+='<ellipse cx="404" cy="470" rx="70" ry="56" fill="#193DDC" fill-opacity=".14" stroke="#171717" stroke-dasharray="2 6"/>';
  s+='<g font-family="ui-monospace,Menlo,monospace" font-size="12" fill="#171717"><text x="30" y="120">SURFACE</text><text x="30" y="690">DEPTH ↓</text><text x="560" y="160">STAGE I · concept</text><text x="560" y="312">STAGE II · concept</text><text x="560" y="472">STAGE III · concept</text></g>';
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.innerHTML=s;
};

/* ---------- hover dither on images ---------- */
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
window.addDither = function(wrap, hex){
  var img = wrap.querySelector('img'); if(!img || RM) return;
  var cv = document.createElement('canvas'); cv.className='d'; cv.setAttribute('aria-hidden','true'); wrap.appendChild(cv);
  var done=false;
  function run(){
    if(done) return; done=true;
    try{
      var w = 150, h = Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth));
      cv.width=w; cv.height=h; var c=cv.getContext('2d'); c.drawImage(img,0,0,w,h);
      var d=c.getImageData(0,0,w,h), a=d.data, r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
      for(var y=0;y<h;y++) for(var x=0;x<w;x++){
        var i=(y*w+x)*4, l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255, th=(BAYER[(y%4)*4+(x%4)]+.5)/16;
        if(l>th){ a[i]=238;a[i+1]=237;a[i+2]=231; } else { a[i]=r;a[i+1]=g;a[i+2]=b; }
        a[i+3]=255;
      }
      c.putImageData(d,0,0);
    }catch(e){ cv.remove(); }
  }
  wrap.addEventListener('pointerenter', function(){ if(img.complete) run(); else img.addEventListener('load',run,{once:true}); });
  wrap.addEventListener('focusin', function(){ if(img.complete) run(); });
};

/* ---------- pixel erase: the top image breaks into blocks under the cursor, then heals ---------- */
window.blockErase = function(wrap, topSrc){
  if(RM) return;
  var cv = document.createElement('canvas'); cv.className='er'; cv.setAttribute('aria-hidden','true'); wrap.appendChild(cv);
  var ctx = cv.getContext('2d'), top = new Image(), cells = new Map(), W=0, H=0, S=20, dpr=Math.min(2, window.devicePixelRatio||1), running=false;
  function hash(x,y){ return ((x*73856093)^(y*19349663))&255; }
  function size(){
    var b = wrap.getBoundingClientRect(); if(!b.width) return;
    W=b.width; H=b.height; cv.width=W*dpr; cv.height=H*dpr; S=Math.max(16,Math.round(W/22)); draw(performance.now());
  }
  function draw(now){
    if(!top.complete || !W) return;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.globalCompositeOperation='source-over'; ctx.clearRect(0,0,W,H);
    var sc = Math.max(W/top.width, H/top.height), w = top.width*sc, h = top.height*sc;
    ctx.drawImage(top,(W-w)/2,(H-h)/2,w,h);
    ctx.globalCompositeOperation='destination-out';
    cells.forEach(function(t,k){
      var age = now-t; if(age>2800){ cells.delete(k); return; }
      var p = k.split(','), x=+p[0], y=+p[1];
      if(age>1500 && hash(x,y)%2) return;
      ctx.fillRect(x*S,y*S,S,S);
    });
  }
  function frame(now){ draw(now); if(cells.size) requestAnimationFrame(frame); else running=false; }
  wrap.addEventListener('pointermove', function(e){
    var b = wrap.getBoundingClientRect(), px = Math.floor((e.clientX-b.left)/S), py = Math.floor((e.clientY-b.top)/S), now = performance.now();
    for(var y=-2;y<=2;y++) for(var x=-2;x<=2;x++) if(x*x+y*y<=5) cells.set((px+x)+','+(py+y), now);
    if(!running){ running=true; requestAnimationFrame(frame); }
  });
  top.onload = size; top.src = topSrc;
  window.addEventListener('resize', size);
};

/* ---------- draggable decorative stickers (never in the way of navigation) ---------- */
window.makeDraggable = function(el){
  var sx,sy,ox=0,oy=0,drag=false;
  el.addEventListener('pointerdown', function(e){ drag=true; sx=e.clientX-ox; sy=e.clientY-oy; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', function(e){ if(!drag) return; ox=e.clientX-sx; oy=e.clientY-sy; el.style.translate=ox+'px '+oy+'px'; });
  el.addEventListener('pointerup', function(){ drag=false; });
  el.addEventListener('pointercancel', function(){ drag=false; });
};
})();
