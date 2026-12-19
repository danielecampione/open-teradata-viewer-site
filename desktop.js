/* ═══════════════════════════════════════════════════════════════════
   Open Teradata Viewer — Desktop Enhancements (≥861px only)
   Scroll reveals, typing terminal, lightbox, scroll progress,
   header effects, back-to-top, page transformations.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var d = document, mq = matchMedia('(min-width: 861px)');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }

  var built = false;

  function build() {
    if (built || !mq.matches) return;
    built = true;

    var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
    var menu = $('#menu');
    if (!menu) return;

    /* Load Google Fonts non-blockingly on desktop */
    if (!$('link[href*="fonts.googleapis.com"]')) {
      var fontLink = d.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap';
      d.head.appendChild(fontLink);
    }

    var links = $$('a', menu);
    var findHref = function (re) {
      for (var i = 0; i < links.length; i++) {
        if (re.test(links[i].getAttribute('href'))) return links[i];
      }
      return null;
    };
    var dlLink = findHref(/download/);
    var ftLink = findHref(/features/);

    /* ── 1. SCROLL PROGRESS BAR ── */
    var prog = el('div', 'dtk-progress', '<div class="dtk-progress-bar"></div>');
    d.body.appendChild(prog);
    var progBar = prog.firstChild;

    /* ── 2. BACK TO TOP BUTTON ── */
    var topBtn = el('button', 'dtk-top', '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 16V4M10 4L4 10M10 4L16 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    topBtn.setAttribute('aria-label', 'Back to top');
    topBtn.onclick = function () { scrollTo({ top: 0, behavior: 'smooth' }); };
    d.body.appendChild(topBtn);

    /* ── 3. HEADER SCROLL CLASS ── */
    var header = $('#header');
    function onScroll() {
      var y = window.scrollY || pageYOffset;
      var docH = d.documentElement.scrollHeight - innerHeight;
      if (docH > 0) progBar.style.width = (y / docH * 100) + '%';
      if (header) header.classList.toggle('scrolled', y > 40);
      topBtn.classList.toggle('visible', y > 400);
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ── 4. HERO SECTION (About pages) ── */
    if (/^index/.test(page)) {
      buildHero(header, dlLink, ftLink);
    }

    /* ── 5. FEATURES PAGE TRANSFORMATION ── */
    if (page === 'features') {
      transformFeatures();
    }

    /* ── 6. DOWNLOAD PAGE TRANSFORMATION ── */
    if (page === 'download') {
      transformDownload();
    }

    /* ── 7. PLUGINS PAGE TRANSFORMATION ── */
    if (page === 'plugins') {
      transformPlugins();
    }

    /* ── 8. LINKS PAGE TRANSFORMATION ── */
    if (page === 'links') {
      transformLinks();
    }

    /* ── 9. MANUAL PAGE TRANSFORMATION ── */
    if (page === 'manual') {
      transformManual();
    }

    /* ── 10. CHANGELOG PAGE TRANSFORMATION ── */
    if (page === 'changes') {
      transformChangelog();
    }

    /* ── 11. LICENSE PAGE TRANSFORMATION ── */
    if (page === 'license') {
      transformLicense();
    }

    /* ── 12. ABOUT PAGE CONTENT CARD ── */
    if (/^index/.test(page)) {
      transformAboutContent();
    }

    /* ── 13. SCROLL REVEAL (IntersectionObserver) ── */
    if ('IntersectionObserver' in window && !still) {
      setupScrollReveal(page);
    }

    /* ── 14. SCREENSHOTS PAGE HEADER + LIGHTBOX ── */
    if (page === 'screenshots') {
      transformScreenshots();
      setupLightbox();
    }

    /* ── 15. SMOOTH LINK TRANSITIONS & BFCACHE RESTORE ── */
    addEventListener('pageshow', function (e) {
      if (e.persisted) {
        d.body.style.opacity = '';
        d.body.style.transform = '';
        d.body.style.transition = '';
      }
    });
    $$('#menu a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http')) return;
        e.preventDefault();
        d.body.style.opacity = '0';
        d.body.style.transform = 'translateY(-8px)';
        d.body.style.transition = 'opacity .3s, transform .3s';
        setTimeout(function () { location.href = href; }, 280);
      });
    });
  }

  /* ================================================================
     HERO BUILDER
     ================================================================ */
  function buildHero(header, dlLink, ftLink) {
    var rows = '';
    for (var i = 0; i < 6; i++) {
      rows += '<i style="--i:' + i + ';--w:' + (50 + (i * 37) % 45) + '%"></i>';
    }

    var heroHTML =
      '<div class="dtk-hero">' +
        '<div class="dtk-hero-inner">' +
          '<div class="dtk-hero-text">' +
            '<div class="dtk-hero-badge">Open Source · Java · JDBC</div>' +
            '<h1>Open Teradata<br>Viewer</h1>' +
            '<p>Query, update and administer your database with ease. Create reports, synchronize data — all from one powerful, cross-platform interface.</p>' +
            '<div class="dtk-hero-actions">' +
              (dlLink ? '<a class="dtk-btn primary" href="' + dlLink.getAttribute('href') + '"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2v10m0 0l-4-4m4 4l4-4M3 14h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Download</a>' : '') +
              (ftLink ? '<a class="dtk-btn secondary" href="' + ftLink.getAttribute('href') + '">Explore Features →</a>' : '') +
            '</div>' +
          '</div>' +
          '<div class="dtk-terminal" aria-hidden="true">' +
            '<div class="dtk-terminal-bar">' +
              '<span class="dtk-terminal-dot"></span>' +
              '<span class="dtk-terminal-dot"></span>' +
              '<span class="dtk-terminal-dot"></span>' +
              '<span class="dtk-terminal-title">Open Teradata Viewer</span>' +
            '</div>' +
            '<div class="dtk-terminal-body">' +
              '<span class="prompt">otv&gt; </span><span class="query"></span><span class="cursor"></span>' +
              '<div class="dtk-rows">' + rows + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (header) header.insertAdjacentHTML('afterend', heroHTML);

    var term = $('.dtk-terminal');
    // Stagger hero children entrance
    if (!still) {
      $$('.dtk-hero-text > *').forEach(function (child, i) {
        child.style.opacity = '0';
        child.style.transform = 'translateY(28px)';
        child.style.transition = 'opacity .7s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1)';
        child.style.transitionDelay = (0.15 + i * 0.1) + 's';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            child.style.opacity = '1';
            child.style.transform = 'none';
          });
        });
      });
      if (term) {
        term.style.opacity = '0';
        term.style.transform = 'translateY(32px) scale(0.97)';
        term.style.transition = 'opacity .8s cubic-bezier(.22,1,.36,1), transform .9s cubic-bezier(.22,1,.36,1)';
        term.style.transitionDelay = '0.5s';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            term.style.opacity = '1';
            term.style.transform = 'none';
          });
        });
      }
    }

    // Typing animation
    var queryEl = $('.query', term);
    var dbs = ['teradata', 'oracle', 'mysql', 'db2', 'sqlite'];
    var k = 0;
    function colorize(s) {
      return s.replace(/SELECT|FROM/g, '<span class="keyword">$&</span>');
    }

    setTimeout(function cycle() {
      var s = 'SELECT * FROM ' + dbs[k++ % dbs.length] + ';';
      var n = 0;
      if (still) {
        queryEl.innerHTML = colorize(s);
        term.classList.add('run');
        return;
      }
      term.classList.remove('run');
      (function type() {
        queryEl.innerHTML = colorize(s.slice(0, ++n));
        if (n < s.length) return setTimeout(type, 50);
        term.classList.add('run');
        setTimeout(cycle, 3500);
      })();
    }, 800);
  }

  /* ================================================================
     FEATURES PAGE TRANSFORMATION
     ================================================================ */
  function transformFeatures() {
    var content = $('#content');
    if (!content) return;

    var featureIcons = {
      'Cross database': '🗄️',
      'Cross platform': '💻',
      'SQL Editing': '✏️',
      'Data Editing': '📊',
      'Reporting': '📄',
      'Database synchronization': '🔄',
      'Efficiency': '⚡'
    };

    var h4s = $$('h4', content);
    if (!h4s.length) return;

    var grid = el('div', 'dtk-features-grid');
    var sections = [];

    // Gather feature sections: each starts at h4 and ends before the next h4
    h4s.forEach(function (h4, idx) {
      var title = h4.textContent.trim();
      var bodyNodes = [];
      var next = h4.nextSibling;
      while (next && !(next.nodeType === 1 && next.tagName === 'H4')) {
        bodyNodes.push(next);
        next = next.nextSibling;
      }

      // Preserve inline links and split by <br> into clean paragraphs
      var lines = [];
      var curLine = '';
      bodyNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          curLine += n.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        } else if (n.nodeType === 1) {
          if (n.tagName === 'BR') {
            var trimmed = curLine.replace(/\s+/g, ' ').trim();
            if (trimmed) lines.push(trimmed);
            curLine = '';
          } else {
            curLine += n.outerHTML;
          }
        }
      });
      var lastTrimmed = curLine.replace(/\s+/g, ' ').trim();
      if (lastTrimmed) lines.push(lastTrimmed);

      var bodyHTML = lines.map(function (line) { return '<p>' + line + '</p>'; }).join('');

      sections.push({
        title: title,
        bodyHTML: bodyHTML,
        icon: featureIcons[title] || '🔧'
      });
    });

    // Clear content and build cards
    content.innerHTML = '';

    // Add page header
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">Features</h1>' +
      '<p class="dtk-page-subtitle">Everything you need to work with databases efficiently</p>'
    );
    content.appendChild(pageHeader);
    content.appendChild(grid);

    sections.forEach(function (sec, i) {
      var card = el('div', 'dtk-feature-card dtk-reveal');
      card.style.transitionDelay = (i * 70) + 'ms';
      card.innerHTML =
        '<div class="icon">' + sec.icon + '</div>' +
        '<h4>' + sec.title + '</h4>' +
        sec.bodyHTML;
      grid.appendChild(card);
    });
  }

  /* ================================================================
     DOWNLOAD PAGE TRANSFORMATION
     ================================================================ */
  function transformDownload() {
    var content = $('#content');
    if (!content) return;

    // Parse download sections
    var h4s = $$('h4', content);
    if (!h4s.length) return;

    var downloadTitle = h4s[0] ? h4s[0].textContent.trim() : 'Download';
    var sysReqTitle = h4s[1] ? h4s[1].textContent.trim() : '';

    // Get all download links with their associated images
    var allLinks = $$('a', content);
    var downloadItems = [];
    var sysReqItems = [];
    var inSysReq = false;

    allLinks.forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      var imgs = $$('img', a);
      var text = a.textContent.trim();

      // Check if we're past the system requirements heading
      var node = a;
      while (node && node !== content) {
        if (node.previousElementSibling && node.previousElementSibling.tagName === 'H4' && /system/i.test(node.previousElementSibling.textContent)) {
          inSysReq = true;
        }
        node = node.parentElement;
      }

      if (imgs.length > 0) {
        var item = {
          href: href,
          imgSrcs: imgs.map(function (im) { return im.getAttribute('src') || im.src; }),
          text: text.replace(/\s+/g, ' ').trim()
        };
        // Determine labels from text
        if (/windows.*installer/i.test(text)) item.label = 'Windows Installer';
        else if (/linux/i.test(text)) item.label = 'Linux / Solaris / Mac OS X';
        else if (/sources/i.test(text)) item.label = 'Source Code';
        else if (/java/i.test(text)) item.label = text;
        else item.label = text;

        if (inSysReq) sysReqItems.push(item);
        else downloadItems.push(item);
      }
    });

    function buildDlIcons(srcs) {
      if (srcs.length === 1) return '<img src="' + srcs[0] + '" alt="" />';
      return '<span class="dtk-dl-icons">' + srcs.map(function (s) {
        return '<img src="' + s + '" alt="" />';
      }).join('') + '</span>';
    }

    // Rebuild
    content.innerHTML = '';

    // Page header
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">' + downloadTitle + '</h1>' +
      '<p class="dtk-page-subtitle">Get started in minutes. Choose your platform below.</p>'
    );
    content.appendChild(pageHeader);

    // Download cards
    if (downloadItems.length) {
      var dlGrid = el('div', 'dtk-dl-grid');
      downloadItems.forEach(function (item, i) {
        var card = el('a', 'dtk-dl-card dtk-reveal');
        card.href = item.href;
        card.style.transitionDelay = (i * 80) + 'ms';
        card.innerHTML =
          buildDlIcons(item.imgSrcs) +
          '<span>' + item.label + '</span>' +
          '<span class="arrow">→</span>';
        dlGrid.appendChild(card);
      });
      content.appendChild(dlGrid);
    }

    // System requirements
    if (sysReqTitle) {
      var sysH = el('h4', '', sysReqTitle);
      content.appendChild(el('br'));
      content.appendChild(sysH);
      if (sysReqItems.length) {
        var sysGrid = el('div', 'dtk-dl-grid');
        sysReqItems.forEach(function (item, i) {
          var card = el('a', 'dtk-dl-card dtk-reveal');
          card.href = item.href;
          card.style.transitionDelay = ((downloadItems.length + i) * 80) + 'ms';
          card.innerHTML =
            buildDlIcons(item.imgSrcs) +
            '<span>' + item.label + '</span>' +
            '<span class="arrow">→</span>';
          sysGrid.appendChild(card);
        });
        content.appendChild(sysGrid);
      }
    }
  }

  /* ================================================================
     SCROLL REVEAL SETUP
     ================================================================ */
  function setupScrollReveal(page) {
    var items = $$('.dtk-reveal');

    // For pages NOT already transformed, wrap content sections
    if (!items.length) {
      var content = $('#content');
      if (content) {
        var children = [].slice.call(content.childNodes);
        var currentGroup = null;
        var groups = [];

        children.forEach(function (node) {
          if (node.nodeType === 1) {
            if (node.classList.contains('dtk-page-header') || node.classList.contains('dtk-search-bar') || node.classList.contains('dtk-toc') || node.classList.contains('dtk-changelog-actions') || (page === 'changes' && node.tagName === 'PRE')) {
              currentGroup = null;
              return;
            }
            if (node.tagName === 'H4' || node.tagName === 'HR') {
              currentGroup = el('div', 'dtk-reveal');
              content.insertBefore(currentGroup, node);
              groups.push(currentGroup);
            }
          } else if (node.nodeType === 8 || (node.nodeType === 3 && !node.textContent.trim())) {
            if (!currentGroup) return;
          }
          if (!currentGroup) {
            currentGroup = el('div', 'dtk-reveal');
            content.insertBefore(currentGroup, node);
            groups.push(currentGroup);
          }
          currentGroup.appendChild(node);
        });
        items = groups;
      }
    }

    if (!items.length) return;

    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('dtk-visible');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });

    items.forEach(function (g) {
      revealIO.observe(g);
    });
  }

  /* ================================================================
     SCREENSHOTS PAGE — Add page header
     ================================================================ */
  function transformScreenshots() {
    var accordion = $('.accordian');
    if (!accordion) return;

    var pageHeader = el('div', 'dtk-page-header');
    pageHeader.innerHTML =
      '<h1 class="dtk-page-title">Screenshots</h1>' +
      '<p class="dtk-page-subtitle">See Open Teradata Viewer in action — click any image to enlarge</p>';

    // Wrap accordion in a content-width container
    var wrapper = el('div', 'dtk-screenshots-wrap');
    accordion.parentNode.insertBefore(wrapper, accordion);
    wrapper.appendChild(pageHeader);
    wrapper.appendChild(accordion);
  }

  /* ================================================================
     SCREENSHOTS LIGHTBOX
     ================================================================ */
  function setupLightbox() {
    var thumbs = $$('.accordian li img');
    var captions = $$('.image_title a').map(function (a) { return a.textContent.trim(); });

    if (!thumbs.length) return;

    var lb = el('div', 'dtk-lightbox');
    lb.innerHTML =
      '<button class="dtk-lightbox-close" aria-label="Close">&times;</button>' +
      '<button class="dtk-lightbox-nav prev" aria-label="Previous">‹</button>' +
      '<button class="dtk-lightbox-nav next" aria-label="Next">›</button>' +
      '<img src="" alt="" />' +
      '<div class="dtk-lightbox-caption"></div>' +
      '<div class="dtk-lightbox-counter"></div>';
    d.body.appendChild(lb);

    var lbImg = $('img', lb);
    var lbCap = $('.dtk-lightbox-caption', lb);
    var lbCounter = $('.dtk-lightbox-counter', lb);
    var prevBtn = $('.dtk-lightbox-nav.prev', lb);
    var nextBtn = $('.dtk-lightbox-nav.next', lb);
    var lbIdx = 0;

    function updateNav(i) {
      prevBtn.disabled = i <= 0;
      nextBtn.disabled = i >= thumbs.length - 1;
    }

    function showLB(i) {
      lbIdx = i;
      updateNav(i);
      // Animate image transition
      lbImg.style.opacity = '0';
      lbImg.style.transform = 'scale(0.95)';
      setTimeout(function () {
        lbImg.src = thumbs[i].src;
        lbImg.alt = captions[i] || '';
        lbCap.textContent = captions[i] || '';
        lbCounter.textContent = (i + 1) + ' / ' + thumbs.length;
        lbImg.style.opacity = '1';
        lbImg.style.transform = 'none';
      }, 150);
    }

    function openLB(i) {
      lbIdx = i;
      updateNav(i);
      lbImg.src = thumbs[i].src;
      lbImg.alt = captions[i] || '';
      lbCap.textContent = captions[i] || '';
      lbCounter.textContent = (i + 1) + ' / ' + thumbs.length;
      lb.classList.add('active');
      d.body.style.overflow = 'hidden';
    }

    function closeLB() {
      lb.classList.remove('active');
      d.body.style.overflow = '';
    }

    $$('.accordian li').forEach(function (li, i) {
      li.addEventListener('click', function (e) {
        e.preventDefault();
        openLB(i);
      });
    });

    $('.dtk-lightbox-close', lb).onclick = closeLB;
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLB();
    });

    prevBtn.onclick = function (e) {
      e.stopPropagation();
      if (lbIdx > 0) showLB(lbIdx - 1);
    };
    nextBtn.onclick = function (e) {
      e.stopPropagation();
      if (lbIdx < thumbs.length - 1) showLB(lbIdx + 1);
    };

    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('active')) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowRight' && lbIdx < thumbs.length - 1) showLB(lbIdx + 1);
      if (e.key === 'ArrowLeft' && lbIdx > 0) showLB(lbIdx - 1);
    });
  }

  /* ================================================================
     PLUGINS PAGE TRANSFORMATION
     ================================================================ */
  function transformPlugins() {
    var content = $('#content');
    if (!content) return;

    var h4s = $$('h4', content);
    if (!h4s.length) return;

    var rawHTML = content.innerHTML;
    content.innerHTML = '';

    // Add page header
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">Plugins</h1>' +
      '<p class="dtk-page-subtitle">Extend Open Teradata Viewer with official plugins</p>'
    );
    content.appendChild(pageHeader);

    // Parse sections from saved HTML
    var tempDiv = el('div', '', rawHTML);
    var pluginCards = [];
    var installSection = null;

    $$('h4', tempDiv).forEach(function (h4) {
      var title = h4.textContent.trim();
      var bodyNodes = [];
      var n = h4.nextSibling;
      while (n && !(n.nodeType === 1 && n.tagName === 'HR') && !(n.nodeType === 1 && n.tagName === 'H4')) {
        bodyNodes.push(n.cloneNode(true));
        n = n.nextSibling;
      }

      if (/installation/i.test(title)) {
        installSection = { title: title, nodes: bodyNodes };
      } else if (/download/i.test(title)) {
        var imgSrc = '';
        var imgAlt = '';
        var desc = '';
        var dlHref = '';
        var dlLabel = '';
        var srcHref = '';

        bodyNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;

          // Collect download & source links
          var anchorList = node.tagName === 'A' ? [node] : $$('a', node);
          anchorList.forEach(function (a) {
            var href = a.getAttribute('href') || '';
            var text = a.textContent.replace(/\s+/g, ' ').trim();
            if (!href) return;
            if (/sources/i.test(text) || /_src\./i.test(href)) {
              srcHref = href;
            } else if (!dlHref) {
              dlHref = href;
              dlLabel = text;
            }
          });

          // Find screenshot image and caption inside .img container
          var imgBox = (node.classList && node.classList.contains('img')) ? node : $('.img', node);
          if (imgBox) {
            var scImg = $('img', imgBox);
            if (scImg) {
              imgSrc = scImg.getAttribute('src') || scImg.src;
              imgAlt = scImg.getAttribute('alt') || '';
            }
            desc = imgBox.textContent.replace(/\s+/g, ' ').trim();
          }
        });

        pluginCards.push({
          title: title.replace(/^Download\s+/i, '').replace(/\s+for Open Teradata Viewer$/i, ''),
          dlHref: dlHref,
          dlLabel: dlLabel,
          srcHref: srcHref,
          imgSrc: imgSrc,
          imgAlt: imgAlt,
          desc: desc
        });
      }
    });

    // Render installation instructions cleanly into Linux / Windows cards
    if (installSection) {
      var instCard = el('div', 'dtk-plugin-section dtk-reveal');
      var tempInst = el('div', '');
      installSection.nodes.forEach(function (n) { tempInst.appendChild(n); });
      var instText = tempInst.innerHTML
        .split(/<br\s*\/?>\s*<br\s*\/?>/i)
        .map(function (s) { return s.replace(/^\s*for\s+/i, '').trim(); })
        .filter(Boolean);

      var instHTML = '<h4>' + installSection.title + '</h4>';
      if (instText.length > 1) {
        instHTML += '<div class="dtk-install-grid">' +
          instText.map(function (block) {
            return '<div class="dtk-install-item">' + block + '</div>';
          }).join('') +
        '</div>';
      } else {
        instHTML += '<p style="margin:0">' + tempInst.innerHTML + '</p>';
      }
      instCard.innerHTML = instHTML;
      content.appendChild(instCard);
    }

    // Render plugin cards
    pluginCards.forEach(function (plugin, i) {
      var card = el('div', 'dtk-plugin-section dtk-reveal');
      card.style.transitionDelay = ((i + 1) * 100) + 'ms';

      var cardHTML = '<h4>' + plugin.title + '</h4>';
      if (plugin.desc) {
        cardHTML += '<p style="color:#5a7a98;margin:0 0 16px;font-size:15px">' + plugin.desc + '</p>';
      }
      if (plugin.imgSrc) {
        cardHTML += '<div class="dtk-plugin-img"><img src="' + plugin.imgSrc + '" alt="' + plugin.imgAlt + '" /></div>';
      }
      if (plugin.dlHref || plugin.srcHref) {
        cardHTML += '<div class="dtk-plugin-actions">';
        if (plugin.dlHref) {
          var osText = plugin.dlLabel ? 'Download (' + plugin.dlLabel.replace(/\s+/g, ' / ') + ')' : 'Download';
          cardHTML += '<a class="dtk-btn primary" href="' + plugin.dlHref + '"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2v10m0 0l-4-4m4 4l4-4M3 14h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> ' + osText + '</a>';
        }
        if (plugin.srcHref) {
          cardHTML += '<a class="dtk-btn ghost" href="' + plugin.srcHref + '"><img src="images/edit.png" alt="" width="16" height="16" style="border-radius:0;box-shadow:none;transform:none" /> Source Code</a>';
        }
        cardHTML += '</div>';
      }

      card.innerHTML = cardHTML;
      content.appendChild(card);
    });
  }

  /* ================================================================
     LINKS PAGE TRANSFORMATION
     ================================================================ */
  function transformLinks() {
    var content = $('#content');
    if (!content) return;

    var allLinks = $$('a', content);
    var allImgs = $$('img', content);

    // Save original content
    var savedLinks = [];
    allLinks.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var text = a.textContent.trim();
      var imgs = $$('img', a);
      var imgSrc = imgs.length ? imgs[0].getAttribute('src') || '' : '';
      var imgAlt = imgs.length ? imgs[0].getAttribute('alt') || '' : '';
      savedLinks.push({ href: href, text: text, imgSrc: imgSrc, imgAlt: imgAlt, isImage: imgs.length > 0 && !text.replace(/\s/g, '').length });
    });

    content.innerHTML = '';

    // Page header
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">Links</h1>' +
      '<p class="dtk-page-subtitle">Resources, tools, and libraries used by Open Teradata Viewer</p>'
    );
    content.appendChild(pageHeader);

    // Links grid
    var grid = el('div', 'dtk-links-grid');

    var linkIcons = {
      'intellij': '🧠',
      'sourceforge': '📦',
      'github': '🐙',
      'poi': '📊',
      'apache': '📊',
      'itext': '📄',
      'launch4j': '🚀',
      'nsis': '📀',
      'crystal': '💎',
      'everaldo': '💎'
    };

    savedLinks.forEach(function (link, i) {
      // Skip validator badges and pure-image links
      if (link.isImage && /validator|w3\.org\/Icons/i.test(link.href + link.imgSrc)) return;
      if (!link.text && !link.imgSrc) return;

      var icon = '🔗';
      Object.keys(linkIcons).forEach(function (key) {
        if (link.href.toLowerCase().indexOf(key) >= 0 || link.text.toLowerCase().indexOf(key) >= 0) {
          icon = linkIcons[key];
        }
      });

      var displayText = link.text || link.imgAlt || link.href;

      var card = el('a', 'dtk-link-card dtk-reveal');
      card.href = link.href;
      card.target = '_blank';
      card.rel = 'noopener';
      card.style.transitionDelay = (i * 70) + 'ms';
      card.innerHTML =
        '<div class="icon">' + icon + '</div>' +
        '<div class="dtk-link-info">' +
          '<span class="dtk-link-name">' + displayText + '</span>' +
          '<span class="dtk-link-url">' + link.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '') + '</span>' +
        '</div>' +
        '<span class="arrow">→</span>';

      grid.appendChild(card);
    });

    content.appendChild(grid);
  }

  /* ================================================================
     MANUAL PAGE TRANSFORMATION — Grouped TOC (replaces raw TOC)
     ================================================================ */
  function transformManual() {
    var content = $('#content');
    if (!content) return;

    // Find the first actual content section heading (has <a name="...">)
    var h4s = $$('h4', content);
    var firstContentH4 = null;
    for (var i = 0; i < h4s.length; i++) {
      if ($('a[name]', h4s[i])) {
        firstContentH4 = h4s[i];
        break;
      }
    }

    // Collect and remove old TOC nodes (everything before firstContentH4)
    var tocGroups = [];
    if (firstContentH4) {
      var curGroup = null;
      var node = content.firstChild;
      var toRemove = [];
      while (node && node !== firstContentH4) {
        toRemove.push(node);
        if (node.nodeType === 1 && node.tagName === 'H4') {
          curGroup = { title: node.textContent.trim(), items: [] };
          tocGroups.push(curGroup);
        } else if (node.nodeType === 1 && node.tagName === 'A' && curGroup) {
          var href = node.getAttribute('href') || '';
          var imgs = $$('img', node);
          var iconHTML = imgs.length ? '<img src="' + (imgs[0].getAttribute('src') || imgs[0].src) + '" alt="" />' : '';
          var label = node.textContent.replace(/\s+/g, ' ').trim();
          if (href && label) {
            curGroup.items.push({ href: href, label: label, iconHTML: iconHTML });
          }
        }
        node = node.nextSibling;
      }
      toRemove.forEach(function (n) { content.removeChild(n); });
    }

    // Page header
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">Manual</h1>' +
      '<p class="dtk-page-subtitle">Complete guide to using Open Teradata Viewer</p>'
    );
    content.insertBefore(pageHeader, content.firstChild);

    // Build modern categorized TOC
    if (tocGroups.length) {
      var tocEl = el('div', 'dtk-toc');
      var tocHTML = '<h3>Contents</h3><div class="dtk-toc-groups">';
      tocGroups.forEach(function (grp) {
        if (!grp.items.length) return;
        tocHTML += '<div class="dtk-toc-group"><h5>' + grp.title + '</h5><ul>';
        grp.items.forEach(function (it) {
          tocHTML += '<li><a href="' + it.href + '">' + it.iconHTML + '<span>' + it.label + '</span></a></li>';
        });
        tocHTML += '</ul></div>';
      });
      tocHTML += '</div>';
      tocEl.innerHTML = tocHTML;
      pageHeader.insertAdjacentElement('afterend', tocEl);
    }
  }

  /* ================================================================
     CHANGELOG PAGE TRANSFORMATION
     ================================================================ */
  function transformChangelog() {
    var content = $('#content');
    if (!content) return;

    var pre = $('pre', content);
    var originalText = pre ? pre.textContent : '';
    var allBlocks = originalText ? originalText.split(/(?=^\d+(?:\.\d+)+\w?\s*\()/m).filter(function (b) { return b.trim(); }) : [];
    var blocks = allBlocks.slice(0, 3);
    var latestText = blocks.join('');
    if (pre && allBlocks.length > 3) {
      pre.textContent = latestText;
    }

    // Grab or build full changelog (.txt) download link
    var existingDl = $('.changelog-download a', content);
    var dlHref = existingDl ? existingDl.getAttribute('href') : 'changes.txt';
    var oldDlWrap = $('.changelog-download', content);
    if (oldDlWrap) oldDlWrap.parentNode.removeChild(oldDlWrap);

    // Add page header with full changelog (.txt) download button
    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">Changelog</h1>' +
      '<p class="dtk-page-subtitle">Latest ' + blocks.length + ' releases — download the complete history in .txt format</p>' +
      '<div class="dtk-changelog-actions">' +
        '<a class="dtk-btn ghost" href="' + dlHref + '" download="changes.txt">' +
          '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2v10m0 0l-4-4m4 4l4-4M3 14h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          ' Download full changelog (changes.txt)' +
        '</a>' +
      '</div>'
    );
    content.insertBefore(pageHeader, content.firstChild);

    if (!pre) return;

    // Add search/filter bar with clear button and match count
    var searchBar = el('div', 'dtk-search-bar',
      '<div class="dtk-search-wrap">' +
        '<input type="text" class="dtk-search-input" placeholder="Filter latest releases by keyword or version (e.g. 0.4a, Java, Radiance)…" aria-label="Search changelog" />' +
        '<button type="button" class="dtk-search-clear" aria-label="Clear search">&times;</button>' +
      '</div>' +
      '<div class="dtk-search-meta"></div>'
    );
    pageHeader.insertAdjacentElement('afterend', searchBar);

    var input = $('.dtk-search-input', searchBar);
    var clearBtn = $('.dtk-search-clear', searchBar);
    var meta = $('.dtk-search-meta', searchBar);

    function applyFilter() {
      var raw = input.value;
      var query = raw.trim().toLowerCase();
      clearBtn.classList.toggle('visible', raw.length > 0);
      if (!query) {
        pre.textContent = latestText;
        meta.textContent = '';
        return;
      }
      var filtered = blocks.filter(function (block) {
        return block.toLowerCase().indexOf(query) >= 0;
      });
      meta.textContent = filtered.length + ' of ' + blocks.length + ' latest releases matching "' + raw.trim() + '"';
      pre.textContent = filtered.length ? filtered.join('') : 'No matches found in the latest 3 releases for "' + raw.trim() + '"';
    }

    input.addEventListener('input', applyFilter);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) {
        input.value = '';
        applyFilter();
      }
    });
    clearBtn.addEventListener('click', function () {
      input.value = '';
      applyFilter();
      input.focus();
    });
  }

  /* ================================================================
     LICENSE PAGE TRANSFORMATION
     ================================================================ */
  function transformLicense() {
    var content = $('#content');
    if (!content) return;

    var pageHeader = el('div', 'dtk-page-header',
      '<h1 class="dtk-page-title">License</h1>' +
      '<p class="dtk-page-subtitle">GNU General Public License — Version 3</p>'
    );

    // Wrap in a styled card
    var wrapper = el('div', 'dtk-license-card');
    while (content.firstChild) {
      wrapper.appendChild(content.firstChild);
    }
    content.appendChild(pageHeader);
    content.appendChild(wrapper);
  }

  /* ================================================================
     ABOUT PAGE — CONTENT CARD
     ================================================================ */
  function transformAboutContent() {
    var content = $('#content');
    if (!content) return;

    var card = el('div', 'dtk-about-card dtk-reveal');
    var children = [].slice.call(content.childNodes);

    // Separate Softpedia badge from main prose
    var badgeLink = null;
    var proseNodes = [];
    children.forEach(function (node) {
      if (node.nodeType === 1 && node.tagName === 'A') {
        var img = $('img', node);
        if (img && /sp100free/i.test(img.getAttribute('src') || img.src)) {
          badgeLink = node;
          return;
        }
      }
      proseNodes.push(node);
    });

    // Group prose nodes into clean <p> paragraphs (splitting on <br>)
    var curP = el('p', '');
    proseNodes.forEach(function (node) {
      if (node.nodeType === 1 && node.tagName === 'BR') {
        if (curP.textContent.trim() || curP.children.length) {
          card.appendChild(curP);
          curP = el('p', '');
        }
      } else {
        curP.appendChild(node);
      }
    });
    if (curP.textContent.trim() || curP.children.length) {
      card.appendChild(curP);
    }

    // Add badge in a special wrapper
    if (badgeLink) {
      var badgeWrap = el('div', 'dtk-badge-wrap');
      badgeWrap.appendChild(badgeLink);
      badgeWrap.insertAdjacentHTML('beforeend', '<span style="color:#5a7a98;font-size:14px">Certified 100% free of spyware, adware and viruses</span>');
      card.appendChild(badgeWrap);
    }

    content.innerHTML = '';
    content.appendChild(card);
  }

  /* ── INIT ── */
  if (d.readyState === 'loading') {
    d.addEventListener('DOMContentLoaded', function () { if (mq.matches) build(); });
  } else {
    if (mq.matches) build();
  }
  mq.addEventListener('change', function (e) { if (e.matches) build(); });

})();
