// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
// 我的消息脚本：登录校验、分类加载、未读统计、标记已读、全部已读、加载更多

(function () {
  'use strict';

  var yao_listEl = document.getElementById('yao_msgList');
  var yao_tabsEl = document.getElementById('yao_msgTabs');
  var yao_moreEl = document.getElementById('yao_msgMore');
  var yao_readAllEl = document.getElementById('yao_msgReadAll');

  var yao_state = { type: 'all', page: 1, size: 10, total: 0, loading: false };

  var yao_icons = {
    comment: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-4 3z"/></svg>',
    like: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/></svg>',
    follow: '<svg viewBox="0 0 24 24"><circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 20c0-3.2 2.7-5.4 6-5.4s6 2.2 6 5.4"/><path d="M18 7v6M15 10h6"/></svg>',
    system: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10.5 19a1.8 1.8 0 0 0 3 0"/></svg>'
  };

  function yao_fmtTime(yao_str) {
    return (yao_str || '').slice(5, 16);
  }

  function yao_itemHtml(yao_m) {
    var yao_t = yao_icons[yao_m.type] ? yao_m.type : 'system';
    var yao_unread = Number(yao_m.isRead) ? '' : ' is-unread';
    return '<div class="yao_msg_item' + yao_unread + '" data-yao-id="' + yao_m.id + '" data-yao-link="' + window.yao_escape(yao_m.link || '') + '">' +
      '<span class="yao_msg_icon yao_msg_icon--' + yao_t + '">' + yao_icons[yao_t] + '</span>' +
      '<div class="yao_msg_main">' +
        '<div class="yao_msg_top">' +
          '<span class="yao_msg_title">' + window.yao_escape(yao_m.title) + '</span>' +
          '<span class="yao_msg_time">' + window.yao_escape(yao_fmtTime(yao_m.createdAt)) + '</span>' +
        '</div>' +
        '<p class="yao_msg_text">' + window.yao_escape(yao_m.content) + '</p>' +
      '</div>' +
      '<span class="yao_msg_dot"></span>' +
    '</div>';
  }

  function yao_setCount(yao_id, yao_num) {
    var yao_el = document.getElementById(yao_id);
    if (!yao_el) return;
    var yao_n = Number(yao_num) || 0;
    yao_el.textContent = yao_n;
    yao_el.className = 'yao_msg_cnt' + (yao_n > 0 ? ' is-on' : '');
  }

  function yao_setCounts(yao_data) {
    var yao_map = yao_data.unreadMap || {};
    yao_setCount('yao_msgCntAll', yao_data.unread);
    yao_setCount('yao_msgCntComment', yao_map.comment);
    yao_setCount('yao_msgCntLike', yao_map.like);
    yao_setCount('yao_msgCntFollow', yao_map.follow);
    yao_setCount('yao_msgCntSystem', yao_map.system);
  }

  async function yao_load(yao_reset) {
    if (yao_state.loading) return;
    yao_state.loading = true;
    if (yao_reset) yao_state.page = 1;
    try {
      var yao_data = await window.yao_api('/message/list?type=' + yao_state.type + '&page=' + yao_state.page + '&size=' + yao_state.size);
      yao_data = yao_data || {};
      yao_state.total = Number(yao_data.total) || 0;
      yao_setCounts(yao_data);

      var yao_html = (yao_data.list || []).map(yao_itemHtml).join('');
      if (yao_reset) {
        yao_listEl.innerHTML = yao_html || '<div class="yao_empty">暂无消息</div>';
      } else {
        yao_listEl.insertAdjacentHTML('beforeend', yao_html);
      }

      var yao_shown = yao_listEl.querySelectorAll('.yao_msg_item').length;
      yao_moreEl.hidden = yao_shown >= yao_state.total;
    } catch (yao_err) {
      console.error('[消息列表]', yao_err);
      yao_listEl.innerHTML = '<div class="yao_empty">' + window.yao_escape(yao_err.message || '网络异常，请稍后重试') + '</div>';
    } finally {
      yao_state.loading = false;
    }
  }

  // 点击消息：未读则先标记已读，有跳转地址则跳转
  yao_listEl.addEventListener('click', async function (yao_ev) {
    var yao_item = yao_ev.target.closest('.yao_msg_item');
    if (!yao_item) return;

    var yao_id = yao_item.getAttribute('data-yao-id');
    var yao_link = yao_item.getAttribute('data-yao-link');
    if (yao_item.classList.contains('is-unread')) {
      try {
        await window.yao_api('/message/read/' + yao_id, { method: 'PUT' });
        yao_item.classList.remove('is-unread');
        yao_load(true);
      } catch (yao_err) {
        console.error('[标记已读]', yao_err);
        window.yao_toast(yao_err.message || '标记已读失败');
      }
    }
    if (yao_link) window.location.href = yao_link;
  });

  // 分类切换
  yao_tabsEl.addEventListener('click', function (yao_ev) {
    var yao_tab = yao_ev.target.closest('.yao_msg_tab');
    if (!yao_tab) return;
    var yao_type = yao_tab.getAttribute('data-yao-type');
    if (yao_type === yao_state.type) return;
    yao_state.type = yao_type;
    yao_tabsEl.querySelectorAll('.yao_msg_tab').forEach(function (yao_el) {
      yao_el.classList.toggle('is-active', yao_el === yao_tab);
    });
    yao_listEl.innerHTML = '<div class="yao_empty">正在加载消息…</div>';
    yao_load(true);
  });

  // 加载更多
  yao_moreEl.addEventListener('click', function () {
    yao_state.page += 1;
    yao_load(false);
  });

  // 全部标为已读
  yao_readAllEl.addEventListener('click', async function () {
    try {
      await window.yao_api('/message/read-all', { method: 'PUT' });
      window.yao_toast('全部消息已标为已读');
      yao_load(true);
    } catch (yao_err) {
      console.error('[全部已读]', yao_err);
      window.yao_toast(yao_err.message || '操作失败');
    }
  });

  // 未登录提示
  if (!window.yao_getToken()) {
    document.querySelector('.yao_msg_tabs').style.display = 'none';
    yao_readAllEl.style.display = 'none';
    yao_listEl.innerHTML = '<div class="yao_msg_login">登录后可以查看评论、赞、关注与系统通知<br><a href="login.html">去登录</a></div>';
  } else {
    yao_load(true);
  }
})();
