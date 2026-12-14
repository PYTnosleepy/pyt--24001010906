/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 首页脚本（新版式）：整屏轮播、分类产品轨道、Canvas 粒子、AI 营养师对话、订阅表单校验
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  var state = {
    dishes: [],
    categories: [],
    group: 'all',
    slide: 0
  };

  var GROUPS = {
    all: null,
    salad: ['salad'],
    staple: ['staple', 'wrap'],
    soup: ['soup'],
    juice: ['juice'],
    dessert: ['dessert', 'breakfast', 'protein']
  };

  /* ---------- 首屏轮播 ---------- */
  function initHero() {
    var root = document.getElementById('pan-home-hero');
    if (!root) return;
    var track = root.querySelector('[data-pan-track]');
    var slides = track.children;
    var dotsBox = root.querySelector('[data-pan-dots]');
    var counter = root.querySelector('[data-pan-counter]');
    var timer = null;

    dotsBox.innerHTML = Array.prototype.map.call(slides, function (_, i) {
      return '<button class="pan__dot' + (i === 0 ? ' is-active' : '') + '" data-pan-dot="' + i +
        '" aria-label="第 ' + (i + 1) + ' 张"></button>';
    }).join('');

    function go(target) {
      state.slide = (target + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-state.slide * 100) + '%)';
      dotsBox.querySelectorAll('.pan__dot').forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === state.slide);
      });
      if (counter) counter.textContent = String(state.slide + 1).padStart(2, '0');
    }

    function play() {
      stop();
      timer = setInterval(function () { go(state.slide + 1); }, 6500);
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    root.querySelector('[data-pan-prev]').addEventListener('click', function () { go(state.slide - 1); play(); });
    root.querySelector('[data-pan-next]').addEventListener('click', function () { go(state.slide + 1); play(); });
    dotsBox.addEventListener('click', function (event) {
      var dot = event.target.closest('[data-pan-dot]');
      if (!dot) return;
      go(Number(dot.dataset.panDot));
      play();
    });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    play();
    console.log('[pan__index] 首屏轮播已启动，共 ' + slides.length + ' 张');
  }

  /* ---------- Canvas 粒子（首屏背景） ---------- */
  function initCanvas() {
    var canvas = document.getElementById('pan-home-canvas');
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
      seed(rect.width, rect.height);
    }

    function seed(width, height) {
      particles = [];
      var count = Math.min(38, Math.floor(width / 34));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.5 + Math.random() * 3,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.1 - Math.random() * 0.28,
          alpha: 0.1 + Math.random() * 0.18,
          hue: Math.random() > 0.5 ? '111,143,78' : '208,138,62'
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
        if (p.y < -12) {
          p.y = rect.height + 12;
          p.x = Math.random() * rect.width;
        }
        if (p.x < -12) p.x = rect.width + 12;
        if (p.x > rect.width + 12) p.x = -12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.hue + ',' + p.alpha + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) draw();
    });
    console.log('[pan__index] Canvas 粒子动画已启动');
  }

  /* ---------- 产品卡片 ---------- */
  function categoryIdsOf(group) {
    var slugs = GROUPS[group];
    if (!slugs) return null;
    var ids = [];
    state.categories.forEach(function (cat) {
      if (slugs.indexOf(cat.slug) > -1) ids.push(cat.id);
    });
    return ids;
  }

  function cardHtml(dish) {
    var href = 'detail.html?id=' + dish.id;
    return '<article class="pan__home-card">' +
      '<div class="pan__home-card-media">' +
      '<a href="' + href + '"><img src="' + PAN.util.escape(dish.cover) + '" alt="' + PAN.util.escape(dish.name) +
      '" loading="lazy" width="316" height="316"></a>' +
      '<button class="pan__home-fav" data-pan-fav="' + dish.id + '" aria-label="收藏 ' + PAN.util.escape(dish.name) + '">' +
      PAN.util.icon('heart', 'pan__icon--sm') + '</button>' +
      '</div>' +
      '<div class="pan__home-card-body">' +
      '<a href="' + href + '"><h3>' + PAN.util.escape(dish.name) + '<span>¥' + Number(dish.price).toFixed(2) + '</span></h3></a>' +
      '<p>' + PAN.util.escape(dish.summary || dish.ingredients) + '</p>' +
      '<div class="pan__home-card-foot">' +
      '<span>' + dish.kcal + ' kcal · 蛋白 ' + dish.protein + 'g</span>' +
      '<a href="' + href + '">立即点单 →</a>' +
      '</div></div></article>';
  }

  function renderRail() {
    var rail = document.getElementById('pan-home-rail');
    if (!rail) return;
    var ids = categoryIdsOf(state.group);
    var list = state.dishes.filter(function (dish) {
      return !ids || ids.indexOf(dish.categoryId) > -1;
    });
    if (!list.length) {
      rail.innerHTML = '<div class="pan__empty" style="flex:1 0 100%">' +
        PAN.util.icon('search') + '<p>这个分类暂时没有菜品。</p></div>';
      return;
    }
    rail.innerHTML = list.map(cardHtml).join('');
    rail.scrollLeft = 0;
    rail.querySelectorAll('[data-pan-fav]').forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        PAN.favorite.toggle(Number(btn.dataset.panFav), btn);
      });
    });
    console.log('[pan__index] 产品轨道渲染 ' + list.length + ' 条，分组：' + state.group);
  }

  function initTabs() {
    var tabs = document.getElementById('pan-home-tabs');
    if (!tabs) return;
    tabs.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-group]');
      if (!btn) return;
      state.group = btn.dataset.panGroup;
      tabs.querySelectorAll('button').forEach(function (el) {
        el.classList.toggle('is-active', el === btn);
      });
      renderRail();
    });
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

  /* ---------- 订阅表单校验 ---------- */
  function initSignup() {
    var form = document.getElementById('pan-signup-form');
    if (!form) return;
    var input = document.getElementById('pan-signup-email');
    var tip = document.getElementById('pan-signup-tip');
    var RE = /^[\w.+-]+@[\w-]+\.[\w.-]+$/;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = input.value.trim();
      if (!RE.test(email)) {
        form.classList.add('has-error');
        tip.textContent = '请输入正确的邮箱地址';
        return;
      }
      form.classList.remove('has-error');
      tip.textContent = '';
      var list = PAN.storage.get('pan__newsletter', []);
      if (list.indexOf(email) === -1) list.unshift(email);
      PAN.storage.set('pan__newsletter', list.slice(0, 10));
      input.value = '';
      PAN.toast('订阅成功，每周一封，随时可退订');
      console.log('[pan__signup] 订阅邮箱', email);
    });

    input.addEventListener('input', function () {
      form.classList.remove('has-error');
      tip.textContent = '';
    });
  }

  /* ---------- 启动 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initHero();
    initCanvas();
    initTabs();
    initAi();
    initSignup();

    Promise.all([
      PAN.request('/category/list', { silent: true }),
      PAN.request('/dish/list?size=100', { silent: true })
    ]).then(function (results) {
      state.categories = results[0].list || [];
      state.dishes = results[1].list || [];
      renderRail();
      var more = document.querySelector('.pan__home-more a');
      if (more) more.textContent = '查看全部 ' + state.dishes.length + ' 道菜品 →';
    }).catch(function (err) {
      console.error('[pan__index] 首页数据加载失败', err);
      document.getElementById('pan-home-rail').innerHTML =
        '<div class="pan__empty" style="flex:1 0 100%"><p>菜单加载失败，请确认后端已启动。</p></div>';
    });
  });
})();
