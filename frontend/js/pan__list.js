/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 列表页脚本：分类 / 热量 / 标签筛选、关键词过滤、排序、分页
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  var state = {
    all: [],
    page: 1,
    size: 9,
    categoryId: '',
    kcal: '',
    tag: '',
    kw: '',
    sort: 'default'
  };

  function inKcalRange(dish) {
    if (!state.kcal) return true;
    var parts = state.kcal.split('-').map(Number);
    var kcal = Number(dish.kcal);
    return kcal >= parts[0] && kcal <= parts[1];
  }

  function matchTag(dish) {
    if (!state.tag) return true;
    return String(dish.tags || '').indexOf(state.tag) > -1;
  }

  function matchKw(dish) {
    if (!state.kw) return true;
    var kw = state.kw.toLowerCase();
    return [dish.name, dish.tags, dish.summary, dish.ingredients, dish.categoryName]
      .join(' ').toLowerCase().indexOf(kw) > -1;
  }

  function sortList(list) {
    var copy = list.slice();
    if (state.sort === 'price-asc') copy.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'price-desc') copy.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'kcal-asc') copy.sort(function (a, b) { return a.kcal - b.kcal; });
    return copy;
  }

  function filtered() {
    return sortList(state.all.filter(function (dish) {
      return inKcalRange(dish) && matchTag(dish) && matchKw(dish);
    }));
  }

  function render() {
    var list = filtered();
    var totalPages = Math.max(1, Math.ceil(list.length / state.size));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * state.size;
    var pageList = list.slice(start, start + state.size);

    var grid = document.getElementById('pan-list');
    if (!pageList.length) {
      grid.innerHTML = '<div class="pan__empty" style="grid-column:1/-1">' +
        PAN.util.icon('search') + '<p>没有符合条件的菜品，试试放宽筛选条件。</p></div>';
    } else {
      grid.innerHTML = pageList.map(function (dish) { return PAN.ui.dishCard(dish); }).join('');
      PAN.ui.bindDishEvents(grid);
    }

    document.getElementById('pan-result-count').textContent = '共 ' + list.length + ' 道菜品';
    var hint = [];
    if (state.tag) hint.push('标签：' + state.tag);
    if (state.kcal) hint.push('热量：' + state.kcal + ' 千卡');
    if (state.kw) hint.push('关键词：' + state.kw);
    document.getElementById('pan-result-hint').textContent = hint.join(' · ');

    renderPager(totalPages);
    console.log('[pan__list] 渲染 ' + pageList.length + ' 条，共 ' + list.length + ' 条结果');
  }

  function renderPager(totalPages) {
    var pager = document.getElementById('pan-pager');
    if (totalPages <= 1) {
      pager.innerHTML = '';
      return;
    }
    var html = '<button data-pan-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>上一页</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button data-pan-page="' + i + '" class="' + (i === state.page ? 'is-active' : '') + '">' + i + '</button>';
    }
    html += '<button data-pan-page="' + (state.page + 1) + '"' + (state.page === totalPages ? ' disabled' : '') + '>下一页</button>';
    pager.innerHTML = html;
  }

  function bindFilters() {
    document.getElementById('pan-filter-category').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-cat]');
      if (!btn) return;
      state.categoryId = btn.dataset.panCat;
      state.page = 1;
      this.querySelectorAll('button').forEach(function (el) { el.classList.toggle('is-active', el === btn); });
      render();
    });

    document.getElementById('pan-filter-kcal').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-kcal]');
      if (!btn) return;
      state.kcal = btn.dataset.panKcal;
      state.page = 1;
      this.querySelectorAll('button').forEach(function (el) { el.classList.toggle('is-active', el === btn); });
      render();
    });

    document.getElementById('pan-filter-tags').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-tag]');
      if (!btn) return;
      state.tag = btn.dataset.panTag;
      state.page = 1;
      this.querySelectorAll('.pan__chip').forEach(function (el) { el.classList.toggle('is-active', el === btn); });
      render();
    });

    document.getElementById('pan-sort').addEventListener('change', function () {
      state.sort = this.value;
      render();
    });

    document.getElementById('pan-pager').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.panPage);
      render();
      window.scrollTo({ top: 240, behavior: 'smooth' });
    });
  }

  function renderCategories(categories) {
    var box = document.getElementById('pan-filter-category');
    var allCount = categories.reduce(function (sum, c) { return sum + Number(c.dishCount); }, 0);
    box.innerHTML = '<li><button data-pan-cat=""' + (state.categoryId ? '' : ' class="is-active"') +
      '>全部菜品 <span>' + allCount + '</span></button></li>' +
      categories.map(function (cat) {
        return '<li><button data-pan-cat="' + cat.id + '"' +
          (String(state.categoryId) === String(cat.id) ? ' class="is-active"' : '') +
          '>' + PAN.util.escape(cat.name) + ' <span>' + cat.dishCount + '</span></button></li>';
      }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    state.categoryId = PAN.util.query('categoryId') || '';
    state.kw = PAN.util.query('kw') || '';
    bindFilters();

    Promise.all([
      PAN.request('/category/list'),
      PAN.request('/dish/list?size=100')
    ]).then(function (results) {
      renderCategories(results[0].list || []);
      state.all = results[1].list || [];
      render();
    }).catch(function (err) {
      console.error('[pan__list] 数据加载失败', err);
      document.getElementById('pan-list').innerHTML =
        '<div class="pan__empty" style="grid-column:1/-1"><p>菜单加载失败，请确认后端已启动。</p></div>';
    });
  });
})();
