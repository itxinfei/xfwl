/**
 * 心飞物流演示站 · 登录页预填（demo 层，不进入产品代码）
 * 账号密码预填 admin / 123456，验证码保持空白由访客手输。
 */
(function () {
  'use strict';
  var ACCOUNT = 'admin';
  var PASSWORD = '123456';
  var tries = 0;

  function setValue(input, value) {
    if (!input || input.value === value) { return; }
    var desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
    if (desc && desc.set) { desc.set.call(input, value); } else { input.value = value; }
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function fill() {
    tries++;
    var list = [];
    var all = document.querySelectorAll('input');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.type === 'hidden' || el.offsetParent === null) { continue; }
      list.push(el);
    }
    var password = null;
    for (var j = 0; j < list.length; j++) {
      if (list[j].type === 'password') { password = list[j]; break; }
    }
    var account = null;
    for (var k = 0; k < list.length; k++) {
      if (list[k] !== password && list[k].type !== 'password') { account = list[k]; break; }
    }
    if (account && password) {
      setValue(account, ACCOUNT);
      setValue(password, PASSWORD);
      addTip();
      if (tries < 12) { setTimeout(fill, 300); }
      return;
    }
    if (tries < 30) { setTimeout(fill, 200); }
  }

  function addTip() {
    if (document.querySelector('.demo-credential-tip')) { return; }
    var btn = document.querySelector('.login-btn');
    if (!btn || !btn.parentNode) { return; }
    var tip = document.createElement('div');
    tip.className = 'demo-credential-tip';
    tip.style.cssText = 'margin:12px 0 0;padding:10px 12px;border-radius:8px;background:#fff8e6;color:#8a5a00;font-size:12px;line-height:1.6;text-align:left;';
    tip.textContent = '在线演示环境 · 账号已填入 admin / 123456，验证码请照图输入，点「登录」进入。';
    btn.parentNode.insertBefore(tip, btn);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fill); }
  else { fill(); }
})();
