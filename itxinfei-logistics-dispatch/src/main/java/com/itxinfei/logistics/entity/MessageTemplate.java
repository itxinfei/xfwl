package com.itxinfei.logistics.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 消息/面单模板（P2-2）。
 *
 * <p>后台「消息模板」页维护，业务侧按 {@code tpl_code} 取启用模板渲染 {@code ${变量}} 后发送；
 * 模板缺失或停用时回落代码内置文案，保证通知链路不因配置缺失而中断。</p>
 * <p>本表 Mapper 类级忽略多租户插件，因此 tenantId 显式声明并在保存时由 Service 赋值，
 * 不走插件的自动填充/自动过滤——发送链路（MQ/定时任务）没有租户头时也能读到模板。</p>
 */
@Data
@TableName("sys_message_template")
public class MessageTemplate {

    /** 场景：短信 */
    public static final String SCENE_SMS = "sms";
    /** 场景：站内通知 */
    public static final String SCENE_NOTICE = "notice";
    /** 场景：面单打印 */
    public static final String SCENE_PRINT = "print";

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /** 租户ID（由 Service 赋值，默认 1） */
    private Long tenantId;

    private String tplCode;

    private String tplName;

    private String tplScene;

    private String title;

    private String content;

    private String variables;

    private Integer status;

    private String remark;

    private Long createBy;

    private LocalDateTime createTime;

    private Long updateBy;

    private LocalDateTime updateTime;

    @TableLogic
    private Integer deleted;
}