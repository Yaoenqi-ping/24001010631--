// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 网易云音乐发现页脚本：接口驱动热门推荐、分类 tab、横幅轮播、榜单、新碟横向滚动、返回顶部

(function () {
  'use strict';

  console.log('[网易云模仿页] 页面加载完成 · 药恩祈 · 24001010631');

  /* ================= 分类映射与兜底数据 ================= */
  var yao_catMap = { '华语': 1, '流行': 2, '摇滚': 3, '民谣': 4, '电子': 5 };

  var yao_hotData = {
    '华语': [
      { title: '时间治愈的是 愿意自渡之人', count: '620万', theme: 'h1' },
      { title: '听一首自己感动的歌', count: '4823万', theme: 'h2' },
      { title: '梦幻旋律 | 独立另类的治愈乐章', count: '1074万', theme: 'h3' },
      { title: '为什么看到好看的云，你会忍不住想分享给别人？', count: '1.5万', theme: 'h4', radio: true },
      { title: '世界本来很静，喧闹的是人心', count: '2168万', theme: 'h5' },
      { title: '超火rap | 一定要听的顶级说唱', count: '4497万', theme: 'h6' },
      { title: '打游戏必备歌曲 | 超燃', count: '2300万', theme: 'h7' },
      { title: '小兔子乖乖【宝宝巴士儿歌】', count: '5719万', theme: 'h8' }
    ],
    '流行': [
      { title: '流行热歌榜 | 本周循环最多', count: '7632万', theme: 'h2' },
      { title: '华语流行精选：一听就上瘾', count: '5210万', theme: 'h5' },
      { title: '通勤路上听这些，堵车也不烦', count: '1860万', theme: 'h3' },
      { title: '深夜电台 | 那些循环播放的旋律', count: '2.3万', theme: 'h6', radio: true },
      { title: '治愈系流行：把心事交给音乐', count: '3370万', theme: 'h1' },
      { title: '华语金曲三十年，经典不褪色', count: '6280万', theme: 'h8' },
      { title: '轻快流行 | 心情瞬间变好', count: '990万', theme: 'h4' },
      { title: '流行女声：温柔又有力量', count: '2750万', theme: 'h7' }
    ],
    '摇滚': [
      { title: '华语摇滚精选：现场感拉满', count: '1380万', theme: 'h7' },
      { title: '燃到爆的摇滚歌单，上班路上听', count: '960万', theme: 'h6' },
      { title: '国摇新势力 | 年轻的声音', count: '742万', theme: 'h5' },
      { title: '电台 | 摇滚老炮的私藏歌单', count: '8600', theme: 'h4', radio: true },
      { title: '英伦摇滚：雨天的街道与吉他', count: '1180万', theme: 'h2' },
      { title: '重金属入门 | 从这几首开始', count: '530万', theme: 'h8' },
      { title: '独立摇滚：小众但好听', count: '870万', theme: 'h3' },
      { title: '摇滚现场 Live 合集', count: '1520万', theme: 'h1' }
    ],
    '民谣': [
      { title: '民谣在路上：一把吉他的旅行', count: '2480万', theme: 'h3' },
      { title: '深夜民谣 | 听完就睡', count: '1900万', theme: 'h5' },
      { title: '小城故事：温柔的民谣时光', count: '1250万', theme: 'h8' },
      { title: '电台 | 民谣背后的故事', count: '1.1万', theme: 'h6', radio: true },
      { title: '校园民谣：回到那个夏天', count: '3660万', theme: 'h2' },
      { title: '西北民谣 | 风沙与酒', count: '980万', theme: 'h7' },
      { title: '治愈民谣：让心慢慢安静', count: '2140万', theme: 'h4' },
      { title: '民谣女声：清澈又倔强', count: '1730万', theme: 'h1' }
    ],
    '电子': [
      { title: '电子音乐入门 | 感受律动', count: '860万', theme: 'h6' },
      { title: '深夜电子：适合戴耳机', count: '640万', theme: 'h7' },
      { title: 'Future Bass | 心跳加速', count: '520万', theme: 'h1' },
      { title: '电台 | 电子音乐制作人访谈', count: '6800', theme: 'h4', radio: true },
      { title: '轻电子 | 工作学习的背景音', count: '1130万', theme: 'h3' },
      { title: 'Lo-Fi 电子：雨天午后', count: '790万', theme: 'h2' },
      { title: 'House 派对歌单', count: '430万', theme: 'h5' },
      { title: '国风电子：传统与未来', count: '910万', theme: 'h8' }
    ]
  };

  var yao_hotCards = document.getElementById('yao_ne_hotCards');
  var yao_hotTabs = document.getElementById('yao_ne_hotTabs');

  // 兜底渲染（接口不可用时使用）
  function yao_renderFallback(yao_cat) {
    var yao_list = yao_hotData[yao_cat] || yao_hotData['华语'];
    var yao_html = '';
    yao_list.forEach(function (yao_it) {
      yao_html += '<a class="yao_ne_card" href="playlist.html">' +
        '<div class="yao_ne_cover yao_ne_cover--' + yao_it.theme + '">' +
          '<span class="yao_ne_play_count">♪ ' + yao_it.count + '</span>' +
          '<span class="yao_ne_play_btn"></span>' +
        '</div>' +
        '<p class="yao_ne_card_title">' +
          (yao_it.radio ? '<span class="yao_ne_card_tag">电台</span>' : '') +
          yao_it.title +
        '</p>' +
      '</a>';
    });
    yao_hotCards.innerHTML = yao_html;
  }

  // 接口驱动渲染
  function yao_renderList(yao_list) {
    var yao_html = '';
    yao_list.forEach(function (yao_item) {
      var yao_cover = yao_item.cover || 'linear-gradient(135deg,#d9b3b3,#8c3a3a)';
      var yao_isRadio = String(yao_item.tags || '').indexOf('电台') > -1;
      yao_html += '<a class="yao_ne_card" href="detail.html?id=' + yao_item.id + '">' +
        '<div class="yao_ne_cover" style="' + window.yao_coverStyle(yao_item.id, yao_cover) + '">' +
          '<span class="yao_ne_play_count">♪ ' + window.yao_formatCount(yao_item.playCount) + '</span>' +
          '<span class="yao_ne_play_btn"></span>' +
        '</div>' +
        '<p class="yao_ne_card_title yao_ne_card_title--hot" title="' + window.yao_escape(yao_item.title) + '">' +
          (yao_isRadio ? '<span class="yao_ne_card_tag">电台节目</span>' : '') +
          window.yao_escape(yao_item.title) +
        '</p>' +
      '</a>';
    });
    yao_hotCards.innerHTML = yao_html;
  }

  // 首页「华语」默认展示：按参考图固定的 8 个歌单及顺序
  var yao_hotOrder = [1, 2, 3, 10, 4, 5, 6, 7];

  function yao_renderCurated() {
    window.yao_api('/playlist/list?page=1&size=50')
      .then(function (yao_all) {
        var yao_map = {};
        yao_all.list.forEach(function (yao_item) { yao_map[yao_item.id] = yao_item; });
        var yao_picked = [];
        yao_hotOrder.forEach(function (yao_id) {
          if (yao_map[yao_id]) yao_picked.push(yao_map[yao_id]);
        });
        if (yao_picked.length < 8) {
          yao_all.list.forEach(function (yao_item) {
            if (yao_picked.length < 8 && yao_hotOrder.indexOf(yao_item.id) === -1) yao_picked.push(yao_item);
          });
        }
        yao_renderList(yao_picked.slice(0, 8));
        console.log('[热门推荐] 精选渲染完成，共 ' + yao_picked.length + ' 条');
      })
      .catch(function (yao_err) {
        console.error('[热门推荐] 接口失败，使用本地兜底数据', yao_err.message);
        yao_renderFallback('华语');
      });
  }

  function yao_renderFromApi(yao_cat) {
    if (yao_cat === '华语') {
      yao_renderCurated();
      return;
    }
    var yao_categoryId = yao_catMap[yao_cat] || 1;
    window.yao_api('/playlist/list?page=1&size=8&categoryId=' + yao_categoryId)
      .then(function (yao_data) {
        if (!yao_data || !yao_data.list || !yao_data.list.length) {
          yao_renderFallback(yao_cat);
          return;
        }
        if (yao_data.list.length >= 8) {
          yao_renderList(yao_data.list);
          console.log('[热门推荐] 接口渲染完成，分类：' + yao_cat + '，共 ' + yao_data.list.length + ' 条');
          return;
        }
        // 分类内不足 8 条时，用全部歌单补齐，保证首页卡片网格完整
        return window.yao_api('/playlist/list?page=1&size=8').then(function (yao_all) {
          var yao_merged = yao_data.list.slice();
          yao_all.list.forEach(function (yao_item) {
            var yao_exists = yao_merged.some(function (yao_m) { return yao_m.id === yao_item.id; });
            if (yao_merged.length < 8 && !yao_exists) yao_merged.push(yao_item);
          });
          yao_renderList(yao_merged);
          console.log('[热门推荐] 接口渲染完成（含补齐），分类：' + yao_cat + '，共 ' + yao_merged.length + ' 条');
        });
      })
      .catch(function (yao_err) {
        console.error('[热门推荐] 接口失败，使用本地兜底数据', yao_err.message);
        yao_renderFallback(yao_cat);
      });
  }

  if (yao_hotTabs) {
    yao_hotTabs.addEventListener('click', function (yao_e) {
      var yao_tab = yao_e.target.closest('.yao_ne_tab');
      if (!yao_tab) return;
      var yao_tabs = yao_hotTabs.querySelectorAll('.yao_ne_tab');
      for (var yao_i = 0; yao_i < yao_tabs.length; yao_i++) {
        yao_tabs[yao_i].classList.remove('yao_ne_tab--active');
      }
      yao_tab.classList.add('yao_ne_tab--active');
      yao_renderFromApi(yao_tab.getAttribute('data-yao-cat'));
    });
  }
  if (yao_hotCards) yao_renderFromApi('华语');

  /* ================= 顶部搜索 ================= */
  var yao_searchForm = document.getElementById('yao_ne_searchForm');
  if (yao_searchForm) {
    yao_searchForm.addEventListener('submit', function (yao_e) {
      yao_e.preventDefault();
      var yao_kw = (document.getElementById('yao_ne_searchKw').value || '').trim();
      if (!yao_kw) {
        window.yao_toast('请输入搜索关键词', 'error');
        return;
      }
      location.href = 'search.html?kw=' + encodeURIComponent(yao_kw);
    });
  }

  /* ================= 横幅轮播 ================= */
  var yao_slides = document.querySelectorAll('.yao_ne_slide');
  var yao_bgs = document.querySelectorAll('.yao_ne_banner_bg_img');
  var yao_dotsBox = document.getElementById('yao_ne_dots');
  var yao_banner = document.getElementById('yao_ne_banner');
  var yao_bannerIndex = 0;
  var yao_bannerTimer = null;

  function yao_goSlide(yao_i) {
    yao_bannerIndex = (yao_i + yao_slides.length) % yao_slides.length;
    for (var yao_i2 = 0; yao_i2 < yao_slides.length; yao_i2++) {
      yao_slides[yao_i2].classList.toggle('is-active', yao_i2 === yao_bannerIndex);
    }
    // 两侧背景与封面同步切换
    for (var yao_i3 = 0; yao_i3 < yao_bgs.length; yao_i3++) {
      yao_bgs[yao_i3].classList.toggle('is-active', yao_i3 === yao_bannerIndex);
    }
    var yao_dots = yao_dotsBox.querySelectorAll('.yao_ne_dot');
    for (var yao_j = 0; yao_j < yao_dots.length; yao_j++) {
      yao_dots[yao_j].classList.toggle('yao_ne_dot--active', yao_j === yao_bannerIndex);
    }
  }

  function yao_startAuto() {
    yao_stopAuto();
    yao_bannerTimer = setInterval(function () {
      yao_goSlide(yao_bannerIndex + 1);
    }, 5000);
  }

  function yao_stopAuto() {
    if (yao_bannerTimer) {
      clearInterval(yao_bannerTimer);
      yao_bannerTimer = null;
    }
  }

  if (yao_dotsBox && yao_slides.length) {
    for (var yao_k = 0; yao_k < yao_slides.length; yao_k++) {
      var yao_dot = document.createElement('span');
      yao_dot.className = 'yao_ne_dot' + (yao_k === 0 ? ' yao_ne_dot--active' : '');
      yao_dot.setAttribute('data-yao-index', yao_k);
      yao_dotsBox.appendChild(yao_dot);
    }
    yao_dotsBox.addEventListener('click', function (yao_e) {
      var yao_d = yao_e.target.closest('.yao_ne_dot');
      if (!yao_d) return;
      yao_goSlide(parseInt(yao_d.getAttribute('data-yao-index'), 10));
      yao_startAuto();
    });
    document.getElementById('yao_ne_bannerPrev').addEventListener('click', function () {
      yao_goSlide(yao_bannerIndex - 1);
      yao_startAuto();
    });
    document.getElementById('yao_ne_bannerNext').addEventListener('click', function () {
      yao_goSlide(yao_bannerIndex + 1);
      yao_startAuto();
    });
    if (yao_banner) {
      yao_banner.addEventListener('mouseenter', yao_stopAuto);
      yao_banner.addEventListener('mouseleave', yao_startAuto);
    }
    yao_startAuto();
  }

  /* ================= 榜单渲染 ================= */
  var yao_chartData = [
    {
      name: '飙升榜', theme: 1,
      songs: ['情绪河流', '幻恋', '九分之三', '暗语', 'What Are We Now', '成全', 'The Summer Ends', '小熊（依然依然）', '无人知晓的我', '谢谢一辈子']
    },
    {
      name: '新歌榜', theme: 2,
      songs: ['成全', '10000小时', '冬天又来临', '慌啥子嘛', '心动一半', '譬如我（枕头下发霉的梦）', '25°C', '情绪河流', 'Light the night', 'Kiss My Soul (I want you kiss...']
    },
    {
      name: '原创榜', theme: 3,
      songs: ['25°C', '明媚的日子里', 'SNOWMAN', 'K21 Cypher: 饶舌歌', 'Broken Melody', '闺蜜们好', '半斤醉话', '生如歌', 'ON调', '莱女士']
    }
  ];

  var yao_charts = document.getElementById('yao_ne_charts');
  if (yao_charts) {
    var yao_chartHtml = '';
    yao_chartData.forEach(function (yao_chart) {
      yao_chartHtml += '<div class="yao_ne_chart">' +
        '<div class="yao_ne_chart_head">' +
          '<div class="yao_ne_chart_cover yao_ne_chart_cover--' + yao_chart.theme + '">' + yao_chart.name + '</div>' +
          '<div class="yao_ne_chart_btns">' +
            '<button class="yao_ne_chart_btn" type="button">▶</button>' +
            '<button class="yao_ne_chart_btn" type="button">＋</button>' +
          '</div>' +
        '</div><ul>';
      yao_chart.songs.forEach(function (yao_song, yao_i3) {
        yao_chartHtml += '<li class="yao_ne_chart_row">' +
          '<span class="yao_ne_chart_rank' + (yao_i3 < 3 ? ' yao_ne_chart_rank--top' : '') + '">' + (yao_i3 + 1) + '</span>' +
          '<span class="yao_ne_chart_song">' + yao_song + '</span>' +
        '</li>';
      });
      yao_chartHtml += '</ul><a class="yao_ne_chart_all" href="playlist.html">查看全部›</a></div>';
    });
    yao_charts.innerHTML = yao_chartHtml;
    console.log('[榜单] 已渲染 ' + yao_chartData.length + ' 个榜单');
  }

  /* ================= 新碟上架横向滚动 ================= */
  var yao_albumTrack = document.getElementById('yao_ne_albumTrack');
  if (yao_albumTrack) {
    var yao_albumIndex = 0;
    var yao_albumStep = 127;
    var yao_albumVisible = 5;
    var yao_albumTotal = yao_albumTrack.children.length;
    var yao_albumMax = Math.max(0, yao_albumTotal - yao_albumVisible);

    function yao_moveAlbum() {
      yao_albumTrack.style.transform = 'translateX(' + (-yao_albumIndex * yao_albumStep) + 'px)';
    }
    document.getElementById('yao_ne_albumPrev').addEventListener('click', function () {
      yao_albumIndex = Math.max(0, yao_albumIndex - 1);
      yao_moveAlbum();
    });
    document.getElementById('yao_ne_albumNext').addEventListener('click', function () {
      yao_albumIndex = Math.min(yao_albumMax, yao_albumIndex + 1);
      yao_moveAlbum();
    });
    console.log('[新碟上架] 共 ' + yao_albumTotal + ' 张专辑，可视 ' + yao_albumVisible + ' 张');
  }

  /* ================= 返回顶部 ================= */
  var yao_topBtn = document.getElementById('yao_ne_topBtn');
  if (yao_topBtn) {
    window.addEventListener('scroll', function () {
      yao_topBtn.classList.toggle('is-show', window.scrollY > 300);
    });
    yao_topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  /* ================= 头像菜单：退出登录 ================= */
  var yao_logout = document.getElementById('yao_ne_logout');
  if (yao_logout) {
    yao_logout.addEventListener('click', function () {
      window.yao_clearAuth();
      window.yao_toast('已退出登录');
      setTimeout(function () {
        location.href = 'index.html';
      }, 400);
    });
  }
  /* ================= 头像菜单：未读消息角标 ================= */
  var yao_msgBadge = document.getElementById('yao_ne_msgBadge');
  if (yao_msgBadge && window.yao_getToken()) {
    window.yao_api('/message/list?size=1').then(function (yao_data) {
      var yao_unread = Number(yao_data && yao_data.unread) || 0;
      yao_msgBadge.textContent = yao_unread > 99 ? '99+' : yao_unread;
      yao_msgBadge.style.display = yao_unread > 0 ? '' : 'none';
    }).catch(function (yao_err) {
      console.error('[消息角标]', yao_err);
    });
  }
})();
