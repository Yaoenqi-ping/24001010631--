// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 首页脚本：canvas 粒子连线背景动画

(function () {
  'use strict';

  console.log('[首页] 网易云音乐页面的制作与模仿 · 药恩祈 · 24001010631');

  var yao_canvas = document.getElementById('yao_bg_canvas');
  var yao_ctx = yao_canvas.getContext('2d');
  var yao_particles = [];
  var yao_width = 0;
  var yao_height = 0;
  var yao_linkDistance = 130;

  // 根据屏幕尺寸调整画布
  function yao_resize() {
    yao_width = yao_canvas.width = window.innerWidth;
    yao_height = yao_canvas.height = window.innerHeight;
    yao_createParticles();
  }

  // 生成粒子
  function yao_createParticles() {
    var yao_count = Math.min(90, Math.floor((yao_width * yao_height) / 18000));
    yao_particles = [];
    for (var yao_i = 0; yao_i < yao_count; yao_i++) {
      yao_particles.push({
        x: Math.random() * yao_width,
        y: Math.random() * yao_height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.8
      });
    }
  }

  // 绘制并逐帧更新
  function yao_draw() {
    yao_ctx.clearRect(0, 0, yao_width, yao_height);

    for (var yao_i = 0; yao_i < yao_particles.length; yao_i++) {
      var yao_p = yao_particles[yao_i];

      yao_p.x += yao_p.vx;
      yao_p.y += yao_p.vy;
      if (yao_p.x < 0 || yao_p.x > yao_width) {
        yao_p.vx *= -1;
      }
      if (yao_p.y < 0 || yao_p.y > yao_height) {
        yao_p.vy *= -1;
      }

      yao_ctx.beginPath();
      yao_ctx.arc(yao_p.x, yao_p.y, yao_p.r, 0, Math.PI * 2);
      yao_ctx.fillStyle = 'rgba(138, 182, 255, 0.85)';
      yao_ctx.fill();

      // 近距离粒子之间连线
      for (var yao_j = yao_i + 1; yao_j < yao_particles.length; yao_j++) {
        var yao_q = yao_particles[yao_j];
        var yao_dx = yao_p.x - yao_q.x;
        var yao_dy = yao_p.y - yao_q.y;
        var yao_distance = Math.sqrt(yao_dx * yao_dx + yao_dy * yao_dy);

        if (yao_distance < yao_linkDistance) {
          var yao_alpha = 0.16 * (1 - yao_distance / yao_linkDistance);
          yao_ctx.beginPath();
          yao_ctx.moveTo(yao_p.x, yao_p.y);
          yao_ctx.lineTo(yao_q.x, yao_q.y);
          yao_ctx.strokeStyle = 'rgba(77, 208, 225, ' + yao_alpha.toFixed(3) + ')';
          yao_ctx.lineWidth = 1;
          yao_ctx.stroke();
        }
      }
    }

    requestAnimationFrame(yao_draw);
  }

  window.addEventListener('resize', yao_resize);
  yao_resize();
  yao_draw();
})();
