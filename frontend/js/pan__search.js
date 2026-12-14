/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 搜索页脚本：关键词搜索、搜索历史（localStorage）、分页、推荐词
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var state = { kw: '', page: 1, size: 8 };

  function readHistory() { return PAN.storage.get(PAN.HISTORY_KEY, []); }

  function pushHistory(kw) {
    var list = readHistory().filter(function (item) { return item !== kw; });
    list.unshift(kw);
    PAN.storage.set(PAN.HISTORY_KEY, list.slice(0, 6));
    renderHistory();
  }

  function renderHistory() {
    var box = document.getElementById('pan-history-list');
    var list = readHistory();
    if (!list.length) {
      box.innerHTML = '<span style="color:#a9a396">暂无</span>';
      return;
    }
    box.innerHTML = list.map(function (kw) {
      return '<button class="pan__chip" data-pan-history="' + PAN.util.escape(kw) + '">' + PAN.util.escape(kw) + '</button>';
    }).join('');
  }

  function renderResults(data) {
    var box = document.getElementById('pan-search-results');
    var total = data.total;
    document.getElementById('pan-search-count').textContent = total ? '找到 ' + total + ' 道相关菜品' : '没有找到相关菜品';
    document.getElementById('pan-search-kw').textContent = state.kw ? '关键词：' + state.kw : '';

    if (!total) {
      box.innerHTML = '<div class="pan__empty" style="grid-column:1/-1">' + PAN.util.icon('search') +
        '<p>换个关键词试试，比如「鸡胸」「沙拉」「果汁」。</p></div>';
      document.getElementById('pan-search-pager').innerHTML = '';
      return;
    }
    box.innerHTML = data.list.map(function (dish) { return PAN.ui.dishCard(dish); }).join('');
    PAN.ui.bindDishEvents(box);

    var totalPages = Math.max(1, Math.ceil(total / state.size));
    var pager = document.getElementById('pan-search-pager');
    if (totalPages <= 1) {
      pager.innerHTML = '';
      return;
    }
    var html = '';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button data-pan-spage="' + i + '" class="' + (i === state.page ? 'is-active' : '') + '">' + i + '</button>';
    }
    pager.innerHTML = html;
  }

  function search(page) {
    state.page = page || 1;
    if (!state.kw) return;
    PAN.request('/dish/search?kw=' + encodeURIComponent(state.kw) + '&page=' + state.page + '&size=' + state.size)
      .then(function (data) { renderResults(data); })
      .catch(function (err) {
        console.error('[pan__search] 搜索失败', err);
        document.getElementById('pan-search-results').innerHTML =
          '<div class="pan__empty" style="grid-column:1/-1"><p>搜索失败，请确认后端已启动。</p></div>';
      });
  }

  function run(kw) {
    state.kw = kw.trim();
    if (!state.kw) {
      PAN.toast('请输入搜索关键词');
      return;
    }
    document.getElementById('pan-search-input').value = state.kw;
    history.replaceState(null, '', 'search.html?kw=' + encodeURIComponent(state.kw));
    pushHistory(state.kw);
    search(1);
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHistory();

    document.getElementById('pan-search-form').addEventListener('submit', function (event) {
      event.preventDefault();
      run(document.getElementById('pan-search-input').value);
    });

    document.getElementById('pan-history-list').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-history]');
      if (btn) run(btn.dataset.panHistory);
    });

    document.getElementById('pan-history-clear').addEventListener('click', function () {
      PAN.storage.remove(PAN.HISTORY_KEY);
      renderHistory();
      PAN.toast('搜索历史已清空');
    });

    document.getElementById('pan-search-pager').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-pan-spage]');
      if (!btn) return;
      search(Number(btn.dataset.panSpage));
      window.scrollTo({ top: 220, behavior: 'smooth' });
    });

    var kw = PAN.util.query('kw');
    if (kw) run(kw);
  });
})();
