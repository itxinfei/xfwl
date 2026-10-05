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

## 前端架构决策（2026-10-05）
- **管理端（后台）**：继续用现有 `pd-admin-ui`（Vue2 + Element UI 2.12 + ECharts 4.2）。
- **其余三端（司机/快递员/客户）统一用 uni-app 跨端方案**：一套 Vue 代码编译到 iOS/Android App + 微信/支付宝/百度小程序 + H5。理由：Vue 语法与现有团队技能一致；后端 `pd-web-driver/courier/customer` 三套 REST API 已就绪，uni-app 用 `uni.request` 直接调，无需改后端、不碰 JDK1.8 栈。
- 移动端 UI 库推荐 **uView UI**（功能全，适合中大型）/ uni-ui（官方）；实时用 `uni.connectSocket` 对接 Netty 轨迹；地图用 `<map>`（App 配高德 Key），GPS `uni.getLocation`，扫码 `uni.scanCode`，POD 用 canvas 签名+拍照+GPS水印。
- 注意：小程序后台持续 GPS 受限，司机强定位以 **App 端**为主；小程序适合客户寄件查询/快递员轻量操作。微信小程序需配 request 合法域名白名单。
- 该决策记录在 docs/项目分析与友商对比.md「友商优势集中提炼」章节。
