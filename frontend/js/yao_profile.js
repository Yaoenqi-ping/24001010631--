// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 个人中心脚本：用户信息、我的歌单、本地收藏、我的评论、资料修改

(function () {
  'use strict';

  var yao_panel = document.getElementById('yao_profilePanel');

  function yao_readLocal(yao_key) {
    try {
      return JSON.parse(localStorage.getItem(yao_key) || '[]');
    } catch (yao_e) {
      return [];
    }
  }

  function yao_playlistCards(yao_list) {
    if (!yao_list.length) return '<div class="yao_empty">这里还是空的，去<a href="playlist.html">歌单广场</a>逛逛吧</div>';
    return '<div class="yao_grid">' + yao_list.map(function (yao_p) {
      return '<a class="yao_pcard" href="detail.html?id=' + yao_p.id + '">' +
        '<div class="yao_pcard_cover" style="' + window.yao_coverStyle(yao_p.id, yao_p.cover) + '">' +
          '<div class="yao_pcard_cover_in"><em>♪ ' + window.yao_formatCount(yao_p.playCount) + '</em></div>' +
        '</div>' +
        '<p class="yao_pcard_title">' + window.yao_escape(yao_p.title) + '</p>' +
      '</a>';
    }).join('') + '</div>';
  }

  function yao_render(yao_data) {
    var yao_user = yao_data.user;
    var yao_favPlaylists = yao_readLocal('yao_fav_playlists');
    var yao_favSongs = yao_readLocal('yao_fav_songs');

    var yao_commentHtml = yao_data.comments.length
      ? yao_data.comments.map(function (yao_c) {
          return '<div class="yao_comment_item">' +
            (window.yao_isOwner(yao_user)
              ? '<img class="yao_comment_avatar_img" src="images/yao_avatar.jpg" alt="头像">'
              : '<span class="yao_comment_avatar" style="background:' + window.yao_escape(yao_user.avatarColor || '#c20c0c') + '">' + window.yao_escape(window.yao_avatarText(yao_user.nickname)) + '</span>') +
            '<div class="yao_comment_body">' +
              '<div class="yao_comment_meta">评论于《' + window.yao_escape(yao_c.playlistTitle) + '》 · ' + window.yao_escape(yao_c.createdAt) + '</div>' +
              '<div class="yao_comment_text">' + window.yao_escape(yao_c.content) + '</div>' +
            '</div>' +
          '</div>';
        }).join('')
      : '<div class="yao_empty">还没有发表过评论</div>';

    var yao_songHtml = yao_favSongs.length
      ? yao_favSongs.map(function (yao_s) {
          return '<div class="yao_song_result"><span class="yao_song_title">' + window.yao_escape(yao_s.name) + '</span><span class="yao_song_singer">' + window.yao_escape(yao_s.singer) + '</span></div>';
        }).join('')
      : '<div class="yao_empty">还没有收藏歌曲，在播放条点击 ♥ 即可收藏</div>';

    var yao_avatarHtml = window.yao_isOwner(yao_user)
      ? '<img class="yao_profile_avatar_img" src="images/yao_avatar.jpg" alt="总有-喵计的头像">'
      : '<span class="yao_profile_avatar" style="background:' + window.yao_escape(yao_user.avatarColor) + '">' + window.yao_escape(window.yao_avatarText(yao_user.nickname)) + '</span>';

    yao_panel.innerHTML =
      '<div class="yao_crumb"><a href="index.html">首页</a> &gt; 个人中心</div>' +
      '<div class="yao_profile_top">' +
        yao_avatarHtml +
        '<div>' +
          '<div class="yao_profile_name">' + window.yao_escape(yao_user.nickname) + (Number(yao_user.role) === 1 ? ' <span class="yao_detail_tag">管理员</span>' : '') + '</div>' +
          '<div class="yao_profile_sub">账号：' + window.yao_escape(yao_user.username) + ' · 邮箱：' + window.yao_escape(yao_user.email || '未填写') + '<br>注册时间：' + window.yao_escape(yao_user.createdAt) + '</div>' +
        '</div>' +
        '<div class="yao_profile_stat">' +
          '<div><strong>' + yao_data.stat.playlistCount + '</strong><span>我的歌单</span></div>' +
          '<div><strong>' + yao_favPlaylists.length + '</strong><span>收藏歌单</span></div>' +
          '<div><strong>' + yao_data.stat.commentCount + '</strong><span>我的评论</span></div>' +
        '</div>' +
      '</div>' +

      '<div class="yao_tabs" id="yao_profileTabs">' +
        '<span class="yao_tab_item is-active" data-yao-tab="playlist">我的歌单</span>' +
        '<span class="yao_tab_item" data-yao-tab="fav">收藏歌单</span>' +
        '<span class="yao_tab_item" data-yao-tab="song">收藏歌曲</span>' +
        '<span class="yao_tab_item" data-yao-tab="comment">我的评论</span>' +
        '<span class="yao_tab_item" data-yao-tab="setting">账号设置</span>' +
      '</div>' +

      '<div class="yao_tab_panel is-active" data-yao-panel="playlist">' + yao_playlistCards(yao_data.playlists) + '</div>' +
      '<div class="yao_tab_panel" data-yao-panel="fav">' + yao_playlistCards(yao_favPlaylists) + '</div>' +
      '<div class="yao_tab_panel" data-yao-panel="song">' + yao_songHtml + '</div>' +
      '<div class="yao_tab_panel" data-yao-panel="comment">' + yao_commentHtml + '</div>' +
      '<div class="yao_tab_panel" data-yao-panel="setting">' +
        '<div style="max-width:420px">' +
          '<div class="yao_form_row"><label>昵称</label><input class="yao_input" id="yao_setNick" value="' + window.yao_escape(yao_user.nickname) + '"></div>' +
          '<div class="yao_form_row"><label>邮箱</label><input class="yao_input" id="yao_setEmail" value="' + window.yao_escape(yao_user.email) + '"></div>' +
          '<div class="yao_form_tip" id="yao_setTip"></div>' +
          '<button class="yao_btn" id="yao_setSave" type="button">保存修改</button>' +
        '</div>' +
      '</div>';

    document.getElementById('yao_profileTabs').addEventListener('click', function (yao_e) {
      var yao_tab = yao_e.target.closest('.yao_tab_item');
      if (!yao_tab) return;
      var yao_name = yao_tab.getAttribute('data-yao-tab');
      document.querySelectorAll('.yao_tab_item').forEach(function (yao_t) { yao_t.classList.remove('is-active'); });
      yao_tab.classList.add('is-active');
      document.querySelectorAll('.yao_tab_panel').forEach(function (yao_p) { yao_p.classList.remove('is-active'); });
      var yao_target = document.querySelector('.yao_tab_panel[data-yao-panel="' + yao_name + '"]');
      if (yao_target) yao_target.classList.add('is-active');
    });

    document.getElementById('yao_setSave').addEventListener('click', function () {
      var yao_nick = (document.getElementById('yao_setNick').value || '').trim();
      var yao_email = (document.getElementById('yao_setEmail').value || '').trim();
      var yao_setTip = document.getElementById('yao_setTip');
      if (!yao_nick) {
        yao_setTip.className = 'yao_form_tip yao_form_err';
        yao_setTip.textContent = '昵称不能为空';
        return;
      }
      window.yao_api('/user/profile', { method: 'PUT', body: { nickname: yao_nick, email: yao_email } })
        .then(function (yao_newUser) {
          localStorage.setItem('yao_user', JSON.stringify(yao_newUser));
          yao_setTip.className = 'yao_form_tip yao_form_ok';
          yao_setTip.textContent = '保存成功，刷新后顶栏昵称同步更新';
          window.yao_toast('资料已更新');
        })
        .catch(function (yao_err) {
          yao_setTip.className = 'yao_form_tip yao_form_err';
          yao_setTip.textContent = yao_err.message;
        });
    });
  }

  if (!window.yao_getToken()) {
    yao_panel.innerHTML = '<div class="yao_empty">请先<a href="login.html?redirect=' + encodeURIComponent('profile.html') + '">登录</a>后查看个人中心</div>';
  } else {
    window.yao_api('/user/profile')
      .then(yao_render)
      .catch(function (yao_err) {
        console.error('[个人中心] 加载失败', yao_err.message);
        if (yao_err.message.indexOf('登录') > -1) {
          yao_panel.innerHTML = '<div class="yao_empty">登录已过期，请重新<a href="login.html?redirect=' + encodeURIComponent('profile.html') + '">登录</a></div>';
        } else {
          yao_panel.innerHTML = '<div class="yao_empty">加载失败：' + window.yao_escape(yao_err.message) + '</div>';
        }
      });
  }
})();
