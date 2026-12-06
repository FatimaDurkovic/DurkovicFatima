/* Rendering, routing and interaction. Reads window.PROJECTS from projects.js. */
(function(){
'use strict';
var P = window.PROJECTS, CATS = window.CATS, SL = window.STATUS_LABEL, PAL = window.PALETTE;
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function byId(id){ for(var i=0;i<P.length;i++) if(P[i].id===id) return P[i]; }
function img(name){ return 'assets/art/'+name+'.webp'; }
function catLabels(p){ return p.cats.map(function(c){ return CATS[c]; }).join(' · '); }
function style(p){ return '--c1:'+(PAL[p.color]||PAL.blue); }
function ledFor(s){ return s==='in-development' ? 'amber' : (s==='paused' || s==='proposed' ? 'idle' : ''); }
function href(p){ return '#p-'+p.id; }
var SCI = function(p){ return p.cats.indexOf('science')>-1 || p.cats.indexOf('software')>-1; };

/* any image named in a project's images[] → its alt text */
var ALT = {};
P.forEach(function(p){ (p.images||[]).forEach(function(f,i){ if(!ALT[f] && p.alts) ALT[f] = p.alts[i]; }); });

/* representative preview for indexes */
var THUMB = {cytoquant:'assets/proj/cq-plate.webp', chromatolab:'assets/proj/cl-examples.webp', xeci:'assets/xeci/f2-wash.webp'};
function thumb(p){ return THUMB[p.id] || (p.images.length ? img(p.images[0]) : ''); }

/* ---------------- shared: metadata ---------------- */
function metaDl(p){
  return '<dt>No.</dt><dd>'+p.no+'</dd><dt>Field</dt><dd>'+esc(p.field)+'</dd><dt>Year</dt><dd>'+(p.year||'—')+'</dd><dt>Status</dt><dd>'+SL[p.status]+'</dd>'+
    (p.tools.length ? '<dt>Methods</dt><dd>'+esc(p.tools.join(', '))+'</dd>' : '');
}
function fillData(root){
  $$('[data-meta]', root).forEach(function(el){ el.innerHTML = metaDl(byId(el.getAttribute('data-meta'))); });
  $$('[data-blurb]', root).forEach(function(el){ el.textContent = byId(el.getAttribute('data-blurb')).blurb; });
  $$('[data-sub]', root).forEach(function(el){ el.textContent = byId(el.getAttribute('data-sub')).sub; });
  $$('[data-field]', root).forEach(function(el){ el.textContent = byId(el.getAttribute('data-field')).field; });
  $$('img[data-art]', root).forEach(function(el){ var n = el.getAttribute('data-art'); el.src = img(n); el.alt = ALT[n] || ''; });
}

/* ---------------- HOME ---------------- */
function renderDev(){
  var art = {pathoscape:'<svg class="strata" viewBox="0 0 800 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Concept diagram: layers with a lesion growing deeper in three stages."></svg>',
             neuroimmune:'<pre class="helix" aria-hidden="true"></pre>',
             pathophantom:'<span class="g" data-g="radial" data-seed="31"></span>'};
  $('#devList').innerHTML = ['neuroimmune','pathoscape','pathophantom'].map(function(id){
    var p = byId(id);
    return '<li class="dev-r"><span class="no">'+p.no+'</span><div><h3><a href="'+href(p)+'">'+esc(p.title)+'</a></h3>'+
      '<p class="tech kv"><span class="stamp">'+SL[p.status]+'</span><span>'+esc(p.field)+'</span><span>'+(p.year||'')+'</span></p></div>'+
      '<p>'+esc(p.blurb)+'</p><div class="art">'+art[id]+'</div></li>';
  }).join('');
  window.strata($('#devList .strata'));
  window.asciiHelix($('#devList .helix'), {h:12, a:9});
  var E = window.EXPLORING;
  function list(h, a){ return '<div><h3 class="tech">'+h+'</h3><ul>'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div>'; }
  $('#devNow').innerHTML = list('Current', E.now.concat(E.building)) + list('Learning', E.learning) + list('Next', E.seeking);
  $('#upd').textContent = E.updated;
}
function renderFilm(){
  var X = window.XECI;
  $('#film').innerHTML = X.names.map(function(n,i){
    return '<div class="fr" data-i="'+i+'"><img src="assets/xeci/f'+(i+1)+'-wash.webp" alt="" loading="lazy"><img src="assets/xeci/f'+(i+1)+'-line.webp" alt="" loading="lazy"><span>'+(i+1)+'</span></div>';
  }).join('');
}
function renderTix(){
  var p = byId('title-ix');
  $('#tixGrid').innerHTML = p.images.map(function(f,i){
    return '<a href="'+href(p)+'"><img src="'+img(f)+'" alt="'+esc(p.alts[i])+'" loading="lazy"><span>'+String(i+1).padStart(2,'0')+'</span></a>';
  }).join('');
}
function idxRow(p){
  return '<li class="idx-r"><a href="'+href(p)+'" data-peek="'+thumb(p)+'"><span class="tech">'+p.no+'</span><span class="t">'+esc(p.title)+'</span>'+
    '<span class="tech f">'+esc(p.field)+'</span><span class="tech y">'+(p.year||'—')+'</span><span class="tech s"><i class="led '+ledFor(p.status)+'" aria-hidden="true"></i>'+SL[p.status]+'</span></a></li>';
}
function renderCatalog(){ $('#catList').innerHTML = P.map(idxRow).join(''); }

/* ---------------- Xeci turntable (home) ---------------- */
function xeciTile(el, onFrame){
  if(!el) return;
  var w = el.querySelector('.xw'), l = el.querySelector('.xl'), k = 0, timer = null, hov = false;
  function show(i){ k = (i+6)%6; w.src = 'assets/xeci/f'+(k+1)+'-wash.webp'; l.src = 'assets/xeci/f'+(k+1)+'-line.webp'; if(onFrame) onFrame(k); }
  show(1);
  if(RM) return;
  function tick(){ if(!hov) show(k+1); }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){ if(e[0].isIntersecting){ if(!timer) timer = setInterval(tick, 300); } else { clearInterval(timer); timer = null; } }, {threshold:.2}).observe(el);
  } else timer = setInterval(tick, 300);
  var tile = el.closest('a');
  tile.addEventListener('pointermove', function(e){ hov = true; var r = el.getBoundingClientRect(); show(Math.floor(Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width))*6)); });
  tile.addEventListener('pointerleave', function(){ hov = false; });
}

