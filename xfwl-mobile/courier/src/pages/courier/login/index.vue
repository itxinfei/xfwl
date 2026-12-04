<template>
  <view class="page login-page">
    <!-- 品牌区：mark + 端名 + slogan（中性浅底，品牌色克制） -->
    <view class="login-brand">
      <view class="login-mark">
        <image class="login-mark-icon" src="/static/logo-mark.png" mode="aspectFit" />
      </view>
      <view class="login-end">心飞快递员</view>
      <view class="login-slogan">心飞物流，让货运更简单</view>
    </view>

    <!-- 表单卡 -->
    <view class="login-card">
      <!-- #ifdef H5 -->
      <h1 class="login-title">欢迎回来</h1>
      <!-- #endif -->
      <!-- #ifndef H5 -->
      <view class="login-title" role="heading" aria-level="1">欢迎回来</view>
      <!-- #endif -->
      <view class="login-sub">请登录账号，开启高效配送服务</view>

      <u-form ref="formRef" :model="form" :rules="loginRules" errorType="none">
        <FormField prop="account" :borderBottom="false">
          <view class="field" id="field-account">
            <u--input v-model="form.account" placeholder="请输入账号" clearable prefixIcon="account" />
          </view>
        </FormField>
        <FormField prop="password" :borderBottom="false">
          <view class="field" id="field-password">
            <u--input v-model="form.password" placeholder="请输入密码" type="password" clearable prefixIcon="lock" />
          </view>
        </FormField>
        <FormField prop="code" :borderBottom="false">
          <view class="field field-captcha" id="field-code">
            <u--input v-model="form.code" placeholder="输入验证码" class="captcha-input" />
            <image class="captcha-img" :src="captchaUrl" mode="aspectFill" @click="refreshCaptcha" />
          </view>
        </FormField>
      </u-form>

      <view class="field-remember" @click="remember = !remember">
        <view class="remember-box" :class="{ on: remember }">
          <u-icon v-if="remember" name="checkmark" color="var(--c-primary-on)" size="12"></u-icon>
        </view>
        <text class="remember-text">记住账号</text>
      </view>

      <u-button
        class="login-btn"
        type="primary"
        shape="circle"
        :text="loading ? '登录中…' : '登 录'"
        :loading="loading"
        :disabled="loading"
        @click="onLogin"
      />
      <view v-if="loginError" class="login-error t-aux" role="alert">{{ loginError }}</view>

      <view class="login-agree">登录即代表同意《用户协议》和《隐私政策》</view>
    </view>

    <view class="login-footer">心飞快递员</view>
  </view>
</template>

<script setup lang="ts">
// 登录页：复用 courier 端鉴权接口与用户 store，登录成功后跳快递员首页
import { ref, reactive } from 'vue'
import FormField from '@/components/FormField.vue'
import { firstValidateError, focusField } from '@/common/ui-form.js'
import { loginApi, captchaSrc } from '@/common/api/courier'
import { TENANT_CODE } from '@/common/config'
import { useUserStore } from '@/common/store/user'

const form = reactive({ account: '', password: '', code: '' })
const formRef = ref<any>(null)
const loginRules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
}
const key = ref('')
const loading = ref(false)
const loginError = ref('')
const userStore = useUserStore()
const captchaUrl = ref('')

// 记住账号（《70》§3.4.1）：成功登录后保留账号，下次自动回填
const REMEMBER_KEY = 'xfwl_remember_account'
const remember = ref(false)
const savedAccount = uni.getStorageSync(REMEMBER_KEY)
if (savedAccount) {
  form.account = savedAccount
  remember.value = true
}

// 刷新验证码：生成唯一 key 拼到验证码地址
function refreshCaptcha() {
  key.value = 'cap_' + Date.now() + '_' + Math.floor(Math.random() * 10000)
  captchaUrl.value = captchaSrc(key.value)
}
refreshCaptcha()

