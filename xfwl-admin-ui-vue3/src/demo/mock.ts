/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/xfwl
 * 描述：演示站假数据与接口匹配规则（只在 VITE_DEMO 模式下生效，不参与真实环境）
 */

import routes from "./data/routes.json";
import demoPages from "./data/pages.json";
import type { OrderRecord } from "@/api/order";
import { bootstrap, commit, getState } from "./store";

/** 演示站统一时间基准：以访问当天为“今天”，避免截图里的日期越放越旧 */
const TODAY = new Date();

function dayOffset(offset: number): Date {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + offset);
  return d;
}

function fmt(d: Date, withTime = true): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  return withTime ? `${date} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}` : date;
}

/** 车型样例：尺寸/准载/容积按真实箱式车与冷藏车规格给出 */
const TRUCK_TYPE_SPEC: [string, number, number, number, number, number, string[]][] = [
  ["4.2 米厢式", 4.2, 2.1, 2.1, 2.5, 18.5, ["普货", "小件"]],
  ["6.8 米厢式", 6.8, 2.4, 2.4, 8, 39, ["普货", "家电"]],
  ["9.6 米厢式", 9.6, 2.45, 2.6, 15, 61, ["普货", "家电", "服装"]],
  ["13 米高栏", 13, 2.5, 2.8, 32, 90, ["普货", "钢材"]],
  ["17.5 米平板", 17.5, 3, 1.2, 35, 63, ["大件", "设备"]],
  ["9.6 米冷藏", 9.6, 2.4, 2.5, 14, 58, ["冷链", "生鲜"]],
  ["7.6 米冷藏", 7.6, 2.3, 2.4, 10, 42, ["冷链"]],
  ["4.2 米冷藏", 4.2, 2, 2, 2, 16, ["冷链", "医药"]],
];

const TRUCK_TYPES = TRUCK_TYPE_SPEC.map(([name, long, width, high, load, volume, goods], i) => ({
  id: `TT${1001 + i}`,
  name,
  allowableLoad: load,
  allowableVolume: volume,
  measureLong: long,
  measureWidth: width,
  measureHigh: high,
  status: 1,
  goodsTypes: goods.map((g, gi) => ({ id: `G${gi + 1}`, name: g })),
}));

