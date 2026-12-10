// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 歌单详情脚本：URL 传参加载、歌曲播放、收藏、AI 乐评、评论发表、相关推荐

(function () {
  'use strict';

  var yao_id = parseInt(new URLSearchParams(location.search).get('id'), 10);
  var yao_panel = document.getElementById('yao_detailPanel');
  var yao_songs = [];

  function yao_favList() {
    try {
      return JSON.parse(localStorage.getItem('yao_fav_playlists') || '[]');
    } catch (yao_e) {
      return [];
    }
  }

  function yao_isFav(yao_pid) {
    return yao_favList().some(function (yao_f) { return Number(yao_f.id) === Number(yao_pid); });
  }

  function yao_renderComments(yao_comments) {
    if (!yao_comments.length) return '<div class="yao_empty">还没有评论，来抢沙发吧～</div>';
    return yao_comments.map(function (yao_c) {
      var yao_avatar = window.yao_isOwner(yao_c)
        ? '<img class="yao_comment_avatar_img" src="images/yao_avatar.jpg" alt="头像">'
        : '<span class="yao_comment_avatar" style="background:' + window.yao_escape(yao_c.avatarColor || '#c20c0c') + '">' + window.yao_escape(window.yao_avatarText(yao_c.nickname)) + '</span>';
      return '<div class="yao_comment_item">' +
        yao_avatar +
        '<div class="yao_comment_body">' +
          '<div class="yao_comment_meta"><strong>' + window.yao_escape(yao_c.nickname || '匿名用户') + '</strong>' + window.yao_escape(yao_c.createdAt) + '</div>' +
          '<div class="yao_comment_text">' + window.yao_escape(yao_c.content) + '</div>' +
          '<div class="yao_comment_like">👍 ' + (yao_c.likeCount || 0) + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function yao_render(yao_data) {
    var yao_p = yao_data.playlist;
    yao_songs = yao_data.songs || [];
    var yao_isFavNow = yao_isFav(yao_p.id);

    var yao_songRows = yao_songs.map(function (yao_s, yao_i) {
      return '<div class="yao_song_row" data-yao-index="' + yao_i + '">' +
        '<span class="yao_col_no">' + String(yao_i + 1).padStart(2, '0') + '</span>' +
        '<span class="yao_col_name"><a href="song.html?id=' + yao_s.id + '">' + window.yao_escape(yao_s.name) + '</a></span>' +
        '<span class="yao_col_singer">' + window.yao_escape(yao_s.singer) + '</span>' +
        '<span class="yao_col_album">' + window.yao_escape(yao_s.album || '-') + '</span>' +
        '<span class="yao_col_time">' + window.yao_formatDuration(yao_s.duration) + '</span>' +
      '</div>';
    }).join('');

    var yao_related = (yao_data.related || []).map(function (yao_r) {
      return '<a class="yao_pcard" href="detail.html?id=' + yao_r.id + '">' +
        '<div class="yao_pcard_cover" style="background:' + window.yao_escape(yao_r.cover) + '">' +
          '<div class="yao_pcard_cover_in"><em>♪ ' + window.yao_formatCount(yao_r.playCount) + '</em></div>' +
        '</div>' +
        '<p class="yao_pcard_title">' + window.yao_escape(yao_r.title) + '</p>' +
      '</a>';
    }).join('');

    yao_panel.innerHTML =
      '<div class="yao_crumb"><a href="index.html">首页</a> &gt; <a href="playlist.html">歌单广场</a> &gt; ' + window.yao_escape(yao_p.title) + '</div>' +
      '<div class="yao_detail_top">' +
        '<div class="yao_detail_cover" style="' + window.yao_coverStyle(yao_p.id, yao_p.cover) + '"></div>' +
        '<div class="yao_detail_info">' +
          '<span class="yao_detail_tag">' + window.yao_escape(yao_p.categoryName) + '</span>' +
          '<h1 class="yao_detail_title">' + window.yao_escape(yao_p.title) + '</h1>' +
          '<div class="yao_detail_meta">' +
            '创建者：' + window.yao_escape(yao_p.creatorName || '云村用户') + '<br>' +
            '播放量：<strong>' + window.yao_formatCount(yao_p.playCount) + '</strong> · 歌曲数：' + yao_songs.length + '<br>' +
            '标签：' + window.yao_escape(yao_p.tags || '暂无') + ' · 创建时间：' + window.yao_escape(yao_p.createdAt) +
          '</div>' +
          '<p class="yao_detail_desc">' + window.yao_escape(yao_p.description) + '</p>' +
          '<div class="yao_detail_actions">' +
            '<button class="yao_btn" id="yao_playAll" type="button">▶ 播放全部</button>' +
            '<button class="yao_btn yao_btn--ghost" id="yao_favBtn" type="button">' + (yao_isFavNow ? '♥ 已收藏' : '♡ 收藏歌单') + '</button>' +
            '<button class="yao_btn yao_btn--ghost" id="yao_aiReviewBtn" type="button">✨ AI 生成乐评</button>' +
            '<a class="yao_btn yao_btn--gray" href="playlist.html?categoryId=' + yao_p.categoryId + '">同类歌单</a>' +
          '</div>' +
          '<div class="yao_ai_summary" id="yao_reviewBox" style="display:none;margin-top:16px"></div>' +
        '</div>' +
      '</div>' +

      '<div class="yao_song_table">' +
        '<div class="yao_song_head"><span class="yao_col_no">#</span><span class="yao_col_name">音乐标题</span><span class="yao_col_singer">歌手</span><span class="yao_col_album">专辑</span><span class="yao_col_time">时长</span></div>' +
        (yao_songRows || '<div class="yao_empty">该歌单暂无歌曲</div>') +
      '</div>' +

      '<div class="yao_comment_box">' +
        '<div class="yao_comment_head">听友评论（' + (yao_data.comments || []).length + '）</div>' +
        '<div class="yao_comment_form">' +
          '<textarea class="yao_textarea" id="yao_commentInput" maxlength="200" placeholder="登录后发表你的评论…"></textarea>' +
          '<button class="yao_btn" id="yao_commentBtn" type="button" style="align-self:flex-end">发表评论</button>' +
        '</div>' +
        '<div id="yao_commentList">' + yao_renderComments(yao_data.comments || []) + '</div>' +
      '</div>' +

      (yao_related ? '<div style="margin-top:30px"><h2 class="yao_comment_head">相关推荐</h2><div class="yao_grid">' + yao_related + '</div></div>' : '');

    yao_bindActions(yao_p, yao_isFavNow);
  }

  function yao_bindActions(yao_p, yao_isFavNow) {
    // 播放全部
    document.getElementById('yao_playAll').addEventListener('click', function () {
      if (!yao_songs.length) {
        window.yao_toast('该歌单暂无歌曲', 'error');
        return;
      }
      window.yao_setQueue(yao_songs, 0);
      window.yao_toast('开始播放：' + yao_songs[0].name);
    });

    // 单曲点击播放
    var yao_rows = yao_panel.querySelectorAll('.yao_song_row');
    yao_rows.forEach(function (yao_row) {
      yao_row.addEventListener('click', function (yao_e) {
        if (yao_e.target.tagName === 'A') return;
        var yao_idx = parseInt(yao_row.getAttribute('data-yao-index'), 10);
        window.yao_setQueue(yao_songs, yao_idx);
        yao_rows.forEach(function (yao_r) { yao_r.classList.remove('is-playing'); });
        yao_row.classList.add('is-playing');
        window.yao_toast('正在播放：' + yao_songs[yao_idx].name);
      });
    });

    // 收藏
    var yao_favBtn = document.getElementById('yao_favBtn');
    yao_favBtn.addEventListener('click', function () {
      var yao_list = yao_favList();
      var yao_exists = yao_list.some(function (yao_f) { return Number(yao_f.id) === Number(yao_p.id); });
      if (yao_exists) {
        yao_list = yao_list.filter(function (yao_f) { return Number(yao_f.id) !== Number(yao_p.id); });
        yao_favBtn.textContent = '♡ 收藏歌单';
        window.yao_toast('已取消收藏');
      } else {
        yao_list.push({ id: yao_p.id, title: yao_p.title, cover: yao_p.cover, playCount: yao_p.playCount, categoryName: yao_p.categoryName });
        yao_favBtn.textContent = '♥ 已收藏';
        window.yao_toast('已收藏到我的音乐');
      }
      localStorage.setItem('yao_fav_playlists', JSON.stringify(yao_list));
    });

    // AI 乐评
    var yao_aiBtn = document.getElementById('yao_aiReviewBtn');
    var yao_reviewBox = document.getElementById('yao_reviewBox');
    yao_aiBtn.addEventListener('click', function () {
      yao_aiBtn.disabled = true;
      yao_reviewBox.style.display = 'block';
      yao_reviewBox.textContent = 'AI 正在聆听这张歌单，请稍候…';
      window.yao_api('/ai/review', { method: 'POST', body: { playlistId: yao_p.id } })
        .then(function (yao_data) {
          var yao_text = yao_data.review || '暂时没有生成乐评';
          yao_reviewBox.textContent = '';
          var yao_i = 0;
          var yao_timer = setInterval(function () {
            yao_reviewBox.textContent = yao_text.slice(0, yao_i);
            yao_i += 2;
            if (yao_i > yao_text.length) {
              yao_reviewBox.textContent = yao_text;
              clearInterval(yao_timer);
            }
          }, 24);
          console.log('[AI 乐评] 模式：' + yao_data.mode);
        })
        .catch(function (yao_err) {
          yao_reviewBox.textContent = 'AI 乐评生成失败：' + yao_err.message;
        })
        .finally(function () {
          yao_aiBtn.disabled = false;
        });
    });

    // 发表评论
    document.getElementById('yao_commentBtn').addEventListener('click', function () {
      var yao_text = (document.getElementById('yao_commentInput').value || '').trim();
      if (!yao_text) {
        window.yao_toast('请输入评论内容', 'error');
        return;
      }
      if (!window.yao_getToken()) {
        window.yao_toast('请先登录后再评论', 'error');
        setTimeout(function () {
          location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
        }, 700);
        return;
      }
      window.yao_api('/comment/add', { method: 'POST', body: { playlistId: yao_p.id, content: yao_text } })
        .then(function (yao_comment) {
          document.getElementById('yao_commentInput').value = '';
          var yao_html = yao_renderComments([yao_comment]);
          document.getElementById('yao_commentList').insertAdjacentHTML('afterbegin', yao_html);
          window.yao_toast('评论发表成功');
        })
        .catch(function (yao_err) {
          window.yao_toast(yao_err.message, 'error');
        });
    });
  }

  if (!yao_id) {
    yao_panel.innerHTML = '<div class="yao_empty">缺少歌单 id 参数，请从<a href="playlist.html">歌单广场</a>进入</div>';
  } else {
    window.yao_api('/playlist/detail?id=' + yao_id)
      .then(yao_render)
      .catch(function (yao_err) {
        console.error('[歌单详情] 加载失败', yao_err.message);
        yao_panel.innerHTML = '<div class="yao_empty">加载失败：' + window.yao_escape(yao_err.message) + '，请返回<a href="playlist.html">歌单广场</a></div>';
      });
  }
})();
