/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/xfwl.git
 * 描述：演示站公众号口令门禁（一期固定口令版，纯前端实现，仅挡普通访客；二期可替换为 hub/demo-gate 公共 SDK 的 B1 服务端校验）
 * 说明：统一访问码 itxinfei 写在前端 JS 中，F12 可见，不具备真正保密性，禁止存放任何敏感信息。
 *      各站可用 <script data-demo-code="xxx"> 覆盖默认码；公众号关键词自动回复统一回 itxinfei。
 *      维护：源文件为 xfwl-admin-ui-vue3/scripts/demo-gate/demo-auth.js，改完执行 scripts/demo-gate/apply.ps1 同步到 docs/demo/admin。
 * 2026-12-08 新增 · 链接带码自动放行：?code=itxinfei（短写法 ?k=）点开即过门禁，参数自动从地址栏抹掉；
 *      仅本地固定码模式生效，码不匹配照常弹门禁；大小写不敏感。
 */
(function () {
  'use strict';

  // ===== 配置：优先读取 <script data-*>，缺省回退到 xfwl / 统一码 itxinfei =====
  var current = document.currentScript || document.querySelector('script[data-demo-project]');
  var dataset = (current && current.dataset) || {};
  var PROJECT = String(dataset.demoProject || 'xfwl').toLowerCase();
  var QR_SRC = dataset.demoQrcode || './images/qrcode/mp-account-qrcode.jpg';
  var SITE_TITLE = dataset.demoTitle || '心飞系列演示';
  var MP_NAME = dataset.demoMpName || '心飞为你飞';
  var CODE = String(dataset.demoCode || 'itxinfei').trim(); // 全站统一演示口令，可被 data-demo-code 覆盖
  var TTL_MS = 12 * 60 * 60 * 1000; // 网页会话有效期 12 小时

  var STORAGE_KEY = 'xinfei:demo:gate:' + PROJECT;

  function readSession() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.exp || s.exp <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  function verifyCode(input) {
    return String(input || '').trim().toLowerCase() === CODE.toLowerCase();
  }

  // ===== URL 带码自动放行（2026-12-08）=====
  // 公众号回复里的演示链接带 ?code=itxinfei（短写法 ?k=itxinfei），点开即自动通过门禁，
  // 不用再复制粘贴。命中后写 12h 会话、把参数从地址栏抹掉，然后直接放行（不 reload），
  // 隐私模式写不了 localStorage 时本次页面也能进；码不匹配按普通访问照常弹门禁。
  function urlCode() {
    try {
      var q = new URLSearchParams(location.search);
      var v = q.get('code') || q.get('k') || '';
      if (!v && location.hash) {
        var i = location.hash.indexOf('?');
        if (i > -1) {
          var hq = new URLSearchParams(location.hash.slice(i + 1));
          v = hq.get('code') || hq.get('k') || '';
        }
      }
      return v;
    } catch (e) { return ''; }
  }

  function stripUrlCode() {
    try {
      if (!window.history || !history.replaceState) return;
      var u = new URL(location.href);
      u.searchParams.delete('code');
      u.searchParams.delete('k');
      var i = u.hash.indexOf('?');
      if (i > -1) {
        var hq = new URLSearchParams(u.hash.slice(i + 1));
        hq.delete('code');
        hq.delete('k');
        var rest = hq.toString();
        u.hash = u.hash.slice(0, i) + (rest ? '?' + rest : '');
      }
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) { /* 不支持时保留原地址，不影响放行 */ }
  }

  function unlockFromUrl() {
    var v = urlCode();
    if (!v) return false;
    stripUrlCode();
    if (!verifyCode(v)) return false;
    var now = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        token: 'url-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 10),
        project: PROJECT,
        loginAt: now,
        exp: now + TTL_MS
      }));
    } catch (e) { /* 隐私模式等无法写存储时，本次页面仍放行 */ }
    return true;
  }

  // 会话有效，或链接自带正确访问码：不注入任何 UI，直接放行让宿主应用挂载
  var fromUrl = unlockFromUrl();
  if (readSession() || fromUrl) return;

  // 解析二维码为绝对地址（相对当前脚本，避免页面无尾斜杠时解析偏差）
  var qrSrc = QR_SRC;
  try {
    if (current && current.src) qrSrc = new URL(QR_SRC, current.src).href;
  } catch (e) { /* 保留相对路径 */ }

  var root = document.documentElement;
  root.classList.add('da-locked');

  var style = document.createElement('style');
  style.textContent = [
    'html.da-locked,html.da-locked body{overflow:hidden;}',
    '.da-mask{position:fixed;inset:0;z-index:2147483647;overflow-y:auto;overflow-x:hidden;display:flex;justify-content:center;padding:24px 16px;box-sizing:border-box;background:rgba(15,23,42,.14);-webkit-backdrop-filter:blur(2px) saturate(104%);backdrop-filter:blur(2px) saturate(104%);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;}',
    '.da-mask--boot{background:#f4f6fb;-webkit-backdrop-filter:none;backdrop-filter:none;}',
    '.da-card{width:100%;max-width:420px;min-width:0;flex:0 1 auto;margin:auto;background:#fff;border:1px solid rgba(255,255,255,.7);border-radius:14px;box-shadow:0 24px 60px rgba(8,14,24,.30),0 2px 6px rgba(8,14,24,.10);padding:28px 28px 24px;box-sizing:border-box;}',
    '.da-brand{display:flex;align-items:center;gap:10px;margin-bottom:18px;}',
    '.da-brand__logo{width:34px;height:34px;border-radius:8px;background:#1f4ed8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;flex:0 0 auto;}',
    '.da-brand__name{font-size:14px;font-weight:600;color:#14181f;overflow-wrap:break-word;}',
    '.da-title{margin:0 0 6px;font-size:20px;font-weight:700;color:#14181f;text-align:center;overflow-wrap:break-word;}',
    '.da-sub{margin:0 0 18px;font-size:13px;line-height:1.6;color:#646d79;text-align:center;overflow-wrap:break-word;}',
    '.da-qr{display:flex;flex-direction:column;align-items:center;gap:8px;margin:0 0 18px;}',
    '.da-qr__img{width:188px;max-width:100%;height:auto;object-fit:contain;border:1px solid #e6e8eb;border-radius:10px;padding:8px;background:#fff;box-sizing:border-box;}',
    '.da-qr__name{font-size:13px;color:#3d4650;font-weight:600;}',
    '.da-qr__fallback{display:none;font-size:12px;color:#d93026;}',
    '.da-steps{margin:0 0 18px;padding:14px 16px;background:#f5f7fb;border-radius:10px;list-style:none;}',
    '.da-steps li{font-size:13px;line-height:1.9;color:#3d4650;}',
    '.da-steps b{color:#1f4ed8;font-weight:600;}',
    '.da-field{margin-bottom:12px;}',
    '.da-input{width:100%;height:44px;box-sizing:border-box;padding:0 14px;font-size:15px;color:#14181f;border:1px solid #cfd4db;border-radius:8px;outline:none;transition:border-color .15s,box-shadow .15s;}',
    '.da-input:focus{border-color:#1f4ed8;box-shadow:0 0 0 3px rgba(31,78,216,.12);}',
    '.da-input.is-error{border-color:#d93026;box-shadow:0 0 0 3px rgba(217,48,38,.10);}',
    '.da-error{display:none;margin:0 0 10px;font-size:12.5px;color:#d93026;}',
    '.da-error.is-show{display:block;}',
    '.da-btn{width:100%;height:46px;border:0;border-radius:8px;background:#1f4ed8;color:#fff;font-size:15px;font-weight:600;cursor:pointer;transition:background .15s;}',
    '.da-btn:hover{background:#1a42bd;}',
    '.da-btn:active{background:#173aa6;}',
    '.da-btn:disabled{opacity:.6;cursor:not-allowed;}',
    '.da-foot{margin:14px 0 0;font-size:12px;color:#9aa3af;text-align:center;line-height:1.6;}',
    '.da-shake{animation:da-shake .3s ease;}',
    '@keyframes da-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '@media (max-width:480px){.da-mask{padding:12px 12px 0;align-items:flex-end;}.da-card{margin:0;padding:20px 16px 16px;border-radius:14px;max-height:calc(100vh - 24px);overflow-y:auto;}.da-brand{margin-bottom:12px;}.da-title{font-size:18px;}.da-sub{margin-bottom:12px;font-size:12.5px;}.da-qr{margin-bottom:12px;gap:6px;}.da-qr__img{width:140px;height:140px;padding:6px;}.da-qr__name{font-size:12.5px;}.da-steps{margin-bottom:12px;padding:10px 12px;}.da-steps li{font-size:12.5px;line-height:1.75;}.da-input{height:42px;font-size:14px;}.da-btn{height:44px;}.da-foot{margin-top:10px;font-size:11.5px;}}'
  ].join('\n');
  document.head.appendChild(style);

  var mask = document.createElement('div');
  mask.className = 'da-mask da-mask--boot';
  mask.id = 'demo-auth-mask';
  mask.setAttribute('role', 'dialog');
  mask.setAttribute('aria-modal', 'true');
  mask.setAttribute('aria-label', '演示访问验证');
  mask.innerHTML =
    '<div class="da-card">' +
      '<div class="da-brand"><span class="da-brand__logo">心</span><span class="da-brand__name">' + SITE_TITLE + ' · 演示访问</span></div>' +
      '<h1 class="da-title">演示环境访问验证</h1>' +
      '<p class="da-sub">为防止演示地址被随意传播，请扫码关注公众号获取访问口令</p>' +
      '<div class="da-qr">' +
        '<img class="da-qr__img" src="' + qrSrc + '" alt="公众号「' + MP_NAME + '」二维码" />' +
        '<span class="da-qr__name">微信扫码关注「' + MP_NAME + '」</span>' +
        '<span class="da-qr__fallback">二维码加载失败，请联系管理员</span>' +
      '</div>' +
      '<ol class="da-steps">' +
        '<li>1. 微信扫码关注公众号 <b>' + MP_NAME + '</b></li>' +
        '<li>2. 在公众号发送项目名 <b>' + PROJECT + '</b>（或「心飞物流」）获取口令</li>' +
        '<li>3. 复制公众号回复的口令，填入下方</li>' +
      '</ol>' +
      '<div class="da-field"><input class="da-input" id="da-code" type="text" maxlength="32" autocomplete="off" placeholder="请输入演示口令" aria-label="演示口令" /></div>' +
      '<p class="da-error" id="da-error">口令不正确，请确认公众号回复后重试</p>' +
      '<button class="da-btn" id="da-submit" type="button">进入演示</button>' +
      '<p class="da-foot">口令由公众号自动回复，仅用于演示访问控制<br/>演示数据为模拟数据，请勿录入真实业务信息</p>' +
    '</div>';
  // 挂到 <html> 下并全屏覆盖，避免宿主应用 body 渲染造成闪烁
  root.appendChild(mask);

  // 门禁浮在真实登录页之上：等登录页渲染完成再撤掉纯色底，露出模糊背景
  (function revealBackdrop() {
    var waited = 0;
    (function check() {
      waited += 60;
      if (document.querySelector('.login-page') || waited >= 4000) {
        mask.classList.remove('da-mask--boot');
        return;
      }
      setTimeout(check, 60);
    })();
  })();

  var qrImg = mask.querySelector('.da-qr__img');
  var qrFallback = mask.querySelector('.da-qr__fallback');
  qrImg.addEventListener('error', function () {
    qrImg.style.display = 'none';
    qrFallback.style.display = 'block';
  });

  var input = mask.querySelector('#da-code');
  var err = mask.querySelector('#da-error');
  var btn = mask.querySelector('#da-submit');
  var card = mask.querySelector('.da-card');

  function showError(msg) {
    err.textContent = msg || '口令不正确，请确认公众号回复后重试';
    err.classList.add('is-show');
    input.classList.add('is-error');
    card.classList.remove('da-shake');
    void card.offsetWidth; // 重启动画
    card.classList.add('da-shake');
    input.focus();
    input.select();
  }

  function submit() {
    var val = input.value;
    if (!val.trim()) { showError('请输入口令'); return; }
    btn.disabled = true;
    btn.textContent = '验证中…';
    // 本地校验瞬时完成，短暂延时让按钮态可见
    setTimeout(function () {
      if (verifyCode(val)) {
        var now = Date.now();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            token: 'local-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 10),
            project: PROJECT,
            loginAt: now,
            exp: now + TTL_MS
          }));
        } catch (e) { /* 隐私模式等无法写存储时，仍放行本次会话 */ }
        root.classList.remove('da-locked');
        if (mask.parentNode) mask.parentNode.removeChild(mask);
        location.reload();
      } else {
        btn.disabled = false;
        btn.textContent = '进入演示';
        showError();
      }
    }, 120);
  }

  btn.addEventListener('click', submit);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
  });
  input.addEventListener('input', function () {
    err.classList.remove('is-show');
    input.classList.remove('is-error');
  });

  setTimeout(function () { input.focus(); }, 60);

  // 焦点锁在弹层内：Tab / Shift+Tab 不会跑到背景登录页
  mask.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var items = mask.querySelectorAll('input,button,a[href],[tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // 调试/退出：浏览器控制台执行 DemoAuth.logout() 可清除会话并刷新
  window.DemoAuth = {
    project: PROJECT,
    mode: 'local',
    logout: function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      location.reload();
    }
  };
})();