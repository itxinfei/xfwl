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

  { id: 420300, parentId: 420000, name: "十堰市", level: 1 },
  { id: 420700, parentId: 420000, name: "鄂州市", level: 1 },
  { id: 420800, parentId: 420000, name: "荆门市", level: 1 },
  { id: 420900, parentId: 420000, name: "孝感市", level: 1 },
  { id: 421000, parentId: 420000, name: "荆州市", level: 1 },
  { id: 421100, parentId: 420000, name: "黄冈市", level: 1 },
  { id: 421200, parentId: 420000, name: "咸宁市", level: 1 },
  { id: 421300, parentId: 420000, name: "随州市", level: 1 },
  { id: 422800, parentId: 420000, name: "恩施州", level: 1 },
  { id: 429004, parentId: 420000, name: "仙桃市", level: 1 },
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

  { id: 420100001, parentId: 420112, name: "金银湖街道", level: 3 },
  { id: 420100002, parentId: 420112, name: "吴家山街道", level: 3 },
  { id: 420100003, parentId: 420111, name: "关山街道", level: 3 },
  { id: 420500001, parentId: 420502, name: "学院街道", level: 3 },
];

/** 省会/地级市的邮编、坐标、拼音：详情面板要显示这些，缺了就全是 "-" */
const AREA_META: Record<
  number,
  { zipCode: string; lng: number; lat: number; pinyin: string; shortName: string }
> = {
  420000: { zipCode: "430000", lng: 114.298, lat: 30.584, pinyin: "hubei", shortName: "湖北" },
  430000: { zipCode: "410000", lng: 112.983, lat: 28.194, pinyin: "hunan", shortName: "湖南" },
  410000: { zipCode: "450000", lng: 113.665, lat: 34.757, pinyin: "henan", shortName: "河南" },
  440000: { zipCode: "510000", lng: 113.266, lat: 23.132, pinyin: "guangdong", shortName: "广东" },
  320000: { zipCode: "210000", lng: 118.763, lat: 32.061, pinyin: "jiangsu", shortName: "江苏" },
  510000: { zipCode: "610000", lng: 104.076, lat: 30.651, pinyin: "sichuan", shortName: "四川" },
  420300: { zipCode: "442000", lng: 110.799, lat: 32.629, pinyin: "shiyan", shortName: "十堰" },
  420700: { zipCode: "436000", lng: 114.89, lat: 30.396, pinyin: "ezhou", shortName: "鄂州" },
  420800: { zipCode: "448000", lng: 112.199, lat: 31.035, pinyin: "jingmen", shortName: "荆门" },
  420900: { zipCode: "432000", lng: 113.916, lat: 30.924, pinyin: "xiaogan", shortName: "孝感" },
  421000: { zipCode: "434000", lng: 112.239, lat: 30.335, pinyin: "jingzhou", shortName: "荆州" },
  421100: { zipCode: "438000", lng: 114.872, lat: 30.453, pinyin: "huanggang", shortName: "黄冈" },
  421200: { zipCode: "437000", lng: 114.322, lat: 29.841, pinyin: "xianning", shortName: "咸宁" },
  421300: { zipCode: "441300", lng: 113.373, lat: 31.69, pinyin: "suizhou", shortName: "随州" },
  422800: { zipCode: "445000", lng: 109.487, lat: 30.272, pinyin: "enshi", shortName: "恩施" },
  429004: { zipCode: "433000", lng: 113.454, lat: 30.365, pinyin: "xiantao", shortName: "仙桃" },
  420100: { zipCode: "430000", lng: 114.305, lat: 30.593, pinyin: "wuhan", shortName: "武汉" },
  420200: { zipCode: "435000", lng: 115.038, lat: 30.199, pinyin: "huangshi", shortName: "黄石" },
  420500: { zipCode: "443000", lng: 111.286, lat: 30.692, pinyin: "yichang", shortName: "宜昌" },
  420600: { zipCode: "441000", lng: 112.144, lat: 32.042, pinyin: "xiangyang", shortName: "襄阳" },
  430100: { zipCode: "410000", lng: 112.938, lat: 28.228, pinyin: "changsha", shortName: "长沙" },
  430200: { zipCode: "412000", lng: 113.134, lat: 27.827, pinyin: "zhuzhou", shortName: "株洲" },
  410100: { zipCode: "450000", lng: 113.625, lat: 34.746, pinyin: "zhengzhou", shortName: "郑州" },
  410300: { zipCode: "471000", lng: 112.454, lat: 34.619, pinyin: "luoyang", shortName: "洛阳" },
  440100: { zipCode: "510000", lng: 113.264, lat: 23.129, pinyin: "guangzhou", shortName: "广州" },
  440300: { zipCode: "518000", lng: 114.058, lat: 22.543, pinyin: "shenzhen", shortName: "深圳" },
  320100: { zipCode: "210000", lng: 118.797, lat: 32.06, pinyin: "nanjing", shortName: "南京" },
  320500: { zipCode: "215000", lng: 120.585, lat: 31.299, pinyin: "suzhou", shortName: "苏州" },
  510100: { zipCode: "610000", lng: 104.066, lat: 30.572, pinyin: "chengdu", shortName: "成都" },
  510700: { zipCode: "621000", lng: 104.679, lat: 31.467, pinyin: "mianyang", shortName: "绵阳" },
};

