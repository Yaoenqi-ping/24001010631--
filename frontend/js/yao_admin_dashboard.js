// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台仪表盘脚本：统计卡片 + ECharts 饼图 / 条形图 / 折线图（数据来自 /api/admin/stat/overview）

(function () {
  'use strict';

  var yao_themeColor = '#c20c0c';
  var yao_pieChart = null;
  var yao_barChart = null;
  var yao_lineChart = null;

  function yao_renderCards(yao_cards) {
    document.getElementById('yao_cardUser').textContent = yao_cards.userCount;
    document.getElementById('yao_cardPlaylist').textContent = yao_cards.playlistCount;
    document.getElementById('yao_cardSong').textContent = yao_cards.songCount;
    document.getElementById('yao_cardComment').textContent = yao_cards.commentCount;
  }

  function yao_renderPie(yao_data) {
    yao_pieChart = echarts.init(document.getElementById('yao_chartPie'));
    yao_pieChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 张（{d}%）' },
      legend: { bottom: 0, textStyle: { fontSize: 12, color: '#666' } },
      color: ['#c20c0c', '#e06a6a', '#f0a0a0', '#f6c9c9', '#3a6ea5', '#6d9dc5', '#8a8a8a', '#c9a227'],
      series: [{
        type: 'pie',
        radius: ['40%', '66%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{c} 张', fontSize: 11, color: '#666' },
        data: yao_data.map(function (yao_item) {
          return { name: yao_item.name, value: yao_item.value };
        })
      }]
    });
  }

  function yao_renderBar(yao_data) {
    var yao_sorted = yao_data.slice().reverse();
    yao_barChart = echarts.init(document.getElementById('yao_chartBar'));
    yao_barChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 110, right: 30, top: 16, bottom: 20 },
      xAxis: {
        type: 'value',
        axisLabel: {
          color: '#999',
          formatter: function (yao_v) { return window.yao_formatCount(yao_v); }
        },
        splitLine: { lineStyle: { color: '#f0f0f0' } }
      },
      yAxis: {
        type: 'category',
        data: yao_sorted.map(function (yao_item) { return yao_item.name; }),
        axisLabel: { color: '#666', width: 100, overflow: 'truncate' },
        axisLine: { lineStyle: { color: '#ddd' } }
      },
      series: [{
        type: 'bar',
        barWidth: 14,
        itemStyle: { color: yao_themeColor, borderRadius: [0, 7, 7, 0] },
        data: yao_sorted.map(function (yao_item) { return yao_item.value; })
      }]
    });
  }

  function yao_renderLine(yao_data) {
    yao_lineChart = echarts.init(document.getElementById('yao_chartLine'));
    yao_lineChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 30, top: 24, bottom: 30 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: yao_data.map(function (yao_item) { return yao_item.day; }),
        axisLabel: { color: '#999' },
        axisLine: { lineStyle: { color: '#ddd' } }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#999' },
        splitLine: { lineStyle: { color: '#f0f0f0' } }
      },
      series: [{
        type: 'line',
        smooth: true,
        symbolSize: 7,
        itemStyle: { color: yao_themeColor },
        lineStyle: { width: 3 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(194,12,12,0.28)' },
              { offset: 1, color: 'rgba(194,12,12,0.02)' }
            ]
          }
        },
        data: yao_data.map(function (yao_item) { return yao_item.value; })
      }]
    });
  }

  window.yao_api('/admin/stat/overview')
    .then(function (yao_data) {
      yao_renderCards(yao_data.cards);
      yao_renderPie(yao_data.categoryDist);
      yao_renderBar(yao_data.topPlaylists);
      yao_renderLine(yao_data.trend);
      console.log('[仪表盘] 统计加载完成', yao_data.cards);
      window.addEventListener('resize', function () {
        [yao_pieChart, yao_barChart, yao_lineChart].forEach(function (yao_chart) {
          if (yao_chart) yao_chart.resize();
        });
      });
    })
    .catch(function (yao_err) {
      console.error('[仪表盘] 统计加载失败', yao_err.message);
      document.getElementById('yao_admin_cards').innerHTML =
        '<div class="yao_admin_empty" style="grid-column:1/-1">统计数据加载失败：' + window.yao_escape(yao_err.message) + '</div>';
    });
})();
