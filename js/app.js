/* Rendering, routing and interaction. Reads window.PROJECTS from projects.js. */
(function(){
'use strict';
var P = window.PROJECTS, CATS = window.CATS, SL = window.STATUS_LABEL, PAL = window.PALETTE;
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function byId(id){ for(var i=0;i<P.length;i++) if(P[i].id===id) return P[i]; }
function col(p){ return PAL[p.color] || PAL.blue; }
function col2(p){ return PAL[p.accent2] || PAL.leaf; }
function img(name){ return 'assets/art/'+name+'.webp'; }
function catLabels(p){ return p.cats.map(function(c){ return CATS[c]; }).join(' · '); }
function style(p){ return '--c1:'+col(p)+';--c2:'+col2(p); }
function ledFor(s){ return s==='in-development' ? 'amber' : (s==='paused' ? 'idle' : ''); }
function meta(p){
  return '<span class="mono"><i class="led '+ledFor(p.status)+'" aria-hidden="true"></i>'+SL[p.status]+'</span>'+
         '<span class="mono dim">'+esc(catLabels(p))+'</span>'+(p.year?'<span class="mono dim">'+p.year+'</span>':'');
}
function href(p){ return '#p-'+p.id; }

/* ---------------- clock ---------------- */
function clock(){
  var el = $('#clock'); if(!el) return;
  try{
    el.textContent = new Intl.DateTimeFormat('en-US',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'America/New_York'}).format(new Date());
  }catch(e){ el.textContent = ''; }
}
clock(); setInterval(clock, 20000);

/* ---------------- HOME: selected work ---------------- */
function renderWork(){
  var h = '';
  var cy = byId('cytoquant'), ch = byId('chromatolab'), sc = byId('pathoscape'), tx = byId('title-ix');
  h += '<a class="piece w-cyto" href="'+href(cy)+'" style="'+style(cy)+'">'+
         '<span class="no" aria-hidden="true">'+cy.no+'</span>'+
         '<div class="plate"><img src="assets/proj/cq-plate.webp" alt="Pipeline output on a held-out fluorescence image: nuclei outlined in cyan, with false positives in magenta and missed nuclei in yellow." loading="lazy"><span class="tag mono">Real output · held-out test image</span></div>'+
         '<div class="txt"><h3>'+esc(cy.title)+'</h3><div class="cap">'+meta(cy)+'</div><p>'+esc(cy.blurb)+'</p><span class="go mono">Read the case study →</span></div></a>';
  h += '<a class="piece w-chroma" href="'+href(ch)+'" style="'+style(ch)+'">'+
         '<span class="no" aria-hidden="true">'+ch.no+'</span>'+
         '<div class="plate"><img src="assets/proj/cl-examples.webp" alt="Two simulated chromatograms with shaded peaks and a dashed true baseline." loading="lazy"><span class="tag mono">Simulated data · true areas known</span></div>'+
         '<div class="txt"><h3>'+esc(ch.title)+'</h3><div class="cap">'+meta(ch)+'</div><p>'+esc(ch.blurb)+'</p><span class="go mono">Read the case study →</span></div></a>';
  h += '<a class="piece w-scape" href="'+href(sc)+'" style="'+style(sc)+'">'+
         '<span class="no" aria-hidden="true">'+sc.no+'</span>'+
         '<div class="plate"><svg id="strataSv" role="img" aria-label="Concept diagram: seven wavy horizontal layers with a lesion growing deeper in three stages."></svg><span class="tag mono">Concept sketch · not anatomy</span></div>'+
         '<div class="txt"><h3>PathoScape: <em>Beneath the Skin</em></h3><div class="cap">'+meta(sc)+'</div><p>'+esc(sc.blurb)+'</p><span class="go mono">Read more →</span></div></a>';
  h += '<a class="piece w-tix" href="'+href(tx)+'" style="'+style(tx)+'">'+
         '<div class="stack"><img src="'+img('mockup-1')+'" width="1000" height="1250" alt="'+esc(tx.alts[0])+'" loading="lazy"><img src="'+img('mockup-3')+'" width="1000" height="1333" alt="'+esc(tx.alts[2])+'" loading="lazy"><img src="'+img('mockup-4')+'" width="1000" height="1333" alt="'+esc(tx.alts[3])+'" loading="lazy"><span class="no" aria-hidden="true">'+tx.no+'</span></div>'+
         '<div class="txt"><h3>'+esc(tx.title)+'</h3><div class="cap">'+meta(tx)+'</div><p>'+esc(tx.blurb)+'</p><span class="go mono">View all 11 pieces →</span></div></a>';
  var arts = ['collage','blocking','coloring','character'];
  var covers = [['collage-relic',1.5],['blocking-1',1200/795],['coloring-2',564/910],['character-1',1124/910]];
  h += '<div class="w-art">';
  arts.forEach(function(id,i){
    var p = byId(id);
    h += '<a class="piece a'+(i+1)+'" href="'+href(p)+'" style="'+style(p)+'"><span class="no" aria-hidden="true">'+p.no+'</span>'+
         '<div class="'+(i===0?'erase':'dith')+'"><img src="'+img(covers[i][0])+'" width="1000" height="'+Math.round(1000/covers[i][1])+'" style="--ar:'+covers[i][1].toFixed(3)+'" alt="'+esc(p.alts[ p.images.indexOf(covers[i][0]) ])+'" loading="lazy"></div>'+
         '<div class="txt"><h3 style="font-size:clamp(22px,2.4vw,36px)">'+esc(p.title)+'</h3><div class="cap">'+meta(p)+'</div></div></a>';
  });
  var xe = byId('xeci');
  h += '<a class="piece a5 xtile" href="'+href(xe)+'" style="'+style(xe)+'"><span class="no" aria-hidden="true">'+xe.no+'</span>'+
       '<div class="xfig" id="xTile" role="img" aria-label="The mascot Xeci, a drawn character in colour wash, turning through six frames"><img class="xw" alt=""><img class="xl" alt=""></div>'+
       '<div class="txt"><h3 style="font-size:clamp(22px,2.4vw,36px)">'+esc(xe.title)+'</h3><div class="cap">'+meta(xe)+'</div></div></a>';
  h += '</div>';
  $('#workList').innerHTML = h;
  xeciTile($('#xTile'));
  window.strata($('#strataSv'));
  $$('#workList .dith').forEach(function(w,i){ window.addDither(w, ['#3568C9','#242421','#242421'][i]); });
  window.blockErase($('#workList .erase'), img('collage-plains'));
}

/* ---------------- HOME: status panel ---------------- */
function list(a){ return '<ul>'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
function renderStatus(){
  var E = window.EXPLORING;
  $('#expUpd').textContent = 'Last updated '+E.updated;
  $('#upd').textContent = E.updated;
  $('#statusPanel').innerHTML =
    '<div class="panel p-now" style="--c1:var(--orange)"><h4>CURRENT <span><i class="led amber" aria-hidden="true"></i></span></h4>'+list(E.now.concat(E.building))+'</div>'+
    '<div class="panel p-learn" style="--c1:var(--blue)"><h4>LEARNING</h4>'+list(E.learning)+'</div>'+
    '<div class="panel p-seek" style="--c1:var(--leaf)"><h4>NEXT</h4>'+list(E.seeking)+'</div>';
}

/* ---------------- ARCHIVE ---------------- */
var filter = 'all', vmode = 'gal';
function matches(p){
  if(filter==='all') return true;
  if(filter==='in-development') return p.status==='in-development';
  return p.cats.indexOf(filter)>-1;
}
function renderFilters(){
  var f = [['all','All']].concat(Object.keys(CATS).map(function(k){ return [k,CATS[k]]; })).concat([['in-development','In Development']]);
  $('#filters').innerHTML = f.map(function(x){ return '<button class="chip" data-f="'+x[0]+'" aria-pressed="'+(filter===x[0])+'">'+x[1]+'</button>'; }).join('');
}
function renderArchive(){
  var list = P.filter(matches);
  $('#count').textContent = list.length+' of '+P.length+' entries';
  if(!list.length){ $('#arch').innerHTML = '<p class="empty mono">Nothing filed here yet.</p>'; return; }
  if(vmode==='gal'){
    $('#arch').innerHTML = '<div class="gal">'+list.map(function(p){
      var thumbs = {cytoquant:'assets/proj/cq-plate.webp', chromatolab:'assets/proj/cl-examples.webp'};
      var th = thumbs[p.id] ? '<div class="th"><img src="'+thumbs[p.id]+'" alt="" loading="lazy"></div>' : p.id==='xeci' ? '<div class="th xth"><img src="assets/xeci/f2-wash.webp" alt="" loading="lazy"><img src="assets/xeci/f2-line.webp" alt="" loading="lazy"></div>' : p.images.length ? '<div class="th'+(p.special==='colourlab'?' shifted':'')+'"><img src="'+img(p.images[0])+'" alt="" loading="lazy"></div>' : '<div class="th gen"><span>'+p.no+'</span></div>';
      return '<a class="card" href="'+href(p)+'" style="'+style(p)+'">'+th+'<div class="bd"><div class="row mono"><span>No. '+p.no+'</span><span><i class="led '+ledFor(p.status)+'" aria-hidden="true"></i>'+SL[p.status]+'</span></div><h3>'+esc(p.title)+'</h3><p class="mono dim">'+esc(catLabels(p))+(p.year?' · '+p.year:'')+'</p></div></a>';
    }).join('')+'</div>';
  } else {
    $('#arch').innerHTML = '<table class="idx"><thead><tr class="mono"><th>No.</th><th>Title</th><th>Discipline</th><th>Status</th><th>Year</th><th>Tools</th><th>Description</th></tr></thead><tbody>'+list.map(function(p){
      return '<tr><td class="mono">'+p.no+'</td><td><a href="'+href(p)+'">'+esc(p.title)+'</a></td><td class="mono">'+esc(catLabels(p))+'</td><td class="mono"><i class="led '+ledFor(p.status)+'" aria-hidden="true"></i>'+SL[p.status]+'</td><td class="mono">'+(p.year||'—')+'</td><td class="mono">'+(p.tools.length?esc(p.tools.join(', ')):'—')+'</td><td class="d">'+esc(p.blurb)+'</td></tr>';
    }).join('')+'</tbody></table>';
  }
}
function initArchive(){
  renderFilters(); renderArchive();
  $('#filters').addEventListener('click', function(e){
    var b = e.target.closest('button[data-f]'); if(!b) return;
    filter = b.getAttribute('data-f'); renderFilters(); renderArchive();
  });
  $('#vGal').addEventListener('click', function(){ vmode='gal'; $('#vGal').setAttribute('aria-pressed','true'); $('#vIdx').setAttribute('aria-pressed','false'); renderArchive(); });
  $('#vIdx').addEventListener('click', function(){ vmode='idx'; $('#vGal').setAttribute('aria-pressed','false'); $('#vIdx').setAttribute('aria-pressed','true'); renderArchive(); });
}

/* ---------------- PROJECT / CASE STUDY ---------------- */
function artHeader(p){
  if(p.id==='cytoquant') return '<div class="cs-art cs-real" style="background:#0b1320"><img src="assets/proj/cq-hero.webp" alt="A held-out fluorescence test image with 119 annotated nuclei. Left: ground-truth outlines. Right: pipeline output, with correct nuclei in cyan, false positives in magenta and missed nuclei in yellow."><span class="tag mono">Real output · BBBC039 test image K01_s5_w1A · ground truth left, pipeline right</span></div>';
  if(p.id==='chromatolab') return '<div class="cs-art cs-real" style="background:#f6f3ec"><img src="assets/proj/cl-hero.webp" alt="A simulated chromatogram with eight shaded peaks, two of them overlapping, above a dashed line showing the true baseline."><span class="tag mono">Simulated chromatogram · true areas and baseline known</span></div>';
  if(p.id==='pathoscape') return '<div class="cs-art" style="background:radial-gradient(circle at 30% 30%,var(--lav),var(--peri) 55%,#cfd6e8 85%)"><svg id="csArt" role="img" aria-label="Concept diagram of skin-like layers with a lesion growing deeper in three stages." style="width:100%;display:block;max-height:66vh"></svg><span class="tag mono">Concept sketch · not anatomy</span></div>';
  if(p.id==='neuroimmune') return '<div class="cs-art" style="padding:28px 0;text-align:center"><pre class="helix" id="csArt" aria-hidden="true" style="font-family:var(--mono);font-size:14px;line-height:1.05;color:var(--c1);display:inline-block;text-align:left"></pre><span class="tag mono">Decorative helix</span></div>';
  if(p.id==='pathophantom') return '<div class="cs-art" style="padding:24px 0;text-align:center;background:radial-gradient(circle at 50% 40%,var(--peri),transparent 70%),var(--off)"><pre id="csArt" aria-hidden="true" style="font-family:var(--mono);font-size:11px;line-height:1;display:inline-block;text-align:left"></pre><span class="tag mono">Decorative specimen</span></div>';
  return '';
}
function initArtHeader(p){
  var el = $('#csArt'); if(!el) return;
  if(p.id==='pathoscape') window.strata(el);
  else if(p.id==='neuroimmune') window.asciiHelix(el,{h:18,a:12});
  else if(p.id==='pathophantom') window.asciiSphere(el,{w:56,h:26});
}
/* ---------------- Xeci: turntable ---------------- */
var XF = [1,2,3,4,5,6];
function xeciTile(el){
  if(!el) return;
  var w = el.querySelector('.xw'), l = el.querySelector('.xl'), k = 0, timer = null, hov = false;
  function show(i){ k = (i+6)%6; w.src = 'assets/xeci/f'+(k+1)+'-wash.webp'; l.src = 'assets/xeci/f'+(k+1)+'-line.webp'; }
  show(1);
  if(RM) return;
  function tick(){ if(!hov) show(k+1); }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){ if(e[0].isIntersecting){ if(!timer) timer = setInterval(tick, 260); } else { clearInterval(timer); timer = null; } }, {threshold:.2}).observe(el);
  } else timer = setInterval(tick, 260);
  var tile = el.closest('a');
  tile.addEventListener('pointermove', function(e){ hov = true; var r = el.getBoundingClientRect(); show(Math.floor(Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width))*6)); });
  tile.addEventListener('pointerleave', function(){ hov = false; });
}
function xeciPage(){
  var X = window.XECI, modes = [['line','Line'],['colour','Colour'],['haze','Haze'],['ascii','ASCII']];
  var h = '<div class="xstage-w" style="grid-column:1/13">'+
    '<div class="xbar"><div class="xmodes" role="group" aria-label="Treatment">'+modes.map(function(m,i){ return '<button class="chip" data-m="'+m[0]+'" aria-pressed="'+(i===1)+'">'+m[1]+'</button>'; }).join('')+'</div>'+
    '<div class="xplay"><button class="chip" id="xPlay" aria-pressed="true">Turn</button></div></div>'+
    '<div class="xstage" id="xStage" tabindex="0" role="group" aria-roledescription="turntable" aria-label="Xeci turnaround. Drag, or use the left and right arrow keys, to turn her.">'+
      '<div class="xfig2" data-mode="colour"><img class="xw" alt=""><img class="xl" alt="" ><pre class="xa" aria-hidden="true"></pre></div>'+
    '</div>'+
    '<div class="xbar xb2"><input type="range" id="xRange" min="0" max="5" value="0" aria-label="Frame"><span class="mono" id="xCap" aria-live="polite"></span></div></div>';
  h += '<section class="cs-sec"><h2>Turnaround</h2><div class="c"><p>Six frames, one full turn.</p></div></section><div class="xstrip" id="xStrip">'+
    X.names.map(function(n,i){ return '<button class="xf" data-i="'+i+'" aria-label="Show frame '+(i+1)+', '+n+'"><span class="xfi"><img src="assets/xeci/f'+(i+1)+'-wash.webp" alt=""><img src="assets/xeci/f'+(i+1)+'-line.webp" alt=""></span><span class="mono dim">'+(i+1)+' · '+n+'</span></button>'; }).join('')+'</div>';
  h += '<section class="cs-sec"><h2>Four treatments</h2><div class="c"><ul class="feat plain"><li><span><b>Line.</b> The drawings as drawn.</span></li><li><span><b>Colour.</b> A blue wash, printed slightly off-register under the lines.</span></li><li><span><b>Haze.</b> The same, blurred out of focus.</span></li><li><span><b>ASCII.</b> Each frame sampled into text characters.</span></li></ul></div></section>';
  h += '<section class="cs-sec"><h2>Colour sheet</h2><div class="c"><p>The original colour reference: front and side views with their texture panels.</p></div></section><div class="cs-figs" style="grid-column:1/13"><figure><img src="assets/xeci/sheet.webp" alt="Colour reference sheet of the mascot Xeci: a front view and a side view in pink, blue and cyan flat colour, with square, triangular and circular texture panels beside each." loading="lazy" style="max-width:100%"><figcaption class="mono dim">Colour reference sheet.</figcaption></figure></div>';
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
  $$('.xmodes .chip').forEach(function(b){ b.addEventListener('click', function(){
    $$('.xmodes .chip').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); fig.setAttribute('data-mode', b.getAttribute('data-m'));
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
    h += '<p class="cs-lede">'+esc(c.lede)+'</p><aside class="cs-note mono">'+esc(c.note)+'</aside>';
    if(c.links) h += '<div class="cs-links">'+c.links.map(function(l){ return '<a class="chip" href="'+l[1]+'" target="_blank" rel="noopener">'+esc(l[0])+' ↗</a>'; }).join('')+'</div>';
    c.sections.forEach(function(s){
      h += '<section class="cs-sec"><h2>'+esc(s.h)+'</h2><div class="c">';
      if(s.p) h += '<p>'+esc(s.p)+'</p>';
      if(s.table){
        var T = s.table;
        h += '<div class="tblw" tabindex="0" role="region" aria-label="'+esc(s.h)+'"><table class="rt"><caption class="mono dim">'+esc(T.cap)+'</caption><thead><tr>'+T.head.map(function(x,i){ return '<th scope="col"'+(i?' class="n"':'')+'>'+esc(x)+'</th>'; }).join('')+'</tr></thead><tbody>'+
          T.rows.map(function(r){ return '<tr>'+r.map(function(x,i){ return i? '<td class="n">'+(x?esc(x):'<span class="dim">–</span>')+'</td>' : '<th scope="row">'+esc(x)+'</th>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>'+(T.foot?'<p class="tfoot">'+esc(T.foot)+'</p>':'');
      }
      if(s.list) h += '<ul class="feat plain">'+s.list.map(function(x){ return '<li><span>'+esc(x)+'</span></li>'; }).join('')+'</ul>';
      if(s.figs) h += '<div class="cs-figs">'+s.figs.map(function(f){ return '<figure><img src="assets/proj/'+f.src+'.webp" alt="'+esc(f.alt)+'" loading="lazy"><figcaption class="mono dim">'+esc(f.cap)+'</figcaption></figure>'; }).join('')+'</div>';
      if(s.steps) h += '<ol class="steps">'+s.steps.map(function(x){ return '<li><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></li>'; }).join('')+'</ol>';
      if(s.features) h += '<ul class="feat">'+s.features.map(function(x){ return '<li><span>'+esc(x[0])+'</span><span class="badge '+x[1]+'">'+(x[1]==='built'?'Built':'Planned')+'</span></li>'; }).join('')+'</ul><p class="mono dim" style="margin-top:12px">“Planned” means not implemented yet. Items move to “Built” only when they work.</p>';
      h += '</div></section>';
    });
  } else {
    h += '<p class="cs-lede">'+esc(p.blurb)+'</p>'+(p.status==='completed'?'':'<aside class="cs-note mono">'+(p.status==='proposed'?'Proposal stage. The diagram above is a concept sketch of an idea, not a model of real tissue or a finished piece.':p.status==='paused'?'Paused. Documentation will be added if the project resumes.':p.status==='in-development'?'In progress. A fuller write-up will be added as there is something solid to show.':'')+'</aside>');
    h += '<section class="cs-sec"><h2>Details</h2><div class="c"><ul class="feat"><li><span>Status</span><span class="mono">'+SL[p.status]+'</span></li><li><span>Discipline</span><span class="mono">'+esc(catLabels(p))+'</span></li>'+(p.tools.length?'<li><span>Tools</span><span class="mono">'+esc(p.tools.join(', '))+'</span></li>':'')+(p.year?'<li><span>Year</span><span class="mono">'+p.year+'</span></li>':'')+'</ul></div></section>';
  }
  return h;
}
function renderProject(id){
  var p = byId(id), v = $('#v-project');
  if(!p){ location.hash = '#archive'; return; }
  var i = P.indexOf(p), n = P[(i+1)%P.length];
  var h = '<div class="wrap cs-top" style="'+style(p)+'"><a class="back mono" href="#archive">← Archive</a>'+
    '<div class="cs-title"><h1 tabindex="-1">'+esc(p.title).replace(/^(\S+)/, '<i>$1</i>')+'</h1><div class="cs-meta"><span class="mono">No. '+p.no+'</span>'+meta(p)+(p.tools.length?'<span class="mono dim">Tools: '+esc(p.tools.join(', '))+'</span>':'')+'</div></div>'+
    '<p class="ser" style="font-size:clamp(20px,2.2vw,30px);margin-top:16px">'+esc(p.sub)+'</p>'+
    artHeader(p)+'<div class="cs-body">';
  if(p.special==='xeci'){
    h += '<aside class="cs-note mono" style="grid-column:1/13;max-width:46ch">Drag the figure, use the arrow keys, or pick a frame.</aside>'+xeciPage();
  } else if(p.special==='colourlab'){
    h += '<p class="cs-lede">'+esc(p.blurb)+'</p><aside class="cs-note mono">Carried over from the previous version of this site.</aside>'+
      '<div class="lab" style="grid-column:1/13">'+
      '<div class="ctl"><label><span class="mono">Hue <b id="lhv">0</b></span><input type="range" id="lh" min="-180" max="180" value="0"></label>'+
      '<label><span class="mono">Saturation <b id="lsv">100</b></span><input type="range" id="ls" min="0" max="250" value="100"></label>'+
      '<label><span class="mono">Brightness <b id="lbv">100</b></span><input type="range" id="lb2" min="50" max="150" value="100"></label>'+
      '<div style="display:flex;gap:8px"><button class="chip" id="lrand">Randomize</button><button class="chip" id="lreset">Reset</button></div></div>'+
      '<div class="stage"><img id="labImg" src="'+img(p.images[0])+'" alt="'+esc(p.alts[0])+'"><div class="nv"><button class="chip" id="lprev" aria-label="Previous drawing">←</button><span class="mono" id="lcap" aria-live="polite"></span><button class="chip" id="lnext" aria-label="Next drawing">→</button></div></div></div>';
  } else {
    h += caseBody(p);
    if(p.special==='collage') h += '<section class="cs-sec"><h2>Panel, cut in nine</h2><div class="c"><p>The panel sliced into nine strips that slide against each other as you scroll.</p></div></section><div class="cs-strips" id="strips" role="img" aria-label="The Panel collage cut into nine vertical strips that slide against each other as you scroll"></div>';
    if(p.images.length){
      h += '<section class="cs-sec"><h2>Plates</h2><div class="c" style="grid-column:4/13"></div></section><div class="cs-gallery" id="csGal">'+
        p.images.map(function(f,k){ return '<figure data-k="'+k+'" tabindex="0" role="button" aria-label="Open image '+(k+1)+' of '+p.images.length+'"><img src="'+img(f)+'" alt="'+esc(p.alts[k])+'" loading="lazy"><figcaption class="mono dim">'+esc(p.title)+' · '+(k+1)+'/'+p.images.length+'</figcaption></figure>'; }).join('')+'</div>';
    }
  }
  h += '<div class="next"><span class="mono dim">Next in the archive</span><a href="'+href(n)+'">'+esc(n.title)+' →</a></div></div></div>';
  v.innerHTML = h;
  initArtHeader(p);
  if(window.__xeciStop) window.__xeciStop();
  if(p.special==='colourlab') initLab(p);
  if(p.special==='xeci') initXeci();
  if(p.special==='collage') initStrips();
  var gal = $('#csGal');
  if(gal){
    var open = function(e){
      var f = e.target.closest('figure'); if(!f) return;
      if(e.type==='keydown' && e.key!=='Enter' && e.key!==' ') return;
      e.preventDefault(); lbOpen(p, +f.getAttribute('data-k'));
    };
    gal.addEventListener('click', open); gal.addEventListener('keydown', open);
  }
  document.title = p.title+' — Fatima Durkovic';
}
var stripFn = null;
function initStrips(){
  var box = $('#strips'), N = 9, strips = [];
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
  $('#lbCount').textContent = p.title+' · '+(lb.i+1)+' / '+p.images.length;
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
var HOME_ANCHORS = {'':'top','home':'top','work':'work','about':'about','contact':'contact','exploring':'exploring'};
function setView(name){
  $$('[data-view]').forEach(function(v){ v.hidden = v.getAttribute('data-view')!==name; });
}
function route(){
  var h = location.hash.replace(/^#/,''), nav = 'home', view = 'home', anchor = null;
  if(h in HOME_ANCHORS){ anchor = HOME_ANCHORS[h]; nav = h||'home'; }
  else if(h==='archive'){ view='archive'; nav='archive'; }
  else if(h.indexOf('p-')===0 && byId(h.slice(2))){ view='project'; nav='archive'; }
  else { anchor='top'; }
  var changed = view!==current;
  function go(){
    setView(view);
    if(view==='home' && !homeBuilt){ homeBuilt=true; buildHome(); }
    if(view==='archive' && !archiveBuilt){ archiveBuilt=true; initArchive(); }
    if(view==='project') renderProject(h.slice(2));
    $$('#nav a').forEach(function(a){ if(a.getAttribute('data-nav')===nav) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
    var main = $('#main');
    if(view==='home'){
      document.title = 'Fatima Durkovic';
      var t = (anchor && anchor!=='top') ? document.getElementById(anchor) : null;
      if(t) t.scrollIntoView({behavior: (changed||RM)?'auto':'smooth', block:'start'});
      else window.scrollTo(0,0);
    } else {
      if(view==='archive') document.title = 'Archive — Fatima Durkovic';
      window.scrollTo(0,0);
      var hd = $('#v-'+view+' h1'); if(hd) hd.focus({preventScroll:true});
    }
    current = view;
    $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded','false');
  }
  if(changed && current!==null && !RM){
    var w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
    setTimeout(go, 230);
  } else go();
}
window.addEventListener('hashchange', route);

/* ---------------- home init ---------------- */
function buildHome(){
  renderWork(); renderStatus();
  window.asciiSphere($('#sphere'), {w:54,h:27});
}

/* ---------------- menu + small things ---------------- */
$('#menuBtn').addEventListener('click', function(){
  var o = $('#nav').classList.toggle('open'); this.setAttribute('aria-expanded', o);
});

route();
})();
