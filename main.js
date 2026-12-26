(function () {
  'use strict';

  var USER = 'cinnamon-flora';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = String(new Date().getFullYear());

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function restartAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  /* ---------- 主题切换：蓝色海底 / 奶油草地 ---------- */
  var root = document.documentElement;
  var bgToggle = document.getElementById('bg-toggle');
  var bgToggleIcon = document.getElementById('bg-toggle-icon');
  var bgImgs = Array.prototype.slice.call(document.querySelectorAll('[data-sky-src]'));
  var currentBg = 'sky';

  function applyBg(mode, save) {
    currentBg = mode === 'cream' ? 'cream' : 'sky';
    root.setAttribute('data-bg', currentBg);
    var label = currentBg === 'cream' ? '切换海底' : '切换草地';
    var icon = currentBg === 'cream' ? 'assets/jelly-blue.png' : 'assets/clover4.png';
    bgToggle.setAttribute('title', label);
    bgToggle.setAttribute('aria-label', label);
    if (bgToggleIcon.getAttribute('src') !== icon) bgToggleIcon.setAttribute('src', icon);
    bgImgs.forEach(function (img) {
      var next = currentBg === 'cream' ? img.getAttribute('data-cream-src') : img.getAttribute('data-sky-src');
      if (next && img.getAttribute('src') !== next) img.setAttribute('src', next);
    });
    if (save) {
      try { localStorage.setItem('cf-bg', currentBg); } catch (e) {}
    }
  }

  bgToggle.addEventListener('click', function () {
    applyBg(currentBg === 'cream' ? 'sky' : 'cream', true);
  });

  applyBg(root.getAttribute('data-bg'), false);

  /* ---------- 点击掉落：海底掉海洋生物，草地掉花与四叶草 ---------- */
  var DROPS_SKY = [
    'assets/fish-yellow.png',
    'assets/fish-clown1.png',
    'assets/fish-clown2.png',
    'assets/jelly-blue.png',
    'assets/jelly-white.png',
    'assets/star.png',
    'assets/heart.png'
  ];
  var DROPS_CREAM = [
    'assets/flower-pink.png',
    'assets/flower-white.png',
    'assets/flower-yellow.png',
    'assets/flower-blue.png',
    'assets/flower-purple.png',
    'assets/flower-white-blue.png',
    'assets/clover.png',
    'assets/clover2.png',
    'assets/clover4.png',
    'assets/heart.png'
  ];

  function spawnDrops(x, y, count) {
    if (reduced) return;
    var pool = currentBg === 'cream' ? DROPS_CREAM : DROPS_SKY;
    for (var i = 0; i < count; i++) {
      var src = pool[Math.floor(Math.random() * pool.length)];
      var img = el('img', 'petal');
      img.src = src;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');

      var style = img.style;
      style.setProperty('--size', (30 + Math.random() * 24).toFixed(0) + 'px');
      style.setProperty('--x0', (x + (Math.random() - 0.5) * 80).toFixed(0) + 'px');
      style.setProperty('--y0', (y + (Math.random() - 0.5) * 40).toFixed(0) + 'px');
      style.setProperty('--dx', ((Math.random() - 0.5) * 280).toFixed(0) + 'px');
      style.setProperty('--dy', (190 + Math.random() * 260).toFixed(0) + 'px');
      style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      style.setProperty('--dur', (1.8 + Math.random() * 1.2).toFixed(2) + 's');

      document.body.appendChild(img);
      img.addEventListener('animationend', function () {
        this.remove();
      });
      setTimeout(function (node) {
        return function () { node.remove(); };
      }(img), 3600);
    }
  }

  /* ---------- 气泡 ---------- */
  function say(bubble, text) {
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(bubble.timer);
    bubble.timer = setTimeout(function () {
      bubble.classList.remove('show');
    }, 2200);
  }

  /* ---------- 首屏青蛙 ---------- */
  var frogBtn = document.getElementById('hero-frog');
  var heroBubble = document.getElementById('hero-bubble');
  var QUIPS = [
    ['呱！', '呱呱～', '你好呱！'],
    ['呱呱呱！', '别戳啦，痒呱～', '又来呱？'],
    ['跳得更高呱！', '我要飞起来呱！', '够了够了呱！']
  ];
  var combo = 0;
  var lastPoke = -10000;

  frogBtn.addEventListener('click', function () {
    var now = performance.now();
    combo = now - lastPoke < 800 ? Math.min(combo + 1, 12) : 1;
    lastPoke = now;

    var level = combo === 1 ? 0 : combo <= 3 ? 1 : 2;
    frogBtn.style.setProperty('--jump', Math.min(30 + combo * 10, 110) + 'px');
    restartAnimation(frogBtn, 'is-hop');
    say(heroBubble, pick(QUIPS[level]));

    var r = frogBtn.getBoundingClientRect();
    spawnDrops(r.left + r.width / 2, r.top + r.height * 0.4, 4 + Math.min(combo, 8));
  });

  /* ---------- 放屁：气团 ---------- */

  function spawnPuffs(x, y, dirX, count) {
    if (reduced) return;
    for (var i = 0; i < count; i++) {
      var puff = el('span', 'fart-puff');
      puff.setAttribute('aria-hidden', 'true');
      var s = puff.style;
      s.setProperty('--size', (18 + Math.random() * 22).toFixed(0) + 'px');
      s.setProperty('--x0', (x + (Math.random() - 0.5) * 26).toFixed(0) + 'px');
      s.setProperty('--y0', (y + (Math.random() - 0.5) * 18).toFixed(0) + 'px');
      s.setProperty('--dx', (dirX * (30 + Math.random() * 80) + (Math.random() - 0.5) * 40).toFixed(0) + 'px');
      s.setProperty('--dy', (-(25 + Math.random() * 95)).toFixed(0) + 'px');
      s.setProperty('--rot', (Math.random() * 180 - 90).toFixed(0) + 'deg');
      s.setProperty('--dur', (1.25 + Math.random() * 0.6).toFixed(2) + 's');
      document.body.appendChild(puff);
      puff.addEventListener('animationend', function () {
        this.remove();
      });
      setTimeout(function (node) {
        return function () { node.remove(); };
      }(puff), 3200);
    }
  }

  var FART_QUIPS_PET = ['噗——！', '噗噗……好臭呱！', '不好意思呱～', '肚子舒服了呱！', '噗！别闻呱！', '呱……没忍住'];

  function doFart(anchor, bubble, quips, dirX) {
    restartAnimation(anchor, 'is-fart');
    say(bubble, pick(quips));
    var r = anchor.getBoundingClientRect();
    var px = r.left + r.width * (dirX > 0 ? 0.78 : 0.22);
    spawnPuffs(px, r.top + r.height * 0.76, dirX, 12);
  }

  /* ---------- 右下角散步的小青蛙 ---------- */
  var pet = document.getElementById('pet');
  var petBody = document.getElementById('pet-body');
  var petBubble = document.getElementById('pet-bubble');
  var petToggle = document.getElementById('pet-toggle');
  var x = Math.max(60, window.innerWidth - 150);
  var dir = -1;
  var speed = 0.45;
  var pausedUntil = 0;
  var collapsed = false;

  function bounds() {
    return { min: 52, max: Math.max(52, window.innerWidth - 112) };
  }

  function placePet() {
    pet.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    pet.style.setProperty('--lean', (dir * 4).toFixed(1) + 'deg');
    pet.style.setProperty('--flip', dir < 0 ? '1' : '-1');
  }

  function tick() {
    requestAnimationFrame(tick);
    if (reduced || collapsed || document.hidden) return;
    if (performance.now() < pausedUntil) return;

    var b = bounds();
    x += dir * speed;
    if (x <= b.min) { x = b.min; dir = 1; }
    if (x >= b.max) { x = b.max; dir = -1; }
    placePet();
  }

  petBody.addEventListener('click', function () {
    pausedUntil = performance.now() + 1500;
    doFart(petBody, petBubble, FART_QUIPS_PET, dir < 0 ? 1 : -1);
  });

  petToggle.addEventListener('click', function () {
    collapsed = !collapsed;
    pet.classList.toggle('collapsed', collapsed);
    petToggle.textContent = collapsed ? '展开' : '收起';
    petToggle.setAttribute('aria-expanded', String(!collapsed));
    if (collapsed) petBubble.classList.remove('show');
  });

  window.addEventListener('resize', function () {
    var b = bounds();
    x = Math.min(Math.max(x, b.min), b.max);
    placePet();
  });

  placePet();
  requestAnimationFrame(tick);

  /* ---------- 仓库自动同步 ---------- */
  var grid = document.getElementById('repo-grid');
  var LANG_COLORS = {
    'Python': '#3572A5', 'JavaScript': '#f1e05a', 'TypeScript': '#3178c6',
    'C': '#555555', 'C++': '#f34b7d', 'Java': '#b07219', 'Go': '#00ADD8',
    'Rust': '#dea584', 'HTML': '#e34c26', 'CSS': '#563d7c', 'Shell': '#89e051',
    'Jupyter Notebook': '#DA5B0B', 'Vue': '#41b883', 'Swift': '#F05138'
  };

  function renderFallback() {
    grid.textContent = '';
    var card = el('article', 'repo-card');
    card.appendChild(el('h3', 'repo-name', '仓库列表暂时没加载出来'));
    card.appendChild(el('p', 'repo-desc', '可能是 GitHub 接口访问受限，直接点下面的链接看全部仓库。'));
    var link = el('a', 'text-link', '前往 GitHub 仓库列表 →');
    link.href = 'https://github.com/' + USER + '?tab=repositories';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    card.appendChild(link);
    grid.appendChild(card);
  }

  fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (repos) {
      repos.sort(function (a, b) {
        if (a.fork !== b.fork) return a.fork ? 1 : -1;
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      });
      var shown = repos.slice(0, 6);
      if (!shown.length) {
        renderFallback();
        return;
      }
      grid.textContent = '';
      shown.forEach(function (repo) {
        var card = el('article', 'repo-card');
        var head = el('div', 'repo-head');
        var name = el('a', 'repo-name', repo.name);
        name.href = repo.html_url;
        name.target = '_blank';
        name.rel = 'noopener noreferrer';
        head.appendChild(name);
        if (repo.fork) head.appendChild(el('span', 'badge-fork', 'Fork'));
        card.appendChild(head);
        card.appendChild(el('p', 'repo-desc', repo.description || '这个仓库还没写简介。'));

        var foot = el('div', 'repo-foot');
        if (repo.language) {
          var lang = el('span', 'lang');
          var dot = el('span', 'lang-dot');
          dot.style.backgroundColor = LANG_COLORS[repo.language] || '#8b949e';
          lang.appendChild(dot);
          lang.appendChild(document.createTextNode(repo.language));
          foot.appendChild(lang);
        }
        if (repo.stargazers_count > 0) {
          foot.appendChild(el('span', 'stars', '★ ' + repo.stargazers_count));
        }
        card.appendChild(foot);
        grid.appendChild(card);
      });
    })
    .catch(renderFallback);
})();
