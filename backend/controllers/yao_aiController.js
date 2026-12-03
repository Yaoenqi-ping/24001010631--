// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// AI 控制器：调用大模型完成「场景化音乐推荐」与「歌单乐评生成」
// 无 API Key 或调用失败时自动降级为本地规则，保证功能始终可演示

const { yao_pool } = require('../config/yao_db');
const { yao_ok, yao_fail } = require('../utils/yao_reply');

// 本地降级：场景关键词 → 分类映射
const yao_moodRules = [
  { keywords: ['学习', '专注', '自习', '考试', '工作', '写作业', '安静'], categoryIds: [8], tip: '轻音乐能让注意力更集中' },
  { keywords: ['深夜', '失眠', 'emo', '难过', '孤独', '失恋', '想念'], categoryIds: [1, 4], tip: '有些情绪需要被温柔地听见' },
  { keywords: ['开心', '派对', '蹦迪', '运动', '跑步', '健身', '燃'], categoryIds: [5, 6], tip: '把节奏交给身体，把烦恼交给低音' },
  { keywords: ['摇滚', '热血', '愤怒', '释放'], categoryIds: [3], tip: '把音量开大，让鼓点替你说话' },
  { keywords: ['旅行', '公路', '回家', '怀旧', '故事', '远方'], categoryIds: [4], tip: '民谣是背包里最轻的行李' },
  { keywords: ['古风', '江湖', '国风', '长安', '诗意'], categoryIds: [7], tip: '一曲入梦，梦回长安' },
  { keywords: ['通勤', '地铁', '路上', '午后', '放松'], categoryIds: [2, 8], tip: '让耳朵先抵达目的地' }
];

function yao_pickCategoryIds(yao_mood) {
  const yao_hit = yao_moodRules.find((yao_rule) => yao_rule.keywords.some((yao_k) => yao_mood.includes(yao_k)));
  return yao_hit ? yao_hit.categoryIds : [2, 1];
}

// 通用大模型调用（OpenAI 兼容协议）
async function yao_callLLM(yao_prompt) {
  const yao_key = process.env.LLM_API_KEY || '';
  const yao_base = process.env.LLM_BASE_URL || '';
  const yao_model = process.env.LLM_MODEL || 'qwen-plus';
  if (!yao_key || !yao_base) return null;

  const yao_controller = new AbortController();
  const yao_timer = setTimeout(() => yao_controller.abort(), 20000);
  try {
    const yao_resp = await fetch(yao_base.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + yao_key },
      body: JSON.stringify({
        model: yao_model,
        temperature: 0.85,
        messages: [
          { role: 'system', content: '你是网易云音乐风格的资深音乐推荐官，只输出 JSON，不要输出多余文字。' },
          { role: 'user', content: yao_prompt }
        ]
      }),
      signal: yao_controller.signal
    });
    const yao_json = await yao_resp.json();
    const yao_text = yao_json && yao_json.choices && yao_json.choices[0] && yao_json.choices[0].message
      ? yao_json.choices[0].message.content
      : '';
    console.log('[LLM 返回]', String(yao_text).slice(0, 200));
    return yao_text || null;
  } catch (yao_err) {
    console.error('[LLM 调用失败，降级本地规则]', yao_err.message);
    return null;
  } finally {
    clearTimeout(yao_timer);
  }
}

// 从文本中提取 JSON 对象
function yao_extractJson(yao_text) {
  if (!yao_text) return null;
  const yao_start = yao_text.indexOf('{');
  const yao_end = yao_text.lastIndexOf('}');
  if (yao_start === -1 || yao_end === -1) return null;
  try {
    return JSON.parse(yao_text.slice(yao_start, yao_end + 1));
  } catch (yao_err) {
    return null;
  }
}

// 本地规则推荐
async function yao_localRecommend(yao_mood, yao_count) {
  const yao_catIds = yao_pickCategoryIds(yao_mood);
  const yao_placeholders = yao_catIds.map(() => '?').join(',');
  const [yao_rows] = await yao_pool.query(
    'SELECT s.yao_name AS name, s.yao_singer AS singer, p.yao_title AS playlistTitle, p.yao_tags AS tags ' +
      'FROM yao_song s JOIN yao_playlist p ON s.yao_playlist_id = p.yao_id ' +
      'WHERE p.yao_category_id IN (' + yao_placeholders + ') ORDER BY s.yao_hot DESC LIMIT ?',
    yao_catIds.concat([yao_count])
  );
  const yao_rule = yao_moodRules.find((yao_r) => yao_r.keywords.some((yao_k) => yao_mood.includes(yao_k)));
  const yao_tip = yao_rule ? yao_rule.tip : '音乐是情绪最好的出口';
  return {
    mode: 'demo',
    mood: yao_mood,
    summary: '「' + yao_mood + '」的时候，' + yao_tip + '。以下 ' + yao_rows.length + ' 首推荐来自云村曲库。',
    songs: yao_rows.map((yao_row) => ({
      name: yao_row.name,
      singer: yao_row.singer,
      playlist: yao_row.playlistTitle,
      reason: '《' + yao_row.name + '》带有「' + yao_row.tags + '」的气质，适合' + yao_mood + '时循环播放。'
    }))
  };
}

