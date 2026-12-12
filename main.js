(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  // mobile menu
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function(){
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
    });
    $('.drawer a').forEach(function(a){ a.addEventListener('click', function(){ document.body.classList.remove('menu-open'); }); });
  }

  // reveal on scroll + count-up numbers
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, {threshold:.18});
  $('.reveal,.curtain,[data-count]').forEach(function(el){ io.observe(el); });

  function countUp(el){
    var end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1]||'').length,
        suffix = el.dataset.suffix || '', t0 = null;
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    (function step(t){
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // gentle parallax
  var par = $('[data-parallax]');
  if (par.length && !reduce) {
    var ticking = false;
    var run = function(){
      var vh = innerHeight;
      par.forEach(function(box){
        var r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var img = box.querySelector('img') || box;
        var k = ((r.top + r.height/2) - vh/2) / vh;           // -0.5..0.5
        img.style.transform = 'translate3d(0,' + (-k * 40).toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(run); } }, {passive:true});
    run();
  }

  // cursor spotlight on tiles
  $('.tile').forEach(function(t){
    t.addEventListener('pointermove', function(e){
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // open/closed status in Thailand time (Tue-Sun 11:00-20:00)
  var st = document.querySelector('[data-status]');
  var t = new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Bangkok'}));
  var day = t.getDay(), mins = t.getHours()*60 + t.getMinutes();
  var open = day !== 1 && mins >= 660 && mins < 1200;
  $('[data-days]').forEach(function(r){ if (r.dataset.days.split(',').indexOf(String(day)) > -1) r.classList.add('now'); });
  $('[data-status]').forEach(function(s){
    s.textContent = open ? 'Open now' : 'Closed now';
    s.classList.toggle('closed', !open);
  });

  // open the service section matching the #hash
  var target = location.hash && document.querySelector('details' + location.hash);
  if (target) { target.open = true; setTimeout(function(){ target.scrollIntoView({block:'start'}); }, 50); }

  // lightbox
  var lb = document.getElementById('lightbox');
  if (lb) {
    var big = lb.querySelector('img');
    $('.gallery button').forEach(function(b){
      b.addEventListener('click', function(){
        var im = b.querySelector('img');
        big.src = im.src; big.alt = im.alt; lb.showModal();
      });
    });
    lb.addEventListener('click', function(e){ if (e.target === lb || e.target === big) lb.close(); });
  }
  // demo expiry countdown (fixed deadline, 5 days after this version was made)
  var DEADLINE = new Date('2026-12-17T13:18:59+07:00').getTime();
  var bar = document.querySelector('.demo-bar'), cd = document.querySelector('[data-countdown]'), ex = document.querySelector('[data-expiry]');
  var pad = function(n){ return (n < 10 ? '0' : '') + n; };
  function tickExpiry(){
    var left = DEADLINE - Date.now();
    if (left <= 0) {
      bar.classList.add('expired');
      ex.textContent = 'เว็บไซต์นี้หมดอายุแล้ว · โปรดติดต่อผู้ดูแล';
      return;
    }
    var s = Math.floor(left / 1000);
    cd.textContent = Math.floor(s / 86400) + ' วัน ' + pad(Math.floor(s % 86400 / 3600)) + ' ชม. ' + pad(Math.floor(s % 3600 / 60)) + ' น. ' + pad(s % 60) + ' วิ';
    setTimeout(tickExpiry, 1000);
  }
  if (bar && cd) {
    tickExpiry();
    var setBarH = function(){ document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); };
    setBarH(); addEventListener('resize', setBarH);
  }

  // credit watermark: thin white "uzismas" lines drifting diagonally across the screen
  var mark = document.createElement('div');
  mark.className = 'mark'; mark.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('div'); inner.className = 'mark-inner';
  var word = '<span>uzismas</span>', half = new Array(41).join(word);
  for (var r = 0; r < 26; r++) {
    var row = document.createElement('div');
    row.className = 'mark-row';
    row.style.marginLeft = (r % 3) * -70 + 'px';
    row.innerHTML = half + half;               // two identical halves so the -50% loop is seamless
    inner.appendChild(row);
  }
  mark.appendChild(inner); document.body.appendChild(mark);
})();
