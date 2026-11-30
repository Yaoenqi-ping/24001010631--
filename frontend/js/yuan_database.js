// 姓名：药恩祈 | 学号：24001010631 |
// 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
// 数据库连接测试页脚本：调用 /api/database/test 接口并展示结果

(function () {
  'use strict';

  var yuan_form = document.getElementById('yuan_db_form');
  var yuan_userInput = document.getElementById('yuan_db_user');
  var yuan_passwordInput = document.getElementById('yuan_db_password');
  var yuan_submitBtn = document.getElementById('yuan_db_submit');
  var yuan_statusBox = document.getElementById('yuan_db_status');

  // 展示提示信息
  function yuan_showStatus(yuan_type, yuan_message) {
    yuan_statusBox.className = 'yuan_db_status';
    if (yuan_type === 'success') {
      yuan_statusBox.classList.add('yuan_db_status--success');
    } else if (yuan_type === 'error') {
      yuan_statusBox.classList.add('yuan_db_status--error');
    }
    yuan_statusBox.textContent = yuan_message;
  }

  yuan_form.addEventListener('submit', function (yuan_event) {
    yuan_event.preventDefault();

    var yuan_payload = {
      user: yuan_userInput.value.trim(),
      password: yuan_passwordInput.value
    };

    if (!yuan_payload.user || !yuan_payload.password) {
      yuan_showStatus('error', '用户名和密码不能为空');
      console.error('[数据库连接测试] 用户名或密码为空');
      return;
    }

    console.log('[数据库连接测试] 请求参数：', yuan_payload);
    yuan_submitBtn.disabled = true;
    yuan_showStatus('loading', '正在连接数据库，请稍候...');

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(yuan_payload)
    })
      .then(function (yuan_response) {
        return yuan_response.json();
      })
      .then(function (yuan_result) {
        console.log('[数据库连接测试] 服务器返回：', yuan_result);

        if (yuan_result.code === 0) {
          var yuan_data = yuan_result.data || {};
          yuan_showStatus(
            'success',
            yuan_result.msg + '（MySQL 版本：' + yuan_data.version + '）'
          );
        } else {
          yuan_showStatus('error', yuan_result.msg);
          console.error('[数据库连接测试] 失败：', yuan_result.msg);
        }
      })
      .catch(function (yuan_error) {
        console.error('[数据库连接测试] 请求异常：', yuan_error);
        yuan_showStatus('error', '请求异常：' + yuan_error.message + '（请确认后端已启动）');
      })
      .finally(function () {
        yuan_submitBtn.disabled = false;
      });
  });
})();
