// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 搜索页脚本：关键词搜索、类型切换、localStorage 搜索历史

(function () {
  'use strict';

  var yao_kw = (new URLSearchParams(location.search).get('kw') || '').trim();
  var yao_type = 'all';
  var yao_input = document.getElementById('yao_searchKw');
  var yao_result = document.getElementById('yao_searchResult');
  var yao_historyBox = document.getElementById('yao_searchHistory');

  function yao_loadHistory() {
    try {
      return JSON.parse(localStorage.getItem('yao_search_history') || '[]');
    } catch (yao_e) {
      return [];
    }
  }

  function yao_renderHistory() {
    var yao_list = yao_loadHistory();
    if (!yao_list.length) {
      yao_historyBox.innerHTML = '';
      return;
    }
    yao_historyBox.innerHTML = '搜索历史：' + yao_list.map(function (yao_h) {
      return '<span data-yao-kw="' + window.yao_escape(yao_h) + '">' + window.yao_escape(yao_h) + '</span>';
    }).join('');
  }

  function yao_saveHistory(yao_keyword) {
    var yao_list = yao_loadHistory().filter(function (yao_h) { return yao_h !== yao_keyword; });
    yao_list.unshift(yao_keyword);
    localStorage.setItem('yao_search_history', JSON.stringify(yao_list.slice(0, 8)));
    yao_renderHistory();
  }

  function yao_render(yao_data) {
    var yao_html = '';
    if (yao_type !== 'song' && yao_data.playlists.length) {
      yao_html += '<h3 style="font-size:15px;margin:6px 0 14px;color:#333">相关歌单（' + yao_data.playlists.length + '）</h3>' +
        '<div class="yao_grid">' + yao_data.playlists.map(function (yao_p) {
          return '<a class="yao_pcard" href="detail.html?id=' + yao_p.id + '">' +
            '<div class="yao_pcard_cover" style="' + window.yao_coverStyle(yao_p.id, yao_p.cover) + '">' +
              '<div class="yao_pcard_cover_in"><em>♪ ' + window.yao_formatCount(yao_p.playCount) + '</em></div>' +
            '</div>' +
            '<p class="yao_pcard_title">' + window.yao_escape(yao_p.title) + '</p>' +
            '<p class="yao_pcard_sub">by ' + window.yao_escape(yao_p.creatorName || '云村用户') + '</p>' +
          '</a>';
        }).join('') + '</div>';
    }
    if (yao_type !== 'playlist' && yao_data.songs.length) {
      yao_html += '<h3 style="font-size:15px;margin:22px 0 10px;color:#333">相关歌曲（' + yao_data.songs.length + '）</h3>' +
        yao_data.songs.map(function (yao_s) {
          return '<div class="yao_song_result">' +
            '<a class="yao_song_title" href="song.html?id=' + yao_s.id + '">' + window.yao_escape(yao_s.name) + '</a>' +
            '<span class="yao_song_singer">' + window.yao_escape(yao_s.singer) + '</span>' +
            '<span class="yao_song_album">' + window.yao_escape(yao_s.album || '-') + ' · 来自《' + window.yao_escape(yao_s.playlistTitle) + '》</span>' +
            '<a class="yao_song_album" href="detail.html?id=' + yao_s.playlistId + '" style="text-align:right;color:#c20c0c">查看歌单 ›</a>' +
          '</div>';
        }).join('');
    }
    if (!yao_html) {
      yao_html = '<div class="yao_empty">没有找到与「' + window.yao_escape(yao_kw) + '」相关的内容，换个关键词试试</div>';
    } else {
      yao_html = '<div class="yao_toolbar"><span>关键词：' + window.yao_escape(yao_kw) + '</span><span>共 ' +
        (yao_data.playlists.length + yao_data.songs.length) + ' 条结果</span></div>' + yao_html;
    }
    yao_result.innerHTML = yao_html;
  }

  function yao_doSearch() {
    if (!yao_kw) {
      yao_result.innerHTML = '<div class="yao_empty">输入关键词，开始搜索云村曲库</div>';
      return;
    }
    yao_input.value = yao_kw;
    yao_saveHistory(yao_kw);
    var yao_url = 'search.html?kw=' + encodeURIComponent(yao_kw) + (yao_type !== 'all' ? '&type=' + yao_type : '');
    history.replaceState(null, '', yao_url);
    yao_result.innerHTML = '<div class="yao_empty">搜索中…</div>';
    window.yao_api('/search?kw=' + encodeURIComponent(yao_kw) + '&type=' + yao_type)
      .then(yao_render)
      .catch(function (yao_err) {
        console.error('[搜索] 失败', yao_err.message);
        yao_result.innerHTML = '<div class="yao_empty">搜索失败：' + window.yao_escape(yao_err.message) + '</div>';
      });
  }

  document.getElementById('yao_searchForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    yao_kw = (yao_input.value || '').trim();
    yao_doSearch();
  });

  document.getElementById('yao_searchTabs').addEventListener('click', function (yao_e) {
    var yao_tab = yao_e.target.closest('.yao_search_tab');
    if (!yao_tab) return;
    var yao_tabs = document.querySelectorAll('.yao_search_tab');
    for (var yao_i = 0; yao_i < yao_tabs.length; yao_i++) {
      yao_tabs[yao_i].classList.remove('is-active');
    }
    yao_tab.classList.add('is-active');
    yao_type = yao_tab.getAttribute('data-yao-type');
    yao_doSearch();
  });

  yao_historyBox.addEventListener('click', function (yao_e) {
    var yao_chip = yao_e.target.closest('span[data-yao-kw]');
    if (!yao_chip) return;
    yao_kw = yao_chip.getAttribute('data-yao-kw');
    yao_doSearch();
  });

  yao_renderHistory();
  if (yao_kw) yao_doSearch();
})();
