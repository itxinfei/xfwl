# 品达物流 TMS - 项目长期约定

## 技术栈硬约束（用户明确指定，2026-10-05）
- **JDK 必须固定 1.8，不能变**。IDEA 项目 SDK 已设为 `1.8`（`D:/Program Files/Java/jdk-1.8`，IDEA 注册名 "1.8"），`.idea/misc.xml` 的 project-jdk-name=1.8 / languageLevel=JDK_1_8。切换 JDK 25 会因 Lombok 1.18.4 报 `ExceptionInInitializerError`。
- **技术栈不要升级**，除非出现重大问题。Spring Boot 2.2.5 / Cloud Hoxton.SR3 / Alibaba 2.2.1 / MyBatis Plus 3.3.0 / Druid 1.1.22 / Shiro 1.4.0 / Drools 6.5.0 / Lombok 1.18.4(或1.18.10) 保持现状。
- **安全问题不考虑**：不要为了 FastJSON 1.2.47/1.2.62、Shiro 1.4.0 等已知 CVE 主动发起升级或修复。
- **未实现的中间件是后期路线图**，不是 bug/夸大。MongoDB、HBase、Spark、Hive、Elasticsearch、XXL-JOB、RocketMQ、MapStruct、Sentinel、SkyWalking、Prometheus 等用户会一步一步补上，不要当作"缺失问题"去处理。

## 架构现实（已核对代码，非 README 声称）
- 网关实际是 **Zuul 1.x**（在 `pd-authority/pd-apps/pd-gateway`），不是 Spring Cloud Gateway，且无 Sentinel。
- `pd-web` 是 4 个角色门户（manager/driver/courier/customer），不是 API 网关。
- `pd-authority` 是内嵌独立脚手架（品达权限系统），parent 用 Hoxton.SR1/Alibaba 2.1.1，与主项目 SR3/2.2.1 版本线不一致（属正常）。
- 真实 MQ：Kafka 仅 pd-netty（轨迹），RabbitMQ 在 pd-dispatch；无 RocketMQ。真实分布式事务 Seata 1.2。
- `TaskTransport.depart/arrive/deliver` 用 LambdaUpdateWrapper + eq(status=期望) 条件更新（状态机守卫/CAS），非 @Version 乐观锁（全项目无 @Version 注解）。

## 模块职责速查
- pd-oms 订单/12级状态机/Drools运费/百度地图；pd-dispatch 调度/Quartz 5阶段/DFS路径规划；pd-work 执行/运单/运输任务闭环；pd-base 基础数据；pd-netty 轨迹(Netty+Kafka)；pd-user C端；pd-aggregation 聚合；pd-web 门户；pd-authority 鉴权。

## 前端架构决策（2026-10-05，已与用户敲定）
- **管理端（后台）保持 Vue2，不迁移 Vue3**：`pd-admin-ui`（Vue2.6 + Element UI 2.12 + ECharts 4.2）。经核算迁移成本约 2–4 周纯改造、零业务收益（119 个 .vue、175 处 slot-scope、68 处 .sync、重度 Element UI），属花架子，用户明确认同"先不动"。
- **其余三端（司机/快递员/客户）统一用 uni-app 跨端方案 + Vue3**：单工程三端分包，一套 Vue 代码编译到 iOS/Android App + 微信/支付宝/百度小程序 + H5。理由：Vue2 已于 2023-12 EOL，新工程应避开停更底座；Vue3 生态（uview-plus / uni-ui）2026 已成熟；后端 `pd-web-driver/courier/customer` REST API 已就绪，`uni.request` 直调，不碰 JDK1.8 栈。
- **轨迹对接是 HTTP REST，不是 WebSocket**（已核 pd-netty 源码）：`POST /netty/push`(上报位置→Kafka) + `GET /trace/replay`、`/trace/latest`、`/trace/page`。uni-app 侧用定时 `uni.request` 上报（约 10s/次），实时追踪页轮询 `/trace/latest`，无需 `connectSocket`。
- 移动端 UI 库推荐 **uview-plus（Vue3 版 uView）/ uni-ui**；GPS `uni.getLocation`、扫码 `uni.scanCode`、POD 用 canvas 手写签名+`uni.chooseMedia`拍照+GPS 水印；司机后台定位 App 端用 `plus` 原生能力。
- 注意：小程序后台持续 GPS 受限（切后台约 30s 停），司机强定位以 **App 端**为主；小程序适合客户寄件查询/快递员轻量操作。微信小程序需配 request 合法域名白名单。
- **移动端技术栈已全量敲定（2026-10-05）**：uni-app(Vue3/Vite) 单工程三端分包 + **uview-plus** UI 库 + **Pinia** 状态 + `uni.request` 自封拦截器(JWT) + 定时 HTTP 上报轨迹(10s) + 轮询 `/trace/latest` + **App 百度 SDK / 小程序腾讯内置`<map>` + BD-09→GCJ-02 转换**(后端零改动) + 生产走 **Zuul 网关**/开发直连各 `pd-web-*` + **POD 电子签收(签名+拍照+GPS水印)纳入第一期** + ucharts 轻量图表 + uni-push。全部零后端改动、不碰 JDK1.8。
- 决策背景记录在 docs/项目分析与友商对比.md、docs/移动端技术栈与业务逻辑敲定方案.md。

## 业务需求约束与新增真实需求（2026-10-05，用户补充纠正）
- **业务模式澄清**：本项目为**自营/加盟运输管理**，**不存在也不需对接外部厂商/三方物流 API**（顺丰/三通一达/EDI X12/ERP SAP·金蝶·用友/多式联运/国家合规 e-Way Bill·CMR 等）。友商参考里的这些项对本项目不适用，已从 `docs/物流项目功能需求分析.md` §8.7 与 `docs/开发规范与需求规格说明书.md` §1.4/§6.9 明确移除，不列入本期也不列入路线图。
- **新增真实需求①：北斗定位(BDS)支持（P1）**：现有 `pd-netty` 的 `LocationRecord` 仅存 `lng/lat`(String) 且**无坐标系标识字段**，内部隐含百度 BD-09。需：① `LocationRecord` 加 `coordSystem`(WGS-84/GCJ-02/BD-09/CGCS2000)+`source`(北斗车载终端/手机GPS/网络) 字段；② 统一坐标转换工具(WGS84↔GCJ02↔BD09↔CGCS2000)；③ 规划北斗+GPS 双模车载终端经 **JT/T 808** 协议上报(复用现有 Netty 接入，不引新中间件)；④ 移动端 `uni.getLocation` 禁纯网络定位、优先北斗/GPS 双模。
- **新增真实需求②：司机视频接入（P1，随时查询司机情况）**：司机 App 摄像头推流 + 管理端/调度端按 `businessId`(车辆/司机) 实时查看；关键事件录制回看。技术约束：不自建 RTMP 集群，优先云厂商实时音视频 SDK(腾讯云 TRTC/声网/阿里 RTC)；若配车载监控则按 GB/T 28181 / JT/T 1078 国标接入。详见两文档 §8.9 / §6.9。