async function onLogin() {
  try {
    await formRef.value?.validate()
  } catch (err: any) {
    const first = firstValidateError(err)
    loginError.value = first.message
    uni.showToast({ title: first.message, icon: 'none' })
    focusField(first.field)
    return
  }
  if (loading.value) return // 连点幂等守卫
  loginError.value = ''
  loading.value = true
  try {
    // 登录返回归一化后的 data：{ token:{token}, user }
    const res = await loginApi({
      account: form.account,
      password: form.password,
      key: key.value,
      code: form.code,
      tenantCode: TENANT_CODE,
    })
    const token = (res && res.token && res.token.token) || (res && res.token)
    if (!token) {
      loginError.value = '登录失败：服务未返回凭证，请稍后重试'
      uni.showToast({ title: loginError.value, icon: 'none' })
      refreshCaptcha()
      return
    }
    userStore.setToken(token)
    if (res.user) userStore.setUserInfo(res.user)
    if (remember.value) uni.setStorageSync(REMEMBER_KEY, form.account)
    else uni.removeStorageSync(REMEMBER_KEY)
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      // 快递员首页是 tabBar，用 switchTab
      uni.switchTab({ url: '/pages/courier/home/index' })
    }, 600)
  } catch (e: any) {
    const msg = String((e && (e.message || e.msg)) || '')
    loginError.value = /验证码|captcha/i.test(msg)
      ? '验证码错误或已过期，请重新输入'
      : '账号或密码不正确，请核对后重试'
    uni.showToast({ title: loginError.value, icon: 'none' })
    refreshCaptcha()
    form.code = ''
  } finally {
    loading.value = false
  }
}
// 演示站浏览器标题由构建环境注入（仅 H5 生效，生产构建不执行）
// #ifdef H5
if (import.meta.env.VITE_DEMO === 'true' && import.meta.env.VITE_DEMO_TITLE) {
  const demoTitle = import.meta.env.VITE_DEMO_TITLE as string
  setTimeout(function () { document.title = demoTitle }, 300)
}
// #endif
</script>

<style lang="scss" scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  background: var(--c-bg);
}
.login-brand {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--s-13) + env(safe-area-inset-top));
  display: flex;
  flex-direction: column;
  align-items: center;
}
.login-mark {
  width: var(--sz-120);
  height: var(--sz-120);
  border-radius: var(--r-lg);
  background: var(--c-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 var(--s-5) var(--s-10) rgba(204, 0, 41, 0.24);
  animation: mark-in var(--dur-slow, 420ms) var(--ease-spring, cubic-bezier(.34,1.4,.5,1)) both;
}
.login-mark-icon {
  width: var(--sz-72);
  height: var(--sz-72);
}
@keyframes mark-in {
  from { opacity: 0; transform: scale(.7) rotate(-6deg); }
  to   { opacity: 1; transform: scale(1) rotate(0); }
}
.login-end {
  margin-top: var(--s-4);
  color: var(--c-text-1);
  font-size: var(--f-title);
  font-weight: 700;
  letter-spacing: 1rpx;
}
.login-slogan {
  margin-top: var(--s-2);
  color: var(--c-text-3);
  font-size: var(--f-aux);
}
.login-card {
  position: relative;
  z-index: 1;
  margin: var(--s-8) var(--s-5) 0;
  background: var(--c-surface);
  border: 1rpx solid var(--c-border);
  border-radius: var(--r-lg);
  padding: var(--s-8) var(--s-6) var(--s-6);
  box-shadow: var(--shadow-card);
  animation: card-up var(--dur-med, 280ms) var(--ease-out, cubic-bezier(.16,1,.3,1)) both;
}
@keyframes card-up {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: none; }
}
.login-title {
  margin: 0;
  font-size: var(--f-title);
  font-weight: 700;
  color: var(--c-text-1);
}
.login-sub {
  margin-top: var(--s-1);
  font-size: var(--f-aux);
  color: var(--c-text-3);
}
.field {
  margin-top: var(--s-5);
  height: var(--sz-92);
  background: var(--c-fill-1);
  border: 1rpx solid transparent;
  border-radius: var(--r-md);
  padding: 0 var(--s-5);
  display: flex;
  align-items: center;
  transition: background-color 150ms ease, box-shadow 150ms ease;
}
.field:focus-within {
  background: var(--c-surface);
  box-shadow: 0 0 0 2rpx var(--c-primary-light);
}
.field-captcha {
  padding-right: var(--s-3);
}
.captcha-input {
  flex: 1;
}
.captcha-img {
  width: var(--sz-200);
  height: var(--sz-72);
  border-radius: var(--r-sm);
  flex-shrink: 0;
}
.login-btn { margin-top: var(--s-8); }
.login-error {
  margin-top: var(--s-3);
  color: var(--c-error);
  text-align: center;
}
.field-remember {
  margin-top: var(--s-5);
  display: flex;
  align-items: center;
}
.remember-box {
  width: var(--sz-34);
  height: var(--sz-34);
  border-radius: 50%;
  border: 2rpx solid var(--c-text-4);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--s-3);
  transition: all 150ms var(--ease-spring, cubic-bezier(.34,1.4,.5,1));
}
.remember-box.on {
  background: var(--c-primary);
  border-color: var(--c-primary);
}
.remember-text {
  font-size: var(--f-aux);
  color: var(--c-text-3);
}
.login-agree {
  margin-top: var(--s-6);
  text-align: center;
  color: var(--c-text-3);
  font-size: var(--f-tip);
}
.login-footer {
  position: relative;
  z-index: 1;
  margin-top: var(--s-9);
  padding-bottom: var(--s-10);
  text-align: center;
  color: var(--c-text-3);
  font-size: var(--f-tip);
}
</style>
