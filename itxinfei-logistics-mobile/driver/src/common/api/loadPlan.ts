// 配载方案接口（C8《77》§9.2）：司机端经 /web-driver BFF 转发 WORK /load-plan
// BFF 已做「方案绑定司机=当前登录用户」归属校验；失败由 request 统一提示并 reject，调用方禁止静默成功。
import { get, post } from '../request'
import { BASE_URL } from '../config'

/** 方案状态（对齐 WORK LoadPlanStatus） */
export const LOAD_PLAN_STATUS = {
  /** 待人工处理 */
  PENDING_MANUAL: 1,
  /** 已确认 */
  CONFIRMED: 2,
  /** 装车中 */
  LOADING: 3,
  /** 已封签（发运门禁状态） */
  SEALED: 4,
  /** 已卸车 */
  UNLOADED: 5,
  /** 已取消 */
  CANCELLED: 6,
} as const

/** 清单装车状态（对齐 WORK WorkLoadPlanOrder） */
export const LOAD_ORDER_STATUS = {
  /** 待装/待卸 */
  WAITING: 0,
  /** 已完成 */
  LOADED: 1,
  /** 异常 */
  EXCEPTION: 2,
  /** 人工豁免 */
  MANUAL_EXEMPT: 3,
} as const

export interface LoadPlanOrder {
  id?: string
  planId?: string
  taskId?: string
  transportOrderId?: string
  orderId?: string
  cargoName?: string
  cargoBarcode?: string
  plannedQuantity?: number
  loadedQuantity?: number
  unloadedQuantity?: number
  loadSeq?: number
  loadStatus?: number
  unloadStatus?: number
  loadedTime?: string
  exceptionCode?: string
  exceptionRemark?: string
}

export interface LoadPlan {
  id: string
  planNo?: string
  taskId?: string
  status?: number
  source?: number
  driverId?: string
  plannedQuantity?: number
  plannedWeight?: number
  plannedVolume?: number
  loadedQuantity?: number
  loadedWeight?: number
  loadedVolume?: number
  weightUtilization?: number
  volumeUtilization?: number
  loadingStatus?: number
  sealNo?: string
  failReason?: string
  remark?: string
  planDepartureTime?: string
  sealedTime?: string
  orders?: LoadPlanOrder[]
}

/**
 * 按运输任务查配载方案（含装车清单）；任务尚未配载时后端 code=0、data=null，如实返回 null。
 */
export function loadPlanByTask(taskId: string): Promise<LoadPlan | null> {
  return get(BASE_URL + '/business/load-plan/task/' + taskId)
}

/**
 * 装车/卸车扫码：eventType 1=装车 2=卸车，scanCode 传原始条码（BFF 负责解析为本方案运单）。
 * 返回 true=本次计入进度；false=重复扫码未重复计数（BFF 预判，WORK 仍幂等兜底）。
 */
export function loadPlanScan(
  planId: string,
  data: { scanCode: string; eventType?: number }
): Promise<boolean> {
  return post(BASE_URL + '/business/load-plan/' + planId + '/scan', data)
}

/** 封签（sealNo 为空由后端生成） */
export function loadPlanSeal(planId: string, sealNo?: string, remark?: string): Promise<unknown> {
  return post(BASE_URL + '/business/load-plan/' + planId + '/seal', { sealNo, remark })
}

/** 异常件人工豁免：需异常码与备注（对应 WORK manual-confirm） */
export function loadPlanException(
  planId: string,
  transportOrderId: string,
  exceptionCode: string,
  exceptionRemark: string
): Promise<unknown> {
  const query =
    '?transportOrderId=' +
    encodeURIComponent(transportOrderId) +
    '&exceptionCode=' +
    encodeURIComponent(exceptionCode || '') +
    '&exceptionRemark=' +
    encodeURIComponent(exceptionRemark || '')
  return post(BASE_URL + '/business/load-plan/' + planId + '/exception' + query, {})
}