// AI 场景化推荐
async function yao_recommend(yao_req, yao_res) {
  const yao_mood = String((yao_req.body && yao_req.body.mood) || '').trim();
  const yao_count = Math.min(5, Math.max(3, parseInt(yao_req.body && yao_req.body.count, 10) || 4));
  if (!yao_mood) return yao_fail(yao_res, '请先描述你的心情或场景');
  if (yao_mood.length > 100) return yao_fail(yao_res, '心情描述不能超过 100 字');

  const yao_prompt =
    '请根据用户描述的心情或场景推荐 ' + yao_count + ' 首中文歌曲。用户描述：' + yao_mood + '。' +
    '严格返回 JSON，格式为 {"summary":"一句话推荐语","songs":[{"name":"歌名","singer":"歌手","reason":"推荐理由"}]}，不要输出 markdown。';

  const yao_llmText = await yao_callLLM(yao_prompt);
  const yao_llmJson = yao_extractJson(yao_llmText);
  if (yao_llmJson && Array.isArray(yao_llmJson.songs) && yao_llmJson.songs.length) {
    return yao_ok(yao_res, 'AI 推荐生成成功', {
      mode: 'llm',
      mood: yao_mood,
      summary: yao_llmJson.summary || '',
      songs: yao_llmJson.songs.slice(0, yao_count)
    });
  }

  try {
    const yao_data = await yao_localRecommend(yao_mood, yao_count);
    return yao_ok(yao_res, 'AI 推荐生成成功（本地演示模式）', yao_data);
  } catch (yao_err) {
    console.error('[AI 推荐失败]', yao_err.message);
    return yao_fail(yao_res, 'AI 推荐失败：' + yao_err.message);
  }
}

// AI 乐评生成
async function yao_review(yao_req, yao_res) {
  const yao_pid = parseInt(yao_req.body && yao_req.body.playlistId, 10);
  if (!yao_pid) return yao_fail(yao_res, '缺少歌单 id');
  try {
    const [yao_rows] = await yao_pool.query('SELECT * FROM yao_playlist WHERE yao_id = ?', [yao_pid]);
    if (!yao_rows.length) return yao_fail(yao_res, '歌单不存在', 404);
    const yao_playlist = yao_rows[0];
    const [yao_songs] = await yao_pool.query(
      'SELECT yao_name AS name, yao_singer AS singer FROM yao_song WHERE yao_playlist_id = ? ORDER BY yao_hot DESC LIMIT 8',
      [yao_pid]
    );
    const yao_names = yao_songs.map((yao_s) => yao_s.name + ' - ' + yao_s.singer).join('、');

    const yao_prompt =
      '请为歌单《' + yao_playlist.yao_title + '》写一段 120 字左右的中文乐评，风格温暖、有画面感。' +
      '歌单简介：' + yao_playlist.yao_description + '。包含歌曲：' + yao_names + '。' +
      '严格返回 JSON：{"review":"乐评正文"}。';

    const yao_llmText = await yao_callLLM(yao_prompt);
    const yao_llmJson = yao_extractJson(yao_llmText);
    if (yao_llmJson && yao_llmJson.review) {
      return yao_ok(yao_res, 'AI 乐评生成成功', { mode: 'llm', review: yao_llmJson.review });
    }

    const yao_first = yao_songs[0] ? '《' + yao_songs[0].name + '》' : '第一首歌';
    const yao_reviewText =
      '《' + yao_playlist.yao_title + '》像一间只为你留灯的房间。' +
      (yao_playlist.yao_description || '它把情绪安放在旋律里。') +
      '当' + yao_first + '响起，时间仿佛慢了下来，那些说不出口的话，都被旋律替你讲完。' +
      '这张歌单共收录 ' + yao_songs.length + ' 首歌，适合在一个人的夜里，戴上耳机，从头听到尾。';
    return yao_ok(yao_res, 'AI 乐评生成成功（本地演示模式）', { mode: 'demo', review: yao_reviewText });
  } catch (yao_err) {
    console.error('[AI 乐评失败]', yao_err.message);
    return yao_fail(yao_res, 'AI 乐评失败：' + yao_err.message);
  }
}

module.exports = { yao_recommend, yao_review };
