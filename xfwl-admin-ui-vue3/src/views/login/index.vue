<template>
  <div class="login-page">
    <div class="login-toolbar">
      <ThemeSwitcher />
      <LangSelect size="text-18px" />
    </div>

    <main class="login-layout">
      <!-- ============================================================
           左栏 · 品牌面板（对标成熟 TMS 登录页：网格底纹 + 物流主视觉 + 品牌 + 能力）
           分段：品牌锁定 → 物流主视觉 → 产品定位 → 核心能力三卡。
           主视觉为内联 SVG（随明暗主题着色、无外链）；只放真实功能，不堆经营数字。
           桌面三列、窄屏单列、移动端仅保留品牌条与标题。
           ============================================================ -->
      <aside class="lp-scene">
        <div class="lp-scene__inner">
          <div class="lp-scene__lockup">
            <img :src="logoMark" class="lp-scene__mark" alt="" />
            <span class="lp-scene__names">
              <span class="lp-scene__name">{{ t("login.brandName") }}</span>
              <span class="lp-scene__en">XINFEI LOGISTICS</span>
            </span>
          </div>

          <!-- 物流主题主视觉：本地生成的企业级 TMS 场景插画（货车/集装箱/航线/定位） -->
          <div class="lp-scene__hero">
            <img
              :src="loginHero"
              class="lp-scene__hero-img"
              alt="心飞物流运输协同场景：货车、集装箱与在途航线"
            />
          </div>

          <div class="lp-scene__head">
            <h1 class="lp-scene__title">{{ t("login.sceneTitle") }}</h1>
            <p class="lp-scene__desc">{{ t("login.sceneDesc") }}</p>
          </div>

          <ul class="lp-features">
            <li class="lp-feature">
              <span class="lp-feature__icon">
                <el-icon :size="20"><Document /></el-icon>
              </span>
              <div class="lp-feature__text">
                <h2 class="lp-feature__title">{{ t("login.cap.waybill") }}</h2>
                <p class="lp-feature__desc">{{ t("login.feature.waybill") }}</p>
              </div>
            </li>
            <li class="lp-feature">
              <span class="lp-feature__icon">
                <el-icon :size="20"><Position /></el-icon>
              </span>
              <div class="lp-feature__text">
                <h2 class="lp-feature__title">{{ t("login.cap.tracking") }}</h2>
                <p class="lp-feature__desc">{{ t("login.feature.tracking") }}</p>
              </div>
            </li>
            <li class="lp-feature">
              <span class="lp-feature__icon">
                <el-icon :size="20"><Wallet /></el-icon>
              </span>
              <div class="lp-feature__text">
                <h2 class="lp-feature__title">{{ t("login.cap.settlement") }}</h2>
                <p class="lp-feature__desc">{{ t("login.feature.settlement") }}</p>
              </div>
            </li>
          </ul>
        </div>
      </aside>

      <section class="login-form-zone">
        <div class="login-form-zone__body">
          <div class="login-card">
            <div class="login-card__inner">
              <transition name="fade-slide" mode="out-in">
                <div v-if="component === 'login'" key="login" class="login-card__form">
                  <h1 class="login-card__title">{{ t("login.title") }}</h1>

                  <el-form
                    ref="loginFormRef"
                    :model="loginFormData"
                    :rules="loginRules"
                    size="large"
                    label-position="top"
                    :validate-on-rule-change="false"
                  >
                    <el-form-item prop="username" :label="t('login.username')">
                      <el-input
                        v-model.trim="loginFormData.username"
                        :placeholder="t('login.usernamePlaceholder')"
                        :aria-label="t('login.usernamePlaceholder')"
                        :prefix-icon="UserIcon"
                        autocomplete="username"
                      />
                    </el-form-item>

                    <el-tooltip
                      :visible="isCapsLock"
                      :content="t('login.capsLock')"
                      placement="right"
                    >
                      <el-form-item prop="password" :label="t('login.password')">
                        <el-input
                          v-model.trim="loginFormData.password"
                          :placeholder="t('login.passwordPlaceholder')"
                          :aria-label="t('login.passwordPlaceholder')"
                          type="password"
                          show-password
                          autocomplete="current-password"
                          @keyup="checkCapsLock"
                          @keyup.enter="handleLoginSubmit"
                        />
                      </el-form-item>
                    </el-tooltip>

                    <el-form-item prop="captchaCode" :label="t('login.captchaCode')">
                      <div class="login-card__captcha-row">
                        <el-input
                          v-model.trim="loginFormData.captchaCode"
                          :placeholder="t('login.captchaPlaceholder')"
                          :aria-label="t('login.captchaPlaceholder')"
                          class="login-card__captcha-input"
                          autocomplete="off"
                          @keyup.enter="handleLoginSubmit"
                        />
                        <div
                          class="login-card__captcha"
                          role="button"
                          tabindex="0"
                          :aria-label="t('login.captchaCode')"
                          @click="getCaptcha"
                          @keydown.enter.prevent="getCaptcha"
                        >
                          <el-icon v-if="codeLoading" class="is-loading" :size="16">
                            <Loading />
                          </el-icon>
                          <img v-else-if="captchaBase64" :src="captchaBase64" alt="验证码" />
                          <el-icon v-else :size="16"><Refresh /></el-icon>
                        </div>
                      </div>
                    </el-form-item>

                    <div class="login-card__options">
                      <el-checkbox v-model="loginFormData.rememberMe">
                        {{ t("login.rememberMe") }}
                      </el-checkbox>
                      <button
                        type="button"
                        class="login-card__forget"
                        @click="component = 'resetPwd'"
                      >
                        {{ t("login.forgetPassword") }}
                      </button>
                    </div>

                    <el-button
                      :loading="loading"
                      type="primary"
                      size="large"
                      class="login-card__submit"
                      @click="handleLoginSubmit"
                    >
                      {{ t("login.login") }}
                    </el-button>

                    <div v-if="isDemo" class="login-card__demo">
                      <el-button
                        text
                        size="small"
                        class="login-card__demo-btn"
                        @click="fillDemoAccount"
                      >
                        {{ t("login.demoLogin") }}
                      </el-button>
                    </div>
                  </el-form>
                </div>

                <ResetPwd
                  v-else
                  key="resetPwd"
                  class="login-card__form"
                  @update:model-value="component = $event"
                />
              </transition>
            </div>
          </div>
        </div>

        <div class="login-form-zone__foot">
          <p class="login-terms">{{ t("login.terms") }}</p>
          <p class="login-footer">{{ t("login.footer") }}</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "LoginPage", inheritAttrs: false });

