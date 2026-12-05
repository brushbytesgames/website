/* BrushBytes Games: site script (no build step). */
(function () {
  'use strict';

  // ---------- Theme ----------
  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    if (toggle) toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (toggle) {
    setTheme(root.getAttribute('data-theme') || 'light');
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // ---------- Platforms ----------
  // Order = priority: the first platform a game has becomes its big button.
  // To add a platform: add an entry here, then use its key in games.json "links".
  var PLATFORMS = [
    { key: 'web', short: 'Web', label: 'Play in browser', cta: 'Play now', group: 'web', brand: '#C2410C', icon: 'M8 5v14l11-7z' },
    { key: 'steam', short: 'Steam', label: 'Steam', cta: 'Get it on Steam', group: 'pc', brand: '#1B2838', icon: 'M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z' },
    { key: 'googlePlay', short: 'Android', label: 'Google Play', cta: 'Get it on Google Play', group: 'mobile', brand: '#01875F', icon: 'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z' },
    { key: 'appStore', short: 'iOS', label: 'App Store', cta: 'Download on the App Store', group: 'mobile', brand: '#0071E3', icon: 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701' },
    { key: 'youtube', short: 'YouTube', label: 'YouTube Playables', cta: 'Play on YouTube', group: 'web', brand: '#CC0000', icon: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' }
  ];
  var GROUPS = [['all', 'All'], ['web', 'Web'], ['mobile', 'Mobile'], ['pc', 'PC']];

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'style') node.style.cssText = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function icon(d) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }
  // games/<id>/ is the game itself (the web build's index.html).
  function gamePage(game) { return '/games/' + game.id + '/'; }
  function linksOf(game) {
    var links = game.links || {};
    return PLATFORMS.filter(function (p) { return links[p.key]; }).map(function (p) {
      return { p: p, url: links[p.key] === true ? gamePage(game) : links[p.key] };
    });
  }
  function platformButton(l, primary) {
    var a = el('a', { href: l.url, class: 'pf' + (primary ? ' pf-primary' : ''), style: '--brand: ' + l.p.brand, 'data-key': l.p.key }, [icon(l.p.icon)]);
    a.appendChild(document.createTextNode(primary ? l.p.cta : l.p.label));
    if (!/^\//.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function renderPlatforms(container, game) {
    container.textContent = '';
    var ls = linksOf(game);
    if (!ls.length) { container.appendChild(el('p', { class: 'soon', text: 'Coming soon' })); return; }
    container.appendChild(platformButton(ls[0], true));
    if (ls.length > 1) container.appendChild(el('div', { class: 'platforms-more' }, ls.slice(1).map(function (l) { return platformButton(l, false); })));
  }
  // Cover image if games.json has one, otherwise a block in the game's colour.
  function coverImg(game, cls) {
    var style = '--cover: ' + (game.color || '');
    var block = el('span', { class: cls, 'aria-hidden': 'true', style: style });
    if (!game.cover) return block;
    var img = el('img', { class: cls, alt: '', src: game.cover, style: style });
    img.addEventListener('error', function () { img.replaceWith(block); });
    return img;
  }

  // ---------- Fullscreen play ----------
  // PLAY shows the web build over the whole screen: the Fullscreen API where the browser has it (Android, desktop,
  // iPad); iPhone Safari has none for pages, so there the game covers the page and has its own close button.
  function playFullscreen(box, onClose) {
    var close = el('button', { class: 'icon-btn play-close', type: 'button', 'aria-label': 'Close game' });
    close.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2L14 14M14 2L2 14" stroke="currentColor" stroke-width="2"/></svg>';
    box.classList.add('is-full');
    box.appendChild(close);
    root.classList.add('playing');
    var open = true;
    function done() {
      if (!open) return;
      open = false;
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
      close.remove();
      box.classList.remove('is-full');
      root.classList.remove('playing');
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      if (onClose) onClose();
    }
    function onChange() { if (!document.fullscreenElement) done(); }
    function onKey(e) { if (e.key === 'Escape' && !document.fullscreenElement) done(); }
    close.addEventListener('click', done);
    document.addEventListener('keydown', onKey);
    if (box.requestFullscreen) {
      box.requestFullscreen({ navigationUI: 'hide' }).then(function () {
        document.addEventListener('fullscreenchange', onChange);
      }).catch(function () {});
    }
    var frame = box.querySelector('iframe');
    if (frame) frame.focus();
  }
  function gameFrame(game, src) {
    return el('iframe', { src: src, title: game.title, allow: 'fullscreen; autoplay; gamepad', allowfullscreen: '' });
  }
  // The "web" button opens the game full screen over the site (its link, /games/<id>/, is the game alone).
  function wirePlay(container, game, play) {
    var btn = container.querySelector('.pf[data-key="web"]');
    if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); play(); });
  }

  // ---------- Share ----------
  // The shared link opens the site with the game's window: /#game=<id>.
  var SHARE_ICON = 'M18 16.1c-.8 0-1.4.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .2 0 .5.1.7L8 9.8C7.5 9.3 6.8 9 6 9c-1.7 0-3 1.3-3 3s1.3 3 3 3c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.4-.1.6 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9-1.2-2.9-2.8-2.9z';
  function shareUrl(game) { return location.origin + '/#game=' + encodeURIComponent(game.id); }
  function toast(text) {
    var old = document.querySelector('.toast');
    if (old) old.remove();
    var t = el('div', { class: 'toast', role: 'status', text: text });
    // An open <dialog> sits above the page, so the message goes inside it.
    var openDialog = document.querySelector('dialog[open]');
    (openDialog || document.body).appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = el('textarea', { style: 'position:fixed;opacity:0' });
      area.value = text;
      (document.querySelector('dialog[open]') || document.body).appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      area.remove();
      ok ? resolve() : reject();
    });
  }
  // Phones (and some desktops) open their own share sheet; otherwise the link is copied.
  function shareGame(game) {
    var url = shareUrl(game);
    if (navigator.share) {
      navigator.share({ title: game.title + ' · BrushBytes Games', text: game.description || game.title, url: url })
        .catch(function (e) { if (!e || e.name !== 'AbortError') copyThenTell(url); });
      return;
    }
    copyThenTell(url);
  }
  function copyThenTell(url) {
    copyText(url).then(function () { toast('Link copied'); }, function () { toast(url); });
  }
  function shareButton(game, cls, label) {
    var b = el('button', { class: cls, type: 'button', 'aria-label': 'Share ' + game.title }, [icon(SHARE_ICON)]);
    if (label) b.appendChild(document.createTextNode(label));
    b.addEventListener('click', function (e) { e.stopPropagation(); shareGame(game); });
    return b;
  }

  // ---------- Screenshots ----------
  // A sideways strip of in-game images in the game's window; arrows where there is a mouse.
  function renderScreens(box, game) {
    box.textContent = '';
    var shots = game.screenshots || [];
    box.hidden = !shots.length;
    if (!shots.length) return;
    var strip = el('div', { class: 'screens', tabindex: '0', role: 'region', 'aria-label': game.title + ' screenshots' },
      shots.map(function (src, i) {
        return el('img', { src: src, alt: game.title + ' screenshot ' + (i + 1), loading: 'lazy', width: '540', height: '960' });
      }));
    function arrow(dir, label, d) {
      var b = el('button', { class: 'screens-arrow screens-' + dir, type: 'button', 'aria-label': label }, [icon(d)]);
      b.addEventListener('click', function () {
        strip.scrollBy({ left: (dir === 'next' ? 1 : -1) * strip.clientWidth * 0.8, behavior: 'smooth' });
      });
      return b;
    }
    box.appendChild(strip);
    box.appendChild(arrow('prev', 'Previous screenshots', 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z'));
    box.appendChild(arrow('next', 'Next screenshots', 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z'));
    strip.scrollLeft = 0;
  }

  function loadGames() {
    return fetch('/games.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { return d.games || []; });
  }

  // ---------- Home page: library + modal ----------
  var grid = document.getElementById('game-grid');
  if (grid) {
    var filtersBox = document.getElementById('game-filters');
    var modal = document.getElementById('game-modal');
    var games = [];
    var filter = 'all';

    function openModal(game) {
      modal.querySelector('.modal-title').textContent = game.title;
      modal.querySelector('.modal-desc').textContent = game.description || '';
      var cover = coverImg(game, 'modal-cover');
      modal.querySelector('.modal-cover').replaceWith(cover);
      renderPlatforms(modal.querySelector('.platforms'), game);
      function launch(src) {
        modal.close();
        var box = el('div', { class: 'player-full' }, [gameFrame(game, src)]);
        document.body.appendChild(box);
        playFullscreen(box, function () { box.remove(); });
      }
      wirePlay(modal.querySelector('.platforms'), game, function () { launch(gamePage(game)); });
      // Hidden: three quick taps on the game's logo in this window open the game with its dev tools (?dev=1).
      if ((game.links || {}).web) {
        var taps = 0, tapTimer = null;
        cover.addEventListener('click', function () {
          taps += 1;
          clearTimeout(tapTimer);
          tapTimer = setTimeout(function () { taps = 0; }, 600);
          if (taps === 3) { taps = 0; launch(gamePage(game) + '?dev=1'); }
        });
      }
      var oldShare = modal.querySelector('.modal-share');
      oldShare.replaceWith(shareButton(game, 'modal-share', 'Share'));
      renderScreens(modal.querySelector('.screens-box'), game);
      // While the window is open the page behind it does not scroll.
      root.classList.add('modal-open');
      modal.showModal();
    }
    modal.addEventListener('close', function () { root.classList.remove('modal-open'); });
    modal.querySelector('.modal-close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });

    function renderGrid() {
      grid.textContent = '';
      var shown = games.filter(function (g) {
        return filter === 'all' || linksOf(g).some(function (l) { return l.p.group === filter; });
      });
      if (!shown.length) { grid.appendChild(el('p', { class: 'empty', text: 'No games here yet.' })); return; }
      shown.forEach(function (g) {
        var ls = linksOf(g);
        var meta = ls.length ? ls.map(function (l) { return l.p.short; }).join(' · ') : 'Coming soon';
        // The card is a box with two buttons: the card itself (opens the window) and share on the cover.
        var open = el('button', { class: 'card', type: 'button', 'aria-haspopup': 'dialog' }, [
          el('span', { class: 'cover-frame' }, [coverImg(g, 'cover')]),
          el('span', { class: 'card-title', text: g.title }),
          el('span', { class: 'card-meta', text: meta })
        ]);
        open.addEventListener('click', function () { openModal(g); });
        grid.appendChild(el('div', { class: 'card-box' }, [open, shareButton(g, 'card-share')]));
      });
    }
    function renderFilters() {
      filtersBox.textContent = '';
      GROUPS.filter(function (gr) {
        return gr[0] === 'all' || games.some(function (g) { return linksOf(g).some(function (l) { return l.p.group === gr[0]; }); });
      }).forEach(function (gr) {
        var b = el('button', { class: 'pill', type: 'button', 'aria-pressed': String(filter === gr[0]), text: gr[1] });
        b.addEventListener('click', function () { filter = gr[0]; renderFilters(); renderGrid(); });
        filtersBox.appendChild(b);
      });
    }
    loadGames().then(function (list) {
      games = list;
      renderFilters();
      renderGrid();
      // Open a game's modal directly with /#game=<id>
      var m = /game=([\w-]+)/.exec(location.hash);
      var g = m && games.find(function (x) { return x.id === m[1]; });
      if (g) openModal(g);
    }).catch(function () {
      grid.appendChild(el('p', { class: 'empty', text: 'Could not load the game list.' }));
    });
  }
})();
