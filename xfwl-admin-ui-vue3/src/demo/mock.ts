/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/xfwl
 * 描述：演示站假数据与接口匹配规则（只在 VITE_DEMO 模式下生效，不参与真实环境）
 */

import routes from "./data/routes.json";
import demoPages from "./data/pages.json";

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

/** 订单样例：状态覆盖 1~12，金额按同城/城际区分 */
const ORDERS = [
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

/** 订单详情：列表字段 + 详情页额外字段 */
function orderDetail(id: string) {
  const base = ORDERS.find((o) => o.id === id) ?? ORDERS[0];
  return {
    ...base,
    id,
    distance: base.orderType === 1 ? 18.6 : 358.2,
    estimatedArrivalTime: fmt(dayOffset(1), false),
    cancelReason: base.status === 12 ? "客户临时取消发货" : undefined,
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

export type DemoHit = { data: unknown } | { binary: true } | null;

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
  if (url.endsWith("/api/manager/order-manager/order/page")) {
    return {
      data: {
        items: ORDERS,
        counts: ORDERS.length,
        page: Number(config?.data?.page ?? 1) || 1,
        pagesize: Number(config?.data?.pageSize ?? 10) || 10,
        pages: 2,
      },
    };
  }
  if (url.endsWith("/api/manager/order-manager/order/orderMsg")) {
    return { data: { amount: 68.5, distance: 18.6 } };
  }
  const orderDetailMatch = url.match(/\/api\/manager\/order-manager\/order\/([^/]+)$/);
  if (orderDetailMatch && method === "get") {
    return { data: orderDetail(orderDetailMatch[1]) };
  }
  if (/\/api\/manager\/order-manager\/order\/([^/]+)\/reprice$/.test(url)) {
    return { data: { amount: 72.5 } };
  }

  // 逐页演示数据：scripts/gen-demo-pages.py 按各页表格列定义生成，保证单元格不空
  const pageEntry = (demoPages as Record<string, DemoPageEntry>)[url];
  if (pageEntry) {
    if (url === "/api/v1/menus") {
      // 菜单页按树渲染，平铺数据要补 children，否则树表格初始化会抛错落到"加载失败"
      const rows = (pageEntry.rows as any[]).map((row) => ({ ...row, children: [] as any[] }));
      rows.forEach((row, index) => {
        if (index < 2) {
          row.children = [{ ...rows[index + 1], id: `${row.id}-1`, children: [] }];
        }
      });
      return { data: rows };
    }
    return { data: pageEntry.kind === "page" ? pageShell(pageEntry.rows, config) : pageEntry.rows };
  }

  if (isWrite(method, url)) return { data: WRITE_OK };

  // 下拉选项类接口一律返回空数组，避免页面渲染异常
  if (/\/options$|\/tree$|\/simple-list$/.test(url)) return { data: [] };

  // 剩余读接口统一空分页，表格显示标准空态
  return { data: emptyPage(config) };
}