/** 订单样例：状态覆盖 1~12，金额按同城/城际区分 */
const SEED_ORDERS = [
  {
    id: "XFTMS20261130001",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 26 * 60 * 1000)),
    memberId: "1001",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420102", name: "江岸区" },
    receiverAddress: "解放大道 1168 号 中环大厦 12 层",
    receiverName: "周敏",
    receiverPhone: "138****6621",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420111", name: "洪山区" },
    senderAddress: "关山大道 355 号 光谷软件园 C6 栋",
    senderName: "心飞供应链（武汉）",
    senderPhone: "027-8765****",
    paymentMethod: 1,
    paymentStatus: 2,
    amount: 68.5,
    status: 1,
  },
  {
    id: "XFTMS20261130002",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 52 * 60 * 1000)),
    memberId: "1002",
    receiverProvince: { id: "430000", name: "湖南省" },
    receiverCity: { id: "430100", name: "长沙市" },
    receiverCounty: { id: "430102", name: "芙蓉区" },
    receiverAddress: "五一大道 800 号 华远国际 21 楼",
    receiverName: "李承泽",
    receiverPhone: "139****2208",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420102", name: "江岸区" },
    senderAddress: "沿江大道 66 号 江城明珠 3 栋",
    senderName: "武汉吉泰机电",
    senderPhone: "027-8233****",
    paymentMethod: 2,
    paymentStatus: 1,
    amount: 328,
    status: 4,
  },
  {
    id: "XFTMS20261130003",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 96 * 60 * 1000)),
    memberId: "1003",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420106", name: "武昌区" },
    receiverAddress: "中南路 7 号 保利广场 A 座 1806",
    receiverName: "陈嘉禾",
    receiverPhone: "186****9034",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420103", name: "江汉区" },
    senderAddress: "青年路 308 号 泛海国际 SOHO 城",
    senderName: "武汉云途电商仓",
    senderPhone: "027-8551****",
    paymentMethod: 1,
    paymentStatus: 2,
    amount: 42,
    status: 6,
  },
  {
    id: "XFTMS20261130004",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 140 * 60 * 1000)),
    memberId: "1004",
    receiverProvince: { id: "360000", name: "江西省" },
    receiverCity: { id: "360100", name: "南昌市" },
    receiverCounty: { id: "360102", name: "东湖区" },
    receiverAddress: "八一大道 333 号 财富广场 B 座",
    receiverName: "吴晓芸",
    receiverPhone: "137****4419",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420112", name: "东西湖区" },
    senderAddress: "吴家山台商投资区 机电产业园 5 号库",
    senderName: "武汉中科精密",
    senderPhone: "027-8399****",
    paymentMethod: 2,
    paymentStatus: 1,
    amount: 586,
    status: 8,
  },
  {
    id: "XFTMS20261130005",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 200 * 60 * 1000)),
    memberId: "1005",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420105", name: "汉阳区" },
    receiverAddress: "王家湾 汉商 21 世纪购物中心 3 层",
    receiverName: "孙浩",
    receiverPhone: "135****7712",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420106", name: "武昌区" },
    senderAddress: "徐东大街 100 号 中冶南方大厦",
    senderName: "武汉文印图文",
    senderPhone: "027-8722****",
    paymentMethod: 1,
    paymentStatus: 2,
    amount: 55.5,
    status: 10,
  },
  {
    id: "XFTMS20261130006",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 260 * 60 * 1000)),
    memberId: "1006",
    receiverProvince: { id: "410000", name: "河南省" },
    receiverCity: { id: "410100", name: "郑州市" },
    receiverCounty: { id: "410105", name: "金水区" },
    receiverAddress: "农业路 168 号 中原银行大厦 9 层",
    receiverName: "郑立群",
    receiverPhone: "158****3367",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420104", name: "硚口区" },
    senderAddress: "解放大道 218 号 汉正街 市场 3 号仓",
    senderName: "汉正街服饰批发",
    senderPhone: "027-8375****",
    paymentMethod: 2,
    paymentStatus: 1,
    amount: 412,
    status: 9,
  },
  {
    id: "XFTMS20261130007",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 320 * 60 * 1000)),
    memberId: "1007",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420111", name: "洪山区" },
    receiverAddress: "珞喻路 1230 号 华中科技大学 教工宿舍 22 栋",
    receiverName: "方正",
    receiverPhone: "130****5528",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420107", name: "青山区" },
    senderAddress: "和平大道 1288 号 武钢大厦",
    senderName: "武汉恒信工贸",
    senderPhone: "027-8655****",
    paymentMethod: 1,
    paymentStatus: 3,
    amount: 76,
    status: 12,
  },
  {
    id: "XFTMS20261130008",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 380 * 60 * 1000)),
    memberId: "1008",
    receiverProvince: { id: "440000", name: "广东省" },
    receiverCity: { id: "440100", name: "广州市" },
    receiverCounty: { id: "440106", name: "天河区" },
    receiverAddress: "珠江新城 富力中心 26 层",
    receiverName: "梁文博",
    receiverPhone: "136****8813",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420112", name: "东西湖区" },
    senderAddress: "金银湖路 18 号 科技园 2 号库",
    senderName: "武汉光谷电子",
    senderPhone: "027-8466****",
    paymentMethod: 2,
    paymentStatus: 1,
    amount: 1240,
    status: 5,
  },
  {
    id: "XFTMS20261130009",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 460 * 60 * 1000)),
    memberId: "1009",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420102", name: "江岸区" },
    receiverAddress: "京汉大道 皖通路 融科中心 15 层",
    receiverName: "谢文静",
    receiverPhone: "187****4790",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420105", name: "汉阳区" },
    senderAddress: "龙阳大道 王家湾 家居广场 5 号馆",
    senderName: "武汉欧派家居",
    senderPhone: "027-8488****",
    paymentMethod: 1,
    paymentStatus: 2,
    amount: 96,
    status: 3,
  },
  {
    id: "XFTMS20261130010",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 520 * 60 * 1000)),
    memberId: "1010",
    receiverProvince: { id: "320000", name: "江苏省" },
    receiverCity: { id: "320100", name: "南京市" },
    receiverCounty: { id: "320102", name: "玄武区" },
    receiverAddress: "中山路 288 号 新丽华中心 12 层",
    receiverName: "顾晓东",
    receiverPhone: "150****6620",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420111", name: "洪山区" },
    senderAddress: "黄家湖大学城 创业街 6 号",
    senderName: "武汉智联设备",
    senderPhone: "027-8799****",
    paymentMethod: 2,
    paymentStatus: 1,
    amount: 735,
    status: 2,
  },
  {
    id: "XFTMS20261130011",
    orderType: 1,
    pickupType: 2,
    createTime: fmt(new Date(TODAY.getTime() - 600 * 60 * 1000)),
    memberId: "1011",
    receiverProvince: { id: "420000", name: "湖北省" },
    receiverCity: { id: "420100", name: "武汉市" },
    receiverCounty: { id: "420107", name: "青山区" },
    receiverAddress: "建设二路 青宜居 12 栋 2 单元",
    receiverName: "贺子豪",
    receiverPhone: "132****1184",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420103", name: "江汉区" },
    senderAddress: "江汉路 步行街 中心百货 4 层",
    senderName: "武汉潮玩数码",
    senderPhone: "027-8272****",
    paymentMethod: 1,
    paymentStatus: 2,
    amount: 38,
    status: 7,
  },
  {
    id: "XFTMS20261130012",
    orderType: 2,
    pickupType: 1,
    createTime: fmt(new Date(TODAY.getTime() - 700 * 60 * 1000)),
    memberId: "1012",
    receiverProvince: { id: "510000", name: "四川省" },
    receiverCity: { id: "510100", name: "成都市" },
    receiverCounty: { id: "510107", name: "武侯区" },
    receiverAddress: "天府大道 北段 1 号 高新国际广场",
    receiverName: "罗宇",
    receiverPhone: "189****7751",
    senderProvince: { id: "420000", name: "湖北省" },
    senderCity: { id: "420100", name: "武汉市" },
    senderCounty: { id: "420112", name: "东西湖区" },
    senderAddress: "临空港大道 保税物流中心 B 库",
    senderName: "武汉跨境仓",
    senderPhone: "027-8336****",
    paymentMethod: 2,
    paymentStatus: 3,
    amount: 1680,
    status: 11,
  },
];

