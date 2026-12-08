<template>
  <div class="login-page">
    <div class="login-toolbar">
      <ThemeSwitcher />
      <LangSelect size="text-18px" />
    </div>

    <main class="login-layout">
      <section class="lp-brand">
        <div class="lp-brand__head">
          <img :src="logoFull" class="lp-brand__logo" alt="心飞物流" />
          <p class="lp-brand__slogan">{{ t("login.tagline") }}</p>
        </div>

        <!-- 干线网络：物流后台最直观的业务语言，图形说话，不靠文案 -->
        <div class="lp-net">
          <svg class="lp-net__svg" viewBox="0 0 520 330" role="img" aria-label="全国干线网络">
            <g class="lp-net__links">
              <path d="M168 54 L96 132" />
              <path d="M168 54 L206 158" />
              <path d="M96 132 L72 232" />
              <path d="M96 132 L206 158" />
              <path d="M72 232 L256 268" />
              <path d="M206 158 L400 122" />
              <path d="M206 158 L352 196" />
              <path d="M400 122 L352 196" />
              <path d="M256 268 L352 196" />
              <path d="M256 268 L306 292" />
            </g>
            <!-- 主干线：北京 → 上海 -->
            <path class="lp-net__main" d="M168 54 L400 122" />
            <path class="lp-net__flow" d="M168 54 L400 122" />
            <g class="lp-net__nodes">
              <circle cx="168" cy="54" r="5" />
              <circle cx="96" cy="132" r="4" />
              <circle cx="72" cy="232" r="4" />
              <circle cx="206" cy="158" r="4" />
              <circle cx="352" cy="196" r="4" />
              <circle cx="256" cy="268" r="4" />
              <circle cx="306" cy="292" r="4" />
              <circle class="is-end" cx="400" cy="122" r="5" />
            </g>
            <g class="lp-net__labels">
              <text x="168" y="38">北京</text>
              <text x="96" y="116">西安</text>
              <text x="72" y="256">成都</text>
              <text x="206" y="182">武汉</text>
              <text x="400" y="106" text-anchor="end">上海</text>
              <text x="352" y="220" text-anchor="end">杭州</text>
              <text x="256" y="292" text-anchor="end">广州</text>
              <text x="306" y="316" text-anchor="end">深圳</text>
            </g>
          </svg>
        </div>

        <!-- 当前运单 -->
        <div class="lp-waybill">
          <div class="lp-waybill__head">
            <span class="lp-waybill__no">
              {{ t("login.scene.waybill") }}
              <b>XFY2026101600327</b>
            </span>
            <span class="lp-waybill__status">
              <i></i>
              {{ t("login.scene.status") }}
            </span>
          </div>
          <div class="lp-waybill__route">
            <span>{{ t("login.scene.origin") }}</span>
            <span class="lp-waybill__line"><i class="lp-waybill__fill"></i></span>
            <span>{{ t("login.scene.dest") }}</span>
          </div>
          <ol class="lp-waybill__steps">
            <li class="is-done">{{ t("login.scene.pickup") }}</li>
            <li class="is-done">{{ t("login.scene.lineHaul") }}</li>
            <li>{{ t("login.scene.delivering") }}</li>
            <li>{{ t("login.scene.signed") }}</li>
          </ol>
        </div>

        <!-- 运营指标 -->
        <ul class="lp-stats">
          <li>
            <span>{{ t("login.scene.inTransit") }}</span>
            <b>1,284</b>
          </li>
          <li>
            <span>{{ t("login.scene.onTime") }}</span>
            <b>98.6%</b>
          </li>
          <li>
            <span>{{ t("login.scene.signedToday") }}</span>
            <b>3,462</b>
          </li>
        </ul>
      </section>

      <section class="login-form-zone">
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
                        :prefix-icon="LockIcon"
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

                  <div class="login-card__demo">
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
        <p class="login-footer">{{ t("login.footer") }}</p>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "LoginPage", inheritAttrs: false });

import { Lock, Loading, Refresh, User } from "@element-plus/icons-vue";
import type { FormInstance } from "element-plus";
import AuthAPI from "@/api/auth";
import type { LoginRequest } from "@/api/auth";
import router from "@/router";
import { useUserStore } from "@/stores";
import { AuthStorage } from "@/utils/auth";
import ResetPwd from "./components/ResetPwd.vue";
import logoFull from "@/assets/images/logo-full.png";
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
const LockIcon = markRaw(Lock);

const loginFormData = ref<LoginRequest>({
  username: "admin",
  password: "123456",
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

// 四端统一演示账号 admin/123456（演示模式下任意账号密码均可登录，此组合仅用于预填）
/**
 * 一键填充演示账号
 */
function fillDemoAccount(): void {
  loginFormData.value.username = "admin";
  loginFormData.value.password = "123456";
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
        const redirectPath = (route.query.redirect as string) || "/";
        await router.push(decodeURIComponent(redirectPath));
      },
      () => getCaptcha()
    );
  } finally {
    loading.value = false;
  }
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
 * 登录页 · B端规范版
 * 规则：b-end-design-system —— 页面默认平 / 单一强调色 / 4px 网格 /
 *       字号 ≤4 档 / 标签置顶 / 按钮 6 态 / 禁止营销文案
 * 数值：全部走 src/tokens.css 变量（禁裸值，npm run ui:check 守卫）
 * 明暗：全部走 --el-* 语义变量，Element 暗色主题自动接管
 * ============================================================ */
.login-page {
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
  flex: 1;
  display: flex;
  align-items: stretch;
}

