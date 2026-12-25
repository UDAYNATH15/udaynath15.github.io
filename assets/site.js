/* Uday Nath — shared behaviour for every page
   - mobile menu toggle
   - tabs inside a page (keyboard + deep links: research.html#talks opens the Talks tab)
   - gentle fade-in on scroll */
(function () {
  document.documentElement.classList.remove('no-js');

  // ---- Mobile menu ----
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- Tabs ----
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));

    function select(tab, updateHash) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (updateHash && history.replaceState) {
        history.replaceState(null, '', '#' + tab.dataset.hash);
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, true); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); next.focus(); select(next, true); }
      });
    });

    function fromHash() {
      var h = (location.hash || '').slice(1);
      var match = tabs.filter(function (t) { return t.dataset.hash === h; })[0];
      if (match) select(match, false);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  });

  // ---- Fade-in on scroll ----
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ---- Email links: small menu so they work on any computer (Gmail, Outlook, email app, copy) ----
  var mailMenu = null, mailFrom = null;
  function closeMail(back) {
    if (!mailMenu) return;
    mailMenu.remove(); mailMenu = null;
    if (back && mailFrom) mailFrom.focus();
    mailFrom = null;
  }
  function openMail(a) {
    closeMail(false);
    var addr = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
    var enc = encodeURIComponent(addr);
    var m = document.createElement('div');
    m.className = 'mail-menu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Email ' + addr);
    m.innerHTML =
      '<div class="mail-addr">' + addr + '</div>' +
      '<a role="menuitem" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + enc + '">Write in Gmail</a>' +
      '<a role="menuitem" target="_blank" rel="noopener" href="https://outlook.office.com/mail/deeplink/compose?to=' + enc + '">Write in Outlook</a>' +
      '<a role="menuitem" href="mailto:' + addr + '">Open email app</a>' +
      '<button type="button" role="menuitem" class="mail-copy">Copy address</button>';
    document.body.appendChild(m);
    var r = a.getBoundingClientRect();
    var left = Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - m.offsetWidth - 12);
    m.style.left = Math.max(12, left) + 'px';
    var below = r.bottom + 8 + m.offsetHeight <= window.innerHeight || r.top < m.offsetHeight + 16;
    m.style.top = (below ? r.bottom + window.scrollY + 8 : r.top + window.scrollY - m.offsetHeight - 8) + 'px';
    m.querySelector('.mail-copy').addEventListener('click', function () {
      var b = this;
      function done() { b.textContent = 'Copied!'; setTimeout(function () { closeMail(true); }, 900); }
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(addr).then(done, function () { window.prompt('Copy this address:', addr); }); }
      else { window.prompt('Copy this address:', addr); }
    });
    m.addEventListener('click', function (e) { if (e.target.tagName === 'A') setTimeout(function () { closeMail(false); }, 0); });
    mailMenu = m; mailFrom = a;
    m.querySelector('a').focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (a && !a.closest('.mail-menu')) { e.preventDefault(); if (mailFrom === a) closeMail(true); else openMail(a); return; }
    if (mailMenu && !mailMenu.contains(e.target)) closeMail(false);
  });
  document.addEventListener('keydown', function (e) {
    if (!mailMenu) return;
    if (e.key === 'Escape') { closeMail(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var items = Array.prototype.slice.call(mailMenu.querySelectorAll('[role="menuitem"]'));
      var i = items.indexOf(document.activeElement);
      i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[i].focus(); e.preventDefault();
    }
  });
  window.addEventListener('resize', function () { closeMail(false); });

  // ---- Footer year ----
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
