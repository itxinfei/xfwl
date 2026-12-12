package com.itxinfei.logistics.auth.controller.v1;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.itxinfei.logistics.auth.common.v1.ApiResult;
import com.itxinfei.logistics.auth.service.v1.SiteSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 站点设置（SITE-01，youlai 契约 /api/v1/site-settings）。
 *
 * <p>把品牌信息（系统名、logo、标语、版权、主题色等）从代码常量搬到 {@code sys_config}，
 * 后台改完前端重新拉取即生效。权限码 {@code sys:site:list} / {@code sys:site:update}，
 * 与 sys_menu 27601/27602 注册一致。</p>
 */
@RestController
@RequestMapping("/site-settings")
@RequiredArgsConstructor
public class SiteSettingController {

    private final SiteSettingService siteSettingService;

    /**
     * 读取全部站点配置（后台表单回显）
     */
    @GetMapping
    @SaCheckPermission("sys:site:list")
    public ApiResult<Map<String, String>> get() {
        return ApiResult.success(siteSettingService.getSettings());
    }

    /**
     * 批量保存（值为 null 的键不修改；空串表示清空该项，前端回落默认值）
     */
    @PutMapping
    @SaCheckPermission("sys:site:update")
    public ApiResult<Void> save(@RequestBody Map<String, String> values) {
        siteSettingService.saveSettings(values);
        return ApiResult.success();
    }

    /**
     * 可配置项清单（键 + 中文名），供前端渲染表单，避免两端各写一份字段表
     */
    @GetMapping("/keys")
    @SaCheckPermission("sys:site:list")
    public ApiResult<Map<String, String>> keys() {
        return ApiResult.success(SiteSettingService.keyNames());
    }
}