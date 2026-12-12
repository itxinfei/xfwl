/* 心飞物流TMS 客户端 · 登录/验证码 API */
import { request, BASE_URL } from '../request/index.js';
import { isDemo, demoCaptcha, checkDemoCaptcha } from '../../demo/mock.js';

/** 验证码图片地址（直接用 img src）；演示模式给本地生成的随机图 */
export const captchaUrl = (key) => {
  if (isDemo()) return demoCaptcha(key).src;
  return `${BASE_URL}/auth/anno/captcha?key=${key}`;
};

/** 账号+验证码登录（POST /auth/anno/login）；演示模式先校验手输验证码 */
export const login = (data) => {
  if (isDemo() && !checkDemoCaptcha(data && data.code)) {
    return Promise.reject(new Error('验证码错误'));
  }
  return request({ url: '/auth/anno/login', method: 'POST', data });
};
