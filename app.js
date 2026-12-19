(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var data = null;
  var lang = 'fr';
  var active = 'all';
  var observer = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try { lang = localStorage.getItem('lang') || 'fr'; } catch (e) {}
  if (lang !== 'fr' && lang !== 'en') lang = 'fr';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Thème ---------- */
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncThemeBtn() {
    var dark = currentTheme() === 'dark';
    $('theme-btn').setAttribute('aria-pressed', String(dark));
  }
  $('theme-btn').addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('theme', next);
    syncThemeBtn();
  });

  /* ---------- Langue ---------- */
  $('lang-btn').addEventListener('click', function () {
    lang = lang === 'fr' ? 'en' : 'fr';
    store('lang', lang);
    render();
  });

  /* ---------- Filtre ---------- */
  function applyFilter() {
    var items = document.querySelectorAll('[data-themes]');
    items.forEach(function (n) {
      var t = n.getAttribute('data-themes').split(' ');
      var match = active === 'all' || t.indexOf(active) !== -1;
      n.classList.toggle('dim', !match);
    });
    document.querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', String(c.getAttribute('data-theme') === active));
    });
  }

  function tagList(c, themes) {
    var ul = el('ul', 'tags');
    themes.forEach(function (t) { ul.appendChild(el('li', null, c.themeNames[t])); });
    return ul;
  }

  /* ---------- Rendu ---------- */
  function render() {
    var c = data[lang];
    var ui = c.ui;
    root.lang = lang;
    document.title = c.meta.title;
    document.querySelector('meta[name="description"]').setAttribute('content', c.meta.description);
    document.querySelector('meta[property="og:description"]').setAttribute('content', c.hero.tagline);
    document.querySelector('meta[property="og:locale"]').setAttribute('content', lang === 'fr' ? 'fr_BE' : 'en_GB');

    $('skip').textContent = ui.skip;
    var lb = $('lang-btn');
    lb.textContent = ui.langLabel;
    lb.setAttribute('aria-label', ui.langToggle);
    lb.lang = lang === 'fr' ? 'en' : 'fr';
    $('theme-btn').setAttribute('aria-label', ui.themeToggle);
    syncThemeBtn();

    $('hero-kicker').textContent = c.hero.kicker;
    $('hero-title').textContent = c.hero.title;
    $('hero-tagline').textContent = c.hero.tagline;
    $('hero-intro').textContent = c.hero.intro;
    $('hero-cta').textContent = ui.contactBtn;
    $('hero-cta').setAttribute('href', '#contact');

    var p = $('portrait');
    p.textContent = '';
    p.setAttribute('aria-label', c.hero.photoAlt);
    if (data.site.photo) {
      var img = el('img');
      img.src = data.site.photo; img.alt = c.hero.photoAlt;
      img.width = 400; img.height = 500; img.decoding = 'async';
      p.removeAttribute('role'); p.removeAttribute('aria-label');
      p.appendChild(img);
    } else {
      p.textContent = 'RdP';
    }

    $('journey-title').textContent = c.sections.journey.title;
    $('journey-lead').textContent = c.sections.journey.lead;
    $('projects-title').textContent = c.sections.projects.title;
    $('projects-lead').textContent = c.sections.projects.lead;
    $('contact-title').textContent = c.sections.contact.title;
    $('contact-lead').textContent = c.sections.contact.lead;
    $('mail-btn').textContent = ui.contactBtn;
    $('footer').textContent = ui.footer;

    /* Filtres */
    var f = $('filters');
    f.textContent = '';
    f.setAttribute('aria-label', ui.filterLabel);
    var all = [['all', ui.filterAll]].concat(data.site.themes.map(function (t) { return [t, c.themeNames[t]]; }));
    all.forEach(function (pair) {
      var b = el('button', 'chip', pair[1]);
      b.type = 'button';
      b.setAttribute('data-theme', pair[0]);
      b.addEventListener('click', function () { active = pair[0]; applyFilter(); });
      f.appendChild(b);
    });

    /* Frise */
    var tl = $('timeline');
    tl.textContent = '';
    c.timeline.forEach(function (s) {
      var li = el('li', 'step reveal');
      li.setAttribute('data-phase', s.phase);
      li.setAttribute('data-themes', s.themes.join(' '));
      li.appendChild(el('p', 'phase', ui[s.phase] + (s.period ? ' · ' + s.period : '')));
      li.appendChild(el('h3', null, s.title));
      li.appendChild(el('p', null, s.text));
      if (s.themes.length) li.appendChild(tagList(c, s.themes));
      if (s.confirm) li.appendChild(el('span', 'confirm', '[' + ui.toConfirm + '] ' + s.confirm));
      tl.appendChild(li);
    });

    /* Cartes */
    var cards = $('cards');
    cards.textContent = '';
    c.projects.forEach(function (pr) {
      var li = el('li', 'card reveal');
      li.setAttribute('data-themes', pr.themes.join(' '));
      li.appendChild(el('span', 'status ' + pr.status, ui.status[pr.status]));
      li.appendChild(el('h3', null, pr.title));
      li.appendChild(el('p', null, pr.text));
      li.appendChild(tagList(c, pr.themes));
      if (pr.url) {
        var a = el('a', null, ui.visit + ' ↗');
        a.href = pr.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        li.appendChild(a);
      }
      if (pr.confirm) li.appendChild(el('span', 'confirm', '[' + ui.toConfirm + '] ' + pr.confirm));
      cards.appendChild(li);
    });

    /* Liens de profil */
    var ul = $('links');
    ul.textContent = '';
    data.site.links.forEach(function (l) {
      var li = el('li');
      var a = el('a', null, l.label);
      a.href = l.url; a.rel = 'me noopener noreferrer'; a.target = '_blank';
      li.appendChild(a);
      ul.appendChild(li);
    });

    applyFilter();
    observe();
  }

  /* ---------- Révélation au défilement ---------- */
  function observe() {
    var nodes = document.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    nodes.forEach(function (n) { observer.observe(n); });
  }

  /* ---------- E-mail masqué : assemblé au clic ---------- */
  $('mail-btn').addEventListener('click', function () {
    var m = data.site.email;
    window.location.href = 'mai' + 'lto:' + m.user + '@' + m.domain;
  });

  /* ---------- Démarrage ---------- */
  fetch('data/content.json')
    .then(function (r) { return r.json(); })
    .then(function (d) { data = d; render(); })
    .catch(function () {
      $('main').appendChild(el('p', 'lead', 'Contenu indisponible. / Content unavailable.'));
    });
})();