import { Document, Loading, Position, Refresh, User, Wallet } from "@element-plus/icons-vue";
import type { FormInstance } from "element-plus";
import AuthAPI from "@/api/auth";
import type { LoginRequest } from "@/api/auth";
import router from "@/router";
import { useUserStore } from "@/stores";
import { AuthStorage } from "@/utils/auth";
import { DEMO_ACCOUNT, isDemo } from "@/demo";
import ResetPwd from "./components/ResetPwd.vue";
import logoMark from "@/assets/images/logo-mark.png";
import loginHero from "@/assets/images/login-hero.png";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const userStore = useUserStore();
const route = useRoute();
const component = ref<"login" | "resetPwd">("login");

const loginFormRef = ref<FormInstance>();
const loading = ref(false);
const isCapsLock = ref(false);
const captchaBase64 = ref<string>();
const codeLoading = ref(false);

const UserIcon = markRaw(User);

// 仅演示构建预填演示账号；生产构建留空，避免默认弱口令被直接带入登录表单
const loginFormData = ref<LoginRequest>({
  username: isDemo ? DEMO_ACCOUNT.username : "",
  password: isDemo ? DEMO_ACCOUNT.password : "",
  captchaId: "",
  captchaCode: "",
  rememberMe: AuthStorage.getRememberMe(),
});

const loginRules = computed(() => ({
  username: [{ required: true, trigger: "blur", message: t("login.message.username.required") }],
  password: [
    { required: true, trigger: "blur", message: t("login.message.password.required") },
    { min: 6, message: t("login.message.password.min"), trigger: "blur" },
  ],
  captchaCode: [
    { required: true, trigger: "blur", message: t("login.message.captchaCode.required") },
  ],
}));

/**
 * 一键填充演示账号（仅演示构建展示入口）
 */
function fillDemoAccount(): void {
  loginFormData.value.username = DEMO_ACCOUNT.username;
  loginFormData.value.password = DEMO_ACCOUNT.password;
}

/**
 * 刷新验证码
 */
