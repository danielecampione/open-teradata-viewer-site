/* Open Teradata Viewer - comportamento mobile. Non fa nulla oltre i 860px. */
(function () {
  var d = document, mq = matchMedia('(max-width: 860px)'), built = false,
      still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  function build() {
    var menu = $('#menu'); if (built || !menu) return; built = true;
    var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
    d.documentElement.setAttribute('data-page', page);
    var links = $$('a', menu);

    /* menu a schermo intero, costruito dal menu esistente */
    var nav = el('nav', 'otvm-el otvm-nav'), burger = el('button', 'otvm-el otvm-burger', '<span></span><span></span>');
    nav.setAttribute('aria-label', 'Menu'); burger.setAttribute('aria-label', 'Menu'); burger.setAttribute('aria-expanded', 'false');
    links.forEach(function (a, i) {
      var l = el('a', ''); l.href = a.getAttribute('href'); l.textContent = a.textContent; l.style.setProperty('--i', i);
      if (a.className === 'headerselected') l.setAttribute('aria-current', 'page');
      nav.appendChild(l);
    });
    function toggle(open) {
      nav.classList.toggle('open', open); burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open); d.body.style.overflow = open ? 'hidden' : '';
    }
    burger.onclick = function () { toggle(!nav.classList.contains('open')); };
    /* il menu resta aperto mentre si naviga: e' lui lo scatto che la transizione richiude sul dito */
    nav.onclick = function (e) { var a = e.target.closest('a'); if (a && a.hasAttribute('aria-current')) toggle(false); };
    addEventListener('pageshow', function (e) { if (e.persisted) toggle(false); });
    d.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a')) {
        d.documentElement.style.setProperty('--tx', e.clientX + 'px'); d.documentElement.style.setProperty('--ty', e.clientY + 'px');
      }
    }, { passive: true });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
    d.body.appendChild(nav); d.body.appendChild(burger);

    var find = function (re) { return links.filter(function (a) { return re.test(a.getAttribute('href')); })[0]; };
    var dl = find(/download/), ft = find(/features/);

    /* pillola Download che compare scorrendo */
    if (dl && page !== 'download') {
      var cta = el('a', 'otvm-el otvm-cta', 'Download'); cta.href = dl.getAttribute('href'); d.body.appendChild(cta);
      addEventListener('scroll', function () { cta.classList.toggle('on', scrollY > 160); }, { passive: true });
    }

    /* hero con "console" che digita una query (solo pagine About) */
    if (/^index/.test(page)) {
      var rows = ''; for (var i = 0; i < 6; i++) rows += '<i style="--i:' + i + ';--w:' + (50 + (i * 37) % 45) + '%"></i>';
      var hero = el('section', 'otvm-el otvm-hero',
        '<h1>Open Teradata Viewer</h1><p>Query, update and administer your database. Create reports and synchronize data.</p>' +
        '<div class="otvm-term" aria-hidden="true"><span class="q"></span><u></u><div class="otvm-rows">' + rows + '</div></div>' +
        '<div class="otvm-act">' + (dl ? '<a class="otvm-btn p" href="' + dl.getAttribute('href') + '">Download</a>' : '') +
        (ft ? '<a class="otvm-btn" href="' + ft.getAttribute('href') + '">Features</a>' : '') + '</div>');
      $('#header').insertAdjacentElement('afterend', hero);
      var term = $('.otvm-term', hero), q = $('.q', hero), dbs = ['teradata', 'oracle', 'db2', 'mysql'], k = 0;
      var paint = function (s) { q.innerHTML = s.replace(/SELECT|FROM/g, '<b>$&</b>'); };
      setTimeout(function cycle() {
        var s = 'SELECT * FROM ' + dbs[k++ % dbs.length] + ';', n = 0;
        if (still) { paint(s); term.classList.add('run'); return; }
        term.classList.remove('run');
        (function type() {
          paint(s.slice(0, ++n));
          if (n < s.length) return setTimeout(type, 55);
          term.classList.add('run'); setTimeout(cycle, 3200);
        })();
      }, 900);
      transformAboutContent();
    }

    if (page === 'features') transformFeatures();
    if (page === 'download') transformDownload();
    if (page === 'plugins') transformPlugins();
    if (page === 'links') transformLinks();
    if (page === 'manual') transformManual();
    if (page === 'changes') transformChangelog();
    if (page === 'license') transformLicense();

    /* ingresso a catena: ogni sezione (o scheda, in Download) sale dopo la precedente */
    if ('IntersectionObserver' in window && !still) {
      var box = $('#content'), items = $$('.otvm-rv');
      if (!items.length && box && page !== 'download') {
        var sec = null;
        [].slice.call(box.childNodes).forEach(function (n) {
          if (n.nodeType === 1 && (n.classList.contains('otvm-page-header') || n.classList.contains('otvm-toc') || n.classList.contains('otvm-search-wrap') || n.classList.contains('otvm-search-meta') || n.classList.contains('otvm-changelog-actions') || (page === 'changes' && n.nodeName === 'PRE'))) {
            sec = null; return;
          }
          if (n.nodeType === 1 && n.nodeName === 'H4') {
            sec = el('div', 'otvm-rv'); box.insertBefore(sec, n); items.push(sec);
          } else if (!sec && n.nodeType === 3 && !n.textContent.trim()) {
            return;
          }
          if (!sec) { sec = el('div', 'otvm-rv'); box.insertBefore(sec, n); items.push(sec); }
          sec.appendChild(n);
        });
      } else if (!items.length && box) {
        items = [].slice.call(box.children).filter(function (n) { return n.tagName === 'H4' || n.querySelector('img'); });
        items.forEach(function (n) { n.classList.add('otvm-rv'); });
      }
      if (items.length) {
        var first = true, io = new IntersectionObserver(function (es) {
          es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, idx) {
            e.target.style.transitionDelay = (first ? 200 : 0) + idx * 90 + 'ms';
            e.target.classList.add('in');
            io.unobserve(e.target);
          });
          first = false;
        }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
        items.forEach(function (n) { io.observe(n); });
      }
    }

    /* la galleria a schermo intero si scarica solo dove serve */
    if (page === 'screenshots') {
      var acc = $('.accordian');
      if (acc) {
        var sh = el('div', 'otvm-el otvm-screenshots-head',
          '<div class="otvm-page-header"><h1 class="otvm-page-title">Screenshots</h1>' +
          '<p class="otvm-page-subtitle">Tap any image to enlarge</p></div>');
        acc.parentNode.insertBefore(sh, acc);
      }
      var css = d.createElement('link'); css.rel = 'stylesheet'; css.href = 'gallery.css'; d.head.appendChild(css);
      var js = d.createElement('script'); js.src = 'gallery.js'; d.head.appendChild(js);
    }
  }

  function pageHead(title, sub) {
    return el('div', 'otvm-page-header',
      '<h1 class="otvm-page-title">' + title + '</h1>' +
      (sub ? '<p class="otvm-page-subtitle">' + sub + '</p>' : ''));
  }

  function transformAboutContent() {
    var content = $('#content'); if (!content) return;
    var card = el('div', 'otvm-about-card otvm-rv'), badge = null, prose = [];
    [].slice.call(content.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === 'A') {
        var im = $('img', n);
        if (im && /sp100free/i.test(im.getAttribute('src') || im.src)) { badge = n; return; }
      }
      prose.push(n);
    });
    var p = el('p', '');
    prose.forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === 'BR') {
        if (p.textContent.trim() || p.children.length) { card.appendChild(p); p = el('p', ''); }
      } else p.appendChild(n);
    });
    if (p.textContent.trim() || p.children.length) card.appendChild(p);
    if (badge) {
      var bw = el('div', 'otvm-badge-wrap');
      bw.appendChild(badge);
      bw.insertAdjacentHTML('beforeend', '<span>Certified 100% free of spyware, adware and viruses</span>');
      card.appendChild(bw);
    }
    content.innerHTML = '';
    content.appendChild(card);
  }

  function transformFeatures() {
    var content = $('#content'); if (!content) return;
    var icons = {
      'Cross database': '🗄️', 'Cross platform': '💻', 'SQL Editing': '✏️',
      'Data Editing': '📊', 'Reporting': '📄', 'Database synchronization': '🔄', 'Efficiency': '⚡'
    };
    var h4s = $$('h4', content); if (!h4s.length) return;
    var sections = [];
    h4s.forEach(function (h4) {
      var title = h4.textContent.trim(), lines = [], cur = '', next = h4.nextSibling;
      while (next && !(next.nodeType === 1 && next.tagName === 'H4')) {
        if (next.nodeType === 3) cur += next.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        else if (next.nodeType === 1) {
          if (next.tagName === 'BR') { var t = cur.replace(/\s+/g, ' ').trim(); if (t) lines.push(t); cur = ''; }
          else cur += next.outerHTML;
        }
        next = next.nextSibling;
      }
      var last = cur.replace(/\s+/g, ' ').trim(); if (last) lines.push(last);
      sections.push({ title: title, icon: icons[title] || '🔧', html: lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') });
    });
    content.innerHTML = '';
    content.appendChild(pageHead('Features', 'Everything you need to work with databases efficiently'));
    var grid = el('div', 'otvm-features-grid');
    sections.forEach(function (s) {
      var c = el('div', 'otvm-feature-card otvm-rv', '<div class="icon">' + s.icon + '</div><h4>' + s.title + '</h4>' + s.html);
      grid.appendChild(c);
    });
    content.appendChild(grid);
  }

  function transformDownload() {
    var content = $('#content'); if (!content) return;
    var h4 = $('h4', content);
    var title = h4 ? h4.textContent.trim() : 'Download';
    if (h4) h4.parentNode.removeChild(h4);
    content.insertBefore(pageHead(title, 'Choose your platform below'), content.firstChild);
  }

  function transformPlugins() {
    var content = $('#content'); if (!content) return;
    var temp = el('div', '', content.innerHTML);
    var cards = [], inst = null;
    $$('h4', temp).forEach(function (h4) {
      var title = h4.textContent.trim(), nodes = [], n = h4.nextSibling;
      while (n && !(n.nodeType === 1 && (n.tagName === 'HR' || n.tagName === 'H4'))) { nodes.push(n.cloneNode(true)); n = n.nextSibling; }
      if (/installation/i.test(title)) { inst = { title: title, nodes: nodes }; }
      else if (/download/i.test(title)) {
        var imgSrc = '', imgAlt = '', desc = '', dlHref = '', dlLabel = '', srcHref = '';
        nodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          (node.tagName === 'A' ? [node] : $$('a', node)).forEach(function (a) {
            var href = a.getAttribute('href') || '', text = a.textContent.replace(/\s+/g, ' ').trim();
            if (!href) return;
            if (/sources/i.test(text) || /_src\./i.test(href)) srcHref = href;
            else if (!dlHref) { dlHref = href; dlLabel = text; }
          });
          var ib = (node.classList && node.classList.contains('img')) ? node : $('.img', node);
          if (ib) {
            var im = $('img', ib);
            if (im) { imgSrc = im.getAttribute('src') || im.src; imgAlt = im.getAttribute('alt') || ''; }
            desc = ib.textContent.replace(/\s+/g, ' ').trim();
          }
        });
        cards.push({ title: title.replace(/^Download\s+/i, '').replace(/\s+for Open Teradata Viewer$/i, ''), dlHref: dlHref, dlLabel: dlLabel, srcHref: srcHref, imgSrc: imgSrc, imgAlt: imgAlt, desc: desc });
      }
    });
    content.innerHTML = '';
    content.appendChild(pageHead('Plugins', 'Extend Open Teradata Viewer with official plugins'));
    if (inst) {
      var box = el('div', ''); inst.nodes.forEach(function (x) { box.appendChild(x); });
      var parts = box.innerHTML.split(/<br\s*\/?>\s*<br\s*\/?>/i).map(function (s) { return s.replace(/^\s*for\s+/i, '').trim(); }).filter(Boolean);
      var html = '<h4>' + inst.title + '</h4><div class="otvm-install-grid">' +
        parts.map(function (b) { return '<div class="otvm-install-item">' + b + '</div>'; }).join('') + '</div>';
      content.appendChild(el('div', 'otvm-plugin-section otvm-rv', html));
    }
    cards.forEach(function (pl) {
      var html = '<h4>' + pl.title + '</h4>' +
        (pl.desc ? '<p style="color:#5a7a98;margin:0 0 10px;font-size:14.5px">' + pl.desc + '</p>' : '') +
        (pl.imgSrc ? '<div class="otvm-plugin-img"><img src="' + pl.imgSrc + '" alt="' + pl.imgAlt + '" /></div>' : '') +
        '<div class="otvm-plugin-actions">' +
        (pl.dlHref ? '<a class="otvm-action-btn primary" href="' + pl.dlHref + '">Download' + (pl.dlLabel ? ' (' + pl.dlLabel.replace(/\s+/g, ' / ') + ')' : '') + '</a>' : '') +
        (pl.srcHref ? '<a class="otvm-action-btn ghost" href="' + pl.srcHref + '">Source Code</a>' : '') +
        '</div>';
      content.appendChild(el('div', 'otvm-plugin-section otvm-rv', html));
    });
  }

  function transformLinks() {
    var content = $('#content'); if (!content) return;
    var icons = { intellij: '🧠', sourceforge: '📦', github: '🐙', poi: '📊', apache: '📊', itext: '📄', launch4j: '🚀', nsis: '📀', crystal: '💎', everaldo: '💎' };
    var saved = $$('a', content).map(function (a) {
      var imgs = $$('img', a), text = a.textContent.trim();
      return { href: a.getAttribute('href') || '', text: text, imgSrc: imgs.length ? imgs[0].getAttribute('src') || '' : '', imgAlt: imgs.length ? imgs[0].getAttribute('alt') || '' : '', isImg: imgs.length > 0 && !text.replace(/\s/g, '').length };
    });
    content.innerHTML = '';
    content.appendChild(pageHead('Links', 'Resources, tools, and libraries used by Open Teradata Viewer'));
    var grid = el('div', 'otvm-links-grid');
    saved.forEach(function (lk) {
      if (lk.isImg && /validator|w3\.org\/Icons/i.test(lk.href + lk.imgSrc)) return;
      if (!lk.text && !lk.imgSrc) return;
      var icon = '🔗';
      Object.keys(icons).forEach(function (k) { if (lk.href.toLowerCase().indexOf(k) >= 0 || lk.text.toLowerCase().indexOf(k) >= 0) icon = icons[k]; });
      var c = el('a', 'otvm-link-card otvm-rv',
        '<div class="icon">' + icon + '</div><div class="otvm-link-info"><span class="otvm-link-name">' + (lk.text || lk.imgAlt || lk.href) + '</span>' +
        '<span class="otvm-link-url">' + lk.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '') + '</span></div><span class="arrow">→</span>');
      c.href = lk.href; c.target = '_blank'; c.rel = 'noopener';
      grid.appendChild(c);
    });
    content.appendChild(grid);
  }

  function transformManual() {
    var content = $('#content'); if (!content) return;
    var h4s = $$('h4', content), firstH4 = null;
    for (var i = 0; i < h4s.length; i++) { if ($('a[name]', h4s[i])) { firstH4 = h4s[i]; break; } }
    var groups = [];
    if (firstH4) {
      var cur = null, node = content.firstChild, rem = [];
      while (node && node !== firstH4) {
        rem.push(node);
        if (node.nodeType === 1 && node.tagName === 'H4') { cur = { title: node.textContent.trim(), items: [] }; groups.push(cur); }
        else if (node.nodeType === 1 && node.tagName === 'A' && cur) {
          var imgs = $$('img', node), label = node.textContent.replace(/\s+/g, ' ').trim();
          var icon = imgs.length ? '<img src="' + (imgs[0].getAttribute('src') || imgs[0].src) + '" alt="" />' : '';
          if (node.getAttribute('href') && label) cur.items.push({ href: node.getAttribute('href'), label: label, icon: icon });
        }
        node = node.nextSibling;
      }
      rem.forEach(function (n) { content.removeChild(n); });
    }
    var head = pageHead('Manual', 'Complete guide to using Open Teradata Viewer');
    content.insertBefore(head, content.firstChild);
    if (groups.length) {
      var html = '<h3>Contents</h3><div class="otvm-toc-groups">';
      groups.forEach(function (g) {
        if (!g.items.length) return;
        html += '<div class="otvm-toc-group"><h5>' + g.title + '</h5><ul>' +
          g.items.map(function (it) { return '<li><a href="' + it.href + '">' + it.icon + '<span>' + it.label + '</span></a></li>'; }).join('') +
          '</ul></div>';
      });
      html += '</div>';
      head.insertAdjacentElement('afterend', el('div', 'otvm-toc', html));
    }
  }

  function transformChangelog() {
    var content = $('#content'); if (!content) return;
    var pre = $('pre', content), txt = pre ? pre.textContent : '';
    var all = txt ? txt.split(/(?=^\d+(?:\.\d+)+\w?\s*\()/m).filter(function (b) { return b.trim(); }) : [];
    var blocks = all.slice(0, 3), latestText = blocks.join('');
    if (pre && all.length > 3) pre.textContent = latestText;

    var oldDl = $('.changelog-download a', content), dlHref = oldDl ? oldDl.getAttribute('href') : 'changes.txt';
    var oldWrap = $('.changelog-download', content); if (oldWrap) oldWrap.parentNode.removeChild(oldWrap);

    var head = pageHead('Changelog', 'Latest ' + blocks.length + ' releases — full history available as .txt');
    content.insertBefore(head, content.firstChild);

    var actions = el('div', 'otvm-changelog-actions',
      '<a class="otvm-action-btn ghost" href="' + dlHref + '" download="changes.txt">Download full changelog (changes.txt)</a>');
    head.insertAdjacentElement('afterend', actions);

    if (!pre) return;
    var sw = el('div', 'otvm-search-wrap',
      '<input type="text" class="otvm-search-input" placeholder="Filter latest releases…" aria-label="Search changelog" />' +
      '<button type="button" class="otvm-search-clear" aria-label="Clear">&times;</button>');
    actions.insertAdjacentElement('afterend', sw);
    var meta = el('div', 'otvm-search-meta');
    sw.insertAdjacentElement('afterend', meta);

    var inp = $('.otvm-search-input', sw), clr = $('.otvm-search-clear', sw);
    function filter() {
      var raw = inp.value, q = raw.trim().toLowerCase();
      clr.classList.toggle('visible', raw.length > 0);
      if (!q) { pre.textContent = latestText; meta.textContent = ''; return; }
      var res = blocks.filter(function (b) { return b.toLowerCase().indexOf(q) >= 0; });
      meta.textContent = res.length + ' of ' + blocks.length + ' latest releases matching "' + raw.trim() + '"';
      pre.textContent = res.length ? res.join('') : 'No matches found for "' + raw.trim() + '"';
    }
    inp.addEventListener('input', filter);
    clr.addEventListener('click', function () { inp.value = ''; filter(); inp.focus(); });
  }

  function transformLicense() {
    var content = $('#content'); if (!content) return;
    var wrap = el('div', 'otvm-license-card');
    while (content.firstChild) wrap.appendChild(content.firstChild);
    content.appendChild(pageHead('License', 'GNU General Public License — Version 3'));
    content.appendChild(wrap);
  }

  if (mq.matches) build();
  mq.addEventListener('change', function (e) { if (e.matches) build(); });
})();