/** 区划 id → 完整详情（名称、全称、编码、坐标、拼音），详情面板不再整屏 "-" */
function areaFull(id: number) {
  const node = AREA_DATA.find((item) => item.id === id);
  if (!node) return null;
  const parent = AREA_DATA.find((item) => item.id === node.parentId);
  const parentName = parent?.name ?? "";
  const meta = AREA_META[node.id];
  const suffix = node.level === 0 ? "省" : node.level === 1 ? "市" : node.level === 2 ? "区" : "街道";
  return {
    id: node.id,
    parentId: node.parentId,
    name: node.name,
    level: node.level,
    mergerName: `${parentName}${node.name}`,
    shortName: meta?.shortName ?? node.name.replace(/省|市|区|县|街道|镇/g, ""),
    areaCode: String(node.id),
    cityCode: node.level >= 2 ? `${String(node.id).slice(0, 4)}00` : String(node.id),
    zipCode: meta?.zipCode ?? (parent ? AREA_META[parent.id]?.zipCode : undefined) ?? "430000",
    pinyin: meta?.pinyin ?? "",
    first: (meta?.pinyin ?? "x").slice(0, 1).toUpperCase(),
    lng: meta?.lng ?? 114.298,
    lat: meta?.lat ?? 30.584,
    suffix,
  };
}

/** 组织架构：集团 → 分公司 → 网点，岗位的 orgId 直接对应这里的网点 id */
const ORG_TREE = [
  {
    id: 1000,
    name: "心飞物流集团",
    orgType: 1,
    status: 1,
    contractNumber: "027-8765 4321",
    sortValue: 1,
    children: [
      {
        id: 1100,
        name: "华中分公司",
        orgType: 1,
        status: 1,
        contractNumber: "027-8765 4388",
        sortValue: 2,
        children: [
          { id: 1110, name: "武汉运营中心", orgType: 2, status: 1, contractNumber: "027-8765 4401", sortValue: 3 },
          { id: 1120, name: "黄冈营业部", orgType: 4, status: 1, contractNumber: "0713-8612 300", sortValue: 4 },
          { id: 1130, name: "宜昌营业部", orgType: 4, status: 1, contractNumber: "0717-6238 117", sortValue: 5 },
        ],
      },
      {
        id: 1200,
        name: "华南分公司",
        orgType: 1,
        status: 1,
        contractNumber: "020-3891 2200",
        sortValue: 6,
        children: [
          { id: 1210, name: "广州转运中心", orgType: 2, status: 1, contractNumber: "020-3891 2255", sortValue: 7 },
          { id: 1220, name: "深圳营业部", orgType: 4, status: 1, contractNumber: "0755-8623 7018", sortValue: 8 },
        ],
      },
      {
        id: 1300,
        name: "华东分公司",
        orgType: 1,
        status: 1,
        contractNumber: "025-8471 6600",
        sortValue: 9,
        children: [
          { id: 1310, name: "南京分拨中心", orgType: 2, status: 1, contractNumber: "025-8471 6622", sortValue: 10 },
          { id: 1320, name: "苏州营业部", orgType: 4, status: 1, contractNumber: "0512-6789 3011", sortValue: 11 },
        ],
      },
    ],
  },
];

