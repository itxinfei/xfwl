# -*- coding: utf-8 -*-
"""第二轮审查：修复三端任务卡 + UI 规范的阻断级/重要级问题"""
import io
import os

D = r"D:\MyCode\pinda-tms\docs\需求文档"

CUSTOMER = [
    # 登录残留
    ("本任务卡只允许做**客户小程序（C 端）前端 + 一个缺失的登录后端接口**，不得：",
     "本任务卡只允许做**客户小程序（C 端）前端**（登录接口**已存在** `POST /anno/login`，**严禁新建登录服务**，仅做移动端适配），不得："),
    # 网络层 baseURL + Authorization
    ("- 封装 `uni.request`，baseURL 取自 `manifest.json` 的 `h5.router.base` 或环境变量（开发直连端口 / 生产网关前缀）。\n"
     "- 请求拦截：自动附加 `Authorization: Bearer <token>`（取自 Pinia / `uni.getStorageSync('token')`）。",
     "- 封装 `uni.request`，**baseURL 固定为 `http://192.168.20.130:8760/api/web-customer`**（开发与生产**统一走网关**；"
     "禁止直连 8164，`TokenAuthInterceptor` 缺 `userid` 头即 401，8164 仅供健康检查）。\n"
     "- 请求拦截：自动附加 **`token: <token>`**（取自 Pinia / `uni.getStorageSync('token')`）。"
     "❗**禁止用 `Authorization: Bearer`** —— 网关 `authentication.user.header-name: token`，用错则全部请求 401。"),
    # pickupType 枚举反了
    ("`pickupType`(取件方式 1上门2网点)", "`pickupType`(取件方式 **1网点自寄 / 2上门取件**，见 `OrderPickupType.java`)"),
    # 网点无落库字段
    ("- `GET /agency/page` —— 寄件网点选择（跳 agency/picker）",
     "- `GET /agency/page` —— 网点**仅供展示/自提参考**，⚠️ **下单网点不可由前端指定**：`MailingSaveDTO` 无 agency 字段，"
     "后端在 `save()` 里用发件地址调百度地图**自动计算** `currentAgencyId`。**不要做「选网点回传 id」的页面**。"),
    # 地址簿分页参数
    ("`GET /address/page?type=send` / `?type=receipt` —— 发/收件人地址簿选择（跳 address/list，选中回传）",
     "`GET /address/page?page=&pageSize=&keyword=` —— 地址簿选择（跳 address/list，选中回传）。"
     "⚠️ 该接口**无 `type` 参数**；且分页参数名是 **`pageSize`（驼峰）**，其余接口是 `pagesize`（全小写），不可混用"),
    # 轨迹 orderId
    ("- **调用**：`GET /trace/latest?orderId=`（pd-netty，每 10s 轮询一次，**非 WebSocket**）",
     "- **调用**：⚠️ **客户当前无法按订单号查轨迹**。`GET /trace/latest` **只接受 `businessId`+`type`，没有 `orderId` 参数**。"
     "本期方案：该页面**依赖后端改造**（《多端数据打通》C4：凭 `Order.id` 解析 `transportTaskId`），"
     "**改造完成前此页先隐藏入口**，禁止前端伪造 orderId 参数（会被判空返回错误）。"),
    # 表头
    ("### customer 模块（生产走网关前缀，开发直连服务端口）",
     "### customer 模块（**一律走网关** `http://192.168.20.130:8760/api/web-customer`，禁止直连 8164）"),
    ("| GET | `/attachment/upload` | file | 附件上传 |",
     "| **POST** | `/attachment/upload` | **multipart file** | 附件上传（**是 POST 不是 GET**，GET 会 405） |"),
    ("| GET | `/common/area/simple` | - | 省市区简单列表 |",
     "| GET | `/common/area/simple` | **`parentId`（必填，省级传 0）** | 省市区三级级联，不传会 400 |"),
    ("| GET | `/address/page` | - | 地址簿分页 |",
     "| GET | `/address/page` | `page`, **`pageSize`**, `keyword` | 地址簿分页（**pageSize 驼峰**，与其余接口的 pagesize 不同） |"),
    ("| GET | `/agency/page` | keyword | 网点分页 |",
     "| GET | `/agency/page` | `page`, `pagesize`, `keyword` | 网点列表（仅展示，下单网点由后端自动算） |"),
    ("| GET | `/trace/latest?orderId=` | 最新位置（track 页轮询） |\n| GET | `/trace/replay?orderId=` | 轨迹回放点串 |",
     "| GET | `/trace/latest?businessId=&type=` | 最新位置（**只认 businessId+type，无 orderId**） |\n"
     "| GET | `/trace/replay?businessId=&type=` | 轨迹回放点串 |\n"
     "| POST | `/trace/page` | body 支持 `transportTaskId`/`licensePlate`/`businessId`/`type` |"),
    ("> 注：`/address`、`/agency` 等路径名为相对类 `@RequestMapping` 前缀；实际完整 URL = 网关前缀 + 服务名 + 上表路径，阶段 0 实测确认。",
     "> 注：路径为相对 `@RequestMapping` 前缀。完整 URL = `http://192.168.20.130:8760/api/web-customer` + 上表路径（Zuul stripPrefix）。"
     "轨迹走 `/api/netty-service`。**已 2026-10-06 实测确认，无需再跑阶段 0。**"),
]

