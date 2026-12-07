// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 歌单广场脚本：分类筛选、分页取数、URL 参数同步

(function () {
  'use strict';

  var yao_state = {
    categoryId: parseInt(new URLSearchParams(location.search).get('categoryId'), 10) || 0,
    page: parseInt(new URLSearchParams(location.search).get('page'), 10) || 1,
    size: 8
  };

  var yao_grid = document.getElementById('yao_plGrid');
  var yao_pager = document.getElementById('yao_plPager');
  var yao_filter = document.getElementById('yao_plFilter');
  var yao_count = document.getElementById('yao_plCount');
  var yao_total = document.getElementById('yao_plTotal');

  function yao_syncUrl() {
    var yao_url = 'playlist.html?page=' + yao_state.page + (yao_state.categoryId ? '&categoryId=' + yao_state.categoryId : '');
    history.replaceState(null, '', yao_url);
  }

  function yao_renderCategories(yao_list) {
    yao_list.forEach(function (yao_cat) {
      var yao_btn = document.createElement('button');
      yao_btn.type = 'button';
      yao_btn.className = 'yao_filter_btn' + (yao_state.categoryId === yao_cat.id ? ' is-active' : '');
      yao_btn.setAttribute('data-yao-cat', yao_cat.id);
      yao_btn.textContent = yao_cat.name;
      yao_filter.appendChild(yao_btn);
    });
  }

  function yao_renderCards(yao_list) {
    if (!yao_list.length) {
      yao_grid.innerHTML = '<div class="yao_empty" style="grid-column:1/-1">该分类下暂无歌单</div>';
      return;
    }
    yao_grid.innerHTML = yao_list.map(function (yao_item) {
      return '<a class="yao_pcard" href="detail.html?id=' + yao_item.id + '">' +
        '<div class="yao_pcard_cover" style="' + window.yao_coverStyle(yao_item.id, yao_item.cover) + '">' +
          '<div class="yao_pcard_cover_in"><em>♪ ' + window.yao_formatCount(yao_item.playCount) + '</em></div>' +
          '<span class="yao_pcard_tag">' + window.yao_escape(yao_item.categoryName) + '</span>' +
          '<span class="yao_pcard_play"><img src="images/yao_icon_play.svg" alt="播放"></span>' +
        '</div>' +
        '<p class="yao_pcard_title">' + window.yao_escape(yao_item.title) + '</p>' +
        '<p class="yao_pcard_sub">by ' + window.yao_escape(yao_item.creatorName || '云村用户') + ' · ' + window.yao_escape(yao_item.tags || '') + '</p>' +
      '</a>';
    }).join('');
  }

  function yao_renderPager(yao_data) {
    yao_pager.innerHTML = '';
    if (yao_data.totalPages <= 1) return;

    function yao_addBtn(yao_text, yao_page, yao_disabled, yao_active) {
      var yao_btn = document.createElement('button');
      yao_btn.type = 'button';
      yao_btn.textContent = yao_text;
      if (yao_disabled) yao_btn.disabled = true;
      if (yao_active) yao_btn.classList.add('is-active');
      yao_btn.addEventListener('click', function () {
        if (yao_disabled || yao_active) return;
        yao_state.page = yao_page;
        yao_loadList();
      });
      yao_pager.appendChild(yao_btn);
    }

    yao_addBtn('上一页', yao_data.page - 1, yao_data.page <= 1, false);
    for (var yao_i = 1; yao_i <= yao_data.totalPages; yao_i++) {
      yao_addBtn(String(yao_i), yao_i, false, yao_i === yao_data.page);
    }
    yao_addBtn('下一页', yao_data.page + 1, yao_data.page >= yao_data.totalPages, false);
  }

  function yao_loadList() {
    yao_grid.innerHTML = '<div class="yao_empty" style="grid-column:1/-1">歌单加载中…</div>';
    var yao_query = '?page=' + yao_state.page + '&size=' + yao_state.size +
      (yao_state.categoryId ? '&categoryId=' + yao_state.categoryId : '');
    window.yao_api('/playlist/list' + yao_query)
      .then(function (yao_data) {
        yao_renderCards(yao_data.list);
        yao_renderPager(yao_data);
        yao_total.textContent = yao_data.total;
        yao_count.textContent = '第 ' + yao_data.page + ' / ' + (yao_data.totalPages || 1) + ' 页';
        yao_syncUrl();
      })
      .catch(function (yao_err) {
        console.error('[歌单广场] 加载失败', yao_err.message);
        yao_grid.innerHTML = '<div class="yao_empty" style="grid-column:1/-1">加载失败：' + window.yao_escape(yao_err.message) + '</div>';
      });
  }

  yao_filter.addEventListener('click', function (yao_e) {
    var yao_btn = yao_e.target.closest('.yao_filter_btn');
    if (!yao_btn) return;
    var yao_btns = yao_filter.querySelectorAll('.yao_filter_btn');
    for (var yao_i = 0; yao_i < yao_btns.length; yao_i++) {
      yao_btns[yao_i].classList.remove('is-active');
    }
    yao_btn.classList.add('is-active');
    yao_state.categoryId = parseInt(yao_btn.getAttribute('data-yao-cat'), 10) || 0;
    yao_state.page = 1;
    yao_loadList();
  });

  window.yao_api('/category/list')
    .then(function (yao_data) {
      yao_renderCategories(yao_data);
      var yao_btns = yao_filter.querySelectorAll('.yao_filter_btn');
      for (var yao_i = 0; yao_i < yao_btns.length; yao_i++) {
        yao_btns[yao_i].classList.toggle('is-active', parseInt(yao_btns[yao_i].getAttribute('data-yao-cat'), 10) === yao_state.categoryId);
      }
      yao_loadList();
    })
    .catch(function (yao_err) {
      console.error('[歌单广场] 分类加载失败', yao_err.message);
      yao_loadList();
    });
})();
