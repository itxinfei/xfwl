package com.itxinfei.logistics.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.itxinfei.logistics.common.utils.PageResponse;
import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.DTO.LoadPlanAdjustDTO;
import com.itxinfei.logistics.DTO.LoadPlanConfirmDTO;
import com.itxinfei.logistics.DTO.LoadPlanDTO;
import com.itxinfei.logistics.DTO.LoadPlanQueryDTO;
import com.itxinfei.logistics.DTO.LoadPlanScanDTO;
import com.itxinfei.logistics.DTO.LoadPlanSealDTO;
import com.itxinfei.logistics.DTO.transportline.TransportLineDto;
import com.itxinfei.logistics.enums.loadplan.LoadPlanSource;
import com.itxinfei.logistics.feign.LoadPlanFeign;
import com.itxinfei.logistics.feign.transportline.TransportLineFeign;
import com.itxinfei.logistics.service.LoadPlanPreviewService;
import com.itxinfei.logistics.vo.dispatch.LoadPlanConfirmForm;
import com.itxinfei.logistics.vo.dispatch.LoadPlanListVO;
import com.itxinfei.logistics.vo.dispatch.LoadPlanPreviewForm;
import com.itxinfei.logistics.vo.dispatch.LoadPlanPreviewVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

/**
 * 配载方案管理端 API（C8《77》§8.9 / §9.1）
 *
 * <p>路径前缀 {@code /dispatch/load-plan}，与调度看板同域，供人工预览、确认、调整与封签。
 * 写操作一律透传 WORK 的 {@link Result}（含 code/msg/data），由前端按 code 判成败；
 * BFF 不做"失败当成功"的兜底。</p>
 *
 * @author catpaw
 */
@Slf4j
@RestController
@Tag(name = "配载方案API")
@RequestMapping("dispatch/load-plan")
public class LoadPlanController {

    private final LoadPlanPreviewService loadPlanPreviewService;
    private final LoadPlanFeign loadPlanFeign;
    private final TransportLineFeign transportLineFeign;

    public LoadPlanController(LoadPlanPreviewService loadPlanPreviewService,
                              LoadPlanFeign loadPlanFeign,
                              TransportLineFeign transportLineFeign) {
        this.loadPlanPreviewService = loadPlanPreviewService;
        this.loadPlanFeign = loadPlanFeign;
        this.transportLineFeign = transportLineFeign;
    }

    @Operation(summary = "配载预览：聚合订单货量 + 车辆资源，调规则引擎试算（不落库）")
    @PostMapping("/preview")
    @SaCheckPermission("dispatch:board:assign")
    public LoadPlanPreviewVO preview(@RequestBody LoadPlanPreviewForm form) {
        return loadPlanPreviewService.preview(form);
    }

    @Operation(summary = "人工确认配载方案（转 WORK confirm，容量强校验在 WORK 侧重算）")
    @PostMapping("/confirm")
    @SaCheckPermission("dispatch:board:assign")
    public Result confirm(@RequestBody LoadPlanConfirmForm form) {
        if (form == null || form.getTransportLineId() == null || form.getTruckId() == null) {
            return Result.error(400, "线路与车辆不能为空");
        }
        if (form.getOrders() == null || form.getOrders().isEmpty()) {
            return Result.error(400, "配载清单不能为空");
        }
        // 起止机构由线路补齐：WORK confirm 强校验起止机构非空，缺一个都会建单失败
        TransportLineDto line = transportLineFeign.fineById(String.valueOf(form.getTransportLineId()));
        if (line == null) {
            return Result.error(400, "运输线路不存在");
        }

        LoadPlanConfirmDTO dto = new LoadPlanConfirmDTO();
        dto.setClassifyId(form.getClassifyId());
        dto.setTransportLineId(form.getTransportLineId());
        dto.setTripsId(form.getTripsId());
        dto.setTruckId(form.getTruckId());
        dto.setDriverId(form.getDriverId());
        dto.setPlanDepartureTime(form.getPlanDepartureTime());
        dto.setAllowableLoad(form.getAllowableLoad());
        dto.setAllowableVolume(form.getAllowableVolume());
        dto.setMeasureLong(form.getMeasureLong());
        dto.setMeasureWidth(form.getMeasureWidth());
        dto.setMeasureHigh(form.getMeasureHigh());
        dto.setRemark(StringUtils.isNotBlank(form.getRemark()) ? form.getRemark() : "管理端人工配载");
        dto.setSource(LoadPlanSource.MANUAL.getCode());
        dto.setStartOrgId(toLong(line.getStartAgencyId()));
        dto.setEndOrgId(toLong(line.getEndAgencyId()));

        List<LoadPlanConfirmDTO.Item> items = new ArrayList<>();
        int seq = 1;
        for (LoadPlanConfirmForm.Item item : form.getOrders()) {
            if (item == null || item.getOrderId() == null) {
                continue;
            }
            LoadPlanConfirmDTO.Item confirmItem = new LoadPlanConfirmDTO.Item();
            confirmItem.setOrderId(item.getOrderId());
            confirmItem.setQuantity(item.getQuantity() == null ? 0 : item.getQuantity());
            confirmItem.setWeight(item.getWeight());
            confirmItem.setVolume(item.getVolume());
            confirmItem.setLoadSeq(seq++);
            items.add(confirmItem);
        }
        if (items.isEmpty()) {
            return Result.error(400, "配载清单缺少有效订单");
        }
        dto.setOrders(items);

        Result result = loadPlanFeign.confirm(dto);
        if (result == null || !Integer.valueOf(0).equals(result.get("code"))) {
            log.warn("[C8] 管理端配载确认失败: truck={}, orders={}, msg={}", form.getTruckId(), items.size(),
                    result == null ? "itxinfei-logistics-work 无响应" : result.get("msg"));
        }
        return result == null ? Result.error("itxinfei-logistics-work 不可用，配载确认失败") : result;
    }

