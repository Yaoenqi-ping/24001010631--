// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// AI 音乐推荐官脚本：调用后端 LLM 接口、快捷键填充场景、结果渲染与本地收藏

(function () {
  'use strict';

  var yao_input = document.getElementById('yao_aiMood');
  var yao_result = document.getElementById('yao_aiResult');
  var yao_btn = document.getElementById('yao_aiSubmit');

  function yao_renderLoading() {
    yao_result.innerHTML = '<div class="yao_ai_loading"><span class="yao_dot_loading"><span></span><span></span><span></span></span> AI 正在挑选歌曲并撰写推荐理由…</div>';
  }

  function yao_render(yao_data) {
    var yao_songs = yao_data.songs || [];
    var yao_html = '<div class="yao_toolbar"><span>场景：' + window.yao_escape(yao_data.mood) + '</span>' +
      '<span>' + (yao_data.mode === 'llm' ? '大模型实时生成' : '本地规则演示模式') + '</span></div>' +
      '<div class="yao_ai_summary">' + window.yao_escape(yao_data.summary) + '</div>';

    yao_html += yao_songs.map(function (yao_song, yao_i) {
      return '<div class="yao_ai_song" style="animation-delay:' + (yao_i * 0.08) + 's">' +
        '<span class="yao_ai_song_no">' + (yao_i + 1) + '</span>' +
        '<div class="yao_ai_song_main">' +
          '<div class="yao_ai_song_title">' + window.yao_escape(yao_song.name) + '<em>' + window.yao_escape(yao_song.singer || '') + '</em></div>' +
          '<div class="yao_ai_song_reason">' + window.yao_escape(yao_song.reason || '') + '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    yao_html += '<div style="margin-top:14px"><button class="yao_btn yao_btn--ghost" id="yao_aiSave" type="button">♡ 收藏本次推荐</button>' +
      '<span style="font-size:12px;color:#999;margin-left:10px">收藏结果会写入浏览器 localStorage，可在个人中心查看</span></div>';

    yao_result.innerHTML = yao_html;

    document.getElementById('yao_aiSave').addEventListener('click', function () {
      var yao_list = [];
      try {
        yao_list = JSON.parse(localStorage.getItem('yao_fav_songs') || '[]');
      } catch (yao_e) {
        yao_list = [];
      }
      var yao_added = 0;
      yao_songs.forEach(function (yao_s) {
        if (!yao_list.some(function (yao_f) { return yao_f.name === yao_s.name; })) {
          yao_list.push({ id: 0, name: yao_s.name, singer: yao_s.singer });
          yao_added += 1;
        }
      });
      localStorage.setItem('yao_fav_songs', JSON.stringify(yao_list));
      window.yao_toast('已收藏 ' + yao_added + ' 首推荐歌曲');
    });
  }

  function yao_submit() {
    var yao_mood = (yao_input.value || '').trim();
    if (!yao_mood) {
      window.yao_toast('请先描述你的心情或场景', 'error');
      yao_input.focus();
      return;
    }
    yao_btn.disabled = true;
    yao_renderLoading();
    window.yao_api('/ai/recommend', { method: 'POST', body: { mood: yao_mood, count: 4 } })
      .then(function (yao_data) {
        yao_render(yao_data);
        console.log('[AI 推荐] 模式：' + yao_data.mode + '，歌曲数：' + (yao_data.songs || []).length);
      })
      .catch(function (yao_err) {
        console.error('[AI 推荐] 失败', yao_err.message);
        yao_result.innerHTML = '<div class="yao_empty">推荐失败：' + window.yao_escape(yao_err.message) + '</div>';
      })
      .finally(function () {
        yao_btn.disabled = false;
      });
  }

  yao_btn.addEventListener('click', yao_submit);

  document.getElementById('yao_aiTags').addEventListener('click', function (yao_e) {
    var yao_tag = yao_e.target.closest('.yao_ai_tag');
    if (!yao_tag) return;
    yao_input.value = yao_tag.textContent.trim();
    yao_input.focus();
  });

  // 支持 Ctrl + Enter 快捷提交
  yao_input.addEventListener('keydown', function (yao_e) {
    if ((yao_e.ctrlKey || yao_e.metaKey) && yao_e.key === 'Enter') {
      yao_submit();
    }
  });
})();
