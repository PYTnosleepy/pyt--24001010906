/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台菜品管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { page: 1, size: 8, kw: '', categories: [] };

  function loadCategories() {
    return PAN.request('/category/list').then(function (data) {
      state.categories = data.list || [];
    });
  }

  function load() {
    var url = '/admin/dish?page=' + state.page + '&size=' + state.size +
      (state.kw ? '&kw=' + encodeURIComponent(state.kw) : '');
    PAN.request(url).then(function (data) {
      document.getElementById('pan-dish-total').textContent = '共 ' + data.total + ' 道菜品';
      var tbody = document.getElementById('pan-dish-tbody');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="9">没有匹配的菜品</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (dish) {
          return '<tr>' +
            '<td>' + dish.id + '</td>' +
            '<td><img src="' + PAN.util.img(dish.cover) + '" alt=""></td>' +
            '<td><b>' + PAN.util.escape(dish.name) + '</b><br><span style="color:#6f7469;font-size:12px">' +
            PAN.util.escape(dish.subtitle) + '</span></td>' +
            '<td>' + PAN.util.escape(dish.categoryName) + '</td>' +
            '<td>¥' + Number(dish.price).toFixed(2) + '</td>' +
            '<td>' + dish.kcal + ' kcal</td>' +
            '<td>' + PAN.admin.statusTag(dish.status) + '</td>' +
            '<td>' + dish.sales + '</td>' +
            '<td><div class="pan__table-actions">' +
            '<button class="pan__mini-btn" data-pan-edit="' + dish.id + '" aria-label="编辑">' + PAN.util.icon('edit', 'pan__icon--sm') + '</button>' +
            '<button class="pan__mini-btn pan__mini-btn--danger" data-pan-del="' + dish.id + '" aria-label="删除">' + PAN.util.icon('trash', 'pan__icon--sm') + '</button>' +
            '</div></td></tr>';
        }).join('');
        tbody.querySelectorAll('[data-pan-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var dish = data.list.find(function (item) { return item.id === Number(btn.dataset.panEdit); });
            openForm(dish);
          });
        });
        tbody.querySelectorAll('[data-pan-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PAN.admin.confirm('确定删除该菜品吗？删除后前台将不再显示。', function () {
              PAN.request('/admin/dish/' + btn.dataset.panDel, { method: 'DELETE' })
                .then(function () { PAN.toast('菜品已删除'); load(); });
            });
          });
        });
      }
      PAN.admin.renderPager('pan-dish-pager', state.page, data.total, state.size, function (page) {
        state.page = page;
        load();
      });
    }).catch(function (err) { console.error('[pan__admin_dish] 列表加载失败', err); });
  }

  function categoryOptions(selected) {
    return state.categories.map(function (cat) {
      return '<option value="' + cat.id + '"' + (Number(selected) === cat.id ? ' selected' : '') + '>' +
        PAN.util.escape(cat.name) + '</option>';
    }).join('');
  }

  function openForm(dish) {
    var item = dish || {};
    PAN.admin.openModal({
      title: dish ? '编辑菜品' : '新增菜品',
      bodyHtml:
        '<div class="pan__form-grid">' +
        '<div class="pan__field"><label>菜品名称</label><input name="name" value="' + PAN.util.escape(item.name || '') + '" required></div>' +
        '<div class="pan__field"><label>分类</label><select name="categoryId">' + categoryOptions(item.categoryId) + '</select></div>' +
        '<div class="pan__field"><label>副标题</label><input name="subtitle" value="' + PAN.util.escape(item.subtitle || '') + '"></div>' +
        '<div class="pan__field"><label>价格（元）</label><input name="price" type="number" step="0.01" value="' + (item.price || 0) + '"></div>' +
        '<div class="pan__field"><label>热量（kcal）</label><input name="kcal" type="number" value="' + (item.kcal || 0) + '"></div>' +
        '<div class="pan__field"><label>净含量（g）</label><input name="weight" type="number" value="' + (item.weight || 0) + '"></div>' +
        '<div class="pan__field"><label>蛋白质（g）</label><input name="protein" type="number" step="0.1" value="' + (item.protein || 0) + '"></div>' +
        '<div class="pan__field"><label>脂肪（g）</label><input name="fat" type="number" step="0.1" value="' + (item.fat || 0) + '"></div>' +
        '<div class="pan__field"><label>碳水（g）</label><input name="carbs" type="number" step="0.1" value="' + (item.carbs || 0) + '"></div>' +
        '<div class="pan__field"><label>膳食纤维（g）</label><input name="fiber" type="number" step="0.1" value="' + (item.fiber || 0) + '"></div>' +
        '<div class="pan__field"><label>标签（逗号分隔）</label><input name="tags" value="' + PAN.util.escape(item.tags || '') + '"></div>' +
        '<div class="pan__field"><label>封面图路径</label><input name="cover" value="' + PAN.util.escape(item.cover || 'images/dish-01.svg') + '"></div>' +
        '<div class="pan__field"><label>状态</label><select name="status">' +
        '<option value="1"' + (item.status === 0 ? '' : ' selected') + '>在售</option>' +
        '<option value="0"' + (item.status === 0 ? ' selected' : '') + '>下架</option></select></div>' +
        '<div class="pan__field"><label>评分</label><input name="rating" type="number" step="0.1" max="5" min="0" value="' + (item.rating || 5) + '"></div>' +
        '<div class="pan__field pan__field--full"><label>一句话简介</label><input name="summary" value="' + PAN.util.escape(item.summary || '') + '"></div>' +
        '<div class="pan__field pan__field--full"><label>详细描述</label><textarea name="detail">' + PAN.util.escape(item.detail || '') + '</textarea></div>' +
        '<div class="pan__field pan__field--full"><label>主要食材</label><input name="ingredients" value="' + PAN.util.escape(item.ingredients || '') + '"></div>' +
        '</div>',
      onSubmit: function (data) {
        var body = {
          categoryId: Number(data.categoryId),
          name: data.name,
          subtitle: data.subtitle,
          price: Number(data.price),
          kcal: Number(data.kcal),
          protein: Number(data.protein),
          fat: Number(data.fat),
          carbs: Number(data.carbs),
          fiber: Number(data.fiber),
          weight: Number(data.weight),
          tags: data.tags,
          cover: data.cover,
          summary: data.summary,
          detail: data.detail,
          ingredients: data.ingredients,
          status: Number(data.status),
          isRecommend: item.isRecommend || 0,
          rating: Number(data.rating)
        };
        var request = dish
          ? PAN.request('/admin/dish/' + dish.id, { method: 'PUT', body: body })
          : PAN.request('/admin/dish', { method: 'POST', body: body });
        request.then(function () {
          PAN.admin.closeModal();
          PAN.toast(dish ? '菜品已更新' : '菜品已新增');
          load();
        }).catch(function (err) { console.error('[pan__admin_dish] 保存失败', err); });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    loadCategories().then(load);
    document.getElementById('pan-add-dish').addEventListener('click', function () { openForm(null); });
    document.getElementById('pan-dish-search').addEventListener('submit', function (event) {
      event.preventDefault();
      state.kw = this.querySelector('input').value.trim();
      state.page = 1;
      load();
    });
  });
})();
