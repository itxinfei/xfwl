package com.itxinfei.logistics.enums;

import com.itxinfei.logistics.common.base.BaseStatusEnum;

/**
 * 投递方式枚举
 *
 * <p>口径：《07-数据字典与枚举口径》§2.5。村级末端件用本维度表达交付形态，
 * <b>不新增订单状态码</b>（客户端「待自取」为派生展示档）。</p>
 */
public enum OrderDeliveryMode implements BaseStatusEnum<Integer, String> {

    /**
     * 送上门（默认）
     */
    DOOR_DELIVERY(1, "送上门"),

    /**
     * 自提点自取
     */
    PICKUP_POINT_SELF_PICK(2, "自提点自取");

    OrderDeliveryMode(Integer code, String value) {
        this.code = code;
        this.value = value;
    }

    /**
     * 类型编码
     */
    private final Integer code;

    /**
     * 类型值
     */
    private final String value;

    @Override
    public Integer getCode() {
        return code;
    }

    @Override
    public String getValue() {
        return value;
    }

    /**
     * 根据code获取枚举项
     *
     * @param code 值
     * @return 值
     */
    public static OrderDeliveryMode lookup(Integer code) {
        if (code == null) return null;
        for (OrderDeliveryMode s : values()) {
            if (s.code.equals(code)) return s;
        }
        return null;
    }
}
