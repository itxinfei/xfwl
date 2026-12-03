package com.itxinfei.xfwl.controller;

import com.itxinfei.xfwl.DTO.DriverJobDTO;
import com.itxinfei.xfwl.DTO.TaskPickupDispatchDTO;
import com.itxinfei.xfwl.DTO.TaskTransportDTO;
import com.itxinfei.xfwl.DTO.TransportOrderDTO;
import com.itxinfei.xfwl.DTO.webManager.DriverJobQueryDTO;
import com.itxinfei.xfwl.DTO.webManager.TaskPickupDispatchQueryDTO;
import com.itxinfei.xfwl.DTO.webManager.TaskTransportQueryDTO;
import com.itxinfei.xfwl.DTO.webManager.TransportBoardDTO;
import com.itxinfei.xfwl.DTO.webManager.TransportOrderQueryDTO;
import com.itxinfei.xfwl.common.utils.PageResponse;
import com.itxinfei.xfwl.service.WebManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@Tag(name = "管理后台聚合平台")
@RestController
@RequestMapping("webManager")
public class WebManagerController {
    @Autowired
    private WebManagerService webManagerService;

    @PostMapping("driverJob/page")
    PageResponse<DriverJobDTO> findDriverJobByPage(@RequestBody DriverJobQueryDTO dto) {
        return webManagerService.findDriverJobByPage(dto);
    }

    @PostMapping("taskPickupDispatchJob/page")
    PageResponse<TaskPickupDispatchDTO> findTaskPickupDispatchJobByPage(@RequestBody TaskPickupDispatchQueryDTO dto) {
        return webManagerService.findTaskPickupDispatchJobByPage(dto);
    }

    @PostMapping("transportOrder/page")
    PageResponse<TransportOrderDTO> findTransportOrderByPage(@RequestBody TransportOrderQueryDTO dto) {
        return webManagerService.findTransportOrderByPage(dto);
    }

    @PostMapping("taskTransport/page")
    PageResponse<TaskTransportDTO> findTransportOrderByPage(@RequestBody TaskTransportQueryDTO dto) {
        return webManagerService.findTaskTransportByPage(dto);
    }

    @PostMapping("transportBoard")
    TransportBoardDTO transportBoard() {
        return webManagerService.findTransportBoard();
    }
}