function getCaptcha() {
  codeLoading.value = true;
  AuthAPI.getCaptcha()
    .then((d) => {
      loginFormData.value.captchaId = d.captchaId;
      captchaBase64.value = d.captchaBase64;
      // 验证码一律由访客看图手输：换了新图就清空上一次的输入，避免拿旧值蒙对
      loginFormData.value.captchaCode = "";
    })
    .catch(() => {
      // 错误提示已由请求拦截器统一弹出；这里只复位图片，避免 unhandled rejection
      captchaBase64.value = undefined;
    })
    .finally(() => (codeLoading.value = false));
}

/**
 * 提交登录表单
 */
async function handleLoginSubmit() {
  const valid = await loginFormRef.value?.validate().then(
    () => true,
    () => false
  );
  if (!valid) return;

  loading.value = true;
  try {
    await userStore.login(loginFormData.value).then(
      async () => {
        await router.push(resolveSafeRedirect(route.query.redirect));
      },
      () => getCaptcha()
    );
  } finally {
    loading.value = false;
  }
}

/**
 * 登录后回跳地址只允许站内绝对路径：拒绝协议相对地址（//host）与外部 URL，
 * 解码失败或非法时回退首页，避免开放重定向。
 */
function resolveSafeRedirect(raw: unknown): string {
  if (typeof raw !== "string" || !raw) return "/";
  let path = raw;
  try {
    path = decodeURIComponent(raw);
  } catch {
    return "/";
  }
  if (!path.startsWith("/") || path.startsWith("//")) return "/";
  return path;
}

/**
 * 检测大写锁定是否打开
 */
function checkCapsLock(event: KeyboardEvent) {
  if (event instanceof KeyboardEvent) {
    isCapsLock.value = event.getModifierState("CapsLock");
  }
}

onMounted(() => getCaptcha());
</script>

<style lang="scss" scoped>
/* ============================================================
 * 登录页 · 品牌面板版（B 端规范 + 企业级物流入口页）
 * 规则：b-end-design-system —— 页面默认平 / 单一强调色 / 4px 网格 /
 *       字号 ≤4 档 / 标签置顶 / 按钮 6 态 / 禁止营销文案
 * 数值：全部走 src/tokens.css 变量（禁裸值，npm run ui:check 守卫）
 * 明暗：左右栏统一走 --el-* 语义变量，Element 暗色主题自动接管；
 *       品牌红仅用于 logo 与特性图标块等小面积强调。
 * 动效：入场错峰淡入，统一走 tokens 的 --ease-out，并给 prefers-reduced-motion 留降级口。
 * ============================================================ */
.login-page {
  /* 输入类控件圆角：按设计系统规范取 4px。
     只在本页局部生效，不动全站 --el-border-radius-base（那是 Element 控件基准）。 */
  --lp-radius-input: 4px;

  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color-page);
}

/* 主题 / 语言切换：贴右上角，不与表单争夺视觉重心 */
.login-toolbar {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.login-layout {
  position: relative;
  flex: 1;
  display: flex;
  align-items: stretch;
}

/* ============================================================
   左栏 · 品牌面板（浅色明亮，随明暗主题切换）
   ============================================================ */
.lp-scene {
  position: relative;
  flex: 0 0 54%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: var(--space-10);
  background: var(--el-bg-color);
  border-right: 1px solid var(--el-border-color);
}

/* ---- 物流主视觉：本地插画，宽度自适应、高度按比例，不写死高度；桌面放大居中 ---- */
.lp-scene__hero {
  position: relative;
  width: 100%;
  max-width: 760px;
  margin: var(--space-6) auto 0;
}

.lp-scene__hero-img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--radius-lg);
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-light);
  box-shadow: var(--shadow-card);
}

/* ---- 内容组：在左栏水平+垂直居中（§7.7）；桌面内部整体居中对称，空间不足回落顶部 ---- */
.lp-scene__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 880px;
  margin: auto;
  text-align: center;
}

/* ---- 段 1 · 品牌锁定 ---- */
.lp-scene__lockup {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  width: 100%;
  animation: lp-fade-up 0.5s var(--ease-out) both;
}

.lp-scene__mark {
  height: 36px;
  width: auto;
  display: block;
}

.lp-scene__names {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.lp-scene__name {
  font-size: var(--font-body);
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--el-text-color-primary);
}

.lp-scene__en {
  font-size: var(--font-tip);
  line-height: 16px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--el-text-color-secondary);
}

/* ---- 段 2 · 产品定位 ---- */
.lp-scene__head {
  width: 100%;
  margin-top: var(--space-7);
  text-align: center;
  animation: lp-fade-up 0.55s var(--ease-out) 0.08s both;
}

