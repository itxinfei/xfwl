package com.itxinfei.logistics.DTO.user;

import java.io.Serializable;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

/**
 * TruckDriverLicenseDto
 */
@Data
public class TruckDriverLicenseDto implements Serializable {
    private static final long serialVersionUID = -4107492549177544243L;
    /**
     * id
     */
    private String id;
    /**
     * 用户id
     */
    private String userId;

    /**
     * 准驾车型
     */
    private String allowableType;

    /**
     * 初次领证日期
     */
    @JsonFormat(
            pattern = "yyyy-MM-dd"
    )
    private LocalDate initialCertificateDate;

    /**
     * 有效期限（旧文本字段，仅展示）
     */
    private String validPeriod;

    /**
     * 驾驶证有效期至（CMP-01/02 权威到期日，T0 新增）
     */
    @JsonFormat(
            pattern = "yyyy-MM-dd"
    )
    private LocalDate licenseValidUntil;

    /**
     * 从业资格证有效期至（CMP-01/02 权威到期日，T0 新增）
     */
    @JsonFormat(
            pattern = "yyyy-MM-dd"
    )
    private LocalDate qualificationValidUntil;

    /**
     * 驾驶证号
     */
    private String licenseNumber;

    /**
     * 驾龄
     */
    private Integer driverAge;

    /**
     * 驾驶证类型
     */
    private String licenseType;

    /**
     * 从业资格证信息
     */
    private String qualificationCertificate;

    /**
     * 入场证信息
     */
    private String passCertificate;

    /**
     * 图片
     */
    private String picture;
}