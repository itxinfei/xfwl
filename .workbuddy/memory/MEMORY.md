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