.lp-scene__title {
  margin: 0;
  font-size: var(--font-hero);
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--el-text-color-primary);
}

.lp-scene__desc {
  max-width: 560px;
  margin: var(--space-3) auto 0;
  font-size: var(--font-body);
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

/* ---- 段 3 · 核心能力（真实功能，非经营数据）：桌面三列等宽卡片，居中对称 ---- */
.lp-features {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  width: 100%;
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
  animation: lp-fade-up 0.55s var(--ease-out) 0.16s both;
}

.lp-feature {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-5);
  text-align: center;
  border-radius: var(--radius-md);
  background: var(--el-fill-color-light);
}

.lp-feature__icon {
  flex: 0 0 var(--space-9);
  width: var(--space-9);
  height: var(--space-9);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  background: var(--brand-tint);
  color: var(--brand);
}

.lp-feature__text {
  min-width: 0;
}

.lp-feature__title {
  margin: 0;
  font-size: var(--font-sub);
  line-height: 22px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.lp-feature__desc {
  margin: var(--space-1) 0 0;
  font-size: var(--font-aux);
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

/* ============================================================
   右栏 · 表单
   ============================================================ */
.login-form-zone {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 上下对称 padding，保证卡片 margin:auto 居中时中心与栏中心重合（§7.7） */
  padding: var(--space-8);
}

/* 卡片在右栏剩余空间内垂直居中：上下 auto 均分，空间不足时回落顶部不被裁切 */
.login-form-zone__body {
  width: 100%;
  max-width: 400px;
  margin: auto 0;
  animation: lp-fade-up 0.55s var(--ease-out) 0.12s both;
}

/* 版权贴底：桌面端脱离流绝对定位，不挤占卡片居中空间；移动端在媒体查询里回到正常流 */
.login-form-zone__foot {
  position: absolute;
  left: 0;
  right: 0;
  bottom: var(--space-8);
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  text-align: center;
}

/* 卡片：纯平，不挂阴影，只用微边框切分层级 */
.login-card {
  width: 100%;
  max-width: 400px;
  padding: var(--space-8);
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: var(--radius-lg);

  /* Element 控件口径：44px 高 */
  --el-component-size-large: 44px;

  /* 输入类控件圆角：按设计系统规范取 4px。
     只在本页局部生效，不动全站 --el-border-radius-base（那是 Element 控件基准）。 */
  --lp-radius-input: 4px;
}

.login-card__inner,
.login-card__form {
  width: 100%;
}

.login-card__title {
  margin: 0 0 var(--space-6);
  font-size: var(--font-title);
  line-height: 28px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  text-wrap: balance;
}

/* ---- Element 控件口径收敛 ---- */
.login-card :deep(.el-form-item) {
  margin-bottom: var(--space-5);
}

.login-card :deep(.el-form-item .el-form-item__label) {
  height: auto;
  margin-bottom: 0;
  padding-bottom: var(--space-2);
  font-size: var(--font-body);
  line-height: 20px;
  color: var(--el-text-color-secondary);
}

/* 三个字段全为必填，红星零信息量；且星号是第二个红色元素，去掉只保留品牌红给主按钮 */
.login-card :deep(.el-form-item__required) {
  display: none;
}

.login-card :deep(.el-input__wrapper) {
  border-radius: var(--lp-radius-input);
}

/* 聚焦：品牌红描边，键盘可见（Element 默认 inset 外圈保留） */
.login-card :deep(.el-input__wrapper.is-focus) {
  border-color: var(--brand);
}

/* ---- 验证码 ---- */
.login-card__captcha-row {
  display: flex;
  gap: var(--space-3);
  width: 100%;
}

.login-card__captcha-input {
  flex: 1;
  min-width: 0;
}

.login-card__captcha {
  flex: 0 0 116px;
  height: 44px;
  border: 1px solid var(--el-border-color);
  border-radius: var(--lp-radius-input);
  background: var(--el-fill-color-light);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}

.login-card__captcha img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-card__captcha:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

/* ---- 记住我 / 忘记密码 ---- */
.login-card__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 var(--space-6);
}

/* 次级操作收敛为中性灰，唯一强调色留给登录按钮 */
.login-card__forget {
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  font-family: inherit;
  font-size: var(--font-body);
  line-height: 20px;
  color: var(--el-text-color-secondary);
  transition: color 0.15s ease;
}

.login-card__forget:hover {
  color: var(--el-text-color-primary);
}

.login-card__forget:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

/* 勾选框与输入框同属输入类控件，圆角统一 4px */
.login-card :deep(.el-checkbox__inner) {
  border-radius: var(--lp-radius-input);
}

/* ---- 主操作：全页唯一 Primary ---- */
.login-card__submit {
  width: 100%;
  font-weight: 500;
  /* 圆角沿用 Element 默认 6px（= 规范 radius-md「标准按钮」档），高于输入框 4px 保留层级差 */
  transition: transform 0.12s var(--ease-out);
}

/* 按压即时反馈（Apple 设计原则：pointer-down 即响应），仅缩放不破坏布局 */
.login-card__submit:active {
  transform: scale(0.98);
}

/* ---- 演示入口：幽灵按钮，低频操作不抢视觉 ---- */
.login-card__demo {
  display: flex;
  justify-content: center;
  margin-top: var(--space-4);
}

.login-card__demo-btn {
  font-size: var(--font-tip);
  color: var(--el-text-color-secondary);
}

.login-card__demo-btn:hover {
  color: var(--el-text-color-primary);
  background: var(--el-fill-color-light);
}

.login-card__demo-btn:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

.login-terms {
  margin: 0 0 var(--space-2);
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--el-text-color-secondary);
}

