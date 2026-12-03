// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台公共脚本：管理员登录校验、侧边栏与顶栏注入、分页组件

(function () {
  'use strict';

  // 未登录或非管理员一律跳转登录页
  function yao_adminCheck() {
    var yao_user = window.yao_getUser();
    if (!yao_user) {
      location.href = '../login.html?redirect=' + encodeURIComponent('admin/' + (window.YAO_ADMIN_PAGE || 'index.html'));
      return null;
    }
    if (Number(yao_user.role) !== 1) {
      alert('后台管理仅限管理员访问，请使用 admin / admin123 登录');
      location.href = '../login.html?redirect=' + encodeURIComponent('admin/' + (window.YAO_ADMIN_PAGE || 'index.html'));
      return null;
    }
    return yao_user;
  }

  var yao_menu = [
    { key: 'index.html', href: 'index.html', text: '数据仪表盘', icon: '▤' },
    { key: 'playlist.html', href: 'playlist.html', text: '歌单管理', icon: '♪' },
    { key: 'song.html', href: 'song.html', text: '歌曲管理', icon: '♫' },
    { key: 'user.html', href: 'user.html', text: '用户管理', icon: '☺' }
  ];

  function yao_mountAdminSide(yao_user) {
    var yao_side = document.getElementById('yao_admin_side');
    if (!yao_side) return;
    var yao_links = yao_menu.map(function (yao_item) {
      return '<a class="' + (window.YAO_ADMIN_PAGE === yao_item.key ? 'is-active' : '') + '" href="' + yao_item.href + '">' +
        '<span>' + yao_item.icon + '</span>' + yao_item.text + '</a>';
    }).join('');
    yao_side.innerHTML =
      '<div class="yao_admin_logo"><img src="../images/yao_icon_music.svg" alt="logo"><span>云音乐后台</span></div>' +
      '<nav class="yao_admin_menu">' + yao_links + '</nav>' +
      '<div class="yao_admin_side_ftr">' +
        '<div>' + window.yao_escape(yao_user.nickname || yao_user.username) + '（管理员）</div>' +
        '<a href="javascript:void(0)" id="yao_admin_logout">退出登录</a> · <a href="../index.html">返回前台</a>' +
      '</div>';
    document.getElementById('yao_admin_logout').addEventListener('click', function () {
      window.yao_clearAuth();
      location.href = '../login.html';
    });
  }

  function yao_mountAdminTop(yao_user) {
    var yao_top = document.getElementById('yao_admin_topbar');
    if (!yao_top) return;
    yao_top.innerHTML =
      '<h1 class="yao_admin_title">' + window.yao_escape(window.YAO_ADMIN_TITLE || '后台管理') + '</h1>' +
      '<div class="yao_admin_user">' +
        '<span class="yao_admin_avatar">' + window.yao_escape(window.yao_avatarText(yao_user.nickname)) + '</span>' +
        '<span>' + window.yao_escape(yao_user.nickname || yao_user.username) + '，欢迎回来</span>' +
      '</div>';
  }

  // 通用分页渲染
  window.yao_adminPager = function (yao_box, yao_data, yao_onGo) {
    yao_box.innerHTML = '';
    if (!yao_data || yao_data.totalPages <= 1) return;
    function yao_btn(yao_text, yao_page, yao_disabled, yao_active) {
      var yao_b = document.createElement('button');
      yao_b.type = 'button';
      yao_b.textContent = yao_text;
      if (yao_disabled) yao_b.disabled = true;
      if (yao_active) yao_b.classList.add('is-active');
      yao_b.addEventListener('click', function () {
        if (!yao_disabled && !yao_active) yao_onGo(yao_page);
      });
      yao_box.appendChild(yao_b);
    }
    yao_btn('上一页', yao_data.page - 1, yao_data.page <= 1, false);
    for (var yao_i = 1; yao_i <= yao_data.totalPages; yao_i++) {
      yao_btn(String(yao_i), yao_i, false, yao_i === yao_data.page);
    }
    yao_btn('下一页', yao_data.page + 1, yao_data.page >= yao_data.totalPages, false);
  };

  // 弹窗打开 / 关闭
  window.yao_adminOpenModal = function () {
    document.getElementById('yao_admin_modal').classList.add('is-show');
  };
  window.yao_adminCloseModal = function () {
    document.getElementById('yao_admin_modal').classList.remove('is-show');
  };

  var yao_user = yao_adminCheck();
  if (yao_user) {
    yao_mountAdminSide(yao_user);
    yao_mountAdminTop(yao_user);
    console.log('[后台] 管理员校验通过：' + yao_user.username);
  }
})();
