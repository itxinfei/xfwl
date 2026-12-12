/**
 * 个人信息展示脱敏（R6-4 /《12》第 17 条）
 *
 * 统一口径：管理端列表与详情展示手机号一律打码（138****1234）；
 * 明文只在具备独立权限（如 member:reveal）的受控入口查看。
 *
 * 后端已对个别域脱敏（会员证件号、司机证件号），本模块负责其余展示层缺口，
 * 两端口径保持一致：保留前 3 后 4。
 */

/**
 * 详细地址展示脱敏（R6-4「面单地址」）
 *
 * 口径（用户拍板）：省市区已有独立字段不受影响，详细地址保留前 6 字便于辨认大致位置，
 * 其余以省略号 + 圆点遮掩；过短地址（≤8 字）整段打码，避免前缀即全文。
 *
 * @param value 原始详细地址
 * @returns 脱敏后的文本；空值统一返回 "-"
 */
export function maskAddress(value?: string | null): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  const text = String(value);
  if (text.length <= 8) {
    return DOTS;
  }
  return `${text.slice(0, 6)}…${DOTS}`;
}

/**
 * 邮箱展示脱敏
 *
 * 口径：保留 @ 后域名，用户名最多保留前 2 位；用户名过短（≤2）只留首位，
 * 无 @ 或空值不做猜测性处理（返回 "-"），保持全站一致。
 */
export function maskEmail(value?: string | null): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  const text = String(value);
  const [name, domain] = text.split("@");
  if (!domain) {
    return text;
  }
  if (name.length <= 2) {
    return `${name[0] || ""}***@${domain}`;
  }
  return `${name.slice(0, 2)}***@${domain}`;
}

/** 遮掩用圆点串（与后端 SensitiveMasker.DOT 口径一致） */
const DOTS = "********";

/** 11 位手机号（1[3-9] 开头），保留前 3 后 4；固话等非手机号原样返回 */
const MOBILE_RE = /(?<![0-9])(1[3-9]\d)\d{4}(\d{4})(?![0-9])/;

/** 全局形态单独构造：带 g 的正则 test() 会推进 lastIndex，不能与上面混用 */
const MOBILE_RE_GLOBAL = new RegExp(MOBILE_RE.source, "g");

/**
 * 手机号展示脱敏
 *
 * @param value 原始值（可能含多个号码的文本）
 * @returns 脱敏后的文本；空值统一返回 "-"，与 formatNumber 口径一致
 */
export function maskPhone(value?: string | null): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  const text = String(value);
  if (!MOBILE_RE.test(text)) {
    // 非 11 位手机号（如固话）不做猜测性打码，保持原值
    return text;
  }
  return text.replace(MOBILE_RE_GLOBAL, "$1****$2");
}
