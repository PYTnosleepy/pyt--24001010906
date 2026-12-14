/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台订单管理：列表 / 搜索 / 状态筛选 / 修改状态 / 删除
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { page: 1, size: 8, kw: '', status: '' };

  var STATUS_TEXT = { paid: '已支付', finished: '已完成', cancelled: '已取消' };

  function load() {
    var url = '/admin/order?page=' + state.page + '&size=' + state.size +
      (state.kw ? '&kw=' + encodeURIComponent(state.kw) : '') +
      (state.status ? '&status=' + encodeURIComponent(state.status) : '');
    PAN.request(url).then(function (data) {
      document.getElementById('pan-order-total').textContent = '共 ' + data.total + ' 笔订单';
      var tbody = document.getElementById('pan-order-tbody');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="9">没有匹配的订单</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (order) {
          return '<tr>' +
            '<td>' + order.id + '</td>' +
            '<td><b>' + PAN.util.escape(order.orderNo) + '</b></td>' +
            '<td>' + PAN.util.escape(order.nickname || '—') + '</td>' +
            '<td>¥' + Number(order.totalAmount).toFixed(2) + '</td>' +
            '<td>' + order.itemCount + '</td>' +
            '<td><select class="pan__select" style="height:30px;font-size:12px" data-pan-status="' + order.id + '">' +
            Object.keys(STATUS_TEXT).map(function (key) {
              return '<option value="' + key + '"' + (order.status === key ? ' selected' : '') + '>' + STATUS_TEXT[key] + '</option>';
            }).join('') + '</select></td>' +
            '<td>' + PAN.util.escape(order.remark || '—') + '</td>' +
            '<td>' + PAN.util.date(order.createdAt) + '</td>' +
            '<td><div class="pan__table-actions">' +
            '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-del="' + order.id + '">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
            '</div></td></tr>';
        }).join('');

        tbody.querySelectorAll('[data-pan-status]').forEach(function (select) {
          select.addEventListener('change', function () {
            PAN.request('/admin/order/' + select.dataset.panStatus + '/status', {
              method: 'PUT',
              body: { status: select.value }
            }).then(function () {
              PAN.toast('订单状态已更新');
              console.log('[pan__admin_order] 状态更新', select.dataset.panStatus, select.value);
            }).catch(function (err) { console.error('[pan__admin_order] 状态更新失败', err); });
          });
        });

        tbody.querySelectorAll('[data-pan-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PAN.admin.confirm('确定删除该订单吗？订单明细会一并删除。', function () {
              PAN.request('/admin/order/' + btn.dataset.panDel, { method: 'DELETE' })
                .then(function () { PAN.toast('订单已删除'); load(); });
            });
          });
        });
      }
      PAN.admin.renderPager('pan-order-pager', state.page, data.total, state.size, function (page) {
        state.page = page;
        load();
      });
    }).catch(function (err) { console.error('[pan__admin_order] 加载失败', err); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    load();
    document.getElementById('pan-order-search').addEventListener('submit', function (event) {
      event.preventDefault();
      state.kw = this.querySelector('input').value.trim();
      state.page = 1;
      load();
    });
    document.getElementById('pan-order-status-filter').addEventListener('change', function () {
      state.status = this.value;
      state.page = 1;
      load();
    });
  });
})();
