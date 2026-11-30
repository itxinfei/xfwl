/* 心飞物流TMS 客户端 · 登录/验证码 API */
import { request, BASE_URL } from '../request/index.js';
import { isDemo } from '../../demo/mock.js';

/** 演示模式下的本地验证码图（SVG data URI，不依赖任何网络） */
const demoCaptcha = (() => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40">'
    + '<rect width="120" height="40" fill="#F2F3F5"/>'
    + '<text x="60" y="27" font-size="19" font-family="Verdana,Geneva,sans-serif" fill="#1F2329" text-anchor="middle" letter-spacing="4">8462</text>'
    + '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
})();

/** 验证码图片地址（直接用 img src） */
export const captchaUrl = (key) => {
  if (isDemo()) return demoCaptcha;
  return `${BASE_URL}/auth/anno/captcha?key=${key}`;
};

/** 账号+验证码登录（POST /auth/anno/login） */
export const login = (data) => request({ url: '/auth/anno/login', method: 'POST', data });
