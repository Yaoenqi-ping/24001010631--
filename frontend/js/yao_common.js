// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 全站公共脚本：接口请求封装、登录状态、顶栏页脚注入、模拟播放器、Toast、返回顶部

(function () {
  'use strict';

  // 当前页面相对根目录的前缀（admin 目录下的页面传入 '../'）
  var yao_prefix = window.YAO_PREFIX || '';

  console.log('[公共脚本] 药恩祈 · 24001010631 · 页面前缀：' + (yao_prefix || './'));

  /* ==================== 接口请求封装 ==================== */
  window.yao_api = async function (yao_path, yao_options) {
    var yao_opts = yao_options || {};
    var yao_headers = Object.assign({ 'Content-Type': 'application/json' }, yao_opts.headers || {});
    var yao_token = window.yao_getToken();
    if (yao_token) yao_headers.Authorization = 'Bearer ' + yao_token;

    var yao_resp = await fetch('/api' + yao_path, {
      method: yao_opts.method || 'GET',
      headers: yao_headers,
      body: yao_opts.body ? JSON.stringify(yao_opts.body) : undefined
    });
    var yao_json = await yao_resp.json().catch(function () {
      return { code: -1, msg: '响应解析失败', data: null };
    });
    console.log('[API] ' + (yao_opts.method || 'GET') + ' /api' + yao_path, yao_json);

    if (!yao_resp.ok || yao_json.code !== 0) {
      var yao_err = new Error(yao_json.msg || ('请求失败（' + yao_resp.status + '）'));
      yao_err.code = yao_json.code;
      console.error('[API 错误]', yao_err.message);
      throw yao_err;
    }
    return yao_json.data;
  };

  /* ==================== 登录状态 ==================== */
  window.yao_getToken = function () {
    return localStorage.getItem('yao_token') || '';
  };

  window.yao_getUser = function () {
    try {
      return JSON.parse(localStorage.getItem('yao_user') || 'null');
    } catch (yao_e) {
      return null;
    }
  };

  window.yao_setAuth = function (yao_token, yao_user) {
    localStorage.setItem('yao_token', yao_token);
    localStorage.setItem('yao_user', JSON.stringify(yao_user));
  };

  window.yao_clearAuth = function () {
    localStorage.removeItem('yao_token');
    localStorage.removeItem('yao_user');
  };

  // 未登录跳转登录页（带 redirect 回跳）
  window.yao_needLogin = function (yao_adminOnly) {
    var yao_user = window.yao_getUser();
    if (!yao_user) {
      location.href = yao_prefix + 'login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
      return false;
    }
    if (yao_adminOnly && Number(yao_user.role) !== 1) {
      alert('该页面仅管理员可访问，请使用管理员账号登录');
      location.href = yao_prefix + 'login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
      return false;
    }
    return true;
  };

  /* ==================== 格式化工具 ==================== */
  window.yao_escape = function (yao_str) {
    return String(yao_str === undefined || yao_str === null ? '' : yao_str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  window.yao_formatCount = function (yao_num) {
    var yao_n = Number(yao_num) || 0;
    if (yao_n >= 100000000) return (yao_n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (yao_n >= 100000) return (yao_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(yao_n);
  };

  window.yao_formatDuration = function (yao_sec) {
    var yao_s = Math.max(0, parseInt(yao_sec, 10) || 0);
    var yao_m = Math.floor(yao_s / 60);
    var yao_r = yao_s % 60;
    return String(yao_m).padStart(2, '0') + ':' + String(yao_r).padStart(2, '0');
  };

  window.yao_avatarText = function (yao_name) {
    return (String(yao_name || '云').trim().charAt(0) || '云').toUpperCase();
  };

  // 是否为项目作者账号（展示本人头像）
  window.yao_isOwner = function (yao_user) {
    return !!yao_user && (yao_user.username === 'yao_enqi' || yao_user.nickname === '总有-喵计');
  };

  /* ==================== 本地封面图（从参考截图提取） ==================== */
  window.yao_coverImage = function (yao_id) {
    var yao_n = ((Number(yao_id) || 1) - 1) % 12;
    if (yao_n < 0) yao_n += 12;
    return 'images/covers/yao_cover_' + (yao_n + 1) + '.webp';
  };

  // 生成带渐变兜底的封面背景样式
  window.yao_coverStyle = function (yao_id, yao_gradient) {
    var yao_fallback = yao_gradient || 'linear-gradient(135deg,#d9b3b3,#8c3a3a)';
    return "background-image:url('" + window.yao_coverImage(yao_id) + "')," + yao_fallback + ';' +
      'background-size:cover,cover;background-position:center,center;background-repeat:no-repeat,no-repeat;';
  };

  /* ==================== Toast ==================== */
  window.yao_toast = function (yao_msg, yao_type) {
    var yao_box = document.getElementById('yao_toast');
    if (!yao_box) {
      yao_box = document.createElement('div');
      yao_box.id = 'yao_toast';
      yao_box.className = 'yao_toast';
      document.body.appendChild(yao_box);
    }
    yao_box.textContent = yao_msg;
    yao_box.className = 'yao_toast' + (yao_type === 'error' ? ' is-error' : '');
    void yao_box.offsetWidth;
    yao_box.classList.add('is-show');
    clearTimeout(yao_box._yaoTimer);
    yao_box._yaoTimer = setTimeout(function () {
      yao_box.classList.remove('is-show');
    }, 2400);
  };

  /* ==================== 顶栏注入 ==================== */
  function yao_headerHtml() {
    var yao_current = window.YAO_PAGE || '';
    var yao_links = [
      { key: 'index', href: 'index.html', text: '发现音乐' },
      { key: 'playlist', href: 'playlist.html', text: '歌单广场' },
      { key: 'search', href: 'search.html', text: '搜索' },
      { key: 'ai', href: 'ai.html', text: 'AI 推荐' },
      { key: 'profile', href: 'profile.html', text: '我的音乐' },
      { key: 'about', href: 'about.html', text: '关于' }
    ];
    var yao_nav = '';
    yao_links.forEach(function (yao_item) {
      yao_nav += '<a class="' + (yao_current === yao_item.key ? 'is-active' : '') + '" href="' + yao_prefix + yao_item.href + '">' + yao_item.text + '</a>';
    });

    var yao_user = window.yao_getUser();
    var yao_userHtml = '';
    if (yao_user) {
      var yao_avatarHtml = window.yao_isOwner(yao_user)
        ? '<img class="yao_hdr_avatar_img" src="' + yao_prefix + 'images/yao_avatar.jpg" alt="头像">'
        : '<span class="yao_hdr_avatar" style="background:' + window.yao_escape(yao_user.avatarColor || '#c20c0c') + '">' + window.yao_escape(window.yao_avatarText(yao_user.nickname || yao_user.username)) + '</span>';
      yao_userHtml =
        '<div class="yao_hdr_me" id="yao_hdr_me">' +
          yao_avatarHtml +
          '<span>' + window.yao_escape(yao_user.nickname || yao_user.username) + '</span>' +
          '<div class="yao_hdr_menu">' +
            '<a href="' + yao_prefix + 'message.html">我的消息</a>' +
            '<a href="' + yao_prefix + 'profile.html">个人中心</a>' +
            (Number(yao_user.role) === 1 ? '<a href="' + yao_prefix + 'admin/index.html">后台管理</a>' : '') +
            '<a href="javascript:void(0)" id="yao_hdr_logout">退出登录</a>' +
          '</div>' +
        '</div>';
    } else {
      yao_userHtml =
        '<a class="yao_hdr_login" href="' + yao_prefix + 'login.html">登录</a>' +
        '<span class="yao_hdr_sep">|</span>' +
        '<a class="yao_hdr_reg" href="' + yao_prefix + 'register.html">注册</a>';
    }

    return '' +
      '<header class="yao_hdr">' +
        '<div class="yao_hdr_in">' +
          '<a class="yao_hdr_logo" href="' + yao_prefix + 'index.html">' +
            '<img src="' + yao_prefix + 'images/yao_icon_music.svg" alt="云音乐">' +
            '<span>云音乐</span>' +
          '</a>' +
          '<nav class="yao_hdr_nav">' + yao_nav + '</nav>' +
          '<form class="yao_hdr_search" id="yao_hdr_search">' +
            '<img src="' + yao_prefix + 'images/yao_icon_search.svg" alt="搜索">' +
            '<input id="yao_hdr_kw" type="text" placeholder="搜索歌单 / 歌曲" autocomplete="off">' +
            '<button type="submit">搜索</button>' +
          '</form>' +
          '<div class="yao_hdr_user">' + yao_userHtml + '</div>' +
        '</div>' +
      '</header>';
  }

  function yao_footerHtml() {
    var yao_pages = [
      ['index.html', '发现音乐'], ['playlist.html', '歌单广场'], ['search.html', '搜索结果'],
      ['ai.html', 'AI 音乐推荐官'], ['profile.html', '个人中心'], ['about.html', '关于项目'],
      ['login.html', '登录'], ['register.html', '注册'], ['database.html', '数据库测试'],
      ['pages.html', '页面导航'], ['admin/index.html', '后台管理']
    ];
    var yao_nav = yao_pages.map(function (yao_p) {
      return '<a href="' + yao_prefix + yao_p[0] + '">' + yao_p[1] + '</a>';
    }).join('');
    return '' +
      '<footer class="yao_ftr">' +
        '<div class="yao_ftr_in">' +
          '<div class="yao_ftr_nav">' + yao_nav + '</div>' +
          '<p class="yao_ftr_copy">药恩祈 · 24001010631<br>网易云音乐页面的制作与模仿（课程作业）</p>' +
        '</div>' +
      '</footer>';
  }

  function yao_bindHeader() {
    var yao_form = document.getElementById('yao_hdr_search');
    if (yao_form) {
      yao_form.addEventListener('submit', function (yao_e) {
        yao_e.preventDefault();
        var yao_kw = (document.getElementById('yao_hdr_kw').value || '').trim();
        if (!yao_kw) {
          window.yao_toast('请输入搜索关键词', 'error');
          return;
        }
        location.href = yao_prefix + 'search.html?kw=' + encodeURIComponent(yao_kw);
      });
    }
    var yao_me = document.getElementById('yao_hdr_me');
    if (yao_me) {
      yao_me.addEventListener('click', function (yao_e) {
        if (yao_e.target.id === 'yao_hdr_logout') {
          window.yao_clearAuth();
          window.yao_toast('已退出登录');
          setTimeout(function () {
            location.href = yao_prefix + 'index.html';
          }, 400);
          return;
        }
        yao_me.classList.toggle('is-open');
      });
      document.addEventListener('click', function (yao_e) {
        if (!yao_me.contains(yao_e.target)) yao_me.classList.remove('is-open');
      });
    }
  }

  window.yao_mountHeader = function () {
    var yao_slot = document.getElementById('yao_hdr');
    if (yao_slot) {
      yao_slot.innerHTML = yao_headerHtml();
      yao_bindHeader();
    }
    var yao_fSlot = document.getElementById('yao_ftr');
    if (yao_fSlot) yao_fSlot.innerHTML = yao_footerHtml();
  };

  /* ==================== 模拟播放器 ==================== */
  var yao_playerKey = 'yao_player_state';
  var yao_player = { list: [], index: 0, playing: false, progress: 0 };
  var yao_playerTimer = null;

  function yao_loadPlayer() {
    try {
      var yao_saved = JSON.parse(localStorage.getItem(yao_playerKey) || 'null');
      if (yao_saved && Array.isArray(yao_saved.list)) {
        yao_player.list = yao_saved.list;
        yao_player.index = Math.min(yao_saved.index || 0, yao_player.list.length - 1);
        if (yao_player.index < 0) yao_player.index = 0;
        yao_player.progress = yao_saved.progress || 0;
      }
    } catch (yao_e) {
      console.error('[播放器] 读取本地状态失败', yao_e);
    }
  }

  function yao_savePlayer() {
    localStorage.setItem(yao_playerKey, JSON.stringify({
      list: yao_player.list.slice(0, 30),
      index: yao_player.index,
      progress: yao_player.progress
    }));
  }

  function yao_currentSong() {
    return yao_player.list[yao_player.index] || null;
  }

  function yao_playerHtml() {
    return '' +
      '<div class="yao_player" id="yao_player">' +
        '<div class="yao_player_in">' +
          '<div class="yao_player_cover"></div>' +
          '<div class="yao_player_btns">' +
            '<button class="yao_player_btn" id="yao_prev" type="button" title="上一首">‹</button>' +
            '<button class="yao_player_btn yao_player_btn--main" id="yao_play" type="button" title="播放/暂停">▶</button>' +
            '<button class="yao_player_btn" id="yao_next" type="button" title="下一首">›</button>' +
          '</div>' +
          '<div class="yao_player_info">' +
            '<div class="yao_player_name" id="yao_player_name">暂无播放</div>' +
            '<div class="yao_player_singer" id="yao_player_singer">点击歌单中的歌曲开始播放</div>' +
          '</div>' +
          '<div class="yao_player_bar">' +
            '<span id="yao_cur_time">00:00</span>' +
            '<div class="yao_player_track" id="yao_player_track"><div class="yao_player_progress" id="yao_player_progress"></div></div>' +
            '<span id="yao_total_time">04:00</span>' +
          '</div>' +
          '<img class="yao_player_heart" src="' + yao_prefix + 'images/yao_icon_heart.svg" alt="收藏" title="收藏当前歌曲">' +
        '</div>' +
      '</div>';
  }

  function yao_durationOf(yao_song) {
    return (yao_song && Number(yao_song.duration)) || 240;
  }

  function yao_renderPlayer() {
    var yao_song = yao_currentSong();
    var yao_nameEl = document.getElementById('yao_player_name');
    var yao_singerEl = document.getElementById('yao_player_singer');
    var yao_playEl = document.getElementById('yao_play');
    var yao_barEl = document.getElementById('yao_player_progress');
    var yao_curEl = document.getElementById('yao_cur_time');
    var yao_totalEl = document.getElementById('yao_total_time');
    var yao_box = document.getElementById('yao_player');
    if (!yao_nameEl) return;

    if (yao_song) {
      yao_nameEl.textContent = yao_song.name || '未知歌曲';
      yao_singerEl.textContent = (yao_song.singer || '未知歌手') + (yao_song.album ? ' · ' + yao_song.album : '');
    } else {
      yao_nameEl.textContent = '暂无播放';
      yao_singerEl.textContent = '点击歌单中的歌曲开始播放';
    }
    if (yao_playEl) yao_playEl.textContent = yao_player.playing ? '❚❚' : '▶';
    if (yao_box) yao_box.classList.toggle('is-playing', !!yao_player.playing);

    var yao_total = yao_durationOf(yao_song);
    if (yao_player.progress > yao_total) yao_player.progress = yao_total;
    if (yao_barEl) yao_barEl.style.width = ((yao_player.progress / yao_total) * 100) + '%';
    if (yao_curEl) yao_curEl.textContent = window.yao_formatDuration(yao_player.progress);
    if (yao_totalEl) yao_totalEl.textContent = window.yao_formatDuration(yao_total);
  }

  function yao_tickPlayer() {
    clearInterval(yao_playerTimer);
    yao_playerTimer = setInterval(function () {
      if (!yao_player.playing) return;
      var yao_song = yao_currentSong();
      if (!yao_song) return;
      yao_player.progress += 1;
      if (yao_player.progress >= yao_durationOf(yao_song)) {
        yao_player.progress = 0;
        yao_player.index = (yao_player.index + 1) % yao_player.list.length;
      }
      yao_savePlayer();
      yao_renderPlayer();
    }, 1000);
  }

  function yao_bindPlayer() {
    var yao_playBtn = document.getElementById('yao_play');
    if (!yao_playBtn) return;
    yao_playBtn.addEventListener('click', function () {
      if (!yao_player.list.length) {
        window.yao_toast('请先在歌单中点击一首歌曲', 'error');
        return;
      }
      yao_player.playing = !yao_player.playing;
      yao_renderPlayer();
    });
    document.getElementById('yao_prev').addEventListener('click', function () {
      if (!yao_player.list.length) return;
      yao_player.index = (yao_player.index - 1 + yao_player.list.length) % yao_player.list.length;
      yao_player.progress = 0;
      yao_player.playing = true;
      yao_savePlayer();
      yao_renderPlayer();
    });
    document.getElementById('yao_next').addEventListener('click', function () {
      if (!yao_player.list.length) return;
      yao_player.index = (yao_player.index + 1) % yao_player.list.length;
      yao_player.progress = 0;
      yao_player.playing = true;
      yao_savePlayer();
      yao_renderPlayer();
    });
    var yao_track = document.getElementById('yao_player_track');
    yao_track.addEventListener('click', function (yao_e) {
      var yao_song = yao_currentSong();
      if (!yao_song) return;
      var yao_rect = yao_track.getBoundingClientRect();
      var yao_ratio = Math.min(1, Math.max(0, (yao_e.clientX - yao_rect.left) / yao_rect.width));
      yao_player.progress = Math.floor(yao_ratio * yao_durationOf(yao_song));
      yao_savePlayer();
      yao_renderPlayer();
    });
    var yao_heart = document.querySelector('.yao_player_heart');
    if (yao_heart) {
      yao_heart.addEventListener('click', function () {
        var yao_song = yao_currentSong();
        if (!yao_song) {
          window.yao_toast('当前没有正在播放的歌曲', 'error');
          return;
        }
        var yao_favs = [];
        try {
          yao_favs = JSON.parse(localStorage.getItem('yao_fav_songs') || '[]');
        } catch (yao_e) {
          yao_favs = [];
        }
        var yao_exists = yao_favs.some(function (yao_f) { return yao_f.name === yao_song.name; });
        if (yao_exists) {
          window.yao_toast('这首歌已经在收藏里了');
          return;
        }
        yao_favs.push({ id: yao_song.id, name: yao_song.name, singer: yao_song.singer });
        localStorage.setItem('yao_fav_songs', JSON.stringify(yao_favs));
        window.yao_toast('已收藏：' + yao_song.name);
      });
    }
  }

  // 供页面调用：设置播放队列
  window.yao_setQueue = function (yao_list, yao_startIndex) {
    yao_player.list = (yao_list || []).map(function (yao_s) {
      return {
        id: yao_s.id,
        name: yao_s.name || yao_s.yao_name,
        singer: yao_s.singer || yao_s.yao_singer,
        album: yao_s.album || yao_s.yao_album,
        duration: yao_s.duration || yao_s.yao_duration
      };
    });
    yao_player.index = yao_startIndex || 0;
    yao_player.progress = 0;
    yao_player.playing = true;
    yao_savePlayer();
    yao_renderPlayer();
  };

  // 供页面调用：播放指定歌曲
  window.yao_playSong = function (yao_index) {
    if (!yao_player.list.length) return;
    yao_player.index = Math.min(Math.max(0, yao_index), yao_player.list.length - 1);
    yao_player.progress = 0;
    yao_player.playing = true;
    yao_savePlayer();
    yao_renderPlayer();
  };

  window.yao_mountPlayer = function () {
    if (document.getElementById('yao_player')) return;
    var yao_div = document.createElement('div');
    yao_div.innerHTML = yao_playerHtml();
    document.body.appendChild(yao_div.firstElementChild);
    yao_loadPlayer();
    yao_bindPlayer();
    yao_renderPlayer();
    yao_tickPlayer();
  };

  /* ==================== 返回顶部 ==================== */
  function yao_mountBackTop() {
    // 首页已有自己的返回顶部按钮，避免重复
    if (document.getElementById('yao_ne_topBtn')) return;
    var yao_btn = document.createElement('button');
    yao_btn.className = 'yao_back_top';
    yao_btn.type = 'button';
    yao_btn.innerHTML = '↑<br>TOP';
    document.body.appendChild(yao_btn);
    window.addEventListener('scroll', function () {
      yao_btn.classList.toggle('is-show', window.scrollY > 320);
    });
    yao_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==================== 初始化 ==================== */
  function yao_init() {
    window.yao_mountHeader();
    yao_mountBackTop();
    console.log('[公共脚本] 顶栏、页脚初始化完成');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yao_init);
  } else {
    yao_init();
  }
})();
