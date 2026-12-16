/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 全站公共脚本：接口请求、登录态、导航吸顶、回到顶部、消息提示、
 * 购物车与收藏的本地存储、滚动淡入动画
 */
(function (window, document) {
  'use strict';

  var PAN = window.PAN || {};
  window.PAN = PAN;

  /* 接口地址：后端 906 端口同源访问；用 Live Server 预览时自动指向 906 */
  var PAN_IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname) || location.protocol === 'file:';
  PAN.API_BASE = (function () {
    var custom = window.PAN_CONFIG && window.PAN_CONFIG.apiBase;
    if (custom && !PAN_IS_LOCAL) return String(custom).replace(/\/+$/, '') + '/api';
    if (location.protocol === 'file:') return 'http://localhost:906/api';
    if (location.port === '906' || location.port === '') return '/api';
    return location.protocol + '//' + location.hostname + ':906/api';
  })();
  PAN.API_CUSTOM = !!(window.PAN_CONFIG && window.PAN_CONFIG.apiBase) && !PAN_IS_LOCAL;

  PAN.TOKEN_KEY = 'pan__token';
  PAN.USER_KEY = 'pan__user';
  PAN.CART_KEY = 'pan__cart';
  PAN.HISTORY_KEY = 'pan__search_history';

  /* 静态资源前缀：后台页面在 /admin/ 下，需要回退一级 */
  PAN.ASSET_BASE = /\/admin\//.test(location.pathname) ? '../' : '';

  /* ---------- 本地存储 ---------- */
  PAN.storage = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.warn('[pan__storage] 写入失败', key, e);
      }
    },
    remove: function (key) {
      localStorage.removeItem(key);
    }
  };

  /* ---------- 登录态 ---------- */
  PAN.auth = {
    getToken: function () { return localStorage.getItem(PAN.TOKEN_KEY) || ''; },
    setToken: function (token) { localStorage.setItem(PAN.TOKEN_KEY, token); },
    getUser: function () { return PAN.storage.get(PAN.USER_KEY, null); },
    setUser: function (user) { PAN.storage.set(PAN.USER_KEY, user); },
    isLogin: function () { return !!PAN.auth.getToken(); },
    logout: function () {
      localStorage.removeItem(PAN.TOKEN_KEY);
      localStorage.removeItem(PAN.USER_KEY);
    }
  };

  /* ---------- 纯静态环境兜底（GitHub Pages 等无后端时使用本地导出的数据） ---------- */
  function tryFallback(path, opt) {
    if (!window.PAN_FALLBACK) return null;
    if (opt && opt.method && opt.method !== 'GET') return null;
    if (opt && opt.needAuth) return null;
    return PAN.fallback.resolve(path);
  }

  PAN.fallback = {
    resolve: function (rawPath) {
      var FB = window.PAN_FALLBACK;
      if (!FB) return null;
      var parts = String(rawPath).split('?');
      var route = parts[0];
      var query = {};
      new URLSearchParams(parts[1] || '').forEach(function (value, key) { query[key] = value; });
      var page = Math.max(1, Number(query.page) || 1);
      var size = Math.min(100, Math.max(1, Number(query.size) || 8));
      var dishes = FB.dishes || [];
      var publicDishes = dishes.filter(function (d) { return Number(d.status) === 1; });

      function keywordFilter(list, kw) {
        var k = String(kw || '').toLowerCase();
        return list.filter(function (d) {
          return [d.name, d.tags, d.summary, d.ingredients, d.categoryName].join(' ').toLowerCase().indexOf(k) > -1;
        });
      }

      if (route === '/category/list') return { list: FB.categories || [] };

      if (route === '/dish/list') {
        var list = publicDishes.slice();
        if (query.categoryId) list = list.filter(function (d) { return String(d.categoryId) === String(query.categoryId); });
        if (query.kw) list = keywordFilter(list, query.kw);
        return { total: list.length, page: page, size: size, list: list.slice((page - 1) * size, page * size) };
      }

      if (route === '/dish/search') {
        var kw = query.kw || '';
        if (!kw) return { total: 0, list: [], page: page, size: size };
        var found = keywordFilter(publicDishes, kw).sort(function (a, b) { return b.sales - a.sales; });
        return { total: found.length, page: page, size: size, list: found.slice((page - 1) * size, page * size) };
      }

      if (route === '/dish/recommend') {
        var limit = Math.min(12, Number(query.limit) || 6);
        return { list: publicDishes.filter(function (d) { return Number(d.isRecommend) === 1; })
          .sort(function (a, b) { return b.sales - a.sales; }).slice(0, limit) };
      }

      if (route === '/dish/detail') {
        var id = Number(query.id);
        var dish = dishes.filter(function (d) { return d.id === id; })[0];
        if (!dish) return null;
        var related = publicDishes.filter(function (d) { return d.categoryId === dish.categoryId && d.id !== dish.id; })
          .sort(function (a, b) { return b.sales - a.sales; }).slice(0, 3);
        var comments = (FB.comments || []).filter(function (c) { return c.dishId === dish.id; });
        return { dish: dish, related: related, comments: comments, commentCount: comments.length };
      }

      if (route === '/comment/list') {
        var dishId = Number(query.dishId);
        return { list: (FB.comments || []).filter(function (c) { return c.dishId === dishId; }) };
      }

      if (route === '/article/list') {
        var articles = FB.articles || [];
        if (query.category) articles = articles.filter(function (a) { return a.category === query.category; });
        return { list: articles };
      }

      if (route === '/article/detail') {
        var aid = Number(query.id);
        var article = (FB.articles || []).filter(function (a) { return a.id === aid; })[0];
        return article ? { article: article } : null;
      }

      return null;
    }
  };

  /* ---------- 统一请求 ---------- */
  /**
   * @param {string} path 例如 /dish/list?page=1
   * @param {object} options { method, body, needAuth, silent }
   */
  var PAN_STATIC_HOST = !PAN.API_CUSTOM && /\.github\.io$/i.test(location.hostname);

  PAN.request = function (path, options) {
    var opt = options || {};
    var headers = { 'Content-Type': 'application/json' };
    var token = PAN.auth.getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    /* GitHub Pages 等纯静态托管：只读接口直接用本地数据，写接口提示需本地后端 */
    if (PAN_STATIC_HOST) {
      if (!opt.method || opt.method === 'GET') {
        var staticData = PAN.fallback.resolve(path);
        if (staticData !== null) {
          console.log('[pan__api] 静态演示数据', path);
          return Promise.resolve(staticData);
        }
      }
      PAN.toast('静态演示环境：登录、下单与后台管理请本地启动后端');
      return Promise.reject(new Error('静态演示环境不支持该接口'));
    }

    return fetch(PAN.API_BASE + path, {
      method: opt.method || 'GET',
      headers: headers,
      body: opt.body ? JSON.stringify(opt.body) : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return { code: res.status, msg: '响应解析失败', data: null }; });
      })
      .then(function (json) {
        if (json.code === 401) {
          PAN.auth.logout();
          PAN.toast(json.msg || '登录已失效，请重新登录');
          if (opt.silent !== true && !/login\.html/.test(location.pathname)) {
            setTimeout(function () {
              location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
            }, 800);
          }
          throw new Error(json.msg || '未登录');
        }
        if (json.code !== 0) {
          var fallbackData = tryFallback(path, opt);
          if (fallbackData !== null) {
            console.log('[pan__api] 使用本地静态数据', path);
            return fallbackData;
          }
          console.error('[pan__api] 业务失败', path, json);
          if (opt.silent !== true) PAN.toast(json.msg || '操作失败');
          throw new Error(json.msg || '操作失败');
        }
        console.log('[pan__api] ' + path, json.data);
        return json.data;
      })
      .catch(function (err) {
        var fallbackData = tryFallback(path, opt);
        if (fallbackData !== null) {
          console.log('[pan__api] 使用本地静态数据', path);
          return fallbackData;
        }
        var friendly = err;
        if (err && /Failed to fetch|NetworkError|Load failed|network/i.test(String(err.message || ''))) {
          friendly = new Error('无法连接后端服务（后端未启动或网络不可达）');
          if (opt.silent !== true) PAN.toast('无法连接后端服务，请确认后端已启动');
        }
        console.error('[pan__api] 请求异常', path, err);
        throw friendly;
      });
  };

  /* ---------- 轻提示 ---------- */
  var toastTimer = null;
  PAN.toast = function (message, duration) {
    var el = document.getElementById('pan__toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pan__toast';
      el.className = 'pan__toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, duration || 2200);
  };

  /* ---------- 购物车（localStorage） ---------- */
  PAN.cart = {
    list: function () { return PAN.storage.get(PAN.CART_KEY, []); },
    count: function () {
      return PAN.cart.list().reduce(function (sum, item) { return sum + item.qty; }, 0);
    },
    add: function (dish, qty) {
      var list = PAN.cart.list();
      var found = list.find(function (item) { return item.id === dish.id; });
      if (found) {
        found.qty += (qty || 1);
      } else {
        list.push({
          id: dish.id,
          name: dish.name,
          price: Number(dish.price),
          cover: dish.cover,
          kcal: dish.kcal,
          qty: qty || 1
        });
      }
      PAN.storage.set(PAN.CART_KEY, list);
      PAN.cart.syncBadge();
      return list;
    },
    remove: function (id) {
      var list = PAN.cart.list().filter(function (item) { return item.id !== id; });
      PAN.storage.set(PAN.CART_KEY, list);
      PAN.cart.syncBadge();
      return list;
    },
    clear: function () {
      PAN.storage.set(PAN.CART_KEY, []);
      PAN.cart.syncBadge();
    },
    total: function () {
      return PAN.cart.list().reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    },
    syncBadge: function () {
      var badge = document.querySelector('[data-pan-cart-count]');
      if (!badge) return;
      var count = PAN.cart.count();
      badge.textContent = count;
      badge.style.display = count ? '' : 'none';
    }
  };

  /* ---------- 收藏 ---------- */
  PAN.favorite = {
    toggle: function (dishId, button) {
      if (!PAN.auth.isLogin()) {
        PAN.toast('请先登录后再收藏');
        setTimeout(function () { location.href = 'login.html'; }, 900);
        return Promise.resolve(false);
      }
      return PAN.request('/favorite/toggle', { method: 'POST', body: { dishId: dishId } })
        .then(function (data) {
          if (button) button.classList.toggle('is-on', data.favorite);
          PAN.toast(data.favorite ? '已加入收藏' : '已取消收藏');
          return data.favorite;
        });
    }
  };

  /* ---------- 工具函数 ---------- */
  PAN.util = {
    price: function (value) {
      return '¥' + Number(value).toFixed(2);
    },
    date: function (value) {
      if (!value) return '';
      return String(value).replace('T', ' ').slice(0, 16);
    },
    escape: function (text) {
      return String(text == null ? '' : text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    query: function (name) {
      return new URLSearchParams(location.search).get(name);
    },
    icon: function (name, className) {
      return '<svg class="pan__icon ' + (className || '') + '"><use href="' + PAN.ASSET_BASE +
        'fonts/pan-icons.svg#pan-' + name + '"></use></svg>';
    },
    img: function (path) {
      return PAN.ASSET_BASE + String(path || '').replace(/^\.?\//, '');
    }
  };

  /* ---------- 导航吸顶 + 回到顶部 + 滚动淡入 ---------- */
  function initScrollEffects() {
    var header = document.querySelector('.pan__header');
    var toTop = document.querySelector('.pan__to-top');
    var lastY = 0;

    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('is-stuck', y > 12);
      if (toTop) toTop.classList.toggle('is-show', y > 420);
      lastY = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var reveals = document.querySelectorAll('.pan__reveal');
    if ('IntersectionObserver' in window && reveals.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      reveals.forEach(function (el) { io.observe(el); });
      /* 兜底：1.6 秒后仍未进入视口的元素直接显示，避免内容被隐藏 */
      setTimeout(function () {
        reveals.forEach(function (el) { el.classList.add('is-in'); });
      }, 1600);
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
    return lastY;
  }

  /* ---------- 顶部搜索 ---------- */
  function initHeaderSearch() {
    document.querySelectorAll('[data-pan-search-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input');
        var kw = (input.value || '').trim();
        if (!kw) {
          PAN.toast('请输入要搜索的内容');
          return;
        }
        location.href = 'search.html?kw=' + encodeURIComponent(kw);
      });
    });
  }

  /* ---------- 页头登录状态 ---------- */
  function initHeaderUser() {
    var user = PAN.auth.getUser();
    var slot = document.querySelector('[data-pan-user-slot]');
    if (!slot) return;
    if (PAN.auth.isLogin() && user) {
      slot.innerHTML =
        '<a class="pan__btn pan__btn--ghost pan__btn--sm" href="profile.html">' +
        PAN.util.escape(user.nickname || user.username) + '</a>';
    } else {
      slot.innerHTML =
        '<a class="pan__btn pan__btn--primary pan__btn--sm" href="login.html">登录 / 注册</a>';
    }
  }

  /* ---------- 菜品卡片（首页 / 列表页 / 搜索页共用） ---------- */
  PAN.ui = {
    dishCard: function (dish) {
      var href = 'detail.html?id=' + dish.id;
      var tag = String(dish.tags || '').indexOf('招牌') > -1
        ? '<span class="pan__tag">招牌</span>'
        : '';
      return '<article class="pan__card">' +
        '<div class="pan__card-media">' +
        '<a href="' + href + '"><img src="' + PAN.util.escape(dish.cover) + '" alt="' + PAN.util.escape(dish.name) + '" loading="lazy" width="400" height="300"></a>' +
        tag +
        '<button class="pan__fav" data-pan-fav="' + dish.id + '" aria-label="收藏 ' + PAN.util.escape(dish.name) + '">' +
        PAN.util.icon('heart') + '</button>' +
        '</div>' +
        '<div class="pan__card-body">' +
        '<a href="' + href + '"><h3 class="pan__card-title">' + PAN.util.escape(dish.name) +
        '<span>' + PAN.util.price(dish.price) + '</span></h3></a>' +
        '<p class="pan__card-desc">' + PAN.util.escape(dish.summary) + '</p>' +
        '<div class="pan__card-meta">' +
        '<span class="pan__kcal">' + PAN.util.icon('fire', 'pan__icon--sm') + ' ' + dish.kcal + ' kcal</span>' +
        '<span>蛋白 ' + dish.protein + 'g</span>' +
        '<span>' + PAN.util.icon('star', 'pan__icon--sm') + ' ' + dish.rating + '</span>' +
        '</div></div></article>';
    },
    bindDishEvents: function (container) {
      container.addEventListener('click', function (event) {
        var favBtn = event.target.closest('[data-pan-fav]');
        if (!favBtn) return;
        event.preventDefault();
        PAN.favorite.toggle(Number(favBtn.dataset.panFav), favBtn);
      });
    }
  };

  /* ---------- 购物车抽屉 ---------- */
  var cartMask = null;
  function buildCartPanel() {
    if (cartMask) return cartMask;
    cartMask = document.createElement('div');
    cartMask.className = 'pan__modal-mask';
    cartMask.innerHTML =
      '<div class="pan__modal" style="width:min(480px,100%)">' +
      '<div class="pan__modal-head"><h3>购物车</h3>' +
      '<button class="pan__mini-btn" data-pan-cart-close aria-label="关闭">' + PAN.util.icon('close', 'pan__icon--sm') + '</button></div>' +
      '<div id="pan-cart-body"></div>' +
      '<div class="pan__modal-foot">' +
      '<button class="pan__btn pan__btn--ghost pan__btn--sm" data-pan-cart-close>继续挑选</button>' +
      '<button class="pan__btn pan__btn--primary pan__btn--sm" id="pan-cart-submit">提交订单</button>' +
      '</div></div>';
    document.body.appendChild(cartMask);

    cartMask.addEventListener('click', function (event) {
      if (event.target === cartMask || event.target.closest('[data-pan-cart-close]')) {
        cartMask.classList.remove('is-open');
      }
      var minus = event.target.closest('[data-pan-cart-minus]');
      var plus = event.target.closest('[data-pan-cart-plus]');
      var del = event.target.closest('[data-pan-cart-del]');
      var target = minus || plus || del;
      if (target) {
        var id = Number(target.dataset.panCartMinus || target.dataset.panCartPlus || target.dataset.panCartDel);
        var list = PAN.cart.list();
        var item = list.find(function (row) { return row.id === id; });
        if (!item) return;
        if (minus) {
          item.qty -= 1;
          if (item.qty <= 0) list = list.filter(function (row) { return row.id !== id; });
        }
        if (plus) item.qty += 1;
        if (del) list = list.filter(function (row) { return row.id !== id; });
        PAN.storage.set(PAN.CART_KEY, list);
        PAN.cart.syncBadge();
        renderCartPanel();
      }
    });

    cartMask.querySelector('#pan-cart-submit').addEventListener('click', submitOrder);
    return cartMask;
  }

  function renderCartPanel() {
    var body = document.getElementById('pan-cart-body');
    if (!body) return;
    var list = PAN.cart.list();
    if (!list.length) {
      body.innerHTML = '<div class="pan__empty">' + PAN.util.icon('cart') + '<p>购物车还是空的，去菜单挑一份吧。</p></div>';
      return;
    }
    body.innerHTML = list.map(function (item) {
      return '<div class="pan__comment" style="align-items:center;border-bottom:1px dashed #e6e0d1">' +
        '<img src="' + PAN.util.escape(item.cover) + '" alt="" width="64" height="48" style="width:64px;height:48px;border-radius:10px;object-fit:cover">' +
        '<div style="flex:1">' +
        '<div style="display:flex;justify-content:space-between"><b>' + PAN.util.escape(item.name) + '</b><span>' +
        PAN.util.price(item.price * item.qty) + '</span></div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:6px">' +
        '<button class="pan__mini-btn" data-pan-cart-minus="' + item.id + '">' + PAN.util.icon('minus', 'pan__icon--sm') + '</button>' +
        '<span>' + item.qty + '</span>' +
        '<button class="pan__mini-btn" data-pan-cart-plus="' + item.id + '">' + PAN.util.icon('plus', 'pan__icon--sm') + '</button>' +
        '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-cart-del="' + item.id + '" style="margin-left:auto">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
        '</div></div></div>';
    }).join('') +
      '<div class="pan__order-total" style="padding-top:12px">合计 <b>' + PAN.util.price(PAN.cart.total()) + '</b></div>';
  }

  function submitOrder() {
    var list = PAN.cart.list();
    if (!list.length) {
      PAN.toast('购物车是空的');
      return;
    }
    if (!PAN.auth.isLogin()) {
      PAN.toast('请先登录再下单');
      setTimeout(function () { location.href = 'login.html?redirect=profile.html'; }, 900);
      return;
    }
    var items = list.map(function (item) { return { dishId: item.id, qty: item.qty }; });
    PAN.request('/order/add', { method: 'POST', body: { items: items } }).then(function (data) {
      PAN.cart.clear();
      renderCartPanel();
      PAN.toast('下单成功，订单号 ' + data.orderNo);
      console.log('[pan__order] 下单成功', data);
      setTimeout(function () { location.href = 'profile.html#orders'; }, 1200);
    }).catch(function () {
      PAN.toast('下单失败，请稍后再试');
    });
  }

  PAN.cart.openPanel = function () {
    var panel = buildCartPanel();
    renderCartPanel();
    panel.classList.add('is-open');
  };

  /* ---------- 启动 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initScrollEffects();
    initHeaderSearch();
    initHeaderUser();
    PAN.cart.syncBadge();
    document.querySelectorAll('[data-pan-cart-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { PAN.cart.openPanel(); });
    });
  });

  console.log('[pan__common] 公共脚本已加载，接口前缀：' + PAN.API_BASE);
})(window, document);
