import { useDictStoreHook } from "@/stores/dict";

/**
 * 业务枚举的字典覆盖（DICT-01）
 *
 * 列表/详情里的状态名与配色优先取后台「字典管理」的词条，未配置或接口异常时保留代码里的默认值，
 * 保证"改后台词条 → 刷新页面即生效"，同时不动业务判断逻辑（下拉值、状态码都不变）。
 *
 * 用法：把枚举常量原样传给本函数，在 `computed` 里调用才能随字典加载自动重渲染。
 * ```ts
 * const STATUS_OPTIONS = computed(() => overlayDict("order_status", STATUS_OPTIONS_BASE));
 * ```
 */
export interface DictOverlayOption {
  value: number | string;
  label: string;
  type?: string;
}

export function overlayDict<T extends { value: number | string; label: string }>(
  dictCode: string,
  options: T[],
): T[] {
  let items: Array<{ value: number | string; label: string; tagType?: string }> = [];
  try {
    items = useDictStoreHook().getDictItems(dictCode);
  } catch {
    // pinia 未就绪（单测/非组件上下文）时正常回落默认文案
    return options;
  }
  if (!items.length) return options;
  return options.map((option) => {
    const hit = items.find((item) => String(item.value) === String(option.value));
    if (!hit) return option;
    const merged: T & { type?: string } = { ...option, label: hit.label };
    if (hit.tagType) merged.type = hit.tagType;
    return merged;
  });
}