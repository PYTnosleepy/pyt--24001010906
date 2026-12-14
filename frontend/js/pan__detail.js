/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 详情页脚本：URL 传参取 id、详情渲染、营养条、tab 选项卡、评价、加入购物车
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { dish: null, qty: 1 };

  function renderDetail(data) {
    var dish = data.dish;
    state.dish = dish;
    document.title = dish.name + ' · 轻禾 LightFood';
    document.getElementById('pan-crumb-name').textContent = dish.name;

    var tags = String(dish.tags || '').split(',').filter(Boolean)
      .map(function (tag) { return '<span class="pan__pill">' + PAN.util.escape(tag) + '</span>'; }).join('');

    var root = document.getElementById('pan-detail-root');
    root.innerHTML =
      '<div class="pan__detail-media"><img src="' + PAN.util.escape(dish.cover) + '" alt="' +
      PAN.util.escape(dish.name) + '" width="400" height="300"></div>' +
      '<div>' +
      '<span class="pan__eyebrow">' + PAN.util.escape(dish.categoryName) + '</span>' +
      '<h1>' + PAN.util.escape(dish.name) + '</h1>' +
      '<p class="pan__detail-sub">' + PAN.util.escape(dish.subtitle) + '</p>' +
      '<div class="pan__price-row">' +
      '<span class="pan__price"><small>¥</small>' + Number(dish.price).toFixed(2) + '</span>' +
      '<span class="pan__rating">' + PAN.util.icon('star', 'pan__icon--sm') + ' ' + dish.rating +
      ' · 已售 ' + dish.sales + '</span>' +
      '<span class="pan__kcal">' + PAN.util.icon('fire', 'pan__icon--sm') + ' ' + dish.kcal + ' kcal / 份</span>' +
      '</div>' +
      '<div class="pan__tag-row">' + tags + '<span class="pan__pill">净含量 ' + dish.weight + 'g</span></div>' +
      '<p class="pan__desc">' + PAN.util.escape(dish.summary) + '</p>' +
      '<div class="pan__buy">' +
      '<div class="pan__qty"><button data-pan-qty="-1" aria-label="减少">' + PAN.util.icon('minus', 'pan__icon--sm') + '</button>' +
      '<span id="pan-qty">1</span>' +
      '<button data-pan-qty="1" aria-label="增加">' + PAN.util.icon('plus', 'pan__icon--sm') + '</button></div>' +
      '<button class="pan__btn pan__btn--primary" id="pan-add-cart">' +
      PAN.util.icon('cart', 'pan__icon--sm') + ' 加入购物车</button>' +
      '<button class="pan__icon-btn" id="pan-fav-detail" aria-label="收藏">' + PAN.util.icon('heart') + '</button>' +
      '</div>' +
      '<p style="margin-top:16px;font-size:13px;color:#6f7469">' +
      PAN.util.icon('clock', 'pan__icon--sm') + ' 下单后约 15 分钟出餐 · ' +
      PAN.util.icon('pin', 'pan__icon--sm') + ' 门店自提 / 园区配送</p>' +
      '</div>';

    renderIntro(dish);
    renderNutrition(dish);
    renderComments(data.comments || [], dish.id);
    renderRelated(data.related || []);

    document.getElementById('pan-detail-tabs').hidden = false;
    document.getElementById('pan-related-section').hidden = !(data.related || []).length;
    bindDetailEvents(dish);
  }

  function renderIntro(dish) {
    document.getElementById('pan-panel-intro').innerHTML =
      '<p class="pan__desc" style="max-width:760px">' + PAN.util.escape(dish.detail) + '</p>' +
      '<div style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap">' +
      '<span class="pan__pill">主要食材：' + PAN.util.escape(dish.ingredients) + '</span>' +
      '</div>';
  }

  function renderNutrition(dish) {
    var rows = [
      { label: '蛋白质', value: Number(dish.protein), max: 40, unit: 'g' },
      { label: '脂肪', value: Number(dish.fat), max: 25, unit: 'g' },
      { label: '碳水', value: Number(dish.carbs), max: 60, unit: 'g' },
      { label: '膳食纤维', value: Number(dish.fiber), max: 10, unit: 'g' }
    ];
    document.getElementById('pan-panel-nutrition').innerHTML =
      '<div class="pan__nutri-grid">' +
      '<div class="pan__nutri"><b>' + dish.kcal + '</b><span>热量 (kcal)</span></div>' +
      rows.map(function (row) {
        return '<div class="pan__nutri"><b>' + row.value + '</b><span>' + row.label + ' (' + row.unit + ')</span></div>';
      }).join('') +
      '</div>' +
      '<div class="pan__bar">' + rows.map(function (row) {
        var percent = Math.min(100, Math.round(row.value / row.max * 100));
        return '<div class="pan__bar-row"><em>' + row.label + '</em>' +
          '<div class="pan__bar-track"><div class="pan__bar-fill" data-pan-width="' + percent + '"></div></div>' +
          '<span>' + row.value + row.unit + '</span></div>';
      }).join('') + '</div>' +
      '<p style="font-size:12px;color:#6f7469;margin-top:10px">＊进度条按成人单餐参考摄入量换算（蛋白质 40g / 脂肪 25g / 碳水 60g / 纤维 10g）。</p>';

    setTimeout(function () {
      document.querySelectorAll('#pan-panel-nutrition .pan__bar-fill').forEach(function (bar) {
        bar.style.width = bar.dataset.panWidth + '%';
      });
    }, 120);
  }

  function renderComments(list, dishId) {
    var html = list.length ? list.map(function (item) {
      return '<div class="pan__comment">' +
        '<div class="pan__avatar">' + PAN.util.escape((item.nickname || '客')[0]) + '</div>' +
        '<div><div class="pan__comment-head"><b>' + PAN.util.escape(item.nickname) + '</b>' +
        '<span style="color:#d08a3e">' + '★'.repeat(item.rating) + '</span>' +
        '<time>' + PAN.util.date(item.createdAt) + '</time></div>' +
        '<p>' + PAN.util.escape(item.content) + '</p></div></div>';
    }).join('') : '<div class="pan__empty">还没有评价，来做第一个吧。</div>';

    document.getElementById('pan-panel-comment').innerHTML =
      '<div id="pan-comment-list">' + html + '</div>' +
      '<form id="pan-comment-form" style="margin-top:20px;max-width:640px">' +
      '<div class="pan__field"><label for="pan-comment-content">写下你的评价</label>' +
      '<textarea id="pan-comment-content" placeholder="口味、分量、出餐速度都可以说说（至少 5 个字）"></textarea></div>' +
      '<button class="pan__btn pan__btn--primary pan__btn--sm" type="submit">发布评价</button>' +
      '</form>';

    document.getElementById('pan-comment-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var content = document.getElementById('pan-comment-content').value.trim();
      if (content.length < 5) {
        PAN.toast('评价内容至少 5 个字');
        return;
      }
      PAN.request('/comment/add', { method: 'POST', body: { dishId: dishId, content: content, rating: 5 } })
        .then(function () {
          PAN.toast('评价已发布');
          return PAN.request('/dish/detail?id=' + dishId, { silent: true });
        })
        .then(function (data) {
          renderComments(data.comments || [], dishId);
        })
        .catch(function (err) { console.error('[pan__detail] 评价发布失败', err); });
    });
  }

  function renderRelated(list) {
    var box = document.getElementById('pan-related');
    if (!list.length) return;
    box.innerHTML = list.map(function (dish) { return PAN.ui.dishCard(dish); }).join('');
    PAN.ui.bindDishEvents(box);
  }

  function bindDetailEvents(dish) {
    document.querySelectorAll('[data-pan-qty]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.qty = Math.max(1, state.qty + Number(btn.dataset.panQty));
        document.getElementById('pan-qty').textContent = state.qty;
      });
    });

    document.getElementById('pan-add-cart').addEventListener('click', function () {
      PAN.cart.add(dish, state.qty);
      PAN.toast('已加入购物车 · ' + state.qty + ' 份');
      console.log('[pan__cart] 加入购物车', dish.name, state.qty);
    });

    document.getElementById('pan-fav-detail').addEventListener('click', function () {
      PAN.favorite.toggle(dish.id, this);
    });

    /* tab 选项卡 */
    document.querySelectorAll('[data-pan-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.dataset.panTab;
        document.querySelectorAll('[data-pan-tab]').forEach(function (el) {
          el.classList.toggle('is-active', el === tab);
        });
        document.querySelectorAll('[data-pan-panel]').forEach(function (panel) {
          panel.classList.toggle('is-active', panel.dataset.panPanel === name);
        });
      });
    });

    /* 已收藏状态 */
    if (PAN.auth.isLogin()) {
      PAN.request('/favorite/check?dishId=' + dish.id, { silent: true }).then(function (data) {
        if (data.favorite) document.getElementById('pan-fav-detail').classList.add('is-on');
      }).catch(function () {});
    }
  }

  function renderError(message) {
    document.getElementById('pan-detail-root').innerHTML =
      '<div class="pan__empty" style="grid-column:1/-1">' + PAN.util.icon('search') +
      '<p>' + message + '</p><a class="pan__btn pan__btn--ghost pan__btn--sm" href="list.html" style="margin-top:12px">回到菜单</a></div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var id = PAN.util.query('id');
    if (!id) {
      renderError('缺少菜品 id，请从菜单页点击进入。');
      return;
    }
    PAN.request('/dish/detail?id=' + encodeURIComponent(id))
      .then(function (data) { renderDetail(data); })
      .catch(function (err) {
        console.error('[pan__detail] 加载失败', err);
        renderError('没有找到这道菜，可能已经下架了。');
      });
  });
})();
