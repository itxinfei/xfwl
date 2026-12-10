import { defineStore } from "pinia";
import { reactive, ref } from "vue";
import SiteAPI, { type SiteProfile } from "@/api/system/site";
import { useSettingsStore } from "./settings";

/**
 * 站点品牌信息（SITE-01）
 *
 * 数据来源：后端 `sys_config` 的 `site.brand.*` 白名单项（后台「系统管理 > 站点设置」维护）。
 * 未配置或接口不可用时沿用内置默认值，保证首屏与登录页始终可渲染。
 * 组件只读本 store，不再静态引用品牌文案与 logo 图片，实现"改后台即换品牌"。
 */
export interface SiteBrand {
  /** 系统名称（中文） */
  name: string;
  /** 英文名称 */
  nameEn: string;
  /** 品牌标语 */
  slogan: string;
  /** 浏览器标题 */
  title: string;
  /** 登录页说明 */
  desc: string;
  /** 登录页场景标题 */
  sceneTitle: string;
  /** 版权信息 */
  copyright: string;
  /** 页脚版权 */
  footer: string;
  /** 大屏标题 */
  bigscreenTitle: string;
  /** 品牌主色 */
  themePrimary: string;
  /** 横版 logo URL（空串=用内置图片） */
  logoFull: string;
  /** 方形 logo URL（空串=用内置图片） */
  logoMark: string;
  /** 浏览器图标 URL（空串=用内置图标） */
  favicon: string;
}

/** 键名与后端 site.brand.* 一一对应 */
const KEY_MAP: Record<keyof SiteBrand, string> = {
  name: "site.brand.name",
  nameEn: "site.brand.nameEn",
  slogan: "site.brand.slogan",
  title: "site.brand.title",
  desc: "site.brand.desc",
  sceneTitle: "site.brand.sceneTitle",
  copyright: "site.brand.copyright",
  footer: "site.brand.footer",
  bigscreenTitle: "site.brand.bigscreenTitle",
  themePrimary: "site.brand.themePrimary",
  logoFull: "site.brand.logoFull",
  logoMark: "site.brand.logoMark",
  favicon: "site.brand.favicon",
};

/** 内置默认值（与历史硬编码一致，未配置时表现不变） */
export const DEFAULT_SITE_BRAND: SiteBrand = {
  name: "心飞物流",
  nameEn: "XINFEI LOGISTICS",
  slogan: "心飞物流 速达天下",
  title: "心飞物流TMS",
  desc: "心飞物流运输管理系统",
  sceneTitle: "物流运输协同管理平台",
  copyright: "© 2020-2026 心飞物流集团",
  footer: "Copyright © 2020-2026 心飞物流TMS",
  bigscreenTitle: "心飞物流TMS 运营监控中心",
  themePrimary: "#CC0029",
  logoFull: "",
  logoMark: "",
  favicon: "",
};

/** 键值表 → 品牌对象（缺失或空串回落默认值） */
export function toBrand(profile: SiteProfile): SiteBrand {
  const next = { ...DEFAULT_SITE_BRAND };
  (Object.keys(KEY_MAP) as Array<keyof SiteBrand>).forEach((field) => {
    const value = profile[KEY_MAP[field]];
    if (typeof value === "string" && value.trim()) {
      next[field] = value.trim();
    }
  });
  return next;
}

/** 品牌对象 → 键值表（保存用） */
export function toProfile(brand: SiteBrand): SiteProfile {
  const profile: SiteProfile = {};
  (Object.keys(KEY_MAP) as Array<keyof SiteBrand>).forEach((field) => {
    profile[KEY_MAP[field]] = brand[field] ?? "";
  });
  return profile;
}

/** 同步浏览器图标，favicon 未配置时不改动 HTML 里的内置图标 */
function applyFavicon(url: string): void {
  if (!url || typeof document === "undefined") return;
  let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = url;
}

/**
 * 应用品牌主色：站点主色优先于个人主题设置（后台统一品牌一致性）。
 * pinia 未激活（如单测）时静默忽略，不影响页面渲染。
 */
function applyThemePrimary(color: string): void {
  if (!color) return;
  try {
    useSettingsStore().updateThemeColor("primary", color);
  } catch {
    /* pinia 未就绪 */
  }
}

export const useSiteStore = defineStore("site", () => {
  /** 当前生效的品牌信息（响应式，组件直接使用） */
  const brand = reactive<SiteBrand>({ ...DEFAULT_SITE_BRAND });

  /** 是否已从后端拉取过（无论成功与否） */
  const loaded = ref(false);

  /** 用键值表覆盖品牌信息 */
  function apply(profile: SiteProfile): void {
    Object.assign(brand, toBrand(profile));
    applyFavicon(brand.favicon);
    applyThemePrimary(brand.themePrimary);
  }

  /** 恢复内置默认值 */
  function reset(): void {
    Object.assign(brand, DEFAULT_SITE_BRAND);
  }

  /**
   * 启动时拉取品牌配置：失败只记录、不抛出，页面继续用默认值渲染。
   */
  async function load(): Promise<void> {
    try {
      const profile = await SiteAPI.getPublicProfile();
      apply(profile ?? {});
    } catch (error) {
      console.warn("[site] 站点配置加载失败，沿用内置默认值", error);
    } finally {
      loaded.value = true;
    }
  }

  return { brand, loaded, load, apply, reset };
});

/** setup 之外的调用入口（main.ts 启动时、非组件上下文） */
export function useSiteStoreHook() {
  return useSiteStore();
}