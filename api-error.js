
(function (global) {
    'use strict';

    var DEFAULT_CODE = 'NET_E001';
    var DEFAULT_MSG = '网络异常，请检查网络后重试。';


    var USER_HINTS = {
        SRV_001: '服务器繁忙，请稍后重试。',
        RATE_001: '操作过于频繁，请稍后再试。',
        RATE_002: '发帖太频繁，请稍后再试。',
        RATE_003: '回复太频繁，请稍后再试。',
        RATE_004: '发送太频繁，请稍候。',
        AUTH_S001: '登录已失效，请重新登录。',
        AUTH_S002: '登录已过期，请重新登录。',
        AUTH_S003: '请先登录。',
        SC_IMG_SUB_001: '请上传 jpeg / png / webp / gif，且不超过 6MB。',
        SC_IMG_SUB_002: '请先登录后再上传配件图片。',
        SC_IMG_SUB_003: '图片压缩失败，请换一张后重试。',
        SC_IMG_SUB_004: '待审核图片过多，请等管理员处理后再上传。',
        SC_IMG_SUB_005: '该投稿不存在或已处理。',
        SC_IMG_SUB_006: '审核操作无效。',
        SC_IMG_SUB_007: '该投稿已经审核过。',
        ANN_001: '请填写公告标题和提示内容。',
        ANN_404: '该公告不存在或已删除。',
        AUTH_S004: '用户不存在。',
        AUTH_F001: '需要舰队成员权限才能使用此功能。',
        AUTH_L001: '邮箱或密码不正确。',
        AUTH_L002: '请填写邮箱和密码。',
        AUTH_R001: '请填写绑定 ID、邮箱和密码。',
        AUTH_R002: '密码至少需要 6 位。',
        AUTH_R003: '请填写有效的邮箱地址。',
        AUTH_R004: '该邮箱已被注册，请直接登录或使用其他邮箱。',
        AUTH_R005: '该绑定 ID 已被使用，请更换或联系管理员。',
        AUTH_R006: '注册未通过校验，请确认绑定 ID 正确且 RSI 公民页可访问。',
        AUTH_R007: '未能读取自定义头像时将使用默认头像，登录后可再同步。',
        AUTH_R008: '绑定 ID 格式无效，请填写正确的 RSI Handle。',
        AUTH_R009: '该 Handle 不在注册白名单中。',
        AUTH_R010: '未找到该 RSI Handle，请确认绑定 ID 拼写正确。',
        AUTH_P001: '请填写有效的注册邮箱。',
        AUTH_P002: '请输入 6 位数字验证码。',
        AUTH_P003: '新密码至少需要 6 位。',
        AUTH_P004: '两次输入的新密码不一致。',
        AUTH_P005: '验证码不正确或已过期，请重新获取。',
        AUTH_P006: '验证失败，请重试。',
        AUTH_P007: '邮件服务未配置，请联系管理员。',
        AUTH_P008: '验证码发送失败，请稍后重试。',
        AUTH_P009: '发送过于频繁，请稍后再试。',
        AUTH_C001: '请填写当前密码与新密码。',
        AUTH_C002: '两次输入的新密码不一致。',
        AUTH_C003: '新密码至少需要 6 位。',
        AUTH_C004: '新密码不能与当前密码相同。',
        AUTH_C005: '当前密码不正确。',
        AUTH_C006: '验证码不正确或已过期，请重新获取。',
        AUTH_C007: '验证码发送失败，请稍后重试。',
        AUTH_E001: '请填写完整信息。',
        AUTH_E002: '两次输入的新邮箱不一致。',
        AUTH_E003: '请填写有效的新邮箱地址。',
        AUTH_E004: '新邮箱不能与当前邮箱相同。',
        AUTH_E005: '该邮箱已被注册，请使用其他邮箱。',
        AUTH_E006: '验证码不正确或已过期，请重新获取。',
        AUTH_E007: '验证码发送失败，请稍后重试。',
        AUTH_H001: '尚未绑定 Handle。',
        AUTH_H002: 'RSI 资料同步失败，请稍后重试。',
        AUTH_H003: '未能读取 RSI 公民页 Biography，请确认 Biography 已保存并公开可见，稍后再试。',
        AUTH_H010: 'RSI 昵称已绑定，不可更换。',
        AUTH_H011: '请先获取验证码。',
        AUTH_H012: 'RSI 简介中的验证码不正确，请确认已保存 Biography 后再试。',
        OOPZ_001: 'OOPZ ID 格式无效（5–12 位数字）。',
        OOPZ_002: 'OOPZ ID 已绑定，无法自行更换，请联系管理员。',
        OOPZ_003: '未在 OOPZ 语音频道找到该 ID，请先进语音频道并保持机器人在线。',
        OOPZ_004: '该 OOPZ ID 已被其他账号绑定。',
        OOPZ_005: '请先绑定 OOPZ ID 后再设置播报。',
        OOPZ_006: '请先在首页 OOPZ 设置里开启「语音提示」。',
        OOPZ_007: '你当前不在 OOPZ 语音频道，无法播报。',
        OOPZ_008: '暂无有效射击诸元，请先算出方位与射角。',
        OOPZ_009: 'OOPZ 机器人离线，稍后再试。',
        OOPZ_010: '请先开启射击播报。',
        OOPZ_011: '射击播报冷却中，约 3 秒后再试。',
        ADM_001: '需要管理员权限。',
        ADM_002: '需要超级管理员权限。',
        ADM_011: '进入管理系统前需完成邮箱二次验证。',
        ADM_012: '管理二次验证已失效，请重新验证。',
        ADM_013: '验证码发送失败，请稍后重试。',
        ADM_014: '请选择有效的验证期限（7 / 30 / 180 / 360 天）。',
        ADM_016: '炮兵助手权限名单含无效 Handle。',
        ARTY_004: '无炮兵助手权限，请使用本人已授权账号。',
        ARTY_007: '名单中含未注册网站用户，请先确认对方已注册。',
        CHK_001: '签到分部无效，请刷新页面后重试。',
        CHK_002: '拼图未对齐缺口，请重新拖动滑块到正确位置后再签到。',
        CHK_003: '今日已在本分部签过到。',
        CHK_004: '积分调整参数无效。',
        CHK_005: '补签参数无效，请检查日期与分部。',
        CHK_006: '不能为未来日期补签。',
        CHK_007: '该日期已在本分部签过到。',
        CHK_008: '请提供有效的分部与日期。',
        CHK_009: '请选择有效的签到分部。',
        CHK_010: '验证请求过于频繁，请稍后再试。',
        CHK_011: '验证码已失效，请点击「换一张」重新验证。',
        CHK_012: '签到验证图未配置，请联系管理员。',
        CHK_013: '当前不在签到开放时间内，请稍后再来。',
        CHK_014: '未满足 OOPZ 在线要求，请先进入语音频道并满足时长后再签到。',
        RSI_001: '暂时无法获取 RSI 服务器状态，请稍后刷新。',
        RSI_002: '暂时无法获取 RSI 资金统计，请稍后刷新。',
        RSI_E001: 'RSI 资料校验失败，请稍后重试。',
        RSI_CF001: '暂时无法访问 RSI 公民页，请稍后重试。',
        RSI_EDGE_MISSING: '服务器环境暂不支持 RSI 抓取，请联系管理员。',
        EXEC_001: '行政机库数据尚未同步，请稍后刷新。',
        IP_001: '服务器 IP 尚未上报。',
        BRG_004: '上报密钥无效。',
        MKT_011: '商品配图须为本地上传或站内配件图；自动配图无法写入外链，可点「上传替换」。',
        MKT_022: '当前交易状态不允许此操作。',
        MKT_023: '仅卖家可操作这笔订单。',
        MKT_024: '仅买家可确认完成交易。',
        MKT_025: '当前状态不能完成这笔交易。',
        MKT_026: '评分须为 1 到 5 星。',
        MKT_027: '评价内容过长。',
        MKT_028: '当前状态不能完成这笔交易。',
        MKT_029: '当前状态不能完成这笔交易。',
        MKT_033: '交易已开始，不能取消。',
        MKT_036: '仅已取消的订单可删除。',
        MKT_038: '仅超级管理员可在物品互换中使用积分。',
        MKT_039: '积分只能出现在互换的一侧。',
        MKT_040: '请填写有效的积分数。',
        MKT_041: 'USS 总部签到积分不足，无法完成互换。',
        MKT_042: '发布挂单前须先完成 RSI 绑定（验证公民 Handle）。',
        MKT_043: '无权限',
        MKT_044: '请填写下架理由',
        MKT_045: '交易已结束，无法继续发送。',
        MKT_046: '请填写聊天内容。',
        MKT_047: '聊天内容过长。',
        MKT_048: '发送过于频繁，请稍后再试。',
        MKT_049: '聊天记录不存在或已删除。',
        MKT_050: '仅超级管理员可在物品互换中发布礼物。',
        MKT_051: '礼物兑换内容无效。可填 HTTPS 官方兑换链接，或兑换码/说明文字。',
        MKT_052: '礼物只能填写在互换的给出一侧。',
        MKT_053: '换取礼物前请先在账户设置中验证邮箱。',
        MKT_054: '礼物兑换邮件发送失败，请稍后重试。',
        MKT_055: '该订单不是礼物互换。',
        MKT_056: '我方总数须不少于单次给出数量。',
        MKT_057: '礼物链接条数须与我方总数一致，且不可重复。',
        MKT_058: '仅超级管理员可发布抽奖。',
        MKT_059: '请选择开奖方式。',
        MKT_060: '奖品份数须为 1 到 500。',
        MKT_061: '请选择参与范围。',
        MKT_062: '参与消耗须为 0 到 100000 的整数。',
        MKT_063: '中奖概率须为 1 到 100 的整数。',
        MKT_064: '开奖时间须晚于当前至少 1 分钟。',
        MKT_065: '这不是抽奖挂单。',
        MKT_066: '该抽奖仅舰队成员可参与。',
        MKT_067: '你已抽中，不能再次参与。',
        MKT_068: '奖品已抽完。',
        MKT_069: '抽奖已开奖或已截止。',
        MKT_070: '你已参与，请等待开奖。',
        MKT_071: '签到积分不足，无法参与抽奖。',
        MKT_072: '抽奖请使用抽奖入口，不能按普通商品购买。',
        MKT_073: '发布者不能参与自己的抽奖。',
        MKT_074: '消息不存在或无法撤回。',
        MKT_075: '超过撤回时限（发送后 3 分钟内可撤回）。',
        MKT_076: '买卖双方各自只能评价一次。',
        AUTH_V002: '该邮箱已完成验证。',
        AUTH_V003: '验证码错误或过期。',
        AUTH_V004: '验证码发送失败。',
        VAL_001: '提交的信息有误，请检查后重试。',
        ANN_001: '公告标题和正文不能为空。',
        ANN_404: '公告不存在。',
        RES_404: '请求的内容不存在。',
        NET_E001: DEFAULT_MSG,
        NET_E502: '请求超时，请稍后重试。',
        NET_E503: '服务暂时不可用，请稍后重试。',
        NET_E504: '请求超时，请稍后重试。',
        REG_P001: '注册仍在处理中，请稍后在登录页尝试。',
        REG_P002: '注册任务已过期，请重新提交注册。',
    };

    function pickCode(data, httpStatus, fallbackCode) {
        if (data && typeof data.code === 'string' && data.code.trim()) {
            return data.code.trim();
        }
        if (httpStatus === 502 || httpStatus === 503 || httpStatus === 504) {
            return 'NET_E' + String(httpStatus);
        }
        if (fallbackCode) return String(fallbackCode);
        if (httpStatus === 401) return 'AUTH_S001';
        if (httpStatus === 403) return 'ADM_001';
        if (httpStatus === 404) return 'RES_404';
        if (httpStatus === 429) return 'RATE_001';
        if (httpStatus >= 500) return 'SRV_001';
        if (httpStatus >= 400) return 'VAL_001';
        return DEFAULT_CODE;
    }

    function userHintForCode(code) {
        var c = String(code || '').trim();
        return USER_HINTS[c] || '';
    }


    function formatUserError(code) {
        var c = String(code || DEFAULT_CODE).trim() || DEFAULT_CODE;
        return userHintForCode(c) || DEFAULT_MSG;
    }

    var REGISTER_HINTS = USER_HINTS;
    var LOGIN_HINTS = USER_HINTS;
    var FORGOT_PW_HINTS = USER_HINTS;

    function forgotPasswordHintForCode(code) {
        return userHintForCode(code);
    }

    function registerHintForCode(code) {
        return userHintForCode(code);
    }

    function loginHintForCode(code) {
        return userHintForCode(code);
    }

    function createApiError(httpStatus, data, fallbackCode) {
        var code = pickCode(data, httpStatus, fallbackCode);
        var err = new Error(formatUserError(code));
        err.code = code;
        err.httpStatus = httpStatus;
        if (data && typeof data === 'object') {
            if (data.cooldownSec != null) err.cooldownSec = data.cooldownSec;
            if (data.canChangeAt != null) err.canChangeAt = data.canChangeAt;
            if (data.action != null) err.action = data.action;
        }
        return err;
    }

    function looksLikeErrorCode(s) {
        return /^[A-Z][A-Z0-9_]{2,}$/.test(s) || /^错误代码：/.test(s);
    }


    function sanitizeUserMessage(input) {
        if (input == null) return formatUserError(DEFAULT_CODE);
        if (typeof input === 'object' && input.code) {
            return formatUserError(input.code);
        }
        if (typeof input === 'object' && input.message) {
            return sanitizeUserMessage(input.message);
        }
        var s = String(input).trim();
        if (!s) return formatUserError(DEFAULT_CODE);
        var m = s.match(/^错误代码：([A-Z0-9_]+)$/);
        if (m) return formatUserError(m[1]);
        if (/^[A-Z][A-Z0-9_]{2,}$/.test(s)) return formatUserError(s);
        if (looksLikeErrorCode(s)) return formatUserError(s);
        return s;
    }

    function makeError(code, extra) {
        var c = String(code || DEFAULT_CODE).trim() || DEFAULT_CODE;
        var err = new Error(formatUserError(c));
        err.code = c;
        if (extra && typeof extra === 'object') {
            Object.keys(extra).forEach(function (k) {
                err[k] = extra[k];
            });
        }
        return err;
    }

    var api = {
        DEFAULT_CODE: DEFAULT_CODE,
        USER_HINTS: USER_HINTS,
        pickCode: pickCode,
        userHintForCode: userHintForCode,
        formatUserError: formatUserError,
        makeError: makeError,
        registerHintForCode: registerHintForCode,
        loginHintForCode: loginHintForCode,
        forgotPasswordHintForCode: forgotPasswordHintForCode,
        createApiError: createApiError,
        sanitizeUserMessage: sanitizeUserMessage,
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    global.UssApiError = api;
})(typeof window !== 'undefined' ? window : global);