/**
 * 首次访问把样例写进浏览器，之后所有读写都走这一份
 * 于是「新建订单 → 刷新页面 → 还在」在纯前端也能成立
 */
bootstrap(() => ({
  orders: SEED_ORDERS as unknown as OrderRecord[],
  seq: 0,
  savedAt: new Date().toISOString(),
}));

/** 订单详情：列表字段 + 详情页额外字段 */
function orderDetail(id: string) {
  const list = getState().orders;
  const base = list.find((o) => o.id === id) ?? list[0];
  if (!base) {
    return { id, status: 1, orderType: 1, distance: 18.6, cargoList: [] };
  }
  return {
    ...base,
    id,
    distance: base.distance ?? (base.orderType === 1 ? 18.6 : 358.2),
    estimatedArrivalTime: fmt(dayOffset(1), false),
    cancelReason: base.status === 12 ? (base as any).cancelReason ?? "客户临时取消发货" : undefined,
    cargoList: [
      {
        name: "文件袋",
        quantity: 1,
        weight: 0.5,
        volume: 0.01,
        goodsTypeName: "文件 / 票据",
      },
    ],
  };
}

/**
 * 演示用行政区划：只保留常用省市，够级联三级。
 * 之前这里直接吃生成器产出的假数据，级联里冒出"吉泰机电5"这种公司名，录单时一眼就露馅。
 */
