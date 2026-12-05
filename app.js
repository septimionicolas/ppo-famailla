(function(){
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var carga = document.getElementById('carga'), num = carga.querySelector('b');
  function fin(){ carga.classList.add('fuera'); document.body.classList.add('listo'); }
  if (quieto) { fin(); } else {
    var t0 = performance.now(), dur = 420, ult = -1;
    (function paso(t){ var p = Math.min(1,(t-t0)/dur); var v = Math.round(p*10)*10; if (v !== ult) { ult = v; num.textContent = v; } p<1 ? requestAnimationFrame(paso) : setTimeout(fin,60); })(t0);
    setTimeout(fin, 1600);
  }

  // Letras del nombre
  var k = 0;
  document.querySelectorAll('[data-letras]').forEach(function(el){
    var t = el.textContent; el.textContent = '';
    t.split(' ').forEach(function(pal, j){
      if (j) el.appendChild(document.createTextNode(' '));
      var w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; w.style.display = 'inline-block';
      pal.split('').forEach(function(ch){ var s = document.createElement('span'); s.className = 'l'; s.textContent = ch; s.style.transitionDelay = (k++*22) + 'ms'; w.appendChild(s); });
      el.appendChild(w);
    });
  });

  // Cielo: luces que flotan (liviano: sprites, 30 cuadros, arranca cuando la página está quieta)
  var cielo = document.getElementById('cielo'), cx = cielo.getContext('2d'), luces = [], W = 0, H = 0, viendo = true, andando = false, ultimo = 0;
  function sprite(col){ var s = document.createElement('canvas'); s.width = s.height = 32; var g = s.getContext('2d'), r = g.createRadialGradient(16,16,0,16,16,16); r.addColorStop(0,'rgba('+col+',1)'); r.addColorStop(.25,'rgba('+col+',.55)'); r.addColorStop(1,'rgba('+col+',0)'); g.fillStyle = r; g.fillRect(0,0,32,32); return s; }
  var SP = [sprite('150,210,255'), sprite('242,184,75')];
  function medir(){ var d = Math.min(devicePixelRatio||1, 1.5); W = cielo.clientWidth; H = cielo.clientHeight; cielo.width = W*d; cielo.height = H*d; cx.setTransform(d,0,0,d,0,0); }
  for (var i=0;i<28;i++) luces.push({x:Math.random(), y:Math.random(), r:Math.random()*9+5, v:Math.random()*.0007+.00016, f:Math.random()*6.28, o:i%7===0?1:0});
  function pintar(t){
    if (!viendo || quieto) { andando = false; return; }
    requestAnimationFrame(pintar);
    if (t - ultimo < 33) return; ultimo = t;
    cx.clearRect(0,0,W,H);
    for (var n=0;n<luces.length;n++){ var l = luces[n];
      l.y -= l.v; if (l.y < -.05) { l.y = 1.05; l.x = Math.random(); }
      cx.globalAlpha = .35 + .35*Math.sin(t*.0012 + l.f);
      cx.drawImage(SP[l.o], (l.x + Math.sin(t*.0003 + l.f)*.02)*W - l.r, l.y*H - l.r, l.r*2, l.r*2);
    }
  }
  function arrancar(){ if (andando || quieto) return; andando = true; requestAnimationFrame(pintar); }
  function iniciarCielo(){ medir(); addEventListener('resize', medir); arrancar();
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ viendo = e[0].isIntersecting; if (viendo) arrancar(); }).observe(cielo); }
  var cieloListo = false;
  function unaVez(){ if (cieloListo) return; cieloListo = true; ['pointermove','touchstart','scroll','keydown'].forEach(function(ev){ removeEventListener(ev, unaVez); }); iniciarCielo(); }
  ['pointermove','touchstart','scroll','keydown'].forEach(function(ev){ addEventListener(ev, unaVez, {passive:true}); });
  addEventListener('load', function(){ setTimeout(unaVez, 9000); });

  var pausa = document.getElementById('pausa');
  pausa.addEventListener('click', function(){
    quieto = !document.body.classList.contains('quieto');
    document.body.classList.toggle('quieto', quieto);
    pausa.setAttribute('aria-pressed', quieto);
    pausa.querySelector('.largo').textContent = quieto ? 'Activar movimiento' : 'Pausar movimiento';
    pausa.setAttribute('aria-label', quieto ? 'Activar movimiento' : 'Pausar movimiento');
    if (quieto) document.getElementById('retrato').style.transform = ''; else arrancar();
  });

  var avance = document.getElementById('avance'), tope = 1;
  function medirTope(){ tope = Math.max(1, document.documentElement.scrollHeight - innerHeight); }
  addEventListener('load', medirTope); addEventListener('resize', medirTope); setTimeout(medirTope, 3000);

  // Enlaces internos: salto directo y reajuste cuando la sección termina de medirse
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; var d = document.querySelector(a.getAttribute('href')); if (!d) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
    document.body.classList.add('todo');
    function saltar(){ d.scrollIntoView({behavior:'auto'}); }
    saltar(); requestAnimationFrame(function(){ requestAnimationFrame(saltar); }); setTimeout(saltar, 250); setTimeout(saltar, 600); });

  // Menú del celular
  var menu = document.getElementById('menu'), panel = document.getElementById('panel');
  function cerrar(){ panel.hidden = true; menu.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', function(){ panel.hidden = !panel.hidden; menu.setAttribute('aria-expanded', String(!panel.hidden)); });
  panel.addEventListener('click', function(e){ if (e.target.tagName === 'A') cerrar(); });
  addEventListener('keydown', function(e){ if (e.key === 'Escape') cerrar(); });
  var barra = document.getElementById('barra'), retrato = document.getElementById('retrato'), tic = false;
  addEventListener('scroll', function(){
    if (tic) return; tic = true;
    requestAnimationFrame(function(){
      var y = scrollY; barra.classList.toggle('fija', y > 40);
      avance.style.transform = 'scaleX(' + Math.min(1, y / tope) + ')';
      if (!quieto && y < innerHeight) retrato.style.transform = 'translateY(' + (y*0.12) + 'px) scale(' + (1 + y/innerHeight*0.06) + ')';
      tic = false;
    });
  }, {passive:true});

  function contar(el){
    var fin = +el.dataset.n; if (quieto) { el.textContent = fin; return; }
    var t0 = performance.now();
    (function paso(t){ var p = Math.min(1,(t-t0)/1300), e = 1-Math.pow(1-p,3); el.textContent = Math.round(fin*e); if (p<1) requestAnimationFrame(paso); })(t0);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return;
      e.target.classList.add('si'); var n = e.target.querySelector('[data-n]'); if (n) contar(n); io.unobserve(e.target); }); }, {threshold:.15});
    document.querySelectorAll('.ver').forEach(function(el, i){ el.style.transitionDelay = (i%4)*70 + 'ms'; io.observe(el); });
  } else document.querySelectorAll('.ver').forEach(function(el){ el.classList.add('si'); });

  var botones = document.querySelectorAll('.filtros button'), tarjetas = document.querySelectorAll('.tarjeta');
  botones.forEach(function(b){ b.addEventListener('click', function(){
    botones.forEach(function(x){ x.setAttribute('aria-pressed', x===b); });
    tarjetas.forEach(function(t){ t.hidden = !(b.dataset.f==='todo' || t.dataset.t===b.dataset.f); if (!t.hidden) t.classList.add('si'); });
  }); });

  // Inclinación 3D de tarjetas (solo con mouse)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) tarjetas.forEach(function(t){
    t.addEventListener('pointermove', function(e){ if (quieto) return; var r = t.getBoundingClientRect(), px = (e.clientX-r.left)/r.width-.5, py = (e.clientY-r.top)/r.height-.5;
      t.style.transform = 'perspective(700px) rotateX(' + (-py*7) + 'deg) rotateY(' + (px*9) + 'deg) translateY(-4px)'; });
    t.addEventListener('pointerleave', function(){ t.style.transform = ''; });
  });

  // Mapa: se carga recién al llegar
  var PARADAS = [
    {n:'Municipalidad de Famaillá', c:[-27.05430,-65.40419], z:17},
    {n:'Nueva Baviera', c:[-27.06770,-65.39981], z:16},
    {n:'Cementerio actual', c:[-27.06008,-65.39830], z:17},
    {n:'Famaillá', c:[-27.0590,-65.4010], z:14}
  ], mapa = null;
  function armarMapa(){
    if (mapa || !window.L) return;
    mapa = L.map('mapa', {zoomControl:false, scrollWheelZoom:false, attributionControl:false, dragging:!L.Browser.mobile}).setView(PARADAS[3].c, 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, className:'noche', attribution:'© OpenStreetMap'}).addTo(mapa);
    L.control.attribution({position:'topright', prefix:false}).addTo(mapa);
    var ico = L.divIcon({className:'', html:'<div class="pin"></div>', iconSize:[18,18], iconAnchor:[9,9]});
    PARADAS.slice(0,3).forEach(function(p){ L.marker(p.c, {icon:ico, title:p.n}).addTo(mapa).bindPopup(p.n); });
    setTimeout(function(){ ir(0); }, 500);
  }
  function ir(i){ var p = PARADAS[i]; if (!mapa) return; quieto ? mapa.setView(p.c, p.z) : mapa.flyTo(p.c, p.z, {duration:1.6}); }
  document.querySelectorAll('#paradas button').forEach(function(b){ b.addEventListener('click', function(){
    document.querySelectorAll('#paradas button').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); ir(+b.dataset.i); }); });
  function cargarMapa(){
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'lib/leaflet.css'; document.head.appendChild(css);
    var js = document.createElement('script'); js.src = 'lib/leaflet.js'; js.onload = armarMapa; document.head.appendChild(js);
  }
  if ('IntersectionObserver' in window) { var im = new IntersectionObserver(function(e){ if (e[0].isIntersecting) { cargarMapa(); im.disconnect(); } }, {rootMargin:'600px'}); im.observe(document.getElementById('mapa')); } else cargarMapa();

  var riel = document.getElementById('riel'), abajo = false, x0 = 0, s0 = 0;
  riel.addEventListener('pointerdown', function(e){ if (e.pointerType!=='mouse') return; abajo = true; x0 = e.clientX; s0 = riel.scrollLeft; riel.style.scrollSnapType='none'; });
  addEventListener('pointermove', function(e){ if (abajo) riel.scrollLeft = s0 - (e.clientX - x0); });
  addEventListener('pointerup', function(){ if (abajo) { abajo = false; riel.style.scrollSnapType=''; } });

  var marcoR = document.querySelector('.retrato');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.getElementById('inicio').addEventListener('pointermove', function(e){
    if (quieto || scrollY > 60) return; var px = e.clientX/innerWidth-.5, py = e.clientY/innerHeight-.5;
    retrato.style.transform = 'rotateY(' + (px*8) + 'deg) rotateX(' + (-py*6) + 'deg) scale(1.02)';
  });

  document.getElementById('idea').addEventListener('submit', function(e){
    e.preventDefault(); document.getElementById('gracias').textContent = '¡Gracias! En la versión final, tu idea le llega al equipo.';
  });
})();