/* ---------------- motion helpers ---------------- */
var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); revealIO.unobserve(e.target); } });
}, {threshold:.25, rootMargin:'0px 0px -8% 0px'}) : null;
function reveal(els, cls){
  els.forEach(function(el){ if(cls) el.classList.add(cls); if(RM || !revealIO) el.classList.add('in'); else revealIO.observe(el); });
}
function fitInline(root){            /* hand back the width a scaled inline word frees up */
  var dx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dx')) || .6;
  $$('.disp-i', root).forEach(function(el){
    el.style.marginRight = '0px';
    el.style.marginRight = (-el.offsetWidth * (1-dx))+'px';
  });
}

/* cursor preview on index rows */
function initPeek(root){
  var pk = $('#peek'), fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(!fine) return;
  root.addEventListener('pointerover', function(e){ var a = e.target.closest('[data-peek]'); if(!a || !a.getAttribute('data-peek')) return; pk.src = a.getAttribute('data-peek'); pk.classList.add('on'); });
  root.addEventListener('pointerout', function(e){ var a = e.target.closest('[data-peek]'); if(a && !a.contains(e.relatedTarget)) pk.classList.remove('on'); });
  root.addEventListener('pointermove', function(e){ pk.style.transform = 'translate('+(e.clientX+22)+'px,'+(e.clientY-60)+'px)'; });
}

/* section index + progress line */
function initChrome(){
  var idx = $('#secidx'), links = $$('#secidx a'), secs = $$('[data-sec]'), prog = $('.progress'), sheet = $('#sheet');
  var dark = {};
  function update(){
    var max = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty('--prog', max > 0 ? (scrollY / max).toFixed(4) : 0);
    if($('#v-home').hidden){ idx.classList.remove('show'); return; }
    idx.classList.toggle('show', sheet.getBoundingClientRect().top < innerHeight * .3);
    var cur = null, mid = innerHeight * .45;
    secs.forEach(function(s){ var r = s.getBoundingClientRect(); if(r.top <= mid && r.bottom > mid) cur = s.id; });
    var onInk = !!dark[cur];
    if(cur === 'research') onInk = $('.p-cl').getBoundingClientRect().top > mid;
    idx.classList.toggle('dark', onInk);
    links.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#'+cur); });
  }
  var t = false;
  addEventListener('scroll', function(){ if(!t){ t = true; requestAnimationFrame(function(){ t = false; update(); }); } }, {passive:true});
  addEventListener('resize', update);
  update();
  window.__chrome = update;
}

