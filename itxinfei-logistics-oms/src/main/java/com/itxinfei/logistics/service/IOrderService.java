package com.itxinfei.logistics.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.spring.service.IService;
import com.itxinfei.logistics.DTO.OrderDTO;
import com.itxinfei.logistics.DTO.OrderSearchDTO;
import com.itxinfei.logistics.entity.Order;
import java.util.List;
import java.util.Map;
/**
 * 订单
 */
public interface IOrderService extends IService<Order> {
    /**
     * 新增订单
     *
     * @param order 订单信息
     * @return 订单信息
     */
    Order saveOrder(Order order);

    /**
     * 获取订单分页数据
     *
     * @param page     页码
     * @param pageSize 页尺寸
     * @param order    查询条件
     * @return 订单分页数据
     */
    IPage<Order> findByPage(Integer page, Integer pageSize, Order order);

    /**
     * 获取订单列表
     *
     * @param ids 订单id列表
     * @return 订单列表
     */
    List<Order> findAll(List<Long> ids);

    /**
     * 获取订单分页数据 客户端使用
     *
     * @return 订单分页数据
     */
    IPage<Order> pageLikeForCustomer(OrderSearchDTO orderSearchDTO);

    /**
     * 计算订单价格
     * @param orderDTO
     * @return
     */
    public Map calculateAmount(OrderDTO orderDTO);

    /**
     * 取消订单：置为已取消(12)并记录取消原因/时间。
     * 状态流转合法性复用 {@link #updateById(Order)} 内嵌矩阵校验，不另写状态机。
     *
     * @param id     订单id
     * @param reason 取消原因
     * @return 是否成功；订单不存在或当前状态不允许取消返回 false
     */
    boolean cancel(Long id, String reason);

    /**
     * 入自提点标记（VLG-03 批2）：校验自提件与状态后写 pickup_arrive_time / pickup_operator_id。
     * 订单状态不推进；幂等。详见 OrderServiceImpl#markPickupArrive。
     *
     * @param orderId    订单id（String 遗留口径）
     * @param operatorId 操作员ID（sys_user.id）
     */
    void markPickupArrive(String orderId, String operatorId);

    /**
     * 自取核销（VLG-03 批3）：已入库的自提件由客户确认取件，订单 9→10，写 pickup_verify_time / pickup_verifier_id。
     * 复用状态机校验与签收后结算；已签收则幂等返回。详见 OrderServiceImpl#verifyPickupArrive。
     *
     * @param orderId    订单id（String 遗留口径）
     * @param verifierId 核销人ID（sys_user.id）
     * @param pickupCode 取件码（入库时生成，须一致；VLG-03 补强）
     */
    void verifyPickupArrive(String orderId, String verifierId, String pickupCode);
}
