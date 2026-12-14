/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台评价管理：列表 / 搜索 / 分页 / 删除
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { page: 1, size: 8, kw: '' };

  function load() {
    var url = '/admin/comment?page=' + state.page + '&size=' + state.size +
      (state.kw ? '&kw=' + encodeURIComponent(state.kw) : '');
    PAN.request(url).then(function (data) {
      document.getElementById('pan-comment-total').textContent = '共 ' + data.total + ' 条评价';
      var tbody = document.getElementById('pan-comment-tbody');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="7">没有匹配的评价</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (item) {
          return '<tr>' +
            '<td>' + item.id + '</td>' +
            '<td>' + PAN.util.escape(item.dishName) + '</td>' +
            '<td>' + PAN.util.escape(item.nickname) + '</td>' +
            '<td style="max-width:340px">' + PAN.util.escape(item.content) + '</td>' +
            '<td style="color:#d08a3e">' + '★'.repeat(item.rating) + '</td>' +
            '<td>' + PAN.util.date(item.createdAt) + '</td>' +
            '<td><div class="pan__table-actions">' +
            '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-del="' + item.id + '">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
            '</div></td></tr>';
        }).join('');
        tbody.querySelectorAll('[data-pan-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PAN.admin.confirm('确定删除这条评价吗？', function () {
              PAN.request('/admin/comment/' + btn.dataset.panDel, { method: 'DELETE' })
                .then(function () { PAN.toast('评价已删除'); load(); });
            });
          });
        });
      }
      PAN.admin.renderPager('pan-comment-pager', state.page, data.total, state.size, function (page) {
        state.page = page;
        load();
      });
    }).catch(function (err) { console.error('[pan__admin_comment] 加载失败', err); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    load();
    document.getElementById('pan-comment-search').addEventListener('submit', function (event) {
      event.preventDefault();
      state.kw = this.querySelector('input').value.trim();
      state.page = 1;
      load();
    });
  });
})();