const AREA_DATA: Array<{ id: number; parentId: number; name: string; level: number }> = [
  { id: 420000, parentId: 0, name: "湖北省", level: 0 },
  { id: 430000, parentId: 0, name: "湖南省", level: 0 },
  { id: 410000, parentId: 0, name: "河南省", level: 0 },
  { id: 440000, parentId: 0, name: "广东省", level: 0 },
  { id: 320000, parentId: 0, name: "江苏省", level: 0 },
  { id: 510000, parentId: 0, name: "四川省", level: 0 },

  { id: 420100, parentId: 420000, name: "武汉市", level: 1 },
  { id: 420200, parentId: 420000, name: "黄石市", level: 1 },
  { id: 420500, parentId: 420000, name: "宜昌市", level: 1 },
  { id: 420600, parentId: 420000, name: "襄阳市", level: 1 },
  { id: 430100, parentId: 430000, name: "长沙市", level: 1 },
  { id: 430200, parentId: 430000, name: "株洲市", level: 1 },
  { id: 410100, parentId: 410000, name: "郑州市", level: 1 },
  { id: 410300, parentId: 410000, name: "洛阳市", level: 1 },
  { id: 440100, parentId: 440000, name: "广州市", level: 1 },
  { id: 440300, parentId: 440000, name: "深圳市", level: 1 },
  { id: 320100, parentId: 320000, name: "南京市", level: 1 },
  { id: 320500, parentId: 320000, name: "苏州市", level: 1 },
  { id: 510100, parentId: 510000, name: "成都市", level: 1 },
  { id: 510700, parentId: 510000, name: "绵阳市", level: 1 },

  { id: 420102, parentId: 420100, name: "江岸区", level: 2 },
  { id: 420103, parentId: 420100, name: "江汉区", level: 2 },
  { id: 420104, parentId: 420100, name: "硚口区", level: 2 },
  { id: 420105, parentId: 420100, name: "汉阳区", level: 2 },
  { id: 420106, parentId: 420100, name: "武昌区", level: 2 },
  { id: 420111, parentId: 420100, name: "洪山区", level: 2 },
  { id: 420112, parentId: 420100, name: "东西湖区", level: 2 },
  { id: 420115, parentId: 420100, name: "江夏区", level: 2 },
  { id: 420202, parentId: 420200, name: "黄石港区", level: 2 },
  { id: 420203, parentId: 420200, name: "西塞山区", level: 2 },
  { id: 420502, parentId: 420500, name: "西陵区", level: 2 },
  { id: 420503, parentId: 420500, name: "伍家岗区", level: 2 },
  { id: 420602, parentId: 420600, name: "襄城区", level: 2 },
  { id: 420606, parentId: 420600, name: "樊城区", level: 2 },
  { id: 430102, parentId: 430100, name: "芙蓉区", level: 2 },
  { id: 430103, parentId: 430100, name: "天心区", level: 2 },
  { id: 430104, parentId: 430100, name: "岳麓区", level: 2 },
  { id: 430105, parentId: 430100, name: "开福区", level: 2 },
  { id: 430111, parentId: 430100, name: "雨花区", level: 2 },
  { id: 430202, parentId: 430200, name: "荷塘区", level: 2 },
  { id: 410102, parentId: 410100, name: "中原区", level: 2 },
  { id: 410103, parentId: 410100, name: "二七区", level: 2 },
  { id: 410105, parentId: 410100, name: "金水区", level: 2 },
  { id: 410302, parentId: 410300, name: "老城区", level: 2 },
  { id: 410303, parentId: 410300, name: "西工区", level: 2 },
  { id: 440103, parentId: 440100, name: "荔湾区", level: 2 },
  { id: 440104, parentId: 440100, name: "越秀区", level: 2 },
  { id: 440106, parentId: 440100, name: "天河区", level: 2 },
  { id: 440111, parentId: 440100, name: "白云区", level: 2 },
  { id: 440305, parentId: 440300, name: "南山区", level: 2 },
  { id: 440304, parentId: 440300, name: "福田区", level: 2 },
  { id: 320102, parentId: 320100, name: "玄武区", level: 2 },
  { id: 320104, parentId: 320100, name: "秦淮区", level: 2 },
  { id: 320106, parentId: 320100, name: "鼓楼区", level: 2 },
  { id: 320505, parentId: 320500, name: "虎丘区", level: 2 },
  { id: 320507, parentId: 320500, name: "相城区", level: 2 },
  { id: 510104, parentId: 510100, name: "锦江区", level: 2 },
  { id: 510105, parentId: 510100, name: "青羊区", level: 2 },
  { id: 510107, parentId: 510100, name: "武侯区", level: 2 },
  { id: 510703, parentId: 510700, name: "涪城区", level: 2 },
];

/** 区划 id → 名称：新建订单时前端只传 id，这里转回可读地名，避免详情页显示一串编码 */
function areaNameMap(): Record<string, string> {
  const map: Record<string, string> = {};
  AREA_DATA.forEach((item) => {
    map[String(item.id)] = item.name;
  });
  return map;
}

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** axios 请求体可能是对象，也可能已被拦截器序列化成 JSON 字符串，这里统一解包 */
function bodyOf(config: any): any {
  const data = config?.data;
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data ?? {};
}

/** 演示计费：按同城/城际给基础价 + 重量单价，金额只用于展示观感 */
function estimateAmount(payload: any, distance: number): number {
  const weight = Number(payload?.orderCargoDto?.totalWeight ?? 1) || 1;
  const base = distance > 100 ? 120 : 28;
  const unit = distance > 100 ? 12 : 6;
  return Math.round((base + weight * unit) * 100) / 100;
}

