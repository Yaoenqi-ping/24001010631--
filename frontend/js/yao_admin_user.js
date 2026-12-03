// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台用户管理：列表、搜索、分页、新增、编辑、删除、启用/禁用

(function () {
  'use strict';

  var yao_state = { page: 1, size: 8, kw: '', editId: 0, cache: [] };
  var yao_tbody = document.getElementById('yao_userTbody');
  var yao_pager = document.getElementById('yao_userPager');
  var yao_total = document.getElementById('yao_userTotal');
  var yao_usernameInput = document.getElementById('yao_formUsername');

  function yao_renderRows(yao_list) {
    yao_state.cache = yao_list;
    if (!yao_list.length) {
      yao_tbody.innerHTML = '<tr><td colspan="8" class="yao_admin_empty">暂无用户数据</td></tr>';
      return;
    }
    yao_tbody.innerHTML = yao_list.map(function (yao_item) {
      var yao_roleTag = Number(yao_item.role) === 1 ? '<span class="yao_tag yao_tag--red">管理员</span>' : '<span class="yao_tag">普通用户</span>';
      var yao_statusTag = Number(yao_item.status) === 1 ? '<span class="yao_tag yao_tag--green">正常</span>' : '<span class="yao_tag yao_tag--gray">已禁用</span>';
      return '<tr>' +
        '<td>' + yao_item.id + '</td>' +
        '<td>' + window.yao_escape(yao_item.username) + '</td>' +
        '<td>' + window.yao_escape(yao_item.nickname) + '</td>' +
        '<td>' + window.yao_escape(yao_item.email || '-') + '</td>' +
        '<td>' + yao_roleTag + '</td>' +
        '<td>' + yao_statusTag + '</td>' +
        '<td>' + window.yao_escape(yao_item.createdAt) + '</td>' +
        '<td><div class="yao_admin_op">' +
          '<a data-yao-act="edit" data-yao-id="' + yao_item.id + '">编辑</a>' +
          '<a data-yao-act="toggle" data-yao-id="' + yao_item.id + '" data-yao-status="' + yao_item.status + '">' + (Number(yao_item.status) === 1 ? '禁用' : '启用') + '</a>' +
          '<a class="is-danger" data-yao-act="del" data-yao-id="' + yao_item.id + '" data-yao-name="' + window.yao_escape(yao_item.username) + '">删除</a>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  function yao_loadList() {
    yao_tbody.innerHTML = '<tr><td colspan="8" class="yao_admin_empty">加载中…</td></tr>';
    var yao_query = '?page=' + yao_state.page + '&size=' + yao_state.size + (yao_state.kw ? '&kw=' + encodeURIComponent(yao_state.kw) : '');
    window.yao_api('/admin/user/list' + yao_query)
      .then(function (yao_data) {
        yao_renderRows(yao_data.list);
        yao_total.textContent = yao_data.total;
        window.yao_adminPager(yao_pager, yao_data, function (yao_page) {
          yao_state.page = yao_page;
          yao_loadList();
        });
      })
      .catch(function (yao_err) {
        console.error('[后台用户] 列表加载失败', yao_err.message);
        yao_tbody.innerHTML = '<tr><td colspan="8" class="yao_admin_empty">加载失败：' + window.yao_escape(yao_err.message) + '</td></tr>';
      });
  }

  function yao_openForm(yao_item) {
    yao_state.editId = yao_item ? yao_item.id : 0;
    document.getElementById('yao_modalTitle').textContent = yao_item ? '编辑用户 #' + yao_item.id : '新增用户';
    yao_usernameInput.value = yao_item ? yao_item.username : '';
    yao_usernameInput.disabled = !!yao_item;
    document.getElementById('yao_formPassword').value = '';
    document.getElementById('yao_formNickname').value = yao_item ? yao_item.nickname : '';
    document.getElementById('yao_formEmail').value = yao_item ? yao_item.email : '';
    document.getElementById('yao_formRole').value = yao_item ? String(yao_item.role) : '0';
    document.getElementById('yao_formStatus').value = yao_item ? String(yao_item.status) : '1';
    document.getElementById('yao_formTip').textContent = '';
    window.yao_adminOpenModal();
  }

  document.getElementById('yao_userSearchBtn').addEventListener('click', function () {
    yao_state.kw = (document.getElementById('yao_userSearch').value || '').trim();
    yao_state.page = 1;
    yao_loadList();
  });

  document.getElementById('yao_userSearch').addEventListener('keydown', function (yao_e) {
    if (yao_e.key === 'Enter') {
      yao_e.preventDefault();
      document.getElementById('yao_userSearchBtn').click();
    }
  });

  document.getElementById('yao_userAddBtn').addEventListener('click', function () {
    yao_openForm(null);
  });

  yao_tbody.addEventListener('click', function (yao_e) {
    var yao_link = yao_e.target.closest('a[data-yao-act]');
    if (!yao_link) return;
    var yao_id = parseInt(yao_link.getAttribute('data-yao-id'), 10);
    var yao_act = yao_link.getAttribute('data-yao-act');

    if (yao_act === 'del') {
      if (!confirm('确定删除用户「' + yao_link.getAttribute('data-yao-name') + '」吗？')) return;
      window.yao_api('/admin/user/' + yao_id, { method: 'DELETE' })
        .then(function () {
          window.yao_toast('删除成功');
          yao_loadList();
        })
        .catch(function (yao_err) { window.yao_toast(yao_err.message, 'error'); });
      return;
    }

    if (yao_act === 'toggle') {
      var yao_newStatus = Number(yao_link.getAttribute('data-yao-status')) === 1 ? 0 : 1;
      window.yao_api('/admin/user/' + yao_id, { method: 'PUT', body: { status: yao_newStatus } })
        .then(function () {
          window.yao_toast(yao_newStatus === 1 ? '已启用该用户' : '已禁用该用户');
          yao_loadList();
        })
        .catch(function (yao_err) { window.yao_toast(yao_err.message, 'error'); });
      return;
    }

    var yao_item = yao_state.cache.find(function (yao_u) { return Number(yao_u.id) === yao_id; });
    if (yao_item) yao_openForm(yao_item);
  });

  document.getElementById('yao_userForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    var yao_tip = document.getElementById('yao_formTip');
    var yao_body = {
      nickname: (document.getElementById('yao_formNickname').value || '').trim(),
      email: (document.getElementById('yao_formEmail').value || '').trim(),
      role: parseInt(document.getElementById('yao_formRole').value, 10) || 0,
      status: parseInt(document.getElementById('yao_formStatus').value, 10)
    };
    var yao_password = document.getElementById('yao_formPassword').value || '';

    if (!yao_state.editId) {
      yao_body.username = (yao_usernameInput.value || '').trim();
      yao_body.password = yao_password;
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(yao_body.username)) {
        yao_tip.className = 'yao_form_tip yao_form_err';
        yao_tip.textContent = '用户名需为 3-20 位字母、数字或下划线';
        return;
      }
      if (yao_password.length < 6) {
        yao_tip.className = 'yao_form_tip yao_form_err';
        yao_tip.textContent = '密码长度不能少于 6 位';
        return;
      }
    } else if (yao_password) {
      yao_body.password = yao_password;
    }

    var yao_saveBtn = document.getElementById('yao_formSave');
    yao_saveBtn.disabled = true;
    var yao_request = yao_state.editId
      ? window.yao_api('/admin/user/' + yao_state.editId, { method: 'PUT', body: yao_body })
      : window.yao_api('/admin/user/add', { method: 'POST', body: yao_body });
    yao_request
      .then(function () {
        window.yao_adminCloseModal();
        window.yao_toast(yao_state.editId ? '修改成功' : '新增成功');
        yao_loadList();
      })
      .catch(function (yao_err) {
        yao_tip.className = 'yao_form_tip yao_form_err';
        yao_tip.textContent = yao_err.message;
      })
      .finally(function () {
        yao_saveBtn.disabled = false;
      });
  });

  yao_loadList();
})();
