/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台公共脚本：管理员鉴权守卫、弹窗、分页、删除确认、退出登录
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  PAN.admin = {};

  /** 鉴权守卫：未登录或非管理员跳转登录页 */
  PAN.admin.guard = function () {
    var user = PAN.auth.getUser();
    if (!PAN.auth.getToken() || !user || user.role !== 'admin') {
      PAN.toast('请先以管理员身份登录');
      var back = encodeURIComponent(location.pathname.split('/').pop() || 'index.html');
      setTimeout(function () { location.replace('../login.html?redirect=' + encodeURIComponent('admin/index.html')); }, 300);
      console.warn('[pan__admin] 未通过鉴权，已跳转登录页', back);
      return false;
    }
    return true;
  };

  /* ---------- 弹窗 ---------- */
  var mask = null;

  PAN.admin.openModal = function (options) {
    PAN.admin.closeModal();
    mask = document.createElement('div');
    mask.className = 'pan__modal-mask';
    mask.innerHTML =
      '<div class="pan__modal">' +
      '<div class="pan__modal-head"><h3>' + PAN.util.escape(options.title) + '</h3>' +
      '<button class="pan__mini-btn" data-pan-modal-close aria-label="关闭">' + PAN.util.icon('close', 'pan__icon--sm') + '</button></div>' +
      '<form id="pan-modal-form">' + options.bodyHtml +
      '<div class="pan__modal-foot">' +
      '<button type="button" class="pan__btn pan__btn--ghost pan__btn--sm" data-pan-modal-close>取消</button>' +
      '<button type="submit" class="pan__btn pan__btn--primary pan__btn--sm">' + (options.saveText || '保存') + '</button>' +
      '</div></form></div>';
    document.body.appendChild(mask);
    requestAnimationFrame(function () { mask.classList.add('is-open'); });

    mask.addEventListener('click', function (event) {
      if (event.target === mask || event.target.closest('[data-pan-modal-close]')) {
        PAN.admin.closeModal();
      }
    });

    mask.querySelector('#pan-modal-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var data = {};
      mask.querySelectorAll('[name]').forEach(function (field) {
        data[field.name] = field.type === 'checkbox' ? (field.checked ? 1 : 0) : field.value;
      });
      options.onSubmit(data);
    });
    return mask;
  };

  PAN.admin.closeModal = function () {
    if (!mask) return;
    mask.classList.remove('is-open');
    var el = mask;
    mask = null;
    setTimeout(function () { el.remove(); }, 260);
  };

  /* ---------- 分页 ---------- */
  PAN.admin.renderPager = function (containerId, page, total, size, onGo) {
    var box = document.getElementById(containerId);
    if (!box) return;
    var totalPages = Math.max(1, Math.ceil(total / size));
    if (totalPages <= 1) {
      box.innerHTML = '';
      return;
    }
    var html = '<button data-pan-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>上一页</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button data-pan-page="' + i + '" class="' + (i === page ? 'is-active' : '') + '">' + i + '</button>';
    }
    html += '<button data-pan-page="' + (page + 1) + '"' + (page === totalPages ? ' disabled' : '') + '>下一页</button>';
    box.innerHTML = html;
    box.onclick = function (event) {
      var btn = event.target.closest('[data-pan-page]');
      if (!btn || btn.disabled) return;
      onGo(Number(btn.dataset.panPage));
    };
  };

  /* ---------- 删除确认 ---------- */
  PAN.admin.confirm = function (message, onConfirm) {
    if (window.confirm(message)) onConfirm();
  };

  /* ---------- 状态标签 ---------- */
  PAN.admin.statusTag = function (status) {
    return Number(status) === 1
      ? '<span class="pan__status">在售</span>'
      : '<span class="pan__status pan__status--off">下架</span>';
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    var user = PAN.auth.getUser();
    document.querySelectorAll('[data-pan-admin-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        PAN.auth.logout();
        location.replace('../login.html');
      });
    });
    console.log('[pan__admin] 当前管理员：' + (user ? user.nickname : ''));
  });
})();
