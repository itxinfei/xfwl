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

## 运行/联调事实基线（2026-10-05 源码实测，勿再凭文档推断）
- **唯一请求入口 = 网关 `http://<host>:8760/api`**（`/api` 来自 `pd-admin-ui/.env.*` 的 `VUE_APP_BASE_API`）。**严禁直连 pd-web-* 8161~8164**：`pd-common/.../TokenAuthInterceptor` 在 4 个 pd-web 模块全注册，缺 `userid` 头即 401（仅放行 /swagger /error /actuator）。
- **端口**：manager8161 / driver8162 / courier8163 / customer8164 / base8185 / oms8186 / work8187 / user8189 / dispatch8190 / aggregation8191 / netty8192 / auth-server9000 / gateway8760 / nacos8848。
- **JWT 请求头字段 = `token`**（`authentication.user.header-name: token`，**expire 实测 7200s**），**不是 Authorization**；网关 `TokenContextFilter` 解析后向下游注入 `userid` / `name` / `stationid`(+account/orgid)，业务侧用 `RequestContext.getUserId()`。
- **登录已存在**：`pd-auth-server` → `POST /anno/login`(`{account,password,key,code}`，需验证码)、`GET /anno/captcha?key={uuid}`、`/anno/check`、`/anno/verify`、`GET /anno/token`(test-only)。返回 `{user, token:{token,expire}, permissionsList}`，**无 refreshToken** → 401 即清 token 重登，不要实现刷新。
- **响应结构**：业务服务用 `Result extends HashMap{code,msg,data}`（成功 0 / 失败 500）；权限服务用 `R{code,data,msg}`（失败 -1/-2）。统一以 `code===0` 判成功。
- **轨迹**：`POST /netty/push`(body=`LocationEntity{businessId,name,phone,licensePlate,type,lng,lat,currentTime,team,transportTaskId}`，**无 source**)；查询 `/trace/latest`、`/trace/replay` **只接受 `businessId`+`type`**，`POST /trace/page` 才支持 `transportTaskId`。**没有 orderId 参数**。
- **pd-web-courier 无 AttachmentController**（POD 附件上传路径需确认走 customer/driver 的 `attachment/upload`）。
- **网关路由 2026-10-06 已补齐并实测生效**：在 Nacos `pd-gateway-test.yml` 新增 `/web-manager/**`、`/web-driver/**`、`/web-courier/**`、`/web-customer/**`、`/netty-service/**`（8→13 条）。Zuul 默认 stripPrefix，转发后正好匹配各端 Controller（driver=`business/cargo`、courier=`courier`、customer=`mailing`/`address`、netty=`/netty`+`/trace`）。404 → `500 pre:AccessFilter` 即证明路由生效。
- **Redis 必须显式写进服务专属 Nacos 配置**：authority 体系用旧 `shared-dataids`（失效），业务服务 `bootstrap-prod.yml` 根本不引用共享配置 → `redis.yml`/`common.yml` 均不加载，Redis 走默认 localhost。已给 `pd-gateway-test.yml`、`pd-auth-server-test.yml` 补 `spring.redis`+`pinda.redis`+`j2cache` 段，**需重启两服务才生效**（连接工厂启动时装配，Nacos 推送不会重建）。
- **网关 AccessFilter 依赖 j2cache(Redis)** 读"需鉴权资源"缓存 → Redis 不可达即全部请求 `500 pre:AccessFilter`。网关 500 与验证码 500 **是同一根因**。
- **阻断 C（待办，数据库操作）**：`pd_auth.pd_auth_resource` 仅 48 条，**全是后台权限接口**（/org /role /resource /station /user /menu…），无 driver/courier/customer/mailing 业务接口；表无 `app_id`、无应用注册表 → **无自动扫描注册机制**。`AccessFilter` 对不在资源清单的请求判"未知请求" UNAUTHORIZED。联调前必须手工注册接口+绑定菜单角色。
- 备份：Nacos 17 个 dataId 全量备份在 `.workbuddy/nacos-backup/20261006/`（含 `.new` 改后版）。

## 运行环境（192.168.20.130，实测；**密码不入库，勿写入任何仓库文件**）
- 中间件：MySQL3306 / Redis6379 / Nacos8848 / Kafka9092 / RabbitMQ5672 全部可达。MySQL 账号 `root`；Nacos 无鉴权（`nacos` 控制台默认）。
- Nacos：命名空间 `1cb93ce4-dc0e-4730-b759-d35fd7ed93c3`（pinda），分组 `pinda-tms`，共 17 个 dataId。读取配置：`curl "http://192.168.20.130:8848/nacos/v1/cs/configs?dataId=<id>&group=pinda-tms&tenant=1cb93ce4-..."`。
- **网关实测**：`server.port=8760` + `context-path=/api`；`ignore.auth.url=[/anno,/captcha]` 实测生效；`ignored-services:'*'`（禁用按服务名默认路由，新服务必须显式配路由）。
- **2026-10-06 环境状态**：服务运行于 **Docker 网 `172.21.0.x`**（宿主机 192.168.20.130 端口映射）。在线：8760 网关 / 8192 netty / 8186 oms / 8161~8164 四个 pd-web / 8185 / 8190 / 8191 / 8193；auth-server 宿主机 9000 不通但经网关可达。业务表全空（pd_order 0 行），联调需先造数。
- **联调前置条件（2 剩余）**：① 重启 pd-gateway + pd-auth-server 使 Redis 配置生效；② 三端接口注册进 `pd_auth.pd_auth_resource` 并授权。
- 权限账号（`pd_auth.pd_auth_user`）：pinda(平台管理员) / test / manong / 11111 / test1；JWT 有效期实测 **7200s**。
- **pd-netty 可直连 8192 联调**（无 TokenAuthInterceptor）：`GET /trace/latest?businessId=1` → `{"msg":"success","code":0,"data":null}`。
