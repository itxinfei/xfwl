import request from "@/utils/request";
import type { IPageResult } from "@/api/order-exception";

const BASE_URL = "/api/manager/charge-rule";

/**
 * 计费规则维护（P1：Drools 规则后台可管）
 *
 * 经网关 /api/manager 前缀访问 itxinfei-logistics-web-manager（薄转发 itxinfei-logistics-oms）：
 * - GET  /charge-rule/page        分页（不含脚本全文）
 * - GET  /charge-rule/{id}        详情（含脚本全文）
 * - POST /charge-rule             新增/修改，保存后自动热重载
 * - POST /charge-rule/{id}/delete 逻辑删除并热重载
 * - POST /charge-rule/reload      手动重载
 */

/** 规则状态（oms_charge_rule.status） */
export enum ChargeRuleStatus {
  DISABLED = 0,
  ENABLED = 1,
}

/** 列表行（脚本只给预览，不含全文） */
export interface ChargeRuleSummary {
  id: string;
  ruleKey: string;
  version: string;
  status: number;
  contentPreview: string;
  contentLength: number;
  updateTime?: string;
}

/** 详情（含脚本全文） */
export interface ChargeRuleDetail {
  id?: string;
  ruleKey: string;
  version: string;
  status: number;
  content: string;
}

/** 保存结果：saved 表示是否落库，reloaded 表示 Drools 容器是否重建成功 */
export interface ChargeRuleSaveResult {
  id: string;
  saved: boolean;
  reloaded: boolean;
  message: string;
}

export interface ChargeRuleQuery {
  page: number;
  pageSize: number;
  ruleKey?: string;
  keyword?: string;
}

const ChargeRuleAPI = {
  /** 分页查询 */
  page(params: ChargeRuleQuery) {
    return request<unknown, IPageResult<ChargeRuleSummary>>({
      url: `${BASE_URL}/page`,
      method: "get",
      params,
    });
  },

  /** 详情（含脚本全文） */
  detail(id: string) {
    return request<unknown, ChargeRuleDetail>({ url: `${BASE_URL}/${id}`, method: "get" });
  },

  /** 新增/修改（id 空=新增），保存后自动热重载 */
  save(data: ChargeRuleDetail) {
    return request<unknown, ChargeRuleSaveResult>({ url: BASE_URL, method: "post", data });
  },

  /** 删除并热重载 */
  remove(id: string) {
    return request<unknown, unknown>({ url: `${BASE_URL}/${id}/delete`, method: "post" });
  },

  /** 手动重载 Drools 容器 */
  reload() {
    return request<unknown, { reloaded: boolean }>({ url: `${BASE_URL}/reload`, method: "post" });
  },
};

export default ChargeRuleAPI;