/** 岗位：名称是岗位，不是公司名；description 写岗位职责，别塞异常文案 */
const STATIONS: Record<string, unknown>[] = [
  { id: 1, name: "调度主管", orgId: 1110, status: 1, description: "负责区域内运力排班、线路调度与时效监控", createTime: "2026-03-12 09:20:00" },
  { id: 2, name: "调度员", orgId: 1110, status: 1, description: "执行每日派车计划，跟踪在途异常并上报", createTime: "2026-03-12 09:26:00" },
  { id: 3, name: "客服专员", orgId: 1120, status: 1, description: "受理客户查询、改址与理赔申请，回访签收结果", createTime: "2026-03-18 14:02:00" },
  { id: 4, name: "网点经理", orgId: 1120, status: 1, description: "统筹营业部收派、人员与月度经营指标", createTime: "2026-03-18 14:15:00" },
  { id: 5, name: "仓管员", orgId: 1130, status: 1, description: "负责入库验收、库位管理与库存盘点", createTime: "2026-04-02 10:40:00" },
  { id: 6, name: "结算会计", orgId: 1200, status: 1, description: "核对运费账单、承运商结算与发票开具", createTime: "2026-04-09 11:05:00" },
  { id: 7, name: "司机主管", orgId: 1210, status: 0, description: "管理自有车辆与司机档案，处理违章与保养", createTime: "2026-05-21 16:30:00" },
  { id: 8, name: "分拨操作员", orgId: 1310, status: 1, description: "执行到港卸车、分拣扫描与装车复核", createTime: "2026-06-08 08:45:00" },
];

/** 在线会话：token 是脱敏串，别再拿公司名顶替 */
function onlineUsers(): Record<string, unknown>[] {
  return [
    { id: 1, account: "admin", name: "系统管理员", tenantCode: "XFWL", userId: 1, token: "tk_9f2c7a41", tokenMask: "tk_9f2c****7a41", loginTime: "2026-12-01 08:32:11", ip: "219.139.32.18", browser: "Chrome 131", os: "Windows 11" },
    { id: 2, account: "dispatcher01", name: "李伟", tenantCode: "XFWL", userId: 12, token: "tk_3b81de62", tokenMask: "tk_3b81****1e62", loginTime: "2026-12-01 08:47:05", ip: "219.139.32.44", browser: "Chrome 131", os: "Windows 10" },
    { id: 3, account: "kefu02", name: "周敏", tenantCode: "XFWL", userId: 18, token: "tk_7c04ab39", tokenMask: "tk_7c04****ab39", loginTime: "2026-12-01 09:02:40", ip: "111.47.18.90", browser: "Edge 131", os: "Windows 11" },
    { id: 4, account: "finance03", name: "陈立", tenantCode: "XFWL", userId: 23, token: "tk_5e93fc17", tokenMask: "tk_5e93****fc17", loginTime: "2026-12-01 09:15:22", ip: "58.48.112.7", browser: "Chrome 130", os: "macOS 14" },
    { id: 5, account: "warehouse01", name: "赵强", tenantCode: "XFWL", userId: 27, token: "tk_a2d6b804", tokenMask: "tk_a2d6****b804", loginTime: "2026-12-01 09:41:08", ip: "219.139.32.61", browser: "Chrome 131", os: "Windows 10" },
    { id: 6, account: "node_gz", name: "广州转运中心", tenantCode: "XFWL", userId: 31, token: "tk_c81f47d5", tokenMask: "tk_c81f****47d5", loginTime: "2026-12-01 10:06:53", ip: "113.108.77.25", browser: "Chrome 129", os: "Windows 11" },
  ];
}

/** Redis 缓存：概览 + 键列表 + 命名空间，缓存管理页靠这三个接口渲染 */
const CACHE_INFO = {
  redisVersion: "7.4.2",
  uptimeSeconds: 312_480,
  connectedClients: 6,
  usedMemoryBytes: 13_107_200,
  usedMemoryHuman: "12.50M",
  maxMemoryHuman: "2.00G",
  dbSize: 186,
  typeDistribution: [
    { type: "string", count: 104 },
    { type: "hash", count: 46 },
    { type: "list", count: 18 },
    { type: "set", count: 11 },
    { type: "zset", count: 7 },
  ],
};

