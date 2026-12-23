// Menu filter, copy buttons and the phone menu. The page works without it too.
(function () {
  var links = [].slice.call(document.querySelectorAll('.side nav a')), body = document.body;
  var pages = links.map(function (a) {
    var el = document.getElementById(a.getAttribute('href').slice(1));
    return { a: a, el: el, heads: [].slice.call(el.querySelectorAll('h3,h4,summary,td:first-child')), text: (a.textContent + ' ' + el.textContent).toLowerCase() };
  });

  // Copy buttons
  document.querySelectorAll('.code').forEach(function (box) {
    var b = document.createElement('button');
    b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
    b.onclick = function () {
      var text = box.querySelector('code').textContent.replace(/\n$/, '');
      function done(ok) { b.textContent = ok ? 'Copied' : 'Press Ctrl+C'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }
      function old() { // Some browsers block the clipboard on pages opened from disk.
        var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = 0;
        body.appendChild(t); t.select(); var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        t.remove(); done(ok);
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, old); else old();
    };
    box.appendChild(b);
  });

  // Search
  var input = document.getElementById('q'), none = document.getElementById('none'), first = null;
  function search() {
    var words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), byHead = false; first = null;
    pages.forEach(function (p) {
      var hit = words.every(function (w) { return p.text.indexOf(w) >= 0; }), old = p.a.querySelector('small');
      if (old) old.remove();
      p.a.hidden = !hit; p.a.style.display = hit ? '' : 'none'; p.target = p.el;
      if (!hit || !words.length) return;
      var head = p.heads.filter(function (h) { var t = h.textContent.toLowerCase(); return words.every(function (w) { return t.indexOf(w) >= 0; }); })[0];
      if (head && !byHead) { byHead = true; first = p; }
      if (head) { p.target = head; var s = document.createElement('small'); s.textContent = head.textContent.trim().slice(0, 60); p.a.appendChild(s); }
      if (!first) first = p;
    });
    document.querySelectorAll('.side nav p').forEach(function (p) { p.style.display = words.length ? 'none' : ''; });
    none.style.display = words.length && !first ? 'block' : 'none';
  }
  function open(p) {
    var d = p.target.closest('details'); if (d) d.open = true;
    p.target.scrollIntoView(); body.classList.remove('open');
  }
  input.addEventListener('input', search);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && first) open(first); if (e.key === 'Escape') { input.value = ''; search(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); body.classList.add('open'); input.focus(); }
    if (e.key === 'Escape') body.classList.remove('open');
  });
  pages.forEach(function (p) {
    p.target = p.el;
    p.a.addEventListener('click', function (e) { body.classList.remove('open'); if (p.target !== p.el) { e.preventDefault(); open(p); } });
  });

  // Phone menu
  document.querySelector('.menu').onclick = function (e) { e.stopPropagation(); body.classList.toggle('open'); };
  document.querySelector('main').addEventListener('click', function (e) { if (body.classList.contains('open') && !e.target.closest('.menu')) body.classList.remove('open'); });

  // Mark the part being read
  var now = null;
  function mark() {
    var at = pages[0];
    pages.forEach(function (p) { if (p.el.getBoundingClientRect().top < 160) at = p; });
    if (at === now) return;
    if (now) now.a.classList.remove('on');
    now = at; at.a.classList.add('on');
    var n = at.a.parentNode; if (at.a.offsetTop < n.scrollTop + n.offsetTop || at.a.offsetTop > n.scrollTop + n.offsetTop + n.clientHeight - 60) n.scrollTop = at.a.offsetTop - n.offsetTop - n.clientHeight / 2;
  }
  addEventListener('scroll', mark, { passive: true }); mark();
})();
