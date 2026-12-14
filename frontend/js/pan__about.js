/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 关于页脚本：加载品牌内容（公告 / 故事 / 营养知识）
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  var LABEL = { story: '品牌故事', notice: '门店公告', guide: '营养知识' };

  function render(list) {
    var box = document.getElementById('pan-article-list');
    if (!list.length) {
      box.innerHTML = '<div class="pan__empty" style="grid-column:1/-1"><p>暂时没有内容。</p></div>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      return '<article class="pan__card">' +
        '<div class="pan__card-media"><img src="' + PAN.util.escape(item.cover) + '" alt="' +
        PAN.util.escape(item.title) + '" loading="lazy" width="520" height="360"></div>' +
        '<div class="pan__card-body">' +
        '<span class="pan__pill">' + (LABEL[item.category] || '轻禾') + '</span>' +
        '<h3 class="pan__card-title" style="margin-top:10px">' + PAN.util.escape(item.title) + '</h3>' +
        '<p class="pan__card-desc" style="margin-top:8px">' + PAN.util.escape(item.content) + '</p>' +
        '<div class="pan__card-meta"><span>' + PAN.util.date(item.createdAt) + '</span></div>' +
        '</div></article>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    PAN.request('/article/list').then(function (data) {
      render(data.list || []);
    }).catch(function (err) {
      console.error('[pan__about] 内容加载失败', err);
      document.getElementById('pan-article-list').innerHTML =
        '<div class="pan__empty" style="grid-column:1/-1"><p>内容加载失败，请确认后端已启动。</p></div>';
    });
  });
})();
