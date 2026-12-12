import request from "@/utils/request";

/**
 * 站点设置（SITE-01）
 *
 * 管理端接口走 youlai 契约 `/api/v1/site-settings`（网关 StripPrefix=2 → itxinfei-logistics-auth `/site-settings`）；
 * 匿名读取走 `/api/auth/anno/site-profile`，登录页在无 token 时也要拿到系统名与 logo。
 */
const SITE_BASE_URL = "/api/v1/site-settings";
const ANON_PROFILE_URL = "/api/auth/anno/site-profile";

/** 站点配置键值表（键固定为 site.brand.*，值为空串表示未配置） */
export type SiteProfile = Record<string, string>;

const SiteAPI = {
  /** 后台读取全部站点配置（含未启用的历史项） */
  getSettings() {
    return request<unknown, SiteProfile>({ url: SITE_BASE_URL, method: "get" });
  },

  /** 可配置项清单（键 → 中文名），前端按此渲染表单，避免两端各写一份字段表 */
  getKeys() {
    return request<unknown, Record<string, string>>({ url: `${SITE_BASE_URL}/keys`, method: "get" });
  },

  /** 批量保存（值为 null 的键不修改） */
  saveSettings(data: SiteProfile) {
    return request({ url: SITE_BASE_URL, method: "put", data });
  },

  /** 匿名读取（登录页/未登录场景），只返回已启用且非空的项；失败静默，页面回落内置品牌 */
  getPublicProfile() {
    return request<unknown, SiteProfile>({
      url: ANON_PROFILE_URL,
      method: "get",
      anonymous: true,
      silent: true,
    });
  },
};

export default SiteAPI;