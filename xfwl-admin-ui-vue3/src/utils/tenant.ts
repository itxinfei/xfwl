import { appConfig } from "@/settings";
import { BUILTIN_TENANT_IDS } from "@/constants";
import { useSiteStore } from "@/stores/site";

/**
 * 是否启用多租户
 *
 * @description
 * 优先读运行期配置（后台「参数配置」的 `feature.tenant-enabled`，随站点配置下发），
 * 未加载或 pinia 未就绪时回落构建期默认值 `VITE_TENANT_ENABLED`。
 */
export const isTenantEnabled = () => {
  try {
    return useSiteStore().features.tenantEnabled;
  } catch {
    return appConfig.tenantEnabled;
  }
};

/**
 * 判断是否内置租户（平台虚拟租户 / 初始主租户）
 *
 * @description
 * 内置租户不参与套餐与菜单配置，且禁止停用/删除/改编码
 */
export const isBuiltinTenantId = (tenantId?: string | number) =>
  BUILTIN_TENANT_IDS.includes(Number(tenantId));