/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 批量收件登记入参（收件即建运单）
 */
package com.itxinfei.logistics.DTO;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * EMS-01 批量收件登记入参。
 *
 * <p>收件登记与订单一一对应：站点收到包裹逐单登记，后端按站点自寄路径建单
 *（复用既有订单状态机），运单号取订单号口径；订单创建失败时该单不入清单。</p>
 */
@Data
public class EmsBatchIntakeDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 收件网点ID */
    private Long stationId;

    /** 收件快递员ID */
    private Long courierId;

    /** 订单类型（默认同城 1；跨城传 2） */
    private Integer orderType;

    /** 取件类型（默认网点自寄 2） */
    private Integer pickupType;

    /** 收件明细（每行一个运单） */
    private List<Item> items;

    /** 收件明细行 */
    @Data
    public static class Item implements Serializable {

        private static final long serialVersionUID = 1L;

        /** 件数（默认 1） */
        private Integer pieceCount;

        /** 称重复核重量(kg) */
        private BigDecimal grossWeight;

        /** 发件人姓名（站点收件场景为交寄客户） */
        private String senderName;

        /** 发件人电话 */
        private String senderPhone;

        /** 发件人地址（订单链路必填，后端做地址校验） */
        private String senderAddress;

        /** 收件人姓名 */
        private String receiverName;

        /** 收件人电话 */
        private String receiverPhone;

        /** 收件人地址（订单链路必填） */
        private String receiverAddress;

        /** 目的地文本（分拣路由匹配键，如"湖北武汉"） */
        private String destinationText;

        /** 货物名称（默认"快递包裹"） */
        private String cargoName;

        /** 备注 */
        private String remark;
    }
}
