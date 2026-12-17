/* AAEL website interactions. Plain JavaScript, no dependencies. */
document.documentElement.classList.add('js');

(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(selector, ctx) { return (ctx || doc).querySelector(selector); }
  function $all(selector, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(selector)); }
  function clean(value) { return String(value == null ? '' : value).trim(); }

  /* ---------- Mobile menu ---------- */
  var header = $('.site-header');
  var burger = $('.burger');
  var nav = $('#site-nav');

  if (header && burger && nav) {
    var setMenu = function (open) {
      header.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    burger.addEventListener('click', function (event) {
      event.stopPropagation();
      setMenu(!header.classList.contains('nav-open'));
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setMenu(false);
        burger.focus();
      }
    });

    doc.addEventListener('click', function (event) {
      if (header.classList.contains('nav-open') && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1000 && header.classList.contains('nav-open')) {
        setMenu(false);
      }
    });
  }

  /* ---------- Header state on scroll ---------- */
  if (header) {
    var setScrolled = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', setScrolled, { passive: true });
    setScrolled();
  }

  /* ---------- Active nav state fallback ---------- */
  var here = window.location.pathname.split('/').pop() || 'index.html';
  $all('.site-nav a').forEach(function (link) {
    var target = (link.getAttribute('href') || '').split('#')[0].split('?')[0];
    if (target && target === here) link.setAttribute('aria-current', 'page');
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = $all('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });

      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- Count-up numbers ---------- */
  var counters = $all('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    var animateCount = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      var startTime = null;
      var duration = 1400;
      var tick = function (time) {
        if (startTime === null) startTime = time;
        var progress = Math.min((time - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(tick);
        else el.textContent = String(target);
      };
      window.requestAnimationFrame(tick);
    };
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- Back to top ---------- */
  var toTop = $('[data-to-top]');
  if (toTop) {
    var toggleTop = function () {
      toTop.classList.toggle('show', window.scrollY > 520);
    };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Print button ---------- */
  $all('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });

  /* ---------- Project category filter ---------- */
  var filterBar = $('[data-project-filters]');
  if (filterBar) {
    var filterButtons = $all('[data-filter]', filterBar);
    var projectCards = $all('[data-project-category]');
    var projectStatus = $('#projectStatus');

    filterBar.addEventListener('click', function (event) {
      var button = event.target.closest('[data-filter]');
      if (!button) return;

      var filter = button.getAttribute('data-filter');
      var shown = 0;

      filterButtons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-project-category') === filter;
        card.hidden = !show;
        if (show) shown += 1;
      });

      if (projectStatus) {
        if (filter === 'all') {
          projectStatus.textContent = 'Showing all ' + shown + ' projects';
        } else {
          var label = button.textContent.trim();
          projectStatus.textContent = 'Showing ' + shown + ' ' + label + ' project' + (shown === 1 ? '' : 's');
        }
      }
    });
  }

  /* ---------- Project detail dialog ---------- */
  var projectDialog = $('#projectDialog');
  if (projectDialog && typeof projectDialog.showModal === 'function') {
    var projectOpeners = $all('[data-project-open]');
    var lastTrigger = null;

    var fillProject = function (button) {
      var set = function (selector, value) {
        var el = $(selector, projectDialog);
        if (el) el.textContent = value || '';
      };
      set('#pdCat', button.getAttribute('data-cat'));
      set('#pdTitle', button.getAttribute('data-title'));
      set('#pdClient', button.getAttribute('data-client'));
      set('#pdLocation', button.getAttribute('data-location'));
      set('#pdStatus', button.getAttribute('data-status'));
      set('#pdDesc', button.getAttribute('data-desc'));
      set('#pdYear', button.getAttribute('data-year') || 'Not stated');

      var link = $('#pdLink', projectDialog);
      if (link) {
        link.setAttribute('href', button.getAttribute('data-service-url') || 'contact.html');
        link.textContent = button.getAttribute('data-service-label') || 'Discuss a similar project';
      }

      var img = $('#pdImg', projectDialog);
      if (img) {
        img.setAttribute('src', button.getAttribute('data-img') || 'img/hero.jpg?v=2');
        img.setAttribute('alt', button.getAttribute('data-img-alt') || 'Project visual');
        img.style.objectPosition = button.getAttribute('data-img-pos') || 'center';
      }

      var dev = $('#pdDev', projectDialog);
      if (dev) dev.hidden = !button.getAttribute('data-dev');

      lastTrigger = button;
    };

    var openProject = function (button) {
      fillProject(button);
      projectDialog.showModal();
      doc.body.classList.add('modal-open');
      var slug = button.getAttribute('data-slug');
      if (slug) history.replaceState(null, '', '#project-' + slug);
    };

    projectOpeners.forEach(function (button) {
      button.addEventListener('click', function () { openProject(button); });
    });

    var cleanupProject = function () {
      doc.body.classList.remove('modal-open');
      if (window.location.hash.indexOf('#project-') === 0) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (lastTrigger && !projectDialog.open) lastTrigger.focus();
    };

    var closeProject = function () {
      if (projectDialog.open) projectDialog.close();
      cleanupProject();
    };

    $all('[data-pd-close]', projectDialog).forEach(function (button) {
      button.addEventListener('click', function () { closeProject(); });
    });

    projectDialog.addEventListener('click', function (event) {
      if (event.target === projectDialog) closeProject();
    });

    projectDialog.addEventListener('close', cleanupProject);
    projectDialog.addEventListener('cancel', function () {
      doc.body.classList.remove('modal-open');
    });

    var openFromHash = function () {
      var hash = window.location.hash;
      if (hash.indexOf('#project-') !== 0 || projectDialog.open) return;
      var slug = hash.slice(9);
      var match = projectOpeners.filter(function (button) {
        return button.getAttribute('data-slug') === slug;
      })[0];
      if (match) openProject(match);
    };

    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  /* ---------- Clients directory search ---------- */
  var clientSearch = $('#clientSearch');
  if (clientSearch) {
    var clientRows = $all('#clientBody tr');
    var clientCount = $('#clientCount');
    var clientEmpty = $('#clientEmpty');
    var clientTotal = clientRows.length;

    var filterClients = function (query) {
      var terms = clean(query).toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;

      clientRows.forEach(function (row) {
        var haystack = row.getAttribute('data-client') || '';
        var match = terms.every(function (term) { return haystack.indexOf(term) !== -1; });
        row.hidden = !match;
        if (match) shown += 1;
      });

      if (clientCount) {
        clientCount.textContent = terms.length
          ? 'Showing ' + shown + ' of ' + clientTotal + ' clients'
          : 'Showing all ' + clientTotal + ' clients';
      }
      if (clientEmpty) clientEmpty.hidden = shown !== 0;
    };

    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';
    if (initialQuery) clientSearch.value = initialQuery;
    filterClients(initialQuery);

    var clientTimer;
    clientSearch.addEventListener('input', function () {
      clearTimeout(clientTimer);
      clientTimer = setTimeout(function () { filterClients(clientSearch.value); }, 70);
    });

    var clientClear = $('[data-client-clear]');
    if (clientClear) {
      clientClear.addEventListener('click', function () {
        clientSearch.value = '';
        filterClients('');
        clientSearch.focus();
      });
    }
  }

  /* ---------- Service quote form: pre-select service ---------- */
  var quoteForm = $('#quoteForm');
  var serviceSelects = $all('select[data-service-select]');
  var requestedService = new URLSearchParams(window.location.search).get('service');

  if (requestedService && serviceSelects.length) {
    serviceSelects.forEach(function (select) {
      var hasOption = Array.prototype.some.call(select.options, function (option) {
        return option.value === requestedService;
      });
      if (hasOption) select.value = requestedService;
    });
  }

  $all('[data-request-service]').forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-request-service');
      var select = $('#quoteService') || serviceSelects[0];

      if (select && value) {
        var hasOption = Array.prototype.some.call(select.options, function (option) {
          return option.value === value;
        });
        if (hasOption) {
          select.value = value;
          try { select.dispatchEvent(new Event('change', { bubbles: true })); } catch (err) {}
        }
      }

      if (quoteForm) {
        quoteForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        var status = $('#quoteStatus');
        if (status && select) {
          status.textContent = 'Service selected: ' + select.options[select.selectedIndex].text + '. Add your details below.';
          status.classList.remove('is-error');
        }
        var firstField = quoteForm.querySelector('input, select, textarea');
        if (firstField) {
          setTimeout(function () {
            try { firstField.focus({ preventScroll: true }); } catch (err) { firstField.focus(); }
          }, reduceMotion ? 0 : 420);
        }
      }
    });
  });

  /* ---------- Message forms (contact + quote): WhatsApp or email ---------- */
  function bindMessageForm(form) {
    var formStatus = form.querySelector('[data-form-status]');
    var select = form.querySelector('select[data-service-select]');

    form.addEventListener('input', function () {
      if (formStatus && formStatus.classList.contains('is-error')) {
        formStatus.textContent = '';
        formStatus.classList.remove('is-error');
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        if (formStatus) {
          formStatus.textContent = 'Please complete the required fields.';
          formStatus.classList.add('is-error');
        }
        var invalid = form.querySelector(':invalid');
        if (invalid && invalid.focus) invalid.focus();
        return;
      }

      var data = new FormData(form);
      var name = clean(data.get('name'));
      var email = clean(data.get('email'));
      var phone = clean(data.get('phone'));
      var company = clean(data.get('company'));
      var subjectInput = clean(data.get('subject'));
      var message = clean(data.get('message'));
      var serviceValue = clean(data.get('service'));
      var serviceLabel = 'Not sure yet';
      var intro = form.getAttribute('data-intro') || 'I would like to discuss a project.';

      if (serviceValue && select && select.selectedIndex >= 0) {
        serviceLabel = select.options[select.selectedIndex].text;
      }

      var subject = subjectInput || (form.id === 'quoteForm' ? 'Quote request' : 'Project enquiry');
      var channel = event.submitter ? event.submitter.value : 'wa';

      var lines = [
        'Hello AAEL,',
        '',
        intro,
        '',
        'Name: ' + name,
        'Email: ' + (email || 'Not provided'),
        'Phone: ' + phone,
        'Company: ' + (company || 'Not provided'),
        'Service: ' + serviceLabel
      ];

      if (subjectInput) lines.push('Subject: ' + subjectInput);
      lines.push('', 'Message:', message);

      if (channel === 'email') {
        var mailSubject = subject + (serviceLabel !== 'Not sure yet' ? ' - ' + serviceLabel : '');
        window.location.href = 'mailto:info@advanced.com.bd?subject=' +
          encodeURIComponent(mailSubject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
        if (formStatus) {
          formStatus.textContent = 'Opening your email app with the message filled in.';
          formStatus.classList.remove('is-error');
        }
      } else {
        var whatsappUrl = 'https://wa.me/8801799007711?text=' + encodeURIComponent(lines.join('\n'));
        var win = window.open(whatsappUrl, '_blank', 'noopener');
        if (!win) window.location.href = whatsappUrl;
        if (formStatus) {
          formStatus.textContent = 'Opening WhatsApp with your message ready to send.';
          formStatus.classList.remove('is-error');
        }
      }
    });
  }

  $all('form[data-message-form]').forEach(bindMessageForm);

  /* ---------- Site search ---------- */
  var searchDialog = $('#searchDialog');
  var searchForm = $('#searchForm');
  var searchInput = $('#searchInput');
  var searchResults = $('#searchResults');
  var searchHint = $('#searchHint');
  var searchIndex = window.AAEL_SEARCH || null;
  var searchLoading = false;

  var quickLinks = [
    { t: 'Design & Consultancy', c: 'Service', u: 'services.html#design' },
    { t: 'Lightning Protection System (LPS)', c: 'Service', u: 'services.html#lps' },
    { t: 'Transformer & Power Distribution', c: 'Service', u: 'services.html#transformer' },
    { t: 'Testing, Reporting & Compliance', c: 'Service', u: 'services.html#testing' },
    { t: 'Fire Detection & Safety Systems', c: 'Service', u: 'services.html#fire' },
    { t: 'Projects', c: 'Page', u: 'projects.html' },
    { t: 'Clients & completed work', c: 'Page', u: 'clients.html' },
    { t: 'Contact & quote request', c: 'Page', u: 'contact.html' },
    { t: 'Resources & downloads', c: 'Page', u: 'resources.html' }
  ];

  function loadSearchIndex(callback) {
    if (searchIndex) { callback(); return; }
    if (window.AAEL_SEARCH) { searchIndex = window.AAEL_SEARCH; callback(); return; }
    if (searchLoading) return;
    searchLoading = true;

    var script = doc.createElement('script');
    script.src = 'js/search-index.js';
    script.async = true;
    script.onload = function () {
      searchLoading = false;
      searchIndex = window.AAEL_SEARCH || [];
      callback();
    };
    script.onerror = function () {
      searchLoading = false;
      searchIndex = [];
      callback();
    };
    doc.head.appendChild(script);
  }

  function renderSearch(rawQuery) {
    if (!searchResults) return;
    var query = clean(rawQuery).toLowerCase();
    searchResults.innerHTML = '';

    if (!query) {
      if (searchHint) searchHint.textContent = 'Quick links. Type a service, standard, project, client or page name.';
      quickLinks.forEach(function (item) { appendResult(item); });
      return;
    }

    if (!searchIndex) {
      if (searchHint) searchHint.textContent = 'Loading search…';
      return;
    }

    var terms = query.split(/\s+/).filter(Boolean);
    var matches = [];

    searchIndex.forEach(function (entry) {
      var title = (entry.t || '').toLowerCase();
      var keys = (entry.k || '').toLowerCase();
      var score = 0;
      var ok = terms.every(function (term) {
        if (title.indexOf(term) !== -1) { score += 4; return true; }
        if (keys.indexOf(term) !== -1) { score += 1; return true; }
        return false;
      });
      if (ok) {
        if (title.indexOf(query) !== -1) score += 4;
        if (title === query) score += 6;
        matches.push({ t: entry.t, c: entry.c, u: entry.u, score: score });
      }
    });

    matches.sort(function (a, b) { return b.score - a.score; });
    var total = matches.length;
    var shown = matches.slice(0, 24);

    if (searchHint) {
      searchHint.textContent = total
        ? total + (total === 1 ? ' result' : ' results') + (total > 24 ? ' — showing the top 24' : '') + ' for "' + clean(rawQuery) + '"'
        : '';
    }

    if (!shown.length) {
      var empty = doc.createElement('p');
      empty.className = 'sr-empty';
      empty.textContent = 'No matches for "' + clean(rawQuery) + '". Try "LPS", "testing", "substation", "Palmal" or "contact".';
      searchResults.appendChild(empty);
      return;
    }

    shown.forEach(appendResult);
  }

  function appendResult(item) {
    var link = doc.createElement('a');
    link.className = 'sr-item';
    link.href = item.u;

    var cat = doc.createElement('span');
    cat.className = 'sr-cat';
    cat.textContent = item.c || 'Page';

    var title = doc.createElement('strong');
    title.className = 'sr-title';
    title.textContent = item.t;

    link.appendChild(cat);
    link.appendChild(title);
    link.addEventListener('click', function () {
      setTimeout(closeSearch, 0);
    });
    searchResults.appendChild(link);
  }

  function openSearch() {
    if (!searchDialog) return;
    if (typeof searchDialog.showModal === 'function') {
      if (!searchDialog.open) searchDialog.showModal();
    } else {
      searchDialog.setAttribute('open', '');
    }
    doc.body.classList.add('modal-open');
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
    }
    loadSearchIndex(function () {
      renderSearch(searchInput ? searchInput.value : '');
    });
    renderSearch(searchInput ? searchInput.value : '');
  }

  function closeSearch() {
    if (!searchDialog || !searchDialog.open) return;
    if (typeof searchDialog.close === 'function') searchDialog.close();
    else searchDialog.removeAttribute('open');
    doc.body.classList.remove('modal-open');
  }

  if (searchDialog) {
    searchDialog.addEventListener('close', function () {
      doc.body.classList.remove('modal-open');
    });
    searchDialog.addEventListener('cancel', function () {
      doc.body.classList.remove('modal-open');
    });
    searchDialog.addEventListener('click', function (event) {
      if (event.target === searchDialog) closeSearch();
    });

    $all('[data-search-open]').forEach(function (button) {
      button.addEventListener('click', openSearch);
    });
    $all('[data-search-close]').forEach(function (button) {
      button.addEventListener('click', closeSearch);
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearch(searchInput.value);
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (event) {
        event.preventDefault();
        renderSearch(searchInput ? searchInput.value : '');
        var first = searchResults ? searchResults.querySelector('a.sr-item') : null;
        if (first) window.location.href = first.getAttribute('href');
      });
    }

    doc.addEventListener('keydown', function (event) {
      var tag = ((event.target && event.target.tagName) || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable);

      if ((event.key === 'k' || event.key === 'K') && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        openSearch();
        return;
      }
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        openSearch();
      }
    });
  }
})();
