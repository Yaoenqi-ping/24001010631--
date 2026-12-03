// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 后台歌曲管理：列表、搜索、分页、新增、编辑、删除

(function () {
  'use strict';

  var yao_state = { page: 1, size: 10, kw: '', editId: 0, cache: [] };
  var yao_tbody = document.getElementById('yao_songTbody');
  var yao_pager = document.getElementById('yao_songPager');
  var yao_total = document.getElementById('yao_songTotal');
  var yao_playlistSelect = document.getElementById('yao_formPlaylist');

  function yao_loadPlaylists() {
    window.yao_api('/playlist/list?page=1&size=24')
      .then(function (yao_data) {
        yao_playlistSelect.innerHTML = yao_data.list.map(function (yao_p) {
          return '<option value="' + yao_p.id + '">' + yao_p.id + ' · ' + window.yao_escape(yao_p.title) + '</option>';
        }).join('');
      })
      .catch(function (yao_err) {
        console.error('[后台歌曲] 歌单下拉加载失败', yao_err.message);
      });
  }

  function yao_renderRows(yao_list) {
    yao_state.cache = yao_list;
    if (!yao_list.length) {
      yao_tbody.innerHTML = '<tr><td colspan="7" class="yao_admin_empty">暂无歌曲数据</td></tr>';
      return;
    }
    yao_tbody.innerHTML = yao_list.map(function (yao_item) {
      return '<tr>' +
        '<td>' + yao_item.id + '</td>' +
        '<td class="yao_cell_title">' + window.yao_escape(yao_item.name) + '</td>' +
        '<td>' + window.yao_escape(yao_item.singer) + '</td>' +
        '<td class="yao_cell_title">' + window.yao_escape(yao_item.album || '-') + '</td>' +
        '<td class="yao_cell_title">' + window.yao_escape(yao_item.playlistTitle || '-') + '</td>' +
        '<td>' + window.yao_formatCount(yao_item.hot) + '</td>' +
        '<td><div class="yao_admin_op">' +
          '<a data-yao-act="edit" data-yao-id="' + yao_item.id + '">编辑</a>' +
          '<a class="is-danger" data-yao-act="del" data-yao-id="' + yao_item.id + '" data-yao-name="' + window.yao_escape(yao_item.name) + '">删除</a>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  function yao_loadList() {
    yao_tbody.innerHTML = '<tr><td colspan="7" class="yao_admin_empty">加载中…</td></tr>';
    var yao_query = '?page=' + yao_state.page + '&size=' + yao_state.size + (yao_state.kw ? '&kw=' + encodeURIComponent(yao_state.kw) : '');
    window.yao_api('/admin/song/list' + yao_query)
      .then(function (yao_data) {
        yao_renderRows(yao_data.list);
        yao_total.textContent = yao_data.total;
        window.yao_adminPager(yao_pager, yao_data, function (yao_page) {
          yao_state.page = yao_page;
          yao_loadList();
        });
      })
      .catch(function (yao_err) {
        console.error('[后台歌曲] 列表加载失败', yao_err.message);
        yao_tbody.innerHTML = '<tr><td colspan="7" class="yao_admin_empty">加载失败：' + window.yao_escape(yao_err.message) + '</td></tr>';
      });
  }

  function yao_openForm(yao_item) {
    yao_state.editId = yao_item ? yao_item.id : 0;
    document.getElementById('yao_modalTitle').textContent = yao_item ? '编辑歌曲 #' + yao_item.id : '新增歌曲';
    document.getElementById('yao_formName').value = yao_item ? yao_item.name : '';
    document.getElementById('yao_formSinger').value = yao_item ? yao_item.singer : '';
    document.getElementById('yao_formAlbum').value = yao_item ? yao_item.album : '';
    yao_playlistSelect.value = yao_item ? String(yao_item.playlistId) : (yao_playlistSelect.options[0] ? yao_playlistSelect.options[0].value : '1');
    document.getElementById('yao_formDuration').value = yao_item ? yao_item.duration : 240;
    document.getElementById('yao_formHot').value = yao_item ? yao_item.hot : 0;
    document.getElementById('yao_formLyric').value = yao_item && yao_item.lyric ? yao_item.lyric : '';
    document.getElementById('yao_formTip').textContent = '';
    window.yao_adminOpenModal();
  }

  document.getElementById('yao_songSearchBtn').addEventListener('click', function () {
    yao_state.kw = (document.getElementById('yao_songSearch').value || '').trim();
    yao_state.page = 1;
    yao_loadList();
  });

  document.getElementById('yao_songSearch').addEventListener('keydown', function (yao_e) {
    if (yao_e.key === 'Enter') {
      yao_e.preventDefault();
      document.getElementById('yao_songSearchBtn').click();
    }
  });

  document.getElementById('yao_songAddBtn').addEventListener('click', function () {
    yao_openForm(null);
  });

  yao_tbody.addEventListener('click', function (yao_e) {
    var yao_link = yao_e.target.closest('a[data-yao-act]');
    if (!yao_link) return;
    var yao_id = parseInt(yao_link.getAttribute('data-yao-id'), 10);
    if (yao_link.getAttribute('data-yao-act') === 'del') {
      if (!confirm('确定删除歌曲《' + yao_link.getAttribute('data-yao-name') + '》吗？')) return;
      window.yao_api('/admin/song/' + yao_id, { method: 'DELETE' })
        .then(function () {
          window.yao_toast('删除成功');
          yao_loadList();
        })
        .catch(function (yao_err) {
          window.yao_toast(yao_err.message, 'error');
        });
      return;
    }
    var yao_item = yao_state.cache.find(function (yao_s) { return Number(yao_s.id) === yao_id; });
    if (yao_item) yao_openForm(yao_item);
  });

  document.getElementById('yao_songForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    var yao_body = {
      name: (document.getElementById('yao_formName').value || '').trim(),
      singer: (document.getElementById('yao_formSinger').value || '').trim(),
      album: (document.getElementById('yao_formAlbum').value || '').trim(),
      playlistId: parseInt(yao_playlistSelect.value, 10) || 1,
      duration: parseInt(document.getElementById('yao_formDuration').value, 10) || 0,
      hot: parseInt(document.getElementById('yao_formHot').value, 10) || 0,
      lyric: document.getElementById('yao_formLyric').value || ''
    };
    var yao_tip = document.getElementById('yao_formTip');
    if (!yao_body.name || !yao_body.singer) {
      yao_tip.className = 'yao_form_tip yao_form_err';
      yao_tip.textContent = '歌曲名和歌手不能为空';
      return;
    }
    var yao_saveBtn = document.getElementById('yao_formSave');
    yao_saveBtn.disabled = true;
    var yao_request = yao_state.editId
      ? window.yao_api('/admin/song/' + yao_state.editId, { method: 'PUT', body: yao_body })
      : window.yao_api('/admin/song/add', { method: 'POST', body: yao_body });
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

  yao_loadPlaylists();
  yao_loadList();
})();
