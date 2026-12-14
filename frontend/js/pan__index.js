/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 首页脚本：分类渲染、推荐菜品渲染与筛选、轮播图、Canvas 粒子动画、AI 营养师对话
 */
(function () {
  'use strict';

  var PAN = window.PAN;
  var state = {
    recommends: [],
    chip: 'all'
  };

  /* ---------- 分类 ---------- */
  function renderCategories(list) {
    var box = document.getElementById('pan-cat-list');
    if (!box) return;
    var icons = ['leaf', 'bowl', 'star', 'clock', 'fire', 'heart', 'shield', 'sunrise'];
    box.innerHTML = list.map(function (cat, index) {
      return '<a class="pan__cat" href="list.html?categoryId=' + cat.id + '">' +
        '<span class="pan__cat-icon">' + PAN.util.icon(icons[index % icons.length], 'pan__icon--lg') + '</span>' +
        '<span>' + PAN.util.escape(cat.name) + '</span>' +
        '<span style="font-size:11px;color:#6f7469">' + cat.dishCount + ' 道</span>' +
        '</a>';
    }).join('');
  }

  /* ---------- 推荐菜品 ---------- */
  function matchChip(dish, chip) {
    if (chip === 'all') return true;
    var tags = dish.tags || '';
    if (chip === 'protein') return tags.indexOf('高蛋白') > -1;
    if (chip === 'low') return Number(dish.kcal) <= 380;
    if (chip === 'vegan') return tags.indexOf('素食') > -1 || tags.indexOf('植物蛋白') > -1;
    return true;
  }

  function renderRecommends() {
    var box = document.getElementById('pan-recommend-list');
    if (!box) return;
    var list = state.recommends.filter(function (dish) { return matchChip(dish, state.chip); });
    if (!list.length) {
      box.innerHTML = '<div class="pan__empty" style="grid-column:1/-1">' +
        PAN.util.icon('search') + '<p>这个筛选下暂时没有菜品，换个条件试试。</p></div>';
      return;
    }
    box.innerHTML = list.map(function (dish) { return PAN.ui.dishCard(dish); }).join('');
    PAN.ui.bindDishEvents(box);
  }

  function initChips() {
    var chips = document.getElementById('pan-recommend-chips');
    if (!chips) return;
    chips.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-chip]');
      if (!btn) return;
      state.chip = btn.dataset.panChip;
      chips.querySelectorAll('.pan__chip').forEach(function (el) {
        el.classList.toggle('is-active', el === btn);
      });
      renderRecommends();
    });
  }

  /* ---------- 轮播图 ---------- */
  function initCarousel() {
    var root = document.getElementById('pan-carousel');
    if (!root) return;
    var track = root.querySelector('[data-pan-track]');
    var slides = track.children;
    var dotsBox = root.querySelector('[data-pan-dots]');
    var index = 0;
    var timer = null;

    dotsBox.innerHTML = Array.prototype.map.call(slides, function (_, i) {
      return '<button class="pan__dot' + (i === 0 ? ' is-active' : '') + '" data-pan-dot="' + i + '" aria-label="第 ' + (i + 1) + ' 张"></button>';
    }).join('');

    function go(target) {
      index = (target + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      dotsBox.querySelectorAll('.pan__dot').forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }

    function play() {
      stop();
      timer = setInterval(function () { go(index + 1); }, 5200);
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    root.querySelector('[data-pan-prev]').addEventListener('click', function () { go(index - 1); play(); });
    root.querySelector('[data-pan-next]').addEventListener('click', function () { go(index + 1); play(); });
    dotsBox.addEventListener('click', function (event) {
      var dot = event.target.closest('[data-pan-dot]');
      if (!dot) return;
      go(Number(dot.dataset.panDot));
      play();
    });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    play();
    console.log('[pan__index] 轮播图已启动，共 ' + slides.length + ' 张');
  }

  /* ---------- Canvas 粒子动画 ---------- */
  function initCanvas() {
    var canvas = document.getElementById('pan-hero-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var particles = [];
    var running = true;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      var rect = canvas.getBoundingClientRect();
      particles = [];
      var count = Math.min(46, Math.floor(rect.width / 26));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
          r: 2 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          alpha: 0.18 + Math.random() * 0.3,
          hue: Math.random() > 0.5 ? '111,143,78' : '200,168,108'
        });
      }
    }

    function draw() {
      if (!running) return;
      var rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = rect.height + 10;
          p.x = Math.random() * rect.width;
        }
        if (p.x < -10) p.x = rect.width + 10;
        if (p.x > rect.width + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.hue + ',' + p.alpha + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    seed();
    draw();

    window.addEventListener('resize', function () {
      resize();
      seed();
    });

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) draw();
    });
    console.log('[pan__index] Canvas 粒子动画已启动');
  }

  /* ---------- AI 营养师 ---------- */
  function initAi() {
    var form = document.getElementById('pan-ai-form');
    var input = document.getElementById('pan-ai-input');
    var log = document.getElementById('pan-ai-log');
    if (!form || !input || !log) return;
    var history = [];

    function push(text, role) {
      var el = document.createElement('div');
      el.className = 'pan__msg pan__msg--' + role;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question) return;
      push(question, 'user');
      history.push({ role: 'user', content: question });
      input.value = '';
      var loading = push('小禾正在搭配…', 'bot');

      PAN.request('/ai/chat', {
        method: 'POST',
        body: { question: question, messages: history.slice(-4) }
      }).then(function (data) {
        loading.textContent = data.answer;
        history.push({ role: 'assistant', content: data.answer });
        console.log('[pan__ai] 回答来源：' + data.mode + ' / ' + data.model);
      }).catch(function () {
        loading.textContent = '网络开小差了，稍后再试一次吧。';
      });
    });
  }

  /* ---------- 启动 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initCarousel();
    initCanvas();
    initChips();
    initAi();

    Promise.all([
      PAN.request('/category/list', { silent: true }),
      PAN.request('/dish/recommend?limit=8', { silent: true })
    ]).then(function (results) {
      var categories = results[0].list || [];
      state.recommends = results[1].list || [];
      renderCategories(categories);
      renderRecommends();

      var dishStat = document.querySelector('[data-pan-stat-dish]');
      var catStat = document.querySelector('[data-pan-stat-cat]');
      if (catStat) catStat.textContent = categories.length;
      if (dishStat) {
        dishStat.textContent = categories.reduce(function (sum, c) { return sum + Number(c.dishCount || 0); }, 0);
      }
    }).catch(function (err) {
      console.error('[pan__index] 首页数据加载失败', err);
    });
  });
})();
