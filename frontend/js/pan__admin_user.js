/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台用户管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { page: 1, size: 8, kw: '' };

  function roleText(role) {
    return role === 'admin' ? '管理员' : '普通用户';
  }

  function load() {
    var url = '/admin/user?page=' + state.page + '&size=' + state.size +
      (state.kw ? '&kw=' + encodeURIComponent(state.kw) : '');
    PAN.request(url).then(function (data) {
      document.getElementById('pan-user-total').textContent = '共 ' + data.total + ' 位用户';
      var tbody = document.getElementById('pan-user-tbody');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="9">没有匹配的用户</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (user) {
          return '<tr>' +
            '<td>' + user.id + '</td>' +
            '<td><b>' + PAN.util.escape(user.username) + '</b></td>' +
            '<td>' + PAN.util.escape(user.nickname) + '</td>' +
            '<td>' + PAN.util.escape(user.phone || '—') + '</td>' +
            '<td>' + PAN.util.escape(user.email || '—') + '</td>' +
            '<td>' + roleText(user.role) + '</td>' +
            '<td>' + PAN.admin.statusTag(user.status) + '</td>' +
            '<td>' + PAN.util.date(user.createdAt) + '</td>' +
            '<td><div class="pan__table-actions">' +
            '<button class="pan__mini-btn" data-pan-edit="' + user.id + '">' + PAN.util.icon('edit', 'pan__icon--sm') + '</button>' +
            '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-del="' + user.id + '">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
            '</div></td></tr>';
        }).join('');
        tbody.querySelectorAll('[data-pan-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openForm(data.list.find(function (item) { return item.id === Number(btn.dataset.panEdit); }));
          });
        });
        tbody.querySelectorAll('[data-pan-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PAN.admin.confirm('确定删除该用户吗？', function () {
              PAN.request('/admin/user/' + btn.dataset.panDel, { method: 'DELETE' })
                .then(function () { PAN.toast('用户已删除'); load(); });
            });
          });
        });
      }
      PAN.admin.renderPager('pan-user-pager', state.page, data.total, state.size, function (page) {
        state.page = page;
        load();
      });
    }).catch(function (err) { console.error('[pan__admin_user] 加载失败', err); });
  }

  function openForm(user) {
    var item = user || {};
    PAN.admin.openModal({
      title: user ? '编辑用户' : '新增用户',
      bodyHtml:
        '<div class="pan__form-grid">' +
        '<div class="pan__field"><label>用户名</label><input name="username" value="' + PAN.util.escape(item.username || '') + '"' +
        (user ? ' disabled' : ' required') + '></div>' +
        (user ? '' : '<div class="pan__field"><label>初始密码</label><input name="password" type="text" value="123456"></div>') +
        '<div class="pan__field"><label>昵称</label><input name="nickname" value="' + PAN.util.escape(item.nickname || '') + '"></div>' +
        '<div class="pan__field"><label>手机号</label><input name="phone" value="' + PAN.util.escape(item.phone || '') + '"></div>' +
        '<div class="pan__field"><label>邮箱</label><input name="email" value="' + PAN.util.escape(item.email || '') + '"></div>' +
        '<div class="pan__field"><label>角色</label><select name="role">' +
        '<option value="user"' + (item.role === 'admin' ? '' : ' selected') + '>普通用户</option>' +
        '<option value="admin"' + (item.role === 'admin' ? ' selected' : '') + '>管理员</option></select></div>' +
        '<div class="pan__field"><label>状态</label><select name="status">' +
        '<option value="1"' + (item.status === 0 ? '' : ' selected') + '>正常</option>' +
        '<option value="0"' + (item.status === 0 ? ' selected' : '') + '>禁用</option></select></div>' +
        '</div>',
      onSubmit: function (data) {
        var body = {
          username: data.username,
          nickname: data.nickname,
          phone: data.phone,
          email: data.email,
          role: data.role,
          status: Number(data.status)
        };
        var request;
        if (user) {
          request = PAN.request('/admin/user/' + user.id, { method: 'PUT', body: body });
        } else {
          body.password = data.password || '123456';
          request = PAN.request('/admin/user', { method: 'POST', body: body });
        }
        request.then(function () {
          PAN.admin.closeModal();
          PAN.toast(user ? '用户已更新' : '用户已新增');
          load();
        }).catch(function (err) { console.error('[pan__admin_user] 保存失败', err); });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    load();
    document.getElementById('pan-add-user').addEventListener('click', function () { openForm(null); });
    document.getElementById('pan-user-search').addEventListener('submit', function (event) {
      event.preventDefault();
      state.kw = this.querySelector('input').value.trim();
      state.page = 1;
      load();
    });
  });
})();
