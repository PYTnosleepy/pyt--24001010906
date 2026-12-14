/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 首页脚本：今日推荐渲染、加入购物车、Canvas 粒子、AI 营养师对话
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var picks = [];

  /* ---------- 今日推荐 ---------- */
  function tagHtml(tags) {
    return String(tags || '').split(',').filter(Boolean).slice(0, 2).map(function (tag, index) {
      var warm = index === 0 && /招牌|热|推荐/.test(tag);
      return '<span class="pan__home-tag' + (warm ? ' pan__home-tag--warm' : '') + '">' +
        PAN.util.escape(tag) + '</span>';
    }).join('');
  }

  function cardHtml(dish) {
    var href = 'detail.html?id=' + dish.id;
    return '<article class="pan__home-card">' +
      '<div class="pan__home-card-media"><a href="' + href + '">' +
      '<img src="' + PAN.util.escape(dish.cover) + '" alt="' + PAN.util.escape(dish.name) +
      '" width="400" height="300" loading="lazy"></a></div>' +
      '<div class="pan__home-card-body">' +
      '<div class="pan__home-tags">' + tagHtml(dish.tags) + '</div>' +
      '<a href="' + href + '"><h3>' + PAN.util.escape(dish.name) + '</h3></a>' +
      '<p>' + PAN.util.escape(dish.ingredients || dish.summary) + '</p>' +
      '<div class="pan__home-card-foot">' +
      '<span class="pan__home-price"><small>¥</small>' + Number(dish.price).toFixed(0) + '</span>' +
      '<button class="pan__home-btn pan__home-btn--primary pan__home-btn--sm" data-pan-add="' + dish.id + '">加入购物车</button>' +
      '</div></div></article>';
  }

  function renderPicks() {
    var grid = document.getElementById('pan-picks');
    if (!grid) return;
    if (!picks.length) {
      grid.innerHTML = '<div class="pan__empty" style="grid-column:1/-1"><p>推荐菜品加载失败。</p></div>';
      return;
    }
    grid.innerHTML = picks.map(cardHtml).join('');
    grid.querySelectorAll('[data-pan-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dish = picks.find(function (item) { return item.id === Number(btn.dataset.panAdd); });
        if (!dish) return;
        PAN.cart.add(dish, 1);
        PAN.toast('已加入购物车 · ' + dish.name);
        console.log('[pan__index] 加入购物车', dish.name);
      });
    });
  }

  /* ---------- Canvas 粒子 ---------- */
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
      var count = Math.min(34, Math.floor(width / 40));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.6 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.1 - Math.random() * 0.24,
          alpha: 0.08 + Math.random() * 0.16,
          hue: Math.random() > 0.5 ? '47,107,79' : '217,142,63'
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
    initCanvas();
    initAi();

    PAN.request('/dish/recommend?limit=3', { silent: true })
      .then(function (data) {
        picks = data.list || [];
        renderPicks();
        console.log('[pan__index] 今日推荐 ' + picks.length + ' 条');
      })
      .catch(function (err) {
        console.error('[pan__index] 推荐加载失败', err);
        renderPicks();
      });
  });
})();
