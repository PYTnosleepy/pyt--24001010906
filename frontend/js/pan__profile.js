/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 个人中心脚本：登录守卫、资料读取与更新、收藏列表、历史订单、退出登录
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  var STATUS_TEXT = { paid: '已支付 · 待取餐', finished: '已完成', cancelled: '已取消' };

  function switchPanel(name) {
    document.querySelectorAll('.pan__profile-nav button[data-pan-panel]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.panPanel === name);
    });
    document.querySelectorAll('.pan__panel').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.dataset.panPanel === name);
    });
  }

  function renderFavorites(list) {
    var box = document.getElementById('pan-favorites');
    document.getElementById('pan-fav-count').textContent = '共 ' + list.length + ' 道';
    if (!list.length) {
      box.innerHTML = '<div class="pan__empty" style="grid-column:1/-1">' + PAN.util.icon('heart') +
        '<p>还没有收藏，去菜单看看。</p></div>';
      return;
    }
    box.innerHTML = list.map(function (dish) { return PAN.ui.dishCard(dish); }).join('');
    PAN.ui.bindDishEvents(box);
  }

  function renderOrders(list) {
    var box = document.getElementById('pan-orders');
    document.getElementById('pan-order-count').textContent = '共 ' + list.length + ' 笔';
    if (!list.length) {
      box.innerHTML = '<div class="pan__empty">' + PAN.util.icon('calendar') + '<p>还没有订单，去点一份吧。</p></div>';
      return;
    }
    box.innerHTML = list.map(function (order) {
      var items = order.items.map(function (item) {
        return '<li><span>' + PAN.util.escape(item.dishName) + ' × ' + item.qty + '</span>' +
          '<span>' + PAN.util.price(item.price * item.qty) + '</span></li>';
      }).join('');
      var statusClass = order.status === 'cancelled' ? ' pan__order-status--cancelled' : '';
      return '<article class="pan__order">' +
        '<div class="pan__order-head"><span>订单号 ' + PAN.util.escape(order.orderNo) + '</span>' +
        '<span>' + PAN.util.date(order.createdAt) + '</span></div>' +
        '<ul class="pan__order-items">' + items + '</ul>' +
        '<div class="pan__order-total">共 ' + order.itemCount + ' 件 · 合计 <b>' + PAN.util.price(order.totalAmount) + '</b>' +
        ' <span class="pan__order-status' + statusClass + '">' + (STATUS_TEXT[order.status] || order.status) + '</span></div>' +
        '</article>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.auth.isLogin()) {
      location.replace('login.html?redirect=' + encodeURIComponent('profile.html'));
      return;
    }

    var cached = PAN.auth.getUser();
    if (cached) {
      document.getElementById('pan-profile-name').textContent = cached.nickname || cached.username;
      document.getElementById('pan-profile-role').textContent = cached.role === 'admin' ? '管理员' : '轻禾会员';
    }

    document.querySelectorAll('.pan__profile-nav button[data-pan-panel]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchPanel(btn.dataset.panPanel); });
    });

    document.querySelector('[data-pan-logout]').addEventListener('click', function () {
      PAN.auth.logout();
      PAN.toast('已退出登录');
      setTimeout(function () { location.href = 'index.html'; }, 500);
    });

    /* 个人资料 */
    PAN.request('/user/info').then(function (data) {
      var user = data.user;
      PAN.auth.setUser(user);
      document.getElementById('pan-profile-name').textContent = user.nickname || user.username;
      document.getElementById('pan-profile-role').textContent = user.role === 'admin' ? '管理员' : '轻禾会员';
      document.getElementById('pan-nickname').value = user.nickname || '';
      document.getElementById('pan-phone').value = user.phone || '';
      document.getElementById('pan-email').value = user.email || '';
      document.getElementById('pan-created').value = PAN.util.date(user.createdAt);
    }).catch(function (err) { console.error('[pan__profile] 资料加载失败', err); });

    document.getElementById('pan-profile-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var body = {
        nickname: document.getElementById('pan-nickname').value.trim(),
        phone: document.getElementById('pan-phone').value.trim(),
        email: document.getElementById('pan-email').value.trim()
      };
      if (!body.nickname) {
        PAN.toast('昵称不能为空');
        return;
      }
      PAN.request('/user/info', { method: 'PUT', body: body }).then(function (data) {
        PAN.auth.setUser(data.user);
        document.getElementById('pan-profile-name').textContent = data.user.nickname;
        PAN.toast('资料已保存');
      }).catch(function (err) { console.error('[pan__profile] 保存失败', err); });
    });

    /* 收藏与订单 */
    PAN.request('/favorite/list').then(function (data) { renderFavorites(data.list || []); })
      .catch(function (err) { console.error('[pan__profile] 收藏加载失败', err); });

    PAN.request('/order/list').then(function (data) { renderOrders(data.list || []); })
      .catch(function (err) { console.error('[pan__profile] 订单加载失败', err); });

    /* 支持 profile.html#favorites / #orders 直接定位 */
    var hash = (location.hash || '').replace('#', '');
    if (hash === 'favorites' || hash === 'orders') switchPanel(hash);
  });
})();
