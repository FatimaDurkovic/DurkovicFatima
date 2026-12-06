/* ------------------------------------------------------------------
   HALFTONE — reusable print-rendering system.

   Markup:  <div class="ht" data-ht="MODE" data-ht-resolve="WHEN"><img …></div>

   MODE     dots       ink dots on paper, dot size from darkness
            light      paper dots on cobalt, dot size from brightness
                       (suits fluorescence microscopy: bright nuclei)
            duo        cobalt dots on paper with a powder-blue plate
                       printed slightly off-register
            threshold  hard black-and-white cells
            mosaic     plain pixelation
   WHEN     view       resolves to the original once it is well in view
            hover      halftone at rest, original on hover / focus
            never      stays rendered (decorative use only)

   The original <img> is always underneath; the canvas only covers it.
   Resolving runs a short mosaic sequence (large blocks to sharp) and
   then fades the canvas, so the image "comes into focus". Scientific
   figures should use view or hover so the real data is always reachable.
   prefers-reduced-motion shows the original immediately.
------------------------------------------------------------------- */
window.Halftone = (function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var INK = '#171717', PAPER = '#F5F4ED', COBALT = '#193DDC', POWDER = '#8FC5E1';
var sample = document.createElement('canvas'), sx = sample.getContext('2d', {willReadFrequently:true});

function lum(d, i){ return (0.2126*d[i] + 0.7152*d[i+1] + 0.0722*d[i+2]) / 255; }

/* draw `img` into `cv` with the given mode; cell is in CSS px */
function render(img, cv, mode, cell){
  var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  cv.width = w; cv.height = h;
  var x = cv.getContext('2d'), c = Math.max(2, cell * dpr);
  var cols = Math.ceil(w / c), rows = Math.ceil(h / c);
  sample.width = cols; sample.height = rows;
  sx.drawImage(img, 0, 0, cols, rows);
  if(mode === 'mosaic'){
    x.imageSmoothingEnabled = false;
    x.drawImage(sample, 0, 0, cols * c, rows * c);
    return;
  }
  var d = sx.getImageData(0, 0, cols, rows).data;
  var bg = mode === 'light' ? COBALT : PAPER;
  x.fillStyle = bg; x.fillRect(0, 0, w, h);

  function pass(color, ox, oy, alpha, invert){
    x.globalAlpha = alpha; x.fillStyle = color;
    x.beginPath();
    for(var j = 0; j < rows; j++) for(var i = 0; i < cols; i++){
      var L = lum(d, (j*cols + i) * 4), v = invert ? L : 1 - L;
      if(mode === 'threshold'){ if(v > .5) x.rect(i*c + ox, j*c + oy, c, c); continue; }
      var rad = c * .62 * Math.sqrt(v);
      if(rad < .35) continue;
      var cx = i*c + c/2 + ox, cy = j*c + c/2 + oy;
      x.moveTo(cx + rad, cy); x.arc(cx, cy, rad, 0, 6.2832);
    }
    x.fill();
    x.globalAlpha = 1;
  }
  if(mode === 'light') pass(PAPER, 0, 0, 1, true);
  else if(mode === 'duo'){ pass(POWDER, c*.22, -c*.16, .9, false); x.globalCompositeOperation = 'multiply'; pass(COBALT, 0, 0, 1, false); x.globalCompositeOperation = 'source-over'; }
  else if(mode === 'threshold') pass(INK, 0, 0, 1, false);
  else pass(INK, 0, 0, 1, false);
}

function cellFor(el){ return +(el.getAttribute('data-ht-cell') || 0) || Math.max(5, Math.round(el.clientWidth / 110)); }

/* mosaic sequence, then fade */
function resolve(el){
  if(el._resolved) return;
  el._resolved = true;
  var cv = el._cv, img = el._img;
  if(RM || !cv){ el.classList.add('resolved'); return; }
  var steps = [22, 13, 7, 3], k = 0;
  (function step(){
    if(!el._resolved) return;
    if(k < steps.length){ render(img, cv, 'mosaic', steps[k++]); setTimeout(step, 75); }
    else el.classList.add('resolved');
  })();
}
function unresolve(el){
  el._resolved = false;
  el.classList.remove('resolved');
  draw(el);
}
function draw(el){ if(el._img && el._img.complete && el._img.naturalWidth) render(el._img, el._cv, el.getAttribute('data-ht') || 'dots', cellFor(el)); }

var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); setTimeout(function(){ resolve(e.target); }, 380); } });
}, {threshold:.55}) : null;
var ro = 'ResizeObserver' in window ? new ResizeObserver(function(es){
  es.forEach(function(e){ if(!e.target._resolved) draw(e.target); });
}) : null;

function attach(el){
  if(el._cv) return;
  var img = el.querySelector('img'); if(!img) return;
  var cv = document.createElement('canvas');
  cv.className = 'ht-cv'; cv.setAttribute('aria-hidden', 'true');
  el.appendChild(cv);
  el._cv = cv; el._img = img;
  var when = el.getAttribute('data-ht-resolve') || 'view';
  if(RM && when !== 'never'){ el.classList.add('resolved'); el._resolved = true; return; }
  function go(){
    draw(el);
    el.classList.add('ht-ready');
    if(ro) ro.observe(el);
    if(when === 'view'){ if(io) io.observe(el); else resolve(el); }
  }
  if(img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, {once:true});
  if(when === 'hover'){
    var host = el.closest('a,button,[tabindex]') || el;
    host.addEventListener('pointerenter', function(){ resolve(el); });
    host.addEventListener('pointerleave', function(){ unresolve(el); });
    host.addEventListener('focusin', function(){ resolve(el); });
    host.addEventListener('focusout', function(){ unresolve(el); });
  }
}
function scan(root){ Array.prototype.forEach.call((root || document).querySelectorAll('.ht'), attach); }
return {attach:attach, scan:scan, render:render};
})();