function buildHome(){
  fillData($('#v-home'));
  renderDev(); renderFilm(); renderTix(); renderCatalog();
  var frames = $$('#film .fr');
  xeciTile($('#xTile'), function(k){ frames.forEach(function(f,i){ f.classList.toggle('on', i===k); }); });
  window.Graphics.scan($('#v-home'));
  window.Halftone.scan($('#v-home'));
  reveal($$('.pl, .sc-f, .p-cl__fit, .contact-grid, .ani-turn'), 'rv');
  reveal($$('.trace'));
  reveal($$('.dev-r, .facts > div, .exp-r, .lead, .about-lede'), 'rise');
  fitInline($('#v-home'));
  initPeek($('#catList'));
}

/* ---------------- ARCHIVE ---------------- */
var filter = 'all', vmode = 'idx';
function matches(p){
  if(filter==='all') return true;
  if(filter==='in-development') return p.status==='in-development';
  return p.cats.indexOf(filter)>-1;
}
function renderFilters(){
  var f = [['all','All']].concat(Object.keys(CATS).map(function(k){ return [k,CATS[k]]; })).concat([['in-development','In development']]);
  $('#filters').innerHTML = f.map(function(x){ return '<button class="tbtn" data-f="'+x[0]+'" aria-pressed="'+(filter===x[0])+'">'+esc(x[1])+'</button>'; }).join('');
}
function renderArchive(){
  var list = P.filter(matches);
  $('#count').textContent = list.length+' of '+P.length+' entries';
  if(!list.length){ $('#arch').innerHTML = '<p class="empty tech">No entries in this category.</p>'; return; }
  if(vmode==='gal'){
    $('#arch').innerHTML = '<div class="plates">'+list.map(function(p){
      var th = p.id==='xeci' ? '<div class="th xth"><img src="assets/xeci/f2-wash.webp" alt="" loading="lazy"><img src="assets/xeci/f2-line.webp" alt="" loading="lazy"></div>'
             : thumb(p) ? '<div class="th"><img src="'+thumb(p)+'" alt="" loading="lazy"></div>' : '<div class="th gen"><span>'+p.no+'</span></div>';
      return '<a class="plate-c" href="'+href(p)+'">'+th+'<p class="tech">'+p.no+' · '+esc(p.field)+'</p><h3>'+esc(p.title)+'</h3><p class="tech">'+SL[p.status]+(p.year?' · '+p.year:'')+'</p></a>';
    }).join('')+'</div>';
  } else {
    $('#arch').innerHTML = '<ol class="idx-list">'+list.map(idxRow).join('')+'</ol>';
  }
}
function initArchive(){
  renderFilters(); renderArchive(); initPeek($('#arch'));
  $('#filters').addEventListener('click', function(e){
    var b = e.target.closest('button[data-f]'); if(!b) return;
    filter = b.getAttribute('data-f'); renderFilters(); renderArchive();
  });
  function setMode(m){ vmode = m; $('#vIdx').setAttribute('aria-pressed', m==='idx'); $('#vGal').setAttribute('aria-pressed', m==='gal'); renderArchive(); }
  $('#vIdx').addEventListener('click', function(){ setMode('idx'); });
  $('#vGal').addEventListener('click', function(){ setMode('gal'); });
}