const CACHE_KEYS: Record<string, unknown>[] = [
  { key: "Authorization:login:admin", type: "string", ttl: 2_640 },
  { key: "Authorization:login:dispatcher01", type: "string", ttl: 2_180 },
  { key: "xfwl:dict:ORDER_STATUS", type: "hash", ttl: -1 },
  { key: "xfwl:dict:PAY_METHOD", type: "hash", ttl: -1 },
  { key: "xfwl:area:children:420000", type: "string", ttl: 86_100 },
  { key: "xfwl:order:list:page:1", type: "string", ttl: 118 },
  { key: "xfwl:dashboard:overview", type: "string", ttl: 42 },
  { key: "xfwl:task:queue:dispatch", type: "list", ttl: -1 },
  { key: "xfwl:fee:rule:cache", type: "hash", ttl: 3_600 },
  { key: "xfwl:lock:order:XF202612010001", type: "string", ttl: 28 },
  { key: "xfwl:stat:order:20261201", type: "set", ttl: 172_800 },
  { key: "xfwl:rank:driver:month", type: "zset", ttl: 259_200 },
];

const CACHE_NAMESPACES = [
  { prefix: "Authorization:login", count: 24, pattern: "Authorization:login:*" },
  { prefix: "xfwl:dict", count: 38, pattern: "xfwl:dict:*" },
  { prefix: "xfwl:order", count: 52, pattern: "xfwl:order:*" },
  { prefix: "xfwl:stat", count: 16, pattern: "xfwl:stat:*" },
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
  {
    id: "XFTMS20261130012",
    orderNo: "XFTMS20261130012",
    senderName: "青山重工机械",
    status: 6,
    statusText: "运输中",
    createTime: fmt(new Date(TODAY.getTime() - 610 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130015",
    orderNo: "XFTMS20261130015",
    senderName: "汉口北食品城",
    status: 8,
    statusText: "待派送",
    createTime: fmt(new Date(TODAY.getTime() - 720 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130018",
    orderNo: "XFTMS20261130018",
    senderName: "光谷软件园",
    status: 9,
    statusText: "派送中",
    createTime: fmt(new Date(TODAY.getTime() - 830 * 60 * 1000)),
  },
  {
    id: "XFTMS20261130021",
    orderNo: "XFTMS20261130021",
    senderName: "襄阳汽车零部件",
    status: 5,
    statusText: "待装车",
    createTime: fmt(new Date(TODAY.getTime() - 940 * 60 * 1000)),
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

  // 行政区划详情 / 搜索：只回 id+name 会让详情面板整屏 "-"
  if (url.endsWith("/api/auth/area/detail")) {
    const id = Number(config?.params?.id ?? 0);
    return { data: areaFull(id) ?? areaFull(420000) };
  }
  if (url.endsWith("/api/auth/area/search")) {
    const name = String(config?.params?.name ?? "").trim();
    const hits = (name ? AREA_DATA.filter((item) => item.name.includes(name)) : AREA_DATA).slice(0, 20);
    return { data: hits.map((item) => areaFull(item.id)) };
  }

  // 缓存管理：概览 / 命名空间 / 键值 / 键分页，缺了 typeDistribution 页面直接崩
  if (url.endsWith("/api/v1/cache/info")) return { data: CACHE_INFO };
  if (url.endsWith("/api/v1/cache/namespaces")) return { data: CACHE_NAMESPACES };
  if (url.endsWith("/api/v1/cache/value")) {
    const key = String(config?.params?.key ?? "");
    const hit = CACHE_KEYS.find((item) => item.key === key);
    const type = String(hit?.type ?? "string");
    return {
      data: {
        key,
        type,
        ttl: Number(hit?.ttl ?? -1),
        supported: true,
        truncated: false,
        totalSize: type === "string" ? 96 : 6,
        stringValue: type === "string" ? `{"demo":true,"key":"${key}"}` : undefined,
        entries:
          type === "string"
            ? []
            : [
                { field: "dictCode", value: "ORDER_STATUS" },
                { field: "label", value: "待取件" },
                { value: "xfwl-demo-1" },
                { member: "demo-member", score: 1 },
              ],
      },
    };
  }
  if (url.endsWith("/api/v1/cache")) {
    if (method === "delete") {
      return { data: { deleted: 12, capped: false, limit: 500 }, persisted: true };
    }
    const pattern = String(config?.params?.pattern ?? "");
    const keys = pattern ? CACHE_KEYS.filter((item) => String(item.key).startsWith(pattern.replace(/\*$/, ""))) : CACHE_KEYS;
    return { data: pageShell(keys, config) };
  }

  // 组织架构 / 岗位：岗位的 orgId 必须能对上组织树的节点 id，否则"所属组织"列只显示编码
  if (url.endsWith("/api/auth/org/tree")) return { data: ORG_TREE };
  if (url.endsWith("/api/auth/station/page")) return { data: pageShell(STATIONS, config) };

  // 在线会话：token 用脱敏串，别把公司名顶进去
  if (url.endsWith("/api/v1/online")) return { data: pageShell(onlineUsers(), config) };
  if (/\/api\/v1\/online\/[^/]+$/.test(url) && method === "delete") return { data: null, persisted: true };

  // 行政区划级联：按 parentId 返回直属下级，parentId 为空时给省级
  if (url.includes("/api/auth/area/children")) {
    const parentId = Number(config?.params?.parentId ?? 0) || 0;
    return {
      data: AREA_DATA.filter((item) => item.parentId === parentId).map((item) => ({
        ...(areaFull(item.id) ?? {}),
        id: item.id,
        parentId: item.parentId,
        name: item.name,
        level: item.level,
        // 有下级才允许展开，避免树节点点开是空的
        leaf: !AREA_DATA.some((child) => child.parentId === item.id),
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
  // 承运商详情是 {carrier, trucks, drivers} 三段结构，直接回列表行会导致 detail.carrier 为 undefined
  const carrierDetailMatch = url.match(/\/api\/manager\/carrier\/([^/]+)$/);
  if (carrierDetailMatch && method === "get" && !/^(page|capacity|truck|driver)$/.test(carrierDetailMatch[1])) {
    const id = carrierDetailMatch[1];
    const rows = demoPages["/api/manager/carrier/page"]?.rows ?? [];
    const row = rows.find((item) => String(item.id) === id) ?? rows[0] ?? {};
    return {
      data: {
        carrier: { ...row, id: row.id ?? id, status: 1, contactName: "王强", contactPhone: "138****0111", licenseNo: "鄂交运管许可 4201****" },
        trucks: [
          { id: 1, carrierId: row.id, licensePlate: "鄂A·D1234", truckTypeId: "TT-1000", allowableLoad: 18000, allowableVolume: 42, status: 1 },
          { id: 2, carrierId: row.id, licensePlate: "鄂A·D5678", truckTypeId: "TT-1001", allowableLoad: 32000, allowableVolume: 68, status: 1 },
        ],
        drivers: [
          { id: 1, carrierId: row.id, name: "张伟", phone: "138****0111", licenseNo: "4201**********1234", status: 1 },
          { id: 2, carrierId: row.id, name: "刘洋", phone: "139****0222", licenseNo: "4201**********5678", status: 1 },
        ],
      },
    };
  }

  // 司机结算详情是 {settlement, details} 两段结构
  const settleDetailMatch = url.match(/\/api\/manager\/driver-settlement\/([^/]+)$/);
  if (settleDetailMatch && method === "get" && !/^(page|export)$/.test(settleDetailMatch[1])) {
    const id = settleDetailMatch[1];
    const rows = demoPages["/api/manager/driver-settlement/page"]?.rows ?? [];
    const row = rows.find((item) => String(item.id) === id) ?? rows[0] ?? {};
    return {
      data: {
        settlement: {
          ...row,
          id: row.id ?? id,
          settleNo: row.settleNo ?? `JS${id}`,
          driverName: row.driverName ?? "张伟",
          plateNo: "鄂A·D1234",
          periodStart: row.periodStart ?? "2026-11-01",
          periodEnd: row.periodEnd ?? "2026-11-30",
          tripCount: 12,
          baseWage: 3600,
          tripFee: 1860,
          allowance: 260,
          deduction: 120,
          totalAmount: 5600,
          status: 1,
        },
        details: [
          { id: 1, tripNo: "TR20261128001", route: "武汉 → 长沙", distance: 358.2, amount: 460, settleDate: "2026-11-28" },
          { id: 2, tripNo: "TR20261129002", route: "武汉 → 南昌", distance: 392.6, amount: 520, settleDate: "2026-11-29" },
          { id: 3, tripNo: "TR20261130003", route: "武汉 → 郑州", distance: 516.4, amount: 680, settleDate: "2026-11-30" },
        ],
      },
    };
  }

  // 决策日志导出：前端按 JSON 行数组拼 CSV
  if (url.endsWith("/api/manager/decision-log/export")) {
    return { data: demoPages["/api/manager/decision-log/page"]?.rows ?? [] };
  }

  // 订单详情里的货物 / 费用子表：页面按数组渲染，回分页壳会直接崩
  if (url.endsWith("/api/manager/order-manager/cargo")) {
    return {
      data: [
        { id: 1, name: "服装百货", goodsTypeId: "GT02", quantity: 12, unit: "箱", weight: 240, volume: 3.6, cargoValue: 18600, cargoBarcode: "CB20261201001", remark: "防潮" },
        { id: 2, name: "家电数码", goodsTypeId: "GT03", quantity: 6, unit: "件", weight: 180, volume: 2.4, cargoValue: 32400, cargoBarcode: "CB20261201002", remark: "轻放" },
        { id: 3, name: "五金配件", goodsTypeId: "GT04", quantity: 4, unit: "托", weight: 320, volume: 1.8, cargoValue: 9600, cargoBarcode: "CB20261201003", remark: "" },
      ],
    };
  }
  if (url.endsWith("/api/manager/order-fee/list")) {
    return {
      data: [
        { id: 1, feeName: "基础运费", amount: 1860, source: 1, calcBasis: "计费重量 740kg × 2.5 元/kg", operatorName: "系统", createTime: "2026-11-30 09:12:00" },
        { id: 2, feeName: "燃油附加费", amount: 55.8, source: 1, calcBasis: "基础运费 × 3%", operatorName: "系统", createTime: "2026-11-30 09:12:00" },
        { id: 3, feeName: "上楼费", amount: 80, source: 2, calcBasis: "人工录入：6 楼无电梯", operatorName: "李伟", createTime: "2026-11-30 14:26:00" },
      ],
    };
  }

  // 运输任务详情：点位与装载计划同样是数组
  if (/\/api\/manager\/transport-task-manager\/point\//.test(url)) {
    return {
      data: [
        { id: 1, name: "武汉运营中心", type: 1, arriveTime: "2026-11-30 08:20:00", leaveTime: "2026-11-30 09:05:00", status: 2 },
        { id: 2, name: "黄冈营业部", type: 2, arriveTime: "2026-11-30 12:40:00", leaveTime: "2026-11-30 13:15:00", status: 2 },
        { id: 3, name: "广州转运中心", type: 3, arriveTime: "2026-12-01 06:10:00", leaveTime: "", status: 1 },
      ],
    };
  }
  if (/\/api\/manager\/dispatch\/load-plan\/task\//.test(url)) {
    return {
      data: [
        { id: 1, orderNo: "XFTMS20261130001", plateNo: "鄂A·D1234", driverName: "张伟", planQuantity: 12, loadedQuantity: 12, status: 2 },
        { id: 2, orderNo: "XFTMS20261130002", plateNo: "鄂A·D1234", driverName: "张伟", planQuantity: 6, loadedQuantity: 6, status: 2 },
      ],
    };
  }

  // 司机/用户简表：车队编辑弹窗要拿数组做已选校验
  if (url.endsWith("/api/manager/common/user/simple")) {
    return {
      data: [
        { id: 12, name: "李伟", account: "dispatcher01", phone: "138****0111" },
        { id: 18, name: "周敏", account: "kefu02", phone: "139****0222" },
        { id: 23, name: "陈立", account: "finance03", phone: "137****0333" },
        { id: 31, name: "赵强", account: "warehouse01", phone: "136****0444" },
      ],
    };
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

  // 详情兜底：GET /{id} 没有专用数据时，从同名列表里捞同一行，避免详情页读到 undefined 崩掉
  if (method === "get") {
    const segments = url.split("/").filter(Boolean);
    const last = segments[segments.length - 1] ?? "";
    if (!/^(page|list|tree|options|my|simple|simple-list|check)$/.test(last)) {
      const base = "/" + segments.slice(0, -1).join("/");
      const pages = demoPages as Record<string, DemoPageEntry>;
      const candidates = [pages[base + "/page"], pages[base]];
      const rows = candidates.find((entry) => entry && entry.rows?.length)?.rows;
      if (rows) {
        const wanted = String(config?.params?.id ?? last);
        return { data: rows.find((row) => String(row.id) === wanted) ?? rows[0] };
      }
    }
  }

  if (isWrite(method, url)) return { data: WRITE_OK, persisted: false };

  // 下拉选项类接口一律返回空数组，避免页面渲染异常
  if (/\/options$|\/tree$|\/simple-list$/.test(url)) return { data: [] };

  // 剩余读接口统一空分页，表格显示标准空态
  return { data: emptyPage(config) };
}
