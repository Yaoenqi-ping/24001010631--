// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 歌曲详情脚本：URL 传参 ?id=、歌词展示、相似歌曲、加入播放队列

(function () {
  'use strict';

  var yao_id = parseInt(new URLSearchParams(location.search).get('id'), 10);
  var yao_panel = document.getElementById('yao_songPanel');

  function yao_render(yao_data) {
    var yao_song = yao_data.song;
    var yao_lyric = yao_song.lyric || '纯音乐，请欣赏';
    var yao_lines = String(yao_lyric).split('\n').map(function (yao_line) {
      return '<p>' + window.yao_escape(yao_line) + '</p>';
    }).join('');

    var yao_similar = (yao_data.similar || []).map(function (yao_s) {
      return '<a class="yao_song_result" href="song.html?id=' + yao_s.id + '">' +
        '<span class="yao_song_title">' + window.yao_escape(yao_s.name) + '</span>' +
        '<span class="yao_song_singer">' + window.yao_escape(yao_s.singer) + '</span>' +
      '</a>';
    }).join('');

    yao_panel.innerHTML =
      '<div class="yao_crumb"><a href="index.html">首页</a> &gt; <a href="playlist.html">歌单广场</a> &gt; ' + window.yao_escape(yao_song.name) + '</div>' +
      '<div class="yao_detail_top">' +
        '<div class="yao_detail_cover" style="background:' + window.yao_escape(yao_song.playlistCover || 'linear-gradient(135deg,#d8b4b4,#7d3f3f)') + '"></div>' +
        '<div class="yao_detail_info">' +
          '<span class="yao_detail_tag">单曲</span>' +
          '<h1 class="yao_detail_title">' + window.yao_escape(yao_song.name) + '</h1>' +
          '<div class="yao_detail_meta">' +
            '歌手：' + window.yao_escape(yao_song.singer) + '<br>' +
            '专辑：' + window.yao_escape(yao_song.album || '未知专辑') + '<br>' +
            '时长：' + window.yao_formatDuration(yao_song.duration) + ' · 热度：<strong>' + window.yao_formatCount(yao_song.hot) + '</strong><br>' +
            '所属歌单：<a href="detail.html?id=' + yao_song.playlistId + '" style="color:#c20c0c">' + window.yao_escape(yao_song.playlistTitle) + '</a>' +
          '</div>' +
          '<div class="yao_detail_actions">' +
            '<button class="yao_btn" id="yao_songPlay" type="button">▶ 播放这首歌</button>' +
            '<a class="yao_btn yao_btn--ghost" href="detail.html?id=' + yao_song.playlistId + '">查看歌单</a>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="yao_comment_box">' +
        '<div class="yao_comment_head">歌词</div>' +
        '<div class="yao_lyric_box" id="yao_lyricBox">' + yao_lines + '</div>' +
      '</div>' +

      (yao_similar ? '<div class="yao_comment_box"><div class="yao_comment_head">相似歌曲</div>' + yao_similar + '</div>' : '');

    document.getElementById('yao_songPlay').addEventListener('click', function () {
      window.yao_setQueue([yao_song], 0);
      window.yao_toast('正在播放：' + yao_song.name);
    });
  }

  if (!yao_id) {
    yao_panel.innerHTML = '<div class="yao_empty">缺少歌曲 id 参数，请从<a href="playlist.html">歌单广场</a>进入</div>';
  } else {
    window.yao_api('/song/detail?id=' + yao_id)
      .then(yao_render)
      .catch(function (yao_err) {
        console.error('[歌曲详情] 加载失败', yao_err.message);
        yao_panel.innerHTML = '<div class="yao_empty">加载失败：' + window.yao_escape(yao_err.message) + '，请返回<a href="playlist.html">歌单广场</a></div>';
      });
  }
})();
