/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台分类管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { page: 1, size: 8, kw: '' };

  function load() {
    var url = '/admin/category?page=' + state.page + '&size=' + state.size +
      (state.kw ? '&kw=' + encodeURIComponent(state.kw) : '');
    PAN.request(url).then(function (data) {
      document.getElementById('pan-category-total').textContent = '共 ' + data.total + ' 个分类';
      var tbody = document.getElementById('pan-category-tbody');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="8">没有匹配的分类</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (cat) {
          return '<tr>' +
            '<td>' + cat.id + '</td>' +
            '<td><b>' + PAN.util.escape(cat.name) + '</b></td>' +
            '<td>' + PAN.util.escape(cat.slug) + '</td>' +
            '<td style="max-width:260px;color:#6f7469">' + PAN.util.escape(cat.summary) + '</td>' +
            '<td>' + cat.sortOrder + '</td>' +
            '<td>' + cat.dishCount + '</td>' +
            '<td>' + PAN.admin.statusTag(cat.status) + '</td>' +
            '<td><div class="pan__table-actions">' +
            '<button class="pan__mini-btn" data-pan-edit="' + cat.id + '">' + PAN.util.icon('edit', 'pan__icon--sm') + '</button>' +
            '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-del="' + cat.id + '">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
            '</div></td></tr>';
        }).join('');
        tbody.querySelectorAll('[data-pan-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openForm(data.list.find(function (item) { return item.id === Number(btn.dataset.panEdit); }));
          });
        });
        tbody.querySelectorAll('[data-pan-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PAN.admin.confirm('删除分类前请确认该分类下没有菜品，继续吗？', function () {
              PAN.request('/admin/category/' + btn.dataset.panDel, { method: 'DELETE' })
                .then(function () { PAN.toast('分类已删除'); load(); });
            });
          });
        });
      }
      PAN.admin.renderPager('pan-category-pager', state.page, data.total, state.size, function (page) {
        state.page = page;
        load();
      });
    }).catch(function (err) { console.error('[pan__admin_category] 加载失败', err); });
  }

  function openForm(cat) {
    var item = cat || {};
    PAN.admin.openModal({
      title: cat ? '编辑分类' : '新增分类',
      bodyHtml:
        '<div class="pan__form-grid">' +
        '<div class="pan__field"><label>分类名称</label><input name="name" value="' + PAN.util.escape(item.name || '') + '" required></div>' +
        '<div class="pan__field"><label>英文标识</label><input name="slug" value="' + PAN.util.escape(item.slug || '') + '"></div>' +
        '<div class="pan__field"><label>图标标识</label><input name="icon" value="' + PAN.util.escape(item.icon || 'leaf') + '"></div>' +
        '<div class="pan__field"><label>排序值</label><input name="sortOrder" type="number" value="' + (item.sortOrder || 0) + '"></div>' +
        '<div class="pan__field pan__field--full"><label>分类简介</label><textarea name="summary">' + PAN.util.escape(item.summary || '') + '</textarea></div>' +
        '<div class="pan__field"><label>状态</label><select name="status">' +
        '<option value="1"' + (item.status === 0 ? '' : ' selected') + '>上架</option>' +
        '<option value="0"' + (item.status === 0 ? ' selected' : '') + '>下架</option></select></div>' +
        '</div>',
      onSubmit: function (data) {
        var body = {
          name: data.name,
          slug: data.slug,
          icon: data.icon,
          summary: data.summary,
          sortOrder: Number(data.sortOrder),
          status: Number(data.status)
        };
        var request = cat
          ? PAN.request('/admin/category/' + cat.id, { method: 'PUT', body: body })
          : PAN.request('/admin/category', { method: 'POST', body: body });
        request.then(function () {
          PAN.admin.closeModal();
          PAN.toast(cat ? '分类已更新' : '分类已新增');
          load();
        }).catch(function (err) { console.error('[pan__admin_category] 保存失败', err); });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    load();
    document.getElementById('pan-add-category').addEventListener('click', function () { openForm(null); });
    document.getElementById('pan-category-search').addEventListener('submit', function (event) {
      event.preventDefault();
      state.kw = this.querySelector('input').value.trim();
      state.page = 1;
      load();
    });
  });
})();
