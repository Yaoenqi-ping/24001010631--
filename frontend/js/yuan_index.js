// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 首页脚本：canvas 粒子连线背景动画

(function () {
  'use strict';

  console.log('[首页] 校园二手交易平台 · 药恩祈 · 24001010631');

  var yuan_canvas = document.getElementById('yuan_bg_canvas');
  var yuan_ctx = yuan_canvas.getContext('2d');
  var yuan_particles = [];
  var yuan_width = 0;
  var yuan_height = 0;
  var yuan_linkDistance = 130;

  // 根据屏幕尺寸调整画布
  function yuan_resize() {
    yuan_width = yuan_canvas.width = window.innerWidth;
    yuan_height = yuan_canvas.height = window.innerHeight;
    yuan_createParticles();
  }

  // 生成粒子
  function yuan_createParticles() {
    var yuan_count = Math.min(90, Math.floor((yuan_width * yuan_height) / 18000));
    yuan_particles = [];
    for (var yuan_i = 0; yuan_i < yuan_count; yuan_i++) {
      yuan_particles.push({
        x: Math.random() * yuan_width,
        y: Math.random() * yuan_height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.8
      });
    }
  }

  // 绘制并逐帧更新
  function yuan_draw() {
    yuan_ctx.clearRect(0, 0, yuan_width, yuan_height);

    for (var yuan_i = 0; yuan_i < yuan_particles.length; yuan_i++) {
      var yuan_p = yuan_particles[yuan_i];

      yuan_p.x += yuan_p.vx;
      yuan_p.y += yuan_p.vy;
      if (yuan_p.x < 0 || yuan_p.x > yuan_width) {
        yuan_p.vx *= -1;
      }
      if (yuan_p.y < 0 || yuan_p.y > yuan_height) {
        yuan_p.vy *= -1;
      }

      yuan_ctx.beginPath();
      yuan_ctx.arc(yuan_p.x, yuan_p.y, yuan_p.r, 0, Math.PI * 2);
      yuan_ctx.fillStyle = 'rgba(138, 182, 255, 0.85)';
      yuan_ctx.fill();

      // 近距离粒子之间连线
      for (var yuan_j = yuan_i + 1; yuan_j < yuan_particles.length; yuan_j++) {
        var yuan_q = yuan_particles[yuan_j];
        var yuan_dx = yuan_p.x - yuan_q.x;
        var yuan_dy = yuan_p.y - yuan_q.y;
        var yuan_distance = Math.sqrt(yuan_dx * yuan_dx + yuan_dy * yuan_dy);

        if (yuan_distance < yuan_linkDistance) {
          var yuan_alpha = 0.16 * (1 - yuan_distance / yuan_linkDistance);
          yuan_ctx.beginPath();
          yuan_ctx.moveTo(yuan_p.x, yuan_p.y);
          yuan_ctx.lineTo(yuan_q.x, yuan_q.y);
          yuan_ctx.strokeStyle = 'rgba(77, 208, 225, ' + yuan_alpha.toFixed(3) + ')';
          yuan_ctx.lineWidth = 1;
          yuan_ctx.stroke();
        }
      }
    }

    requestAnimationFrame(yuan_draw);
  }

  window.addEventListener('resize', yuan_resize);
  yuan_resize();
  yuan_draw();
})();
