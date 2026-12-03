// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台歌单管理：列表、搜索、分页、新增、编辑、删除

(function () {
  'use strict';

  var yao_state = { page: 1, size: 8, kw: '', editId: 0 };
  var yao_tbody = document.getElementById('yao_plTbody');
  var yao_pager = document.getElementById('yao_plPager');
  var yao_total = document.getElementById('yao_plTotal');
  var yao_categorySelect = document.getElementById('yao_formCategory');

  function yao_loadCategories() {
    window.yao_api('/category/list')
      .then(function (yao_list) {
        yao_categorySelect.innerHTML = yao_list.map(function (yao_cat) {
          return '<option value="' + yao_cat.id + '">' + window.yao_escape(yao_cat.name) + '</option>';
        }).join('');
      })
      .catch(function (yao_err) {
        console.error('[后台歌单] 分类加载失败', yao_err.message);
      });
  }

  function yao_renderRows(yao_list) {
    if (!yao_list.length) {
      yao_tbody.innerHTML = '<tr><td colspan="6" class="yao_admin_empty">暂无歌单数据</td></tr>';
      return;
    }
    yao_tbody.innerHTML = yao_list.map(function (yao_item) {
      return '<tr>' +
        '<td>' + yao_item.id + '</td>' +
        '<td class="yao_cell_title" title="' + window.yao_escape(yao_item.title) + '">' +
          '<span class="yao_admin_cover_dot" style="background:' + window.yao_escape(yao_item.cover) + '"></span>' +
          window.yao_escape(yao_item.title) + '</td>' +
        '<td><span class="yao_tag">' + window.yao_escape(yao_item.categoryName) + '</span></td>' +
        '<td>' + window.yao_formatCount(yao_item.playCount) + '</td>' +
        '<td>' + window.yao_escape(yao_item.createdAt) + '</td>' +
        '<td><div class="yao_admin_op">' +
          '<a data-yao-act="edit" data-yao-id="' + yao_item.id + '">编辑</a>' +
          '<a class="is-danger" data-yao-act="del" data-yao-id="' + yao_item.id + '" data-yao-title="' + window.yao_escape(yao_item.title) + '">删除</a>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  function yao_loadList() {
    yao_tbody.innerHTML = '<tr><td colspan="6" class="yao_admin_empty">加载中…</td></tr>';
    var yao_query = '?page=' + yao_state.page + '&size=' + yao_state.size + (yao_state.kw ? '&kw=' + encodeURIComponent(yao_state.kw) : '');
    window.yao_api('/admin/playlist/list' + yao_query)
      .then(function (yao_data) {
        yao_renderRows(yao_data.list);
        yao_total.textContent = yao_data.total;
        window.yao_adminPager(yao_pager, yao_data, function (yao_page) {
          yao_state.page = yao_page;
          yao_loadList();
        });
      })
      .catch(function (yao_err) {
        console.error('[后台歌单] 列表加载失败', yao_err.message);
        yao_tbody.innerHTML = '<tr><td colspan="6" class="yao_admin_empty">加载失败：' + window.yao_escape(yao_err.message) + '</td></tr>';
      });
  }

  function yao_openForm(yao_item) {
    yao_state.editId = yao_item ? yao_item.id : 0;
    document.getElementById('yao_modalTitle').textContent = yao_item ? '编辑歌单 #' + yao_item.id : '新增歌单';
    document.getElementById('yao_formTitle').value = yao_item ? yao_item.title : '';
    yao_categorySelect.value = yao_item ? String(yao_item.categoryId) : '1';
    document.getElementById('yao_formCover').value = yao_item ? yao_item.cover : 'linear-gradient(135deg,#f3b0a2 0%,#a33b2c 100%)';
    document.getElementById('yao_formPlayCount').value = yao_item ? yao_item.playCount : 0;
    document.getElementById('yao_formTags').value = yao_item ? yao_item.tags : '';
    document.getElementById('yao_formDesc').value = yao_item ? yao_item.description : '';
    document.getElementById('yao_formTip').textContent = '';
    window.yao_adminOpenModal();
  }

  document.getElementById('yao_plSearchBtn').addEventListener('click', function () {
    yao_state.kw = (document.getElementById('yao_plSearch').value || '').trim();
    yao_state.page = 1;
    yao_loadList();
  });

  document.getElementById('yao_plSearch').addEventListener('keydown', function (yao_e) {
    if (yao_e.key === 'Enter') {
      yao_e.preventDefault();
      document.getElementById('yao_plSearchBtn').click();
    }
  });

  document.getElementById('yao_plAddBtn').addEventListener('click', function () {
    yao_openForm(null);
  });

  yao_tbody.addEventListener('click', function (yao_e) {
    var yao_link = yao_e.target.closest('a[data-yao-act]');
    if (!yao_link) return;
    var yao_id = parseInt(yao_link.getAttribute('data-yao-id'), 10);
    if (yao_link.getAttribute('data-yao-act') === 'del') {
      var yao_title = yao_link.getAttribute('data-yao-title');
      if (!confirm('确定删除歌单《' + yao_title + '》吗？该操作会同时删除其歌曲与评论。')) return;
      window.yao_api('/admin/playlist/' + yao_id, { method: 'DELETE' })
        .then(function () {
          window.yao_toast('删除成功');
          yao_loadList();
        })
        .catch(function (yao_err) {
          window.yao_toast(yao_err.message, 'error');
        });
      return;
    }
    // 编辑：需要从列表缓存中取数据，这里按行重新查询列表数据
    window.yao_api('/admin/playlist/list?page=' + yao_state.page + '&size=' + yao_state.size + (yao_state.kw ? '&kw=' + encodeURIComponent(yao_state.kw) : ''))
      .then(function (yao_data) {
        var yao_item = yao_data.list.find(function (yao_p) { return Number(yao_p.id) === yao_id; });
        if (yao_item) yao_openForm(yao_item);
      });
  });

  document.getElementById('yao_plForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    var yao_body = {
      title: (document.getElementById('yao_formTitle').value || '').trim(),
      categoryId: parseInt(yao_categorySelect.value, 10) || 1,
      cover: (document.getElementById('yao_formCover').value || '').trim(),
      playCount: parseInt(document.getElementById('yao_formPlayCount').value, 10) || 0,
      tags: (document.getElementById('yao_formTags').value || '').trim(),
      description: (document.getElementById('yao_formDesc').value || '').trim()
    };
    var yao_tip = document.getElementById('yao_formTip');
    if (!yao_body.title) {
      yao_tip.className = 'yao_form_tip yao_form_err';
      yao_tip.textContent = '歌单标题不能为空';
      return;
    }
    var yao_saveBtn = document.getElementById('yao_formSave');
    yao_saveBtn.disabled = true;
    var yao_request = yao_state.editId
      ? window.yao_api('/admin/playlist/' + yao_state.editId, { method: 'PUT', body: yao_body })
      : window.yao_api('/admin/playlist/add', { method: 'POST', body: yao_body });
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

  yao_loadCategories();
  yao_loadList();
})();
