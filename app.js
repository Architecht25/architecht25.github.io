(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var data = null;
  var lang = 'fr';
  var active = 'all';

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
    $('theme-btn').setAttribute('aria-pressed', String(currentTheme() === 'dark'));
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
    document.querySelectorAll('[data-themes]').forEach(function (n) {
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

  function confirmBadge(ui, text) {
    return el('span', 'confirm', '[' + ui.toConfirm + '] ' + text);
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

    var p = $('portrait');
    p.textContent = '';
    p.setAttribute('role', 'img');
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
    $('projects-title').textContent = c.sections.projects.title;
    $('contact-title').textContent = c.sections.contact.title;
    $('contact-lead').textContent = c.sections.contact.lead;
    $('mail-btn').textContent = ui.contactBtn;
    $('footer').textContent = ui.footer;
    $('stats').setAttribute('aria-label', ui.statsLabel || '');
    $('filters').setAttribute('aria-label', ui.filterLabel);

    /* Chiffres clés */
    var st = $('stats');
    st.textContent = '';
    c.stats.forEach(function (s) {
      var li = el('li');
      li.appendChild(el('b', null, s.value));
      li.appendChild(el('span', null, s.label));
      st.appendChild(li);
    });

    /* Filtres */
    var f = $('filters');
    f.textContent = '';
    [['all', ui.filterAll]].concat(data.site.themes.map(function (t) { return [t, c.themeNames[t]]; }))
      .forEach(function (pair) {
        var b = el('button', 'chip', pair[1]);
        b.type = 'button';
        b.setAttribute('data-theme', pair[0]);
        b.addEventListener('click', function () { active = pair[0]; applyFilter(); });
        f.appendChild(b);
      });

    /* Parcours (présent puis passé) à gauche, à venir à droite */
    function fill(box, phases) {
      box.textContent = '';
      phases.forEach(function (ph) {
        var items = c.timeline.filter(function (s) { return s.phase === ph; });
        if (!items.length) return;
        var col = el('div', 'col');
        if (ph !== 'future') col.appendChild(el('h3', null, ui[ph]));
        var ul = el('ul');
        items.forEach(function (s, i) {
          var li = el('li');
          var d = el('details', 'item');
          d.style.animationDelay = (i * 60) + 'ms';
          d.setAttribute('data-themes', s.themes.join(' '));
          var sum = el('summary');
          sum.appendChild(el('span', 't', s.title));
          if (s.period) sum.appendChild(el('span', 'per', s.period));
          d.appendChild(sum);
          var body = el('div', 'body');
          body.appendChild(el('p', null, s.text));
          if (s.themes.length) body.appendChild(tagList(c, s.themes));
          if (s.confirm) body.appendChild(confirmBadge(ui, s.confirm));
          d.appendChild(body);
          li.appendChild(d);
          ul.appendChild(li);
        });
        col.appendChild(ul);
        box.appendChild(col);
      });
    }
    fill($('journey-list'), ['present', 'past']);
    fill($('future-list'), ['future']);
    $('future-title').textContent = ui.future;

    /* Liens d'ancrage dans l'en-tête */
    var an = $('anchors');
    an.textContent = '';
    [['journey', c.sections.journey.title], ['future', ui.future], ['creations', c.sections.projects.title], ['contact', c.sections.contact.title]]
      .forEach(function (x) { var a = el('a', null, x[1]); a.href = '#' + x[0]; an.appendChild(a); });

    /* Projets */
    var cards = $('cards');
    cards.textContent = '';
    c.projects.forEach(function (pr, i) {
      var li = el('li', 'card');
      li.style.animationDelay = (i * 60) + 'ms';
      li.setAttribute('data-themes', pr.themes.join(' '));
      li.appendChild(el('span', 'status ' + pr.status, ui.status[pr.status]));
      li.appendChild(el('h3', null, pr.title));
      li.appendChild(el('p', null, pr.text));
      if (pr.url) {
        var a = el('a', null, (pr.urlLabel || ui.visit) + ' ↗');
        a.href = pr.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        li.appendChild(a);
      }
      if (pr.links) {
        var ls = el('ul', 'tags links-inline');
        pr.links.forEach(function (l) {
          var x = el('li');
          if (l.url) {
            var a2 = el('a', null, l.label + ' ↗');
            a2.href = l.url; a2.target = '_blank'; a2.rel = 'noopener noreferrer';
            x.appendChild(a2);
          } else { x.textContent = l.label; }
          ls.appendChild(x);
        });
        li.appendChild(ls);
      }
      if (pr.confirm) li.appendChild(confirmBadge(ui, pr.confirm));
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