.login-footer {
  margin: 0;
  font-size: var(--font-tip);
  line-height: 16px;
  /* 暗色底上 placeholder 色对比不足，版权改用 secondary 语义色保证可读 */
  color: var(--el-text-color-secondary);
}

/* ============================================================
   动效
   ============================================================ */
@keyframes lp-fade-up {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 系统开了「减弱动态效果」就只保留静态画面 */
@media (prefers-reduced-motion: reduce) {
  .lp-scene__lockup,
  .lp-scene__head,
  .lp-features,
  .login-form-zone__body {
    animation: none;
  }
}

/* ---- 视图切换过渡 ---- */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ---- 响应式 ---- */
@media (max-width: 1200px) {
  .lp-scene {
    flex: 0 0 46%;
    padding: var(--space-8) var(--space-6);
  }
}

@media (max-width: 1024px) {
  .lp-scene {
    flex: 0 0 42%;
  }

  /* 窄桌面/平板：居中版式回退为左对齐，三列卡回退为单列横向行，避免挤压 */
  .lp-scene__inner {
    align-items: flex-start;
    text-align: left;
  }

  .lp-scene__lockup {
    justify-content: flex-start;
  }

  .lp-scene__head {
    text-align: left;
  }

  .lp-scene__desc {
    margin-left: 0;
    margin-right: 0;
  }

  .lp-features {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .lp-feature {
    flex-direction: row;
    align-items: flex-start;
    gap: var(--space-4);
    padding: var(--space-4);
    text-align: left;
  }
}

/* 矮屏（笔记本 768/800 高）：收紧主视觉与间距，不缩字号（§7.7） */
@media (max-height: 840px) and (min-width: 641px) {
  .lp-scene__hero {
    max-width: 400px;
    margin-top: var(--space-5);
  }

  .lp-scene__head {
    margin-top: var(--space-4);
  }

  .lp-features {
    margin-top: var(--space-6);
  }
}

/* ---- 移动端：品牌条 + 表单优先，主视觉与特性收起 ---- */
@media (max-width: 640px) {
  /* 切换器回到正常流：上方是页面底色，深浅主题下都看得清 */
  .login-toolbar {
    position: static;
    justify-content: flex-end;
    padding: var(--space-4) var(--space-4) 0;
  }

  .login-layout {
    flex-direction: column;
  }

  .lp-scene {
    flex: 0 0 auto;
    padding: var(--space-6) var(--space-5);
    border-right: 0;
    border-bottom: 1px solid var(--el-border-color);
  }

  .lp-scene__inner {
    margin: 0;
  }

  .lp-scene__hero {
    display: none;
  }

  .lp-scene__head {
    margin-top: var(--space-5);
  }

  .lp-features {
    display: none;
  }

  .login-form-zone {
    padding: var(--space-6) var(--space-4) var(--space-8);
  }

  .login-form-zone__body {
    margin: var(--space-6) 0 0;
  }

  .login-card {
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-md);
  }

  /* 移动端版权回到正常流，避免 absolute 与滚动内容重叠；底部加大让位给 fixed 重置按钮 */
  .login-form-zone__foot {
    position: static;
    margin-top: var(--space-6);
    padding-bottom: calc(var(--space-10) + var(--space-2));
  }
}
</style>
