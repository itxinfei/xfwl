import request from "@/utils/request";

/**
 * 车次（运输班次）接口
 *
 * 后端 BFF：itxinfei-logistics-web-manager TransforCenterBusinessController
 *   GET  /transfor-center/bussiness/transportLine/trips?transportLineId=   列表（全量，无分页）
 *   GET  /transfor-center/bussiness/transportLine/trips/{id}                详情
 *   POST /transfor-center/bussiness/transportLine/trips                     新增
 *   PUT  /transfor-center/bussiness/transportLine/trips/{id}                更新
 *   DELETE /transfor-center/bussiness/transportLine/trips/{id}              删除（软停用）
 *   POST /transfor-center/bussiness/transportLine/trips/{id}/truckDriver    安排车辆/司机（全量替换）
 */
const TRIPS_BASE_URL = "/api/manager/transfor-center/bussiness/transportLine/trips";

/** 车次绑定的车辆/司机（列表项） */
export interface TripTruckDriver {
  truck?: { id: string; licensePlate?: string; brand?: string } | null;
  driver?: { userId: string; name?: string; mobile?: string } | null;
}

/** 车次信息（列表项/详情） */
export interface TransportTripsRecord {
  id: string;
  name: string;
  /** 发车时间 HH:mm */
  departureTime?: string;
  /**
   * 到达时间：BFF VO 有该字段，但 itxinfei-logistics-base 的 DTO/实体（XfTransportTrips）没有，
   * 保存不会落库——前端不采集、不展示，避免出现「填了存不住」的假功能。
   */
  arrivalTime?: string;
  transportLine?: { id: string; name?: string } | null;
  /** 周期：1 天 / 2 周 / 3 月 */
  period?: number;
  periodName?: string;
  truckDrivers?: TripTruckDriver[];
}

/** 车次保存入参：所属线路以嵌套对象提交（BFF 从 transportLine.id 取） */
export interface TransportTripsSavePayload {
  name: string;
  transportLine: { id: string };
  /** 发车时间 HH:mm，清空传 null */
  departureTime?: string | null;
  /** 周期 1/2/3（必填：base_transport_trips.period 为 NOT NULL 且无默认值） */
  period?: number | null;
}

/** 车次列表查询条件 */
export interface TransportTripsQuery {
  transportLineId?: string;
}

/** 车次-车辆/司机 绑定关系（提交体） */
export interface TripTruckDriverPayload {
  truck?: { id: string };
  driver?: { userId: string };
}

const TransportTripsAPI = {
  /** 车次列表（后端全量返回，前端做本地筛选与分页） */
  list(params: TransportTripsQuery = {}) {
    return request<unknown, TransportTripsRecord[]>({
      url: TRIPS_BASE_URL,
      method: "get",
      params,
    });
  },
  /** 车次详情 */
  getDetail(id: string) {
    return request<unknown, TransportTripsRecord>({
      url: `${TRIPS_BASE_URL}/${id}`,
      method: "get",
    });
  },
  /** 新增车次 */
  save(data: TransportTripsSavePayload) {
    return request<unknown, TransportTripsRecord>({
      url: TRIPS_BASE_URL,
      method: "post",
      data,
    });
  },
  /** 更新车次 */
  update(id: string, data: TransportTripsSavePayload) {
    return request<unknown, TransportTripsRecord>({
      url: `${TRIPS_BASE_URL}/${id}`,
      method: "put",
      data,
    });
  },
  /** 删除车次（BFF 实为软停用；已安排车辆/司机时后端 400 拒绝） */
  remove(id: string) {
    return request<unknown, unknown>({
      url: `${TRIPS_BASE_URL}/${id}`,
      method: "delete",
    });
  },
  /** 安排车辆/司机：整单覆盖该车次已有绑定（后端 batchSave 先删后插） */
  saveTruckDrivers(id: string, list: TripTruckDriverPayload[]) {
    return request<unknown, unknown>({
      url: `${TRIPS_BASE_URL}/${id}/truckDriver`,
      method: "post",
      data: list,
    });
  },
};

export default TransportTripsAPI;