    @Operation(summary = "配载方案分页（名称由 BFF 批量补齐）")
    @PostMapping("/page")
    @SaCheckPermission("loadplan:list")
    public PageResponse<LoadPlanListVO> page(@RequestBody(required = false) LoadPlanQueryDTO query,
                                             @RequestParam(value = "page", required = false) Integer page,
                                             @RequestParam(value = "pageSize", required = false) Integer pageSize) {
        return loadPlanPreviewService.list(query, page, pageSize);
    }

    @Operation(summary = "配载方案详情")
    @GetMapping("/{id}")
    @SaCheckPermission("loadplan:list")
    public Result detail(@PathVariable("id") Long id) {
        return loadPlanFeign.detail(id);
    }

    @Operation(summary = "按运输任务查配载方案（含清单，供任务详情展示装载进度）")
    @GetMapping("/task/{taskId}")
    @SaCheckPermission("loadplan:list")
    public Result task(@PathVariable("taskId") Long taskId) {
        LoadPlanDTO plan = loadPlanPreviewService.getByTask(taskId);
        // 任务尚未配载时 data 为 null，前端按"暂无方案"处理，不算错误
        return Result.ok().put("data", plan);
    }

    @Operation(summary = "发车前调整清单/车辆/车次")
    @PostMapping("/{id}/adjust")
    @SaCheckPermission("loadplan:operate")
    public Result adjust(@PathVariable("id") Long id, @RequestBody LoadPlanAdjustDTO dto) {
        return loadPlanFeign.adjust(id, dto);
    }

    @Operation(summary = "异常件人工豁免")
    @PostMapping("/{id}/manual-confirm")
    @SaCheckPermission("loadplan:operate")
    public Result manualConfirm(@PathVariable("id") Long id,
                                @RequestParam("transportOrderId") Long transportOrderId,
                                @RequestParam(value = "exceptionCode", required = false) String exceptionCode,
                                @RequestParam(value = "exceptionRemark", required = false) String exceptionRemark) {
        return loadPlanFeign.manualConfirm(id, transportOrderId, exceptionCode, exceptionRemark);
    }

    @Operation(summary = "管理端代封签")
    @PostMapping("/{id}/seal")
    @SaCheckPermission("loadplan:operate")
    public Result seal(@PathVariable("id") Long id, @RequestBody(required = false) LoadPlanSealDTO dto) {
        return loadPlanFeign.seal(id, dto);
    }

    @Operation(summary = "发车前解封")
    @PostMapping("/{id}/unseal")
    @SaCheckPermission("loadplan:operate")
    public Result unseal(@PathVariable("id") Long id,
                         @RequestParam(value = "remark", required = false) String remark) {
        return loadPlanFeign.unseal(id, remark);
    }

    @Operation(summary = "发车：方案须已封签，触发运输任务转 PROCESSING")
    @PostMapping("/{id}/departure")
    @SaCheckPermission("loadplan:operate")
    public Result departure(@PathVariable("id") Long id) {
        return loadPlanFeign.departure(id);
    }

    @Operation(summary = "到车：全部卸车核验完成后方可调用，方案转已卸车")
    @PostMapping("/{id}/arrival")
    @SaCheckPermission("loadplan:operate")
    public Result arrival(@PathVariable("id") Long id) {
        return loadPlanFeign.arrival(id);
    }

    @Operation(summary = "取消方案并释放资源")
    @PostMapping("/{id}/cancel")
    @SaCheckPermission("loadplan:operate")
    public Result cancel(@PathVariable("id") Long id,
                         @RequestParam(value = "reason", required = false) String reason) {
        return loadPlanFeign.cancel(id, reason);
    }

    private Long toLong(String value) {
        if (StringUtils.isBlank(value)) {
            return null;
        }
        try {
            return Long.valueOf(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
