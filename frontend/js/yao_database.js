// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 数据库连接测试页脚本：调用 /api/database/test 接口并展示结果

(function () {
  'use strict';

  var yao_form = document.getElementById('yao_db_form');
  var yao_userInput = document.getElementById('yao_db_user');
  var yao_passwordInput = document.getElementById('yao_db_password');
  var yao_submitBtn = document.getElementById('yao_db_submit');
  var yao_statusBox = document.getElementById('yao_db_status');

  // 展示提示信息
  function yao_showStatus(yao_type, yao_message) {
    yao_statusBox.className = 'yao_db_status';
    if (yao_type === 'success') {
      yao_statusBox.classList.add('yao_db_status--success');
    } else if (yao_type === 'error') {
      yao_statusBox.classList.add('yao_db_status--error');
    }
    yao_statusBox.textContent = yao_message;
  }

  yao_form.addEventListener('submit', function (yao_event) {
    yao_event.preventDefault();

    var yao_payload = {
      user: yao_userInput.value.trim(),
      password: yao_passwordInput.value
    };

    if (!yao_payload.user || !yao_payload.password) {
      yao_showStatus('error', '用户名和密码不能为空');
      console.error('[数据库连接测试] 用户名或密码为空');
      return;
    }

    console.log('[数据库连接测试] 请求参数：', yao_payload);
    yao_submitBtn.disabled = true;
    yao_showStatus('loading', '正在连接数据库，请稍候...');

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(yao_payload)
    })
      .then(function (yao_response) {
        return yao_response.json();
      })
      .then(function (yao_result) {
        console.log('[数据库连接测试] 服务器返回：', yao_result);

        if (yao_result.code === 0) {
          var yao_data = yao_result.data || {};
          yao_showStatus(
            'success',
            yao_result.msg + '（MySQL 版本：' + yao_data.version + '）'
          );
        } else {
          yao_showStatus('error', yao_result.msg);
          console.error('[数据库连接测试] 失败：', yao_result.msg);
        }
      })
      .catch(function (yao_error) {
        console.error('[数据库连接测试] 请求异常：', yao_error);
        yao_showStatus('error', '请求异常：' + yao_error.message + '（请确认后端已启动）');
      })
      .finally(function () {
        yao_submitBtn.disabled = false;
      });
  });
})();
