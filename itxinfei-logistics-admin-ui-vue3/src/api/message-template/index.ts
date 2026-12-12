import request from "@/utils/request";
import type { IPageResult } from "@/api/order-exception";

const BASE_URL = "/api/manager/message-template";

/**
 * 消息/面单模板维护（P2-2：短信文案后台可改，不用改代码）
 *
 * 经网关 /api/manager 前缀访问 itxinfei-logistics-web-manager（薄转发 itxinfei-logistics-dispatch）：
 * - GET  /message-template/page       分页（不含正文全文）
 * - GET  /message-template/{id}       详情（含正文全文）
 * - POST /message-template            新增/修改，保存即生效
 * - POST /message-template/{id}/delete 逻辑删除
 * - POST /message-template/preview    渲染预览（不落库、不发送）
 */

/** 模板场景 */
export enum MessageTemplateScene {
  SMS = "sms",
  NOTICE = "notice",
  PRINT = "print",
}

/** 场景展示名 */
export const MESSAGE_TEMPLATE_SCENE_LABEL: Record<string, string> = {
  sms: "短信",
  notice: "站内通知",
  print: "面单",
};

/** 列表行（正文只给预览与长度） */
export interface MessageTemplateSummary {
  id: string;
  tplCode: string;
  tplName: string;
  tplScene: string;
  title?: string;
  preview: string;
  contentLength: number;
  variables?: string;
  status: number;
  remark?: string;
  updateTime?: string;
}

/** 详情（含正文全文） */
export interface MessageTemplateDetail {
  id?: string;
  tplCode: string;
  tplName: string;
  tplScene: string;
  title?: string;
  content: string;
  variables?: string;
  status: number;
  remark?: string;
}

export interface MessageTemplateQuery {
  page: number;
  pageSize: number;
  keyword?: string;
  scene?: string;
}

const MessageTemplateAPI = {
  /** 分页查询 */
  page(params: MessageTemplateQuery) {
    return request<unknown, IPageResult<MessageTemplateSummary>>({
      url: `${BASE_URL}/page`,
      method: "get",
      params,
    });
  },

  /** 详情（含正文全文） */
  detail(id: string) {
    return request<unknown, MessageTemplateDetail>({ url: `${BASE_URL}/${id}`, method: "get" });
  },

  /** 新增/修改（id 空=新增），保存即生效 */
  save(data: MessageTemplateDetail) {
    return request<unknown, MessageTemplateDetail>({ url: BASE_URL, method: "post", data });
  },

  /** 删除（逻辑删除，业务侧回落内置文案） */
  remove(id: string) {
    return request<unknown, unknown>({ url: `${BASE_URL}/${id}/delete`, method: "post" });
  },

  /** 渲染预览：把正文里的 ${变量} 按给定值替换 */
  preview(content: string, vars: Record<string, string>) {
    return request<unknown, string>({ url: `${BASE_URL}/preview`, method: "post", data: { content, vars } });
  },
};

export default MessageTemplateAPI;