/** 新建订单：生成单号、补全地址名称、按地址判断同城/城际，然后落库 */
function createOrder(payload: any): any {
  const state = getState();
  state.seq = (state.seq ?? 0) + 1;
  const now = new Date();
  const names = areaNameMap();
  const area = (id: unknown) => ({
    id: String(id ?? ""),
    name: names[String(id ?? "")] ?? "演示地区",
  });
  const sameProvince =
    String(payload?.senderProvinceId ?? "").slice(0, 2) === String(payload?.receiverProvinceId ?? "").slice(0, 2);
  const distance = sameProvince ? 18.6 : 358.2;
  const paymentMethod = Number(payload?.paymentMethod) || 1;

  const order: any = {
    id: `XFTMS${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(state.seq, 3)}`,
    orderType: sameProvince ? 1 : 2,
    pickupType: Number(payload?.pickupType) || 2,
    createTime: fmt(now),
    memberId: String(1000 + state.seq),
    senderProvince: area(payload?.senderProvinceId),
    senderCity: area(payload?.senderCityId),
    senderCounty: area(payload?.senderCountyId),
    senderAddress: String(payload?.senderAddress ?? ""),
    senderName: String(payload?.senderName ?? ""),
    senderPhone: String(payload?.senderPhone ?? ""),
    receiverProvince: area(payload?.receiverProvinceId),
    receiverCity: area(payload?.receiverCityId),
    receiverCounty: area(payload?.receiverCountyId),
    receiverAddress: String(payload?.receiverAddress ?? ""),
    receiverName: String(payload?.receiverName ?? ""),
    receiverPhone: String(payload?.receiverPhone ?? ""),
    paymentMethod,
    paymentStatus: paymentMethod === 1 ? 2 : 1,
    amount: estimateAmount(payload, distance),
    distance,
    status: 1,
  };

  state.orders.unshift(order);
  commit();
  return orderDetail(order.id);
}

/** 更新订单：只覆盖真正传上来的字段，空值不参与，避免把已有数据抹掉 */
function updateOrder(id: string, patch: any): any {
  const state = getState();
  const index = state.orders.findIndex((o) => o.id === id);
  if (index >= 0) {
    const clean = Object.fromEntries(
      Object.entries(patch ?? {}).filter(([, value]) => value !== undefined && value !== null && value !== ""),
    );
    state.orders[index] = { ...state.orders[index], ...clean, id } as OrderRecord;
    commit();
    return orderDetail(id);
  }
  return orderDetail(id);
}

/** 订单列表：先按提交上来的条件过滤，再切片分页，翻页与总数才对得上 */
function queryOrders(config: any) {
  const q = bodyOf(config);
  let rows = getState().orders.slice();
  const eq = (field: keyof OrderRecord, value: unknown) => {
    if (value === undefined || value === null || value === "") return;
    rows = rows.filter((row) => Number(row[field]) === Number(value));
  };
  const like = (field: keyof OrderRecord, value: unknown) => {
    if (!value) return;
    const needle = String(value);
    rows = rows.filter((row) => String(row[field] ?? "").includes(needle));
  };
  eq("status", q.status);
  eq("orderType", q.orderType);
  eq("pickupType", q.pickupType);
  like("id", q.id);
  like("senderName", q.senderName);
  like("receiverName", q.receiverName);
  like("memberId", q.memberId);
  if (q.startTime) rows = rows.filter((row) => String(row.createTime ?? "") >= String(q.startTime));
  if (q.endTime) rows = rows.filter((row) => String(row.createTime ?? "") <= String(q.endTime));

  const page = Number(q.page ?? 1) || 1;
  const pageSize = Number(q.pageSize ?? 10) || 10;
  const start = (page - 1) * pageSize;
  return {
    items: rows.slice(start, start + pageSize),
    counts: rows.length,
    page,
    pagesize: pageSize,
    pages: Math.max(1, Math.ceil(rows.length / pageSize)),
  };
}

/** 工作台总览 */
const OVERVIEW = {
  todayOrderCount: 26,
  onTruckCount: 14,
  pendingCount: 9,
  inTransitCount: 8,
  completedCount: 118,
  todayCompletedCount: 21,
  todayTaskCount: 17,
  taskStatusCounts: [
    { name: "待执行", value: 6 },
    { name: "执行中", value: 9 },
    { name: "已完成", value: 42 },
    { name: "已取消", value: 2 },
    { name: "异常", value: 1 },
  ],
};

/** 近 7 日趋势 */
function trend(): Array<{ date: string; orderCount: number; completedCount: number }> {
  const values = [
    [18, 15],
    [22, 19],
    [16, 14],
    [27, 21],
    [31, 24],
    [24, 20],
    [26, 21],
  ];
  return values.map(([orderCount, completedCount], index) => ({
    date: fmt(dayOffset(index - 6), false),
    orderCount,
    completedCount,
  }));
}

