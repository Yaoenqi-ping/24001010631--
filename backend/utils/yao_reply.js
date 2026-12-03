// 姓名：药恩祈 | 学号：24001010631 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
// 统一响应工具：全部接口返回 { code, msg, data }

function yao_ok(yao_res, yao_msg, yao_data) {
  yao_res.json({ code: 0, msg: yao_msg || '操作成功', data: yao_data === undefined ? null : yao_data });
}

function yao_fail(yao_res, yao_msg, yao_code) {
  yao_res.json({ code: yao_code || 1, msg: yao_msg || '操作失败', data: null });
}

function yao_unauthorized(yao_res, yao_msg) {
  yao_res.status(401).json({ code: 401, msg: yao_msg || '未登录或登录已过期', data: null });
}

module.exports = { yao_ok, yao_fail, yao_unauthorized };
