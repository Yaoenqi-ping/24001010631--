// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 注册页脚本：用户名/密码/邮箱表单校验、图形验证码、注册后自动登录

(function () {
  'use strict';

  var yao_code = '';
  var yao_canvas = document.getElementById('yao_regCaptcha');
  var yao_ctx = yao_canvas.getContext('2d');
  var yao_tip = document.getElementById('yao_regTip');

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
    for (var yao_i = 0; yao_i < 4; yao_i++) {
      yao_ctx.strokeStyle = 'rgba(194,12,12,' + (0.12 + Math.random() * 0.15) + ')';
      yao_ctx.beginPath();
      yao_ctx.moveTo(Math.random() * 118, Math.random() * 38);
      yao_ctx.lineTo(Math.random() * 118, Math.random() * 38);
      yao_ctx.stroke();
    }
    for (var yao_j = 0; yao_j < yao_code.length; yao_j++) {
      yao_ctx.save();
      yao_ctx.font = 'bold ' + (20 + Math.random() * 4) + 'px Arial';
      yao_ctx.fillStyle = ['#c20c0c', '#333333', '#8a4a4a', '#2b5c8a'][yao_j % 4];
      yao_ctx.translate(14 + yao_j * 24, 26);
      yao_ctx.rotate((Math.random() - 0.5) * 0.3);
      yao_ctx.fillText(yao_code.charAt(yao_j), 0, 0);
      yao_ctx.restore();
    }
  }

  yao_canvas.addEventListener('click', yao_drawCaptcha);
  yao_drawCaptcha();

  function yao_showTip(yao_msg, yao_ok) {
    yao_tip.className = 'yao_form_tip ' + (yao_ok ? 'yao_form_ok' : 'yao_form_err');
    yao_tip.textContent = yao_msg;
  }

  document.getElementById('yao_regForm').addEventListener('submit', function (yao_e) {
    yao_e.preventDefault();
    var yao_username = (document.getElementById('yao_regUser').value || '').trim();
    var yao_nickname = (document.getElementById('yao_regNick').value || '').trim();
    var yao_email = (document.getElementById('yao_regEmail').value || '').trim();
    var yao_password = document.getElementById('yao_regPwd').value || '';
    var yao_password2 = document.getElementById('yao_regPwd2').value || '';
    var yao_inputCode = (document.getElementById('yao_regCode').value || '').trim().toUpperCase();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(yao_username)) {
      yao_showTip('用户名需为 3-20 位字母、数字或下划线');
      return;
    }
    if (yao_email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(yao_email)) {
      yao_showTip('邮箱格式不正确');
      return;
    }
    if (yao_password.length < 6) {
      yao_showTip('密码长度不能少于 6 位');
      return;
    }
    if (yao_password !== yao_password2) {
      yao_showTip('两次输入的密码不一致');
      return;
    }
    if (yao_inputCode !== yao_code) {
      yao_showTip('验证码错误，请重新输入');
      yao_drawCaptcha();
      return;
    }

    var yao_btn = document.getElementById('yao_regBtn');
    yao_btn.disabled = true;
    yao_showTip('注册中…', true);

    window.yao_api('/user/register', {
      method: 'POST',
      body: { username: yao_username, password: yao_password, nickname: yao_nickname, email: yao_email }
    })
      .then(function (yao_data) {
        window.yao_setAuth(yao_data.token, yao_data.user);
        yao_showTip('注册成功，正在进入个人中心…', true);
        window.yao_toast('注册成功，欢迎加入云村');
        setTimeout(function () {
          location.href = 'profile.html';
        }, 600);
      })
      .catch(function (yao_err) {
        console.error('[注册] 失败', yao_err.message);
        yao_showTip(yao_err.message);
        yao_btn.disabled = false;
        yao_drawCaptcha();
      });
  });
})();