/** 待处理运单 */
const TODO = [
  {
    id: "XFTMS20261130003",
    orderNo: "XFTMS20261130003",
    senderName: "武汉云途电商仓",
    status: 6,
    statusText: "运输中",
    createTime: fmt(new Date(TODAY.getTime() - 96 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130004",
    orderNo: "XFTMS20261130004",
    senderName: "武汉中科精密",
    status: 8,
    statusText: "待派送",
    createTime: fmt(new Date(TODAY.getTime() - 140 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130006",
    orderNo: "XFTMS20261130006",
    senderName: "汉正街服饰批发",
    status: 9,
    statusText: "派送中",
    createTime: fmt(new Date(TODAY.getTime() - 260 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130008",
    orderNo: "XFTMS20261130008",
    senderName: "武汉光谷电子",
    status: 5,
    statusText: "待装车",
    createTime: fmt(new Date(TODAY.getTime() - 380 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130010",
    orderNo: "XFTMS20261130010",
    senderName: "武汉智联设备",
    status: 2,
    statusText: "已取件",
    createTime: fmt(new Date(TODAY.getTime() - 520 * 60 * 1000)),
  },
];

/** 运营大屏汇总 */
const BIGSCREEN = {
  todayOrderCount: 26,
  todayTransportOrderCount: 24,
  todayTaskCount: 17,
  activeTruckCount: 14,
  pendingTruckCount: 6,
  idleTruckCount: 5,
  totalTruckCount: 25,
  taskStatusCounts: OVERVIEW.taskStatusCounts,
  lineVolumes: [
    { name: "武汉 → 长沙", taskCount: 42 },
    { name: "武汉 → 郑州", taskCount: 36 },
    { name: "武汉 → 南昌", taskCount: 28 },
    { name: "武汉 → 南京", taskCount: 24 },
    { name: "武汉 → 成都", taskCount: 19 },
    { name: "武汉 → 广州", taskCount: 16 },
    { name: "武汉同城 · 江岸线", taskCount: 61 },
    { name: "武汉同城 · 洪山线", taskCount: 55 },
  ],
  onTimeRate: 96.4,
};

/** 登录返回值（前端只取 token，其余字段用于日志可读） */
const LOGIN_RESULT = {
  token: "demo-session-token",
  userId: "1",
  account: "admin",
  name: "演示管理员",
  avatar: "",
  orgId: 1,
  tenantId: 1,
  permissionsList: ["*"],
};

/** 当前用户信息：roles 命中 ADMIN 即全量权限，所有按钮与页面都可见 */
const ME = {
  userId: "1",
  username: "admin",
  nickname: "演示管理员",
  avatar: "",
  roles: ["ADMIN"],
  perms: ["*"],
  canSwitchTenant: false,
};

/** 演示菜单树：由 routes.json 生成 sys_menu 结构（目录 C / 菜单 M / 按钮 B），菜单页与角色授权页共用 */
function buildMenuTree(): any[] {
  let seq = 0;
  const nextId = () => `M${++seq}`;
  const build = (nodes: any[], parentId: string): any[] =>
    nodes.map((n: any, idx: number) => {
      const children = (n?.children ?? []) as any[];
      const mod = String(n?.path ?? "").replace(/^\//, "").split("/")[0] || "system";
      const node: any = {
        id: nextId(),
        parentId,
        name: n?.meta?.title ?? n?.name ?? "菜单",
        type: children.length > 0 ? "C" : "M",
        routePath: n?.path ?? "",
        path: n?.path ?? "",
        component: n?.component ?? "",
        perm: children.length > 0 ? "" : `${mod}:list`,
        icon: n?.meta?.icon ?? "",
        sort: idx + 1,
        visible: 1,
        children: [] as any[],
      };
      node.children = children.length
        ? build(children, node.id)
        : [
            { id: nextId(), parentId: node.id, name: "查询", type: "B", perm: `${mod}:view`, sort: 1, visible: 1, children: [] },
            { id: nextId(), parentId: node.id, name: "编辑", type: "B", perm: `${mod}:edit`, sort: 2, visible: 1, children: [] },
          ];
      return node;
    });
  return build(routes as any, "0");
}

/** 字典项池：按字典编码给出符合业务语义的选项 */
const DICT_ITEMS: Record<string, string[]> = {
  ORDER_STATUS: ["待取件", "已取件", "待装车", "运输中", "待派送", "已签收", "拒收", "已取消"],
  PAY_METHOD: ["预结", "到付", "月结"],
  TRANSPORT_TYPE: ["同城", "城际"],
  ALARM_TYPE: ["超速", "长时间停留", "偏离线路", "温度异常"],
  FEE_TYPE: ["基础运费", "装卸费", "冷链附加费", "上楼费"],
  TRUCK_STATUS: ["空闲", "运输中", "维修中", "停用"],
  BILL_TYPE: ["运费账单", "结算单", "发票"],
  SETTLE_STATUS: ["待结算", "已结算", "已核销"],
};

function dictItems(code: string) {
  const labels = DICT_ITEMS[code] ?? ["常规", "加急", "次日达", "当日达"];
  const tags = ["primary", "success", "warning", "danger", "info"];
  return labels.map((label, i) => ({
    id: `${code}-${i + 1}`,
    label,
    value: String(i + 1),
    tagType: tags[i % tags.length],
    sort: i + 1,
    status: 1,
  }));
}

/** 通用分页空壳：同时给出 items/records/list 三套字段，适配各页面取法 */
function emptyPage(config: any) {
  const page = Number(config?.params?.page ?? 1) || 1;
  const size = Number(config?.params?.pageSize ?? 10) || 10;
  return {
    items: [],
    counts: 0,
    page,
    pagesize: size,
    pages: 0,
    records: [],
    total: 0,
    list: [],
    totalCount: 0,
    rows: [],
  };
}

type DemoPageEntry = { rows: Record<string, unknown>[]; total: number; method: string; kind: string };

/** 把逐页假数据包成各页面能读懂的分页壳（items/records/list + counts/total 全给） */
function pageShell(rows: Record<string, unknown>[], config: any) {
  const params = config?.data ?? config?.params ?? {};
  const page = Number(params.page ?? params.pageNo ?? 1) || 1;
  const size = Number(params.pageSize ?? params.size ?? 10) || 10;
  return {
    items: rows,
    counts: rows.length,
    page,
    pagesize: size,
    pages: 1,
    records: rows,
    total: rows.length,
    list: rows,
    totalCount: rows.length,
    rows,
  };
}

/** 未知写操作统一返回成功空值 */
const WRITE_OK = null;

/** 判断是否写操作（订单分页虽然走 POST，但语义是读） */
function isWrite(method: string, url: string): boolean {
  if (method === "get") return false;
  if (/\/page$|\/list$|\/options$|\/orderMsg$|\/tree$|\/export/.test(url)) return false;
  return true;
}

export type DemoHit = { data: unknown; persisted?: boolean } | { binary: true } | null;

/**
 * 演示接口路由表：命中返回假数据，未命中由调用方走通用兜底
 */
export function resolveDemo(config: any): DemoHit {
  const url = String(config?.url ?? "").split("?")[0];
  const method = String(config?.method ?? "get").toLowerCase();

  // 认证
  if (url.endsWith("/api/auth/anno/login")) return { data: LOGIN_RESULT };
  if (url.endsWith("/api/auth/anno/logout")) return { data: null };
  if (url.includes("/api/auth/anno/captcha")) return { binary: true };

  // 用户与菜单
  if (url.endsWith("/api/v1/users/me")) return { data: ME };
  if (url.includes("/api/v1/menus/routes")) return { data: routes };

  // 功能菜单：菜单管理页与角色授权页共用同一棵 sys_menu 树
  if (url.endsWith("/api/v1/menus")) return { data: buildMenuTree() };

  // 字典项：/api/v1/dicts/{dictCode}/items 分页与下拉选项
  const dictItemMatch = url.match(/\/api\/v1\/dicts\/([^/?]+)\/items$/);
  if (dictItemMatch) return { data: pageShell(dictItems(dictItemMatch[1]), config) };
  const dictOptionMatch = url.match(/\/api\/v1\/dicts\/([^/?]+)\/items\/options$/);
  if (dictOptionMatch) {
    return { data: dictItems(dictOptionMatch[1]).map((item) => ({ label: item.label, value: item.value })) };
  }

  // 行政区划级联：按 parentId 返回直属下级，parentId 为空时给省级
  if (url.includes("/api/auth/area/children")) {
    const parentId = Number(config?.params?.parentId ?? 0) || 0;
    return {
      data: AREA_DATA.filter((item) => item.parentId === parentId).map((item) => ({
        id: item.id,
        parentId: item.parentId,
        name: item.name,
        level: item.level,
      })),
    };
  }

  // 下拉选项：录单表单要选货物类型、车型，缺了这两个接口表单直接卡住选不了
  if (url.endsWith("/api/manager/common/goodsType/simple")) {
    return {
      data: [
        { id: "GT01", name: "文件 / 票据", unit: "件" },
        { id: "GT02", name: "服装百货", unit: "箱" },
        { id: "GT03", name: "家电数码", unit: "件" },
        { id: "GT04", name: "五金配件", unit: "托" },
        { id: "GT05", name: "冷链生鲜", unit: "箱" },
      ],
    };
  }
  if (url.endsWith("/api/manager/common/truckType/simple")) {
    return {
      data: TRUCK_TYPES.map((item) => ({
        id: item.id,
        name: item.name,
        allowableLoad: item.allowableLoad,
        allowableVolume: item.allowableVolume,
      })),
    };
  }

  // 授权状态：演示站按已激活返回，避免"体验版 / 购买商业授权"提示打断观感
  if (url.endsWith("/api/v1/license/status")) {
    return {
      data: {
        status: "VALID",
        activated: true,
        licensee: "心飞物流（演示实例）",
        type: "ENTERPRISE",
        instances: 25,
        issuedAt: dayOffset(-30).getTime(),
        expiresAt: dayOffset(335).getTime(),
        source: "FILE",
        fingerprintMasked: "3F2A **** **** 8C71",
        message: "授权有效",
      },
    };
  }

  // 工作台
  if (url.endsWith("/api/manager/dashboard/overview")) return { data: OVERVIEW };
  if (url.endsWith("/api/manager/dashboard/trend")) return { data: trend() };
  if (url.endsWith("/api/manager/dashboard/todo")) return { data: TODO };
  if (url.includes("/api/manager/dashboard/bigscreen/summary")) return { data: BIGSCREEN };

  // 订单
  // 车型：手写规格表，避免通用生成器把尺寸/准载/货物类型填成公司名
  if (url.endsWith("/api/manager/transfor-center/bussiness/truckType/page")) {
    return { data: pageShell(TRUCK_TYPES, config) };
  }
  if (url.endsWith("/api/manager/order-manager/order/page")) {
    return { data: queryOrders(config) };
  }
  if (url.endsWith("/api/manager/order-manager/order/orderMsg")) {
    const payload = bodyOf(config);
    const sameProvince =
      String(payload?.senderProvinceId ?? "").slice(0, 2) === String(payload?.receiverProvinceId ?? "").slice(0, 2);
    const distance = sameProvince ? 18.6 : 358.2;
    const amount = estimateAmount(payload, distance);
    return { data: { amount: amount.toFixed(2), distance } };
  }
  // 新建订单：必须放在详情匹配之前，否则 /order/create 会被当成 id=create 的详情
  if (url.endsWith("/api/manager/order-manager/order/create")) {
    return { data: createOrder(bodyOf(config)), persisted: true };
  }
  const orderActionMatch = url.match(/\/api\/manager\/order-manager\/order\/([^/]+)\/(cancel|pay|reprice)$/);
  if (orderActionMatch) {
    const [, id, action] = orderActionMatch;
    const state = getState();
    const index = state.orders.findIndex((o) => o.id === id);
    if (index >= 0) {
      if (action === "cancel") {
        state.orders[index] = {
          ...state.orders[index],
          status: 12,
          cancelReason: String(bodyOf(config)?.reason ?? "演示环境取消"),
          cancelTime: fmt(new Date()),
        } as OrderRecord;
      }
      if (action === "pay") {
        state.orders[index] = { ...state.orders[index], paymentStatus: 2 } as OrderRecord;
      }
      if (action === "reprice") {
        const current = Number(state.orders[index].amount ?? 0);
        state.orders[index] = {
          ...state.orders[index],
          amount: Math.round(current * 1.06 * 100) / 100,
        } as OrderRecord;
      }
      commit();
    }
    if (action === "cancel") return { data: { warnings: [] }, persisted: true };
    if (action === "reprice") return { data: { amount: state.orders[index]?.amount ?? 0 }, persisted: true };
    return { data: null, persisted: true };
  }
  const orderDetailMatch = url.match(/\/api\/manager\/order-manager\/order\/([^/]+)$/);
  if (orderDetailMatch && method === "get") {
    return { data: orderDetail(orderDetailMatch[1]) };
  }
  if (orderDetailMatch && method === "post") {
    return { data: updateOrder(orderDetailMatch[1], bodyOf(config)), persisted: true };
  }

  // 逐页演示数据：scripts/gen-demo-pages.py 按各页表格列定义生成，保证单元格不空
  const pageEntry = (demoPages as Record<string, DemoPageEntry>)[url];
  if (pageEntry) {
    if (url === "/api/v1/menus") return { data: buildMenuTree() };
    return { data: pageEntry.kind === "page" ? pageShell(pageEntry.rows, config) : pageEntry.rows };
  }

  if (isWrite(method, url)) return { data: WRITE_OK, persisted: false };

  // 下拉选项类接口一律返回空数组，避免页面渲染异常
  if (/\/options$|\/tree$|\/simple-list$/.test(url)) return { data: [] };

  // 剩余读接口统一空分页，表格显示标准空态
  return { data: emptyPage(config) };
}