COURIER = [
    ("本任务卡只允许做**快递员端前端 + 一个缺失的登录后端接口**，不得：",
     "本任务卡只允许做**快递员端前端**（登录接口**已存在** `POST /anno/login`，**严禁新建登录服务**），不得："),
    ("### courier 模块（生产走网关前缀，开发直连服务端口）",
     "### courier 模块（**一律走网关** `http://192.168.20.130:8760/api/web-courier`，禁止直连 8163）"),
    ("| GET | `/trace/latest?orderId=` | 最新位置 |\n| GET | `/trace/replay?orderId=` | 轨迹回放 |",
     "| GET | `/trace/latest?businessId={courierId}&type=courier` | 最新位置（**无 orderId 参数**） |\n"
     "| GET | `/trace/replay?businessId={courierId}&type=courier` | 轨迹回放 |"),
]

DRIVER = [
    ("本任务卡只允许做**司机端前端 + 一个缺失的登录后端接口**，不得：",
     "本任务卡只允许做**司机端前端**（登录接口**已存在** `POST /anno/login`，**严禁新建登录服务**），不得："),
    ("### driver 模块（生产走网关前缀，开发直连服务端口）",
     "### driver 模块（**一律走网关** `http://192.168.20.130:8760/api/web-driver`，禁止直连 8162）"),
]

UI = [
    ("<u-map 全屏>", "<map 全屏>（⚠️ **uview-plus 没有 `u-map` 组件**，必须用 uni-app 原生 `<map>`）"),
    ("  [底部 sheet: u-sheet 显示当前点信息(车牌/距离/状态)]",
     "  [底部 sheet: `u-popup`（或 `u-action-sheet`）+ 自定义内容，显示当前点信息(车牌/距离/状态)]\n"
     "  > ⚠️ **uview-plus 没有 `u-sheet` 组件**"),
    ("`common/utils/coord.js`", "`common/utils/coord.ts`"),
    ("`common/request.js` 拦截器", "`common/request/index.ts` 拦截器"),
]

FILES = {
    "客户小程序开发任务卡.md": CUSTOMER,
    "快递员端任务卡.md": COURIER,
    "司机端任务卡.md": DRIVER,
    "UI设计规范与页面模板.md": UI,
}

for fn, reps in FILES.items():
    p = os.path.join(D, fn)
    s = io.open(p, encoding="utf-8").read()
    miss = []
    for a, b in reps:
        if a in s:
            s = s.replace(a, b, 1)
        else:
            miss.append(a[:60])
    io.open(p, "w", encoding="utf-8").write(s)
    print("OK  ", fn, "| 未命中:", miss if miss else "无")