/* ============================================================
   左栏 · 品牌 + 干线网络 + 当前运单 + 运营指标
   物流后台登录页的通行做法：左右分栏，左栏讲业务场景，
   靠图形和数据说话，不堆营销文案。
   ============================================================ */
.lp-brand {
  flex: 0 0 46%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-6);
  padding: var(--space-10) var(--space-8);
  background: var(--el-bg-color);
  border-right: 1px solid var(--el-border-color);
}

.lp-brand__head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.lp-brand__logo {
  height: 36px;
  width: auto;
  display: block;
}

/* 暗色下 logo 原图是深字，压深底会看不清：给一块白底承载，保持品牌红原色
   （不用反相滤镜——反相会把品牌红偏成粉色，品牌标识失真） */
.dark .lp-brand__logo {
  background: var(--surface-card);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
}

.lp-brand__slogan {
  margin: 0;
  padding-left: var(--space-4);
  border-left: 1px solid var(--el-border-color);
  font-size: var(--font-body);
  line-height: 20px;
  color: var(--el-text-color-secondary);
  letter-spacing: 0.06em;
}

/* ---- 干线网络 ---- */
.lp-net {
  display: flex;
  align-items: center;
  justify-content: center;
}

.lp-net__svg {
  width: 100%;
  max-width: 520px;
  height: auto;
}

.lp-net__links path {
  fill: none;
  stroke: var(--el-border-color);
  stroke-width: 1.5;
}

.lp-net__main {
  fill: none;
  stroke: var(--brand);
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.28;
}

.lp-net__flow {
  fill: none;
  stroke: var(--brand);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 8 14;
  animation: lp-flow 1.6s linear infinite;
}

@keyframes lp-flow {
  to {
    stroke-dashoffset: -22;
  }
}

.lp-net__nodes circle {
  fill: var(--el-bg-color);
  stroke: var(--el-border-color);
  stroke-width: 2;
}

.lp-net__nodes circle:first-child,
.lp-net__nodes circle.is-end {
  stroke: var(--brand);
}

.lp-net__labels text {
  fill: var(--el-text-color-placeholder);
  font-size: var(--font-tip);
  text-anchor: middle;
}

/* ---- 当前运单 ---- */
.lp-waybill {
  padding: var(--space-4) var(--space-5);
  border: 1px solid var(--el-border-color);
  border-radius: var(--radius-md);
  background: var(--el-bg-color);
}

.lp-waybill__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}

.lp-waybill__no {
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--el-text-color-secondary);
}

.lp-waybill__no b {
  margin-left: var(--space-2);
  font-family: var(--font-num);
  font-size: var(--font-body);
  font-weight: 500;
  color: var(--el-text-color-primary);
  letter-spacing: 0.5px;
}

.lp-waybill__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-round);
  background: var(--el-fill-color-light);
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--brand);
}

.lp-waybill__status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand);
}

.lp-waybill__route {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--font-body);
  line-height: 20px;
  color: var(--el-text-color-primary);
}

.lp-waybill__line {
  position: relative;
  flex: 1;
  height: 3px;
  border-radius: 50%;
  background: var(--el-border-color);
}

.lp-waybill__fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: 58%;
  border-radius: inherit;
  background: var(--brand);
}

.lp-waybill__steps {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.lp-waybill__steps li {
  position: relative;
  padding-left: var(--space-3);
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--el-text-color-placeholder);
}

.lp-waybill__steps li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--el-border-color);
}

.lp-waybill__steps li.is-done {
  color: var(--el-text-color-secondary);
}

.lp-waybill__steps li.is-done::before {
  background: var(--brand);
}

/* ---- 运营指标 ---- */
.lp-stats {
  display: flex;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.lp-stats li {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--el-border-color);
  border-radius: var(--radius-md);
  background: var(--el-bg-color);
}

.lp-stats span {
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--el-text-color-secondary);
}

.lp-stats b {
  font-family: var(--font-num);
  font-size: var(--font-hero);
  line-height: 32px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  font-variant-numeric: tabular-nums;
}

/* ============================================================
   右栏 · 表单
   ============================================================ */
.login-form-zone {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);
  padding: var(--space-10) var(--space-8);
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

.login-footer {
  font-size: var(--font-tip);
  line-height: 16px;
  color: var(--el-text-color-placeholder);
  text-align: center;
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
  .lp-brand {
    flex: 0 0 42%;
    padding: var(--space-8) var(--space-6);
  }
}

@media (max-width: 1024px) {
  .lp-brand {
    flex: 0 0 40%;
  }

  .lp-net {
    display: none;
  }
}

/* ---- 移动端 ---- */
@media (max-width: 640px) {
  .login-layout {
    flex-direction: column;
  }

  .lp-brand {
    flex: 0 0 auto;
    padding: var(--space-6) var(--space-5);
    border-right: 0;
    border-bottom: 1px solid var(--el-border-color);
  }

  .lp-brand__head {
    justify-content: center;
  }

  /* 移动端顶栏只留 logo，标语让位给主题/语言切换 */
  .lp-brand__slogan {
    display: none;
  }

  .lp-net,
  .lp-waybill,
  .lp-stats {
    display: none;
  }

  .login-form-zone {
    padding: var(--space-6) var(--space-4);
  }

  .login-card {
    padding: var(--space-6) var(--space-5);
    border-radius: var(--radius-md);
  }

  /* 给左下角「重置演示数据」胶囊按钮让位，避免版权文字被压住 */
  .login-footer {
    padding-bottom: var(--space-10);
  }
}
</style>
