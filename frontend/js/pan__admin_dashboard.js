/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 后台仪表盘：指标卡、近 7 天趋势折线图、分类销量饼图、最新订单表
 */
(function () {
  'use strict';
  var PAN = window.PAN;
  var charts = {};

  function renderSummary(summary) {
    var map = {
      amount: Number(summary.totalAmount).toFixed(2),
      orders: summary.orderCount,
      dishes: summary.dishCount,
      users: summary.userCount
    };
    Object.keys(map).forEach(function (key) {
      var el = document.querySelector('[data-pan-stat="' + key + '"]');
      if (el) el.textContent = map[key];
    });
  }

  function renderDailyChart(daily) {
    var el = document.getElementById('pan-chart-daily');
    if (!el || typeof echarts === 'undefined') return;
    if (!charts.daily) charts.daily = echarts.init(el);
    charts.daily.setOption({
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: daily.map(function (item) { return item.day; }),
        axisLine: { lineStyle: { color: '#e6e0d1' } },
        axisLabel: { color: '#6f7469' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f1ecdf' } },
        axisLabel: { color: '#6f7469' }
      },
      series: [{
        name: '订单量',
        type: 'line',
        smooth: true,
        symbolSize: 8,
        data: daily.map(function (item) { return item.orderCount; }),
        itemStyle: { color: '#6f8f4e' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(168,198,108,0.45)' },
            { offset: 1, color: 'rgba(168,198,108,0.02)' }
          ])
        }
      }]
    });
  }

  function renderCategoryChart(categories) {
    var el = document.getElementById('pan-chart-category');
    if (!el || typeof echarts === 'undefined') return;
    if (!charts.category) charts.category = echarts.init(el);
    charts.category.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c}（{d}%）' },
      legend: { bottom: 0, icon: 'circle', textStyle: { color: '#6f7469', fontSize: 11 } },
      series: [{
        type: 'pie',
        radius: ['46%', '70%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        color: ['#6f8f4e', '#a8c66c', '#d08a3e', '#c9553f', '#7b5b8f', '#4f8ea8', '#e0a96d', '#8fae63'],
        data: categories.map(function (item) {
          return { name: item.name, value: Number(item.salesSum) };
        })
      }]
    });
  }

  function renderRecentOrders() {
    PAN.request('/admin/order?page=1&size=5').then(function (data) {
      var tbody = document.getElementById('pan-recent-orders');
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="6">暂无订单</td></tr>';
        return;
      }
      tbody.innerHTML = data.list.map(function (order) {
        var statusText = { paid: '已支付', finished: '已完成', cancelled: '已取消' }[order.status] || order.status;
        return '<tr><td>' + PAN.util.escape(order.orderNo) + '</td>' +
          '<td>' + PAN.util.escape(order.nickname || '—') + '</td>' +
          '<td>¥' + Number(order.totalAmount).toFixed(2) + '</td>' +
          '<td>' + order.itemCount + '</td>' +
          '<td><span class="pan__status">' + statusText + '</span></td>' +
          '<td>' + PAN.util.date(order.createdAt) + '</td></tr>';
      }).join('');
    }).catch(function (err) { console.error('[pan__admin_dashboard] 订单加载失败', err); });
  }

  function load() {
    PAN.request('/admin/stat/overview').then(function (data) {
      renderSummary(data.summary);
      renderDailyChart(data.daily);
      renderCategoryChart(data.categories);
      console.log('[pan__admin_dashboard] 统计数据', data.summary);
    }).catch(function (err) { console.error('[pan__admin_dashboard] 统计加载失败', err); });
    renderRecentOrders();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!PAN.admin.guard()) return;
    load();
    document.getElementById('pan-refresh').addEventListener('click', function () {
      load();
      PAN.toast('数据已刷新');
    });
    window.addEventListener('resize', function () {
      Object.keys(charts).forEach(function (key) { charts[key].resize(); });
    });
  });
})();
