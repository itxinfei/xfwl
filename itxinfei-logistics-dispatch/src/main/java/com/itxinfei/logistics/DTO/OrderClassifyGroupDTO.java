package com.itxinfei.logistics.DTO;

import com.itxinfei.logistics.common.loadplan.model.LoadCargoItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * 订单分类分组模型（调度内部）
 *
 * <p>分组ID与机构ID为 Long；{@link #key} 为「起始机构#目的机构#当前机构」自产分组键，
 * 来源 {@link OrderClassifyDTO#groupBy()}（Long 拼串，数值完全可控，可安全拆回 Long）；
 * 订单ID集合保持 String，仅在落 disp_classify_order 时转 Long（itxinfei-logistics-oms String 边界）。</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderClassifyGroupDTO {
    private Long id;
    // 分组维度 key
    private String key;

    public void setKey(String key) {
        // ERROR 分组（机构信息缺失）不拆分，三机构保持 null
        if ("ERROR".equals(key)) {
            this.key = key;
            return;
        }
        String[] keys = key.split("#");
        for (int i = 0; i < keys.length; i++) {
            switch (i) {
                case 0:
                    this.startOrgId = Long.valueOf(keys[i]);
                    break;
                case 1:
                    this.endOrgId = Long.valueOf(keys[i]);
                    break;
                case 2:
                    this.currentOrgId = Long.valueOf(keys[i]);
                    break;
//                case 3:
//                    this.goodsType = keys[i];
//                    break;
                // 扩充部分
            }
        }
    }

    /**
     * 分组信息
     */
    private Long startOrgId;
    private Long endOrgId;
    private Integer orderType;
    private String goodsType;
    private Long currentOrgId;

    /**
     * 是否为新订单，如果起始机构和当前机构相同则为新订单，否则为中转订单
     * @return
     */
    public boolean isNew() {
        return Objects.equals(this.startOrgId, this.currentOrgId);
    }

    /**
     * 原订单ID集合（itxinfei-logistics-oms String 边界）
     */
    private List<String> orders;

    /**
     * 计划件数（C8 分类阶段批量汇总，申报口径）
     */
    private Integer plannedQuantity;

    /**
     * 计划总重量 kg（C8 分类阶段批量汇总，申报口径）
     */
    private BigDecimal plannedWeight;

    /**
     * 计划总体积 m³（C8 分类阶段批量汇总，申报口径）
     */
    private BigDecimal plannedVolume;

    /**
     * 引擎输入货量项（调度内部透传，不落库；transportLineId 由线路规划后补全）
     */
    @Builder.Default
    private List<LoadCargoItem> cargoItems = new ArrayList<>();
}
