// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 登录页脚本：表单校验、图形验证码（canvas）、token 保存与回跳

(function () {
  'use strict';

  var yao_code = '';
  var yao_canvas = document.getElementById('yao_loginCaptcha');
  var yao_ctx = yao_canvas.getContext('2d');
  var yao_tip = document.getElementById('yao_loginTip');

  function yao_randomCode() {
    var yao_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var yao_result = '';
    for (var yao_i = 0; yao_i < 4; yao_i++) {
      yao_result += yao_chars.charAt(Math.floor(Math.random() * yao_chars.length));
    }
    return yao_result;
  }

  function yao_drawCaptcha() {
    yao_code = yao_randomCode();
    yao_ctx.clearRect(0, 0, 118, 38);
    yao_ctx.fillStyle = '#fafafa';
    yao_ctx.fillRect(0, 0, 118, 38);
    // 干扰线
    for (var yao_i = 0; yao_i < 4; yao_i++) {
      yao_ctx.strokeStyle = 'rgba(194,12,12,' + (0.12 + Math.random() * 0.15) + ')';
      yao_ctx.beginPath();
      yao_ctx.moveTo(Math.random() * 118, Math.random() * 38);
      yao_ctx.lineTo(Math.random() * 118, Math.random() * 38);
      yao_ctx.stroke();
    }
    // 字符
    for (var yao_j = 0; yao_j < yao_code.length; yao_j++) {
      yao_ctx.save();
      yao_ctx.font = 'bold ' + (20 + Math.random() * 4) + 'px Arial';
      yao_ctx.fillStyle = ['#c20c0c', '#333333', '#8a4a4a', '#2b5c8a'][yao_j % 4];
      yao_ctx.translate(14 + yao_j * 24, 26);
      yao_ctx.rotate((Math.random() - 0.5) * 0.3);
      yao_ctx.fillText(yao_code.charAt(yao_j), 0, 0);
      yao_ctx.restore();
    }
    console.log('[登录] 验证码已刷新');
  }

  yao_canvas.addEventListener('click', yao_drawCaptcha);
  yao_drawCaptcha();

  document.getElementById('yao_loginForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    var yao_username = (document.getElementById('yao_loginUser').value || '').trim();
    var yao_password = document.getElementById('yao_loginPwd').value || '';
    var yao_inputCode = (document.getElementById('yao_loginCode').value || '').trim().toUpperCase();

    if (!yao_username) {
      yao_tip.className = 'yao_form_tip yao_form_err';
      yao_tip.textContent = '请输入用户名';
      return;
    }
    if (yao_password.length < 6) {
      yao_tip.className = 'yao_form_tip yao_form_err';
      yao_tip.textContent = '密码长度不能少于 6 位';
      return;
    }
    if (yao_inputCode !== yao_code) {
      yao_tip.className = 'yao_form_tip yao_form_err';
      yao_tip.textContent = '验证码错误，请重新输入';
      yao_drawCaptcha();
      return;
    }

    var yao_btn = document.getElementById('yao_loginBtn');
    yao_btn.disabled = true;
    yao_tip.className = 'yao_form_tip';
    yao_tip.textContent = '登录中…';

    window.yao_api('/user/login', { method: 'POST', body: { username: yao_username, password: yao_password } })
      .then(function (yao_data) {
        window.yao_setAuth(yao_data.token, yao_data.user);
        yao_tip.className = 'yao_form_tip yao_form_ok';
        yao_tip.textContent = '登录成功，正在跳转…';
        window.yao_toast('欢迎回来，' + (yao_data.user.nickname || yao_data.user.username));
        var yao_redirect = new URLSearchParams(location.search).get('redirect') || 'index.html';
        setTimeout(function () {
          location.href = yao_redirect;
        }, 500);
      })
      .catch(function (yao_err) {
        console.error('[登录] 失败', yao_err.message);
        yao_tip.className = 'yao_form_tip yao_form_err';
        yao_tip.textContent = yao_err.message;
        yao_btn.disabled = false;
        yao_drawCaptcha();
      });
  });
})();