/* ---------------- PROJECT / CASE STUDY ---------------- */
function artHeader(p){
  if(p.id==='cytoquant') return '<div class="cs-art cs-real" style="background:#0b1320"><div class="ht" data-ht="light" data-ht-resolve="view"><img src="assets/proj/cq-hero.webp" width="1068" height="396" alt="A held-out fluorescence test image with 119 annotated nuclei. Left: ground-truth outlines. Right: pipeline output, with correct nuclei in cyan, false positives in magenta and missed nuclei in yellow."></div><span class="tag tech">Real output · BBBC039 test image K01_s5_w1A · ground truth left, pipeline right</span></div>';
  if(p.id==='chromatolab') return '<div class="cs-art cs-real trace" style="background:#fff;padding:20px"><div class="trace-img"><img src="assets/proj/cl-hero.webp" width="1600" height="552" alt="A simulated chromatogram with eight shaded peaks, two of them overlapping, above a dashed line showing the true baseline."></div><span class="tag tech">Simulated chromatogram · true areas and baseline known</span></div>';
  if(p.id==='pathoscape') return '<div class="cs-art" style="background:var(--powder)"><svg id="csArt" role="img" aria-label="Concept diagram of skin-like layers with a lesion growing deeper in three stages." style="width:100%;display:block;max-height:66vh"></svg><span class="tag tech">Concept sketch · not anatomy</span></div>';
  if(p.id==='neuroimmune') return '<div class="cs-art" style="padding:28px 0;text-align:center;background:#fff"><pre id="csArt" aria-hidden="true" style="font-family:var(--mono);font-size:14px;line-height:1.05;color:var(--cobalt);display:inline-block;text-align:left"></pre><span class="tag tech">Decorative helix</span></div>';
  if(p.id==='pathophantom') return '<div class="cs-art" style="padding:24px 0;text-align:center;background:var(--ink);color:var(--powder)"><span class="g draw" data-g="radial" data-seed="31" style="width:min(420px,70%);margin:0 auto"></span><span class="tag tech">Decorative instrument dial</span></div>';
  return '';
}
function initArtHeader(p){
  var el = $('#csArt'); if(!el) return;
  if(p.id==='pathoscape') window.strata(el);
  else if(p.id==='neuroimmune') window.asciiHelix(el,{h:18,a:12});
}
function xeciPage(){
  var X = window.XECI, modes = [['line','Line'],['colour','Colour'],['haze','Haze'],['ascii','ASCII']];
  var h = '<div class="xstage-w" style="grid-column:1/13">'+
    '<div class="xbar"><div class="xmodes" role="group" aria-label="Treatment">'+modes.map(function(m,i){ return '<button class="tbtn" data-m="'+m[0]+'" aria-pressed="'+(i===1)+'">'+m[1]+'</button>'; }).join('')+'</div>'+
    '<div class="xplay"><button class="tbtn" id="xPlay" aria-pressed="true">Turn</button></div></div>'+
    '<div class="xstage" id="xStage" tabindex="0" role="group" aria-roledescription="turntable" aria-label="Xeci turnaround. Drag, or use the left and right arrow keys, to turn her.">'+
      '<div class="xfig2" data-mode="colour"><img class="xw" alt=""><img class="xl" alt="" ><pre class="xa" aria-hidden="true"></pre></div>'+
    '</div>'+
    '<div class="xbar xb2"><input type="range" id="xRange" min="0" max="5" value="0" aria-label="Frame"><span class="tech" id="xCap" aria-live="polite"></span></div></div>';
  h += '<section class="cs-sec"><h2>Turnaround</h2><div class="c"><p>Six frames, one full turn.</p></div></section><div class="xstrip" id="xStrip">'+
    X.names.map(function(n,i){ return '<button class="xf" data-i="'+i+'" aria-label="Show frame '+(i+1)+', '+n+'"><span class="xfi"><img src="assets/xeci/f'+(i+1)+'-wash.webp" alt=""><img src="assets/xeci/f'+(i+1)+'-line.webp" alt=""></span><span class="tech">'+(i+1)+' · '+n+'</span></button>'; }).join('')+'</div>';
  h += '<section class="cs-sec"><h2>Four treatments</h2><div class="c"><ul class="feat plain"><li><span><b>Line.</b> The drawings as drawn.</span></li><li><span><b>Colour.</b> A blue wash, printed slightly off-register under the lines.</span></li><li><span><b>Haze.</b> The same, blurred out of focus.</span></li><li><span><b>ASCII.</b> Each frame sampled into text characters.</span></li></ul></div></section>';
  h += '<section class="cs-sec"><h2>Colour sheet</h2><div class="c"><p>The original colour reference: front and side views with their texture panels.</p></div></section><div class="cs-figs" style="grid-column:1/13"><figure><img src="assets/xeci/sheet.webp" alt="Colour reference sheet of the mascot Xeci: a front view and a side view in pink, blue and cyan flat colour, with square, triangular and circular texture panels beside each." loading="lazy" style="max-width:100%"><figcaption>Colour reference sheet.</figcaption></figure></div>';
  h += '<section class="cs-sec"><h2>Parts</h2><div class="c"><p>The sheet’s texture panels, cut apart.</p></div></section><div class="xparts">'+['p1','p2','p3','p4','p5','p6'].map(function(k,i){ return '<img src="assets/xeci/'+k+'.webp" alt="Texture panel '+(i+1)+' of 6 from the colour sheet: abstract blocks of pink, cyan and blue." loading="lazy">'; }).join('')+'</div>';
  return h;
}
function initXeci(){
  var X = window.XECI, root = $('#xStage'); if(!root) return;
  var fig = root.querySelector('.xfig2'), w = fig.querySelector('.xw'), l = fig.querySelector('.xl'), pre = fig.querySelector('.xa'), range = $('#xRange'), cap = $('#xCap'), playB = $('#xPlay');
  var k = 0, playing = !RM, timer = null;
  function show(i){
    k = ((i%6)+6)%6;
    w.src = 'assets/xeci/f'+(k+1)+'-wash.webp'; l.src = 'assets/xeci/f'+(k+1)+'-line.webp';
    pre.textContent = X.ascii[k]; range.value = k; cap.textContent = (k+1)+' / 6 · '+X.names[k];
  }
  function setPlay(on){
    playing = on; playB.setAttribute('aria-pressed', on);
    clearInterval(timer); timer = null;
    if(on){ timer = setInterval(function(){ show(k+1); }, 220); }
  }
  $$('.xmodes .tbtn').forEach(function(b){ b.addEventListener('click', function(){
    $$('.xmodes .tbtn').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); fig.setAttribute('data-mode', b.getAttribute('data-m'));
  }); });
  playB.addEventListener('click', function(){ setPlay(!playing); });
  range.addEventListener('input', function(){ setPlay(false); show(+range.value); });
  root.addEventListener('keydown', function(e){ if(e.key==='ArrowRight'){ setPlay(false); show(k+1); e.preventDefault(); } if(e.key==='ArrowLeft'){ setPlay(false); show(k-1); e.preventDefault(); } });
  var drag = null;
  root.addEventListener('pointerdown', function(e){ drag = {x:e.clientX, k:k}; root.setPointerCapture(e.pointerId); setPlay(false); });
  root.addEventListener('pointermove', function(e){ if(!drag) return; show(drag.k - Math.round((e.clientX-drag.x)/70)); });
  root.addEventListener('pointerup', function(){ drag = null; });
  root.addEventListener('pointercancel', function(){ drag = null; });
  $$('#xStrip .xf').forEach(function(b){ b.addEventListener('click', function(){ setPlay(false); show(+b.getAttribute('data-i')); root.scrollIntoView({block:'center', behavior: RM?'auto':'smooth'}); }); });
  show(0); setPlay(playing);
  window.__xeciStop = function(){ clearInterval(timer); timer = null; };
}
function caseBody(p){
  var c = p.case, h = '';
  if(c){
    h += '<p class="cs-lede">'+esc(c.lede)+'</p><aside class="cs-note">'+esc(c.note)+'</aside>';
    if(c.links) h += '<div class="cs-links">'+c.links.map(function(l){ return '<a href="'+l[1]+'" target="_blank" rel="noopener">'+esc(l[0])+' ↗</a>'; }).join('')+'</div>';
    c.sections.forEach(function(s){
      h += '<section class="cs-sec"><h2>'+esc(s.h)+'</h2><div class="c">';
      if(s.p) h += '<p>'+esc(s.p)+'</p>';
      if(s.table){
        var T = s.table;
        h += '<div class="tblw" tabindex="0" role="region" aria-label="'+esc(s.h)+'"><table class="rt"><caption class="tech">'+esc(T.cap)+'</caption><thead><tr>'+T.head.map(function(x,i){ return '<th scope="col"'+(i?' class="n"':'')+'>'+esc(x)+'</th>'; }).join('')+'</tr></thead><tbody>'+
          T.rows.map(function(r){ return '<tr>'+r.map(function(x,i){ return i? '<td class="n">'+(x?esc(x):'–')+'</td>' : '<th scope="row">'+esc(x)+'</th>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>'+(T.foot?'<p class="tfoot">'+esc(T.foot)+'</p>':'');
      }
      if(s.list) h += '<ul class="feat plain">'+s.list.map(function(x){ return '<li><span>'+esc(x)+'</span></li>'; }).join('')+'</ul>';
      if(s.figs) h += '<div class="cs-figs">'+s.figs.map(function(f){ return '<figure><img src="assets/proj/'+f.src+'.webp" alt="'+esc(f.alt)+'" loading="lazy"><figcaption>'+esc(f.cap)+'</figcaption></figure>'; }).join('')+'</div>';
      if(s.steps) h += '<ol class="steps">'+s.steps.map(function(x){ return '<li><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></li>'; }).join('')+'</ol>';
      if(s.features) h += '<ul class="feat">'+s.features.map(function(x){ return '<li><span>'+esc(x[0])+'</span><span class="badge '+x[1]+'">'+(x[1]==='built'?'Built':'Planned')+'</span></li>'; }).join('')+'</ul><p class="tech" style="margin-top:12px">“Planned” means not implemented yet. Items move to “Built” only when they work.</p>';
      h += '</div></section>';
    });
  } else {
    h += '<p class="cs-lede">'+esc(p.blurb)+'</p>'+(p.status==='completed'?'':'<aside class="cs-note">'+(p.status==='proposed'?'Proposal stage. The diagram above is a concept sketch of an idea, not a model of real tissue or a finished piece.':p.status==='paused'?'Paused. Documentation will be added if the project resumes.':p.status==='in-development'?'In progress. A fuller write-up will be added as there is something solid to show.':'')+'</aside>');
    h += '<section class="cs-sec"><h2>Details</h2><div class="c"><ul class="feat"><li><span>Status</span><span class="tech">'+SL[p.status]+'</span></li><li><span>Discipline</span><span class="tech">'+esc(catLabels(p))+'</span></li>'+(p.tools.length?'<li><span>Methods</span><span class="tech">'+esc(p.tools.join(', '))+'</span></li>':'')+(p.year?'<li><span>Year</span><span class="tech">'+p.year+'</span></li>':'')+'</ul></div></section>';
  }
  return h;
}
function gallery(p, from){
  return '<section class="cs-sec"><h2>Plates</h2><div class="c"><p class="tech">'+(p.images.length)+' images · select to view full size</p></div></section><div class="cs-gallery" id="csGal">'+
    p.images.map(function(f,k){ return k<from ? '' : '<figure data-k="'+k+'" tabindex="0" role="button" aria-label="Open image '+(k+1)+' of '+p.images.length+'"><img src="'+img(f)+'" alt="'+esc(p.alts[k])+'" loading="lazy"><figcaption>'+p.no+'.'+String(k+1).padStart(2,'0')+' — '+esc(p.alts[k])+'</figcaption></figure>'; }).join('')+'</div>';
}
function renderProject(id){
  var p = byId(id), v = $('#v-project');
  if(!p){ location.hash = '#archive'; return; }
  var i = P.indexOf(p), n = P[(i+1)%P.length];
  var art = !SCI(p) && p.images.length && !p.special;
  var cls = SCI(p) ? 'cs-sci' : (art ? 'cs-artp' : 'cs-misc');
  var h = '<div class="wrap cs-top '+cls+'" style="'+style(p)+'"><a class="back tech" href="#archive">← Archive</a>'+
    '<div class="cs-head"><div class="cs-title"><p class="tech"><span class="stamp">'+p.no+'</span></p><h1 class="'+(art?'':'disp')+'" tabindex="-1">'+(art ? esc(p.title) : esc(p.title).replace(/^(\S+)/, '<i>$1</i>'))+'</h1>'+
    '<p class="cs-meta tech"><span>'+esc(p.field)+'</span><span>'+SL[p.status]+'</span>'+(p.year?'<span>'+p.year+'</span>':'')+(p.tools.length?'<span>Methods: '+esc(p.tools.join(', '))+'</span>':'')+'</p></div>'+
    '<p class="cs-sub">'+esc(p.sub)+'</p></div>';
  if(art) h += '<figure class="cs-hero" data-k="0" tabindex="0" role="button" aria-label="Open image 1 of '+p.images.length+'"><img src="'+img(p.images[0])+'" alt="'+esc(p.alts[0])+'"></figure>';
  h += artHeader(p)+'<div class="cs-body">';
  if(p.special==='xeci'){
    h += '<aside class="cs-note" style="grid-column:1/13;max-width:52ch">Drag the figure, use the arrow keys, or pick a frame.</aside>'+xeciPage();
  } else if(p.special==='colourlab'){
    h += '<p class="cs-lede">'+esc(p.blurb)+'</p><aside class="cs-note">Carried over from the previous version of this site.</aside>'+
      '<div class="lab" style="grid-column:1/13">'+
      '<div class="ctl"><label><span class="tech">Hue <b id="lhv">0</b></span><input type="range" id="lh" min="-180" max="180" value="0"></label>'+
      '<label><span class="tech">Saturation <b id="lsv">100</b></span><input type="range" id="ls" min="0" max="250" value="100"></label>'+
      '<label><span class="tech">Brightness <b id="lbv">100</b></span><input type="range" id="lb2" min="50" max="150" value="100"></label>'+
      '<div style="display:flex;gap:6px"><button class="tbtn" id="lrand">Randomize</button><button class="tbtn" id="lreset">Reset</button></div></div>'+
      '<div class="stage"><img id="labImg" src="'+img(p.images[0])+'" alt="'+esc(p.alts[0])+'"><div class="nv"><button class="tbtn" id="lprev" aria-label="Previous drawing">←</button><span class="tech" id="lcap" aria-live="polite"></span><button class="tbtn" id="lnext" aria-label="Next drawing">→</button></div></div></div>';
  } else if(art){
    h += '<p class="cs-lede">'+esc(p.blurb)+'</p>';
    if(p.images.length > 1) h += gallery(p, 1);
  } else {
    h += caseBody(p);
    if(p.special==='collage') h += '<section class="cs-sec"><h2>Panel, cut in nine</h2><div class="c"><p>The panel sliced into nine strips that slide against each other as you scroll.</p></div></section><div class="cs-strips" id="strips" role="img" aria-label="The Panel collage cut into nine vertical strips that slide against each other as you scroll"></div>';
    if(p.images.length) h += gallery(p, 0);
  }
  h += '<div class="next"><span class="tech">Next in the archive · '+n.no+'</span><a href="'+href(n)+'">'+esc(n.title)+' →</a></div></div></div>';
  v.innerHTML = h;
  initArtHeader(p);
  window.Graphics.scan(v);
  window.Halftone.scan(v);
  reveal($$('.trace', v));
  if(window.__xeciStop) window.__xeciStop();
  if(p.special==='colourlab') initLab(p);
  if(p.special==='xeci') initXeci();
  if(p.special==='collage') initStrips();
  document.title = p.title+' — Fatima Durkovic';
}
/* one delegated handler for galleries on any project page */
(function(){
  var v = $('#v-project');
  function open(e){
    var f = e.target.closest('figure[data-k]'); if(!f) return;
    if(e.type==='keydown' && e.key!=='Enter' && e.key!==' ') return;
    var id = location.hash.replace(/^#p-/,''), p = byId(id); if(!p) return;
    e.preventDefault(); lbOpen(p, +f.getAttribute('data-k'));
  }
  v.addEventListener('click', open); v.addEventListener('keydown', open);
})();
var stripFn = null;
function initStrips(){
  var box = $('#strips'), N = 9, strips = [];
  if(!box) return;
  if(stripFn) window.removeEventListener('scroll', stripFn);
  for(var i=0;i<N;i++){
    var d = document.createElement('div'), mt = (i*37%5)*2.4;
    d.style.backgroundImage = 'url('+img('collage-panel')+')';
    d.style.backgroundSize = (N*100)+'% auto';
    d.style.backgroundPositionX = (i/(N-1)*100)+'%';
    d.style.marginTop = mt+'vh'; d.style.height = 'calc(100% - '+mt+'vh)';
    box.appendChild(d); strips.push(d);
  }
  stripFn = function(){
    var r = box.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight-r.top)/(innerHeight+r.height)));
    if(RM) p = .5;
    strips.forEach(function(d,i){ d.style.backgroundPositionY = (50+Math.sin(i*1.9+1)*48*(p*2-1))+'%'; });
  };
  window.addEventListener('scroll', stripFn, {passive:true}); stripFn();
}
function initLab(p){
  var k = 0, im = $('#labImg');
  function apply(){
    var h=$('#lh').value, s=$('#ls').value, b=$('#lb2').value;
    $('#lhv').textContent=h; $('#lsv').textContent=s; $('#lbv').textContent=b;
    im.style.filter = 'hue-rotate('+h+'deg) saturate('+(s/100)+') brightness('+(b/100)+')';
  }
  function show(){ im.src = img(p.images[k]); im.alt = p.alts[k]; $('#lcap').textContent = (k+1)+' / '+p.images.length; }
  ['lh','ls','lb2'].forEach(function(id){ $('#'+id).addEventListener('input', apply); });
  $('#lrand').addEventListener('click', function(){ $('#lh').value=Math.round(Math.random()*360-180); $('#ls').value=Math.round(60+Math.random()*160); $('#lb2').value=Math.round(80+Math.random()*50); apply(); });
  $('#lreset').addEventListener('click', function(){ $('#lh').value=0; $('#ls').value=100; $('#lb2').value=100; apply(); });
  $('#lprev').addEventListener('click', function(){ k=(k+p.images.length-1)%p.images.length; show(); });
  $('#lnext').addEventListener('click', function(){ k=(k+1)%p.images.length; show(); });
  show(); apply();
}

/* ---------------- lightbox ---------------- */
var lb = { p:null, i:0 };
function lbShow(){
  var p = lb.p, f = p.images[lb.i];
  $('#lbImg').src = img(f); $('#lbImg').alt = p.alts[lb.i];
  $('#lbCount').textContent = p.no+' · '+p.title+' · '+(lb.i+1)+' / '+p.images.length;
  $('#lbCap').textContent = p.alts[lb.i];
}
function lbOpen(p,i){ lb.p=p; lb.i=i; lbShow(); var d=$('#lb'); if(d.showModal) d.showModal(); else d.setAttribute('open',''); }
function lbStep(n){ lb.i=(lb.i+n+lb.p.images.length)%lb.p.images.length; lbShow(); }
$('#lbClose').addEventListener('click', function(){ $('#lb').close(); });
$('#lbPrev').addEventListener('click', function(){ lbStep(-1); });
$('#lbNext').addEventListener('click', function(){ lbStep(1); });
$('#lb').addEventListener('keydown', function(e){ if(e.key==='ArrowLeft') lbStep(-1); if(e.key==='ArrowRight') lbStep(1); });
$('#lb').addEventListener('click', function(e){ if(e.target===this) this.close(); });

/* ---------------- router ---------------- */
var current = null, homeBuilt = false, archiveBuilt = false;
var HOME_ANCHORS = {'':'top','home':'top','work':'work','research':'research','development':'development','illustration':'illustration',
  'animation':'animation','design':'design','catalog':'catalog','about':'about','experience':'experience','contact':'contact'};
var NAV_OF = {work:'work',research:'work',development:'work',illustration:'work',animation:'work',design:'work',catalog:'work',about:'about',experience:'about',contact:'contact'};
function setView(name){
  $$('[data-view]').forEach(function(v){ v.hidden = v.getAttribute('data-view')!==name; });
}
function route(){
  var h = location.hash.replace(/^#/,''), nav = 'home', view = 'home', anchor = null;
  if(h in HOME_ANCHORS){ anchor = HOME_ANCHORS[h]; nav = NAV_OF[h] || 'home'; }
  else if(h==='archive'){ view='archive'; nav='work'; }
  else if(h.indexOf('p-')===0 && byId(h.slice(2))){ view='project'; nav='work'; }
  else { anchor='top'; }
  var changed = view!==current;
  function go(){
    setView(view);
    if(view==='home' && !homeBuilt){ homeBuilt=true; buildHome(); }
    if(view==='archive' && !archiveBuilt){ archiveBuilt=true; initArchive(); }
    if(view==='project') renderProject(h.slice(2));
    $$('#nav a').forEach(function(a){ if(a.getAttribute('data-nav')===nav) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
    if(view==='home'){
      document.title = 'Fatima Durkovic';
      if(changed) fitInline($('#v-home'));
      var t = (anchor && anchor!=='top') ? document.getElementById(anchor) : null;
      if(t) t.scrollIntoView({behavior: (changed||RM)?'auto':'smooth', block:'start'});
      else window.scrollTo(0,0);
    } else {
      if(view==='archive') document.title = 'Archive — Fatima Durkovic';
      window.scrollTo(0,0);
      var hd = $('#v-'+view+' h1'); if(hd) hd.focus({preventScroll:true});
    }
    $('#peek').classList.remove('on');
    current = view;
    $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded','false');
    if(window.__chrome) window.__chrome();
  }
  if(changed && current!==null && !RM){
    var w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
    setTimeout(go, 260);
  } else go();
}
window.addEventListener('hashchange', route);

/* ---------------- menu + small things ---------------- */
$('#menuBtn').addEventListener('click', function(){
  var o = $('#nav').classList.toggle('open'); this.setAttribute('aria-expanded', o);
});
var rz; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ fitInline(document); }, 150); });
window.Graphics.scan(document.querySelector('.foot'));
initChrome();
route();
if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){
  fitInline(document);
  /* web fonts change section heights: land deep links again once they are in */
  var h = location.hash.replace(/^#/,''), t = HOME_ANCHORS[h] && HOME_ANCHORS[h] !== 'top' ? document.getElementById(HOME_ANCHORS[h]) : null;
  if(t && current === 'home' && Math.abs(t.getBoundingClientRect().top) > 4) t.scrollIntoView({block:'start'});
});
})();
