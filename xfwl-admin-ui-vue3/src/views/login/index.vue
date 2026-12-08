<template>
  <div class="login-page">
    <div class="login-toolbar">
      <ThemeSwitcher />
      <LangSelect size="text-18px" />
    </div>

    <main class="login-layout">
      <div class="login-card">
        <div class="login-card__inner">
          <transition name="fade-slide" mode="out-in">
            <div v-if="component === 'login'" key="login" class="login-card__form">
              <div class="login-card__brand">
                <img :src="logoFull" class="login-card__logo-full" alt="心飞物流" />
              </div>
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

                <el-tooltip :visible="isCapsLock" :content="t('login.capsLock')" placement="right">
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
                  <button type="button" class="login-card__forget" @click="component = 'resetPwd'">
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
    </main>

    <footer class="login-footer">{{ t("login.footer") }}</footer>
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
  align-items: center;
  justify-content: center;
  padding: var(--space-10) var(--space-4) var(--space-8);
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

.login-card__brand {
  margin-bottom: var(--space-6);
}

.login-card__logo-full {
  height: 40px;
  width: auto;
  display: block;
}

/* 暗色下 logo 原图是深字，压深底会看不清：给一块白底承载，保持品牌红原色
   （不用反相滤镜——反相会把品牌红偏成粉色，品牌标识失真） */
.dark .login-card__logo-full {
  background: var(--surface-card);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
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
  padding: 0 var(--space-4) var(--space-6);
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

/* ---- 移动端 ---- */
@media (max-width: 640px) {
  .login-layout {
    align-items: flex-start;
    padding: var(--space-10) var(--space-4) var(--space-6);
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
